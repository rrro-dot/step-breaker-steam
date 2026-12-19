// Steam progress save: storage adapter + sanitized load/save.
//
// The flow layer only talks to this adapter, so the backing store can move
// from localStorage to a save file (Electron userData + Steam Auto-Cloud)
// later without touching game-flow code. Shape (sb_steam_save_v1):
//   { stageSchema: 18, highestClearedStage (0..18 count of cleared
//     substages), reachedDialogue{ "1-2": true, ... },
//     badEndingsUnlocked[], infiniteUnlocked, lightningUnlockBannerSeen }
//
// Legacy saves (9-stage schema, no stageSchema marker) migrate on load:
// highestClearedStage counted cleared chapters (0..9), so it doubles to
// substages; reachedDialogue keys "stage_N" become "N-2" (the boss stage
// of that chapter). Nothing is dropped: bad endings and the endless
// unlock carry over, and returning players past chapter 1 do not see the
// lightning-unlock banner again.

export const SAVE_KEY = 'sb_steam_save_v1';
export const STAGE_SCHEMA = 18;

export function defaultSave() {
  return {
    stageSchema: STAGE_SCHEMA,
    highestClearedStage: 0,
    reachedDialogue: {},
    badEndingsUnlocked: [],
    infiniteUnlocked: false,
    lightningUnlockBannerSeen: false,
    metaUnlocks: [], // A안: permanent chapter-clear skills only (e.g. lightning_dash)
    maxReachedChapter: 0, // 1..9, set on CHAPTER_INTRO entry
    clearedChapters: [], // chapters whose boss stage was cleared
  };
}

export function sanitizeSave(raw) {
  const base = defaultSave();
  if (!raw || typeof raw !== 'object') return base;
  const legacy = raw.stageSchema !== STAGE_SCHEMA;
  const highest = Math.floor(Number(raw.highestClearedStage));
  if (Number.isFinite(highest)) {
    base.highestClearedStage = legacy
      ? Math.max(0, Math.min(9, highest)) * 2
      : Math.max(0, Math.min(STAGE_SCHEMA, highest));
  }
  if (raw.reachedDialogue && typeof raw.reachedDialogue === 'object') {
    for (const [k, v] of Object.entries(raw.reachedDialogue)) {
      if (!v) continue;
      const m = legacy && /^stage_([1-9])$/.exec(k);
      base.reachedDialogue[m ? `${m[1]}-2` : k] = true;
    }
  }
  if (Array.isArray(raw.badEndingsUnlocked)) {
    base.badEndingsUnlocked = [...new Set(
      raw.badEndingsUnlocked.filter((v) => typeof v === 'string' && v))];
  }
  base.infiniteUnlocked = !!raw.infiniteUnlocked
    || base.highestClearedStage >= STAGE_SCHEMA;
  base.lightningUnlockBannerSeen = !!raw.lightningUnlockBannerSeen
    || (legacy && base.highestClearedStage >= 2);
  if (Array.isArray(raw.metaUnlocks)) {
    base.metaUnlocks = [...new Set(
      raw.metaUnlocks.filter((v) => typeof v === 'string' && v))];
  }
  // Permanent ability order (stages.json metaUnlocks): derive every unlock
  // the cleared-stage count implies, so saves that predate a given unlock
  // (or were migrated) never lose progress. Unlocks are never removed.
  // highestClearedStage counts cleared substages: chapter N boss clear = 2N.
  const derived = [
    ['lightning_dash', base.highestClearedStage >= 2 || base.lightningUnlockBannerSeen],
    ['fever', base.highestClearedStage >= 4],        // chapter 2 clear
    ['shield', base.highestClearedStage >= 6],       // chapter 3 clear
    ['sister_wave', base.highestClearedStage >= 8],  // chapter 4 clear
    ['synergy_5', base.highestClearedStage >= 10],
    ['synergy_6', base.highestClearedStage >= 12],
    ['synergy_7', base.highestClearedStage >= 14],
    ['synergy_8', base.highestClearedStage >= 16],
  ];
  for (const [id, earned] of derived) {
    if (earned && !base.metaUnlocks.includes(id)) base.metaUnlocks.push(id);
  }
  // Chapter progress (13-state flow): derive from cleared substages for
  // saves that predate these fields; never shrink stored values.
  const storedMax = Math.floor(Number(raw.maxReachedChapter));
  const derivedMax = base.highestClearedStage > 0
    ? Math.min(9, Math.floor(base.highestClearedStage / 2) + 1) : 0;
  base.maxReachedChapter = Math.min(9, Math.max(0,
    Number.isFinite(storedMax) ? storedMax : 0, derivedMax,
    base.infiniteUnlocked && base.highestClearedStage >= STAGE_SCHEMA ? 9 : 0));
  const cleared = new Set();
  if (Array.isArray(raw.clearedChapters)) {
    for (const v of raw.clearedChapters) {
      const n = Math.floor(Number(v));
      if (n >= 1 && n <= 9) cleared.add(n);
    }
  }
  for (let c = 1; c <= 9; c++) {
    if (base.highestClearedStage >= c * 2) cleared.add(c);
  }
  base.clearedChapters = [...cleared].sort((a, b) => a - b);
  if (base.clearedChapters.length) {
    base.maxReachedChapter = Math.max(base.maxReachedChapter,
      Math.min(9, Math.max(...base.clearedChapters) + (base.clearedChapters.includes(9) ? 0 : 1)));
  }
  return base;
}

// Default adapter: Electron file save via window.steamBridge when the
// preload bridge is present, localStorage otherwise (browser/dev/demo).
// Read/write stay synchronous here because the flow layer reads progress
// while building menus; the bridge exposes sync IPC for this small JSON.
// A bridge with no save file yet falls back to any localStorage save, so
// progress made in the browser demo migrates into save.json on first write.
export function createDefaultStorage(bridge, local) {
  const ls = local || (typeof localStorage !== 'undefined' ? localStorage : null);
  const readLocal = () => {
    try { return ls ? ls.getItem(SAVE_KEY) : null; } catch (e) { return null; }
  };
  const writeLocal = (text) => {
    try { if (ls) ls.setItem(SAVE_KEY, text); } catch (e) { /* private mode */ }
  };
  if (!bridge || typeof bridge.readSaveSync !== 'function'
      || typeof bridge.writeSaveSync !== 'function') {
    return { read: readLocal, write: writeLocal };
  }
  return {
    read() {
      let fromFile = null;
      try { fromFile = bridge.readSaveSync(); } catch (e) { fromFile = null; }
      return (typeof fromFile === 'string' && fromFile) ? fromFile : readLocal();
    },
    write(text) {
      let ok = false;
      try { ok = bridge.writeSaveSync(text) === true; } catch (e) { ok = false; }
      // Mirror to localStorage: harmless in Electron, and if the file
      // write ever fails the progress still survives in the profile.
      writeLocal(text);
      return ok;
    },
  };
}

export function createSaveStore(storage) {
  const bridge = typeof globalThis !== 'undefined' ? globalThis.steamBridge : null;
  const store = storage || createDefaultStorage(bridge);
  let cache = null;
  function load() {
    if (cache) return cache;
    let parsed = null;
    try { parsed = JSON.parse(store.read() || 'null'); } catch (e) { parsed = null; }
    cache = sanitizeSave(parsed);
    return cache;
  }
  function save(next) {
    cache = sanitizeSave(next);
    store.write(JSON.stringify(cache));
    return cache;
  }
  function update(mutator) {
    const draft = JSON.parse(JSON.stringify(load()));
    mutator(draft);
    return save(draft);
  }
  return { load, save, update, key: SAVE_KEY };
}
