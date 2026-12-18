// Steam wing HUD: stage badge, floor progress, tower list, boss wing
// binding, character art fallback, BGM beat sync, and the fail-assist
// button. Stage data comes from src/steam/data/stages.json (single source,
// via its generated JS mirror); the engine only broadcasts neutral events
// ('steam:floor-changed', 'steam:game-over') — see game.js.

import { STAGES, INFINITE_MODE, stageAtFloor } from './data/stages.js';

const STRINGS = {
  ko: { floor: '목표 층수', endless: '무한 모드', endlessZone: '왕실 탑 · 무한 등반', companions: '합류한 동료',
        assist: '👑 보스 직행 (어시스트)' },
  'zh-CN': { floor: '目标层数', endless: '无尽模式', endlessZone: '王室之塔 · 无尽攀登', companions: '已加入的同伴',
        assist: '👑 直达Boss（辅助）' },
  en: { floor: 'Target floor', endless: 'Endless', endlessZone: 'Royal Tower · Endless Climb', companions: 'Companions',
        assist: '👑 Skip to boss (assist)' },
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
  if (!img || !ph) return null;
  const showPlaceholder = () => { img.classList.add('art-missing'); ph.classList.remove('art-missing'); };
  const showArt = () => { img.classList.remove('art-missing'); ph.classList.add('art-missing'); };
  img.addEventListener('error', showPlaceholder);
  img.addEventListener('load', showArt);
  const refresh = () => {
    if (!img.getAttribute('src')) showPlaceholder();
    else if (img.complete) (img.naturalWidth > 0 ? showArt : showPlaceholder)();
  };
  refresh();
  // Stage changes swap the boss art: set src, then re-evaluate the fallback.
  return {
    setSrc(src) {
      if (!src || img.getAttribute('src') === src) { refresh(); return; }
      img.setAttribute('src', src);
      refresh();
    },
  };
}

