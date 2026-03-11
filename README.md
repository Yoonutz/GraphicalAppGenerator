# GraphicalAppGenerator

An interactive visual whiteboard for designing application file structures and generating real code from them.

You lay out **cards** on an infinite canvas — each card represents a file in your project. You connect cards with **event wires**, populate each card with properties, events, and code templates, then hit **Generate Files** to produce real `.ts`, `.cs`, `.ps1`, `.py`, `.sh`, `.json`, or `.yaml` files on disk.

![Canvas screenshot placeholder]

---

## Features

- **Infinite canvas** — pan, zoom, and drag cards freely; the layout scales automatically
- **Auto-layout** — arrange all cards with a single click using the Dagre graph engine
- **File-type detection** — card colour and code generator are chosen automatically from the file extension you type
- **Event wiring** — draw bezier wires between cards and name the event; double-click a wire label to rename it; files are generated with matching `emit` / `handle` skeletons
- **Node editor** — click any card to open the right-hand panel and edit name, description, properties, emitted/handled events, and a code template
- **Atomic file writes** — files are written via a temp-file + rename strategy so your editor never sees a partial write and the file is never "locked" by two writers at once
- **Live file watcher** — the server watches the output directory with [chokidar](https://github.com/paulmillr/chokidar) and notifies the UI when an external editor changes a generated file
- **Multi-tech generation** — built-in generators for:

  | Extension | Language / Format |
  |-----------|-------------------|
  | `.ts` `.tsx` | TypeScript |
  | `.js` `.jsx` | JavaScript |
  | `.cs` | C# |
  | `.ps1` | PowerShell |
  | `.py` | Python |
  | `.sh` | Bash / Shell |
  | `.json` | JSON |
  | `.yaml` `.yml` | YAML |

---

## Prerequisites

| Requirement | Minimum Version | Notes |
|---|---|---|
| **Node.js** | 18 LTS or later | [nodejs.org](https://nodejs.org) — includes `npm` |
| **npm** | 9 or later | Bundled with Node 18+ |

> **Windows only:** If your PowerShell execution policy blocks npm scripts, run `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` once in an elevated terminal.

No global installs are required beyond Node and Git. Vite, TypeScript, ts-node, and all other tooling are project-local.

---

## Installation

```bash
# Inside the project folder, install all workspace dependencies (root + client + server) in one command
npm run install:all
```

---

## Running in development

```bash
# Starts both the client (Vite, port 5173) and the server (Express + Socket.io, port 3001) concurrently
npm run dev
```

Then open **http://localhost:5173** in your browser.

The terminal output will be colour-coded:
- **cyan** prefix → Vite client messages
- **green** prefix → Express server messages

The toolbar shows a green dot when the server is connected. If the dot is red, check that `npm run dev` is running and nothing else is using port 3001.

---

## Usage

### 1 — Add a node

Click **+ Add Node** in the toolbar and type a file name including its extension, for example:

```
UserService.ts
Deploy.ps1
main.py
config.json
```

The card badge colour and code generator are chosen automatically from the extension.

### 2 — Edit a card

Click any card to open the **Node Editor** panel on the right:

| Field | Purpose |
|---|---|
| **File Name** | Rename the file; the type badge updates live |
| **Description** | Free-text summary shown on the card |
| **Properties** | Key-value pairs embedded in the generated file (constants, params, config keys) |
| **Emits Events** | Events this file dispatches; generates `emit*` / `Invoke-*` / `On*` methods |
| **Handles Events** | Events this file listens for; generates `handle*` / `Handle*` methods and listener setup |
| **Code Template** | Paste any boilerplate or snippet; if non-empty this content is used verbatim (with a generated header prepended) |

### 3 — Draw wires

Drag from the **right handle** (◦, source / OUT) of one card to the **left handle** (◦, target / IN) of another. You will be prompted for an event name. The wire label shows ⚡ *eventName*. Double-click the label to rename it at any time. Delete a wire by selecting it and pressing **Delete**.

### 4 — Auto-layout

Click **⊞ Auto Layout** to run the Dagre left-to-right layout engine and space the cards evenly. You can keep manually dragging afterwards.

### 5 — Generate files

1. Enter an **Output** path in the toolbar text field, e.g. `C:\Projects\MyApp\src` or `/home/user/project/src`.
2. Click **⚙ Generate Files**.
3. A toast notification at the bottom-right confirms success and lists how many files were written.
4. Subsequent external edits to those files are detected in real time and reported as a notification.

---

## Project structure

```
GraphicalAppGenerator/
├── client/                         React + Vite + TypeScript frontend
│   └── src/
│       ├── types/index.ts          Shared type definitions
│       ├── store/graphStore.ts     Zustand state (nodes, edges, layout)
│       └── components/
│           ├── Canvas.tsx          Infinite React Flow canvas
│           ├── nodes/FileNode.tsx  Colour-coded card component
│           ├── edges/EventEdge.tsx Bezier event-wire component
│           └── panels/
│               ├── Toolbar.tsx     Top action bar
│               └── NodeEditor.tsx  Right-hand property panel
│
├── server/                         Node.js + Express + Socket.io backend
│   └── src/
│       ├── index.ts                HTTP server, Socket.io handler, chokidar watcher
│       └── fileWriter.ts           Per-language code generators (atomic writes)
│
├── package.json                    Root workspace (dev script, concurrently)
├── tsconfig.json                   VS Code project references
└── .gitignore
```

---

## Tech stack

| Layer | Library |
|---|---|
| UI framework | [React 18](https://react.dev) |
| Build tool | [Vite 5](https://vitejs.dev) |
| Graph canvas | [@xyflow/react (React Flow 12)](https://reactflow.dev) |
| State management | [Zustand 4](https://zustand-demo.pmnd.rs) |
| Auto-layout | [@dagrejs/dagre](https://github.com/dagrejs/dagre) |
| Styling | [Tailwind CSS 3](https://tailwindcss.com) |
| Server | [Express 4](https://expressjs.com) |
| Real-time | [Socket.io 4](https://socket.io) |
| File watching | [chokidar 3](https://github.com/paulmillr/chokidar) |
| Atomic writes | [fs-extra](https://github.com/jprichardson/node-fs-extra) |

---

## Extending code generators

All generators live in [server/src/fileWriter.ts](server/src/fileWriter.ts). To add a new language:

1. Add its extension to the `FileExtension` union in [client/src/types/index.ts](client/src/types/index.ts) and register it in `detectFileType`.
2. Add a matching colour style in [client/src/components/nodes/FileNode.tsx](client/src/components/nodes/FileNode.tsx).
3. Add a `case` branch in the `buildContent` switch in `fileWriter.ts` that returns the generated source string.

---

## License

MIT
