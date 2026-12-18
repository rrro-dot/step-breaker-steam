// Steam HUD (full-height 3-column theater + Clippy-style chibi overlay):
// stage badge, boss-frame progress gauge, boss/prince wings, chibi perches
// on UI frame edges (metaUnlocks; central lane is a no-fly zone),
// character art fallback, BGM beat sync, fail-assist, F9 debug drawer. Stage data comes from src/steam/data/stages.json (single source,
// via its generated JS mirror); the engine only broadcasts neutral events
// ('steam:floor-changed', 'steam:game-over') — see game.js.

import { STAGES, INFINITE_MODE, stageAtFloor } from './data/stages.js';

const STRINGS = {
  ko: { floor: '목표 층수', endless: '무한 모드', endlessZone: '왕실 탑 · 무한 등반', companions: '합류한 동료',
        assist: '👑 보스 직행 (어시스트)', gold: '골드',
        abilities: { lightning_dash: '번개돌진', fever: '피버', shield: '보호', sister_wave: '누나찬스',
          synergy_5: '시너지5', synergy_6: '시너지6', synergy_7: '시너지7', synergy_8: '시너지8' } },
  'zh-CN': { floor: '目标层数', endless: '无尽模式', endlessZone: '王室之塔 · 无尽攀登', companions: '已加入的同伴',
        assist: '👑 直达Boss（辅助）', gold: '金币',
        abilities: { lightning_dash: '闪电冲刺', fever: '狂热', shield: '守护', sister_wave: '姐姐应援',
          synergy_5: '协同5', synergy_6: '协同6', synergy_7: '协同7', synergy_8: '协同8' } },
  en: { floor: 'Target floor', endless: 'Endless', endlessZone: 'Royal Tower · Endless Climb', companions: 'Companions',
        assist: '👑 Skip to boss (assist)', gold: 'Gold',
        abilities: { lightning_dash: 'Lightning', fever: 'Fever', shield: 'Shield', sister_wave: 'Sister Wave',
          synergy_5: 'Synergy 5', synergy_6: 'Synergy 6', synergy_7: 'Synergy 7', synergy_8: 'Synergy 8' } },
};
const ABILITY_IDS = ['synergy_5', 'synergy_6', 'lightning_dash', 'fever',
  'shield', 'sister_wave', 'synergy_7', 'synergy_8'];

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

  // 18-row tower list removed from the in-game wing (element preserved in
  // #legacy-dom-vault for id compatibility). Stage jumps live in the lobby
  // stage select and the F9 debug drawer below.
  if (towerEl) towerEl.innerHTML = '';
  const rows = [];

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
    // Boss portrait frame is the progress gauge (no central-lane rail):
    // fill rises bottom->top. X-1 prelude = purple + silhouette until
    // 100% reveal; X-2 boss = ruby aura; endless = ruby, 100F cycle.
    const bossFrame = $('boss-portrait-box'), bossWrapEl = $('bossStandingWrap');
    if (bossFrame) {
      const ratio = at.endless ? ((floor % 100) / 100)
        : Math.min(1, at.progress / Math.max(1, at.stage.targetFloors));
      const prelude = !at.endless && at.stage.type === 'prelude';
      bossFrame.dataset.mode = prelude ? 'prelude' : 'boss';
      bossFrame.style.setProperty('--boss-progress', `${Math.round(ratio * 100)}%`);
      if (bossWrapEl) bossWrapEl.dataset.silhouette = String(prelude && ratio < 1);
    }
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

  // ---- chibi overlay: living skill perches (metaUnlocks order) --------
  // Gold is endless-only (A안 story gold multiplier is 0), so the left-wing
  // gold card only appears in endless mode instead of showing a dead 0.
  const goldCard = $('hudGoldCard'), goldEl = $('hudGold'), goldLabel = $('hudGoldLabel');
  if (goldLabel) goldLabel.textContent = S.gold;
  const slots = {};
  document.querySelectorAll('.chibi-perch[data-ability]').forEach((el) => {
    const id = el.dataset.ability;
    const nameEl = el.querySelector('.chibi-name');
    if (nameEl && S.abilities[id]) nameEl.textContent = S.abilities[id];
    slots[id] = { el, badge: el.querySelector('.chibi-badge'),
      fill: el.querySelector('.chibi-meter-fill'), dots: el.querySelector('.chibi-dots') };
  });
  let unlocks = new Set();
  let abilityEndless = false;
  let lastAbility = null;
  let feverWasActive = false;
  let feverCooldownUntil = 0;
  const isUnlocked = (id) => abilityEndless || unlocks.has(id);
  function setSlot(id, { locked, ratio = 0, badge = '', ready = false,
      active = false, cooldown = false, dots = 0, dotsOn = 0,
      badgeAlways = false }) {
    const slot = slots[id];
    if (!slot) return;
    slot.el.classList.toggle('locked', !!locked);
    slot.el.classList.toggle('ready', !locked && ready);
    slot.el.classList.toggle('active', !locked && active);
    slot.el.classList.toggle('cooldown', !locked && cooldown);
    slot.el.classList.toggle('show-badge', !locked && badgeAlways);
    if (slot.fill) slot.fill.style.width = `${Math.round(Math.max(0, Math.min(1, ratio)) * 100)}%`;
    if (slot.badge) slot.badge.textContent = locked ? '🔒' : badge;
    if (slot.dots && slot.dots.childElementCount !== dots) {
      slot.dots.innerHTML = '';
      for (let i = 0; i < dots; i++) slot.dots.append(document.createElement('i'));
    }
    if (slot.dots) [...slot.dots.children].forEach((d, i) =>
      d.classList.toggle('on', i < dotsOn));
  }
  function renderAbilities() {
    const a = lastAbility || {};
    const lightningLocked = !isUnlocked('lightning_dash') || a.lightningUnlocked === false;
    const lRatio = lightningLocked ? 0
      : a.lightningMax ? (a.lightningGauge || 0) / a.lightningMax : 0;
    setSlot('lightning_dash', { locked: lightningLocked, ratio: lRatio,
      ready: lRatio >= 1, badge: lRatio >= 1 ? '[⚡SPACE!]' : `${Math.round(lRatio * 100)}%` });
    const feverActive = (a.feverTimer || 0) > 0;
    if (feverWasActive && !feverActive) feverCooldownUntil = performance.now() + 2000;
    feverWasActive = feverActive;
    setSlot('fever', { locked: !isUnlocked('fever'),
      ratio: feverActive ? a.feverTimer / Math.max(0.1, a.feverDuration || 4.5)
        : (a.feverGauge || 0) / 100,
      active: feverActive, ready: !feverActive && (a.feverGauge || 0) >= 100,
      cooldown: !feverActive && performance.now() < feverCooldownUntil,
      badge: feverActive ? '✨' : `${Math.round(a.feverGauge || 0)}%` });
    const shieldMax = 2 + (isUnlocked('synergy_5') ? 1 : 0);
    setSlot('shield', { locked: !isUnlocked('shield'),
      ratio: (a.shieldStacks || 0) / shieldMax,
      ready: (a.shieldStacks || 0) > 0, cooldown: (a.shieldStacks || 0) <= 0,
      badge: `🛡x${a.shieldStacks || 0}`, badgeAlways: true,
      dots: shieldMax, dotsOn: a.shieldStacks || 0 });
    const sisterNeed = a.sisterNeed || 7;
    setSlot('sister_wave', { locked: !isUnlocked('sister_wave'),
      ratio: (a.sisterSteps || 0) / sisterNeed,
      ready: (a.sisterSteps || 0) >= sisterNeed - 1,
      badge: `${a.sisterSteps || 0}/${sisterNeed}`, badgeAlways: true,
      dots: sisterNeed, dotsOn: a.sisterSteps || 0 });
    // Sister perch climbs the left-wing inner edge as steps accumulate.
    const sisterSlot = slots.sister_wave;
    if (sisterSlot) {
      const r = Math.max(0, Math.min(1, (a.sisterSteps || 0) / sisterNeed));
      sisterSlot.el.style.setProperty('--perch-y', `${18 + Math.round(r * 54)}%`);
    }
    for (const id of ['synergy_5', 'synergy_6', 'synergy_7', 'synergy_8']) {
      const on = isUnlocked(id);
      setSlot(id, { locked: !on, ratio: on ? 1 : 0, badge: on ? 'ON' : '' });
    }
    if (goldCard) goldCard.style.display = abilityEndless ? '' : 'none';
    if (goldEl) goldEl.textContent = `${a.gold || 0} G`;
    // Prince portrait mood: fever / danger (low time) / hit.
    const wrap = $('princeWrap'), mood = $('princeMood');
    if (wrap) {
      const m = feverActive ? 'fever'
        : (a.hitFlash || 0) > 0 ? 'hit'
        : (a.timeGauge !== undefined && a.timeGauge < 25 && a.state === 'PLAYING') ? 'danger'
        : 'normal';
      wrap.dataset.mood = m;
      if (mood) mood.textContent = m === 'fever' ? '✨' : m === 'hit' ? '💢' : '💦';
    }
  }
  window.addEventListener('steam:meta-unlocks', (e) => {
    unlocks = new Set((e.detail && e.detail.unlocks) || []);
    abilityEndless = !!(e.detail && e.detail.endless);
    renderAbilities();
  });
  window.addEventListener('steam:ability-state', (e) => {
    lastAbility = e.detail || {};
    if (Array.isArray(lastAbility.unlocks) && lastAbility.unlocks.length) {
      unlocks = new Set(lastAbility.unlocks);
    }
    abilityEndless = !!lastAbility.endless;
    renderAbilities();
  });
  window.addEventListener('steam:ability-fired', (e) => {
    const slot = e.detail && slots[e.detail.id];
    if (!slot) return;
    slot.el.classList.remove('fired'); void slot.el.offsetWidth;
    slot.el.classList.add('fired');
    setTimeout(() => slot.el.classList.remove('fired'), 500);
  });
  renderAbilities();


  // ---- wing standing state machine (graybox) ---------------------------
  // Base phase from stage progress (floor-changed) / boss HP; interrupts
  // overlay it by priority: react_mock > react_dash > react_fever >
  // react_hit > react_combo. While an interrupt holds, lower-priority
  // triggers are ignored; a higher one overwrites. Expiry returns to Base.
  const REACT = {
    react_mock: { pri: 5, ms: 900 },
    react_dash: { pri: 4, ms: 800 },
    react_fever: { pri: 3, ms: 0 }, // held for the fever duration
    react_hit: { pri: 2, ms: 700 },
    react_combo: { pri: 1, ms: 600 },
  };
  const standing = {
    ratio: 0, bossFight: false, bossHpRatio: null,
    interrupt: null, timer: 0, prevCombo: 0, debugBase: null, debugFeverHold: false,
  };
  const princeBox = $('prince-portrait-box'), bossBox = $('bossStandingLabel');
  function basePhase() {
    if (standing.debugBase) return standing.debugBase;
    if (standing.bossFight) {
      return (standing.bossHpRatio !== null && standing.bossHpRatio <= 0.5)
        ? 'phase_3_damaged' : 'phase_3';
    }
    if (standing.ratio >= 0.85) return 'phase_3';
    if (standing.ratio >= 0.5) return 'phase_2';
    return 'phase_1';
  }
  function renderStanding(pop) {
    const key = standing.interrupt || basePhase();
    const wrapP = $('princeWrap'), wrapB = $('bossStandingWrap');
    if (wrapP) wrapP.dataset.standing = key;
    if (wrapB) wrapB.dataset.standing = key;
    if (princeBox) princeBox.textContent = `PRINCE: ${key}`;
    if (bossBox) bossBox.textContent = `BOSS: ${key}`;
    if (pop) {
      const cls = key === 'react_hit' ? 'is-shake' : 'is-pop';
      for (const box of [princeBox, bossBox]) {
        if (!box) continue;
        box.classList.remove('is-pop', 'is-shake'); void box.offsetWidth;
        box.classList.add(cls);
        setTimeout(() => box.classList.remove(cls), cls === 'is-pop' ? 160 : 200);
      }
    }
    return key;
  }
  function triggerReact(key, debugHold = false) {
    const spec = REACT[key];
    if (!spec) return false;
    if (standing.interrupt && spec.pri <= REACT[standing.interrupt].pri) {
      return false; // priority lock: lower/equal ignored while holding
    }
    standing.interrupt = key;
    standing.debugFeverHold = debugHold && key === 'react_fever';
    clearTimeout(standing.timer);
    if (standing.debugFeverHold) {
      // Debug-triggered fever has no real feverTimer; hold briefly so the
      // graybox state is visible, then return to Base like other reacts.
      standing.timer = setTimeout(() => {
        standing.debugFeverHold = false;
        standing.interrupt = null; renderStanding(false);
      }, 1500);
    } else if (spec.ms > 0) {
      standing.timer = setTimeout(() => {
        standing.interrupt = null; renderStanding(false);
      }, spec.ms);
    }
    renderStanding(true);
    return true;
  }
  function clearReact(key) {
    if (standing.interrupt !== key) return;
    standing.debugFeverHold = false;
    clearTimeout(standing.timer);
    standing.interrupt = null;
    renderStanding(false);
  }
  window.addEventListener('steam:floor-changed', (e) => {
    const d = e.detail || {};
    standing.debugBase = null;
    if (Number.isFinite(d.progressFloor) && Number.isFinite(d.targetFloor) && d.targetFloor > 0) {
      standing.ratio = Math.max(0, Math.min(1, d.progressFloor / d.targetFloor));
    }
    standing.bossFight = d.state === 'BOSS_FIGHT' || d.state === 'BOSS_INTRO';
    if (!standing.bossFight) standing.bossHpRatio = null;
    const combo = Number(d.combo) || 0;
    for (const t of [10, 20, 30]) {
      if (standing.prevCombo < t && combo >= t) triggerReact('react_combo');
    }
    standing.prevCombo = combo;
    renderStanding(false);
  });
  window.addEventListener('steam:boss-hp-changed', (e) => {
    const d = e.detail || {};
    standing.debugBase = null;
    standing.bossFight = true;
    standing.bossHpRatio = d.maxHp > 0 ? Math.max(0, d.hp / d.maxHp) : null;
    renderStanding(false);
  });
  window.addEventListener('steam:skill-triggered', (e) => {
    const skill = e.detail && e.detail.skill;
    if (skill === 'lightning_dash') triggerReact('react_dash');
    else if (skill === 'fever') triggerReact('react_fever');
    else if (skill === 'shield') triggerReact('react_hit');
    else if (skill === 'sister_wave') triggerReact('react_hit');
  });
  window.addEventListener('steam:player-mistake', (e) => {
    // Saved by shield: prince flinches. Unshielded: boss mocks the fall.
    triggerReact(e.detail && e.detail.savedByShield ? 'react_hit' : 'react_mock');
  });
  window.addEventListener('steam:ability-state', (e) => {
    // react_fever holds exactly for the fever duration.
    if (!standing.debugFeverHold && !((e.detail && e.detail.feverTimer) > 0)) {
      clearReact('react_fever');
    }
  });
  // Debug hook (F9 drawer buttons / console): react_* keys trigger the
  // interrupt, phase_* keys force the Base phase until the next real
  // floor/boss event, 'base' clears the force. Returns current state.
  window.__STEAM_DEBUG_REACT__ = (eventKey) => {
    const aliases = { mock: 'react_mock', dash: 'react_dash', fever: 'react_fever',
      hit: 'react_hit', combo: 'react_combo', lightning_dash: 'react_dash',
      shield: 'react_hit', sister_wave: 'react_hit',
      mistake: 'react_mock', mistake_saved: 'react_hit' };
    const key = aliases[eventKey] || eventKey;
    if (REACT[key]) triggerReact(key, true);
    else if (['phase_1', 'phase_2', 'phase_3', 'phase_3_damaged'].includes(key)) {
      standing.debugBase = key;
      standing.interrupt = null; clearTimeout(standing.timer);
      renderStanding(true);
    } else if (key === 'base') {
      standing.debugBase = null; renderStanding(false);
    }
    return { base: basePhase(), current: standing.interrupt || basePhase(),
             interrupt: standing.interrupt,
             priority: standing.interrupt ? REACT[standing.interrupt].pri : 0 };
  };
  renderStanding(false);

  // F9 debug drawer: stage jumps (replaces the always-on tower list).
  const drawer = document.createElement('div');
  drawer.id = 'debugStageDrawer';
  drawer.innerHTML = '<h3>🛠 F9 스테이지 점프 (디버그)</h3>';
  const drawerGrid = document.createElement('div');
  drawerGrid.className = 'drawer-grid';
  STAGES.forEach((st, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = st.id;
    b.addEventListener('click', () => {
      drawer.classList.remove('open'); b.blur();
      window.dispatchEvent(new CustomEvent('steam:start-stage',
        { detail: { stageIndex: i } }));
    });
    drawerGrid.append(b);
  });
  drawer.append(drawerGrid);
  const reactRow = document.createElement('div');
  reactRow.className = 'drawer-grid';
  reactRow.style.marginTop = '.5cqw';
  for (const key of ['react_mock', 'react_dash', 'react_fever', 'react_hit',
      'react_combo', 'phase_1', 'phase_2', 'phase_3', 'phase_3_damaged', 'base']) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = key;
    b.addEventListener('click', () => { window.__STEAM_DEBUG_REACT__(key); b.blur(); });
    reactRow.append(b);
  }
  drawer.append(reactRow);
  const stageEl2 = $('stage');
  if (stageEl2) stageEl2.append(drawer);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'F9') { e.preventDefault(); drawer.classList.toggle('open'); }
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
