/* THE LAST STATION - Master First-Person Game Loop, Controls, Inventory & Story State */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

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

  const BACKPACK_CAPACITY = 12;

  /* Detailed original inline SVG icons for every item (no emoji fallback!) */
  function getItemSvg(id) {
    const svg = (inner) => `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
    switch (id) {
      case 'flashlight':
        return svg('<rect x="10" y="25" width="32" height="14" rx="4" fill="#3a4552" stroke="#8aa0b8" stroke-width="2"/><path d="M42 23 L52 18 L52 46 L42 41 Z" fill="#232c36" stroke="#c89a56" stroke-width="2"/><polygon points="52,20 62,15 62,49 52,44" fill="rgba(255,220,130,0.45)"/><circle cx="24" cy="32" r="3" fill="#ee9432"/><rect x="14" y="27" width="4" height="10" fill="#202830"/>');
      case 'battery':
        return svg('<rect x="20" y="14" width="24" height="40" rx="4" fill="#1b3a2e" stroke="#45e08a" stroke-width="2"/><rect x="26" y="8" width="12" height="6" rx="2" fill="#d8b25c"/><rect x="20" y="24" width="24" height="16" fill="#276e4a"/><path d="M34 22 L27 33 H33 L30 42 L39 30 H33 Z" fill="#ffe17d"/>');
      case 'medkit':
        return svg('<rect x="10" y="18" width="44" height="34" rx="5" fill="#b82424" stroke="#f0d8d8" stroke-width="2"/><path d="M24 18 V12 H40 V18" stroke="#d0d8e2" stroke-width="3" fill="none"/><rect x="29" y="26" width="6" height="18" rx="1" fill="#fff"/><rect x="23" y="32" width="18" height="6" rx="1" fill="#fff"/>');
      case 'train_key':
      case 'apt_key':
        return svg('<circle cx="22" cy="32" r="11" fill="#c99636" stroke="#ffe19a" stroke-width="2.2"/><circle cx="22" cy="32" r="4.5" fill="#18120a"/><rect x="33" y="29" width="23" height="6" rx="1.5" fill="#c99636" stroke="#ffe19a" stroke-width="1.6"/><rect x="44" y="35" width="4" height="8" fill="#d8aa4a"/><rect x="51" y="35" width="4" height="6" fill="#d8aa4a"/>');
      case 'shop_key':
        return svg('<circle cx="22" cy="32" r="11" fill="#8ea4be" stroke="#dce8f8" stroke-width="2.2"/><circle cx="22" cy="32" r="4.5" fill="#121822"/><rect x="33" y="29" width="22" height="6" rx="1.5" fill="#9fb4cc" stroke="#dce8f8" stroke-width="1.5"/><rect x="42" y="35" width="4" height="7" fill="#9fb4cc"/><rect x="49" y="35" width="4" height="9" fill="#9fb4cc"/>');
      case 'alpha_card':
        return svg('<rect x="8" y="18" width="48" height="28" rx="4" fill="#173a5e" stroke="#4da6ff" stroke-width="2"/><rect x="8" y="24" width="48" height="6" fill="#0d2238"/><rect x="14" y="34" width="11" height="8" rx="1.5" fill="#e5bd5a"/><line x1="30" y1="36" x2="50" y2="36" stroke="#9ad0ff" stroke-width="2"/><line x1="30" y1="41" x2="43" y2="41" stroke="#5b9bd5" stroke-width="2"/>');
      case 'master_card':
        return svg('<rect x="8" y="18" width="48" height="28" rx="4" fill="#5e4110" stroke="#ffd273" stroke-width="2.2"/><rect x="8" y="24" width="48" height="6" fill="#3a2608"/><rect x="14" y="34" width="11" height="8" rx="1.5" fill="#ffe694"/><circle cx="46" cy="38" r="5" fill="#ff3e3e" opacity="0.88"/>');
      case 'fuse_core':
        return svg('<rect x="10" y="23" width="10" height="18" rx="2" fill="#c9973b" stroke="#ffdf8a" stroke-width="1.6"/><rect x="44" y="23" width="10" height="18" rx="2" fill="#c9973b" stroke="#ffdf8a" stroke-width="1.6"/><rect x="20" y="25" width="24" height="14" fill="rgba(160,220,255,0.28)" stroke="#9ed8ff" stroke-width="1.8"/><path d="M20 32 L26 29 L32 35 L38 29 L44 32" stroke="#ffb84d" stroke-width="2.4" fill="none"/>');
      case 'relay_coil':
        return svg('<rect x="14" y="18" width="36" height="28" rx="4" fill="#2b3038" stroke="#8a96a6" stroke-width="1.8"/><path d="M18 24 H46 M18 30 H46 M18 36 H46 M18 42 H46" stroke="#d97736" stroke-width="3.2" stroke-linecap="round"/><line x1="22" y1="46" x2="22" y2="54" stroke="#d8b25c" stroke-width="3"/><line x1="42" y1="46" x2="42" y2="54" stroke="#d8b25c" stroke-width="3"/>');
      case 'power_cell':
        return svg('<rect x="18" y="10" width="28" height="44" rx="5" fill="#123044" stroke="#53d6ff" stroke-width="2.4"/><rect x="23" y="17" width="18" height="30" rx="2" fill="rgba(64,218,255,0.68)"/><rect x="14" y="15" width="36" height="5" rx="1" fill="#c9973b"/><rect x="14" y="44" width="36" height="5" rx="1" fill="#c9973b"/><line x1="23" y1="32" x2="41" y2="32" stroke="#fff" stroke-width="2.2"/>');
      case 'signal_note':
      case 'lab_dossier':
        return svg('<rect x="14" y="8" width="36" height="48" rx="3" fill="#e5d9bf" stroke="#9e8762" stroke-width="2"/><line x1="20" y1="18" x2="44" y2="18" stroke="#5a4b38" stroke-width="2.4"/><line x1="20" y1="26" x2="44" y2="26" stroke="#6c5c46" stroke-width="1.8"/><line x1="20" y1="33" x2="39" y2="33" stroke="#6c5c46" stroke-width="1.8"/><rect x="20" y="40" width="24" height="8" rx="1" fill="#a82626" opacity="0.82"/>');
      default:
        return svg('<rect x="16" y="16" width="32" height="32" rx="6" fill="#2e3948" stroke="#9eb2c9" stroke-width="2"/>');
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
    surface: 'concrete',
    flashOn: true
  };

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

  function updateBatteryUI() {
    const b = Math.round(saveData.battery);
    $('bat-pct').textContent = `${b}%`;
    const fill = $('bat-fill');
    fill.style.width = `${b}%`;
    fill.style.background = b > 45 ? '#2fe07d' : b > 20 ? '#e88b28' : '#ff3030';
  }

  function syncSettingsUI() {
    const s = saveData.settings;
    $('set-quality').value = s.quality;
    $('set-sens').value = s.sensitivity;
    $('val-sens').textContent = s.sensitivity.toFixed(1);
    $('set-master').value = Math.round(s.masterVol * 100);
    $('val-master').textContent = `${Math.round(s.masterVol * 100)}%`;
    $('set-amb').value = Math.round(s.ambVol * 100);
    $('val-amb').textContent = `${Math.round(s.ambVol * 100)}%`;
    $('set-sfx').value = Math.round(s.sfxVol * 100);
    $('val-sfx').textContent = `${Math.round(s.sfxVol * 100)}%`;
    $('set-mute').checked = s.muted;
    $('set-subs').checked = s.subtitles;
    $('set-fps').checked = s.showFps;
    $('hud-fps').classList.toggle('hidden', !s.showFps);
    sound.setVolumes({ enabled: !s.muted, master: s.masterVol, ambience: s.ambVol, sfx: s.sfxVol });
    if (engine) engine.setQuality(s.quality);
  }

  // Lightweight drifting dust motes & warm embers for the photorealistic menu backdrop
  const menuDust = [];
  let menuCanvasCtx = null;

  function resizeMenuCanvas() {
    const cv = $('menu-particles');
    if (!cv) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    cv.width = Math.max(1, Math.floor(window.innerWidth * dpr));
    cv.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    menuCanvasCtx = cv.getContext('2d');
    if (menuDust.length === 0) {
      for (let i = 0; i < 36; i++) {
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
    mode = 'menu';
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    $('screen-menu').classList.remove('hidden');
    $('fx-hidden').classList.remove('active');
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
    hiddenInLocker = null;
    $('fx-hidden').classList.remove('active');
    if (engine && engine.setFov) engine.setFov(66);

    // Keep player out of colliders on spawn
    window.Math3D.resolveCircleAABB(player, 0.36, 1.7, level.colliders);

    enemy = new window.MysteriousEntity(engine, level.enemyConfig);
    sound.setMood(meta.mood);

    $('hud-chapter').textContent = `فصل ${num} // ${meta.title}`;
    $('hud-objective').textContent = level.objective;
    updateBatteryUI();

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
    if (sound.playCutsceneSting) sound.playCutsceneSting();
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
    sound.unlock();
    if (!saveData.endingsUnlocked.includes(endingId)) {
      saveData.endingsUnlocked.push(endingId);
      window.SaveSystem.save(saveData);
    }
    endCamTime = 0;
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    $('fx-danger').style.opacity = 0;
    $('fx-hidden').classList.remove('active');

    if (endingId === 'A') {
      mode = 'endingA';
      window.Levels.buildEndingAScene(engine);
      sound.playEndingA();
      $('end-kicker').textContent = 'پایان اول // ESCAPE THE STATION';
      $('end-title').textContent = 'فرار از ایستگاه';
      $('end-text').textContent = 'نور صبحگاهی تونل صفر را روشن می‌کند و آراد سوار قطارِ منتظر در خروجی می‌شود. پشت سرش، مجتمع زیرزمینی دوباره مهر و موم می‌شود... تا راز خود را در اعماق زمین پنهان نگه دارد.';
    } else {
      mode = 'endingB';
      window.Levels.buildEndingBScene(engine);
      sound.playEndingB();
      $('end-kicker').textContent = 'پایان دوم // DISCOVER THE TRUTH';
      $('end-title').textContent = 'کشف حقیقت';
      $('end-text').textContent = 'منولیت سرخ می‌شکافد و حقیقت نهایی پروژه آستانه آشکار می‌شود: آخرین ایستگاه هرگز متروکه نبوده است. اینجا ساخته شده بود تا موجودی که زیر ریل‌ها خفته است را مهار کند... و اکنون کلیدش در دستان آراد است.';
    }
    $('screen-ending').classList.remove('hidden');
  }

  function updateObjectiveAfterEvent() {
    if (!level) return;
    if (currentChapter === 1) {
      $('hud-objective').textContent = saveData.inventory.includes('train_key')
        ? 'به کابین جلو بروید و درِ خروج به خیابان را باز کنید.'
        : 'با کاوه صحبت کنید و کلید اضطراری قطار را پیدا کنید.';
    } else if (currentChapter === 2) {
      $('hud-objective').textContent = saveData.inventory.includes('alpha_card')
        ? 'به انتهای شمالی خیابان بروید و وارد سکوی متروی ایستگاه صفر شوید.'
        : saveData.inventory.includes('shop_key')
          ? 'انبار پشتی سوپرمارکت سپهر را باز کنید و کارت آلفا را بردارید.'
          : 'با رضا مکانیک صحبت کنید و کلید انبار را از پشت پیشخوان سوپرمارکت بردارید.';
    } else if (currentChapter === 3) {
      $('hud-objective').textContent = saveData.completedPuzzles.includes('ch3_breaker')
        ? 'با کارت آلفا وارد ساختمان اداری و بایگانی در انتهای سکو شوید.'
        : 'با آقای کریمی صحبت کنید، برق اضطراری را وصل کنید و از سوژه ۰۹ مخفی شوید.';
    } else if (currentChapter === 4) {
      $('hud-objective').textContent = saveData.completedPuzzles.includes('ch4_keypad')
        ? 'از درِ امنیتی وارد اعماق تونل ۱۳ و آزمایشگاه شوید.'
        : saveData.inventory.includes('apt_key')
          ? 'درِ بایگانی را باز کنید، گزارش فنی را بخوانید و رمز ۴۱۳ را وارد کنید.'
          : 'با دکتر فرهادی صحبت کنید و کلید بایگانی را از روی میز پذیرش بردارید.';
    } else if (currentChapter === 5) {
      $('hud-objective').textContent = saveData.completedPuzzles.includes('ch5_signal')
        ? (saveData.inventory.includes('master_card') ? 'وارد اتاق کنترل و هسته نهایی شوید.' : 'کارت مستر مدیر را از روی میز آزمایشگاه بردارید.')
        : 'کنسول سیگنال زیستی را همگام کنید و از سوژه ۰۹ بگریزید.';
    } else if (currentChapter === 6) {
      $('hud-objective').textContent = saveData.completedPuzzles.includes('ch6_matrix')
        ? 'سرنوشت را انتخاب کنید: خروجی سپیده‌دم (A) یا هسته منولیت (B).'
        : 'ماتریس کنترل مرکزی را فعال کنید.';
    }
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
    const slotCount = invTab === 'story' ? Math.max(8, Math.ceil(activeList.length / 4) * 4) : BACKPACK_CAPACITY;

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
      slot.className = 'inv-slot'
        + (item.category === 'story' ? ' story-slot' : '')
        + (selectedInvId === id ? ' selected' : '')
        + (combineFirst === id ? ' combine-pick' : '');
      slot.innerHTML = `${getItemSvg(id)}<span>${item.name}</span>`;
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
    $('inv-combine-btn').textContent = combineMode ? 'لغو ترکیب' : 'ترکیب';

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
        $('fx-hidden').classList.add('active');
        sound.playDoor(false);
        showToast('درون کمد مخفی شدید. برای خروج دوباره «استفاده» را بزنید.');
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
      if (itemDef.category !== 'story' && !saveData.inventory.includes(p.itemId) && getBackpackItems().length >= BACKPACK_CAPACITY) {
        sound.playLocked();
        showToast('کوله‌پشتی پر است! برخی تجهیزات را به صندوق انبار منتقل کنید.');
        return;
      }
      saveData.collectedPickups.push(p.id);
      if (!saveData.inventory.includes(p.itemId)) saveData.inventory.push(p.itemId);
      if (p.itemId === 'battery') {
        showToast(`${itemDef.name} برداشته شد. برای شارژ به «کیف» بروید.`);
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
      openDialogue(p);
      return;
    }

    if (p.type === 'coinbox') {
      if (sound.playCoinDrop) sound.playCoinDrop();
      if (window.AndroidBridge && window.AndroidBridge.vibrate) window.AndroidBridge.vibrate(35);
      showToast('سکه داخل صندوق صدقه افتاد... صدقه دفع بلاست.', 3.4);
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
        window.Puzzles.openKeypadPuzzle(puzEl, '413', onDone, onCancel, sound);
      } else if (p.puzzleType === 'signal') {
        window.Puzzles.openSignalPuzzle(puzEl, onDone, onCancel, sound);
      }
      return;
    }

    if (p.type === 'door') {
      const missingItem = p.requiresItem && !saveData.inventory.includes(p.requiresItem);
      const missingPuz = p.requiresPuzzle && !saveData.completedPuzzles.includes(p.requiresPuzzle);
      if (missingItem || missingPuz) {
        sound.playLocked();
        showToast(p.lockedMsg || 'این در قفل است.');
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
    document.querySelectorAll('[data-close]').forEach(btn => {
      btn.onclick = () => {
        sound.playClick();
        $(btn.getAttribute('data-close')).classList.add('hidden');
      };
    });

    // Settings Controls
    $('set-quality').onchange = (e) => { saveData.settings.quality = e.target.value; syncSettingsUI(); window.SaveSystem.save(saveData); };
    $('set-sens').oninput = (e) => { saveData.settings.sensitivity = +e.target.value; syncSettingsUI(); window.SaveSystem.save(saveData); };
    $('set-master').oninput = (e) => { saveData.settings.masterVol = +e.target.value / 100; syncSettingsUI(); window.SaveSystem.save(saveData); };
    $('set-amb').oninput = (e) => { saveData.settings.ambVol = +e.target.value / 100; syncSettingsUI(); window.SaveSystem.save(saveData); };
    $('set-sfx').oninput = (e) => { saveData.settings.sfxVol = +e.target.value / 100; syncSettingsUI(); window.SaveSystem.save(saveData); };
    $('set-mute').onchange = (e) => { saveData.settings.muted = e.target.checked; syncSettingsUI(); window.SaveSystem.save(saveData); };
    $('set-subs').onchange = (e) => { saveData.settings.subtitles = e.target.checked; syncSettingsUI(); window.SaveSystem.save(saveData); };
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
        const idx = saveData.inventory.indexOf('battery');
        if (idx >= 0) saveData.inventory.splice(idx, 1);
        saveData.battery = Math.min(100, saveData.battery + 55);
        flashOn = true; player.flashOn = true;
        updateBatteryUI();
        selectedInvId = 'flashlight';
        sound.playPickup();
        $('inv-msg').textContent = 'باتری نصب شد (+۵۵٪ شارژ)!';
        window.SaveSystem.save(saveData);
        renderInventory();
      } else if (selectedInvId === 'medkit') {
        const idx = saveData.inventory.indexOf('medkit');
        if (idx >= 0) saveData.inventory.splice(idx, 1);
        $('fx-danger').style.opacity = 0;
        selectedInvId = 'flashlight';
        sound.playPickup();
        $('inv-msg').textContent = 'کمک‌های اولیه استفاده شد. ضربان قلب آرام شد.';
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
      if (invTab === 'storage') {
        if (getBackpackItems().length >= BACKPACK_CAPACITY) {
          sound.playLocked();
          $('inv-msg').textContent = 'کوله‌پشتی پر است!';
          return;
        }
        saveData.storage = saveData.storage.filter(x => x !== selectedInvId);
        if (!saveData.inventory.includes(selectedInvId)) saveData.inventory.push(selectedInvId);
        sound.playPickup();
        $('inv-msg').textContent = 'آیتم به کوله‌پشتی منتقل شد.';
      } else if (selectedInvId !== 'flashlight' && !isStoryItem(selectedInvId)) {
        saveData.inventory = saveData.inventory.filter(x => x !== selectedInvId);
        if (!saveData.storage.includes(selectedInvId)) saveData.storage.push(selectedInvId);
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
        player.yaw -= dx * sens;
        player.pitch = window.Math3D.clamp(player.pitch - dy * sens, -1.05, 1.05);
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
        if (e.code === 'Tab' || e.code === 'KeyI') { e.preventDefault(); openInventory(); }
        if (e.code === 'Escape') $('btn-pause').click();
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
        if (sound && sound.suspend) sound.suspend();
      } else {
        lastTime = performance.now();
        if (sound && sound.resume) sound.resume();
      }
    });

    // Android native back-button handler
    window.onAndroidBack = () => {
      if (!$('fx-cutscene').classList.contains('hidden')) { endCutscene(); return true; }
      if (!$('screen-examine').classList.contains('hidden')) { $('screen-examine').classList.add('hidden'); return true; }
      if (!$('screen-dialogue').classList.contains('hidden')) { closeDialogue(); return true; }
      if (!$('screen-puzzle').classList.contains('hidden')) {
        if (window.Puzzles && window.Puzzles.cancelActive) window.Puzzles.cancelActive();
        $('screen-puzzle').classList.add('hidden');
        mode = 'playing';
        return true;
      }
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
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
    lastTime = now;
    elapsed += dt;

    if (mode !== 'playing' && window.MonsterGLB) window.MonsterGLB.hide();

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
      engine.render(elapsed, dt, { x: cx, y: cy, z: cz, fx: dx / dl, fy: dy / dl, fz: dz / dl },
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
    if (mode === 'playing') {
      let mx = joy.dx, mz = joy.dy;
      if (keys.KeyW || keys.ArrowUp) mz -= 1;
      if (keys.KeyS || keys.ArrowDown) mz += 1;
      if (keys.KeyA || keys.ArrowLeft) mx -= 1;
      if (keys.KeyD || keys.ArrowRight) mx += 1;
      const mlen = Math.hypot(mx, mz);
      if (mlen > 1) { mx /= mlen; mz /= mlen; }

      const isSprint = (player.sprinting || keys.ShiftLeft) && !player.crouch;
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
        window.Math3D.moveCircleAABB(
          player,
          player.vx * dt,
          player.vz * dt,
          0.36,
          player.crouch ? 1.15 : 1.72,
          level.colliders
        );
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
        updateBatteryUI();
      }

      // Enemy AI Update + Ambient Environmental Audio Events
      let chaseBoost = 0;
      if (enemy && enemy.active) {
        const ai = enemy.update(dt, player, level.colliders, sound);
        sound.updateProximity(dt, ai.distance, ai.state === 'CHASE');
        const dangerAlpha = ai.distance < 12 ? Math.min(0.85, (1 - ai.distance / 12) * (ai.state === 'CHASE' ? 1.0 : 0.55)) : 0;
        $('fx-danger').style.opacity = dangerAlpha.toFixed(2);
        if (ai.state === 'CHASE' && ai.distance < 11) chaseBoost = 3.2;
        if (ai.caught) {
          mode = 'fail';
          $('hud').classList.add('hidden');
          $('screen-fail').classList.remove('hidden');
          sound.playEntityAlert();
          if (window.AndroidBridge && window.AndroidBridge.vibrate) window.AndroidBridge.vibrate(280);
        }
      } else {
        sound.updateProximity(dt, 999, false);
        $('fx-danger').style.opacity = 0;
      }

      // Smooth dynamic FOV punch for sprint / horror chase
      const targetFov = (isSprint && player.moving ? 71 : player.crouch ? 64 : 66) + chaseBoost;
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

    // Smooth camera crouch transition & natural breathing/head-bob
    const targetEye = player.crouch ? 1.04 : 1.62;
    player.eyeH += (targetEye - player.eyeH) * Math.min(1, dt * 9.5);
    const eyeH = player.eyeH + (player.moving ? Math.sin(player.bobPhase) * 0.042 : Math.sin(elapsed * 1.4) * 0.01);
    const cp = Math.cos(player.pitch);
    const fx = -Math.sin(player.yaw) * cp;
    const fy = Math.sin(player.pitch);
    const fz = -Math.cos(player.yaw) * cp;

    const cam = { x: player.x, y: player.y + eyeH, z: player.z, fx, fy, fz };
    const lowFlicker = (saveData.battery < 18 && Math.sin(elapsed * 29) > 0.7) ? 0.25 : 1.0;
    const beamPow = flashLevel === 3 ? 1.55 : flashLevel === 2 ? 1.15 : 0.75;
    if (window.MonsterGLB) window.MonsterGLB.prepare(enemy);
    engine.render(elapsed, dt, cam, {
      x: cam.x, y: cam.y - 0.1, z: cam.z,
      dx: fx, dy: fy, dz: fz,
      intensity: (flashOn && !player.hidden) ? beamPow * lowFlicker : 0,
      range: 17.5
    });
    if (window.MonsterGLB) window.MonsterGLB.render(cam, enemy, dt, elapsed, player, level.colliders, engine);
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
        if (window.MonsterGLB) window.MonsterGLB.init();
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
        requestAnimationFrame(frame);

        setTimeout(() => {
          setLoading(true, 100, 'خوش آمدید');
          setTimeout(() => setLoading(false), 320);
        }, 200);
      }, 140);
    }, 100);
  });
})();