export function initSteamHud({ locale = 'ko' } = {}) {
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

  const bossArt = wireArtFallback('bossStanding', 'bossPlaceholder');
  wireArtFallback('princePortrait', 'princePlaceholder');

  // Tower progress rows are generated from the stage table (targetFloors).
  let rows = [];
  if (towerEl) {
    towerEl.innerHTML = '';
    rows = STAGES.map((s) => {
      const row = document.createElement('div');
      row.className = 'row';
      row.innerHTML = `<span class="dot">${s.stageNum}</span><span class="row-code">${s.floorCode}</span>` +
        `<span class="row-zone"></span><span class="row-target">${s.targetFloors}F</span>`;
      row.querySelector('.row-zone').textContent = pick(s.zoneName);
      towerEl.append(row);
      return row;
    });
  }

  // Stage-start binding: wings, BPM bounce, zone skin key. Runs once per
  // stage change (and once at init), not on every floor.
  let boundIndex = -2; // -2 = unbound, -1 = endless, >=0 = stage index
  let currentStage = null;
  function bindStage(at) {
    const idx = at.endless ? -1 : at.index;
    if (idx === boundIndex) return;
    boundIndex = idx;
    currentStage = at.endless ? null : at.stage;
    const stageEl = $('stage');
    if (at.endless) {
      setBeatBpm(INFINITE_MODE.defaultBpm);
      if (stageEl) stageEl.dataset.themeZone = 'default';
      return;
    }
    const s = at.stage;
    setBeatBpm(s.audio && s.audio.bpm);
    // Skin hook: zone key on the stage element for wing CSS; zones without
    // assets keep the default skin (no matching CSS rules yet).
    if (stageEl) stageEl.dataset.themeZone = s.themeZone || 'default';
    const roleEl = $('bossRole'), nameEl = $('bossName');
    if (roleEl) roleEl.textContent = pick(s.boss.role);
    if (nameEl) nameEl.textContent = pick(s.boss.name);
    if (bossArt && s.boss.assets) bossArt.setSrc(s.boss.assets.idle);
  }

  let forceEndless = false; // shell endless mode runs the 100F cycle from 0F
  let hintIndex = -1; // engine's current stage index (boundary disambiguation)
  function render(floor) {
    let at = forceEndless
      ? { index: STAGES.length, stage: null, progress: floor, endless: true }
      : stageAtFloor(floor);
    // A stage that just started sits on the previous stage's target floor,
    // which stageAtFloor attributes to the previous stage. The engine's
    // stage index hint wins when the floor is inside that stage's span.
    if (!at.endless && hintIndex > at.index && hintIndex < STAGES.length) {
      const start = STAGES.slice(0, hintIndex).reduce((a, x) => a + x.targetFloors, 0);
      if (floor === start) {
        at = { index: hintIndex, stage: STAGES[hintIndex], startFloor: start,
               bossFloor: start + STAGES[hintIndex].targetFloors,
               progress: floor - start, endless: false };
      }
    }
    bindStage(at);
    if (at.endless) {
      codeEl.textContent = '∞';
      if (zoneEl) zoneEl.textContent = S.endlessZone;
      floorEl.textContent = String(floor);
      if (targetEl) targetEl.textContent = S.endless;
    } else {
      codeEl.textContent = at.stage.floorCode;
      if (zoneEl) zoneEl.textContent = pick(at.stage.zoneName);
      floorEl.textContent = String(at.progress);
      if (targetEl) targetEl.textContent = String(at.stage.targetFloors);
    }
    rows.forEach((row, i) => {
      row.classList.toggle('now', !at.endless && i === at.index);
      row.classList.toggle('done', at.endless || i < at.index);
    });
    // Reaching a later stage counts as success: reset the fail streak.
    if (!at.endless && failStage >= 0 && at.index > failStage) resetFails();
    if (at.endless) resetFails();
  }

  // Assist: after assistAfterFails consecutive game overs in the same
  // stage, expose "skip to boss" in the game-over overlay.
  const assistBtn = $('btnAssistBoss');
  let failStage = -1;
  let failCount = 0;
  function resetFails() {
    failStage = -1;
    failCount = 0;
    if (assistBtn) assistBtn.classList.add('hidden');
  }
  if (assistBtn) {
    assistBtn.textContent = S.assist;
    assistBtn.classList.add('hidden');
    assistBtn.addEventListener('click', () => {
      const idx = failStage;
      resetFails(); // assist consumed
      if (idx >= 0) {
        window.dispatchEvent(new CustomEvent('steam:assist-boss',
          { detail: { stageIndex: idx } }));
      }
    });
  }
  let countedThisRun = false; // one fail count per run, however often game-over fires
  window.addEventListener('steam:run-started', () => { countedThisRun = false; });
  window.addEventListener('steam:game-over', (e) => {
    if (countedThisRun) return;
    const floor = e.detail && Number(e.detail.floor);
    if (!Number.isFinite(floor)) return;
    countedThisRun = true;
    const at = stageAtFloor(floor);
    if (at.endless) { resetFails(); return; }
    if (at.index === failStage) failCount += 1;
    else { failStage = at.index; failCount = 1; }
    // Assist jumps straight to a boss fight: boss stages only.
    const need = at.stage.type === 'boss'
      ? ((at.stage.gimmicks && at.stage.gimmicks.assistAfterFails) || Infinity)
      : Infinity;
    if (assistBtn) assistBtn.classList.toggle('hidden', failCount < need);
  });

  render(0);
  window.addEventListener('steam:floor-changed', (e) => {
    const floor = e.detail && Number(e.detail.floor);
    forceEndless = !!(e.detail && e.detail.endless);
    if (e.detail && Number.isFinite(e.detail.stageIndex)) {
      hintIndex = e.detail.stageIndex;
    }
    if (Number.isFinite(floor)) render(floor);
  });

  return {
    render,
    setBeatBpm,
    getCurrentStage: () => currentStage,
    getCurrentStageIndex: () => boundIndex,
    getFailState: () => ({ failStage, failCount }),
  };
}
