/* THE LAST STATION - Persistent Versioned Save Manager (Android Bridge + LocalStorage Fallback) */
(function (global) {
  'use strict';

  const SAVE_KEY = 'the_last_station_save_v1';
  const SAVE_VERSION = 2;

  const DEFAULT_SAVE = {
    version: SAVE_VERSION,
    chapter: 1,
    maxUnlockedChapter: 1,
    checkpoint: { x: 0, y: 0, z: 4.5, yaw: 0 },
    inventory: ['flashlight'],
    itemCounts: { battery: 0, medkit: 0 },
    collectedPickups: [],
    storage: [],
    storageCounts: { battery: 0, medkit: 0 },
    examinedItems: [],
    notesRead: [],
    completedPuzzles: [],
    unlockedDoors: [],
    npcsMet: [],
    dialogFlags: {
      donatedCoin: false,
      trustedPariya: false,
      toldTruth: false
    },
    cutscenesSeen: [],
    battery: 100,
    sanity: 100,
    decoys: 3,
    anomaliesFound: [],
    tapesFound: [],
    achievements: [],
    mapPins: {},
    stats: {
      playTimeSec: 0,
      timesHidden: 0,
      distractionsThrown: 0,
      photosTaken: 0,
      timesCaught: 0
    },
    endingsUnlocked: [],
    settings: {
      quality: 'MEDIUM',
      sensitivity: 1.0,
      brightness: 1.0,
      fov: 66,
      masterVol: 0.85,
      ambVol: 0.7,
      sfxVol: 0.9,
      muted: false,
      subtitles: true,
      showFps: false,
      invertY: false,
      leftHanded: false,
      comfortMode: false
    },
    warningSeen: false,
    updatedAt: 0
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function sanitizeSave(raw) {
    const out = deepClone(DEFAULT_SAVE);
    if (!raw || typeof raw !== 'object') return out;
    if (typeof raw.chapter === 'number' && raw.chapter >= 1 && raw.chapter <= 6) {
      out.chapter = Math.floor(raw.chapter);
    }
    if (typeof raw.maxUnlockedChapter === 'number' && raw.maxUnlockedChapter >= 1 && raw.maxUnlockedChapter <= 6) {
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
    if (raw.itemCounts && typeof raw.itemCounts === 'object') {
      Object.keys(raw.itemCounts).forEach((k) => {
        if (typeof raw.itemCounts[k] === 'number' && isFinite(raw.itemCounts[k]) && raw.itemCounts[k] >= 0) {
          out.itemCounts[k] = Math.min(9, Math.floor(raw.itemCounts[k]));
        }
      });
    }
    if (Array.isArray(raw.storage)) out.storage = Array.from(new Set(raw.storage.filter(x => typeof x === 'string')));
    if (raw.storageCounts && typeof raw.storageCounts === 'object') {
      Object.keys(raw.storageCounts).forEach((k) => {
        if (typeof raw.storageCounts[k] === 'number' && isFinite(raw.storageCounts[k]) && raw.storageCounts[k] >= 0) {
          out.storageCounts[k] = Math.min(9, Math.floor(raw.storageCounts[k]));
        }
      });
    }
    // Keep counts coherent with legacy saves without duplicating stashed items
    ['battery', 'medkit'].forEach((k) => {
      if (out.inventory.includes(k) && (!out.itemCounts[k] || out.itemCounts[k] < 1)) {
        out.itemCounts[k] = 1;
      }
      if (out.storage.includes(k) && (!out.storageCounts[k] || out.storageCounts[k] < 1)) {
        out.storageCounts[k] = 1;
      }
      if ((out.itemCounts[k] || 0) > 0 && !out.inventory.includes(k) && !out.storage.includes(k)) {
        out.inventory.push(k);
      }
      if ((out.storageCounts[k] || 0) === 0 && out.storage.includes(k)) {
        out.storage = out.storage.filter(x => x !== k);
      }
    });

    if (Array.isArray(raw.collectedPickups)) out.collectedPickups = Array.from(new Set(raw.collectedPickups.filter(x => typeof x === 'string')));
    if (Array.isArray(raw.examinedItems)) out.examinedItems = Array.from(new Set(raw.examinedItems.filter(x => typeof x === 'string')));
    if (Array.isArray(raw.notesRead)) out.notesRead = Array.from(new Set(raw.notesRead.filter(x => typeof x === 'string')));
    if (Array.isArray(raw.completedPuzzles)) out.completedPuzzles = Array.from(new Set(raw.completedPuzzles.filter(x => typeof x === 'string')));
    if (Array.isArray(raw.unlockedDoors)) out.unlockedDoors = Array.from(new Set(raw.unlockedDoors.filter(x => typeof x === 'string')));
    if (Array.isArray(raw.npcsMet)) out.npcsMet = Array.from(new Set(raw.npcsMet.filter(x => typeof x === 'string')));
    if (Array.isArray(raw.cutscenesSeen)) out.cutscenesSeen = Array.from(new Set(raw.cutscenesSeen.filter(x => typeof x === 'string')));
    if (raw.dialogFlags && typeof raw.dialogFlags === 'object') {
      const cleanFlags = Object.assign({}, out.dialogFlags);
      Object.keys(raw.dialogFlags).forEach((k) => {
        if (typeof raw.dialogFlags[k] === 'boolean') cleanFlags[k] = raw.dialogFlags[k];
      });
      out.dialogFlags = cleanFlags;
    }
    if (Array.isArray(raw.endingsUnlocked)) out.endingsUnlocked = Array.from(new Set(raw.endingsUnlocked.filter(x => typeof x === 'string')));
    if (typeof raw.battery === 'number' && isFinite(raw.battery)) {
      out.battery = Math.max(0, Math.min(100, raw.battery));
    }
    if (typeof raw.sanity === 'number' && isFinite(raw.sanity)) {
      out.sanity = Math.max(0, Math.min(100, raw.sanity));
    }
    if (typeof raw.decoys === 'number' && isFinite(raw.decoys)) {
      out.decoys = Math.max(0, Math.min(9, Math.floor(raw.decoys)));
    }
    if (Array.isArray(raw.anomaliesFound)) out.anomaliesFound = Array.from(new Set(raw.anomaliesFound.filter(x => typeof x === 'string')));
    if (Array.isArray(raw.tapesFound)) out.tapesFound = Array.from(new Set(raw.tapesFound.filter(x => typeof x === 'string')));
    if (Array.isArray(raw.achievements)) out.achievements = Array.from(new Set(raw.achievements.filter(x => typeof x === 'string')));
    if (raw.mapPins && typeof raw.mapPins === 'object') {
      const cleanPins = {};
      Object.keys(raw.mapPins).forEach((ch) => {
        if (Array.isArray(raw.mapPins[ch])) {
          cleanPins[ch] = raw.mapPins[ch]
            .filter(p => p && typeof p.x === 'number' && typeof p.y === 'number')
            .slice(0, 12);
        }
      });
      out.mapPins = cleanPins;
    }
    if (raw.stats && typeof raw.stats === 'object') {
      ['playTimeSec', 'timesHidden', 'distractionsThrown', 'photosTaken', 'timesCaught'].forEach((k) => {
        if (typeof raw.stats[k] === 'number' && isFinite(raw.stats[k]) && raw.stats[k] >= 0) out.stats[k] = raw.stats[k];
      });
    }
    if (raw.settings && typeof raw.settings === 'object') {
      const s = raw.settings;
      if (['LOW', 'MEDIUM', 'HIGH', 'ULTRA', 'CINEMATIC'].includes(s.quality)) out.settings.quality = s.quality;
      if (typeof s.sensitivity === 'number') out.settings.sensitivity = Math.max(0.3, Math.min(2.5, s.sensitivity));
      if (typeof s.brightness === 'number') out.settings.brightness = Math.max(0.65, Math.min(1.55, s.brightness));
      if (typeof s.fov === 'number') out.settings.fov = Math.max(58, Math.min(84, Math.round(s.fov)));
      if (typeof s.masterVol === 'number') out.settings.masterVol = Math.max(0, Math.min(1, s.masterVol));
      if (typeof s.ambVol === 'number') out.settings.ambVol = Math.max(0, Math.min(1, s.ambVol));
      if (typeof s.sfxVol === 'number') out.settings.sfxVol = Math.max(0, Math.min(1, s.sfxVol));
      if (typeof s.muted === 'boolean') out.settings.muted = s.muted;
      if (typeof s.subtitles === 'boolean') out.settings.subtitles = s.subtitles;
      if (typeof s.showFps === 'boolean') out.settings.showFps = s.showFps;
      if (typeof s.invertY === 'boolean') out.settings.invertY = s.invertY;
      if (typeof s.leftHanded === 'boolean') out.settings.leftHanded = s.leftHanded;
      if (typeof s.comfortMode === 'boolean') out.settings.comfortMode = s.comfortMode;
    }
    if (typeof raw.warningSeen === 'boolean') out.warningSeen = raw.warningSeen;
    out.version = SAVE_VERSION;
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
      fresh.warningSeen = prev.warningSeen;
    }
    return save(fresh);
  }

  global.SaveSystem = { load, save, sanitizeSave, hasSavedProgress, resetProgress, DEFAULT_SAVE, SAVE_VERSION };
})(window);
