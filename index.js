const fs = require('fs').promises;
const path = require('path');
const readline = require('readline');
const { spawn } = require('child_process');

async function checkFoldersForIndex() {
    let hasIndexJsArray = []
    const parentDir = path.resolve(__dirname, '..');

    try {
        const entries = await fs.readdir(parentDir, { withFileTypes: true });

        console.log(`Checking index.js inside: ${parentDir}\n`);

        for (const entry of entries) {
            if (entry.isDirectory()) {
                const folderPath = path.join(parentDir, entry.name);
                const indexPath = path.join(folderPath, 'index.js');

                try {
                    await fs.access(indexPath);
                    hasIndexJsArray.push({ entryName: entry.name, path:indexPath });
                    console.log(`✅ ${entry.name} contains index.js`);
                } catch {
                    // we swallow not existing indexJs
                    //console.log(`❌ ${entry.name} does NOT contain index.js`);
                }
            }
        }

    } catch (err) {
        console.error('Error reading parent directory:', err);
    }
    return hasIndexJsArray
}

function askYesNo(question) {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    return new Promise((resolve) => {

        const ask = () => {
            rl.question(`${question} (y/n): `, (answer) => {
                const normalized = answer.trim().toLowerCase();

                if (normalized === 'y' || normalized === 'yes') {
                    rl.close();
                    resolve(true);
                } 
                else if (normalized === 'n' || normalized === 'no') {
                    rl.close();
                    resolve(false);
                } 
                else {
                    console.log("Please enter 'y' or 'n'.");
                    ask(); // 🔁 ask again
                }
            });
        };

        ask();
    });
}

async function setup(hasIndexJsArray){
    const pathOptions = {}

    for (const element of hasIndexJsArray) {
        
        const answer = await askYesNo(`Do you want to include ${element.entryName}`)
        if (answer){
            const hasNewNodeJs = await askYesNo(`Do you want to create a new nodejs for this?`)
            pathOptions[element.path]= {hasNewNodeJs, entryName: element.entryName}
        }
    }

    console.log(pathOptions)
    return pathOptions
}


async function fileExists(filePath) {
    try {
        await fs.access(filePath);
        return true;
    } catch {
        return false;
    }
}

async function isConfigPresent () {
    const outputPath = path.resolve(__dirname, 'config.json');

    if (await fileExists(outputPath)) {
        console.log('Config already exists skipping setup!');
        return true
    } else return false
}

async function saveOutputToFile(data) {
    const outputPath = path.resolve(__dirname, 'config.json');

    try {
        await fs.writeFile(
            outputPath,
            JSON.stringify(data, null, 2), // pretty formatted JSON
            'utf-8'
        );

        console.log(`✅ Output saved to ${outputPath}`);
    } catch (err) {
        console.error('❌ Failed to write file:', err);
    }
}

async function readOutputFile() {
    const filePath = path.resolve(__dirname, 'config.json');

    try {
        const fileContent = await fs.readFile(filePath, 'utf-8');
        const parsedData = JSON.parse(fileContent);

        console.log("✅ File loaded successfully");
        return parsedData;

    } catch (err) {
        if (err.code === 'ENOENT') {
            console.log("⚠️ File does not exist.");
        } else {
            console.error("❌ Error reading or parsing file:", err);
        }
        return null;
    }
}

async function startExecuting() {
    const data = await readOutputFile();

    if (!data) {
        console.log("⚠️ There is no data or no config.json!");
        return null;
    }

    const childProcesses = []; // track all spawned Node.js processes

    try {
        for (const key in data) {
            const { hasNewNodeJs, entryName } = data[key];

            if (!hasNewNodeJs) {
                console.log(`▶️ Loading ${entryName} in current Node.js process...`);

                try {
                    const modulePath = path.resolve(key);
                    const mod = require(modulePath);

                    if (typeof mod === 'function') {
                        mod();
                    }
                } catch (err) {
                    console.error(`❌ Failed to load ${entryName}:`, err);
                }

            } else {
                console.log(`🆕 Spawning new Node.js process for ${entryName}...`);
                const nodeProcess = spawn('node', [key], { stdio: 'inherit' });
                childProcesses.push(nodeProcess);

                nodeProcess.on('exit', (code) => {
                    console.log(`Process for ${entryName} exited with code ${code}`);
                });
            }
        }

        // Handle Ctrl+C once for all child processes
        process.on('SIGINT', () => {
            console.log("\n🛑 Ctrl+C detected! Killing child processes...");
            childProcesses.forEach(child => child.kill('SIGINT'));
            process.exit();
        });

    } catch (error) {
        console.error("❌ Something went wrong with the config:", error);
        return null;
    }
}

async function main() {
    try {
        if (!await isConfigPresent()) {
            const hasIndexJsArray = await checkFoldersForIndex();
            const config = await setup(hasIndexJsArray);
            await saveOutputToFile(config);
        } 
        
        startExecuting()
    } catch (err) {
        console.error("❌ Error during execution:", err);
    }
}

main()

