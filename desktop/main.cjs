const { app, BrowserWindow, Menu, Tray, ipcMain, nativeImage, shell, clipboard } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

const portableRoot = process.env.PORTABLE_EXECUTABLE_DIR;
const dataDir = portableRoot
  ? path.join(portableRoot, '.local-data')
  : path.join(app.getPath('appData'), 'LocalModelLab');
fs.mkdirSync(dataDir, { recursive: true });
app.setPath('userData', dataDir);
const lock = app.requestSingleInstanceLock();
let window, tray, client, loading, bridge, bridgeLoading;
if (!lock) app.quit();
app.on('second-instance', () => { window?.show(); window?.focus(); });
app.setName('本地模型实验室');

function send(channel, value) { if (window && !window.isDestroyed()) window.webContents.send(channel, value); }
async function readyBridge() {
  if (bridge) return bridge;
  if (!bridgeLoading) bridgeLoading = (async () => {
    const { ApiBridge } = await import('../dist/bridge.js');
    const instance = new ApiBridge(dataDir);
    await instance.init(); bridge = instance; return instance;
  })().catch((error) => { bridgeLoading = undefined; throw error; });
  return bridgeLoading;
}
async function readyClient() {
  if (client) return client;
  if (!loading) loading = (async () => {
    send('progress', '正在准备本地授权环境…');
    const { createLocalClient } = await import('../dist/local.js');
    fs.mkdirSync(dataDir, { recursive: true });
    client = createLocalClient(path.join(dataDir, 'siwc'), async (url) => {
      if (new URL(url).origin !== 'https://auth.openai.com') throw new Error('授权地址不正确');
      await shell.openExternal(url);
    });
    send('progress', '正在检查已保存的登录状态…');
    await client.getSession();
    send('progress', '准备就绪');
    send('session', await client.getSession());
    return client;
  })().catch((error) => { loading = undefined; send('progress', '初始化失败，请重新打开应用'); throw error; });
  return loading;
}
function createWindow() {
  Menu.setApplicationMenu(null);
  window = new BrowserWindow({ width: 1000, height: 800, minWidth: 760, minHeight: 620, show: false, backgroundColor: '#f8f6ff', webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false } });
  window.once('ready-to-show', () => window.show());
  window.loadFile(path.join(__dirname, 'index.html')).then(() => { if (!window.isVisible()) window.show(); void readyBridge().then((b) => send('bridge-status', b.status())).catch(() => send('bridge-error', '本地服务初始化失败')); });
  window.on('close', (event) => { if (!app.isQuitting) { event.preventDefault(); window.hide(); } });
}
function createTray() {
  tray = new Tray(nativeImage.createFromDataURL('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9QXAAAAABJRU5ErkJggg=='));
  tray.setToolTip('本地模型实验室');
  tray.setContextMenu(Menu.buildFromTemplate([{ label: '显示窗口', click: () => window.show() }, { label: '退出', click: () => { app.isQuitting = true; app.quit(); } }]));
  tray.on('double-click', () => window.show());
}
if (lock) app.whenReady().then(() => { createWindow(); createTray(); });

ipcMain.handle('session', async () => (await readyClient()).getSession());
ipcMain.handle('login', async () => { const c = await readyClient(); send('progress', '请在浏览器完成 ChatGPT 授权…'); try { const session = await c.signIn(); send('session', session); send('progress', '授权完成'); return session; } catch (error) { send('progress', `授权失败：${error.code || 'connection_error'}。请检查网络、默认浏览器及授权操作。`); throw new Error(`授权失败：${error.code || 'connection_error'}`); } });
ipcMain.handle('logout', async () => { const c = await readyClient(); await c.disconnect(); const session = await c.getSession(); send('session', session); return session; });
ipcMain.handle('models', async () => (await readyClient()).listModels({ signal: AbortSignal.timeout(20_000) }));
ipcMain.handle('ask', async (_event, payload) => {
  const c = await readyClient();
  if (!payload || typeof payload.model !== 'string' || typeof payload.message !== 'string' || payload.message.length > 100000) throw new Error('请选择模型并输入较短的文本');
  const start = Date.now();
  const result = await c.streamResponse({ model: payload.model, input: payload.message, signal: AbortSignal.timeout(180_000), onDelta: (delta) => send('delta', delta) });
  return { text: result.text, elapsed: Date.now() - start };
});
ipcMain.handle('usage', () => shell.openExternal('https://chatgpt.com/settings/usage'));
ipcMain.handle('bridge-status', async () => (await readyBridge()).status());
ipcMain.handle('bridge-key', async (_event, value) => (await readyBridge()).setApiKey(value));
ipcMain.handle('bridge-options', async (_event, value) => (await readyBridge()).setOptions(value));
ipcMain.handle('bridge-regenerate', async () => (await readyBridge()).regenerateLocalKey());
ipcMain.handle('bridge-start', async () => (await readyBridge()).start());
ipcMain.handle('bridge-stop', async () => (await readyBridge()).stop());
ipcMain.handle('bridge-models', async () => (await readyBridge()).models());
ipcMain.handle('bridge-test', async (_event, value) => (await readyBridge()).test(value.model, value.message, (delta) => send('bridge-delta', delta)));
ipcMain.handle('copy', (_event, value) => { if (typeof value !== 'string' || value.length > 1000) throw new Error('无法复制'); clipboard.writeText(value); });
