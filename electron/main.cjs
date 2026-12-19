'use strict';
// Step Breaker Steam — Electron 껍데기 (docs/PACKAGING.md 체크리스트 반영)
// - ES 모듈 CORS 회피: file:// 대신 app:// 커스텀 프로토콜로 저장소 루트 서빙
// - Steam 호출은 메인 프로세스 + IPC (contextIsolation 유지, nodeIntegration 금지)
// - Steam 바인딩 미확정: bridge는 no-op 스텁. 오버레이 테스트 후 여기에 연결.
const { app, BrowserWindow, protocol, net, ipcMain } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const { resolveAppPath } = require('./protocol-path.cjs');

const ROOT_DIR = path.join(__dirname, '..'); // 저장소 루트 (steam.html 위치)

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

function registerAppProtocol() {
  protocol.handle('app', (request) => {
    const filePath = resolveAppPath(ROOT_DIR, request.url);
    // Missing art placeholders are expected until assets land; answer a
    // quiet 404 ourselves instead of letting net.fetch log a file error
    // for every undelivered sprite/font on each launch.
    if (!filePath || !fs.existsSync(filePath)) {
      return new Response('Not found', { status: 404 });
    }
    return net.fetch(pathToFileURL(filePath).toString());
  });
}

// --- 세이브 어댑터: localStorage -> userData/save.json (Steam Auto-Cloud 연결용) ---
function saveFilePath() {
  return path.join(app.getPath('userData'), 'save.json');
}
ipcMain.handle('save:read', async () => {
  try {
    return await fs.promises.readFile(saveFilePath(), 'utf8');
  } catch {
    return null; // 첫 실행: 세이브 없음
  }
});
ipcMain.handle('save:write', async (_event, json) => {
  if (typeof json !== 'string') return false;
  await fs.promises.mkdir(path.dirname(saveFilePath()), { recursive: true });
  await fs.promises.writeFile(saveFilePath(), json, 'utf8');
  return true;
});
// Sync twins used by src/steam/save.js through the preload bridge.
// Write goes to a temp file then renames, so a crash mid-write cannot
// leave a truncated save.json behind.
ipcMain.on('save:read-sync', (event) => {
  try {
    event.returnValue = fs.readFileSync(saveFilePath(), 'utf8');
  } catch {
    event.returnValue = null; // 첫 실행: 세이브 없음
  }
});
ipcMain.on('save:write-sync', (event, json) => {
  if (typeof json !== 'string') { event.returnValue = false; return; }
  try {
    const target = saveFilePath();
    fs.mkdirSync(path.dirname(target), { recursive: true });
    const tmp = `${target}.tmp`;
    fs.writeFileSync(tmp, json, 'utf8');
    fs.renameSync(tmp, target);
    event.returnValue = true;
  } catch {
    event.returnValue = false;
  }
});

// --- Steam 브리지 스텁: 바인딩 확정 전까지 no-op ---
// 게임 코드는 중립 이벤트만 발생시키고, 여기서 받아 전달하는 구조를 유지한다.
ipcMain.handle('steam:unlock-achievement', async (_event, achievementId) => {
  // TODO(overlay test): steamworks.js vs steamworks-ffi-node 결정 후 구현.
  // Steam 미실행/미연결이어도 게임은 그대로 돌아가야 하므로 실패를 던지지 않는다.
  console.log('[steam stub] unlock-achievement:', achievementId);
  return false;
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 720, // 16:9 CENTERED_WINGS 기준
    useContentSize: true,
    backgroundColor: '#0B0B14',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.loadURL('app://game/steam.html');

  // F11 / Alt+Enter 전체화면 토글
  win.webContents.on('before-input-event', (_event, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11' || (input.alt && input.key === 'Enter')) {
      win.setFullScreen(!win.isFullScreen());
    }
  });
  return win;
}

app.whenReady().then(() => {
  registerAppProtocol();
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
