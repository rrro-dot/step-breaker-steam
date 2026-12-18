// Steam boss dialogue + 2-choice layer (DOM overlay over CENTERED_WINGS).
//
// Core stays theme-neutral: on a story boss clear the engine dispatches a
// cancelable neutral event, 'steam:boss-cleared' ({stageIndex, floor}).
// This layer claims the clear (preventDefault + open) only when it holds
// dialogue for that stageIndex; otherwise it stays silent and
// the engine opens the reward shop immediately. On close it dispatches
// 'steam:dialogue-closed' ({bossId, stageIndex, correct}); a wrong answer
// then also dispatches 'steam:wrong-choice' for the knockback death.
// Theme names, lines and choices live in src/themes/royal_tower/.
//
// The on-screen button / T key remain as a manual dev trigger: a manual
// dialogue can be Esc-closed and never opens the reward shop, while an
// auto-opened (boss-clear) dialogue ignores Esc and must be answered.
// Dialogue pauses the game via the existing #btnPause control and resumes
// only if it paused it.

const STRINGS = {
  ko: { button: '💬 보스 대화 (T)', hint: '클릭 / Enter 다음 · Esc 닫기', hintAuto: '클릭 / Enter 다음',
        ask: '어떻게 할까?', hero: '막내 왕자', stamp: '탈락!',
        toast: (name) => `✨ CG 해금 · ${name} 동료 합류!`,
        closeHint: '클릭 / Enter 닫고 등반 재개', retryHint: '오답! 클릭 / Enter — 튕겨 나간다!',
        choiceHint: '↑↓ / W·S 선택 · Enter / Space 확정', wrongReason: '오답! 보스에게 튕겨 나갔다!' },
  'zh-CN': { button: '💬 Boss对话 (T)', hint: '点击 / Enter 继续 · Esc 关闭', hintAuto: '点击 / Enter 继续',
        ask: '怎么办？', hero: '小王子', stamp: '出局！',
        toast: (name) => `✨ CG解锁 · ${name} 加入队伍！`,
        closeHint: '点击 / Enter 关闭并继续攀登', retryHint: '答错了！点击 / Enter —— 被弹飞！',
        choiceHint: '↑↓ / W·S 选择 · Enter / Space 确认', wrongReason: '答错了！被Boss弹飞了！' },
  en: { button: '💬 Boss dialogue (T)', hint: 'Click / Enter: next · Esc: close', hintAuto: 'Click / Enter: next',
        ask: 'What will you do?', hero: 'Youngest Prince', stamp: 'OUT!',
        toast: (name) => `✨ CG unlocked · ${name} joined!`,
        closeHint: 'Click / Enter to close and keep climbing', retryHint: 'Wrong! Click / Enter — you get launched!',
        choiceHint: '↑↓ / W·S: select · Enter / Space: confirm', wrongReason: 'Wrong answer! Launched by the boss!' },
};

