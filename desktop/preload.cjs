const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('local', {
  session: () => ipcRenderer.invoke('session'),
  login: () => ipcRenderer.invoke('login'),
  logout: () => ipcRenderer.invoke('logout'),
  models: () => ipcRenderer.invoke('models'),
  ask: (payload) => ipcRenderer.invoke('ask', payload),
  usage: () => ipcRenderer.invoke('usage'),
  on: (channel, callback) => { if (['progress','session','delta'].includes(channel)) ipcRenderer.on(channel, (_event, value) => callback(value)); },
});
