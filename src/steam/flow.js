// Steam scene flow (18 stages: chapter prelude X-1 + boss stage X-2):
// TITLE_MENU → STORY_INTRO → STAGE_CLIMB → (prelude) PRELUDE_CLEAR taunt →
// next STAGE_CLIMB … → BOSS_INTRO → BOSS_FIGHT → VICTORY_TALK →
// BAD_END / GOOD_END → next chapter prelude … → EPILOGUE.
// Helltaker-style direct loop: a correct answer advances straight to the
// next stage; there is no reward-shop detour in story mode. Chapters
// whose dialogue is unwritten use placeholder dialogue data, so every
// boss stage reaches VICTORY_TALK.
//
// The engine stays theme-neutral and only broadcasts neutral events
// (steam:run-started / floor-changed / boss-intro / boss-fight /
// boss-cleared / shop-closed / dying / game-over); this layer owns menus,
// progress saving (src/steam/save.js) and the wrong-answer return rules:
//   - first VICTORY_TALK entry saves reachedDialogue[stageId] = true
//   - BAD_END records badEndingsUnlocked, retry restarts the stage at 0F
//   - reached stages get a [대화창 직행] button (corner + Esc pause menu)
//   - Space during DYING/GAMEOVER instantly restarts the current stage
// Entering 1-2 for the first time (save-flagged) shows the lightning
// dash unlock banner; 1-1 runs with the dash locked by stage params.

import { STAGES, META_UNLOCKS, stageAtFloor } from './data/stages.js';
import { createSaveStore } from './save.js';

const STRINGS = {
  ko: { title: 'STEP BREAKER', sub: '왕실 탑 · 막내 왕자의 등반', story: '▶ 스토리 시작',
    continueStory: '▶ 이어하기', stageSelect: '🗼 스테이지 선택', endless: '♾️ 무한 모드',
    gallery: '🖼️ 갤러리', settings: '⚙️ 설정', back: '← 돌아가기', skip: 'SKIP ≫', next: '다음 ▼',
    locked: '🔒 미해금', clearMark: '✔ 클리어', reachedMark: '💬 대화 도달',
    galleryCg: '해금 CG (동료 합류)', galleryBad: '배드엔딩 도감', none: '아직 없음',
    lang: '언어', volume: '음량', mute: '사운드 켜기/끄기',
    pause: '일시정지', resume: '▶ 계속 등반', toTitle: '🏠 타이틀로',
    direct: '💬 대화창 직행', tutorial: '← → 방향 계단으로 이동',
    joinBanner: (name) => `✨ ${name} 동료 합류!`, clearBanner: (code) => `👑 ${code} 클리어!`,
    epilogueTitle: 'EPILOGUE', toEndless: '♾️ 무한 모드 시작',
    lightningUnlock: '⚡ 번개 대시 해금! Space / ◀+▶ / ⚡ 버튼',
    preludeNext: (id) => `▶ ${id} 시작`, preludeMark: '전초전', bossMark: '보스전' },
  'zh-CN': { title: 'STEP BREAKER', sub: '王室之塔 · 小王子的攀登', story: '▶ 开始故事',
    continueStory: '▶ 继续', stageSelect: '🗼 选择楼层', endless: '♾️ 无尽模式',
    gallery: '🖼️ 画廊', settings: '⚙️ 设置', back: '← 返回', skip: 'SKIP ≫', next: '继续 ▼',
    locked: '🔒 未解锁', clearMark: '✔ 已通关', reachedMark: '💬 已到达对话',
    galleryCg: '已解锁CG（同伴加入）', galleryBad: '坏结局图鉴', none: '暂无',
    lang: '语言', volume: '音量', mute: '声音开/关',
    pause: '暂停', resume: '▶ 继续攀登', toTitle: '🏠 回标题',
    direct: '💬 直达对话', tutorial: '← → 朝台阶方向移动',
    joinBanner: (name) => `✨ ${name} 加入队伍！`, clearBanner: (code) => `👑 ${code} 通关！`,
    epilogueTitle: 'EPILOGUE', toEndless: '♾️ 开始无尽模式',
    lightningUnlock: '⚡ 闪电冲刺解锁！Space / ◀+▶ / ⚡ 按钮',
    preludeNext: (id) => `▶ 开始 ${id}`, preludeMark: '前哨战', bossMark: 'Boss战' },
  en: { title: 'STEP BREAKER', sub: 'Royal Tower · The Youngest Prince', story: '▶ Start story',
    continueStory: '▶ Continue', stageSelect: '🗼 Stage select', endless: '♾️ Endless mode',
    gallery: '🖼️ Gallery', settings: '⚙️ Settings', back: '← Back', skip: 'SKIP ≫', next: 'Next ▼',
    locked: '🔒 Locked', clearMark: '✔ Cleared', reachedMark: '💬 Talk reached',
    galleryCg: 'Unlocked CG (companions)', galleryBad: 'Bad-ending collection', none: 'None yet',
    lang: 'Language', volume: 'Volume', mute: 'Toggle sound',
    pause: 'Paused', resume: '▶ Keep climbing', toTitle: '🏠 Title',
    direct: '💬 Skip to dialogue', tutorial: '← → step toward the stairs',
    joinBanner: (name) => `✨ ${name} joined!`, clearBanner: (code) => `👑 ${code} cleared!`,
    epilogueTitle: 'EPILOGUE', toEndless: '♾️ Start endless mode',
    lightningUnlock: '⚡ Lightning dash unlocked! Space / ◀+▶ / ⚡ button',
    preludeNext: (id) => `▶ Start ${id}`, preludeMark: 'Prelude', bossMark: 'Boss' },
};

