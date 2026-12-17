// Steam wing HUD: stage badge, floor progress, tower list, character art
// fallback, and BGM beat sync. Theme data comes from src/themes/; the engine
// only broadcasts the neutral 'steam:floor-changed' event (see game.js).

import { STAGES, stageAtFloor } from '../themes/royal_tower/stages.js';

const STRINGS = {
  ko: { floor: '목표 층수', endless: '무한 모드', endlessZone: '왕실 탑 · 무한 등반', companions: '합류한 동료' },
  'zh-CN': { floor: '目标层数', endless: '无尽模式', endlessZone: '王室之塔 · 无尽攀登', companions: '已加入的同伴' },
  en: { floor: 'Target floor', endless: 'Endless', endlessZone: 'Royal Tower · Endless Climb', companions: 'Companions' },
};

// BGM beat sync: wing characters bounce on .bpm-bounce (steps(2, end)).
export function setBeatBpm(bpm) {
  if (!bpm || bpm <= 0) return;
  document.documentElement.style.setProperty('--beat-duration', `${60 / bpm}s`);
}

// Character art is not delivered yet: if the <img> fails (or has no src),
// swap in the silhouette placeholder box instead of a broken-image icon.
function wireArtFallback(imgId, placeholderId) {
  const img = document.getElementById(imgId);
  const ph = document.getElementById(placeholderId);
  if (!img || !ph) return;
  const showPlaceholder = () => { img.classList.add('art-missing'); ph.classList.remove('art-missing'); };
  const showArt = () => { img.classList.remove('art-missing'); ph.classList.add('art-missing'); };
  img.addEventListener('error', showPlaceholder);
  img.addEventListener('load', showArt);
  if (!img.getAttribute('src')) showPlaceholder();
  else if (img.complete) (img.naturalWidth > 0 ? showArt : showPlaceholder)();
}

export function initSteamHud({ locale = 'ko', bpm = 128 } = {}) {
  const S = STRINGS[locale] || STRINGS.ko;
  const pick = (obj) => (obj && (obj[locale] || obj.ko || obj.en)) || '';
  const $ = (id) => document.getElementById(id);
  const codeEl = $('hudStageCode'), zoneEl = $('hudZoneName');
  const floorEl = $('hudFloor'), targetEl = $('hudTarget'), towerEl = $('towerList');
  if (!codeEl || !floorEl) return null;

  const floorLabel = $('hudFloorLabel');
  if (floorLabel) floorLabel.textContent = S.floor;
  const compLabel = $('companionsLabel');
  if (compLabel) compLabel.textContent = S.companions;

  // Tower progress rows are generated from the stage table (targetFloors).
  let rows = [];
  if (towerEl) {
    towerEl.innerHTML = '';
    rows = STAGES.map((s) => {
      const row = document.createElement('div');
      row.className = 'row';
      row.innerHTML = `<span class="dot">${s.stage}</span><span class="row-code">${s.code}</span>` +
        `<span class="row-zone"></span><span class="row-target">${s.targetFloors}F</span>`;
      row.querySelector('.row-zone').textContent = pick(s.zone);
      towerEl.append(row);
      return row;
    });
  }

  function render(floor) {
    const at = stageAtFloor(floor);
    if (at.endless) {
      codeEl.textContent = '∞';
      if (zoneEl) zoneEl.textContent = S.endlessZone;
      floorEl.textContent = String(floor);
      if (targetEl) targetEl.textContent = S.endless;
    } else {
      codeEl.textContent = at.stage.code;
      if (zoneEl) zoneEl.textContent = pick(at.stage.zone);
      floorEl.textContent = String(at.progress);
      if (targetEl) targetEl.textContent = String(at.stage.targetFloors);
      const roleEl = $('bossRole'), nameEl = $('bossName');
      if (roleEl) roleEl.textContent = pick(at.stage.bossRole);
      if (nameEl) nameEl.textContent = pick(at.stage.bossName);
    }
    rows.forEach((row, i) => {
      row.classList.toggle('now', !at.endless && i === at.index);
      row.classList.toggle('done', at.endless || i < at.index);
    });
  }

  render(0);
  window.addEventListener('steam:floor-changed', (e) => {
    const floor = e.detail && Number(e.detail.floor);
    if (Number.isFinite(floor)) render(floor);
  });

  wireArtFallback('princePortrait', 'princePlaceholder');
  wireArtFallback('bossStanding', 'bossPlaceholder');
  setBeatBpm(bpm);
  return { render, setBeatBpm };
}
