const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('local', {
  session: () => ipcRenderer.invoke('session'),
  login: () => ipcRenderer.invoke('login'),
  logout: () => ipcRenderer.invoke('logout'),
  models: () => ipcRenderer.invoke('models'),
  ask: (payload) => ipcRenderer.invoke('ask', payload),
  usage: () => ipcRenderer.invoke('usage'),
  bridgeStatus: () => ipcRenderer.invoke('bridge-status'),
  bridgeKey: (value) => ipcRenderer.invoke('bridge-key', value),
  bridgeOptions: (value) => ipcRenderer.invoke('bridge-options', value),
  bridgeRegenerate: () => ipcRenderer.invoke('bridge-regenerate'),
  bridgeStart: () => ipcRenderer.invoke('bridge-start'),
  bridgeStop: () => ipcRenderer.invoke('bridge-stop'),
  bridgeModels: () => ipcRenderer.invoke('bridge-models'),
  bridgeTest: (value) => ipcRenderer.invoke('bridge-test', value),
  copy: (value) => ipcRenderer.invoke('copy', value),
  on: (channel, callback) => { if (['progress','session','delta','bridge-status','bridge-error','bridge-delta'].includes(channel)) ipcRenderer.on(channel, (_event, value) => callback(value)); },
});
