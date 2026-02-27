# MultiLoader Node.js Project

This project scans folders in the parent directory for `index.js` files, prompts the user to decide which to include, and optionally spawns new Node.js processes for selected modules.

---

## Features

- Detects all folders one level up containing an `index.js`.
- Prompts user with **yes/no questions** for each folder.
- Tracks configuration in a `config.json` file.
- Loads modules in the **current Node.js process** if `hasNewNodeJs` is `false`.
- Spawns a **new Node.js process** if `hasNewNodeJs` is `true`.
- Supports **Ctrl+C** termination, forwarding to spawned child processes.

---

## Installation

1. Clone the repository:

```bash
git clone https://github.com/Voxny404/MultiLoader.git
```

2. Navigate to the project directory:

```bash
cd MultiLoader
```


## Usage

1. Run the main script:

```bash
node index.js
```

2. The script will:

   - Scan the parent directory for folders containing `index.js`.
   - Prompt you for each folder:
     - "Do you want to include \<folder_name\>?"
     - "Do you want to create a new Node.js process for this?" (if included)
   - Save your choices to `config.json`.

3. Execution behavior:

   - If `hasNewNodeJs = false`, the module is loaded in the current Node.js session.
   - If `hasNewNodeJs = true`, the module is run in a **separate Node.js process**, with output forwarded to the terminal.
   - Pressing **Ctrl+C** stops the main script and all spawned child processes.

---

## Configuration

- Configuration is saved in `config.json`:

```json
{
  "D:\\\\path\\\\to\\\\folder1\\\\index.js": {
    "hasNewNodeJs": true,
    "entryName": "folder1"
  },
  "D:\\\\path\\\\to\\\\folder2\\\\index.js": {
    "hasNewNodeJs": false,
    "entryName": "folder2"
  }
}
```

- `hasNewNodeJs`: Determines whether the module runs in a new Node.js process.
- `entryName`: The folder/module name.

---

## Notes

- Works on **Windows, Linux, and macOS**.
- Make sure Node.js is installed and accessible in your PATH.
- Modules with **top-level self-invoking functions** will execute automatically when loaded in-process.
- For new Node.js processes, output will be forwarded to the main terminal.

---

## License

MIT License
