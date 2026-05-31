# ZenSpace

ZenSpace is a premium, beautifully-designed desktop strategic focus application built for deep work. It blends a robust Markdown document editor with an integrated goal-tracking and subtask management system, packaged into a sleek native desktop application for Windows, Mac, and Linux.

## Tech Stack
- **Frontend**: React 19, Vite, TailwindCSS (for utility classes), CSS Modules (for custom premium aesthetics)
- **Desktop Framework**: Electron 34
- **Local Data Persistence**: Native Node.js `fs` module writing directly to a local JSON file (`~/ZenSpace/zenspace_store.json`), allowing your data to persist gracefully across sessions without requiring the cloud.
- **Packaging**: `electron-builder`

## Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/en) installed on your system.

### Installation

Clone the repository and install the dependencies:

```bash
npm install
```

### Running Locally (Development Mode)

To run the application locally with Hot Module Replacement (HMR):

```bash
# This starts the Vite dev server and opens the Electron window automatically
npm run electron:dev
```

*(Alternatively, if you just want to run the web interface in your browser for quick CSS tweaks, run `npm run dev`.)*

## Building for Production (Cross-Platform)

ZenSpace uses `electron-builder` to package the application into standalone executables. The build commands have been specifically broken out by platform in the `package.json`.

### Build for Windows (`.exe`)
*Note: Run this on a Windows machine.*
```bash
npm run electron:win
```
The installer will be placed in the `dist-electron` folder.

### Build for Linux (`.AppImage`)
*Note: You can run this on Ubuntu, or on Windows via WSL.*
```bash
npm run electron:linux
```
The AppImage executable will be placed in the `dist-electron` folder.

### Build for Mac (`.dmg`)
*Note: Due to Apple's security restrictions, you **must** be on a Mac computer to build a `.dmg` file.*
```bash
npm run electron:mac
```
The `.dmg` file will be placed in the `dist-electron` folder.

---

## Setting up GitHub Actions (Automated Builds)
If you want to automate the building process so that whenever you push code, GitHub servers automatically compile the Windows `.exe`, Mac `.dmg`, and Linux `.AppImage` files, you can setup a free GitHub Action workflow. This is the recommended way to generate Mac downloads if you are coding on Windows!

## Data Storage
Your data is securely stored locally on your machine at:
- **Windows**: `C:\Users\<YourUser>\ZenSpace\zenspace_store.json`
- **Mac/Linux**: `~/ZenSpace/zenspace_store.json`
This ensures you always have control over your personal data.