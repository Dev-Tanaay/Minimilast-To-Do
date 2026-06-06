const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  readStore: () => ipcRenderer.sendSync('read-store-sync'),
  writeStore: (data) => ipcRenderer.invoke('write-store', data),
  openStorageFolder: () => ipcRenderer.invoke('open-storage-folder')
});
