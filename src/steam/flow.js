// Steam scene flow: 13-state pipeline (18 stages: chapter prelude X-1 +
// boss stage X-2, SPLIT_CHAPTER_STAGES flag below).
// INTRO_MOVIE -> TITLE -> MAIN_MENU -> PROLOGUE -> CHAPTER_INTRO
// (STAGE n START! slam on X-1 entry only, maxReachedChapter saved)
// -> STAGE_CLIMB -> BOSS_REACHED (center boss reveal) -> DIALOGUE
// (2-choice) -> quiz correct ALLY_JOIN / action correct BOSS_FIGHT
// -> ALLY_JOIN -> next CHAPTER_INTRO ... chapter 9 -> EPILOGUE ->
// CREDITS -> MAIN_MENU.
// Wrong answer / fight defeat -> BAD_END -> retry the same X-2 from
// 0F (not the chapter start, no dialogue direct-jump, no slam).
// X-1 clear: hard stop, silhouette released, taunt/tauntHint cut-in
// (X1_CLEAR_POPUP) -> Space/Enter/Click -> X-2 0F directly (no slam).
// Chapter Select always starts at X-1.
// Helltaker-style direct loop: no reward-shop detour in story mode.
// Chapters whose dialogue is unwritten use placeholder dialogue data.
//
// The engine stays theme-neutral and only broadcasts neutral events
// (steam:run-started / floor-changed / boss-reached / boss-intro /
// boss-fight / boss-cleared / dying / game-over); this layer owns
// menus, progress saving (src/steam/save.js: maxReachedChapter,
// clearedChapters, metaUnlocks) and the BAD_END chapter-restart rule.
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
    preludeNext: (id) => `▶ ${id} 시작`, preludeMark: '전초전', bossMark: '보스전',
    pressAny: 'PRESS ANY KEY', newGame: '▶ NEW GAME', continueGame: '▶ CONTINUE',
    chapterSelect: '🗼 CHAPTER SELECT', options: '⚙️ OPTIONS', credits: 'CREDITS',
    lockedChapter: 'LOCKED', chapter: (n) => `CHAPTER ${n}` },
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
    preludeNext: (id) => `▶ 开始 ${id}`, preludeMark: '前哨战', bossMark: 'Boss战',
    pressAny: 'PRESS ANY KEY', newGame: '▶ NEW GAME', continueGame: '▶ CONTINUE',
    chapterSelect: '🗼 CHAPTER SELECT', options: '⚙️ OPTIONS', credits: 'CREDITS',
    lockedChapter: 'LOCKED', chapter: (n) => `CHAPTER ${n}` },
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
    preludeNext: (id) => `▶ Start ${id}`, preludeMark: 'Prelude', bossMark: 'Boss',
    pressAny: 'PRESS ANY KEY', newGame: '▶ NEW GAME', continueGame: '▶ CONTINUE',
    chapterSelect: '🗼 CHAPTER SELECT', options: '⚙️ OPTIONS', credits: 'CREDITS',
    lockedChapter: 'LOCKED', chapter: (n) => `CHAPTER ${n}` },
};

// The 13 states + X1_CLEAR_POPUP substate for the X-1/X-2 split.
export const FLOW_STATES = ['INTRO_MOVIE', 'TITLE', 'MAIN_MENU', 'PROLOGUE',
  'CHAPTER_INTRO', 'STAGE_CLIMB', 'BOSS_REACHED', 'DIALOGUE', 'BOSS_FIGHT',
  'BAD_END', 'ALLY_JOIN', 'EPILOGUE', 'CREDITS',
  'X1_CLEAR_POPUP'];
