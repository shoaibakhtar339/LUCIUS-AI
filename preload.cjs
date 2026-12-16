const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("luciusDesktop", {
  openApprovedApp: (name) => ipcRenderer.invoke("lucius:open-approved-app", name),
  openExternalLink: (url) => ipcRenderer.invoke("lucius:open-external-link", url)
});