export function initSteamDialogue({ stageData, stageIndex = 0, dialogues = null,
    getCurrentStageIndex = null, locale = 'ko', companionSlot = null, knockbackMult = 1 } = {}) {
  // Multi-stage registry: `dialogues` maps stageIndex -> dialogue data
  // (object or Map). The legacy single stageData/stageIndex pair still works.
  const registry = new Map();
  if (dialogues instanceof Map) {
    for (const [k, v] of dialogues) if (v) registry.set(Number(k), v);
  } else if (dialogues && typeof dialogues === 'object') {
    for (const [k, v] of Object.entries(dialogues)) if (v) registry.set(Number(k), v);
  }
  if (stageData && !registry.has(stageIndex)) registry.set(stageIndex, stageData);
  // boss.knockbackMult from stages.json; may be a function so the current
  // stage's value is read at answer time.
  const resolveKnockbackMult = () => {
    const v = typeof knockbackMult === 'function' ? knockbackMult() : knockbackMult;
    return (Number.isFinite(v) && v > 0) ? v : 1;
  };
  const stage = document.getElementById('stage');
  if (!stage || registry.size === 0 || document.getElementById('dlgOverlay')) return null;
  const S = STRINGS[locale] || STRINGS.ko;
  const pick = (obj) => (obj && (obj[locale] || obj.ko || obj.en)) || '';
  let currentStageIndex = registry.has(stageIndex) ? stageIndex : [...registry.keys()][0];
  let currentData = registry.get(currentStageIndex);
  const bossName = () => pick(currentData.name);

  const btn = document.createElement('button');
  btn.id = 'dlgDemoBtn'; btn.type = 'button'; btn.textContent = S.button;

  const ov = document.createElement('div');
  ov.id = 'dlgOverlay'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', S.button);
  ov.innerHTML = `
    <div id="dlgFly">🧗</div>
    <div id="dlgStamp"></div>
    <div id="dlgToast"></div>
    <div id="dlgBox">
      <div id="dlgName"></div>
      <div id="dlgText"></div>
      <div id="dlgChoices">
        <button class="dlg-choice" id="dlgChoice0" type="button"></button>
        <button class="dlg-choice" id="dlgChoice1" type="button"></button>
      </div>
      <div id="dlgHint"></div>
    </div>`;
  stage.append(btn, ov);

  const $ = (id) => document.getElementById(id);
  const nameEl = $('dlgName'), textEl = $('dlgText'), choicesEl = $('dlgChoices');
  const fly = $('dlgFly'), stamp = $('dlgStamp'), toast = $('dlgToast'), hint = $('dlgHint');
  stamp.textContent = S.stamp;
  toast.textContent = S.toast(bossName());

  let idx = 0, phase = 'lines', wePaused = false, lastCorrect = false, selectedIdx = 0;
  let autoOpened = false; // boss-clear dialogue: no Esc escape, must answer

  function setExpr(expr) {
    // Wing character art/placeholder reacts via data-expr (CSS in steam.html).
    const wrap = document.getElementById('bossStandingWrap');
    if (wrap) wrap.dataset.expr = expr || 'normal';
  }
  function updateChoiceHighlight() {
    [0, 1].forEach((i) => $(`dlgChoice${i}`).classList.toggle('selected', i === selectedIdx));
  }
  function showLine(line) {
    nameEl.textContent = line.speaker === 'hero' ? S.hero : bossName();
    textEl.textContent = pick(line);
    setExpr(line.expr);
  }
  function pauseGame(on) {
    const bp = $('btnPause');
    if (!bp) return;
    const paused = bp.textContent.trim() === '▶';
    if (on && !paused) { bp.click(); wePaused = true; }
    if (!on && wePaused && paused) bp.click();
    if (!on) wePaused = false;
  }
  let directOpened = false; // [대화창 직행] skip: flow handles the outcome
  function open(auto = false, direct = false, atStageIndex = null) {
    const wanted = atStageIndex === null || atStageIndex === undefined
      ? (typeof getCurrentStageIndex === 'function' ? getCurrentStageIndex() : currentStageIndex)
      : atStageIndex;
    if (!registry.has(wanted)) return false;
    currentStageIndex = wanted;
    currentData = registry.get(wanted);
    toast.textContent = S.toast(bossName());
    autoOpened = !!auto;
    directOpened = !!direct;
    idx = 0; phase = 'lines'; lastCorrect = false;
    choicesEl.classList.remove('open');
    fly.classList.remove('go'); stamp.classList.remove('go'); toast.classList.remove('go');
    ov.classList.add('open');
    // Never stack dialogue over the engine game-over panel.
    const go = $('gameOverOverlay');
    if (go) go.classList.add('hidden');
    hint.textContent = autoOpened ? S.hintAuto : S.hint;
    pauseGame(true);
    showLine(currentData.lines[0]);
    // Flow layer records reachedDialogue on first VICTORY_TALK entry.
    window.dispatchEvent(new CustomEvent('steam:dialogue-opened',
      { detail: { bossId: currentData.bossId, stageIndex: currentStageIndex, auto: autoOpened, direct: directOpened } }));
    return true;
  }
  function close() {
    if (!ov.classList.contains('open')) return;
    ov.classList.remove('open');
    setExpr('normal');
    pauseGame(false);
    window.dispatchEvent(new CustomEvent('steam:dialogue-closed',
      { detail: { bossId: currentData.bossId, stageIndex: currentStageIndex, correct: lastCorrect,
                  auto: autoOpened, direct: directOpened } }));
    autoOpened = false;
    directOpened = false;
  }
  function next() {
    if (phase !== 'lines') return;
    idx += 1;
    if (idx < currentData.lines.length) { showLine(currentData.lines[idx]); return; }
    phase = 'choices';
    nameEl.textContent = bossName();
    textEl.textContent = S.ask;
    hint.textContent = S.choiceHint;
    currentData.choices.forEach((c, i) => { $(`dlgChoice${i}`).textContent = `${i + 1}. ${pick(c)}`; });
    selectedIdx = 0;
    updateChoiceHighlight();
    choicesEl.classList.add('open');
  }
  function choose(i) {
    if (phase !== 'choices') return;
    phase = 'result';
    choicesEl.classList.remove('open');
    const choice = currentData.choices[i];
    lastCorrect = !!choice.correct;
    showLine(choice.reply);
    if (lastCorrect) {
      toast.classList.add('go');
      const slot = companionSlot !== null ? companionSlot
        : (currentData.chapter ? currentData.chapter - 1 : currentStageIndex);
      const comp = document.querySelectorAll('.comp')[slot];
      if (comp) {
        comp.textContent = bossName().slice(0, 1);
        comp.style.background = '#F2C244'; comp.style.color = '#181326'; comp.style.borderStyle = 'solid';
      }
      hint.textContent = S.closeHint;
    } else {
      fly.classList.remove('go'); void fly.offsetWidth; fly.classList.add('go');
      stamp.classList.remove('go'); void stamp.offsetWidth; stamp.classList.add('go');
      hint.textContent = S.retryHint;
    }
  }
  function advance() {
    if (phase === 'lines') next();
    else if (phase === 'choices') choose(selectedIdx);
    else if (phase === 'result') {
      if (lastCorrect) { close(); return; }
      // Wrong answer: close (resumes the game), then hand off to the engine's
      // existing comic knockback death via a neutral event (see game.js).
      close();
      window.dispatchEvent(new CustomEvent('steam:wrong-choice',
        { detail: { bossId: currentData.bossId, reason: S.wrongReason,
                    knockbackMult: resolveKnockbackMult() } }));
    }
  }

  btn.addEventListener('click', (e) => { e.stopPropagation(); btn.blur(); open(); });
  ov.addEventListener('click', advance);
  [0, 1].forEach((i) => {
    const el = $(`dlgChoice${i}`);
    el.addEventListener('click', (e) => { e.stopPropagation(); el.blur(); choose(i); });
    el.addEventListener('mouseenter', () => {
      if (phase === 'choices') { selectedIdx = i; updateChoiceHighlight(); }
    });
  });
  document.addEventListener('keydown', (e) => {
    if (!ov.classList.contains('open')) {
      if (e.key === 't' || e.key === 'T') { e.preventDefault(); open(); }
      return;
    }
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    // stopImmediatePropagation: flow.js listens on the same node; without it
    // the confirm Enter that closes a wrong-answer dialogue leaks into the
    // flow instant-retry handler and BAD_END is skipped straight to climb.
    // Auto-opened dialogue cannot be Esc-escaped (lines, choices and the
    // result screen alike); only the confirm input moves it forward.
    if (e.key === 'Escape') { if (!autoOpened) close(); }
    else if (phase === 'choices' && (e.key === 'ArrowUp' || e.key === 'ArrowDown'
        || e.key === 'w' || e.key === 'W' || e.key === 's' || e.key === 'S')) {
      selectedIdx = selectedIdx === 0 ? 1 : 0; // two choices: any move toggles
      updateChoiceHighlight();
    }
    else if (phase === 'choices' && (e.key === '1' || e.key === '2')) choose(Number(e.key) - 1);
    else if (e.key === 'Enter' || e.key === ' ') advance();
  }, true);
  // Boss-clear hook: claim the clear for stages this layer holds dialogue
  // for (all boss stages, placeholder data included).
  window.addEventListener('steam:boss-cleared', (e) => {
    if (!e.detail || !registry.has(e.detail.stageIndex)) return;
    if (open(true, false, e.detail.stageIndex)) e.preventDefault();
  });
  // [대화창 직행] skip (flow layer, reachedDialogue stages only): same
  // no-Esc rules as a boss-clear dialogue; outcome goes to the flow layer.
  window.addEventListener('steam:open-dialogue', (e) => {
    if (!e.detail || !registry.has(e.detail.stageIndex)) return;
    if (ov.classList.contains('open')) return;
    open(true, true, e.detail.stageIndex);
  });

  return { open, close, dialogueStages: [...registry.keys()].sort((a, b) => a - b) };
}
