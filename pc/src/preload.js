const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("pocoyitoDesktop", {
  isDesktop: true,
  openFiles: () => ipcRenderer.invoke("desktop:open-files"),
  openFolder: () => ipcRenderer.invoke("desktop:open-folder"),
  registerLibrary: (filePaths) => ipcRenderer.invoke("desktop:register-library", filePaths),
  fileUrl: (filePath) => ipcRenderer.invoke("desktop:file-url", filePath),
  version: () => ipcRenderer.invoke("desktop:version"),
  onOpenFiles: (callback) => ipcRenderer.on("desktop:open-files", callback),
  onOpenFolder: (callback) => ipcRenderer.on("desktop:open-folder", callback)
});
