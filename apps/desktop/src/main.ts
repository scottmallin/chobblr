import path from 'node:path';
import { app, BrowserWindow, protocol, session, shell } from 'electron';
import { serveInterface } from './interface';

const origin = 'app://chobblr';
// Development and test settings are ignored in the installed app.
const devUrl = app.isPackaged ? undefined : process.env.CHOBBLR_DEV_URL;
const folder = app.isPackaged
  ? path.join(process.resourcesPath, 'interface')
  : path.join(app.getAppPath(), '..', 'web', 'out');
const home = devUrl ?? `${origin}/`;

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

app.on('web-contents-created', (_event, contents) => {
  contents.setWindowOpenHandler(({ url }) => {
    if (URL.canParse(url) && new URL(url).protocol === 'https:') shell.openExternal(url);
    return { action: 'deny' };
  });
  contents.on('will-navigate', (event) => {
    if (new URL(event.url).origin !== new URL(home).origin) event.preventDefault();
  });
  contents.on('will-attach-webview', (event) => event.preventDefault());
});

function openWindow() {
  const window = new BrowserWindow({
    width: 1100,
    height: 720,
    minWidth: 480,
    minHeight: 480,
    backgroundColor: '#17151f',
    autoHideMenuBar: true,
    title: 'Chobblr',
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, webviewTag: false },
  });
  window.loadURL(home);
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => {
    const [window] = BrowserWindow.getAllWindows();
    if (window?.isMinimized()) window.restore();
    window?.focus();
  });
  app.on('window-all-closed', () => app.quit());
  // Not awaited: Electron is only ready once this file has finished loading.
  app.whenReady().then(() => {
    // Nothing needs the microphone, camera or screen yet, so refuse every request.
    session.defaultSession.setPermissionRequestHandler((_contents, _permission, decide) => decide(false));
    session.defaultSession.setPermissionCheckHandler(() => false);
    protocol.handle('app', (request) =>
      new URL(request.url).host === 'chobblr'
        ? serveInterface(folder, request.url)
        : new Response('Not found', { status: 404 }),
    );
    openWindow();
  });
}
