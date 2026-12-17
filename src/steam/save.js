// Steam progress save: storage adapter + sanitized load/save.
//
// The flow layer only talks to this adapter, so the backing store can move
// from localStorage to a save file (Electron userData + Steam Auto-Cloud)
// later without touching game-flow code. Shape (sb_steam_save_v1):
//   { highestClearedStage, reachedDialogue{}, badEndingsUnlocked[],
//     infiniteUnlocked }

export const SAVE_KEY = 'sb_steam_save_v1';

export function defaultSave() {
  return {
    highestClearedStage: 0,
    reachedDialogue: {},
    badEndingsUnlocked: [],
    infiniteUnlocked: false,
  };
}

export function sanitizeSave(raw) {
  const base = defaultSave();
  if (!raw || typeof raw !== 'object') return base;
  const highest = Math.floor(Number(raw.highestClearedStage));
  base.highestClearedStage = Number.isFinite(highest)
    ? Math.max(0, Math.min(9, highest)) : 0;
  if (raw.reachedDialogue && typeof raw.reachedDialogue === 'object') {
    for (const [k, v] of Object.entries(raw.reachedDialogue)) {
      if (v) base.reachedDialogue[k] = true;
    }
  }
  if (Array.isArray(raw.badEndingsUnlocked)) {
    base.badEndingsUnlocked = [...new Set(
      raw.badEndingsUnlocked.filter((v) => typeof v === 'string' && v))];
  }
  base.infiniteUnlocked = !!raw.infiniteUnlocked;
  return base;
}

// Default adapter: localStorage (browser/dev). Swap `storage` for a file
// adapter in the Electron shell; read/write stay synchronous here because
// the flow layer reads progress while building menus.
export function createSaveStore(storage) {
  const store = storage || {
    read() {
      try { return localStorage.getItem(SAVE_KEY); } catch (e) { return null; }
    },
    write(text) {
      try { localStorage.setItem(SAVE_KEY, text); } catch (e) { /* private mode */ }
    },
  };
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
