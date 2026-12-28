/* THE LAST STATION - Persistent Versioned Save Manager (Android Bridge + LocalStorage Fallback) */
(function (global) {
  'use strict';

  const SAVE_KEY = 'the_last_station_save_v1';
  const SAVE_VERSION = 1;

  const DEFAULT_SAVE = {
    version: SAVE_VERSION,
    chapter: 1,
    maxUnlockedChapter: 1,
    checkpoint: { x: 0, y: 0, z: 4.5, yaw: 0 },
    inventory: ['flashlight'],
    notesRead: [],
    completedPuzzles: [],
    unlockedDoors: [],
    battery: 100,
    endingsUnlocked: [],
    settings: {
      // Medium is the safe mobile-first default for phones with around 4 GB RAM.
      quality: 'MEDIUM',
      sensitivity: 1.0,
      masterVol: 0.85,
      ambVol: 0.7,
      sfxVol: 0.9,
      muted: false,
      subtitles: true,
      showFps: false
    },
    updatedAt: 0
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function sanitizeSave(raw) {
    const out = deepClone(DEFAULT_SAVE);
    if (!raw || typeof raw !== 'object') return out;
    if (typeof raw.chapter === 'number' && raw.chapter >= 1 && raw.chapter <= 5) {
      out.chapter = Math.floor(raw.chapter);
    }
    if (typeof raw.maxUnlockedChapter === 'number' && raw.maxUnlockedChapter >= 1 && raw.maxUnlockedChapter <= 5) {
      out.maxUnlockedChapter = Math.max(out.chapter, Math.floor(raw.maxUnlockedChapter));
    }
    if (raw.checkpoint && typeof raw.checkpoint.x === 'number' && typeof raw.checkpoint.z === 'number') {
      out.checkpoint = {
        x: raw.checkpoint.x,
        y: typeof raw.checkpoint.y === 'number' ? raw.checkpoint.y : 0,
        z: raw.checkpoint.z,
        yaw: typeof raw.checkpoint.yaw === 'number' ? raw.checkpoint.yaw : 0
      };
    }
    if (Array.isArray(raw.inventory)) {
      out.inventory = Array.from(new Set(raw.inventory.filter(x => typeof x === 'string')));
      if (!out.inventory.includes('flashlight')) out.inventory.unshift('flashlight');
    }
    if (Array.isArray(raw.notesRead)) out.notesRead = raw.notesRead.filter(x => typeof x === 'string');
    if (Array.isArray(raw.completedPuzzles)) out.completedPuzzles = raw.completedPuzzles.filter(x => typeof x === 'string');
    if (Array.isArray(raw.unlockedDoors)) out.unlockedDoors = raw.unlockedDoors.filter(x => typeof x === 'string');
    if (Array.isArray(raw.endingsUnlocked)) out.endingsUnlocked = raw.endingsUnlocked.filter(x => typeof x === 'string');
    if (typeof raw.battery === 'number' && isFinite(raw.battery)) {
      out.battery = Math.max(0, Math.min(100, raw.battery));
    }
    if (raw.settings && typeof raw.settings === 'object') {
      const s = raw.settings;
      if (['LOW', 'MEDIUM', 'HIGH', 'ULTRA', 'CINEMATIC'].includes(s.quality)) out.settings.quality = s.quality;
      if (typeof s.sensitivity === 'number') out.settings.sensitivity = Math.max(0.3, Math.min(2.5, s.sensitivity));
      if (typeof s.masterVol === 'number') out.settings.masterVol = Math.max(0, Math.min(1, s.masterVol));
      if (typeof s.ambVol === 'number') out.settings.ambVol = Math.max(0, Math.min(1, s.ambVol));
      if (typeof s.sfxVol === 'number') out.settings.sfxVol = Math.max(0, Math.min(1, s.sfxVol));
      if (typeof s.muted === 'boolean') out.settings.muted = s.muted;
      if (typeof s.subtitles === 'boolean') out.settings.subtitles = s.subtitles;
      if (typeof s.showFps === 'boolean') out.settings.showFps = s.showFps;
    }
    out.updatedAt = typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now();
    return out;
  }

  function load() {
    let text = null;
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.loadGame === 'function') {
        text = window.AndroidBridge.loadGame();
      }
    } catch (_) {}
    if (!text) {
      try { text = localStorage.getItem(SAVE_KEY); } catch (_) {}
    }
    if (!text) return deepClone(DEFAULT_SAVE);
    try {
      return sanitizeSave(JSON.parse(text));
    } catch (_) {
      return deepClone(DEFAULT_SAVE);
    }
  }

  function save(data) {
    const clean = sanitizeSave(data);
    clean.updatedAt = Date.now();
    const text = JSON.stringify(clean);
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.saveGame === 'function') {
        window.AndroidBridge.saveGame(text);
      }
    } catch (_) {}
    try { localStorage.setItem(SAVE_KEY, text); } catch (_) {}
    return clean;
  }

  function hasSavedProgress(data) {
    if (!data) return false;
    return data.updatedAt > 0 && (data.chapter > 1 || data.completedPuzzles.length > 0 || data.notesRead.length > 0 || data.inventory.length > 1);
  }

  function resetProgress(keepSettingsAndEndings) {
    const prev = load();
    const fresh = deepClone(DEFAULT_SAVE);
    if (keepSettingsAndEndings) {
      fresh.settings = prev.settings;
      fresh.endingsUnlocked = prev.endingsUnlocked;
      fresh.maxUnlockedChapter = prev.maxUnlockedChapter;
    }
    return save(fresh);
  }

  global.SaveSystem = { load, save, sanitizeSave, hasSavedProgress, resetProgress, DEFAULT_SAVE };
})(window);
