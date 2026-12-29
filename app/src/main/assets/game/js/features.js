/* THE LAST STATION - Diegetic Maps, Achievements, Polaroid Anomalies, Hidden Audio Tapes & Ending Rank */
(function (global) {
  'use strict';

  const ACHIEVEMENTS = [
    {
      id: 'first_discovery',
      title: 'شکارچی ناهنجاری',
      en: 'Anomaly Spotter',
      desc: 'نخستین سرنخ پنهان را با فلاش دوربین فوری ثبت کنید.'
    },
    {
      id: 'silent_ghost',
      title: 'شبح خاموش',
      en: 'Silent Ghost',
      desc: 'بدون آنکه سوژه ۰۹ حتی یک بار شما را بگیرد، یکی از پایان‌ها را ببینید.'
    },
    {
      id: 'truth_hunter',
      title: 'کاشف راز آستانه',
      en: 'Truth Hunter',
      desc: 'دست‌کم ۳ نوار صوتی پنهان ایستگاه صفر را پیدا و گوش کنید.'
    },
    {
      id: 'distraction_master',
      title: 'استاد فریب صوتی',
      en: 'Acoustic Decoy',
      desc: 'با پرتاب قوطی یا موج رادیویی حواس سوژه ۰۹ را منحرف کنید.'
    },
    {
      id: 'survivor_ally',
      title: 'گوش شنوای شهر',
      en: 'Voice in the Dark',
      desc: 'با دست‌کم ۳ بازمانده در طول مسیر گفت‌وگو کنید.'
    },
    {
      id: 'dual_endings',
      title: 'دو سرنوشت',
      en: 'Dual Fates',
      desc: 'هر دو پایان «فرار از ایستگاه» و «کشف حقیقت» را باز کنید.'
    }
  ];

  const TAPES = [
    {
      id: 'tape_ch1',
      ch: 1,
      title: 'نوار ۰۱ — پیام آخر راهبر',
      duration: '۰۰:۴۲',
      speaker: 'راهبر قطار ۷۰۹',
      transcript: '«مرکز، ترمز اضطراری خودبه‌خود قفل شد. تابلوهای ایستگاه صفر همه روی ساعت ۰۳:۱۷ ایستاده‌اند... اگر کسی این نوار را می‌شنود، به صدای بلندگو اعتماد نکنید.»'
    },
    {
      id: 'tape_ch2',
      ch: 2,
      title: 'نوار ۰۲ — شیفت شب سوپرمارکت سپهر',
      duration: '۰۰:۵۱',
      speaker: 'پرویز، فروشنده شیفت شب',
      transcript: '«ساعت سه و ربع برق محله رفت. صدای کشیده‌شدن یک بشکه فلزی از سمت پله‌های مترو می‌آمد. کلید انبار پشتی را زیر صندوق گذاشتم و رفتم...»'
    },
    {
      id: 'tape_ch3',
      ch: 3,
      title: 'نوار ۰۳ — گزارش نگهبانی سکو',
      duration: '۰۱:۰۴',
      speaker: 'آقای کریمی',
      transcript: '«قطار شبح هر شب بدون راننده از خط غربی رد می‌شود. چراغ‌هایش قرمز است و وقتی می‌آید، رادیو جیبی دیوانه می‌شود. اگر پنهان شدید، رادیو را خاموش کنید!»'
    },
    {
      id: 'tape_ch4',
      ch: 4,
      title: 'نوار ۰۴ — اعتراف دکتر فرهادی',
      duration: '۰۱:۱۶',
      speaker: 'دکتر مینا فرهادی',
      transcript: '«سوژه ۰۹ یک هیولای اتفاقی نیست. ما آن را داخل مخزن فشار قوی ساختیم تا رزونانس منولیت را مهار کند. رمز ورود به تونل ۱۳ هنوز ۴۱۳ است.»'
    },
    {
      id: 'tape_ch5',
      ch: 5,
      title: 'نوار ۰۵ — ثبت آزمایشگاه کرایو',
      duration: '۰۱:۰۹',
      speaker: 'واحد کنترل آستانه',
      transcript: '«نور فلاش فوری برای یک ثانیه حسگرهای نوری سوژه ۰۹ را کور می‌کند. برای نجات جان خودتان از دوربین فقط در لحظه‌های اضطراری استفاده کنید.»'
    }
  ];

  /* Exact hidden Polaroid anomalies placed inside Chapters 2–6 (x, y, z match levels.js rooms) */
  const ANOMALIES = {
    2: [
      {
        id: 'anom_ch2_alley',
        ch: 2,
        title: 'ردپای سوخته روی آسفالت',
        note: 'با نور فلاش دوربین، جای پنجه‌های فلزی عجیبی به سمت درِ مترو ظاهر شد.',
        x: -1.8, y: 1.45, z: -26.5, r: 6.2
      }
    ],
    3: [
      {
        id: 'anom_ch3_wall',
        ch: 3,
        title: 'دست‌خط مخفی روی کاشی مترو',
        note: 'عبارت «ساعت ۰۳:۱۷ — نگذارید رادیو روشن بماند» زیر لایه رطوبت نمایان شد.',
        x: 7.05, y: 2.0, z: 3.5, r: 6.2
      }
    ],
    4: [
      {
        id: 'anom_ch4_glass',
        ch: 4,
        title: 'نقشه پنهان پروژه آستانه',
        note: 'در بازتاب شیشه، طرح مدار تغذیه منولیت و امضای دکتر فرهادی دیده می‌شود.',
        x: 3.1, y: 1.9, z: -4.0, r: 6.0
      }
    ],
    5: [
      {
        id: 'anom_ch5_cryo',
        ch: 5,
        title: 'شماره حک‌شده داخل کرایو',
        note: 'درون شیشه شکسته، کد آزمایشگاه «SUB-09 // SEAL BROKEN» آشکار شد.',
        x: 3.6, y: 2.0, z: -2.5, r: 6.5
      }
    ],
    6: [
      {
        id: 'anom_ch6_monolith',
        ch: 6,
        title: 'چهره ثبت‌شده در منولیت',
        note: 'فلاش دوربین امواج الکترومغناطیسی منولیت را ثبت کرد — موجود هنوز بیدار است.',
        x: 0.0, y: 2.3, z: -12.0, r: 7.5
      }
    ]
  };

  /* Coordinate-accurate chapter floorplans for the diegetic paper map */
  const CHAPTER_MAPS = {
    1: {
      title: 'واگن قطار خط متروکه',
      bounds: { minX: -5, maxX: 5, minZ: -15, maxZ: 15 },
      rooms: [
        { x: -1.9, z: -14.0, w: 3.8, h: 28.0, label: 'کابین قطار ۷۰۹' }
      ],
      markers: [
        { x: 0, z: -13.7, label: 'خروجی', color: '#4da6ff' }
      ]
    },
    2: {
      title: 'خیابان ایستگاه صفر و سوپرمارکت سپهر',
      bounds: { minX: -21, maxX: 16, minZ: -32, maxZ: 31 },
      rooms: [
        { x: -7.2, z: -31.0, w: 14.4, h: 61.5, label: 'خیابان بارانی' },
        { x: -19.5, z: -8.2, w: 12.0, h: 16.4, label: 'سوپرمارکت سپهر' },
        { x: -19.5, z: -8.2, w: 4.1, h: 16.4, label: 'انبار' }
      ],
      markers: [
        { x: 0, z: -30.6, label: 'ورودی مترو', color: '#4da6ff' },
        { x: 8.2, z: 2.2, label: 'صدقه', color: '#ffd273' }
      ]
    },
    3: {
      title: 'سکوی ایستگاه صفر',
      bounds: { minX: -11, maxX: 9, minZ: -20, maxZ: 20 },
      rooms: [
        { x: -9.8, z: -19.5, w: 5.8, h: 39.0, label: 'خط قطار شبح' },
        { x: -4.0, z: -19.5, w: 11.6, h: 39.0, label: 'سکوی مسافر' },
        { x: 3.6, z: 2.0, w: 4.0, h: 10.0, label: 'اتاق برق' }
      ],
      markers: [
        { x: 1.8, z: -18.7, label: 'ساختمان', color: '#4da6ff' },
        { x: 2.35, z: 5.8, label: 'صدقه', color: '#ffd273' }
      ]
    },
    4: {
      title: 'ساختمان اداری و بایگانی',
      bounds: { minX: -12, maxX: 12, minZ: -15, maxZ: 15 },
      rooms: [
        { x: -10.8, z: -13.8, w: 7.6, h: 27.6, label: 'بایگانی' },
        { x: -3.2, z: -13.8, w: 6.8, h: 27.6, label: 'سالن پذیرش' },
        { x: 3.6, z: -13.8, w: 7.2, h: 27.6, label: 'آزمایشگاه' }
      ],
      markers: [
        { x: 0, z: -13.4, label: 'تونل ۱۳', color: '#4da6ff' }
      ]
    },
    5: {
      title: 'تونل ۱۳ و بخش کرایو',
      bounds: { minX: -11, maxX: 11, minZ: -15, maxZ: 15 },
      rooms: [
        { x: -9.8, z: -13.8, w: 19.6, h: 27.6, label: 'سالن مهار زیستی' }
      ],
      markers: [
        { x: 5.2, z: -2.5, label: 'کپسول ۰۹', color: '#38d9ff' },
        { x: 0, z: -13.3, label: 'هسته نهایی', color: '#ff5252' }
      ]
    },
    6: {
      title: 'اتاق کنترل و تالار منولیت',
      bounds: { minX: -10, maxX: 10, minZ: -24, maxZ: 18 },
      rooms: [
        { x: -8.8, z: 1.5, w: 17.6, h: 16.0, label: 'اتاق کنترل' },
        { x: -8.8, z: -23.5, w: 17.6, h: 25.0, label: 'تالار منولیت' }
      ],
      markers: [
        { x: -7.2, z: -12.0, label: 'پایان A', color: '#ffcf75' },
        { x: 0, z: -13.5, label: 'پایان B', color: '#ff4242' }
      ]
    }
  };

  function getTapeById(id) {
    for (let i = 0; i < TAPES.length; i++) if (TAPES[i].id === id) return TAPES[i];
    return null;
  }

  function formatDuration(sec) {
    const total = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function computeEndingRank(saveData) {
    const stats = (saveData && saveData.stats) || {};
    const caught = stats.timesCaught || 0;
    const tapes = ((saveData && saveData.tapesFound) || []).length;
    const anoms = ((saveData && saveData.anomaliesFound) || []).length;
    const notes = ((saveData && saveData.notesRead) || []).length;
    const decoys = stats.distractionsThrown || 0;
    const hidden = stats.timesHidden || 0;

    let score = 50 + tapes * 10 + anoms * 9 + notes * 4 + Math.min(3, decoys) * 4 + Math.min(3, hidden) * 3;
    score -= caught * 16;
    score = Math.max(0, Math.min(100, Math.round(score)));

    let rank = 'C';
    let title = 'بازمانده محتاط';
    if (score >= 86 && caught === 0) { rank = 'S'; title = 'شبح افسانه‌ای ایستگاه صفر'; }
    else if (score >= 68) { rank = 'A'; title = 'محقق کارآزموده'; }
    else if (score >= 48) { rank = 'B'; title = 'نجات‌یافته'; }

    return {
      rank,
      title,
      score,
      timeText: formatDuration(stats.playTimeSec || 0),
      caught,
      tapes,
      anoms,
      hidden,
      decoys
    };
  }

  function escapeXml(str) {
    return String(str || '').replace(/[<>&'"]/g, (c) => (
      c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '&' ? '&amp;' : c === '\'' ? '&apos;' : '&quot;'
    ));
  }

  /* Renders crisp diegetic paper metro blueprint + live player heading + custom pins */
  function renderMapSvg(svgEl, ch, player, level, saveData) {
    if (!svgEl) return null;
    const cfg = CHAPTER_MAPS[ch] || CHAPTER_MAPS[1];
    const b = cfg.bounds;
    const W = 360, H = 300;
    const pad = 22;
    const spanX = Math.max(1, b.maxX - b.minX);
    const spanZ = Math.max(1, b.maxZ - b.minZ);
    const scale = Math.min((W - pad * 2) / spanX, (H - pad * 2) / spanZ);
    const offX = (W - spanX * scale) * 0.5;
    const offY = (H - spanZ * scale) * 0.5;

    const toSvg = (wx, wz) => [
      offX + (wx - b.minX) * scale,
      offY + (wz - b.minZ) * scale
    ];
    const toWorld = (sx, sy) => ({
      x: b.minX + (sx - offX) / scale,
      y: b.minZ + (sy - offY) / scale
    });

    const parts = [];
    // Paper grid background
    parts.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="#1b1814"/>`);
    for (let gx = 20; gx < W; gx += 24) {
      parts.push(`<line x1="${gx}" y1="0" x2="${gx}" y2="${H}" stroke="rgba(222,196,154,0.06)" stroke-width="1"/>`);
    }
    for (let gy = 20; gy < H; gy += 24) {
      parts.push(`<line x1="0" y1="${gy}" x2="${W}" y2="${gy}" stroke="rgba(222,196,154,0.06)" stroke-width="1"/>`);
    }

    // Room footprints
    cfg.rooms.forEach((r) => {
      const [x1, y1] = toSvg(r.x, r.z);
      const rw = r.w * scale;
      const rh = r.h * scale;
      parts.push(`<rect x="${x1.toFixed(1)}" y="${y1.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" fill="rgba(224,200,160,0.09)" stroke="rgba(235,204,152,0.55)" stroke-width="1.5"/>`);
      if (rw > 34 && rh > 20) {
        parts.push(`<text x="${(x1 + rw * 0.5).toFixed(1)}" y="${(y1 + rh * 0.5).toFixed(1)}" fill="rgba(244,226,196,0.55)" font-size="9" text-anchor="middle" font-family="Vazirmatn, sans-serif">${escapeXml(r.label)}</text>`);
      }
    });

    // Static landmarks
    (cfg.markers || []).forEach((m) => {
      const [mx, my] = toSvg(m.x, m.z);
      parts.push(`<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="4.5" fill="${m.color}" stroke="#0b0c10" stroke-width="1.2"/>`);
      parts.push(`<text x="${mx.toFixed(1)}" y="${(my - 8).toFixed(1)}" fill="${m.color}" font-size="8.5" font-weight="700" text-anchor="middle">${escapeXml(m.label)}</text>`);
    });

    // Dynamic interactables (lockers, storage, NPCs, doors, pickups)
    if (level && Array.isArray(level.interactables)) {
      level.interactables.forEach((it) => {
        const [ix, iy] = toSvg(it.x, it.z);
        if (it.type === 'locker') {
          parts.push(`<rect x="${(ix - 3).toFixed(1)}" y="${(iy - 3).toFixed(1)}" width="6" height="6" fill="#46c98e" opacity="0.85"/>`);
        } else if (it.type === 'storage') {
          parts.push(`<rect x="${(ix - 3.5).toFixed(1)}" y="${(iy - 3.5).toFixed(1)}" width="7" height="7" fill="#d9a252"/>`);
        } else if (it.type === 'npc') {
          parts.push(`<circle cx="${ix.toFixed(1)}" cy="${iy.toFixed(1)}" r="4" fill="#6cc7ff" stroke="#081018" stroke-width="1"/>`);
        } else if (it.type === 'puzzle' && !(saveData.completedPuzzles || []).includes(it.id)) {
          parts.push(`<polygon points="${ix},${iy - 5} ${ix + 4.5},${iy + 3.5} ${ix - 4.5},${iy + 3.5}" fill="#ff9f43"/>`);
        }
      });
    }

    // Discovered anomalies
    const foundAnoms = (saveData && saveData.anomaliesFound) || [];
    (ANOMALIES[ch] || []).forEach((an) => {
      if (!foundAnoms.includes(an.id)) return;
      const [ax, ay] = toSvg(an.x, an.z);
      parts.push(`<circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="5" fill="none" stroke="#ff5bd6" stroke-width="1.8"/>`);
      parts.push(`<circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="2" fill="#ff5bd6"/>`);
    });

    // Persistent player pins
    const pins = (saveData && saveData.mapPins && saveData.mapPins[String(ch)]) || [];
    pins.forEach((p) => {
      const [px, py] = toSvg(p.x, p.y);
      parts.push(`<path d="M${px.toFixed(1)} ${(py - 9).toFixed(1)} L${(px + 4.5).toFixed(1)} ${(py - 2).toFixed(1)} L${px.toFixed(1)} ${py.toFixed(1)} L${(px - 4.5).toFixed(1)} ${(py - 2).toFixed(1)} Z" fill="#ff3b3b" stroke="#fff" stroke-width="1"/>`);
    });

    // Live player arrow & heading cone
    const [plx, ply] = toSvg(player.x, player.z);
    const fx = -Math.sin(player.yaw);
    const fz = -Math.cos(player.yaw);
    const angDeg = Math.atan2(fz, fx) * (180 / Math.PI) + 90;
    parts.push(`<g transform="translate(${plx.toFixed(1)}, ${ply.toFixed(1)}) rotate(${angDeg.toFixed(1)})">`);
    parts.push(`<polygon points="0,-16 -9,0 9,0" fill="rgba(255,208,112,0.22)"/>`);
    parts.push(`<polygon points="0,-7 -5,5 0,2.5 5,5" fill="#ffd166" stroke="#111" stroke-width="1"/>`);
    parts.push(`</g>`);

    svgEl.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svgEl.innerHTML = parts.join('');
    return { title: cfg.title, toWorld, W, H };
  }

  /* Contextual Monster Voice & Dialogue Pools (8 triggers, non-repetitive deck) */
  const MONSTER_DIALOGUES = {
    first_sight: [
      '«بلیتت... هنوز اعتبار داره، مسافر؟»',
      '«ساعت هنوز ۰۳:۱۷ است... تو هم پیاده شدی.»',
      '«چراغت را خاموش نکن... می‌خواهم صورتت را به خاطر بسپارم.»',
      '«دکتر فرهادی گفته بود کسی دیگر به این سکو برنمی‌گردد.»'
    ],
    spot: [
      '«آها... سایه‌ات روی کاشی‌ها افتاد.»',
      '«همان جا بمان... نفس نکش.»',
      '«یک مسافر دیگر... دیر رسیده‌ای.»',
      '«صدای قلبت از پشت ستون‌ها می‌آید.»'
    ],
    approach: [
      '«نزدیک‌تر بیا... این مخزن برای دو نفر هم جا دارد.»',
      '«بوی بارانِ خیابان را با خودت آورده‌ای.»',
      '«چرا می‌لرزی؟ ما سال‌هاست منتظرت بودیم.»',
      '«هر قدمت روی این زمین خیس می‌پیچد...»'
    ],
    chase: [
      '«ندو... تمام درهای ایستگاه صفر قفل است!»',
      '«بیا این‌جا! ساعت از حرکت ایستاده!»',
      '«پشت سرت را نگاه نکن... نزدیک‌تر از چیزی هستم که فکر می‌کنی!»',
      '«این قطار دیگر هیچ مسافری را برنمی‌گرداند!»'
    ],
    player_hide: [
      '«پشت آن درِ فلزی... چقدر صدایت می‌پیچد.»',
      '«فکر کردی بوی ترست از درز کمد بیرون نمی‌آید؟»',
      '«در را آرام بستی... اما من شنیدم.»',
      '«رادیویت را خاموش کن... شاید فراموشت کنم.»'
    ],
    lost: [
      '«کجا رفتی، آراد؟ من هنوز همین‌جا هستم.»',
      '«سکوت خوبیست... اما خیلی طول نمی‌کشد.»',
      '«حتماً دوباره از همین راه برمی‌گردی.»',
      '«فقط یک نفس عمیق... تا پیدایت کنم.»'
    ],
    zone_enter: [
      '«به خانه من خوش آمدی... آخرین ایستگاهِ همه.»',
      '«این راهروها هنوز صدای قطار دیروز را دارند.»',
      '«بعضی‌ها برای خروج می‌آیند... بعضی‌ها برای ماندن.»',
      '«کپسول شکسته بود، نه؟ من خودم درش را باز کردم.»'
    ],
    stage_end: [
      '«فکر می‌کنی با عبور از این در خلاص می‌شوی؟»',
      '«منولیت هم صدایت را شنید... می‌بینمت.»',
      '«برو... طبقه پایین‌تر منتظرت هستم.»',
      '«هر چقدر جلوتر بروی، حقیقت سردتر می‌شود.»'
    ]
  };

  const _monsterDecks = {};
  function pickMonsterLine(category) {
    const pool = MONSTER_DIALOGUES[category];
    if (!pool || pool.length === 0) return '';
    if (!_monsterDecks[category] || _monsterDecks[category].length === 0) {
      const idx = pool.map((_, i) => i);
      for (let i = idx.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = idx[i]; idx[i] = idx[j]; idx[j] = tmp;
      }
      _monsterDecks[category] = idx;
    }
    return pool[_monsterDecks[category].pop()];
  }

  global.GameFeatures = {
    ACHIEVEMENTS,
    TAPES,
    ANOMALIES,
    CHAPTER_MAPS,
    MONSTER_DIALOGUES,
    pickMonsterLine,
    getTapeById,
    formatDuration,
    computeEndingRank,
    renderMapSvg
  };
})(window);