// Strict chapter loop: CHAPTER_INTRO → STAGE_CLIMB → BOSS_REACHED →
// BOSS_FIGHT → VICTORY_TALK → (BAD_END | ALLY_JOIN) → NEXT_CHAPTER →
// CHAPTER_INTRO … (X-1 prelude: CHAPTER_INTRO → STAGE_CLIMB →
// PRELUDE_CLEAR → NEXT_CHAPTER → X-2 CHAPTER_INTRO.)
export const FLOW_STATES = ['TITLE_MENU', 'STORY_INTRO', 'CHAPTER_INTRO',
  'STAGE_CLIMB', 'PRELUDE_CLEAR', 'BOSS_REACHED', 'BOSS_FIGHT',
  'VICTORY_TALK', 'BAD_END', 'ALLY_JOIN', 'NEXT_CHAPTER', 'EPILOGUE'];

export function initSteamFlow({ locale = 'ko', flowText = {}, dialogueStages = [0],
  dev = false, storage = null } = {}) {
  const stage = document.getElementById('stage');
  if (!stage || document.getElementById('flowOverlay')) return null;
  const S = STRINGS[locale] || STRINGS.ko;
  const pick = (obj) => (obj && (obj[locale] || obj.ko || obj.en)) || '';
  const store = createSaveStore(storage);
  const $ = (id) => document.getElementById(id);

  const ov = document.createElement('div');
  ov.id = 'flowOverlay'; ov.className = 'flow-overlay';
  ov.innerHTML = '<div class="flow-panel" id="flowPanel"></div>';
  const directBtn = document.createElement('button');
  directBtn.id = 'flowDirectBtn'; directBtn.type = 'button'; directBtn.textContent = S.direct;
  const tutorial = document.createElement('div');
  tutorial.id = 'flowTutorial'; tutorial.textContent = S.tutorial;
  const taunt = document.createElement('div');
  taunt.id = 'flowTaunt';
  const banner = document.createElement('div');
  banner.id = 'flowBanner';
  const nextBtn = document.createElement('button');
  nextBtn.id = 'flowNextBtn'; nextBtn.type = 'button';
  // Scene-transition banners (stage start / boss WARNING / CLEAR stamp)
  // + cinematic letterbox bars. z-index 30 per spec, pointer-events none.
  const scene = document.createElement('div');
  scene.id = 'flowSceneBanner';
  scene.innerHTML = '<div class="scene-kicker"></div><div class="scene-title"></div>'
    + '<div class="scene-sub"></div>';
  const letterTop = document.createElement('div');
  letterTop.id = 'flowLetterTop'; letterTop.className = 'flow-letterbox top';
  const letterBot = document.createElement('div');
  letterBot.id = 'flowLetterBot'; letterBot.className = 'flow-letterbox bot';
  stage.append(ov, directBtn, tutorial, taunt, banner, nextBtn,
    scene, letterTop, letterBot);
  const panel = $('flowPanel');

  let state = 'TITLE_MENU';
  let mode = null; // 'story' | 'endless'
  let stageIndex = 0;
  let floor = 0;
  let introIdx = 0;
  let pendingBadEnd = null; // {stageIndex} until the fall finishes
  let pendingNextStage = null; // prelude cleared: stage index to start next
  let engineDying = false;
  let engineGameOver = false;
  let pauseOpen = false;
  let bannerTimer = null;
  let tauntTimer = null;
  let sceneTimer = null;
  let letterTimer = null;
  let lastStartedStage = -1;
  // Boss archetype hint by neutral engine pattern key.
  const ARCHETYPE = { gold_toad: 'RUSH!', iron_giant: 'PARRY!',
    slime_king: 'RHYTHM!', bomb_lord: 'RUSH!' };
  // Action-milestone tier hint (3·6·9 chapters) overrides pattern hint.
  const TIER_HINT = { 1: 'RUSH!', 2: 'PARRY!', 3: 'RHYTHM!' };
  function showScene(kind, kicker, title, sub, ms) {
    scene.className = `open ${kind}`;
    scene.querySelector('.scene-kicker').textContent = kicker || '';
    scene.querySelector('.scene-title').textContent = title || '';
    scene.querySelector('.scene-sub').textContent = sub || '';
    if (sceneTimer) clearTimeout(sceneTimer);
    sceneTimer = setTimeout(() => { scene.className = ''; }, ms);
  }
  function hideScene(kind) {
    if (kind && !scene.classList.contains(kind)) return;
    scene.className = '';
    if (sceneTimer) clearTimeout(sceneTimer);
  }
  function showLetterbox(ms) {
    letterTop.classList.add('open'); letterBot.classList.add('open');
    if (letterTimer) clearTimeout(letterTimer);
    letterTimer = setTimeout(() => {
      letterTop.classList.remove('open'); letterBot.classList.remove('open');
    }, ms);
  }

  const save = () => store.load();
  // Permanent ability unlocks (stages.json metaUnlocks is the order source).
  // The engine/HUD only receive the neutral id list; endless unlocks all.
  function dispatchMetaUnlocks(endless = false) {
    window.dispatchEvent(new CustomEvent('steam:meta-unlocks',
      { detail: { unlocks: [...save().metaUnlocks], endless } }));
  }
  function grantUnlock(id) {
    if (!id || save().metaUnlocks.includes(id)) return false;
    store.update((sv) => { if (!sv.metaUnlocks.includes(id)) sv.metaUnlocks.push(id); });
    return true;
  }
  function grantChapterUnlock(chapter) {
    const def = META_UNLOCKS.find((u) => u.unlockAfterChapter === chapter);
    if (def) grantUnlock(def.id);
  }
  const stageData = (i) => STAGES[i];
  const badEndingId = (i) => {
    const s = stageData(i);
    return `bad_${s.chapter}_${String(s.boss.id).split('_')[0]}`;
  };
  const canDirect = () => mode === 'story' && dialogueStages.includes(stageIndex)
    && !!save().reachedDialogue[stageData(stageIndex).id];

  function setState(next) {
    if (state === next && stage.dataset.flowState === next) { updateDirectBtn(); return; }
    state = next;
    stage.dataset.flowState = next;
    window.dispatchEvent(new CustomEvent('steam:flow-state',
      { detail: { state: next, stageIndex, mode } }));
    updateDirectBtn();
    tutorial.classList.toggle('open',
      state === 'STAGE_CLIMB' && mode === 'story' && stageIndex === 0 && floor <= 5);
  }
  function updateDirectBtn() {
    directBtn.classList.toggle('open',
      state === 'STAGE_CLIMB' && canDirect() && !pauseOpen);
  }
  function showBanner(text) {
    banner.textContent = text;
    banner.classList.add('open');
    if (bannerTimer) clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => banner.classList.remove('open'), 2400);
  }
  function pauseGame(on) {
    const bp = $('btnPause');
    if (!bp) return;
    const paused = bp.textContent.trim() === '▶';
    if (on && !paused) bp.click();
    if (!on && paused) bp.click();
  }
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function menuButton(label, onClick, { disabled = false, lock = '' } = {}) {
    const b = el('button', 'flow-btn');
    b.type = 'button'; b.disabled = disabled;
    b.append(el('span', '', label));
    if (lock) b.append(el('span', 'flow-lock', lock));
    b.addEventListener('click', (e) => { e.stopPropagation(); b.blur(); if (!disabled) onClick(); });
    return b;
  }
  function openPanel(nodes) {
    panel.innerHTML = '';
    nodes.forEach((n) => panel.append(n));
    ov.classList.add('open');
    const first = panel.querySelector('.flow-btn:not(:disabled)');
    if (first) first.classList.add('selected');
  }
  function closePanel() { ov.classList.remove('open'); pauseOpen = false; }

  // ---- screens -----------------------------------------------------------
  function showTitle() {
    mode = null;
    setState('TITLE_MENU');
    const sv = save();
    const menu = el('div', 'flow-menu');
    menu.append(
      menuButton(sv.highestClearedStage > 0 ? S.continueStory : S.story, startStory),
      menuButton(S.stageSelect, showStageSelect),
      menuButton(S.endless, startEndless,
        { disabled: !(sv.infiniteUnlocked || dev), lock: sv.infiniteUnlocked || dev ? '' : S.locked }),
      menuButton(S.gallery, showGallery),
      menuButton(S.settings, showSettings),
    );
    const logo = el('div', 'flow-logo bpm-bounce', S.title);
    openPanel([logo, el('div', 'flow-sub', S.sub), menu]);
  }
  function showStageSelect() {
    const sv = save();
    const grid = el('div', 'flow-grid');
    STAGES.forEach((s, i) => {
      const unlocked = dev || i <= sv.highestClearedStage;
      const b = menuButton(`${s.id} ${pick(s.boss.name)}`,
        () => startStage(i), { disabled: !unlocked, lock: unlocked ? '' : S.locked });
      b.classList.add('flow-stage-btn');
      const marks = [s.type === 'boss' ? S.bossMark : S.preludeMark];
      if (i < sv.highestClearedStage) marks.push(S.clearMark);
      if (sv.reachedDialogue[s.id]) marks.push(S.reachedMark);
      b.append(el('small', '', marks.join(' · ')));
      grid.append(b);
    });
    openPanel([el('div', 'flow-logo', S.stageSelect), grid,
      menuButton(S.back, showTitle)]);
  }
  function showGallery() {
    const sv = save();
    const cg = STAGES.filter((s, i) => s.type === 'boss' && i < sv.highestClearedStage)
      .map((s) => `${s.id} ${pick(s.boss.name)}`);
    const list = el('div', 'flow-list');
    list.append(el('div', '', S.galleryCg),
      el('div', cg.length ? '' : 'dim', cg.join(' · ') || S.none),
      el('div', '', S.galleryBad),
      el('div', sv.badEndingsUnlocked.length ? '' : 'dim',
        sv.badEndingsUnlocked.join(' · ') || S.none));
    openPanel([el('div', 'flow-logo', S.gallery), list, menuButton(S.back, showTitle)]);
  }
  function showSettings() {
    const row1 = el('div', 'flow-setting');
    const sel = document.createElement('select');
    sel.id = 'flowLangSelect';
    [['ko', '한국어'], ['zh-CN', '简体中文'], ['en', 'English']].forEach(([v, label]) => {
      const o = el('option', '', label); o.value = v; o.selected = v === locale; sel.append(o);
    });
    sel.addEventListener('change', () => {
      const url = new URL(location.href);
      url.searchParams.set('lang', sel.value);
      location.href = url.toString();
    });
    row1.append(el('span', '', S.lang), sel);
    const row2 = el('div', 'flow-setting');
    const vol = document.createElement('input');
    vol.id = 'flowVolume'; vol.type = 'range'; vol.min = '0'; vol.max = '100';
    let settings = {};
    try { settings = JSON.parse(localStorage.getItem('sb_steam_settings_v1') || '{}'); } catch (e) { settings = {}; }
    vol.value = String(Number.isFinite(settings.volume) ? settings.volume : 80);
    vol.addEventListener('change', () => {
      settings.volume = Number(vol.value);
      try { localStorage.setItem('sb_steam_settings_v1', JSON.stringify(settings)); } catch (e) { /* ignore */ }
    });
    row2.append(el('span', '', S.volume), vol);
    openPanel([el('div', 'flow-logo', S.settings), row1, row2,
      menuButton(S.mute, () => { const m = $('btnMute'); if (m) m.click(); }),
      menuButton(S.back, showTitle)]);
  }
  function showIntro() {
    const cuts = flowText.intro || [];
    if (!cuts.length) { startStage(0); return; }
    setState('STORY_INTRO');
    introIdx = 0;
    const renderCut = () => {
      const cut = cuts[introIdx];
      const row = el('div', 'flow-row');
      row.append(
        menuButton(S.skip, () => startStage(0)),
        menuButton(S.next, () => {
          introIdx += 1;
          if (introIdx >= cuts.length) startStage(0); else renderCut();
        }));
      openPanel([el('div', 'flow-intro-emoji bpm-bounce', cut.emoji || '👑'),
        el('div', 'flow-intro-text', pick(cut)), row]);
    };
    renderCut();
  }
  function showPause() {
    pauseOpen = true;
    pauseGame(true);
    const menu = el('div', 'flow-menu');
    menu.append(menuButton(S.resume, closePause));
    if (canDirect()) menu.append(menuButton(S.direct, openDirectDialogue));
    menu.append(menuButton(S.toTitle, () => { closePanel(); showTitle(); }));
    openPanel([el('div', 'flow-logo', S.pause), menu]);
    updateDirectBtn();
  }
  function closePause() {
    closePanel();
    pauseGame(false);
    updateDirectBtn();
  }
  function showEpilogue() {
    store.update((sv) => {
      sv.highestClearedStage = Math.max(sv.highestClearedStage, STAGES.length);
      sv.infiniteUnlocked = true;
    });
    setState('EPILOGUE');
    pauseGame(true);
    const menu = el('div', 'flow-menu');
    menu.append(menuButton(S.toEndless, startEndless), menuButton(S.toTitle, showTitle));
    openPanel([el('div', 'flow-logo', S.epilogueTitle),
      el('div', 'flow-cg bpm-bounce', '👑🐰🦊🐉'),
      el('div', 'flow-intro-text', pick(flowText.epilogue)), menu]);
  }

  // ---- run control -------------------------------------------------------
  function startStory() {
    const sv = save();
    const fresh = sv.highestClearedStage === 0
      && !Object.keys(sv.reachedDialogue).length;
    if (fresh) { showIntro(); return; }
    startStage(Math.min(sv.highestClearedStage, STAGES.length - 1));
  }
  function startStage(i) {
    mode = 'story';
    stageIndex = Math.max(0, Math.min(STAGES.length - 1, i));
    floor = stageIndex === 0 ? 0
      : STAGES.slice(0, stageIndex).reduce((a, s) => a + s.targetFloors, 0);
    pendingBadEnd = null;
    pendingNextStage = null;
    engineDying = false; engineGameOver = false;
    closePanel();
    nextBtn.classList.remove('open');
    taunt.classList.remove('open');
    setState('CHAPTER_INTRO');
    const sd = stageData(stageIndex);
    const isRetry = lastStartedStage === stageIndex;
    lastStartedStage = stageIndex;
    const introMs = isRetry ? 300 : 900;
    showScene('stage', `CHAPTER ${sd.chapter}`, `STAGE ${sd.id}`,
      `GOAL : ${sd.targetFloors}F`, introMs);
    const introStage = stageIndex;
    setTimeout(() => {
      if (state === 'CHAPTER_INTRO' && stageIndex === introStage && mode === 'story') {
        setState('STAGE_CLIMB');
      }
    }, introMs);
    if (stageData(stageIndex).id === '1-2') grantUnlock('lightning_dash');
    // Quiz boss stage: keep the answer-character hint in the right-wing
    // taunt bubble for the whole climb (placeholder slot from stages.json).
    if (sd.bossType === 'quiz' && sd.tauntHint) {
      taunt.textContent = pick(sd.tauntHint);
      taunt.classList.add('open');
    }
    dispatchMetaUnlocks(false);
    window.dispatchEvent(new CustomEvent('steam:start-stage',
      { detail: { stageIndex } }));
    updateDirectBtn();
    // First-ever entry into 1-2: lightning dash unlock banner (once,
    // save-flagged so retries/replays do not repeat it).
    if (stageData(stageIndex).id === '1-2' && !save().lightningUnlockBannerSeen) {
      store.update((sv) => { sv.lightningUnlockBannerSeen = true; });
      showBanner(S.lightningUnlock);
    }
  }
  function startEndless() {
    mode = 'endless';
    pendingBadEnd = null;
    engineDying = false; engineGameOver = false;
    closePanel();
    setState('STAGE_CLIMB');
    dispatchMetaUnlocks(true);
    window.dispatchEvent(new CustomEvent('steam:start-endless'));
    updateDirectBtn();
  }
  function recordBadEnd() {
    if (!pendingBadEnd) return;
    const id = badEndingId(pendingBadEnd.stageIndex);
    store.update((sv) => {
      if (!sv.badEndingsUnlocked.includes(id)) sv.badEndingsUnlocked.push(id);
    });
    pendingBadEnd = null;
  }
  function restartStage() {
    recordBadEnd(); // skipping the fall still collects the bad ending
    startStage(stageIndex);
  }
  function openDirectDialogue() {
    if (!canDirect()) return;
    closePanel();
    setState('VICTORY_TALK');
    window.dispatchEvent(new CustomEvent('steam:open-dialogue',
      { detail: { stageIndex } }));
  }
  function recordClear(i) {
    store.update((sv) => {
      sv.highestClearedStage = Math.max(sv.highestClearedStage, i + 1);
    });
    // Chapter-clear permanent ability (fever/shield/sister_wave/synergy_*).
    if (stageData(i).type === 'boss') {
      grantChapterUnlock(stageData(i).chapter);
      dispatchMetaUnlocks(false);
    }
    if (stageData(i).type === 'boss') {
      showBanner(S.joinBanner(pick(stageData(i).boss.name)));
    }
  }
  // Prelude clear: boss standing taunts one line from the right wing,
  // one button (or Enter/Space) starts the boss stage immediately.
  function showPreludeClear(i) {
    recordClear(i);
    showScene('clear', '', 'CLEAR!', '', 1000);
    pendingNextStage = i + 1;
    setState('PRELUDE_CLEAR');
    pauseGame(true);
    const line = stageData(i).taunt;
    const nextSd = stageData(i + 1);
    const hint = nextSd && nextSd.bossType === 'quiz' ? pick(nextSd.tauntHint) : '';
    if (line || hint) {
      taunt.textContent = [line ? pick(line) : '', hint].filter(Boolean).join(' ');
      taunt.classList.add('open');
    }
    nextBtn.textContent = S.preludeNext(stageData(i + 1).id);
    nextBtn.classList.add('open');
    updateDirectBtn();
  }
  // ALLY_JOIN: boss joins + chapter ability unlock cut-in. Waits for
  // Space/Enter (NEXT_CHAPTER) — never auto-advances.
  function showAllyJoin(i) {
    setState('ALLY_JOIN');
    pendingNextStage = i + 1;
    pauseGame(true);
    const sd = stageData(i);
    const unlock = META_UNLOCKS.find((u) => u.unlockAfterChapter === sd.chapter);
    showScene('join', 'ALLY JOIN!', S.joinBanner(pick(sd.boss.name)),
      unlock ? `🔓 ${unlock.id}` : '', 2400);
    nextBtn.textContent = i + 1 >= STAGES.length
      ? S.epilogueTitle : S.preludeNext(stageData(i + 1).id);
    nextBtn.classList.add('open');
    updateDirectBtn();
  }
  function advancePending() {
    if (pendingNextStage === null) return;
    const next = pendingNextStage;
    setState('NEXT_CHAPTER');
    if (next >= STAGES.length) { pendingNextStage = null; nextBtn.classList.remove('open'); showEpilogue(); }
    else startStage(next);
  }
  nextBtn.addEventListener('click', (e) => {
    e.stopPropagation(); nextBtn.blur();
    advancePending();
  });
  directBtn.addEventListener('click', (e) => { e.stopPropagation(); directBtn.blur(); openDirectDialogue(); });

  // ---- engine / dialogue events ------------------------------------------
  // Keep flow state in sync even when a stage start comes from outside
  // this layer (dev tools / future shell shortcuts dispatch the same
  // neutral events startStage/startEndless use).
  window.addEventListener('steam:start-stage', (e) => {
    if (!e.detail) return;
    mode = 'story';
    stageIndex = Math.max(0, Math.min(STAGES.length - 1,
      Math.floor(e.detail.stageIndex) || 0));
    if (stageData(stageIndex).id === '1-2') grantUnlock('lightning_dash');
    dispatchMetaUnlocks(false);
  });
  window.addEventListener('steam:start-endless', () => { mode = 'endless'; });
  window.addEventListener('steam:floor-changed', (e) => {
    if (!e.detail) return;
    floor = Number(e.detail.floor) || 0;
    if (mode === 'story') {
      const at = stageAtFloor(floor);
      // The boundary floor belongs to the stage that ends there; a stage
      // that just started on that floor must not be downgraded to it.
      const startFloor = STAGES.slice(0, stageIndex)
        .reduce((a, s) => a + s.targetFloors, 0);
      if (!at.endless && !(at.index < stageIndex && floor <= startFloor)) {
        stageIndex = at.index;
      }
    }
    if (state === 'STAGE_CLIMB') setState('STAGE_CLIMB'); // refresh tutorial/direct
  });
  window.addEventListener('steam:boss-intro', () => {
    if (mode !== 'story') return;
    setState('BOSS_REACHED');
    const sd = stageData(stageIndex);
    showScene('warning', 'WARNING // BOSS', pick(sd.boss.name),
      TIER_HINT[sd.actionTier] || ARCHETYPE[sd.boss.patternKey] || 'RUSH!', 1100);
    stage.classList.remove('scene-shake'); void stage.offsetWidth;
    stage.classList.add('scene-shake');
    setTimeout(() => stage.classList.remove('scene-shake'), 180);
    const lines = flowText.bossIntro
      && flowText.bossIntro[stageData(stageIndex).boss.dialogueId];
    if (lines && lines.length) {
      taunt.textContent = pick(lines[0]);
      taunt.classList.add('open');
      if (tauntTimer) clearTimeout(tauntTimer);
      tauntTimer = setTimeout(() => taunt.classList.remove('open'), 2600);
    }
  });
  // Quiz boss reached (1·2·4·5·7·8): WARNING skipped, short meet cut-in,
  // then the engine offers the clear to dialogue → VICTORY_TALK directly.
  window.addEventListener('steam:boss-reached', (e) => {
    if (mode !== 'story' || !e.detail) return;
    stageIndex = e.detail.stageIndex;
    setState('BOSS_REACHED');
    const sd = stageData(stageIndex);
    taunt.classList.remove('open');
    showScene('stage', pick(sd.boss.role), pick(sd.boss.name), '💬', 650);
  });
  window.addEventListener('steam:boss-fight', () => {
    if (mode !== 'story') return;
    taunt.classList.remove('open');
    setState('BOSS_FIGHT');
  });
  window.addEventListener('steam:stage-cleared', (e) => {
    if (mode !== 'story' || !e.detail) return;
    e.preventDefault(); // claim: taunt screen owns the transition
    showPreludeClear(e.detail.stageIndex);
  });
  window.addEventListener('steam:boss-cleared', (e) => {
    if (mode !== 'story' || !e.detail) return;
    const i = e.detail.stageIndex;
    if (e.defaultPrevented) { setState('VICTORY_TALK'); return; }
    // No dialogue claimed the clear (should not happen: placeholder data
    // covers every boss stage). Advance directly — never a shop detour.
    recordClear(i);
    showAllyJoin(i);
  });
  window.addEventListener('steam:dialogue-opened', (e) => {
    if (!e.detail) return;
    const s = stageData(e.detail.stageIndex);
    if (s) {
      store.update((sv) => { sv.reachedDialogue[s.id] = true; });
    }
    if (mode === 'story') {
      setState('VICTORY_TALK');
      if (e.detail.auto && !e.detail.direct && s.bossType !== 'quiz') {
        // Action boss clear only: CLEAR stamp + hitstop + letterbox.
        // Quiz bosses arrive via the meet cut-in, no stamp.
        window.dispatchEvent(new CustomEvent('steam:hitstop',
          { detail: { sec: 0.4 } }));
        showScene('clear', '', 'CLEAR!', '', 1000);
        showLetterbox(1400);
      }
    }
  });
  window.addEventListener('steam:dialogue-closed', (e) => {
    if (mode !== 'story' || !e.detail) return;
    const i = e.detail.stageIndex;
    if (e.detail.correct) {
      recordClear(i);
      showAllyJoin(i); // waits for Space/Enter → NEXT_CHAPTER
    } else {
      pendingBadEnd = { stageIndex: i };
      setState('BAD_END');
    }
  });
  // Wrong answer: enter BAD_END on the knockback event itself and hold it
  // through DYING/GAMEOVER (dialogue-closed normally sets it first; this
  // keeps the state even if event order or engine state differs).
  window.addEventListener('steam:wrong-choice', () => {
    if (mode !== 'story') return;
    if (!pendingBadEnd) pendingBadEnd = { stageIndex };
    setState('BAD_END');
  });
  window.addEventListener('steam:dying', () => {
    engineDying = true;
    if (pendingBadEnd && mode === 'story') setState('BAD_END'); // hold through the fall
  });
  window.addEventListener('steam:game-over', () => {
    engineDying = false;
    engineGameOver = true;
    const wasBadEnd = !!pendingBadEnd;
    recordBadEnd();
    if (wasBadEnd && mode === 'story') setState('BAD_END'); // until retry/title
    updateDirectBtn();
  });
  window.addEventListener('steam:run-started', () => {
    engineDying = false;
    engineGameOver = false;
  });

  // ---- input: Esc pause, instant stage retry, menu keys ------------------
  const btnRestart = $('btnRestart');
  if (btnRestart) {
    btnRestart.addEventListener('click', (e) => {
      if (mode !== 'story') return;
      e.preventDefault(); e.stopPropagation();
      restartStage();
    }, true);
  }
  document.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'a', 'd', 'A', 'D'].includes(e.key)) {
      hideScene('stage'); // first direction input cancels stage banner
      if (state === 'CHAPTER_INTRO') setState('STAGE_CLIMB');
    }
    if (scene.classList.contains('warning')
        && (e.key === ' ' || e.key === 'Enter')) {
      hideScene('warning');
      window.dispatchEvent(new CustomEvent('steam:boss-intro-skip'));
    }
    if (e.defaultPrevented) return; // dialogue layer already consumed this key
    const dlgOpen = document.getElementById('dlgOverlay')
      && document.getElementById('dlgOverlay').classList.contains('open');
    if (dlgOpen) return;
    if (e.key === 'Escape') {
      if (pauseOpen) { e.preventDefault(); closePause(); }
      else if (mode === 'story' && (state === 'CHAPTER_INTRO' || state === 'STAGE_CLIMB' || state === 'BOSS_FIGHT')
        && !engineDying && !engineGameOver) {
        e.preventDefault(); showPause();
      }
      return;
    }
    if (pendingNextStage !== null && nextBtn.classList.contains('open')) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault(); e.stopPropagation();
        advancePending();
      }
      return;
    }
    if (ov.classList.contains('open')) {
      const btns = [...panel.querySelectorAll('.flow-btn:not(:disabled)')];
      if (!btns.length) return;
      const cur = Math.max(0, btns.findIndex((b) => b.classList.contains('selected')));
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        btns[cur].classList.remove('selected');
        const next = (cur + (e.key === 'ArrowDown' ? 1 : btns.length - 1)) % btns.length;
        btns[next].classList.add('selected');
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault(); e.stopPropagation();
        btns[cur].click();
      }
      return;
    }
    // Instant retry: Space within the fall / game-over restarts this stage.
    if (mode === 'story' && (engineDying || engineGameOver)
      && (e.key === ' ' || e.key === 'Enter' || e.key === 'r' || e.key === 'R')) {
      e.preventDefault(); e.stopPropagation();
      restartStage();
    }
  }, true);

  showTitle();
  return {
    getState: () => state,
    getMode: () => mode,
    getStageIndex: () => stageIndex,
    getSave: () => save(),
    store,
    startStage,
    startEndless,
    showTitle,
    restartStage,
  };
}
