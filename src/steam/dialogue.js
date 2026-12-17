// Steam boss dialogue + 2-choice layer (DOM overlay over CENTERED_WINGS).
//
// Core stays theme-neutral: game code should only dispatch a neutral event,
// e.g. window.dispatchEvent(new CustomEvent('steam:boss-cleared', {detail:{stage:1}}))
// Theme names, lines and choices live in src/themes/steam_waifu/.
//
// Until boss-clear wiring exists, the layer can be opened manually with the
// on-screen button or the T key (dev trigger). Dialogue pauses the game via
// the existing #btnPause control and resumes only if it paused it.

const STRINGS = {
  ko: { button: '💬 보스 대화 데모 (T)', hint: '클릭 / Enter 다음 · Esc 닫기 (테마·대사 가안)',
        ask: '어떻게 할까?', hero: '주인공', stamp: '탈락!',
        toast: (name) => `✨ CG 해금 · ${name} 동료 합류!`,
        closeHint: '클릭 / Enter 닫고 등반 재개', retryHint: '오답! 클릭 / Enter 다시 도전' },
  'zh-CN': { button: '💬 Boss对话演示 (T)', hint: '点击 / Enter 继续 · Esc 关闭（主题·台词为草案）',
        ask: '怎么办？', hero: '主角', stamp: '出局！',
        toast: (name) => `✨ CG解锁 · ${name} 加入队伍！`,
        closeHint: '点击 / Enter 关闭并继续攀登', retryHint: '答错了！点击 / Enter 再试一次' },
  en: { button: '💬 Boss dialogue demo (T)', hint: 'Click / Enter: next · Esc: close (theme/lines are draft)',
        ask: 'What will you do?', hero: 'Hero', stamp: 'OUT!',
        toast: (name) => `✨ CG unlocked · ${name} joined!`,
        closeHint: 'Click / Enter to close and keep climbing', retryHint: 'Wrong! Click / Enter to retry' },
};

export function initSteamDialogue({ stageData, locale = 'ko', companionSlot = 0 } = {}) {
  const stage = document.getElementById('stage');
  if (!stage || !stageData || document.getElementById('dlgOverlay')) return null;
  const S = STRINGS[locale] || STRINGS.ko;
  const pick = (obj) => (obj && (obj[locale] || obj.ko || obj.en)) || '';
  const bossName = pick(stageData.name);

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
  toast.textContent = S.toast(bossName);

  let idx = 0, phase = 'lines', wePaused = false, lastCorrect = false;

  function setExpr(expr) {
    document.querySelectorAll('.expr').forEach((g) => { g.style.display = 'none'; });
    const el = document.querySelector(`.expr-${expr || 'normal'}`);
    if (el) el.style.display = '';
  }
  function showLine(line) {
    nameEl.textContent = line.speaker === 'hero' ? S.hero : bossName;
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
  function open() {
    idx = 0; phase = 'lines'; lastCorrect = false;
    choicesEl.classList.remove('open');
    fly.classList.remove('go'); stamp.classList.remove('go'); toast.classList.remove('go');
    ov.classList.add('open');
    hint.textContent = S.hint;
    pauseGame(true);
    showLine(stageData.lines[0]);
  }
  function close() {
    ov.classList.remove('open');
    setExpr('normal');
    pauseGame(false);
    window.dispatchEvent(new CustomEvent('steam:dialogue-closed',
      { detail: { bossId: stageData.bossId, correct: lastCorrect } }));
  }
  function next() {
    if (phase !== 'lines') return;
    idx += 1;
    if (idx < stageData.lines.length) { showLine(stageData.lines[idx]); return; }
    phase = 'choices';
    nameEl.textContent = bossName;
    textEl.textContent = S.ask;
    stageData.choices.forEach((c, i) => { $(`dlgChoice${i}`).textContent = `${i + 1}. ${pick(c)}`; });
    choicesEl.classList.add('open');
  }
  function choose(i) {
    if (phase !== 'choices') return;
    phase = 'result';
    choicesEl.classList.remove('open');
    const choice = stageData.choices[i];
    lastCorrect = !!choice.correct;
    showLine(choice.reply);
    if (lastCorrect) {
      toast.classList.add('go');
      const comp = document.querySelectorAll('.comp')[companionSlot];
      if (comp) {
        comp.textContent = bossName.slice(0, 1);
        comp.style.background = '#ff8a3d'; comp.style.color = '#241203'; comp.style.borderStyle = 'solid';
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
    else if (phase === 'result') { if (lastCorrect) close(); else open(); }
  }

  btn.addEventListener('click', (e) => { e.stopPropagation(); open(); });
  ov.addEventListener('click', advance);
  [0, 1].forEach((i) => $(`dlgChoice${i}`).addEventListener('click',
    (e) => { e.stopPropagation(); choose(i); }));
  document.addEventListener('keydown', (e) => {
    if (!ov.classList.contains('open')) {
      if (e.key === 't' || e.key === 'T') { e.preventDefault(); open(); }
      return;
    }
    e.preventDefault(); e.stopPropagation();
    if (e.key === 'Escape') close();
    else if (phase === 'choices' && (e.key === '1' || e.key === '2')) choose(Number(e.key) - 1);
    else if (e.key === 'Enter' || e.key === ' ') advance();
  }, true);
  // Neutral hook for future core wiring; no theme names cross this boundary.
  window.addEventListener('steam:boss-cleared', open);

  return { open, close };
}
