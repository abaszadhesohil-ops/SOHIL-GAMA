/* THE LAST STATION - Master First-Person Game Loop, Controls, Inventory & Story State */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  let frameRequest = 0;
  let engine, sound, saveData;
  let mode = 'menu'; // menu | playing | paused | intro | endingA | endingB | fail
  let level = null;
  let enemy = null;
  let activePrompt = null;
  let currentChapter = 1;
  let flashOn = true;
  let flashLevel = 2; // 1: low, 2: med, 3: high
  let hiddenInLocker = null;
  let selectedInvId = 'flashlight';
  let invTab = 'backpack'; // backpack | story | storage
  let atStorageCrate = false;
  let combineMode = false;
  let combineFirst = null;
  let activeDialogue = null; // { npcId, data, lineIdx, interactable }
  let activeCutscene = null; // { cs, t }
  let subtitleTimer = 0;
  let toastTimer = 0;
  let lastTime = 0;
  let elapsed = 0;
  let fpsCount = 0;
  let fpsTimer = 0;
  let endCamTime = 0;
  let introTimeoutId = 0;

  // Extended horror feature runtime state
  let radioMode = 'off'; // off | sensor
  let radioTimer = 0;
  let radioBetrayTimer = 0;
  let radioOverdriveCd = 0;
  let flashBurst = 0;
  let cameraCd = 0;
  let isPeeking = false;
  let peekDoor = null;
  let hallucinationTimer = 18;
  let ghostTrainTimer = 24;
  let ghostShake = 0;
  let activeThrownCans = []; // { mesh, vx, vy, vz, bounces, life }
  let mapTab = 'blueprint';
  let lastMapCtx = null;
  let gpPrev = {};

  // Chapter-scoped timer & contextual dialogue state
  let chapterElapsed = 0;
  let lowBatSpoke = false;
  let lowSanitySpoke = false;
  let nearSubjectSpoke = false;
  let lostTrailTimer = 0;
  let lastObjectiveStr = '';
  let postCreditsTimeoutId = 0;
  let finalKnockTimeoutId = 0;

  const BACKPACK_CAPACITY = 12;

  /* Glossy high-contrast metallic SVG icons (matching 5x2 dark inventory reference!) */
  function getItemSvg(id) {
    const svg = (inner) => `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><defs>
      <linearGradient id="gMetal" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#dfe8f2"/><stop offset="42%" stop-color="#6b7a8c"/><stop offset="100%" stop-color="#1d242e"/></linearGradient>
      <linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff0a6"/><stop offset="48%" stop-color="#e3a829"/><stop offset="100%" stop-color="#7a4c08"/></linearGradient>
      <linearGradient id="gRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ff5858"/><stop offset="55%" stop-color="#b81d1d"/><stop offset="100%" stop-color="#5c0909"/></linearGradient>
      <linearGradient id="gBlue" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#c2e4ff"/><stop offset="45%" stop-color="#2c7ec8"/><stop offset="100%" stop-color="#0b2847"/></linearGradient>
      <radialGradient id="gBeam" cx="0%" cy="50%" r="90%"><stop offset="0%" stop-color="rgba(255,255,255,0.95)"/><stop offset="45%" stop-color="rgba(210,235,255,0.42)"/><stop offset="100%" stop-color="rgba(180,220,255,0)"/></radialGradient>
    </defs>${inner}</svg>`;
    switch (id) {
      case 'flashlight':
        return svg('<polygon points="48,14 63,8 63,56 48,50" fill="url(#gBeam)"/><path d="M9 28 L37 22 L37 42 L9 36 Z" fill="url(#gMetal)" stroke="#f0f6fc" stroke-width="1.2"/><path d="M37 20 L50 13 L50 51 L37 44 Z" fill="url(#gMetal)" stroke="#fff" stroke-width="1.2"/><ellipse cx="50" cy="32" rx="3.8" ry="17" fill="#e8f6ff"/><circle cx="24" cy="32" r="2.6" fill="#ffcf75"/><line x1="13" y1="29" x2="34" y2="25" stroke="rgba(255,255,255,0.55)" stroke-width="1.6"/>');
      case 'battery':
        return svg('<rect x="19" y="13" width="26" height="42" rx="5" fill="url(#gMetal)" stroke="#e6eef8" stroke-width="1.4"/><rect x="25" y="7" width="14" height="7" rx="2" fill="url(#gGold)"/><rect x="19" y="23" width="26" height="19" fill="url(#gGold)"/><path d="M34 22 L27 33 H33 L30 42 L39 30 H33 Z" fill="#181208"/><line x1="23" y1="16" x2="23" y2="51" stroke="rgba(255,255,255,0.45)" stroke-width="2"/>');
      case 'medkit':
        return svg('<path d="M23 18 V12 Q32 8 41 12 V18" stroke="#e4ebf5" stroke-width="3.2" fill="none"/><rect x="9" y="18" width="46" height="35" rx="5" fill="url(#gRed)" stroke="#ffd6d6" stroke-width="1.4"/><rect x="28.5" y="26" width="7" height="19" rx="1.2" fill="#fff"/><rect x="22.5" y="32" width="19" height="7" rx="1.2" fill="#fff"/><rect x="15" y="19" width="6" height="3" fill="#dce6f2"/><rect x="43" y="19" width="6" height="3" fill="#dce6f2"/>');
      case 'train_key':
      case 'apt_key':
        return svg('<g transform="rotate(-38 32 32)"><circle cx="20" cy="32" r="11" fill="url(#gGold)" stroke="#fff5bf" stroke-width="1.4"/><circle cx="20" cy="32" r="4.5" fill="#090806"/><rect x="30" y="29" width="26" height="6.2" rx="1.4" fill="url(#gGold)" stroke="#fff5bf" stroke-width="1"/><rect x="44" y="35" width="4.4" height="8.5" fill="#f3be3c"/><rect x="51" y="35" width="4.4" height="6.5" fill="#ffd970"/></g>');
      case 'shop_key':
        return svg('<g transform="rotate(-38 32 32)"><circle cx="20" cy="32" r="11" fill="url(#gMetal)" stroke="#fff" stroke-width="1.4"/><circle cx="20" cy="32" r="4.5" fill="#080c12"/><rect x="30" y="29" width="25" height="6.2" rx="1.4" fill="url(#gMetal)" stroke="#fff" stroke-width="1"/><rect x="43" y="35" width="4.2" height="7.5" fill="#cfdbe8"/><rect x="50" y="35" width="4.2" height="9" fill="#e6eef7"/></g>');
      case 'alpha_card':
        return svg('<g transform="rotate(-12 32 32)"><rect x="7" y="17" width="50" height="30" rx="4" fill="url(#gBlue)" stroke="#d9f0ff" stroke-width="1.4"/><rect x="7" y="23" width="50" height="6" fill="#071a30"/><rect x="13" y="34" width="12" height="9" rx="1.5" fill="url(#gGold)"/><line x1="30" y1="36" x2="50" y2="36" stroke="#ffffff" stroke-width="2"/><line x1="30" y1="41" x2="43" y2="41" stroke="#9ad0ff" stroke-width="2"/></g>');
      case 'master_card':
        return svg('<g transform="rotate(-12 32 32)"><rect x="7" y="17" width="50" height="30" rx="4" fill="url(#gGold)" stroke="#fff7cc" stroke-width="1.5"/><rect x="7" y="23" width="50" height="6" fill="#4d2f04"/><rect x="13" y="34" width="12" height="9" rx="1.5" fill="#fff5bf"/><circle cx="46" cy="38.5" r="5" fill="#ff3636" stroke="#fff" stroke-width="1"/></g>');
      case 'fuse_core':
        return svg('<rect x="8" y="22" width="11" height="20" rx="2" fill="url(#gGold)" stroke="#fff3b5" stroke-width="1.2"/><rect x="45" y="22" width="11" height="20" rx="2" fill="url(#gGold)" stroke="#fff3b5" stroke-width="1.2"/><rect x="19" y="24" width="26" height="16" fill="rgba(160,224,255,0.28)" stroke="#d4f0ff" stroke-width="1.5"/><path d="M19 32 L26 28 L32 36 L38 28 L45 32" stroke="#ffd273" stroke-width="2.6" fill="none"/>');
      case 'relay_coil':
        return svg('<rect x="13" y="17" width="38" height="29" rx="4" fill="url(#gMetal)" stroke="#e6eef8" stroke-width="1.4"/><path d="M18 24 H46 M18 30 H46 M18 36 H46 M18 42 H46" stroke="#e68a3e" stroke-width="3.4" stroke-linecap="round"/><line x1="22" y1="46" x2="22" y2="55" stroke="#ffcf75" stroke-width="3.2"/><line x1="42" y1="46" x2="42" y2="55" stroke="#ffcf75" stroke-width="3.2"/>');
      case 'power_cell':
        return svg('<rect x="18" y="10" width="28" height="44" rx="5" fill="#0d2638" stroke="#96e6ff" stroke-width="1.8"/><rect x="23" y="17" width="18" height="30" rx="2" fill="url(#gBlue)"/><rect x="13" y="14" width="38" height="6" rx="1.2" fill="url(#gGold)"/><rect x="13" y="44" width="38" height="6" rx="1.2" fill="url(#gGold)"/><line x1="23" y1="32" x2="41" y2="32" stroke="#fff" stroke-width="2.4"/>');
      case 'signal_note':
      case 'lab_dossier':
        return svg('<g transform="rotate(-6 32 32)"><rect x="13" y="8" width="38" height="48" rx="3" fill="#efe2c4" stroke="#bfa478" stroke-width="1.6"/><line x1="20" y1="18" x2="44" y2="18" stroke="#4c3d2a" stroke-width="2.4"/><line x1="20" y1="26" x2="44" y2="26" stroke="#6c5c46" stroke-width="1.8"/><line x1="20" y1="33" x2="39" y2="33" stroke="#6c5c46" stroke-width="1.8"/><rect x="20" y="40" width="24" height="8" rx="1" fill="#b82424"/></g>');
      case 'lavashak':
        return svg('<g transform="rotate(-14 32 32)"><rect x="14" y="16" width="36" height="32" rx="4" fill="url(#gRed)" stroke="#ffcbd2" stroke-width="1.4"/><path d="M14 26 Q32 20 50 26" stroke="rgba(255,235,238,0.55)" stroke-width="2" fill="none"/><rect x="18" y="20" width="28" height="24" rx="2" fill="rgba(110,12,24,0.45)"/><circle cx="28" cy="33" r="4.5" fill="#ffd280" opacity="0.8"/><circle cx="38" cy="31" r="3" fill="#ff9eb2" opacity="0.75"/></g>');
      case 'photo':
        return svg('<g transform="rotate(-7 32 32)"><rect x="12" y="8" width="40" height="48" rx="2.5" fill="#f3ece0" stroke="#c7b89c" stroke-width="1.4"/><rect x="16" y="12" width="32" height="30" fill="#23303d"/><circle cx="26" cy="24" r="4.5" fill="#e6d3bd"/><path d="M19 42 Q26 30 33 42 Z" fill="#46586b"/><circle cx="38" cy="26" r="3.6" fill="#eddac4"/><path d="M32 42 Q38 31 44 42 Z" fill="#e6c242"/></g>');
      case 'can_item':
        return svg('<rect x="19" y="14" width="26" height="38" rx="3" fill="url(#gMetal)" stroke="#e6eef8" stroke-width="1.4"/><ellipse cx="32" cy="14" rx="13" ry="3.5" fill="#dce6f2"/><ellipse cx="32" cy="52" rx="13" ry="3.5" fill="#4c5a69"/><rect x="19" y="25" width="26" height="14" fill="url(#gBlue)" opacity="0.82"/><line x1="23" y1="18" x2="23" y2="48" stroke="rgba(255,255,255,0.45)" stroke-width="1.8"/>');
      case 'yellow_ribbon':
        return svg('<path d="M14 26 Q24 12 32 28 Q40 12 50 26 Q40 38 32 28 Q24 38 14 26 Z" fill="url(#gGold)" stroke="#fff4b8" stroke-width="1.4"/><path d="M30 28 L20 52 L26 49 L32 32 Z" fill="url(#gGold)"/><path d="M34 28 L44 52 L38 49 L32 32 Z" fill="url(#gGold)"/><circle cx="32" cy="28" r="4.5" fill="#ffe16b" stroke="#7a4c08" stroke-width="1.2"/>');
      case 'power_switch':
        return svg('<rect x="14" y="10" width="36" height="44" rx="4" fill="url(#gMetal)" stroke="#e6eef8" stroke-width="1.4"/><rect x="24" y="18" width="16" height="28" rx="2" fill="#182028"/><rect x="27" y="22" width="10" height="12" rx="1.5" fill="url(#gRed)"/><circle cx="32" cy="46" r="2.5" fill="#32e875"/>');
      default:
        return svg('<rect x="16" y="16" width="32" height="32" rx="6" fill="url(#gMetal)" stroke="#e6eef8" stroke-width="1.4"/>');
    }
  }

  function getCategoryLabel(cat) {
    if (cat === 'story') return 'مدرک / کلید';
    if (cat === 'consumable') return 'مصرفی';
    if (cat === 'component') return 'قطعه ترکیبی';
    return 'ابزار اصلی';
  }

  // Player state
  const player = {
    x: 0, y: 0, z: 4,
    vx: 0, vz: 0,
    yaw: 0, pitch: 0,
    vy: 0, grounded: true,
    eyeH: 1.62,
    curFov: 66,
    crouch: false, sprinting: false,
    hidden: false, moving: false,
    bobPhase: 0, stepDist: 0,
    stamina: 100,
    exhausted: false,
    sanity: 100,
    surface: 'concrete',
    flashOn: true
  };

  let soundCueTimer = 0;
  let lastCueTime = 0;

  function setLoading(visible, pct, status, tip) {
    const el = $('screen-loading');
    if (!el) return;
    if (pct !== undefined) {
      const bar = $('loader-bar');
      if (bar) bar.style.width = `${Math.max(0, Math.min(100, pct))}%`;
    }
    if (status) {
      const st = $('loader-status');
      if (st) st.textContent = status;
    }
    if (tip) {
      const tp = $('loader-tip');
      if (tp) tp.textContent = tip;
    }
    if (visible) {
      el.classList.remove('hidden', 'fade-out');
    } else {
      el.classList.add('fade-out');
      setTimeout(() => { el.classList.add('hidden'); }, 550);
    }
  }

  // Input state
  const keys = {};
  const joy = { id: null, ox: 0, oy: 0, dx: 0, dy: 0 };
  const look = { id: null, lx: 0, ly: 0 };

  function showToast(msg, dur = 2.6) {
    const el = $('toast-box');
    el.textContent = msg;
    el.classList.remove('hidden');
    toastTimer = dur;
  }

  function showSubtitle(msg, dur = 5.0) {
    if (!saveData.settings.subtitles || !msg) return;
    const el = $('subtitle-box');
    el.textContent = msg;
    el.classList.remove('hidden');
    subtitleTimer = dur;
  }

  /* Cinematic Monster Voice + Typewriter Subtitle Controller (anti-repeat & distance-scaled) */
  let monsterSubTimer = 0;
  let monsterTypeTimer = 0;
  let monsterVoiceCooldown = 0;
  let monsterCatCooldowns = {};
  let monsterZoneSpoke = false;
  let monsterStageEndSpoke = false;

  function triggerMonsterDialogue(category, dist = 10, force = false) {
    if (!window.GameFeatures || !window.GameFeatures.pickMonsterLine) return;
    const nowSec = elapsed;
    if (!force) {
      if (nowSec < monsterVoiceCooldown) return;
      if (monsterCatCooldowns[category] && nowSec < monsterCatCooldowns[category]) return;
    }
    const line = window.GameFeatures.pickMonsterLine(category);
    if (!line) return;

    const prox = Math.max(0.08, Math.min(1.0, 1 - Math.max(0, dist - 2.0) / 18.0));
    let pan = 0;
    if (enemy && enemy.active) {
      const dxE = enemy.pos.x - player.x, dzE = enemy.pos.z - player.z;
      const rx = Math.cos(player.yaw), rz = -Math.sin(player.yaw);
      pan = Math.max(-0.92, Math.min(0.92, (dxE * rx + dzE * rz) / Math.max(1.0, dist)));
    }

    monsterVoiceCooldown = nowSec + (category === 'chase' ? 6.5 : 8.5);
    monsterCatCooldowns[category] = nowSec + (category === 'approach' ? 18.0 : 14.0);

    if (sound && sound.playMonsterVoice) sound.playMonsterVoice(category, prox, pan);

    if (!saveData.settings.subtitles) return;
    const box = $('monster-sub-box');
    const txt = $('monster-sub-text');
    if (!box || !txt) return;
    if (monsterTypeTimer) { clearInterval(monsterTypeTimer); monsterTypeTimer = 0; }
    box.classList.remove('hidden', 'near', 'far');
    box.classList.add(prox > 0.56 ? 'near' : 'far');
    txt.textContent = '';
    let idx = 0;
    const stepMs = category === 'chase' ? 28 : 42;
    if (monsterTypeTimer) clearInterval(monsterTypeTimer);
    monsterTypeTimer = setInterval(() => {
      idx++;
      txt.textContent = line.slice(0, idx);
      if (idx >= line.length) {
        clearInterval(monsterTypeTimer);
        monsterTypeTimer = 0;
      }
    }, stepMs);
    monsterSubTimer = Math.max(4.4, line.length * (stepMs / 1000) + 2.6);
  }

  function updateBatteryUI() {
    const b = Math.round(saveData.battery);
    $('bat-pct').textContent = `${b}%`;
    const fill = $('bat-fill');
    fill.style.width = `${b}%`;
    fill.style.background = b > 45 ? '#2fe07d' : b > 20 ? '#e88b28' : '#ff3030';
  }

  function updateSanityUI() {
    const s = Math.round(Math.max(0, Math.min(100, player.sanity)));
    const pct = $('sanity-pct');
    const fill = $('sanity-fill');
    if (pct) pct.textContent = `${s}%`;
    if (fill) {
      fill.style.width = `${s}%`;
      fill.style.background = s > 60 ? 'linear-gradient(90deg, #4da6ff, #80e5ff)' : s > 35 ? 'linear-gradient(90deg, #ee9432, #ffcf75)' : '#ff3b3b';
    }
  }

  function updateRadioUI() {
    const btn = $('btn-radio');
    if (!btn) return;
    btn.classList.toggle('active', radioMode === 'sensor');
    btn.textContent = radioMode === 'sensor' ? 'رادیو: روشن' : 'رادیو: خاموش';
  }

  function updateDecoyUI() {
    const el = $('decoy-count');
    if (el) el.textContent = String(saveData.decoys || 0);
  }

  function unlockAchievement(id) {
    if (!window.GameFeatures) return;
    if (!saveData.achievements) saveData.achievements = [];
    if (saveData.achievements.includes(id)) return;
    saveData.achievements.push(id);
    window.SaveSystem.save(saveData);
    const meta = window.GameFeatures.ACHIEVEMENTS.find(a => a.id === id);
    if (sound && sound.playAchievement) sound.playAchievement();
    showToast(`دستاورد آزاد شد: ${meta ? meta.title : id}`, 4.0);
  }

  function toggleRadio() {
    sound.unlock();
    if (radioMode === 'off') {
      radioMode = 'sensor';
      sound.playRadioStatic(0.42);
      showToast('رادیو روشن شد — نزدیک‌شدن سوژه ۰۹ را با خش‌خش نشان می‌دهد.');
    } else if (radioOverdriveCd <= 0 && enemy && enemy.active) {
      radioMode = 'off';
      radioOverdriveCd = 14;
      sound.playRadioDecoy();
      enemy.notifySound(player.x, player.z, 22);
      showSoundCue('[پالس موج رادیویی پخش شد — توجه سوژه ۰۹ جلب شد!]', 2.8);
      unlockAchievement('distraction_master');
    } else {
      radioMode = 'off';
      sound.playClick();
      showToast('رادیو خاموش شد.');
    }
    updateRadioUI();
  }

  function throwDecoy() {
    if (mode !== 'playing' || player.hidden) return;
    sound.unlock();
    if ((saveData.decoys || 0) <= 0) {
      sound.playLocked();
      showToast('قوطی برای پرتاب باقی نمانده است.');
      return;
    }
    saveData.decoys = Math.max(0, (saveData.decoys || 0) - 1);
    if (!saveData.stats) saveData.stats = { playTimeSec: 0, timesHidden: 0, distractionsThrown: 0, photosTaken: 0, timesCaught: 0 };
    saveData.stats.distractionsThrown = (saveData.stats.distractionsThrown || 0) + 1;
    updateDecoyUI();
    window.SaveSystem.save(saveData);

    const fx = -Math.sin(player.yaw);
    const fz = -Math.cos(player.yaw);
    const mesh = engine.addMesh({
      geo: 'cyl', tex: 'trainSteel',
      pos: [player.x + fx * 0.5, player.y + 1.35, player.z + fz * 0.5],
      scale: [0.11, 0.18, 0.11],
      color: [0.85, 0.88, 0.92], emissive: [0.22, 0.16, 0.08],
      roughness: 0.28, metallic: 0.92, keepVisible: true
    });
    activeThrownCans.push({
      mesh, vx: fx * 9.2, vy: 3.1, vz: fz * 9.2, bounces: 0, life: 4.5, alerted: false
    });
    sound.playClick();
    unlockAchievement('distraction_master');
    showToast('قوطی فلزی پرتاب شد…');
  }

  function findNearbyClosedDoor() {
    if (!level || !level.interactables) return null;
    for (let i = 0; i < level.interactables.length; i++) {
      const it = level.interactables[i];
      if (it.type === 'door' && !it.open) {
        if (Math.hypot(it.x - player.x, it.z - player.z) < 3.1) return it;
      }
    }
    return null;
  }

  function togglePeek() {
    if (mode !== 'playing') return;
    if (isPeeking) {
      isPeeking = false;
      peekDoor = null;
      if ($('fx-peek')) $('fx-peek').classList.add('hidden');
      const pb = $('btn-peek');
      if (pb) pb.classList.remove('active');
      sound.playClick();
      return;
    }
    const door = findNearbyClosedDoor();
    if (!door) {
      showToast('برای دید زدن نزدیک یک در بسته بایستید.');
      return;
    }
    isPeeking = true;
    peekDoor = door;
    if ($('fx-peek')) $('fx-peek').classList.remove('hidden');
    const pb = $('btn-peek');
    if (pb) pb.classList.add('active');
    if (sound.playDoorCreak) sound.playDoorCreak();
  }

  function snapCamera() {
    if (mode !== 'playing' || cameraCd > 0) return;
    sound.unlock();
    if (saveData.battery < 4) {
      sound.playLocked();
      showToast('باتری برای فلاش دوربین کافی نیست!');
      return;
    }
    saveData.battery = Math.max(0, saveData.battery - 4);
    updateBatteryUI();
    cameraCd = 1.6;
    flashBurst = 1.0;
    if (!saveData.stats) saveData.stats = { playTimeSec: 0, timesHidden: 0, distractionsThrown: 0, photosTaken: 0, timesCaught: 0 };
    saveData.stats.photosTaken = (saveData.stats.photosTaken || 0) + 1;
    if (sound.playCameraShutter) sound.playCameraShutter();
    if (window.AndroidBridge && window.AndroidBridge.vibrate) window.AndroidBridge.vibrate(55);
    if (!saveData.settings.comfortMode && $('fx-camera-flash')) {
      $('fx-camera-flash').style.opacity = '0.9';
    }

    const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
    let foundAny = false;
    if (level && Array.isArray(level.anomalies)) {
      if (!saveData.anomaliesFound) saveData.anomaliesFound = [];
      level.anomalies.forEach((an) => {
        const dx = an.x - player.x, dz = an.z - player.z;
        const d = Math.hypot(dx, dz);
        const dot = d > 0.1 ? (dx * fx + dz * fz) / d : 1;
        if (d <= (an.r || 6.5) && dot > 0.35 && !an.revealed) {
          an.revealed = true;
          an.mesh._revealed = true;
          if (!saveData.anomaliesFound.includes(an.id)) saveData.anomaliesFound.push(an.id);
          player.sanity = Math.min(100, player.sanity + 12);
          saveData.sanity = player.sanity;
          updateSanityUI();
          showToast(`سرنخ پنهان کشف شد: ${an.title}`, 3.8);
          showSubtitle(an.note, 5.2);
          unlockAchievement('first_discovery');
          foundAny = true;
        }
      });
    }

    // Blinding flash briefly stuns Subject 09 if snapped close-up in front!
    if (enemy && enemy.active && enemy.stun) {
      const ex = enemy.pos.x - player.x, ez = enemy.pos.z - player.z;
      const ed = Math.hypot(ex, ez);
      const edot = ed > 0.1 ? (ex * fx + ez * fz) / ed : 1;
      if (ed < 9.5 && edot > 0.45) {
        enemy.stun(2.5);
        showSoundCue('[نور فلاش سوژه ۰۹ را لحظه‌ای کور کرد!]', 2.6);
        showSubtitle('آراد: «ببخشید نیکی! چاره دیگه‌ای نداشتم...»', 3.6);
        foundAny = true;
      }
    }

    if (!foundAny) showToast('عکس ثبت شد — ناهنجاری جدیدی در کادر نبود.', 2.0);
    window.SaveSystem.save(saveData);
  }

  function openMapModal(tab = 'blueprint') {
    if (mode !== 'playing') return;
    mode = 'paused';
    mapTab = tab;
    $('screen-map').classList.remove('hidden');
    renderMapModal();
  }

  function renderMapModal() {
    $('map-tab-blueprint').classList.toggle('active', mapTab === 'blueprint');
    $('map-tab-tapes').classList.toggle('active', mapTab === 'tapes');
    $('map-tab-ach').classList.toggle('active', mapTab === 'ach');
    $('map-pane-blueprint').classList.toggle('hidden', mapTab !== 'blueprint');
    $('map-pane-tapes').classList.toggle('hidden', mapTab !== 'tapes');
    $('map-pane-ach').classList.toggle('hidden', mapTab !== 'ach');

    if (mapTab === 'blueprint' && window.GameFeatures) {
      lastMapCtx = window.GameFeatures.renderMapSvg($('map-svg'), currentChapter, player, level, saveData);
      if (lastMapCtx) $('map-title').textContent = lastMapCtx.title;
    } else if (mapTab === 'tapes' && window.GameFeatures) {
      $('map-title').textContent = `نوارهای صوتی (${(saveData.tapesFound || []).length} / ${window.GameFeatures.TAPES.length})`;
      const box = $('tapes-list');
      box.innerHTML = '';
      window.GameFeatures.TAPES.forEach((tp) => {
        const has = (saveData.tapesFound || []).includes(tp.id);
        const div = document.createElement('div');
        div.className = 'archive-item ' + (has ? 'unlocked' : 'locked');
        div.innerHTML = `<div class="archive-head"><span>${has ? tp.title : `نوار ۰${tp.ch} — پیدا نشده`}</span><small>${has ? tp.duration : 'قفل'}</small></div>
          <p>${has ? `<strong>${tp.speaker}:</strong> ${tp.transcript}` : 'در طول این فصل به دنبال نوار کاست طلایی بگردید.'}</p>`;
        box.appendChild(div);
      });
    } else if (mapTab === 'ach' && window.GameFeatures) {
      $('map-title').textContent = `دستاوردها (${(saveData.achievements || []).length} / ${window.GameFeatures.ACHIEVEMENTS.length})`;
      const box = $('ach-list');
      box.innerHTML = '';
      window.GameFeatures.ACHIEVEMENTS.forEach((ac) => {
        const has = (saveData.achievements || []).includes(ac.id);
        const div = document.createElement('div');
        div.className = 'archive-item ' + (has ? 'unlocked' : 'locked');
        div.innerHTML = `<div class="archive-head"><span>${ac.title}</span><small>${has ? 'باز شد' : 'قفل'}</small></div>
          <p>${ac.desc}</p>`;
        box.appendChild(div);
      });
    }
  }

  function pollGamepad(dt) {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    let gp = null;
    for (let i = 0; i < pads.length; i++) if (pads[i] && pads[i].connected) { gp = pads[i]; break; }
    if (!gp) return;

    const btn = (idx) => !!(gp.buttons[idx] && gp.buttons[idx].pressed);
    const hit = (idx) => {
      const p = btn(idx);
      const fired = p && !gpPrev[idx];
      gpPrev[idx] = p;
      return fired;
    };

    if (hit(9) && (mode === 'playing' || !$('screen-pause').classList.contains('hidden'))) {
      if (mode === 'playing') $('btn-pause').click();
      else $('btn-resume').click();
      return;
    }
    if (mode !== 'playing') return;

    const dz = (v) => Math.abs(v) < 0.16 ? 0 : v;
    const lx = dz(gp.axes[0] || 0);
    const ly = dz(gp.axes[1] || 0);
    const rx = dz(gp.axes[2] || 0);
    const ry = dz(gp.axes[3] || 0);
    if (lx !== 0 || ly !== 0) {
      joy.dx = lx;
      joy.dy = ly;
    } else if (joy.id === null) {
      joy.dx = 0;
      joy.dy = 0;
    }
    if (rx !== 0 || ry !== 0) {
      const sens = 2.4 * saveData.settings.sensitivity;
      const ySign = saveData.settings.invertY ? 1 : -1;
      player.yaw -= rx * sens * dt;
      player.pitch = window.Math3D.clamp(player.pitch + ry * sens * ySign * dt, -1.05, 1.05);
    }

    if (hit(0)) handleInteract();
    if (hit(1)) $('btn-crouch').click();
    if (hit(2)) toggleRadio();
    if (hit(3)) snapCamera();
    if (hit(4)) $('btn-flash').click();
    player.sprinting = btn(5) || !!keys.ShiftLeft;
    if (hit(8)) openMapModal('blueprint');
  }

  function showSoundCue(msg, dur = 2.4) {
    if (!saveData.settings.subtitles || !msg) return;
    const el = $('sound-cue-box');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    soundCueTimer = dur;
  }

  function syncSettingsUI() {
    const s = saveData.settings;
    $('set-quality').value = s.quality;
    $('set-sens').value = s.sensitivity;
    $('val-sens').textContent = s.sensitivity.toFixed(1);
    $('set-bright').value = Math.round((s.brightness || 1.0) * 100);
    $('val-bright').textContent = `${Math.round((s.brightness || 1.0) * 100)}%`;
    $('set-fov').value = s.fov || 66;
    $('val-fov').textContent = `${s.fov || 66}°`;
    $('set-master').value = Math.round(s.masterVol * 100);
    $('val-master').textContent = `${Math.round(s.masterVol * 100)}%`;
    $('set-amb').value = Math.round(s.ambVol * 100);
    $('val-amb').textContent = `${Math.round(s.ambVol * 100)}%`;
    $('set-sfx').value = Math.round(s.sfxVol * 100);
    $('val-sfx').textContent = `${Math.round(s.sfxVol * 100)}%`;
    $('set-mute').checked = s.muted;
    $('set-subs').checked = s.subtitles;
    $('set-comfort').checked = !!s.comfortMode;
    $('set-invert').checked = !!s.invertY;
    $('set-left').checked = !!s.leftHanded;
    $('set-fps').checked = s.showFps;
    $('hud-fps').classList.toggle('hidden', !s.showFps);
    $('hud').classList.toggle('left-handed', !!s.leftHanded);
    document.body.classList.toggle('comfort-mode', !!s.comfortMode);
    sound.setVolumes({ enabled: !s.muted, master: s.masterVol, ambience: s.ambVol, sfx: s.sfxVol });
    if (engine) {
      engine.setQuality(s.quality);
      if (engine.setBrightness) engine.setBrightness(s.brightness || 1.0);
    }
  }

  // Lightweight drifting dust motes & warm embers for the photorealistic menu backdrop
  const menuDust = [];
  let menuCanvasCtx = null;

  function resizeMenuCanvas() {
    const cv = $('menu-particles');
    if (!cv) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.0);
    cv.width = Math.max(1, Math.floor(window.innerWidth * dpr));
    cv.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    menuCanvasCtx = cv.getContext('2d');
    if (menuDust.length === 0) {
      for (let i = 0; i < 14; i++) {
        menuDust.push({
          x: Math.random(),
          y: Math.random(),
          r: 0.8 + Math.random() * 2.1,
          vx: (Math.random() - 0.5) * 0.012,
          vy: -0.008 - Math.random() * 0.016,
          a: 0.18 + Math.random() * 0.52,
          warm: Math.random() < 0.34,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
  }

  function drawMenuParticles(dt) {
    if (!menuCanvasCtx) resizeMenuCanvas();
    const cv = $('menu-particles');
    if (!cv || !menuCanvasCtx) return;
    const w = cv.width, h = cv.height;
    menuCanvasCtx.clearRect(0, 0, w, h);
    for (let i = 0; i < menuDust.length; i++) {
      const p = menuDust[i];
      p.x += p.vx * dt + Math.sin(elapsed * 0.6 + p.phase) * 0.004 * dt;
      p.y += p.vy * dt;
      if (p.y < -0.04) { p.y = 1.04; p.x = Math.random(); }
      if (p.x < -0.04) p.x = 1.04;
      if (p.x > 1.04) p.x = -0.04;
      const flicker = 0.55 + 0.45 * Math.sin(elapsed * 1.4 + p.phase);
      const alpha = p.a * flicker;
      menuCanvasCtx.fillStyle = p.warm
        ? `rgba(255, 194, 120, ${alpha.toFixed(3)})`
        : `rgba(182, 214, 245, ${(alpha * 0.72).toFixed(3)})`;
      menuCanvasCtx.beginPath();
      menuCanvasCtx.arc(p.x * w, p.y * h, p.r * (w > 900 ? 1.2 : 1.0), 0, Math.PI * 2);
      menuCanvasCtx.fill();
    }
  }

  function refreshMenuUI() {
    const hasSave = window.SaveSystem.hasSavedProgress(saveData);
    const contBtn = $('btn-continue');
    contBtn.classList.toggle('hidden', !hasSave);
    contBtn.disabled = !hasSave;
    const sub = $('continue-sub');
    if (sub) sub.textContent = hasSave ? `فصل ${saveData.chapter}` : '';
    $('menu-endings-badge').textContent = `پایان‌ها: ${saveData.endingsUnlocked.length} از ۲`;
  }

  function openMenu() {
    if (introTimeoutId) { clearTimeout(introTimeoutId); introTimeoutId = 0; }
    if (postCreditsTimeoutId) { clearTimeout(postCreditsTimeoutId); postCreditsTimeoutId = 0; }
    if (finalKnockTimeoutId) { clearTimeout(finalKnockTimeoutId); finalKnockTimeoutId = 0; }
    mode = 'menu';
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    $('screen-menu').classList.remove('hidden');
    $('fx-hidden').classList.remove('active');
    if ($('fx-rain-glass')) $('fx-rain-glass').classList.add('hidden');
    if ($('fx-breath')) $('fx-breath').classList.add('hidden');
    $('fx-danger').style.opacity = 0;
    if (engine && engine.setFov) engine.setFov(66);
    resizeMenuCanvas();
    refreshMenuUI();
    sound.setMood('menu');
  }

  function renderChapters() {
    const list = $('chapter-list');
    list.innerHTML = '';
    window.Levels.CHAPTER_META.forEach(ch => {
      const unlocked = ch.num <= saveData.maxUnlockedChapter;
      const btn = document.createElement('button');
      btn.className = 'ch-tile' + (unlocked ? '' : ' locked');
      btn.innerHTML = `<div class="num">فصل ۰${ch.num}${unlocked ? '' : ' · قفل است'}</div>
        <div class="name">${ch.title}</div>
        <div class="fa">${ch.fa}</div>`;
      if (unlocked) btn.onclick = () => { sound.playClick(); startChapter(ch.num, true); };
      list.appendChild(btn);
    });
  }

  function startChapter(num, resetCheckpoint = false) {
    sound.unlock();
    currentChapter = num;
    saveData.chapter = num;
    if (num > saveData.maxUnlockedChapter) saveData.maxUnlockedChapter = num;
    const meta = window.Levels.CHAPTER_META[num - 1];

    level = meta.build(engine, saveData);
    player.surface = level.surface || 'concrete';
    const sp = (!resetCheckpoint && saveData.checkpoint && num === saveData.chapter && saveData.checkpoint.z !== undefined)
      ? saveData.checkpoint : level.spawn;
    player.x = sp.x;
    player.y = sp.y || 0;
    player.z = sp.z;
    player.yaw = sp.yaw || 0;
    player.pitch = 0;
    player.vx = 0;
    player.vz = 0;
    player.vy = 0;
    player.eyeH = 1.62;
    player.curFov = 66;
    player.crouch = false;
    player.hidden = false;
    player.stamina = 100;
    player.exhausted = false;
    player.sanity = typeof saveData.sanity === 'number' ? saveData.sanity : 100;
    if ((saveData.decoys || 0) < 3) saveData.decoys = 3;
    radioMode = 'off';
    radioOverdriveCd = 0;
    isPeeking = false;
    peekDoor = null;
    flashBurst = 0;
    cameraCd = 0;
    activeThrownCans = [];
    ghostTrainTimer = 24;
    ghostShake = 0;
    hiddenInLocker = null;
    chapterElapsed = 0;
    lowBatSpoke = false;
    lowSanitySpoke = false;
    nearSubjectSpoke = false;
    lostTrailTimer = 0;
    lastObjectiveStr = level.objective || '';
    if (postCreditsTimeoutId) { clearTimeout(postCreditsTimeoutId); postCreditsTimeoutId = 0; }
    if (finalKnockTimeoutId) { clearTimeout(finalKnockTimeoutId); finalKnockTimeoutId = 0; }
    $('fx-hidden').classList.remove('active');
    if ($('fx-peek')) $('fx-peek').classList.add('hidden');
    if ($('fx-rain-glass')) $('fx-rain-glass').classList.toggle('hidden', !level.rainGlass);
    if ($('fx-breath')) $('fx-breath').classList.toggle('hidden', !level.coldBreath);
    if ($('fx-camera-flash')) $('fx-camera-flash').style.opacity = '0';
    if ($('stamina-wrap')) $('stamina-wrap').classList.add('hidden');
    if ($('hud-threat')) $('hud-threat').classList.add('hidden');
    if ($('sound-cue-box')) $('sound-cue-box').classList.add('hidden');
    if (engine && engine.setFov) engine.setFov(saveData.settings.fov || 66);
    if (engine && engine.setSanity) engine.setSanity(player.sanity / 100);
    if (engine && engine.setFlashBurst) engine.setFlashBurst(0);

    // Keep player out of colliders on spawn
    window.Math3D.resolveCircleAABB(player, 0.36, 1.7, level.colliders);

    enemy = new window.MysteriousEntity(engine, level.enemyConfig);
    monsterZoneSpoke = false;
    monsterStageEndSpoke = false;
    monsterVoiceCooldown = elapsed + 3.2;
    monsterCatCooldowns = {};
    if (monsterTypeTimer) { clearInterval(monsterTypeTimer); monsterTypeTimer = 0; }
    if ($('monster-sub-box')) $('monster-sub-box').classList.add('hidden');
    enemy.onEvent = (ev, d) => {
      if (mode !== 'playing') return;
      if (ev === 'first_sight') triggerMonsterDialogue('first_sight', d, true);
      else if (ev === 'spot') triggerMonsterDialogue('spot', d, false);
      else if (ev === 'chase') triggerMonsterDialogue('chase', d, false);
      else if (ev === 'lost') triggerMonsterDialogue('lost', d, false);
    };
    sound.setMood(meta.mood);
    if (sound.setTunnelReverb) {
      const revMap = { 1: 0.28, 2: 0.22, 3: 0.62, 4: 0.38, 5: 0.58, 6: 0.68 };
      sound.setTunnelReverb(revMap[num] || 0.36);
    }

    $('hud-chapter').textContent = `فصل ${num} // ${meta.title}`;
    $('hud-objective').textContent = level.objective;
    updateBatteryUI();
    updateSanityUI();
    updateRadioUI();
    updateDecoyUI();

    saveData.checkpoint = { x: player.x, y: player.y, z: player.z, yaw: player.yaw };
    window.SaveSystem.save(saveData);

    // Chapter Intro transition
    if (introTimeoutId) { clearTimeout(introTimeoutId); introTimeoutId = 0; }
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    $('intro-num').textContent = `فصل ۰${num}`;
    $('intro-title').textContent = meta.title;
    $('intro-fa').textContent = meta.fa;
    $('screen-intro').classList.remove('hidden');
    mode = 'intro';
    sound.playAnnouncementChime();

    introTimeoutId = setTimeout(() => {
      introTimeoutId = 0;
      $('screen-intro').classList.add('hidden');
      if (level.cutscene && !(saveData.cutscenesSeen || []).includes(level.cutscene.id)) {
        startCutscene(level.cutscene);
      } else {
        $('hud').classList.remove('hidden');
        mode = 'playing';
        if (level.introSubtitle) showSubtitle(level.introSubtitle, 5.5);
      }
    }, 1800);
  }

  /* In-Engine Cinematic Cutscene Player (Skippable, Seen-Once) */
  function startCutscene(cs) {
    activeCutscene = { cs, t: 0 };
    mode = 'cutscene';
    $('hud').classList.add('hidden');
    $('cs-speaker').textContent = cs.speaker || '';
    $('cs-text').textContent = cs.text || '';
    $('fx-cutscene').classList.remove('hidden');
    if (cs.brakeShake && sound.playTrainBrake) sound.playTrainBrake();
    else if (sound.playCutsceneSting) sound.playCutsceneSting();
  }

  function endCutscene() {
    if (!activeCutscene) return;
    const cs = activeCutscene.cs;
    activeCutscene = null;
    $('fx-cutscene').classList.add('hidden');
    if (!saveData.cutscenesSeen) saveData.cutscenesSeen = [];
    if (!saveData.cutscenesSeen.includes(cs.id)) {
      saveData.cutscenesSeen.push(cs.id);
      window.SaveSystem.save(saveData);
    }
    $('hud').classList.remove('hidden');
    mode = 'playing';
    if (level && level.introSubtitle) showSubtitle(level.introSubtitle, 5.0);
  }

  function triggerEnding(endingId) {
    if (introTimeoutId) { clearTimeout(introTimeoutId); introTimeoutId = 0; }
    if (postCreditsTimeoutId) { clearTimeout(postCreditsTimeoutId); postCreditsTimeoutId = 0; }
    if (finalKnockTimeoutId) { clearTimeout(finalKnockTimeoutId); finalKnockTimeoutId = 0; }
    sound.unlock();
    if (!saveData.endingsUnlocked.includes(endingId)) {
      saveData.endingsUnlocked.push(endingId);
      window.SaveSystem.save(saveData);
    }
    if ((saveData.stats && (saveData.stats.timesCaught || 0)) === 0) unlockAchievement('silent_ghost');
    if (saveData.endingsUnlocked.includes('A') && saveData.endingsUnlocked.includes('B')) unlockAchievement('dual_endings');

    const totalTapes = (window.GameFeatures && window.GameFeatures.TAPES) ? window.GameFeatures.TAPES.length : 8;
    if (window.GameFeatures) {
      const r = window.GameFeatures.computeEndingRank(saveData);
      if ($('end-rank')) $('end-rank').textContent = r.rank;
      if ($('end-stats')) {
        $('end-stats').innerHTML =
          `<div class="end-stat"><span>زمان بازی</span><strong>${r.timeText}</strong></div>` +
          `<div class="end-stat"><span>امتیاز</span><strong>${r.score}</strong></div>` +
          `<div class="end-stat"><span>نوارها</span><strong>${r.tapes} / ${totalTapes}</strong></div>` +
          `<div class="end-stat"><span>سرنخ دوربین</span><strong>${r.anoms} / 5</strong></div>` +
          `<div class="end-stat"><span>پرتاب فریب</span><strong>${r.decoys}</strong></div>` +
          `<div class="end-stat"><span>گرفتار شدن</span><strong>${r.caught}</strong></div>`;
      }
    }

    endCamTime = 0;
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    $('fx-danger').style.opacity = 0;
    $('fx-hidden').classList.remove('active');
    if ($('fx-peek')) $('fx-peek').classList.add('hidden');
    if ($('fx-rain-glass')) $('fx-rain-glass').classList.add('hidden');
    if ($('fx-breath')) $('fx-breath').classList.add('hidden');

    if (endingId === 'A') {
      mode = 'endingA';
      window.Levels.buildEndingAScene(engine);
      sound.playEndingA();
      $('end-kicker').textContent = 'پایان الف // سحر';
      $('end-title').textContent = 'سحر';
      $('end-text').textContent = 'سه منبع تغذیه خاموش می‌شوند و حقیقت دیگر پشت ساعت دوازده پنهان نیست. نور سپیده‌دم سکوی ایستگاه را روشن می‌کند. نیکی هفده‌ساله می‌ماند، آرام نفس می‌کشد و لبخند می‌زند؛ روی نیمکت کنار دستش، سه تا لواشک برای راه خانه است.';
    } else {
      mode = 'endingB';
      window.Levels.buildEndingBScene(engine);
      sound.playEndingB();
      $('end-kicker').textContent = 'پایان ب // قطار بعدی';
      $('end-title').textContent = 'قطار بعدی';
      $('end-text').textContent = 'درِ قطار بسته می‌شود و شیشه‌ی بخارگرفته بین آراد و بیرون فاصله می‌اندازد. سکو آرام است و سایه‌ای تنها کنار کیوسک عمو رحمان ایستاده است...';
      postCreditsTimeoutId = setTimeout(() => {
        postCreditsTimeoutId = 0;
        if (mode !== 'endingB') return;
        if (sound && sound.playRadioMessageCue) sound.playRadioMessageCue();
        const el = $('end-text');
        if (el) el.textContent = 'نیکی (پشت کیوسک — رادیو): «داداش؟ ...داداش، دیر کردی.»';
      }, 4200);
    }
    $('screen-ending').classList.remove('hidden');
  }

  function updateObjectiveAfterEvent() {
    if (!level) return;
    let nextObj = lastObjectiveStr || level.objective || '';
    const done = saveData.completedPuzzles || [];
    const inv = saveData.inventory || [];
    if (currentChapter === 1) {
      nextObj = inv.includes('train_key')
        ? (done.includes('ch1_keypad')
          ? 'از درِ خروج واگن به خیابان بارانی بروید.'
          : 'به درِ خروج بروید و رمز 0000 را وارد کنید.')
        : 'با عمو رحمان حرف بزنید و کلید اضطراری قطار را پیدا کنید.';
    } else if (currentChapter === 2) {
      nextObj = inv.includes('alpha_card')
        ? 'به انتهای شمالی خیابان بروید و وارد تونل ایستگاه صفر شوید.'
        : (inv.includes('shop_key') && done.includes('ch2_safe'))
          ? 'انبار پشتی سوپرمارکت سپهر را باز کنید و کارت دسترسی را بردارید.'
          : 'داخل سوپرمارکت سپهر امن است. رمز ساعت (0317) را در گاوصندوق بزنید و کلید انبار را بردارید.';
    } else if (currentChapter === 3) {
      const swCount = ['ch3_sw1', 'ch3_sw2', 'ch3_sw3'].filter(id => done.includes(id)).length;
      nextObj = swCount >= 3
        ? 'هر ۳ کلید برق وصل شد! به ساختمان بایگانی در انتهای سکو بروید.'
        : `کلیدهای برق سکو را وصل کنید (${swCount} از ۳) و با پریا صحبت کنید.`;
    } else if (currentChapter === 4) {
      const t4 = ['tape_ch4_1', 'tape_ch4_2', 'tape_ch4_3', 'tape_ch4_4'].filter(id => (saveData.tapesFound || []).includes(id)).length;
      nextObj = done.includes('ch4_tape_order')
        ? 'درِ بایگانی باز است — وارد راه ایستگاه صفر شوید.'
        : t4 >= 4
          ? 'هر ۴ نوار بایگانی را پیدا کردید! آن‌ها را روی دستگاه به ترتیب تاریخ بچینید.'
          : !inv.includes('apt_key')
            ? 'با دکتر صدر حرف بزنید و کلید بایگانی را از میز پذیرش بردارید.'
            : `۴ نوار بایگانی را جمع کنید (${t4} از ۴) و به ترتیب تاریخ بچینید.`;
    } else if (currentChapter === 5) {
      const k5 = ['lavashak', 'photo', 'can_item'].filter(id => inv.includes(id)).length;
      nextObj = done.includes('ch5_signal')
        ? (inv.includes('master_card') ? 'وارد آخرین ایستگاه شوید.' : 'کارت مستر اتاق فرمان را از روی میز بردارید.')
        : `یادگاری‌های نیکی (${k5} از ۳) را جمع کنید، با پریا حرف بزنید و سیگنال را همگام کنید.`;
    } else if (currentChapter === 6) {
      const s6 = ['ch6_src1', 'ch6_src2', 'ch6_src3'].filter(id => done.includes(id)).length;
      nextObj = s6 >= 3
        ? 'چراغ‌قوه را خاموش کنید، پیش نیکی بروید و سه تا ضربه بزنید.'
        : `با دکتر صدر حرف بزنید و ۳ منبع تغذیه دستگاه را خاموش کنید (${s6} از ۳).`;
    }
    if (nextObj !== lastObjectiveStr) {
      lastObjectiveStr = nextObj;
      lostTrailTimer = 0;
    }
    $('hud-objective').textContent = nextObj;
  }

  /* Survival-Horror Tactical Backpack UI */
  function isStoryItem(id) {
    const it = window.Levels.ITEMS[id];
    return !!(it && it.category === 'story');
  }

  function getBackpackItems() {
    return saveData.inventory.filter(id => !isStoryItem(id));
  }

  function getStoryItems() {
    return saveData.inventory.filter(id => isStoryItem(id));
  }

  function openInventory(tab = 'backpack', fromStorage = false) {
    mode = 'paused';
    atStorageCrate = !!fromStorage;
    invTab = tab;
    combineMode = false;
    combineFirst = null;
    $('inv-msg').textContent = '';
    $('inv-title').textContent = fromStorage ? 'صندوق انبار تجهیزات' : 'کوله‌پشتی آراد';
    $('screen-inv').classList.remove('hidden');
    const items = tab === 'storage' ? (saveData.storage || []) : (tab === 'story' ? getStoryItems() : getBackpackItems());
    if (items.length > 0 && !items.includes(selectedInvId)) selectedInvId = items[0];
    renderInventory();
  }

  function renderInventory() {
    const ITEMS = window.Levels.ITEMS;
    const grid = $('inv-grid');
    grid.innerHTML = '';

    const bpItems = getBackpackItems();
    const storyItems = getStoryItems();
    const stashItems = saveData.storage || [];

    $('inv-cap-badge').textContent = `${bpItems.length} / ${BACKPACK_CAPACITY}`;
    $('inv-tab-backpack').classList.toggle('active', invTab === 'backpack');
    $('inv-tab-story').classList.toggle('active', invTab === 'story');
    $('inv-tab-storage').classList.toggle('active', invTab === 'storage');

    const activeList = invTab === 'story' ? storyItems : invTab === 'storage' ? stashItems : bpItems;
    const slotCount = invTab === 'story'
      ? Math.max(10, Math.ceil(activeList.length / 5) * 5)
      : (activeList.length > 10 ? 15 : 10);

    for (let i = 0; i < slotCount; i++) {
      const id = activeList[i];
      const slot = document.createElement('button');
      if (!id || !ITEMS[id]) {
        slot.className = 'inv-slot empty';
        slot.disabled = true;
        grid.appendChild(slot);
        continue;
      }
      const item = ITEMS[id];
      const isStackable = (id === 'battery' || id === 'medkit');
      const countMap = invTab === 'storage' ? (saveData.storageCounts || {}) : (saveData.itemCounts || {});
      const cnt = isStackable ? (countMap[id] || 1) : 1;
      slot.className = 'inv-slot'
        + (item.category === 'story' ? ' story-slot' : '')
        + (selectedInvId === id ? ' selected' : '')
        + (combineFirst === id ? ' combine-pick' : '');
      slot.innerHTML = `${getItemSvg(id)}${cnt > 1 ? `<em class="inv-count-badge">×${cnt}</em>` : ''}<span>${item.name}</span>`;
      slot.onclick = () => {
        sound.playClick();
        if (invTab === 'backpack' && combineMode && combineFirst && combineFirst !== id) {
          attemptCombine(combineFirst, id);
          return;
        }
        selectedInvId = id;
        renderInventory();
      };
      grid.appendChild(slot);
    }

    const hintEl = $('inv-grid-hint');
    if (invTab === 'story') {
      hintEl.textContent = 'کلیدها، کارت‌ها و اسناد داستانی فضایی از کوله‌پشتی اشغال نمی‌کنند.';
    } else if (invTab === 'storage') {
      hintEl.textContent = atStorageCrate
        ? 'می‌توانید تجهیزات غیرضروری را در صندوق انبار نگه دارید.'
        : 'نمای پیش‌نمایش انبار — برای جابه‌جایی کنار صندوق انبار بروید.';
    } else {
      hintEl.textContent = 'برای ترکیب قطعات (فیوز + سیم‌پیچ)، دکمه «ترکیب» را بزنید.';
    }

    const selId = (selectedInvId && ITEMS[selectedInvId] && activeList.includes(selectedInvId))
      ? selectedInvId
      : activeList[0];
    selectedInvId = selId || null;

    const sel = selId ? ITEMS[selId] : null;
    if (!sel) {
      $('inv-sel-icon').innerHTML = '';
      $('inv-sel-cat').textContent = 'خالی';
      $('inv-sel-name').textContent = invTab === 'storage' ? 'انبار خالی است' : 'آیتمی انتخاب نشده';
      $('inv-sel-fa').textContent = 'EMPTY';
      $('inv-sel-desc').textContent = 'در محیط بازی به دنبال تجهیزات، کلیدها و اسناد بگردید.';
      $('inv-examine-btn').disabled = true;
      $('inv-use-btn').disabled = true;
      $('inv-combine-btn').disabled = true;
      $('inv-stash-btn').classList.add('hidden');
      return;
    }

    $('inv-sel-icon').innerHTML = getItemSvg(sel.id);
    $('inv-sel-cat').textContent = getCategoryLabel(sel.category);
    $('inv-sel-name').textContent = sel.name;
    $('inv-sel-fa').textContent = sel.en || '';
    $('inv-sel-desc').textContent = sel.desc;
    $('inv-examine-btn').disabled = false;
    $('inv-use-btn').disabled = !(invTab !== 'storage' && sel.usable);
    $('inv-combine-btn').disabled = (invTab !== 'backpack');
    $('inv-combine-btn').textContent = combineMode ? 'لغو ترکیب / Cancel' : 'ترکیب / Combine';

    const stashBtn = $('inv-stash-btn');
    const canTransfer = atStorageCrate && sel.id !== 'flashlight' && sel.category !== 'story';
    if (canTransfer) {
      stashBtn.classList.remove('hidden');
      stashBtn.textContent = invTab === 'storage' ? 'برداشتن به کیف' : 'انتقال به انبار';
      stashBtn.disabled = false;
    } else {
      stashBtn.classList.add('hidden');
    }
  }

  function attemptCombine(a, b) {
    const pair = [a, b].sort().join('+');
    if (pair === 'fuse_core+relay_coil') {
      saveData.inventory = saveData.inventory.filter(x => x !== 'fuse_core' && x !== 'relay_coil');
      saveData.inventory.push('power_cell');
      invTab = 'story';
      selectedInvId = 'power_cell';
      sound.playPuzzleSolve();
      $('inv-msg').textContent = 'سلول انرژی شارژشده ساخته شد و به بخش مدارک منتقل گردید!';
      window.SaveSystem.save(saveData);
    } else {
      sound.playPuzzleError();
      $('inv-msg').textContent = 'این دو آیتم با هم ترکیب نمی‌شوند.';
    }
    combineMode = false;
    combineFirst = null;
    renderInventory();
  }

  function openExamineModal(itemId) {
    const item = window.Levels.ITEMS[itemId];
    if (!item) return;
    if (!saveData.examinedItems) saveData.examinedItems = [];
    if (!saveData.examinedItems.includes(itemId)) {
      saveData.examinedItems.push(itemId);
      window.SaveSystem.save(saveData);
    }
    if (sound.playExamineChime) sound.playExamineChime();
    $('ex-title').textContent = item.name;
    $('ex-en').textContent = item.en || '';
    $('ex-svg').innerHTML = getItemSvg(itemId);
    $('ex-desc').textContent = item.desc;
    $('ex-clue').textContent = item.examine || item.desc;
    $('screen-examine').classList.remove('hidden');
  }

  /* Branching NPC Dialogue System */
  function openDialogue(interactable) {
    const data = window.NPCSystem && window.NPCSystem.DIALOGUES[interactable.npcId];
    if (!data) return;
    mode = 'paused';
    activeDialogue = { npcId: interactable.npcId, data, lineIdx: 0, interactable, answered: false };
    if (interactable.ctrl && interactable.ctrl.setTalking) interactable.ctrl.setTalking(true);
    if (!saveData.npcsMet) saveData.npcsMet = [];
    if (!saveData.npcsMet.includes(interactable.npcId)) {
      saveData.npcsMet.push(interactable.npcId);
      window.SaveSystem.save(saveData);
      if (saveData.npcsMet.length >= 3) unlockAchievement('survivor_ally');
    }
    $('dlg-avatar').textContent = data.name.trim().charAt(0);
    $('dlg-name').textContent = data.name;
    $('dlg-role').textContent = data.role;
    $('dlg-choices').innerHTML = '';
    $('dlg-choices').classList.add('hidden');
    $('dlg-next').classList.remove('hidden');
    $('dlg-next').textContent = data.lines.length > 1 ? 'ادامه' : 'پاسخ';
    $('dlg-text').textContent = data.lines[0];
    $('screen-dialogue').classList.remove('hidden');
    if (sound.playDialogueBlip) sound.playDialogueBlip();
  }

  function advanceDialogue() {
    if (!activeDialogue) return;
    const d = activeDialogue.data;
    if (activeDialogue.answered) {
      closeDialogue();
      return;
    }
    activeDialogue.lineIdx++;
    if (activeDialogue.lineIdx < d.lines.length) {
      $('dlg-text').textContent = d.lines[activeDialogue.lineIdx];
      if (sound.playDialogueBlip) sound.playDialogueBlip();
      if (activeDialogue.lineIdx === d.lines.length - 1 && d.choices && d.choices.length) {
        $('dlg-next').textContent = 'انتخاب پاسخ';
      }
      return;
    }
    if (d.choices && d.choices.length) {
      const box = $('dlg-choices');
      box.innerHTML = '';
      d.choices.forEach((ch) => {
        const btn = document.createElement('button');
        btn.className = 'dlg-choice-btn';
        btn.textContent = ch.label;
        btn.onclick = () => {
          sound.playClick();
          if (sound.playDialogueBlip) sound.playDialogueBlip();
          if (!saveData.dialogFlags) saveData.dialogFlags = {};
          if (ch.flag) saveData.dialogFlags[ch.flag] = true;
          window.SaveSystem.save(saveData);
          $('dlg-text').textContent = ch.reply;
          box.classList.add('hidden');
          $('dlg-next').classList.remove('hidden');
          $('dlg-next').textContent = 'پایان گفت‌وگو';
          activeDialogue.answered = true;
        };
        box.appendChild(btn);
      });
      box.classList.remove('hidden');
      $('dlg-next').classList.add('hidden');
      return;
    }
    closeDialogue();
  }

  function closeDialogue() {
    if (activeDialogue && activeDialogue.interactable && activeDialogue.interactable.ctrl && activeDialogue.interactable.ctrl.setTalking) {
      activeDialogue.interactable.ctrl.setTalking(false);
    }
    activeDialogue = null;
    $('screen-dialogue').classList.add('hidden');
    mode = 'playing';
  }

  /* Interactions */
  function handleInteract() {
    if (!activePrompt || mode !== 'playing') return;
    sound.unlock();
    const p = activePrompt;

    if (p.type === 'locker') {
      if (!player.hidden) {
        player.hidden = true;
        hiddenInLocker = p;
        isPeeking = false;
        if ($('fx-peek')) $('fx-peek').classList.add('hidden');
        if (!saveData.stats) saveData.stats = { playTimeSec: 0, timesHidden: 0, distractionsThrown: 0, photosTaken: 0, timesCaught: 0 };
        saveData.stats.timesHidden = (saveData.stats.timesHidden || 0) + 1;
        window.SaveSystem.save(saveData);
        $('fx-hidden').classList.add('active');
        sound.playDoor(false);
        showToast(radioMode === 'sensor'
          ? 'هشدار: رادیو هنوز روشن است! خش‌خش آن ممکن است سوژه ۰۹ را لو بدهد!'
          : 'درون کمد مخفی شدید. برای خروج دوباره «استفاده» را بزنید.');
        if (enemy && enemy.active) {
          const dE = Math.hypot(enemy.pos.x - player.x, enemy.pos.z - player.z);
          if (dE < 14) {
            const dxE = enemy.pos.x - player.x, dzE = enemy.pos.z - player.z;
            const pan = Math.max(-0.9, Math.min(0.9, (dxE * Math.cos(player.yaw) - dzE * Math.sin(player.yaw)) / Math.max(1, dE)));
            if (sound.playTripleKnock) sound.playTripleKnock(pan, 0.9);
          }
          if (dE < 16) triggerMonsterDialogue('player_hide', dE, false);
        }
      } else {
        player.hidden = false;
        player.x = hiddenInLocker.exitX;
        player.z = hiddenInLocker.exitZ;
        hiddenInLocker = null;
        $('fx-hidden').classList.remove('active');
        sound.playDoor(true);
      }
      return;
    }

    if (p.type === 'pickup') {
      const itemDef = window.Levels.ITEMS[p.itemId];
      if (!itemDef) return;
      if (!saveData.collectedPickups) saveData.collectedPickups = [];
      if (saveData.collectedPickups.includes(p.id)) {
        if (p.propGroup) p.propGroup.setVisible(false);
        if (p.light) p.light.enabled = false;
        level.interactables = level.interactables.filter(x => x !== p);
        return;
      }
      const isStackable = (p.itemId === 'battery' || p.itemId === 'medkit');
      if (!isStackable && itemDef.category !== 'story' && !saveData.inventory.includes(p.itemId) && getBackpackItems().length >= BACKPACK_CAPACITY) {
        sound.playLocked();
        showToast('کوله‌پشتی پر است! برخی تجهیزات را به صندوق انبار منتقل کنید.');
        return;
      }
      if (isStackable && !saveData.inventory.includes(p.itemId) && getBackpackItems().length >= BACKPACK_CAPACITY) {
        sound.playLocked();
        showToast('کوله‌پشتی پر است! برخی تجهیزات را به صندوق انبار منتقل کنید.');
        return;
      }
      saveData.collectedPickups.push(p.id);
      if (!saveData.inventory.includes(p.itemId)) saveData.inventory.push(p.itemId);
      if (isStackable) {
        if (!saveData.itemCounts) saveData.itemCounts = { battery: 0, medkit: 0 };
        saveData.itemCounts[p.itemId] = (saveData.itemCounts[p.itemId] || 0) + 1;
        showToast(`${itemDef.name} برداشته شد (موجودی: ×${saveData.itemCounts[p.itemId]}). برای استفاده به «کیف» بروید.`);
      } else if (p.itemId === 'train_key' || p.itemId === 'shop_key' || p.itemId === 'apt_key') {
        showToast(`${itemDef.name} به کیف اضافه شد.`);
        if (window.GameFeatures && window.GameFeatures.pickPlayerLine) {
          showSubtitle(`آراد: ${window.GameFeatures.pickPlayerLine('key_pickup')}`, 3.8);
        }
      } else {
        showToast(`${itemDef.name} به کیف اضافه شد.`);
      }
      if (p.propGroup && p.propGroup.setVisible) p.propGroup.setVisible(false);
      else if (p.mesh) p.mesh.visible = false;
      if (p.light) p.light.enabled = false;
      level.interactables = level.interactables.filter(x => x !== p);
      sound.playPickup();
      if (window.AndroidBridge && window.AndroidBridge.vibrate) window.AndroidBridge.vibrate(40);
      window.SaveSystem.save(saveData);
      updateObjectiveAfterEvent();
      return;
    }

    if (p.type === 'storage') {
      sound.playDoor(true);
      openInventory('storage', true);
      return;
    }

    if (p.type === 'npc') {
      if ((p.npcId === 'pariya_ch3' || p.npcId === 'pariya_ch5') && sound.playRadioMessageCue) {
        sound.playRadioMessageCue();
      }
      openDialogue(p);
      return;
    }

    if (p.type === 'tape') {
      const info = window.GameFeatures && window.GameFeatures.getTapeById(p.tapeId);
      if (!saveData.tapesFound) saveData.tapesFound = [];
      if (!saveData.tapesFound.includes(p.tapeId)) {
        saveData.tapesFound.push(p.tapeId);
        window.SaveSystem.save(saveData);
      }
      if (p.propGroup && p.propGroup.setVisible) p.propGroup.setVisible(false);
      if (p.light) p.light.enabled = false;
      level.interactables = level.interactables.filter(x => x !== p);
      sound.playPickup();
      if (info) {
        showToast(`نوار صوتی پیدا شد: ${info.title}`, 3.8);
        showSubtitle(`${info.speaker}: ${info.transcript}`, 6.5);
      }
      if (saveData.tapesFound.length >= 3) unlockAchievement('truth_hunter');
      updateObjectiveAfterEvent();
      return;
    }

    if (p.type === 'choice') {
      if (saveData.completedPuzzles.includes(p.id)) {
        showToast('این تصمیم قبلاً گرفته شده است.');
        return;
      }
      mode = 'paused';
      const puzEl = $('screen-puzzle');
      const onCancel = () => { puzEl.classList.add('hidden'); mode = 'playing'; };
      window.Puzzles.openChoiceModal(puzEl, {
        kicker: p.kicker || 'تصمیم داستانی',
        title: p.title || 'انتخاب شما',
        desc: p.text || '',
        allowClose: true,
        options: [
          { value: true, label: p.yesLabel || 'بله' },
          { value: false, label: p.noLabel || 'خیر' }
        ]
      }, (opt) => {
        const accepted = !!opt.value;
        if (!saveData.dialogFlags) saveData.dialogFlags = {};
        if (p.flag) saveData.dialogFlags[p.flag] = accepted;
        if (!saveData.completedPuzzles.includes(p.id)) saveData.completedPuzzles.push(p.id);
        if (p.flag === 'donatedCoin' && accepted) {
          if (sound.playCoinDrop) sound.playCoinDrop();
          if (window.AndroidBridge && window.AndroidBridge.vibrate) window.AndroidBridge.vibrate(35);
          player.sanity = Math.min(100, player.sanity + 25);
          saveData.sanity = player.sanity;
          updateSanityUI();
        }
        window.SaveSystem.save(saveData);
        puzEl.classList.add('hidden');
        mode = 'playing';
        showToast(accepted ? (p.yesMsg || 'انتخاب ثبت شد.') : (p.noMsg || 'انتخاب ثبت شد.'), 4.0);
        updateObjectiveAfterEvent();
      }, onCancel, sound);
      return;
    }

    if (p.type === 'switch') {
      if (saveData.completedPuzzles.includes(p.id)) {
        showToast('این کلید قبلاً زده شده است.');
        return;
      }
      p.done = true;
      if (!saveData.completedPuzzles.includes(p.id)) saveData.completedPuzzles.push(p.id);
      if (p.prop) {
        if (p.prop.lever && p.prop.lever.rot) p.prop.lever.rot[0] = -0.55;
        if (p.prop.led) {
          p.prop.led.color = [0.22, 0.96, 0.45];
          if (p.prop.led.emissive) {
            p.prop.led.emissive[0] = 0.22; p.prop.led.emissive[1] = 0.96; p.prop.led.emissive[2] = 0.45;
          }
        }
      }
      if (sound.playPuzzleTick) sound.playPuzzleTick();
      if (window.AndroidBridge && window.AndroidBridge.vibrate) window.AndroidBridge.vibrate(30);
      if (enemy && enemy.active) enemy.notifySound(p.x, p.z, 12, 'switch');
      window.SaveSystem.save(saveData);
      if (p.id.startsWith('ch3_sw')) {
        const swCount = ['ch3_sw1', 'ch3_sw2', 'ch3_sw3'].filter(id => saveData.completedPuzzles.includes(id)).length;
        showToast(swCount >= 3 ? 'همه‌ی کلیدهای برق وصل شدند! درِ بایگانی آماده است.' : `کلید برق وصل شد (${swCount} از ۳).`, 3.4);
      } else if (p.id.startsWith('ch6_src')) {
        const srcCount = ['ch6_src1', 'ch6_src2', 'ch6_src3'].filter(id => saveData.completedPuzzles.includes(id)).length;
        showToast(srcCount >= 3 ? 'هر ۳ منبع تغذیه خاموش شد! چراغ‌قوه را خاموش کن و پیش نیکی برو.' : `منبع تغذیه خاموش شد (${srcCount} از ۳).`, 3.6);
      } else {
        showToast('کلید فعال شد.');
      }
      updateObjectiveAfterEvent();
      return;
    }

    if (p.type === 'speaker') {
      if (saveData.completedPuzzles.includes(p.id)) {
        showToast('این بلندگو قبلاً قطع شده است.');
        return;
      }
      p.done = true;
      if (!saveData.completedPuzzles.includes(p.id)) saveData.completedPuzzles.push(p.id);
      if (p.prop && p.prop.led) {
        p.prop.led.color = [0.22, 0.28, 0.30];
        if (p.prop.led.emissive) {
          p.prop.led.emissive[0] = 0.05; p.prop.led.emissive[1] = 0.08; p.prop.led.emissive[2] = 0.09;
        }
      }
      if (sound.playRadioDecoy) sound.playRadioDecoy();
      if (enemy && enemy.active) enemy.notifySound(p.x, p.z, 24, 'speaker');
      showSoundCue('[سیم بلندگو قطع شد — موج صدا سوژه ۰۹ را به این سمت می‌کشاند!]', 3.2);
      window.SaveSystem.save(saveData);
      return;
    }

    if (p.type === 'coinbox') {
      if (sound.playCoinDrop) sound.playCoinDrop();
      if (window.AndroidBridge && window.AndroidBridge.vibrate) window.AndroidBridge.vibrate(35);
      player.sanity = Math.min(100, player.sanity + 25);
      saveData.sanity = player.sanity;
      updateSanityUI();
      window.SaveSystem.save(saveData);
      showToast('سکه داخل صندوق صدقه افتاد... آرامش روان (+۲۵٪).', 3.4);
      showSubtitle('آراد: «صدقه رد بلاست... اما در این ایستگاه متروکه حتی دعا هم سنگین است.»', 4.6);
      return;
    }

    if (p.type === 'note') {
      mode = 'paused';
      if (!saveData.notesRead.includes(p.id)) {
        saveData.notesRead.push(p.id);
        window.SaveSystem.save(saveData);
      }
      $('note-title').textContent = p.title;
      $('note-body').textContent = p.body;
      $('screen-note').classList.remove('hidden');
      sound.playClick();
      return;
    }

    if (p.type === 'puzzle') {
      if (saveData.completedPuzzles.includes(p.id)) {
        showToast('این سیستم قبلاً فعال شده است.');
        return;
      }
      if (p.puzzleType === 'tape_order') {
        const reqIds = ['tape_ch4_1', 'tape_ch4_2', 'tape_ch4_3', 'tape_ch4_4'];
        const found = saveData.tapesFound || [];
        const missing = reqIds.filter(id => !found.includes(id)).length;
        if (missing > 0) {
          sound.playLocked();
          showToast(`ابتدا همه‌ی نوارهای بایگانی را جمع کنید (${4 - missing} از ۴ پیدا شده).`, 3.6);
          return;
        }
        mode = 'paused';
        const puzEl = $('screen-puzzle');
        const ch4Tapes = (window.GameFeatures.TAPES || []).filter(t => reqIds.includes(t.id));
        const onDone = () => {
          puzEl.classList.add('hidden');
          if (!saveData.completedPuzzles.includes(p.id)) saveData.completedPuzzles.push(p.id);
          window.SaveSystem.save(saveData);
          mode = 'playing';
          showToast('قفل بایگانی باز شد! راه ایستگاه صفر در دسترس است.');
          updateObjectiveAfterEvent();
        };
        const onCancel = () => { puzEl.classList.add('hidden'); mode = 'playing'; };
        window.Puzzles.openTapeOrderPuzzle(puzEl, ch4Tapes, onDone, onCancel, sound);
        return;
      }
      mode = 'paused';
      const puzEl = $('screen-puzzle');
      const onDone = () => {
        puzEl.classList.add('hidden');
        if (!saveData.completedPuzzles.includes(p.id)) saveData.completedPuzzles.push(p.id);
        window.SaveSystem.save(saveData);
        mode = 'playing';
        showToast('سیستم با موفقیت فعال شد!');
        updateObjectiveAfterEvent();
        if (enemy && enemy.active) enemy.notifySound(player.x, player.z, 10);
      };
      const onCancel = () => {
        puzEl.classList.add('hidden');
        mode = 'playing';
      };
      if (p.puzzleType === 'breaker') {
        window.Puzzles.openBreakerPuzzle(puzEl, p.label, onDone, onCancel, sound);
      } else if (p.puzzleType === 'keypad') {
        window.Puzzles.openKeypadPuzzle(puzEl, p.code || '0317', onDone, onCancel, sound, {
          kicker: p.kicker, title: p.title, hint: p.hint
        });
      } else if (p.puzzleType === 'signal') {
        window.Puzzles.openSignalPuzzle(puzEl, onDone, onCancel, sound);
      }
      return;
    }

    if (p.type === 'door') {
      const missingItem = p.requiresItem && !saveData.inventory.includes(p.requiresItem);
      const missingPuz = p.requiresPuzzle && !saveData.completedPuzzles.includes(p.requiresPuzzle);
      const missingAll = Array.isArray(p.requiresAllPuzzles) && p.requiresAllPuzzles.some(id => !saveData.completedPuzzles.includes(id));
      if (missingItem || missingPuz || missingAll) {
        sound.playLocked();
        showToast(p.lockedMsg || 'این در قفل است.');
        if (window.GameFeatures && window.GameFeatures.pickPlayerLine) {
          showSubtitle(`آراد: ${window.GameFeatures.pickPlayerLine('locked_door')}`, 3.4);
        }
        return;
      }
      if (!saveData.unlockedDoors.includes(p.id)) saveData.unlockedDoors.push(p.id);
      p.open = true;
      if (p.collider) p.collider.enabled = false;
      if (p.statusLight) p.statusLight.color = [0.2, 0.95, 0.45];
      sound.playDoor(true);
      if (p.nextChapter) {
        startChapter(p.nextChapter, true);
      } else if (p.mesh) {
        p.mesh.visible = false;
        showToast('در باز شد.');
        window.SaveSystem.save(saveData);
      }
      return;
    }

    if (p.type === 'final_choice') {
      const missingAll = Array.isArray(p.requiresAllPuzzles) && p.requiresAllPuzzles.some(id => !saveData.completedPuzzles.includes(id));
      if (missingAll) {
        sound.playLocked();
        showToast('ابتدا هر ۳ منبع تغذیه دستگاه را خاموش کنید.');
        return;
      }
      flashOn = false;
      player.flashOn = false;
      if (sound.playFlashlight) sound.playFlashlight(false);
      if (sound.playTripleKnock) sound.playTripleKnock(0, 1.0);
      showSoundCue('[تق... تق... تق... چراغ‌قوه خاموش شد]', 3.0);
      if (finalKnockTimeoutId) clearTimeout(finalKnockTimeoutId);
      finalKnockTimeoutId = setTimeout(() => {
        finalKnockTimeoutId = 0;
        if (sound.playTripleKnock) sound.playTripleKnock(0.18, 0.72);
      }, 1600);
      mode = 'paused';
      const puzEl = $('screen-puzzle');
      window.Puzzles.openChoiceModal(puzEl, {
        kicker: 'انتخاب سوم — پایان داستان',
        title: 'رویارویی با نیکی',
        desc: 'صدای سه ضربه‌ی آرام از تاریکی برگشت. نیکی خیلی آرام می‌پرسد: «داداش... ساعت چنده؟ هنوز دوازده نشده، نه؟»',
        allowClose: false,
        options: [
          { value: true, label: '«راستش را بگو»', sub: '«نیکی، ساعت از سه گذشته. دیگه وقتشه برگردیم.»' },
          { value: false, label: '«بگو هنوز دوازده است»', sub: '«آروم باش، هنوز دوازده نشده... همین‌جا بمون.»' }
        ]
      }, (opt) => {
        if (!saveData.dialogFlags) saveData.dialogFlags = {};
        saveData.dialogFlags.toldTruth = !!opt.value;
        window.SaveSystem.save(saveData);
        puzEl.classList.add('hidden');
        const df = saveData.dialogFlags;
        const ending = (df.toldTruth && (df.donatedCoin || df.trustedPariya)) ? 'A' : 'B';
        triggerEnding(ending);
      }, () => {}, sound);
      return;
    }

    if (p.type === 'ending') {
      if (p.requiresPuzzle && !saveData.completedPuzzles.includes(p.requiresPuzzle)) {
        sound.playLocked();
        showToast('ابتدا ماتریس کنترل مرکزی را فعال کنید.');
        return;
      }
      triggerEnding(p.endingId);
    }
  }

  function findBestPrompt() {
    if (player.hidden && hiddenInLocker) {
      return Object.assign({}, hiddenInLocker, { label: 'خروج از کمد' });
    }
    if (!level) return null;
    let best = null, bestScore = Infinity;
    const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
    for (let i = 0; i < level.interactables.length; i++) {
      const it = level.interactables[i];
      const dx = it.x - player.x, dz = it.z - player.z;
      const d = Math.hypot(dx, dz);
      if (d > (it.radius || 2.5)) continue;
      const dot = d > 0.1 ? (dx * fx + dz * fz) / d : 1;
      if (dot < 0.25 && d > 1.35) continue;
      const score = d - dot * 0.8;
      if (score < bestScore) { bestScore = score; best = it; }
    }
    return best;
  }

  /* Bind All DOM & Touch Controls */
  function bindControls() {
    // Menu Buttons
    $('btn-play').onclick = () => {
      sound.unlock();
      sound.playClick();
      saveData = window.SaveSystem.resetProgress(true);
      startChapter(1, true);
    };
    $('btn-continue').onclick = () => {
      sound.unlock();
      sound.playClick();
      startChapter(saveData.chapter || 1, false);
    };
    $('btn-chapters').onclick = () => {
      sound.unlock(); sound.playClick();
      renderChapters();
      $('screen-chapters').classList.remove('hidden');
    };
    $('btn-settings').onclick = () => {
      sound.unlock(); sound.playClick();
      syncSettingsUI();
      $('screen-settings').classList.remove('hidden');
    };
    $('btn-credits').onclick = () => {
      sound.unlock(); sound.playClick();
      $('screen-credits').classList.remove('hidden');
    };
    $('btn-open-privacy').onclick = () => {
      sound.playClick();
      $('screen-privacy').classList.remove('hidden');
    };
    $('btn-credits-privacy').onclick = () => {
      sound.playClick();
      $('screen-privacy').classList.remove('hidden');
    };
    $('warn-accept').onclick = () => {
      sound.unlock();
      sound.playClick();
      if ($('warn-comfort').checked) saveData.settings.comfortMode = true;
      saveData.warningSeen = true;
      window.SaveSystem.save(saveData);
      syncSettingsUI();
      $('screen-warning').classList.add('hidden');
    };
    document.querySelectorAll('[data-close]').forEach(btn => {
      btn.onclick = () => {
        sound.playClick();
        $(btn.getAttribute('data-close')).classList.add('hidden');
      };
    });

    // Settings Controls
    $('set-quality').onchange = (e) => { saveData.settings.quality = e.target.value; syncSettingsUI(); window.SaveSystem.save(saveData); };
    $('set-sens').oninput = (e) => { saveData.settings.sensitivity = +e.target.value; syncSettingsUI(); window.SaveSystem.save(saveData); };
    $('set-bright').oninput = (e) => { saveData.settings.brightness = +e.target.value / 100; syncSettingsUI(); window.SaveSystem.save(saveData); };
    $('set-fov').oninput = (e) => { saveData.settings.fov = +e.target.value; player.curFov = saveData.settings.fov; syncSettingsUI(); window.SaveSystem.save(saveData); };
    $('set-master').oninput = (e) => { saveData.settings.masterVol = +e.target.value / 100; syncSettingsUI(); window.SaveSystem.save(saveData); };
    $('set-amb').oninput = (e) => { saveData.settings.ambVol = +e.target.value / 100; syncSettingsUI(); window.SaveSystem.save(saveData); };
    $('set-sfx').oninput = (e) => { saveData.settings.sfxVol = +e.target.value / 100; syncSettingsUI(); window.SaveSystem.save(saveData); };
    $('set-mute').onchange = (e) => { saveData.settings.muted = e.target.checked; syncSettingsUI(); window.SaveSystem.save(saveData); };
    $('set-subs').onchange = (e) => { saveData.settings.subtitles = e.target.checked; syncSettingsUI(); window.SaveSystem.save(saveData); };
    $('set-comfort').onchange = (e) => { saveData.settings.comfortMode = e.target.checked; syncSettingsUI(); window.SaveSystem.save(saveData); };
    $('set-invert').onchange = (e) => { saveData.settings.invertY = e.target.checked; syncSettingsUI(); window.SaveSystem.save(saveData); };
    $('set-left').onchange = (e) => { saveData.settings.leftHanded = e.target.checked; syncSettingsUI(); window.SaveSystem.save(saveData); };
    $('set-fps').onchange = (e) => { saveData.settings.showFps = e.target.checked; syncSettingsUI(); window.SaveSystem.save(saveData); };
    $('btn-reset-save').onclick = () => {
      saveData = window.SaveSystem.resetProgress(false);
      syncSettingsUI();
      refreshMenuUI();
      showToast('داده‌های ذخیره پاک شدند.');
    };

    // HUD Buttons
    $('btn-flash').onclick = () => {
      sound.unlock();
      if (saveData.battery <= 0) { showToast('شارژ چراغ‌قوه تمام شده است!'); return; }
      flashOn = !flashOn;
      player.flashOn = flashOn;
      sound.playFlashlight(flashOn);
    };
    $('btn-beam').onclick = () => {
      sound.playClick();
      flashLevel = flashLevel === 3 ? 1 : flashLevel + 1;
      $('btn-beam').textContent = flashLevel === 1 ? 'کم' : flashLevel === 2 ? 'متوسط' : 'قوی';
    };
    $('btn-inv').onclick = () => { sound.playClick(); openInventory('backpack', false); };
    $('inv-close').onclick = () => { sound.playClick(); $('screen-inv').classList.add('hidden'); mode = 'playing'; };
    ['inv-tab-backpack', 'inv-tab-story', 'inv-tab-storage'].forEach((tid) => {
      $(tid).onclick = () => {
        sound.playClick();
        combineMode = false; combineFirst = null;
        invTab = $(tid).getAttribute('data-tab');
        $('inv-msg').textContent = '';
        renderInventory();
      };
    });
    $('inv-examine-btn').onclick = () => {
      if (selectedInvId) openExamineModal(selectedInvId);
    };
    $('ex-close').onclick = $('ex-ok').onclick = () => {
      sound.playClick();
      $('screen-examine').classList.add('hidden');
    };
    $('dlg-next').onclick = () => { sound.playClick(); advanceDialogue(); };
    $('dlg-close').onclick = () => { sound.playClick(); closeDialogue(); };
    $('cs-skip').onclick = () => { sound.playClick(); endCutscene(); };
    $('inv-use-btn').onclick = () => {
      if (selectedInvId === 'battery') {
        if (!saveData.itemCounts) saveData.itemCounts = { battery: 0, medkit: 0 };
        const left = Math.max(0, (saveData.itemCounts.battery || 1) - 1);
        saveData.itemCounts.battery = left;
        if (left <= 0) {
          const idx = saveData.inventory.indexOf('battery');
          if (idx >= 0) saveData.inventory.splice(idx, 1);
          selectedInvId = 'flashlight';
        }
        saveData.battery = Math.min(100, saveData.battery + 55);
        flashOn = true; player.flashOn = true;
        updateBatteryUI();
        sound.playPickup();
        $('inv-msg').textContent = left > 0 ? `باتری نصب شد (+۵۵٪ شارژ)! باقی‌مانده: ×${left}` : 'باتری نصب شد (+۵۵٪ شارژ)!';
        window.SaveSystem.save(saveData);
        renderInventory();
      } else if (selectedInvId === 'medkit') {
        if (!saveData.itemCounts) saveData.itemCounts = { battery: 0, medkit: 0 };
        const left = Math.max(0, (saveData.itemCounts.medkit || 1) - 1);
        saveData.itemCounts.medkit = left;
        if (left <= 0) {
          const idx = saveData.inventory.indexOf('medkit');
          if (idx >= 0) saveData.inventory.splice(idx, 1);
          selectedInvId = 'flashlight';
        }
        player.sanity = Math.min(100, player.sanity + 45);
        saveData.sanity = player.sanity;
        updateSanityUI();
        $('fx-danger').style.opacity = 0;
        sound.playPickup();
        $('inv-msg').textContent = left > 0 ? `کمک‌های اولیه استفاده شد (+۴۵٪ آرامش). باقی‌مانده: ×${left}` : 'کمک‌های اولیه استفاده شد. آرامش روان (+۴۵٪) بازگشت.';
        window.SaveSystem.save(saveData);
        renderInventory();
      }
    };
    $('inv-combine-btn').onclick = () => {
      if (invTab !== 'backpack') return;
      if (!combineMode) {
        combineMode = true;
        combineFirst = selectedInvId;
        $('inv-msg').textContent = 'آیتم دوم را برای ترکیب انتخاب کنید.';
      } else {
        combineMode = false;
        combineFirst = null;
        $('inv-msg').textContent = '';
      }
      renderInventory();
    };
    $('inv-stash-btn').onclick = () => {
      if (!atStorageCrate || !selectedInvId) return;
      if (!saveData.storage) saveData.storage = [];
      if (!saveData.itemCounts) saveData.itemCounts = { battery: 0, medkit: 0 };
      if (!saveData.storageCounts) saveData.storageCounts = { battery: 0, medkit: 0 };
      const isStack = (selectedInvId === 'battery' || selectedInvId === 'medkit');
      if (invTab === 'storage') {
        if (!saveData.inventory.includes(selectedInvId) && getBackpackItems().length >= BACKPACK_CAPACITY) {
          sound.playLocked();
          $('inv-msg').textContent = 'کوله‌پشتی پر است!';
          return;
        }
        saveData.storage = saveData.storage.filter(x => x !== selectedInvId);
        if (!saveData.inventory.includes(selectedInvId)) saveData.inventory.push(selectedInvId);
        if (isStack) {
          const moved = Math.max(1, saveData.storageCounts[selectedInvId] || 1);
          saveData.itemCounts[selectedInvId] = Math.min(9, (saveData.itemCounts[selectedInvId] || 0) + moved);
          saveData.storageCounts[selectedInvId] = 0;
        }
        sound.playPickup();
        $('inv-msg').textContent = 'آیتم به کوله‌پشتی منتقل شد.';
      } else if (selectedInvId !== 'flashlight' && !isStoryItem(selectedInvId)) {
        saveData.inventory = saveData.inventory.filter(x => x !== selectedInvId);
        if (!saveData.storage.includes(selectedInvId)) saveData.storage.push(selectedInvId);
        if (isStack) {
          const moved = Math.max(1, saveData.itemCounts[selectedInvId] || 1);
          saveData.storageCounts[selectedInvId] = Math.min(9, (saveData.storageCounts[selectedInvId] || 0) + moved);
          saveData.itemCounts[selectedInvId] = 0;
        }
        sound.playPickup();
        $('inv-msg').textContent = 'آیتم در صندوق انبار ذخیره شد.';
      }
      window.SaveSystem.save(saveData);
      renderInventory();
    };

    $('note-close').onclick = $('note-ok').onclick = () => {
      sound.playClick();
      $('screen-note').classList.add('hidden');
      mode = 'playing';
    };

    $('btn-radio').onclick = toggleRadio;
    $('btn-decoy').onclick = throwDecoy;
    $('btn-camera').onclick = snapCamera;
    $('btn-peek').onclick = togglePeek;
    $('btn-map').onclick = () => { sound.playClick(); openMapModal('blueprint'); };
    $('map-close').onclick = () => { sound.playClick(); $('screen-map').classList.add('hidden'); mode = 'playing'; };
    ['map-tab-blueprint', 'map-tab-tapes', 'map-tab-ach'].forEach((tid) => {
      $(tid).onclick = () => {
        sound.playClick();
        mapTab = $(tid).getAttribute('data-mtab');
        renderMapModal();
      };
    });
    $('map-clear-pins').onclick = () => {
      sound.playClick();
      if (!saveData.mapPins) saveData.mapPins = {};
      saveData.mapPins[String(currentChapter)] = [];
      window.SaveSystem.save(saveData);
      renderMapModal();
    };
    $('map-svg').onclick = (e) => {
      if (!lastMapCtx || mapTab !== 'blueprint') return;
      const rect = e.currentTarget.getBoundingClientRect();
      const sx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * lastMapCtx.W;
      const sy = ((e.clientY - rect.top) / Math.max(1, rect.height)) * lastMapCtx.H;
      const pt = lastMapCtx.toWorld(sx, sy);
      if (!saveData.mapPins) saveData.mapPins = {};
      const key = String(currentChapter);
      if (!Array.isArray(saveData.mapPins[key])) saveData.mapPins[key] = [];
      if (saveData.mapPins[key].length >= 12) saveData.mapPins[key].shift();
      saveData.mapPins[key].push({ x: Number(pt.x.toFixed(2)), y: Number(pt.y.toFixed(2)) });
      sound.playClick();
      window.SaveSystem.save(saveData);
      renderMapModal();
    };

    $('btn-pause').onclick = () => { sound.playClick(); mode = 'paused'; $('screen-pause').classList.remove('hidden'); };
    $('btn-resume').onclick = () => { sound.playClick(); $('screen-pause').classList.add('hidden'); mode = 'playing'; };
    $('btn-pause-settings').onclick = () => { sound.playClick(); syncSettingsUI(); $('screen-settings').classList.remove('hidden'); };
    $('btn-restart-ch').onclick = () => { sound.playClick(); $('screen-pause').classList.add('hidden'); startChapter(currentChapter, true); };
    $('btn-quit-menu').onclick = () => { sound.playClick(); openMenu(); };
    $('btn-retry').onclick = () => { sound.playClick(); $('screen-fail').classList.add('hidden'); startChapter(currentChapter, false); };
    $('btn-fail-menu').onclick = () => { sound.playClick(); openMenu(); };
    $('end-menu-btn').onclick = () => { sound.playClick(); openMenu(); };
    $('end-replay-btn').onclick = () => { sound.playClick(); startChapter(6, true); };

    $('prompt-btn').onclick = handleInteract;
    $('btn-use').onclick = handleInteract;
    $('btn-crouch').onclick = () => {
      player.crouch = !player.crouch;
      $('btn-crouch').classList.toggle('active', player.crouch);
      sound.playClick();
    };
    $('btn-sprint').addEventListener('touchstart', (e) => { e.preventDefault(); player.sprinting = true; $('btn-sprint').classList.add('active'); }, { passive: false });
    $('btn-sprint').addEventListener('touchend', () => { player.sprinting = false; $('btn-sprint').classList.remove('active'); });
    $('btn-sprint').onclick = () => {
      player.sprinting = !player.sprinting;
      $('btn-sprint').classList.toggle('active', player.sprinting);
    };

    // Multi-touch Virtual Joystick
    const joyZone = $('joy-zone');
    const joyKnob = $('joy-knob');
    joyZone.addEventListener('touchstart', (e) => {
      e.preventDefault();
      sound.unlock();
      const t = e.changedTouches[0];
      const r = joyZone.getBoundingClientRect();
      joy.id = t.identifier;
      joy.ox = r.left + r.width * 0.5;
      joy.oy = r.top + r.height * 0.5;
    }, { passive: false });
    joyZone.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.identifier !== joy.id) continue;
        const maxR = 44;
        let dx = t.clientX - joy.ox;
        let dy = t.clientY - joy.oy;
        const len = Math.hypot(dx, dy);
        if (len > maxR) { dx = dx / len * maxR; dy = dy / len * maxR; }
        joy.dx = dx / maxR;
        joy.dy = dy / maxR;
        joyKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      }
    }, { passive: false });
    const joyEnd = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === joy.id) {
          joy.id = null; joy.dx = 0; joy.dy = 0;
          joyKnob.style.transform = 'translate(-50%, -50%)';
        }
      }
    };
    joyZone.addEventListener('touchend', joyEnd);
    joyZone.addEventListener('touchcancel', joyEnd);

    // Multi-touch Right-Side Camera Look
    const lookZone = $('look-zone');
    lookZone.addEventListener('touchstart', (e) => {
      sound.unlock();
      const t = e.changedTouches[0];
      look.id = t.identifier;
      look.lx = t.clientX;
      look.ly = t.clientY;
    }, { passive: true });
    lookZone.addEventListener('touchmove', (e) => {
      if (mode !== 'playing') return;
      for (const t of e.changedTouches) {
        if (t.identifier !== look.id) continue;
        const dx = t.clientX - look.lx;
        const dy = t.clientY - look.ly;
        look.lx = t.clientX;
        look.ly = t.clientY;
        const sens = 0.0046 * saveData.settings.sensitivity;
        const ySign = saveData.settings.invertY ? 1 : -1;
        player.yaw -= dx * sens;
        player.pitch = window.Math3D.clamp(player.pitch + dy * sens * ySign, -1.05, 1.05);
      }
    }, { passive: true });
    const lookEnd = (e) => {
      for (const t of e.changedTouches) if (t.identifier === look.id) look.id = null;
    };
    lookZone.addEventListener('touchend', lookEnd);
    lookZone.addEventListener('touchcancel', lookEnd);

    // Keyboard & Mouse fallback (tablets/Chromebook/desktop)
    window.addEventListener('keydown', (e) => {
      keys[e.code] = true;
      if (mode === 'playing') {
        if (e.code === 'KeyE') handleInteract();
        if (e.code === 'KeyF') $('btn-flash').click();
        if (e.code === 'KeyC') $('btn-crouch').click();
        if (e.code === 'KeyR') toggleRadio();
        if (e.code === 'KeyG') throwDecoy();
        if (e.code === 'KeyV') snapCamera();
        if (e.code === 'KeyQ') togglePeek();
        if (e.code === 'KeyM') openMapModal('blueprint');
        if (e.code === 'Tab' || e.code === 'KeyI') { e.preventDefault(); openInventory(); }
        if (e.code === 'Escape') $('btn-pause').click();
      } else if (e.code === 'Escape' && !$('screen-map').classList.contains('hidden')) {
        $('map-close').click();
      }
    });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });

    window.addEventListener('resize', () => {
      if (engine) engine.resize();
      if (mode === 'menu') resizeMenuCanvas();
    });

    // Android background/foreground lifecycle hygiene (prevent stuck input, leaked audio, and dt spikes)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        joy.id = null; joy.dx = 0; joy.dy = 0;
        joyKnob.style.transform = 'translate(-50%, -50%)';
        look.id = null;
        player.sprinting = false;
        const sprintBtn = $('btn-sprint');
        if (sprintBtn) sprintBtn.classList.remove('active');
        Object.keys(keys).forEach((k) => { keys[k] = false; });
        // Auto-pause active gameplay on app switch / phone call so player is never killed unfairly
        if (mode === 'playing') {
          mode = 'paused';
          $('screen-pause').classList.remove('hidden');
        }
        if (sound && sound.suspend) sound.suspend();
      } else {
        lastTime = performance.now();
        if (!frameRequest) frameRequest = requestAnimationFrame(frame);
        if (sound && sound.resume) sound.resume();
      }
    });

    // Android native back-button handler
    window.onAndroidBack = () => {
      if (!$('screen-warning').classList.contains('hidden')) { $('warn-accept').click(); return true; }
      if (!$('screen-privacy').classList.contains('hidden')) { $('screen-privacy').classList.add('hidden'); return true; }
      if (!$('fx-cutscene').classList.contains('hidden')) { endCutscene(); return true; }
      if (!$('screen-examine').classList.contains('hidden')) { $('screen-examine').classList.add('hidden'); return true; }
      if (!$('screen-dialogue').classList.contains('hidden')) { closeDialogue(); return true; }
      if (!$('screen-puzzle').classList.contains('hidden')) {
        if (window.Puzzles && window.Puzzles.cancelActive) window.Puzzles.cancelActive();
        $('screen-puzzle').classList.add('hidden');
        mode = 'playing';
        return true;
      }
      if (!$('screen-map').classList.contains('hidden')) { $('map-close').click(); return true; }
      if (isPeeking) { togglePeek(); return true; }
      if (!$('screen-inv').classList.contains('hidden')) { $('screen-inv').classList.add('hidden'); mode = 'playing'; return true; }
      if (!$('screen-note').classList.contains('hidden')) { $('screen-note').classList.add('hidden'); mode = 'playing'; return true; }
      if (!$('screen-settings').classList.contains('hidden')) { $('screen-settings').classList.add('hidden'); return true; }
      if (!$('screen-chapters').classList.contains('hidden')) { $('screen-chapters').classList.add('hidden'); return true; }
      if (!$('screen-credits').classList.contains('hidden')) { $('screen-credits').classList.add('hidden'); return true; }
      if (mode === 'playing') { $('btn-pause').click(); return true; }
      if (!$('screen-pause').classList.contains('hidden')) { $('btn-resume').click(); return true; }
      return false;
    };
  }

  /* Main Animation & Simulation Frame */
  function frame(now) {
    if (document.hidden) { frameRequest = 0; return; }
    frameRequest = requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
    lastTime = now;
    elapsed += dt;

    // FPS monitor
    fpsCount++;
    fpsTimer += dt;
    if (fpsTimer >= 0.5) {
      if (saveData.settings.showFps) $('hud-fps').textContent = `${Math.round(fpsCount / fpsTimer)} FPS`;
      fpsCount = 0; fpsTimer = 0;
    }

    if (subtitleTimer > 0) {
      subtitleTimer -= dt;
      if (subtitleTimer <= 0) $('subtitle-box').classList.add('hidden');
    }
    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) $('toast-box').classList.add('hidden');
    }
    if (soundCueTimer > 0) {
      soundCueTimer -= dt;
      if (soundCueTimer <= 0) $('sound-cue-box').classList.add('hidden');
    }
    if (monsterSubTimer > 0) {
      monsterSubTimer -= dt;
      if (monsterSubTimer <= 0 && $('monster-sub-box')) $('monster-sub-box').classList.add('hidden');
    }

    // Animated dust motes over photorealistic AAA menu key art (zero blocky cubes, low GPU draw)
    if (mode === 'menu') {
      drawMenuParticles(dt);
      return;
    }

    // In-Engine Cutscene camera glide
    if (mode === 'cutscene' && activeCutscene) {
      activeCutscene.t += dt;
      const cs = activeCutscene.cs;
      const u = Math.min(1, activeCutscene.t / Math.max(0.5, cs.duration || 4.0));
      const s = u * u * (3 - 2 * u); // smoothstep
      const cx = cs.from[0] + (cs.to[0] - cs.from[0]) * s;
      const cy = cs.from[1] + (cs.to[1] - cs.from[1]) * s;
      const cz = cs.from[2] + (cs.to[2] - cs.from[2]) * s;
      const lx = cs.from[3] + (cs.to[3] - cs.from[3]) * s;
      const ly = cs.from[4] + (cs.to[4] - cs.from[4]) * s;
      const lz = cs.from[5] + (cs.to[5] - cs.from[5]) * s;
      const dx = lx - cx, dy = ly - cy, dz = lz - cz;
      const dl = Math.hypot(dx, dy, dz) || 1;
      const bShake = (cs.brakeShake && !saveData.settings.comfortMode) ? Math.sin(elapsed * 42) * 0.04 * (1 - u) : 0;
      const bShakeY = (cs.brakeShake && !saveData.settings.comfortMode) ? Math.cos(elapsed * 51) * 0.03 * (1 - u) : 0;
      engine.render(elapsed, dt, { x: cx + bShake, y: cy + bShakeY, z: cz, fx: dx / dl, fy: dy / dl, fz: dz / dl },
        { x: cx, y: cy - 0.1, z: cz, dx: dx / dl, dy: dy / dl, dz: dz / dl, intensity: 0.7, range: 16 });
      if (u >= 1) endCutscene();
      return;
    }

    // Distinct 3D Ending A Cinematic (Golden Dawn Tunnel Escape)
    if (mode === 'endingA') {
      endCamTime += dt;
      const cz = 10.0 - Math.min(18, endCamTime * 1.35);
      const cam = { x: Math.sin(endCamTime * 0.6) * 0.35, y: 1.65, z: cz, fx: 0, fy: 0.04, fz: -1 };
      engine.render(elapsed, dt, cam, { x: cam.x, y: cam.y, z: cam.z, dx: 0, dy: 0, dz: -1, intensity: 0, range: 1 });
      return;
    }

    // Distinct 3D Ending B Cinematic (Monolith Core Orbit)
    if (mode === 'endingB') {
      endCamTime += dt;
      const a = endCamTime * 0.25;
      const cx = Math.sin(a) * 8.5, cz = -2 + Math.cos(a) * 8.5;
      const dx = -cx, dz = -2 - cz;
      const dl = Math.hypot(dx, dz) || 1;
      const cam = { x: cx, y: 2.3 + Math.sin(endCamTime * 0.5) * 0.35, z: cz, fx: dx / dl, fy: 0.1, fz: dz / dl };
      engine.render(elapsed, dt, cam, { x: cam.x, y: cam.y, z: cam.z, dx: cam.fx, dy: cam.fy, dz: cam.fz, intensity: 0, range: 1 });
      return;
    }

    // Active First-Person Gameplay
    pollGamepad(dt);
    if (mode === 'playing') {
      chapterElapsed += dt;
      lostTrailTimer += dt;
      if (!saveData.stats) saveData.stats = { playTimeSec: 0, timesHidden: 0, distractionsThrown: 0, photosTaken: 0, timesCaught: 0 };
      saveData.stats.playTimeSec = (saveData.stats.playTimeSec || 0) + dt;
      if (cameraCd > 0) cameraCd = Math.max(0, cameraCd - dt);
      if (radioOverdriveCd > 0) radioOverdriveCd = Math.max(0, radioOverdriveCd - dt);
      if (flashBurst > 0) {
        flashBurst = Math.max(0, flashBurst - dt * 2.4);
        if (engine && engine.setFlashBurst) engine.setFlashBurst(flashBurst);
        if ($('fx-camera-flash')) $('fx-camera-flash').style.opacity = saveData.settings.comfortMode ? '0' : (flashBurst * 0.85).toFixed(2);
      }

      // Thrown metallic decoy physics + clank sound + enemy sound lure
      for (let i = activeThrownCans.length - 1; i >= 0; i--) {
        const c = activeThrownCans[i];
        c.life -= dt;
        c.vy -= 14.5 * dt;
        c.mesh.pos[0] += c.vx * dt;
        c.mesh.pos[1] += c.vy * dt;
        c.mesh.pos[2] += c.vz * dt;
        c.mesh.rot[0] += dt * 7.5;
        c.mesh.rot[2] += dt * 5.2;
        if (c.mesh.pos[1] <= 0.1) {
          c.mesh.pos[1] = 0.1;
          c.vy = Math.abs(c.vy) * 0.42;
          c.vx *= 0.62;
          c.vz *= 0.62;
          if (c.bounces < 2) {
            c.bounces++;
            const dxC = c.mesh.pos[0] - player.x, dzC = c.mesh.pos[2] - player.z;
            const pan = Math.max(-1, Math.min(1, (dxC * Math.cos(player.yaw) - dzC * Math.sin(player.yaw)) / 8));
            if (sound.playCanClank) sound.playCanClank(pan);
            if (!c.alerted && enemy && enemy.active) {
              c.alerted = true;
              enemy.notifySound(c.mesh.pos[0], c.mesh.pos[2], 18, 'can');
              if (enemy.canPauseTimer > 0) {
                showSubtitle('آراد: «وایستاد... صدای قوطی رو هنوز یادشه.»', 3.4);
              }
            }
          }
        }
        if (c.life <= 0) {
          c.mesh.visible = false;
          activeThrownCans.splice(i, 1);
        }
      }

      // Phantom Ghost Train event on Chapter 3 platform
      if (level && level.ghostTrain) {
        if (level.ghostTrain.active) {
          level.ghostTrain.update(dt);
          ghostShake = saveData.settings.comfortMode ? 0 : Math.max(0, 1 - Math.abs(level.ghostTrain.z - player.z) / 26) * 0.055;
        } else {
          ghostShake = 0;
          ghostTrainTimer -= dt;
          if (ghostTrainTimer <= 0) {
            ghostTrainTimer = 58 + Math.random() * 24;
            level.ghostTrain.trigger();
            if (sound.playGhostTrainPass) sound.playGhostTrainPass();
            showSoundCue('[صدای عبور قطار شبح از خط غربی!]', 3.8);
          }
        }
      } else {
        ghostShake = 0;
      }

      let mx = joy.dx, mz = joy.dy;
      if (keys.KeyW || keys.ArrowUp) mz -= 1;
      if (keys.KeyS || keys.ArrowDown) mz += 1;
      if (keys.KeyA || keys.ArrowLeft) mx -= 1;
      if (keys.KeyD || keys.ArrowRight) mx += 1;
      const mlen = Math.hypot(mx, mz);
      if (mlen > 1) { mx /= mlen; mz /= mlen; }
      if (isPeeking && mlen > 0.25) {
        isPeeking = false; peekDoor = null;
        if ($('fx-peek')) $('fx-peek').classList.add('hidden');
        if ($('btn-peek')) $('btn-peek').classList.remove('active');
      }

      const wantsSprint = (player.sprinting || keys.ShiftLeft) && !player.crouch && !player.hidden;
      const isSprint = wantsSprint && !player.exhausted && player.stamina > 2 && mlen > 0.12;
      if (isSprint) {
        player.stamina = Math.max(0, player.stamina - 24 * dt);
        if (player.stamina <= 0.5) {
          player.exhausted = true;
          showSoundCue('[نفس‌نفس زدن — استقامت تمام شد]', 2.2);
        }
      } else {
        player.stamina = Math.min(100, player.stamina + (player.moving ? 13 : 24) * dt);
        if (player.exhausted && player.stamina >= 28) player.exhausted = false;
      }
      const stamWrap = $('stamina-wrap');
      if (stamWrap) {
        stamWrap.classList.toggle('hidden', player.stamina >= 99);
        $('stamina-fill').style.width = `${Math.round(player.stamina)}%`;
        $('stamina-fill').style.background = player.exhausted ? '#ff3838' : 'linear-gradient(90deg, #ee9432, #ffcf75)';
      }

      const speed = player.hidden ? 0 : (player.crouch ? 2.1 : isSprint ? 5.2 : 3.45);
      const hasInput = mlen > 0.12 && !player.hidden;

      const sy = Math.sin(player.yaw), cy = Math.cos(player.yaw);
      const targetVx = hasInput ? (mx * cy + mz * sy) * speed : 0;
      const targetVz = hasInput ? (-mx * sy + mz * cy) * speed : 0;
      const accel = hasInput ? Math.min(1, dt * 11.5) : Math.min(1, dt * 14.0);
      player.vx += (targetVx - player.vx) * accel;
      player.vz += (targetVz - player.vz) * accel;
      const curSpd = Math.hypot(player.vx, player.vz);
      player.moving = curSpd > 0.25 && !player.hidden;

      if (curSpd > 0.04 && !player.hidden) {
        player.x += player.vx * dt;
        player.z += player.vz * dt;
        window.Math3D.resolveCircleAABB(player, 0.36, player.crouch ? 1.15 : 1.72, level.colliders);
      }

      if (player.moving) {
        player.bobPhase += dt * (isSprint ? 11.5 : player.crouch ? 5.2 : 8.2) * Math.min(1.15, curSpd / Math.max(0.5, speed));
        player.stepDist += curSpd * dt;
        const stepThreshold = isSprint ? 1.55 : player.crouch ? 1.9 : 1.75;
        if (player.stepDist >= stepThreshold) {
          player.stepDist = 0;
          sound.playFootstep(player.surface, player.crouch);
        }
      }

      // Flashlight battery drain & low-power flicker
      if (flashOn && saveData.battery > 0) {
        const drain = flashLevel === 3 ? 0.58 : flashLevel === 2 ? 0.38 : 0.22;
        saveData.battery = Math.max(0, saveData.battery - drain * dt);
        if (saveData.battery === 0) {
          flashOn = false;
          player.flashOn = false;
          showToast('باتری چراغ‌قوه خالی شد!');
        }
        if (saveData.battery < 20 && !lowBatSpoke) {
          lowBatSpoke = true;
          if (window.GameFeatures && window.GameFeatures.pickPlayerLine) {
            showSubtitle(`آراد: ${window.GameFeatures.pickPlayerLine('low_battery')}`, 3.6);
          }
        }
        updateBatteryUI();
      }

      // Enemy AI Update + Dual-Mode Radio + Sanity System + Spatial Cue Subtitles
      let chaseBoost = 0;
      let sanityDrain = (!flashOn && !player.hidden) ? 1.45 : 0;
      const threatEl = $('hud-threat');
      if (enemy && enemy.active) {
        const ai = enemy.update(dt, player, level.colliders, sound);
        sound.updateProximity(dt, ai.distance, ai.state === 'CHASE');
        if (ai.distance < 13) sanityDrain += (1 - ai.distance / 13) * (ai.state === 'CHASE' ? 6.5 : 2.2);

        // Dual-mode static radio sensor & locker betrayal risk!
        if (radioMode === 'sensor') {
          radioTimer -= dt;
          if (radioTimer <= 0) {
            const prox = Math.max(0, Math.min(1, 1 - ai.distance / 22));
            radioTimer = Math.max(0.28, 1.35 - prox * 0.98);
            if (sound.playRadioStatic && (prox > 0.08 || player.sanity < 45)) {
              sound.playRadioStatic(Math.max(prox, player.sanity < 40 ? 0.35 : 0.1));
            }
          }
          if (player.hidden && ai.distance < 13) {
            radioBetrayTimer += dt;
            if (radioBetrayTimer > 2.4) {
              radioBetrayTimer = 0;
              enemy.notifySound(player.x, player.z, 16);
              showSoundCue('[خش‌خش رادیو جای شما را لو می‌دهد!]', 2.4);
            }
          } else {
            radioBetrayTimer = 0;
          }
        }

        const dangerScale = saveData.settings.comfortMode ? 0.55 : 1.0;
        const dangerAlpha = ai.distance < 12 ? Math.min(0.85, (1 - ai.distance / 12) * (ai.state === 'CHASE' ? 1.0 : 0.55)) * dangerScale : 0;
        $('fx-danger').style.opacity = dangerAlpha.toFixed(2);
        if (threatEl) threatEl.classList.toggle('hidden', ai.distance > 16);
        if (ai.distance < 14 && elapsed - lastCueTime > 3.8) {
          lastCueTime = elapsed;
          const dxE = enemy.pos.x - player.x, dzE = enemy.pos.z - player.z;
          const rx = Math.cos(player.yaw), rz = -Math.sin(player.yaw);
          const sideDot = dxE * rx + dzE * rz;
          const dirTxt = Math.abs(sideDot) < 1.8 ? 'مقابل' : sideDot > 0 ? 'سمت راست' : 'سمت چپ';
          showSoundCue(ai.state === 'CHASE'
            ? `[هشدار: سوژه ۰۹ در حال تعقیب از ${dirTxt}!]`
            : `[صدای قدم‌های فلزی از ${dirTxt}]`, 2.6);
        }
        if (ai.state === 'CHASE' && ai.distance < 11) chaseBoost = saveData.settings.comfortMode ? 1.0 : 3.2;
        if (!monsterZoneSpoke && (currentChapter === 3 || currentChapter === 5) && chapterElapsed > 4.5 && mode === 'playing') {
          monsterZoneSpoke = true;
          triggerMonsterDialogue('zone_enter', ai.distance, false);
        }
        if (ai.distance < 8.5 && ai.distance > 3.2 && ai.state !== 'CHASE' && !player.hidden) {
          if (!nearSubjectSpoke && window.GameFeatures && window.GameFeatures.pickPlayerLine) {
            nearSubjectSpoke = true;
            showSubtitle(`آراد: ${window.GameFeatures.pickPlayerLine('near_subject')}`, 3.5);
          }
          triggerMonsterDialogue('approach', ai.distance, false);
        } else if (ai.distance > 14.0) {
          nearSubjectSpoke = false;
        }
        if (!monsterStageEndSpoke && level && level.interactables) {
          const exitDoor = level.interactables.find(it => it.type === 'door' && it.nextChapter);
          if (exitDoor && Math.hypot(exitDoor.x - player.x, exitDoor.z - player.z) < 6.5) {
            monsterStageEndSpoke = true;
            triggerMonsterDialogue('stage_end', ai.distance, false);
          }
        }
        if (ai.caught) {
          saveData.stats.timesCaught = (saveData.stats.timesCaught || 0) + 1;
          window.SaveSystem.save(saveData);
          mode = 'fail';
          $('hud').classList.add('hidden');
          if ($('fail-tip') && window.GameFeatures && window.GameFeatures.pickPlayerLine) {
            $('fail-tip').textContent = window.GameFeatures.pickPlayerLine('fail_rahman');
          }
          const whEl = $('fail-whisper');
          if (whEl) {
            if (currentChapter >= 3 && window.GameFeatures && window.GameFeatures.pickPlayerLine) {
              whEl.textContent = window.GameFeatures.pickPlayerLine('fail_niki_whisper');
              whEl.classList.remove('hidden');
            } else {
              whEl.classList.add('hidden');
            }
          }
          $('screen-fail').classList.remove('hidden');
          sound.playEntityAlert();
          if (window.AndroidBridge && window.AndroidBridge.vibrate) window.AndroidBridge.vibrate(280);
        }
      } else {
        sound.updateProximity(dt, 999, false);
        $('fx-danger').style.opacity = 0;
        if (threatEl) threatEl.classList.add('hidden');
        if (radioMode === 'sensor') {
          radioTimer -= dt;
          if (radioTimer <= 0) {
            radioTimer = 2.6;
            if (sound.playRadioStatic && player.sanity < 50) sound.playRadioStatic(0.28);
          }
        }
      }

      // Ch4 glass reflection trigger: brief Subject 09 silhouette in glass, vanishes after 1.6s or on turn
      if (level && level.reflectionTrigger) {
        const rt = level.reflectionTrigger;
        if (!rt.fired && Math.hypot(player.x - rt.x, player.z - rt.z) < 5.0) {
          rt.fired = true;
          rt.timer = 1.65;
          if (rt.mesh) rt.mesh.visible = true;
          if (sound.playHallucination) sound.playHallucination();
          showSubtitle('«توی شیشه پشت سرت ایستاده بود... برمی‌گردی، هیچ‌کس نیست.»', 4.8);
        } else if (rt.timer > 0) {
          rt.timer -= dt;
          if (rt.mesh) {
            rt.mesh.alpha = Math.max(0, Math.min(0.55, rt.timer * 0.42));
            if (rt.timer <= 0) rt.mesh.visible = false;
          }
        }
      }

      // Periodic lost-trail contextual whisper
      if (lostTrailTimer > 42 && mode === 'playing') {
        lostTrailTimer = 0;
        if (window.GameFeatures && window.GameFeatures.pickPlayerLine) {
          showSubtitle(`آراد: ${window.GameFeatures.pickPlayerLine('lost_trail')}`, 3.5);
        }
      }

      // Sanity / Mental composure update + WebGL shader grading + auditory hallucinations
      if (sanityDrain > 0) player.sanity = Math.max(0, player.sanity - sanityDrain * dt);
      else player.sanity = Math.min(100, player.sanity + 0.55 * dt);
      saveData.sanity = player.sanity;
      updateSanityUI();
      if (engine && engine.setSanity) engine.setSanity(player.sanity / 100);
      if (player.sanity < 40 && !lowSanitySpoke) {
        lowSanitySpoke = true;
        if (window.GameFeatures && window.GameFeatures.pickPlayerLine) {
          showSubtitle(`آراد: ${window.GameFeatures.pickPlayerLine('low_sanity')}`, 3.8);
        }
      }
      if (player.sanity < 45) {
        hallucinationTimer -= dt;
        if (hallucinationTimer <= 0) {
          hallucinationTimer = 14 + Math.random() * 14;
          if (sound.playHallucination) sound.playHallucination();
          showSubtitle('«صدایی از پشت سر زمزمه می‌کند: ساعت هنوز ۰۳:۱۷ است…»', 3.4);
        }
      }

      // Contextual Door Peeking button visibility
      const peekBtn = $('btn-peek');
      if (peekBtn) peekBtn.classList.toggle('hidden', !isPeeking && !findNearbyClosedDoor());

      // Smooth dynamic FOV punch respecting user baseline FOV setting, peek & comfort mode
      const baseFov = saveData.settings.fov || 66;
      const fovOffset = (isPeeking ? -12 : 0) + (saveData.settings.comfortMode ? 0 : (isSprint && player.moving ? 5 : player.crouch ? -2 : 0) + chaseBoost);
      const targetFov = baseFov + fovOffset;
      player.curFov += (targetFov - player.curFov) * Math.min(1, dt * 6.5);
      if (engine && engine.setFov) engine.setFov(player.curFov);

      // Interaction ray/proximity prompt
      activePrompt = findBestPrompt();
      if (activePrompt) {
        $('prompt-label').textContent = activePrompt.label.toUpperCase();
        $('prompt-btn').classList.remove('hidden');
      } else {
        $('prompt-btn').classList.add('hidden');
      }
    }

    // Smooth camera crouch transition, peek lean, ghost train rumble & natural breathing/head-bob
    const targetEye = player.crouch ? 1.04 : 1.62;
    player.eyeH += (targetEye - player.eyeH) * Math.min(1, dt * 9.5);
    const bobAmp = saveData.settings.comfortMode ? 0.012 : 0.042;
    const eyeH = player.eyeH + (player.moving ? Math.sin(player.bobPhase) * bobAmp : Math.sin(elapsed * 1.4) * 0.01);
    const cp = Math.cos(player.pitch);
    const fx = -Math.sin(player.yaw) * cp;
    const fy = Math.sin(player.pitch);
    const fz = -Math.cos(player.yaw) * cp;

    const shakeX = ghostShake > 0 ? Math.sin(elapsed * 48) * ghostShake : 0;
    const shakeY = ghostShake > 0 ? Math.cos(elapsed * 54) * ghostShake * 0.6 : 0;
    const leanX = isPeeking && peekDoor ? (peekDoor.x - player.x) * 0.16 : 0;
    const leanZ = isPeeking && peekDoor ? (peekDoor.z - player.z) * 0.16 : 0;
    const cam = { x: player.x + shakeX + leanX, y: player.y + eyeH + shakeY, z: player.z + leanZ, fx, fy, fz };
    const lowFlicker = (!saveData.settings.comfortMode && saveData.battery < 18 && Math.sin(elapsed * 29) > 0.7) ? 0.25 : 1.0;
    const beamPow = flashLevel === 3 ? 1.55 : flashLevel === 2 ? 1.15 : 0.75;
    engine.render(elapsed, dt, cam, {
      x: cam.x, y: cam.y - 0.1, z: cam.z,
      dx: fx, dy: fy, dz: fz,
      intensity: (flashOn && !player.hidden) ? beamPow * lowFlicker : 0,
      range: 17.5
    });
  }

  /* Boot with Smooth Progressive Preloader */
  window.addEventListener('DOMContentLoaded', () => {
    setLoading(true, 18, 'در حال بارگذاری اطلاعات ذخیره…');
    saveData = window.SaveSystem.load();
    sound = new window.SoundEngine();

    // Smart first-run quality tier selection (MEDIUM default for ~4 GB RAM devices)
    if (saveData.updatedAt === 0 && window.AndroidBridge && window.AndroidBridge.getPlatformInfo) {
      try {
        const info = JSON.parse(window.AndroidBridge.getPlatformInfo());
        if (info.ramGb && info.ramGb <= 2.5) saveData.settings.quality = 'LOW';
        else if (info.ramGb && info.ramGb <= 5.9) saveData.settings.quality = 'MEDIUM';
        else if (info.ramGb && info.ramGb >= 6) saveData.settings.quality = 'HIGH';
      } catch (_) {}
    }

    setTimeout(() => {
      setLoading(true, 48, 'در حال آماده‌سازی محیط…');
      try {
        engine = new window.WebGLEngine($('game-canvas'), saveData.settings.quality);
      } catch (err) {
        setLoading(true, 100, `خطا در راه‌اندازی: ${err.message}`);
        return;
      }

      setTimeout(() => {
        setLoading(true, 82, 'در حال تنظیم صدا و صحنه…');
        syncSettingsUI();
        bindControls();
        const beamBtn = $('btn-beam');
        if (beamBtn) beamBtn.textContent = flashLevel === 1 ? 'کم' : flashLevel === 2 ? 'متوسط' : 'قوی';
        openMenu();
        lastTime = performance.now();
        if (!frameRequest) frameRequest = requestAnimationFrame(frame);

        setTimeout(() => {
          setLoading(true, 100, 'خوش آمدید');
          setTimeout(() => {
            setLoading(false);
            if (!saveData.warningSeen) {
              $('warn-comfort').checked = !!saveData.settings.comfortMode;
              $('screen-warning').classList.remove('hidden');
            }
          }, 320);
        }, 200);
      }, 140);
    }, 100);
  });
})();
