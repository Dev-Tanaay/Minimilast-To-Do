const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');

const STORE_DIR = path.join(os.homedir(), 'ZenSpace');
const STORE_PATH = path.join(STORE_DIR, 'zenspace_store.json');

function ensureStoreExists() {
  if (!fs.existsSync(STORE_DIR)) {
    fs.mkdirSync(STORE_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    fs.writeFileSync(STORE_PATH, JSON.stringify({}, null, 2), 'utf-8');
  }
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    title: "ZenSpace",
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.setMenuBarVisibility(false);

  // In development, load from Vite dev server. In production, load the built files.
  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

// Ensure the directory and file exist when the app starts
ensureStoreExists();

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

/* ── IPC Handlers for Data Persistence ── */

// Read store synchronously (used for app startup initialization)
ipcMain.on('read-store-sync', (event) => {
  try {
    ensureStoreExists();
    const data = fs.readFileSync(STORE_PATH, 'utf-8');
    event.returnValue = JSON.parse(data);
  } catch (err) {
    event.returnValue = {};
  }
});

// Write store asynchronously
ipcMain.handle('write-store', async (event, data) => {
  try {
    ensureStoreExists();
    fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf-8');
    return { success: true };
  } catch (err) {
    console.error('Failed to write store:', err);
    return { success: false, error: err.message };
  }
});

// Open local storage folder in native file explorer
ipcMain.handle('open-storage-folder', async () => {
  try {
    ensureStoreExists();
    await shell.openPath(STORE_DIR);
    return { success: true };
  } catch (err) {
    console.error('Failed to open storage folder:', err);
    return { success: false, error: err.message };
  }
});