// Keep X-1/X-2 split; flip to merge into one climb per chapter later.
export const SPLIT_CHAPTER_STAGES = true;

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
  const reveal = document.createElement('div');
  reveal.id = 'flowBossReveal';
  reveal.innerHTML = '<div class="reveal-figure">👑</div>'
    + '<div class="reveal-name"></div><div class="reveal-role"></div>'
    + '<div class="reveal-taunt"></div><div class="reveal-prompt"></div>';
  stage.append(ov, directBtn, tutorial, taunt, banner, nextBtn,
    scene, letterTop, letterBot, reveal);
  const panel = $('flowPanel');

  let state = 'INTRO_MOVIE';
  let mode = null; // 'story' | 'endless'
  let stageIndex = 0;
  let floor = 0;
  let introIdx = 0;
  let prologueAdvance = null;
  let pendingBadEnd = null; // {stageIndex} until the fall finishes
  let badEndStage = null; // X-2 index remembered for BAD_END retry after recording
  let preludeClearAt = 0; // cut-in input guard timestamp
  let bossReachedAt = 0; // BOSS_REACHED confirm-input guard timestamp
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
  const canDirect = () => false; // BAD_END retries X-2 0F; no dialogue direct-jump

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
  let movieTimer = null;
  function showIntroMovie() {
    mode = null;
    setState('INTRO_MOVIE');
    const cuts = ['👑', '🗼', '🐰', '⚡'];
    let ci = 0;
    const fig = el('div', 'flow-movie-figure bpm-bounce', cuts[0]);
    const video = document.createElement('video');
    video.id = 'flowIntroVideo'; video.className = 'flow-movie-video';
    video.muted = true; video.playsInline = true;
    // Source slot: set window.__STEAM_INTRO_MOVIE__ to a URL when the
    // opening movie exists; otherwise the placeholder animatic plays.
    const src = typeof window !== 'undefined' && window.__STEAM_INTRO_MOVIE__;
    if (src) { video.src = src; video.play().catch(() => {}); }
    openPanel([video, fig, el('div', 'flow-sub', 'INTRO MOVIE (placeholder)'),
      el('div', 'flow-sub', S.skip)]);
    const tick = setInterval(() => { ci = (ci + 1) % cuts.length; fig.textContent = cuts[ci]; }, 900);
    if (movieTimer) clearTimeout(movieTimer);
    movieTimer = setTimeout(() => { clearInterval(tick); if (state === 'INTRO_MOVIE') showTitleScreen(); }, 3600);
    ov.onclick = () => { if (state === 'INTRO_MOVIE') { clearInterval(tick); clearTimeout(movieTimer); showTitleScreen(); } };
  }
  function showTitleScreen() {
    mode = null;
    setState('TITLE');
    const logo = el('div', 'flow-logo bpm-bounce', S.title);
    openPanel([logo, el('div', 'flow-sub', S.sub),
      el('div', 'flow-press-any bpm-bounce', S.pressAny)]);
    ov.onclick = () => { if (state === 'TITLE') showMainMenu(); };
  }
  function showTitle() { showMainMenu(); } // legacy alias (pause/epilogue return)
  function hasProgress() {
    const sv = save();
    return sv.highestClearedStage > 0 || sv.maxReachedChapter > 0;
  }
  function showMainMenu() {
    mode = null;
    ov.onclick = null;
    setState('MAIN_MENU');
    const menu = el('div', 'flow-menu');
    menu.append(
      menuButton(S.newGame, () => { resetRunState(); showPrologue(); }),
      menuButton(S.continueGame, () => {
        // CONTINUE always re-enters the last reached chapter at X-1.
        const ch = Math.max(1, Math.min(9, save().maxReachedChapter || 1));
        startStage((ch - 1) * 2);
      }, { disabled: !hasProgress(), lock: hasProgress() ? '' : S.locked }),
      menuButton(S.chapterSelect, showChapterSelect),
      menuButton(S.options, showOptions),
    );
    const logo = el('div', 'flow-logo bpm-bounce', S.title);
    openPanel([logo, el('div', 'flow-sub', S.sub), menu]);
  }
  function showChapterSelect() {
    const sv = save();
    const grid = el('div', 'flow-grid flow-chapter-grid');
    for (let ch = 1; ch <= 9; ch++) {
      const unlocked = dev || ch <= sv.maxReachedChapter;
      const bossStage = STAGES[ch * 2 - 1];
      const b = menuButton(`${S.chapter(ch)}`,
        () => startStage((ch - 1) * 2),
        { disabled: !unlocked, lock: unlocked ? '' : S.lockedChapter });
      b.classList.add('flow-stage-btn');
      const marks = [pick(bossStage.boss.name)];
      if (sv.clearedChapters.includes(ch)) marks.push(S.clearMark);
      b.append(el('small', '', marks.join(' · ')));
      grid.append(b);
    }
    openPanel([el('div', 'flow-logo', S.chapterSelect), grid,
      menuButton(S.back, showMainMenu)]);
  }
  function showOptions() {
    const sv = save();
    const menu = el('div', 'flow-menu');
    menu.append(
      menuButton(S.endless, startEndless,
        { disabled: !(sv.infiniteUnlocked || dev), lock: sv.infiniteUnlocked || dev ? '' : S.locked }),
      menuButton(S.gallery, showGallery),
      menuButton(S.settings, showSettings),
      menuButton(S.back, showMainMenu),
    );
    openPanel([el('div', 'flow-logo', S.options), menu]);
  }
  function showPrologue() {
    const cuts = flowText.intro || [];
    if (!cuts.length) { startStage(0); return; }
    setState('PROLOGUE');
    introIdx = 0;
    const renderCut = () => {
      const cut = cuts[introIdx];
      const advance = () => {
        introIdx += 1;
        if (introIdx >= cuts.length) startStage(0); else renderCut();
      };
      prologueAdvance = advance;
      const row = el('div', 'flow-row');
      row.append(menuButton(S.skip, () => startStage(0)),
        menuButton(S.next, advance));
      openPanel([el('div', 'flow-intro-emoji bpm-bounce', cut.emoji || '👑'),
        el('div', 'flow-intro-text', pick(cut)), row]);
      ov.onclick = (e) => { if (state === 'PROLOGUE' && e.target === ov) advance(); };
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
      sv.maxReachedChapter = 9;
      if (!sv.clearedChapters.includes(9)) sv.clearedChapters.push(9);
    });
    setState('EPILOGUE');
    pauseGame(true);
    const menu = el('div', 'flow-menu');
    menu.append(menuButton(S.next, showCredits));
    openPanel([el('div', 'flow-logo', S.epilogueTitle),
      el('div', 'flow-cg bpm-bounce', '👑🐰🦊🐉'),
      el('div', 'flow-intro-text', pick(flowText.epilogue)), menu]);
  }
  function showCredits() {
    setState('CREDITS');
    const lines = ['STEP BREAKER', '', 'Game Design / Programming', '(placeholder)',
      '', 'Art', '(placeholder)', '', 'Music', '(placeholder)', '',
      'Thanks for playing!'];
    const roll = el('div', 'flow-credits-roll', lines.join('\n'));
    openPanel([el('div', 'flow-logo', S.credits), roll,
      menuButton(S.back, showMainMenu)]);
    setTimeout(() => { if (state === 'CREDITS') showMainMenu(); }, 8000);
  }

  // ---- run control -------------------------------------------------------
  // NEW GAME resets only current-run state (floor/combo/abilities/temp
  // flags live in the engine and reset on the stage-0 start); permanent
  // maxReachedChapter / clearedChapters / metaUnlocks are preserved.
  function resetRunState() {
    pendingBadEnd = null; badEndStage = null; pendingNextStage = null;
    engineDying = false; engineGameOver = false;
    floor = 0; stageIndex = 0; lastStartedStage = -1;
  }
  function startStory() {
    const sv = save();
    const fresh = sv.highestClearedStage === 0
      && !Object.keys(sv.reachedDialogue).length;
    if (fresh) { showPrologue(); return; }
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
    ov.onclick = null;
    nextBtn.classList.remove('open');
    taunt.classList.remove('open');
    reveal.classList.remove('open', 'prelude-popup');
    const sd = stageData(stageIndex);
    const isChapterStart = !SPLIT_CHAPTER_STAGES || sd.type === 'prelude';
    if (isChapterStart) {
      store.update((sv) => {
        sv.maxReachedChapter = Math.max(sv.maxReachedChapter, sd.chapter);
      });
    }
    setState(isChapterStart ? 'CHAPTER_INTRO' : 'STAGE_CLIMB');
    lastStartedStage = stageIndex;
    // STAGE n START! slam is X-1 (chapter start) only; X-2 entry
    // (prelude-clear advance, BAD_END retry, continue) has no banner.
    const introMs = isChapterStart ? 1300 : 0; // slam 1.2~1.5s on every X-1 entry
    if (isChapterStart) {
      showScene('stage', `CHAPTER ${sd.chapter}`,
        `STAGE ${sd.chapter} START!`, `GOAL : ${sd.targetFloors}F`, introMs);
      stage.classList.remove('scene-shake'); void stage.offsetWidth;
      stage.classList.add('scene-shake');
      setTimeout(() => stage.classList.remove('scene-shake'), 220);
    }
    const introStage = stageIndex;
    setTimeout(() => {
      if (state === 'CHAPTER_INTRO' && stageIndex === introStage && mode === 'story') {
        setState('STAGE_CLIMB');
        // Release the engine input hold set for the slam duration.
        window.dispatchEvent(new CustomEvent('steam:climb-begin',
          { detail: { stageIndex: introStage } }));
      }
    }, introMs);
    if (stageData(stageIndex).id === '1-2') grantUnlock('lightning_dash');
    // Every X-2 stage keeps its one-line tauntHint in the right-wing
    // bubble for the whole climb (placeholder slot from stages.json).
    if (sd.type === 'boss' && sd.tauntHint) {
      taunt.textContent = pick(sd.tauntHint);
      taunt.classList.add('open');
    }
    dispatchMetaUnlocks(false);
    window.dispatchEvent(new CustomEvent('steam:start-stage',
      { detail: { stageIndex } }));
    updateDirectBtn();
    // Entry into 1-2: lightning dash unlock toast every time (the
    // gauge itself starts at 0% — engine run reset), flag kept for
    // save compatibility / unlock derivation.
    if (stageData(stageIndex).id === '1-2') {
      if (!save().lightningUnlockBannerSeen) {
        store.update((sv) => { sv.lightningUnlockBannerSeen = true; });
      }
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
    badEndStage = pendingBadEnd.stageIndex;
    const id = badEndingId(pendingBadEnd.stageIndex);
    store.update((sv) => {
      if (!sv.badEndingsUnlocked.includes(id)) sv.badEndingsUnlocked.push(id);
    });
    pendingBadEnd = null;
  }
  function restartStage() {
    recordBadEnd(); // skipping the fall still collects the bad ending
    // BAD_END: retry the same boss stage X-2 from 0F (full reset) —
    // not the chapter start (X-1), not a dialogue direct-jump.
    // Climb death: retry the current stage.
    const wasBadEnd = badEndStage !== null || state === 'BAD_END';
    const target = wasBadEnd ? (badEndStage ?? stageIndex) : stageIndex;
    badEndStage = null;
    startStage(target);
  }
  function openDirectDialogue() {
    if (!canDirect()) return;
    closePanel();
    setState('DIALOGUE');
    window.dispatchEvent(new CustomEvent('steam:open-dialogue',
      { detail: { stageIndex } }));
  }
  function recordClear(i) {
    store.update((sv) => {
      sv.highestClearedStage = Math.max(sv.highestClearedStage, i + 1);
      if (stageData(i).type === 'boss'
          && !sv.clearedChapters.includes(stageData(i).chapter)) {
        sv.clearedChapters.push(stageData(i).chapter);
        sv.clearedChapters.sort((a, b) => a - b);
      }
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
  // Prelude clear: engine hard-stops at the target floor and the HUD
  // releases the boss silhouette at 100%; the boss taunts one line
  // (X-1 taunt + X-2 tauntHint for quiz chapters) in the right wing.
  // Space/Enter/Click (or the button) then starts X-2 at 0F directly,
  // with no STAGE slam.
  function showPreludeClear(i) {
    preludeClearAt = Date.now();
    recordClear(i);
    pendingNextStage = i + 1;
    setState('X1_CLEAR_POPUP');
    pauseGame(true);
    const line = stageData(i).taunt;
    const nextSd = stageData(i + 1);
    const hint = nextSd ? pick(nextSd.tauntHint) : '';
    // Central large boss popup + taunt/tauntHint: held until the player
    // presses Space/Enter or clicks — never auto-skips to X-2.
    taunt.classList.remove('open');
    reveal.querySelector('.reveal-name').textContent = pick(nextSd.boss.name);
    reveal.querySelector('.reveal-role').textContent =
      `${S.chapter(nextSd.chapter)} · ${pick(nextSd.boss.role)}`;
    reveal.querySelector('.reveal-taunt').textContent =
      [line ? pick(line) : '', hint].filter(Boolean).join(' ');
    reveal.querySelector('.reveal-prompt').textContent = 'Space / Enter / Click ▶';
    reveal.classList.add('prelude-popup', 'open');
    nextBtn.textContent = S.preludeNext(stageData(i + 1).id);
    nextBtn.classList.add('open');
    updateDirectBtn();
  }
  // ALLY_JOIN: boss joins + chapter ability unlock cut-in. Waits for
  // Space/Enter (next stage) — never auto-advances.
  function showAllyJoin(i) {
    reveal.classList.remove('open');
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
    // Ignore the input that was already in flight when X-1 cleared so
    // the taunt cut-in is actually seen before X-2 starts.
    if (state === 'X1_CLEAR_POPUP' && Date.now() - preludeClearAt < 350) return;
    const next = pendingNextStage;
    if (next >= STAGES.length) { pendingNextStage = null; nextBtn.classList.remove('open'); showEpilogue(); }
    else startStage(next);
  }
  nextBtn.addEventListener('click', (e) => {
    e.stopPropagation(); nextBtn.blur();
    advancePending();
  });
  // X1_CLEAR_POPUP cut-in: a click anywhere advances to X-2 0F
  // (Space/Enter handled in the keydown path below).
  stage.addEventListener('click', () => {
    if (state === 'X1_CLEAR_POPUP') advancePending();
    else if (state === 'BOSS_REACHED') confirmBossReached();
  });
  function confirmBossReached() {
    if (state !== 'BOSS_REACHED') return;
    if (Date.now() - bossReachedAt < 350) return; // in-flight input guard
    window.dispatchEvent(new CustomEvent('steam:open-dialogue',
      { detail: { stageIndex } }));
  }
  // Direction buttons during DYING/GAMEOVER/BAD_END must retry through
  // the shell (BAD_END -> X-2 0F), not leak into the engine's own
  // game-over restart (which resets to cumulative floor 0).
  stage.addEventListener('pointerdown', (e) => {
    if (mode !== 'story') return;
    if (!(state === 'BAD_END' || engineDying || engineGameOver)) return;
    if (!e.target.closest || !e.target.closest('#btnLeft, #btnRight')) return;
    e.preventDefault(); e.stopPropagation();
    restartStage();
  }, true);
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
    reveal.classList.remove('open');
    setState('BOSS_FIGHT');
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
  // Boss reached (quiz + action): hard stop already applied by engine.
  // Big central reveal, then DIALOGUE opens over it. Action bosses fight
  // only after a correct answer (steam:start-boss-fight).
  window.addEventListener('steam:boss-reached', (e) => {
    if (mode !== 'story' || !e.detail) return;
    stageIndex = e.detail.stageIndex;
    setState('BOSS_REACHED');
    const sd = stageData(stageIndex);
    bossReachedAt = Date.now();
    taunt.classList.remove('open');
    reveal.querySelector('.reveal-name').textContent = pick(sd.boss.name);
    reveal.querySelector('.reveal-role').textContent =
      `${S.chapter(sd.chapter)} · ${pick(sd.boss.role)}`;
    reveal.querySelector('.reveal-taunt').textContent = '';
    reveal.querySelector('.reveal-prompt').textContent = 'Space / Enter / Click ▶';
    reveal.classList.add('prelude-popup', 'open');
    // No auto-advance: DIALOGUE opens only on confirm input
    // (Space/Enter/Click, handled in keydown / stage click below).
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
    recordClear(i);
    showScene('clear', '', 'CLEAR!', '', 1000);
    showLetterbox(1400);
    showAllyJoin(i);
  });
  window.addEventListener('steam:dialogue-opened', (e) => {
    if (!e.detail) return;
    const s = stageData(e.detail.stageIndex);
    if (s) {
      store.update((sv) => { sv.reachedDialogue[s.id] = true; });
    }
    if (mode === 'story') setState('DIALOGUE');
  });
  window.addEventListener('steam:dialogue-closed', (e) => {
    if (mode !== 'story' || !e.detail) return;
    const i = e.detail.stageIndex;
    if (e.detail.correct && stageData(i).bossType === 'action') {
      // Correct answer establishes the fight: DIALOGUE -> BOSS_FIGHT.
      reveal.classList.remove('open');
      window.dispatchEvent(new CustomEvent('steam:start-boss-fight',
        { detail: { stageIndex: i } }));
    } else if (e.detail.correct) {
      recordClear(i);
      reveal.classList.remove('open');
      showAllyJoin(i); // waits for Space/Enter → next stage
    } else {
      reveal.classList.remove('open');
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
    if (mode === 'story' && state === 'BOSS_FIGHT' && !pendingBadEnd) {
      pendingBadEnd = { stageIndex }; // fight defeat -> BAD_END
    }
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
    if (state === 'INTRO_MOVIE') {
      e.preventDefault(); e.stopPropagation();
      if (movieTimer) clearTimeout(movieTimer);
      showTitleScreen(); return;
    }
    if (state === 'TITLE') {
      e.preventDefault(); e.stopPropagation();
      showMainMenu(); return;
    }
    if (state === 'PROLOGUE') {
      if (e.key === 'Escape') { e.preventDefault(); startStage(0); return; }
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault(); e.stopPropagation();
        if (prologueAdvance) prologueAdvance();
        return;
      }
    }
    if (state === 'CREDITS' && (e.key === ' ' || e.key === 'Escape' || e.key === 'Enter')) {
      e.preventDefault(); showMainMenu(); return;
    }
    if (state === 'CHAPTER_INTRO') {
      // Slam holds 1.2~1.5s: climb input is blocked in the engine
      // (steam:climb-begin releases it); keys here do not skip it.
      if (e.key !== 'Escape') { e.preventDefault(); e.stopPropagation(); return; }
    }
    if (state === 'BOSS_REACHED' && (e.key === ' ' || e.key === 'Enter')) {
      e.preventDefault(); e.stopPropagation();
      confirmBossReached(); return;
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
    if (state === 'BAD_END'
        && [' ', 'Enter', 'r', 'R', 'ArrowLeft', 'ArrowRight',
          'a', 'd', 'A', 'D', 'j', 'l', 'J', 'L'].includes(e.key)) {
      e.preventDefault(); e.stopPropagation();
      restartStage(); return;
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
    // Instant retry: Space/direction within the fall / game-over
    // restarts this stage through the shell (never the engine's own
    // cumulative-0 restart).
    if (mode === 'story' && (engineDying || engineGameOver)
      && [' ', 'Enter', 'r', 'R', 'ArrowLeft', 'ArrowRight',
        'a', 'd', 'A', 'D', 'j', 'l', 'J', 'L'].includes(e.key)) {
      e.preventDefault(); e.stopPropagation();
      restartStage();
    }
  }, true);

  // Space keyup must not activate a stale focused menu button mid-game.
  document.addEventListener('keyup', (e) => {
    if (e.key === ' ' && !['MAIN_MENU', 'TITLE'].includes(state)
        && document.activeElement?.classList?.contains('flow-btn')) {
      e.preventDefault(); document.activeElement.blur();
    }
  }, true);

  showIntroMovie();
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
