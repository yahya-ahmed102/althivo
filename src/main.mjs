import {app, BrowserWindow, Menu, session, shell, systemPreferences, dialog, powerMonitor, powerSaveBlocker} from 'electron';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {start, dataDir} from './server.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), MAC = process.platform === 'darwin';
let win = null, server = null, block = null;
app.setName('ALTHIVO');
app.setPath('userData', join(dataDir(), 'window'));

const outside = url => { if (/^https:\/\//.test(url)) shell.openExternal(url) };
const front = () => { if (!win) return; if (win.isMinimized()) win.restore(); win.show(); win.focus(); if (MAC) app.focus({steal: true}) };
const INSIDE = /^(localhost|.*\.localhost|.*\.local|0\.0\.0\.0|127\..*|10\..*|192\.168\..*|169\.254\..*|172\.(1[6-9]|2\d|3[01])\..*|\[.*\])$/i, PANE = /^persist:(mate-[a-z0-9]{4,16}|trade)$/, ready = new Set();

const guardPane = part => {
  if (ready.has(part)) return; ready.add(part); const s = session.fromPartition(part);
  s.setUserAgent(s.getUserAgent().replace(/ (ALTHIVO|althivo|Electron)\/\S+/g, ''));
  s.setPermissionRequestHandler((c, what, done) => done(what === 'fullscreen')); s.setPermissionCheckHandler((c, what) => what === 'fullscreen');
  s.webRequest.onBeforeRequest((d, done) => { let u; try { u = new URL(d.url) } catch { return done({cancel: true}) } if (/^(data|blob|about|devtools|chrome-extension):$/.test(u.protocol)) return done({}); done({cancel: !/^(https?|wss?):$/.test(u.protocol) || INSIDE.test(u.hostname)}) });
  s.on('will-download', async (e, item) => { const name = item.getFilename(); item.pause(); const {response} = await dialog.showMessageBox(win, {type: 'question', message: `Save "${name}" from ${new URL(item.getURL()).hostname || 'this page'}?`, detail: 'Only save files from websites you trust.', buttons: ['Cancel', 'Save'], defaultId: 0, cancelId: 0}); if (response) { item.setSavePath(join(app.getPath('downloads'), `${Date.now().toString(36)}-${name.replace(/[/\\]/g, '_')}`)); item.resume() } else item.cancel() });
};

function open() {
  win = new BrowserWindow({
    width: 1320, height: 860, minWidth: 360, minHeight: 480, show: false, title: 'ALTHIVO', backgroundColor: '#000000',
    titleBarStyle: MAC ? 'hiddenInset' : 'default', trafficLightPosition: {x: 16, y: 15}, autoHideMenuBar: true,
    webPreferences: {preload: join(HERE, 'preload.cjs'), sandbox: true, contextIsolation: true, nodeIntegration: false, spellcheck: true, webviewTag: true, backgroundThrottling: false}
  });
  win.once('ready-to-show', () => win.show());
  win.on('closed', () => win = null);
  for (const [event, full] of [['enter-full-screen', true], ['leave-full-screen', false]]) win.on(event, () => win?.webContents.executeJavaScript(`document.documentElement.classList.toggle('full', ${full})`).catch(() => {}));
  win.webContents.setWindowOpenHandler(({url}) => { outside(url); return {action: 'deny'} });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(server.url)) { e.preventDefault(); outside(url) } });
  win.webContents.on('will-attach-webview', (e, prefs, params) => {
    if (!PANE.test(params.partition || '') || !/^(https:\/\/|about:blank$)/.test(params.src || '')) return e.preventDefault(); delete prefs.preload; delete prefs.preloadURL; Object.assign(prefs, {nodeIntegration: false, nodeIntegrationInSubFrames: false, contextIsolation: true, sandbox: true, webSecurity: true, allowRunningInsecureContent: false, backgroundThrottling: false}); guardPane(params.partition);
  });
  win.webContents.on('did-attach-webview', (e, c) => {
    c.setWindowOpenHandler(({url}) => { if (/^https:\/\//.test(url)) c.loadURL(url).catch(() => {}); return {action: 'deny'} });
    const stop = (e, url) => { if (!/^(https?:\/\/|about:blank$)/.test(url)) e.preventDefault() }; c.on('will-navigate', stop); c.on('will-redirect', stop); c.setMaxListeners(40);
  });
  win.webContents.on('render-process-gone', () => win?.reload());
  win.loadURL(server.url);
}

function menu() {
  const go = js => () => win?.webContents.executeJavaScript(js).catch(() => {});
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(MAC ? [{label: 'ALTHIVO', submenu: [{role: 'about'}, {type: 'separator'}, {label: 'Settings', accelerator: 'Cmd+,', registerAccelerator: false, click: go("show('settings', 'general')")}, {type: 'separator'}, {role: 'services'}, {type: 'separator'}, {role: 'hide'}, {role: 'hideOthers'}, {role: 'unhide'}, {type: 'separator'}, {role: 'quit'}]}] : []),
    {label: 'File', submenu: [{label: 'New chat', accelerator: 'CmdOrCtrl+N', registerAccelerator: false, click: go('startNew()')}, {label: 'New teammate', click: go('newMate()')}, {label: 'New project', click: go('projectBox()')}, {type: 'separator'}, MAC ? {role: 'close'} : {role: 'quit'}]},
    {role: 'editMenu'},
    {label: 'View', submenu: [{label: 'Sidebar', accelerator: 'CmdOrCtrl+\\', registerAccelerator: false, click: go('fold()')}, {role: 'reload'}, {type: 'separator'}, {role: 'resetZoom'}, {role: 'zoomIn'}, {role: 'zoomOut'}, {type: 'separator'}, {role: 'togglefullscreen'}]},
    {role: 'windowMenu'}
  ]));
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', front);
  app.whenReady().then(async () => {
    const mine = url => !!server && (url || '').startsWith(server.url), fine = ['media', 'notifications', 'clipboard-sanitized-write', 'fullscreen'];
    session.defaultSession.setPermissionRequestHandler(async (contents, what, done, details) => {
      if (!mine(details.requestingUrl) || !fine.includes(what)) return done(false);
      if (what === 'media' && details.mediaTypes?.includes('video')) return done(false);
      done(what === 'media' && MAC ? await systemPreferences.askForMediaAccess('microphone') : true);
    });
    session.defaultSession.setPermissionCheckHandler((contents, what, origin) => mine(origin.endsWith('/') ? origin : origin + '/') && fine.includes(what));
    try {
      server = await start({
        focus: front, openUrl: outside, async clearCache() { const n = await session.defaultSession.getCacheSize(); await session.defaultSession.clearCache(); return n },
        async pick() { const r = await dialog.showOpenDialog(win, {title: 'Choose a folder for your teammate', buttonLabel: 'Use this folder', properties: ['openDirectory', 'createDirectory']}); return r.canceled ? '' : r.filePaths[0] },
        trash: p => shell.trashItem(p), heat: () => MAC ? powerMonitor.getCurrentThermalState() : '',
        awake(on) { if (on && block === null) block = powerSaveBlocker.start('prevent-app-suspension'); else if (!on && block !== null) { powerSaveBlocker.stop(block); block = null } }
      });
    } catch (e) { dialog.showErrorBox('ALTHIVO could not start', e.message); return app.quit() }
    menu(); open();
    app.on('activate', () => { if (win) front(); else open() });
  });
  app.on('window-all-closed', () => { if (!MAC) app.quit() });
  app.on('quit', () => server?.stop());
}
