'use strict';
// 렌더러에는 이 좁은 API만 노출한다. 게임 코드는 window.steamBridge 유무로
// 데스크톱/브라우저를 구분하고, 없으면 기존 localStorage 경로를 쓴다.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('steamBridge', {
  readSave: () => ipcRenderer.invoke('save:read'),
  writeSave: (json) => ipcRenderer.invoke('save:write', json),
  // Sync variants for src/steam/save.js, which reads progress while
  // building menus. The payload is one small JSON string, written only
  // on progress changes, so the brief block is acceptable.
  readSaveSync: () => ipcRenderer.sendSync('save:read-sync'),
  writeSaveSync: (json) => ipcRenderer.sendSync('save:write-sync', json),
  unlockAchievement: (achievementId) =>
    ipcRenderer.invoke('steam:unlock-achievement', achievementId),
});
