/* THE LAST STATION - Diegetic Maps, Achievements, Polaroid Anomalies, Audio Tapes & Contextual Dialogue Decks */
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
      title: 'شنونده بایگانی',
      en: 'Archive Listener',
      desc: 'دست‌کم ۳ نوار صوتی قدیمی ایستگاه صفر را پیدا و گوش کنید.'
    },
    {
      id: 'distraction_master',
      title: 'بازی قدیمی',
      en: 'Childhood Game',
      desc: 'با پرتاب قوطی یا موج رادیویی حواس سوژه ۰۹ را منحرف کنید.'
    },
    {
      id: 'survivor_ally',
      title: 'هم‌صحبت شب',
      en: 'Night Confidant',
      desc: 'با عمو رحمان، سپهر و پریا در طول مسیر گفت‌وگو کنید.'
    },
    {
      id: 'dual_endings',
      title: 'سحر و قطار بعدی',
      en: 'Dual Fates',
      desc: 'هر دو پایان «سحر» و «قطار بعدی» را باز کنید.'
    }
  ];

  /* Hidden & Story Audio Tapes (Ch4 features 4 chronological tapes revealing Niki & Dr. Sadr) */
  const TAPES = [
    {
      id: 'tape_ch1',
      ch: 1,
      dateOrder: 0,
      title: 'نوار ۰۱ — گزارش کشیک کیوسک',
      duration: '۰۰:۴۲',
      speaker: 'عمو رحمان',
      transcript: '«دخترکی با کوله زرد ساعت دوازده‌ونیم از کنار کیوسک رد شد. بلیت نداشت، گفت دنبال برادرش آراد می‌گرده. صداش زدم ولی رفت سمت قطار آخر...»'
    },
    {
      id: 'tape_ch2',
      ch: 2,
      dateOrder: 0,
      title: 'نوار ۰۲ — یادداشت صوتی سپهر',
      duration: '۰۰:۴۹',
      speaker: 'سپهر',
      transcript: '«بیست ساله پشت این شیشه نشستم. پسرم فقط رفته بود نون بگیره... امشب یکی بیرون شیشه ایستاد. زل زده بود به قفسه لواشک‌ها و داخل نیومد.»'
    },
    {
      id: 'tape_ch3',
      ch: 3,
      dateOrder: 0,
      title: 'نوار ۰۳ — مکالمه فنی پریا',
      duration: '۰۰:۵۷',
      speaker: 'پریا',
      transcript: '«دکتر صدر می‌گه فقط یه بازگشت دیگه‌ست. ولی دستگاه هر بار یه تیکه از آدم رو نگه می‌داره... اون کوله زرد نباید اون پایین می‌افتاد.»'
    },
    {
      id: 'tape_ch4_1',
      ch: 4,
      dateOrder: 1,
      dateLabel: '۱۴۰۱/۰۹/۱۲',
      title: 'بایگانی ۱ — یادداشت دکتر صدر (۱۲ آذر)',
      duration: '۰۰:۵۵',
      speaker: 'دکتر مهتاب صدر',
      transcript: '«آزمایش اولیه ایستگاه صفر موفق بود. اگر زمان روی ساعت ۰۰:۰۰ قفل شود، شکاف صدا باز می‌ماند... امیرم فقط هشت سالش بود. یک بار دیگر باید برگردد.»'
    },
    {
      id: 'tape_ch4_2',
      ch: 4,
      dateOrder: 2,
      dateLabel: '۱۴۰۲/۰۲/۰۳',
      title: 'بایگانی ۲ — گزارش انحراف (۳ اردیبهشت)',
      duration: '۰۱:۰۸',
      speaker: 'دکتر مهتاب صدر',
      transcript: '«سوژه ۰۹ دیگر به نام خودش واکنش نشان نمی‌دهد. فقط با صدای قوطی، نور فلاش و بلندگو حرکت می‌کند. پریا می‌خواهد دستگاه را خاموش کند... نباید بگذارم.»'
    },
    {
      id: 'tape_ch4_3',
      ch: 4,
      dateOrder: 3,
      dateLabel: '۱۴۰۲/۰۶/۱۸',
      title: 'بایگانی ۳ — صدای نیکی (۱۸ شهریور)',
      duration: '۰۰:۴۶',
      speaker: 'نیکی',
      transcript: '«داداش؟ اینجا خیلی سرده... کوله زردم رو گذاشتم رو نیمکت. اگه صدای آواز منو شنیدی، نترس. هنوز دوازده نشده... برمی‌گردم خونه، باشه؟»'
    },
    {
      id: 'tape_ch4_4',
      ch: 4,
      dateOrder: 4,
      dateLabel: '۱۴۰۲/۰۶/۱۹',
      title: 'بایگانی ۴ — وعده آخر نیکی (۱۹ شهریور)',
      duration: '۰۰:۳۸',
      speaker: 'نیکی',
      transcript: '«آراد، یادت نره... قوطی رو که قل می‌دادی من می‌خندیدم. اگه پشت دری بودم و تاریک بود، آروم باش... سه تا بزنم یعنی منم.»'
    },
    {
      id: 'tape_ch5',
      ch: 5,
      dateOrder: 0,
      title: 'نوار ۰۵ — اقرار کوتاه پریا',
      duration: '۰۰:۵۲',
      speaker: 'پریا',
      transcript: '«اولش دروغ گفتم که نمی‌شناسمت... می‌ترسیدم اگه بدونی خواهرت همون سوژه ۰۹ است، بیفتی تو تله‌ی دکتر. ولی باید راستش رو بهش بگی، نه یه دروغ شیرین.»'
    }
  ];

  /* Hidden Polaroid anomalies inside Chapters 2–6 */
  const ANOMALIES = {
    2: [
      {
        id: 'anom_ch2_glass',
        ch: 2,
        title: 'اثر دست کوچک روی شیشه سپهر',
        note: 'با نور فلاش دوربین، جای یک دست خیس بیرون شیشه سوپرمارکت سپهر ظاهر شد — درست روبه‌روی قفسه لواشک‌ها.',
        x: -7.1, y: 1.5, z: -2.2, r: 6.2
      }
    ],
    3: [
      {
        id: 'anom_ch3_wall',
        ch: 3,
        title: 'خط زرد رنگ‌ورورفته روی کاشی',
        note: 'تکه‌ای از بند کوله‌ی زرد به پیچ لوله تونل گیر کرده و زیر آن نوشته شده: «۰۹ — نرو، تاریکه».',
        x: 6.95, y: 1.85, z: 3.5, r: 6.2
      }
    ],
    4: [
      {
        id: 'anom_ch4_board',
        ch: 4,
        title: 'تاریخ‌های خط‌خورده بایگانی',
        note: 'در بازتاب شیشه، عکس کوچک پسربچه‌ای هشت‌ساله با برچسب «امیر» پشت پرونده دکتر صدر دیده می‌شود.',
        x: 3.2, y: 1.9, z: -4.0, r: 6.2
      }
    ],
    5: [
      {
        id: 'anom_ch5_bench',
        ch: 5,
        title: 'نقاشی کودکانه روی دیوار تونل',
        note: 'سه ضربه با گچ روی دیوار کشیده شده و کنارش اسم «نیکی + آراد» نوشته شده است.',
        x: 3.6, y: 1.8, z: -2.5, r: 6.5
      }
    ],
    6: [
      {
        id: 'anom_ch6_core',
        ch: 6,
        title: 'بازتاب ساعت ۰۰:۰۰ در هسته دستگاه',
        note: 'فلاش دوربین لحظه‌ای ساعت ایستاده را شکست؛ برای یک ثانیه فقط صدای باران و سحر آمد.',
        x: 0.0, y: 2.2, z: -12.0, r: 7.5
      }
    ]
  };

  /* Coordinate-accurate chapter floorplans */
  const CHAPTER_MAPS = {
    1: {
      title: 'فصل ۱ — آخرین قطار',
      bounds: { minX: -5, maxX: 5, minZ: -15, maxZ: 15 },
      rooms: [
        { x: -1.9, z: -14.0, w: 3.8, h: 28.0, label: 'واگن قطار و کیوسک رحمان' }
      ],
      markers: [
        { x: 0, z: -13.7, label: 'در رمز 0000', color: '#4da6ff' }
      ]
    },
    2: {
      title: 'فصل ۲ — شب بارانی و سوپرمارکت سپهر',
      bounds: { minX: -21, maxX: 16, minZ: -32, maxZ: 31 },
      rooms: [
        { x: -7.2, z: -31.0, w: 14.4, h: 61.5, label: 'خیابان بارانی' },
        { x: -19.5, z: -8.2, w: 12.0, h: 16.4, label: 'سوپرمارکت سپهر' },
        { x: -19.5, z: -8.2, w: 4.1, h: 16.4, label: 'انبار و گاوصندوق' }
      ],
      markers: [
        { x: 0, z: -30.6, label: 'ورودی تونل', color: '#4da6ff' },
        { x: 8.2, z: 2.2, label: 'صندوق صدقه', color: '#ffd273' }
      ]
    },
    3: {
      title: 'فصل ۳ — تونل',
      bounds: { minX: -11, maxX: 9, minZ: -20, maxZ: 20 },
      rooms: [
        { x: -9.8, z: -19.5, w: 5.8, h: 39.0, label: 'خط قطار' },
        { x: -4.0, z: -19.5, w: 11.6, h: 39.0, label: 'سکوی تونل' },
        { x: 3.6, z: 2.0, w: 4.0, h: 10.0, label: 'اتاق برق' }
      ],
      markers: [
        { x: 1.8, z: -18.7, label: 'بایگانی', color: '#4da6ff' },
        { x: 2.35, z: 5.8, label: 'صدقه', color: '#ffd273' }
      ]
    },
    4: {
      title: 'فصل ۴ — بایگانی',
      bounds: { minX: -12, maxX: 12, minZ: -15, maxZ: 15 },
      rooms: [
        { x: -10.8, z: -13.8, w: 7.6, h: 27.6, label: 'قفسه نوارها' },
        { x: -3.2, z: -13.8, w: 6.8, h: 27.6, label: 'سالن بایگانی' },
        { x: 3.6, z: -13.8, w: 7.2, h: 27.6, label: 'اتاق دکتر صدر' }
      ],
      markers: [
        { x: 0, z: -13.4, label: 'راه ایستگاه صفر', color: '#4da6ff' }
      ]
    },
    5: {
      title: 'فصل ۵ — راه ایستگاه صفر',
      bounds: { minX: -11, maxX: 11, minZ: -15, maxZ: 15 },
      rooms: [
        { x: -9.8, z: -13.8, w: 19.6, h: 27.6, label: 'دالان یادگاری‌ها' }
      ],
      markers: [
        { x: 5.2, z: -2.5, label: 'بلندگوی راهنما', color: '#38d9ff' },
        { x: 0, z: -13.3, label: 'آخرین ایستگاه', color: '#ff5252' }
      ]
    },
    6: {
      title: 'فصل ۶ — آخرین ایستگاه',
      bounds: { minX: -10, maxX: 10, minZ: -24, maxZ: 18 },
      rooms: [
        { x: -8.8, z: 1.5, w: 17.6, h: 16.0, label: 'اتاق کنترل' },
        { x: -8.8, z: -23.5, w: 17.6, h: 25.0, label: 'هسته دستگاه' }
      ],
      markers: [
        { x: -7.2, z: -12.0, label: 'سحر', color: '#ffcf75' },
        { x: 0, z: -13.5, label: 'نیکی / تصمیم', color: '#ff4242' }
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

    let score = 48 + tapes * 6 + anoms * 9 + notes * 4 + Math.min(3, decoys) * 4 + Math.min(3, hidden) * 3;
    score -= caught * 15;
    score = Math.max(0, Math.min(100, Math.round(score)));

    let rank = 'C';
    let title = 'مسافر خسته';
    if (score >= 86 && caught === 0) { rank = 'S'; title = 'نگهبان سحر'; }
    else if (score >= 68) { rank = 'A'; title = 'برادر مصمم'; }
    else if (score >= 48) { rank = 'B'; title = 'بازمانده شب'; }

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
    parts.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="#1b1814"/>`);
    for (let gx = 20; gx < W; gx += 24) {
      parts.push(`<line x1="${gx}" y1="0" x2="${gx}" y2="${H}" stroke="rgba(222,196,154,0.06)" stroke-width="1"/>`);
    }
    for (let gy = 20; gy < H; gy += 24) {
      parts.push(`<line x1="0" y1="${gy}" x2="${W}" y2="${gy}" stroke="rgba(222,196,154,0.06)" stroke-width="1"/>`);
    }

    cfg.rooms.forEach((r) => {
      const [x1, y1] = toSvg(r.x, r.z);
      const rw = r.w * scale;
      const rh = r.h * scale;
      parts.push(`<rect x="${x1.toFixed(1)}" y="${y1.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" fill="rgba(224,200,160,0.09)" stroke="rgba(235,204,152,0.55)" stroke-width="1.5"/>`);
      if (rw > 34 && rh > 20) {
        parts.push(`<text x="${(x1 + rw * 0.5).toFixed(1)}" y="${(y1 + rh * 0.5).toFixed(1)}" fill="rgba(244,226,196,0.55)" font-size="9" text-anchor="middle" font-family="Vazirmatn, sans-serif">${escapeXml(r.label)}</text>`);
      }
    });

    (cfg.markers || []).forEach((m) => {
      const [mx, my] = toSvg(m.x, m.z);
      parts.push(`<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="4.5" fill="${m.color}" stroke="#0b0c10" stroke-width="1.2"/>`);
      parts.push(`<text x="${mx.toFixed(1)}" y="${(my - 8).toFixed(1)}" fill="${m.color}" font-size="8.5" font-weight="700" text-anchor="middle">${escapeXml(m.label)}</text>`);
    });

    if (level && Array.isArray(level.interactables)) {
      level.interactables.forEach((it) => {
        const [ix, iy] = toSvg(it.x, it.z);
        if (it.type === 'locker') {
          parts.push(`<rect x="${(ix - 3).toFixed(1)}" y="${(iy - 3).toFixed(1)}" width="6" height="6" fill="#46c98e" opacity="0.85"/>`);
        } else if (it.type === 'storage') {
          parts.push(`<rect x="${(ix - 3.5).toFixed(1)}" y="${(iy - 3.5).toFixed(1)}" width="7" height="7" fill="#d9a252"/>`);
        } else if (it.type === 'npc') {
          parts.push(`<circle cx="${ix.toFixed(1)}" cy="${iy.toFixed(1)}" r="4" fill="#6cc7ff" stroke="#081018" stroke-width="1"/>`);
        } else if ((it.type === 'puzzle' || it.type === 'choice') && !(saveData.completedPuzzles || []).includes(it.id)) {
          parts.push(`<polygon points="${ix},${iy - 5} ${ix + 4.5},${iy + 3.5} ${ix - 4.5},${iy + 3.5}" fill="#ff9f43"/>`);
        }
      });
    }

    const foundAnoms = (saveData && saveData.anomaliesFound) || [];
    (ANOMALIES[ch] || []).forEach((an) => {
      if (!foundAnoms.includes(an.id)) return;
      const [ax, ay] = toSvg(an.x, an.z);
      parts.push(`<circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="5" fill="none" stroke="#ff5bd6" stroke-width="1.8"/>`);
      parts.push(`<circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="2" fill="#ff5bd6"/>`);
    });

    const pins = (saveData && saveData.mapPins && saveData.mapPins[String(ch)]) || [];
    pins.forEach((p) => {
      const [px, py] = toSvg(p.x, p.y);
      parts.push(`<path d="M${px.toFixed(1)} ${(py - 9).toFixed(1)} L${(px + 4.5).toFixed(1)} ${(py - 2).toFixed(1)} L${px.toFixed(1)} ${py.toFixed(1)} L${(px - 4.5).toFixed(1)} ${(py - 2).toFixed(1)} Z" fill="#ff3b3b" stroke="#fff" stroke-width="1"/>`);
    });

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

  /* Subject 09 (Niki) eerie whispered & distant voice lines (non-repeating deck) */
  const MONSTER_DIALOGUES = {
    first_sight: [
      '«هم... هم... هنوز دوازده نشده؟»',
      '«کوله‌ی زردم... دست تو نیست؟»',
      '«سردت نیست... زیر این بارون؟»',
      '«صدات... شبیه یکی قدیمیه.»'
    ],
    spot: [
      '«وایسا... چراغو تو چشمم نگیر.»',
      '«یه بار دیگه اسم ایستگاهو بگو...»',
      '«داری فرار می‌کنی؟ بازی هنوز تموم نشده.»',
      '«اینجا تاریکه... بذار نگات کنم.»'
    ],
    approach: [
      '«سه تا ضربه... نه، هنوز نه.»',
      '«بوی بارون و لواشک میاد...»',
      '«قدمات خیلی بلنده... آروم‌تر.»',
      '«من از پشت شیشه بیرون نمیام...»'
    ],
    chase: [
      '«وایسـا! نرو سمت در!»',
      '«چرا می‌دوی؟ مگه دیر شده؟»',
      '«برگرد... هنوز باید منتظر بمونی!»',
      '«دکتر گفت هیچ‌کس نباید بره!»'
    ],
    player_hide: [
      '«تق... تق... تق...»',
      '«پشت این درِ آهنی؟ سه تا بزنم یعنی منم.»',
      '«نفساتو می‌شنوم... ولی بازش نمی‌کنم.»',
      '«رادیو رو خاموش کن... سرم درد می‌گیره.»'
    ],
    lost: [
      '«کجا رفتی...؟ دوباره؟»',
      '«هم... هم... لالایی قطع شد.»',
      '«باشه... منتظر قوطی بعدی می‌مونم.»',
      '«هنوز دیر نشده، نه؟»'
    ],
    zone_enter: [
      '«ایستگاه بعد: نداریم.»',
      '«اینجا همه‌چیز خیسِ زمانِ دیروزه.»',
      '«ساعت از دوازده رد نمی‌شه...»',
      '«تو هم دنبال یکی می‌گردی؟»'
    ],
    stage_end: [
      '«نرو پایین‌تر... اونجا هوا سنگینه.»',
      '«اگه درو باز کنی، دیگه برنمی‌گردی.»',
      '«دکتر صدر صداتو شنیده.»',
      '«می‌بینمت... آخر خط.»'
    ]
  };

  /* Section د — Exact verbatim contextual non-repeating player & fail lines */
  const PLAYER_LINES = {
    low_battery: [
      '«نه الان، خواهش می‌کنم.»',
      '«یه کم دیگه دووم بیار.»'
    ],
    low_sanity: [
      '«من خوابم؟ ...نه، درد داره.»',
      '«آروم. اسم ایستگاه‌ها رو بشمار.»'
    ],
    near_subject: [
      '«صدای پاست.»',
      '«داره بو می‌کشه... نه، گوش میده.»'
    ],
    lost_trail: [
      '«رفت؟»',
      '«هنوز بلند نشو.»'
    ],
    key_pickup: [
      '«زنگ زده، ولی کار می‌کنه.»'
    ],
    locked_door: [
      '«طبیعیه. چی اینجا آسون بوده؟»'
    ],
    fail_rahman: [
      'عمو رحمان: «دوباره، پسر. اینجا وقت زیاده.»'
    ],
    fail_niki_whisper: [
      'نیکی (زمزمه ضعیف): «دیر... نکن.»'
    ]
  };

  const _monsterDecks = {};
  const _playerDecks = {};

  function _drawFromDeck(store, pools, category) {
    const pool = pools[category];
    if (!pool || pool.length === 0) return '';
    if (!store[category] || store[category].length === 0) {
      const idx = pool.map((_, i) => i);
      for (let i = idx.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = idx[i]; idx[i] = idx[j]; idx[j] = tmp;
      }
      store[category] = idx;
    }
    return pool[store[category].pop()];
  }

  function pickMonsterLine(category) {
    return _drawFromDeck(_monsterDecks, MONSTER_DIALOGUES, category);
  }

  function pickPlayerLine(category) {
    return _drawFromDeck(_playerDecks, PLAYER_LINES, category);
  }

  global.GameFeatures = {
    ACHIEVEMENTS,
    TAPES,
    ANOMALIES,
    CHAPTER_MAPS,
    MONSTER_DIALOGUES,
    PLAYER_LINES,
    pickMonsterLine,
    pickPlayerLine,
    getTapeById,
    formatDuration,
    computeEndingRank,
    renderMapSvg
  };
})(window);
