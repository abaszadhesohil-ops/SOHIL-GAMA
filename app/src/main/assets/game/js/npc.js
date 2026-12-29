/* THE LAST STATION - Sculpted 3D NPC Characters & Branching Persian Dialogue System */
(function (global) {
  'use strict';

  /* Original multi-part animated 3D NPC builder (NOT a raw cube!) */
  function createNpcModel(engine, cfg) {
    const x = cfg.x, y = cfg.y || 0, z = cfg.z;
    const baseYaw = cfg.yaw || 0;
    const coat = cfg.coat || [0.22, 0.30, 0.40];
    const skin = cfg.skin || [0.78, 0.62, 0.52];
    const hair = cfg.hair || [0.14, 0.11, 0.09];
    const pants = cfg.pants || [0.16, 0.18, 0.22];

    const add = (lp, s, mat, lr = [0, 0, 0]) => ({
      m: engine.addMesh(Object.assign({ pos: [x + lp[0], y + lp[1], z + lp[2]], scale: s, rot: lr }, mat)),
      lp, lr
    });

    // Soft grounded shadow under NPC
    engine.addMesh({
      geo: 'plane', tex: 'shadowBlob', pos: [x, 0.017, z], scale: [1.05, 1.05, 1],
      rot: [-Math.PI / 2, 0, 0], alpha: 0.78, unlit: true
    });

    const p = {
      legL:   add([-0.11, 0.42, 0], [0.14, 0.80, 0.15], { geo: 'cyl', tex: 'concrete', color: pants }),
      legR:   add([0.11,  0.42, 0], [0.14, 0.80, 0.15], { geo: 'cyl', tex: 'concrete', color: pants }),
      shoeL:  add([-0.11, 0.05, 0.05], [0.14, 0.09, 0.26], { geo: 'box', tex: 'trainSteel', color: [0.14, 0.12, 0.11] }),
      shoeR:  add([0.11,  0.05, 0.05], [0.14, 0.09, 0.26], { geo: 'box', tex: 'trainSteel', color: [0.14, 0.12, 0.11] }),
      torso:  add([0, 1.12, 0], [0.44, 0.62, 0.26], { geo: 'box', tex: 'woodCounter', color: coat, roughness: 0.78 }),
      collar: add([0, 1.44, 0.02], [0.28, 0.10, 0.24], { geo: 'cyl', tex: 'concrete', color: cfg.accent || [0.68, 0.56, 0.36] }),
      armL:   add([-0.28, 1.14, 0], [0.11, 0.54, 0.11], { geo: 'cyl', tex: 'woodCounter', color: coat }),
      armR:   add([0.28,  1.14, 0], [0.11, 0.54, 0.11], { geo: 'cyl', tex: 'woodCounter', color: coat }),
      handL:  add([-0.28, 0.84, 0.02], [0.09, 0.10, 0.09], { geo: 'sphere', tex: 'white', color: skin }),
      handR:  add([0.28,  0.84, 0.02], [0.09, 0.10, 0.09], { geo: 'sphere', tex: 'white', color: skin }),
      neck:   add([0, 1.50, 0], [0.11, 0.14, 0.11], { geo: 'cyl', tex: 'white', color: skin }),
      head:   add([0, 1.66, 0.02], [0.24, 0.28, 0.24], { geo: 'sphere', tex: 'white', color: skin }),
      hair:   add([0, 1.76, -0.02], [0.25, 0.15, 0.25], { geo: 'sphere', tex: 'concrete', color: cfg.hatColor || hair }),
      eyeL:   add([-0.055, 1.68, 0.12], [0.032, 0.026, 0.022], { geo: 'sphere', tex: 'white', color: [0.08, 0.06, 0.05] }),
      eyeR:   add([0.055,  1.68, 0.12], [0.032, 0.026, 0.022], { geo: 'sphere', tex: 'white', color: [0.08, 0.06, 0.05] })
    };

    // Role-specific low-poly costume layers: these are light-weight meshes, not flat sprites.
    if (cfg.style === 'mechanic') {
      p.workVest = add([0, 1.12, 0.145], [0.35, 0.48, 0.035], { geo: 'box', tex: 'woodCounter', color: [0.17, 0.29, 0.20], roughness: 0.86 });
      p.vestStripeL = add([-0.105, 1.12, 0.168], [0.045, 0.43, 0.018], { geo: 'box', tex: 'white', color: [0.86, 0.68, 0.25], emissive: [0.08, 0.05, 0.01] });
      p.vestStripeR = add([0.105, 1.12, 0.168], [0.045, 0.43, 0.018], { geo: 'box', tex: 'white', color: [0.86, 0.68, 0.25], emissive: [0.08, 0.05, 0.01] });
      p.toolBelt = add([0, 0.82, 0.02], [0.43, 0.09, 0.30], { geo: 'box', tex: 'trainSteel', color: [0.12, 0.14, 0.13], metallic: 0.32 });
      p.toolPouch = add([0.22, 0.79, 0.12], [0.12, 0.17, 0.10], { geo: 'box', tex: 'rustPipe', color: [0.32, 0.22, 0.13] });
      p.capTop = add([0, 1.84, -0.015], [0.25, 0.095, 0.24], { geo: 'sphere', tex: 'concrete', color: cfg.hatColor || [0.12, 0.18, 0.15] });
      p.capBrim = add([0, 1.80, 0.12], [0.27, 0.035, 0.16], { geo: 'box', tex: 'concrete', color: [0.10, 0.15, 0.12] });
    } else if (cfg.style === 'guard') {
      p.uniformPanel = add([0, 1.12, 0.145], [0.34, 0.48, 0.035], { geo: 'box', tex: 'trainSteel', color: [0.12, 0.19, 0.30], roughness: 0.72 });
      p.uniformPiping = add([0, 1.40, 0.17], [0.34, 0.035, 0.025], { geo: 'box', tex: 'brassKey', color: [0.86, 0.66, 0.25], metallic: 0.68 });
      p.badge = add([0.105, 1.27, 0.178], [0.09, 0.12, 0.025], { geo: 'box', tex: 'brassKey', color: [0.94, 0.76, 0.34], emissive: [0.12, 0.07, 0.02] });
      p.shoulderL = add([-0.25, 1.43, 0], [0.18, 0.09, 0.19], { geo: 'box', tex: 'trainSteel', color: [0.14, 0.22, 0.34] });
      p.shoulderR = add([0.25, 1.43, 0], [0.18, 0.09, 0.19], { geo: 'box', tex: 'trainSteel', color: [0.14, 0.22, 0.34] });
      p.capTop = add([0, 1.84, -0.015], [0.25, 0.095, 0.24], { geo: 'sphere', tex: 'trainSteel', color: cfg.hatColor || [0.08, 0.13, 0.22] });
      p.capBrim = add([0, 1.80, 0.13], [0.28, 0.035, 0.16], { geo: 'box', tex: 'trainSteel', color: [0.08, 0.12, 0.19] });
      p.capBadge = add([0, 1.84, 0.225], [0.075, 0.045, 0.018], { geo: 'box', tex: 'brassKey', color: [0.90, 0.72, 0.30], emissive: [0.10, 0.06, 0.01] });
    }

    if (cfg.lamp) {
      engine.addLight({ pos: [x, 1.75, z + 0.65], color: cfg.lampColor || [1.0, 0.82, 0.52], range: 4.8 });
    }

    const parts = Object.values(p);
    let talking = false;

    const applyTransform = (yaw, t) => {
      const sy = Math.sin(yaw), cy = Math.cos(yaw);
      const breathe = Math.sin(t * 2.0 + x) * 0.015;
      const headNod = talking ? Math.sin(t * 7.5) * 0.06 : Math.sin(t * 1.1) * 0.025;
      const armWave = talking ? Math.sin(t * 4.8) * 0.22 : Math.sin(t * 1.8) * 0.04;
      for (let i = 0; i < parts.length; i++) {
        const it = parts[i];
        const isUpper = it.lp[1] >= 1.0;
        const isHead = it.lp[1] >= 1.55;
        let ly = it.lp[1] + (isUpper ? breathe : 0);
        let lz = it.lp[2];
        let rx = it.lr[0];
        if (it === p.armR || it === p.handR) {
          rx -= (talking ? 0.35 : 0.0) + armWave;
          lz += talking ? 0.10 : 0;
        }
        if (isHead) rx += headNod;
        it.m.pos[0] = x + it.lp[0] * cy + lz * sy;
        it.m.pos[1] = y + ly;
        it.m.pos[2] = z - it.lp[0] * sy + lz * cy;
        it.m.rot[0] = rx;
        it.m.rot[1] = it.lr[1] + yaw;
        it.m.rot[2] = it.lr[2];
      }
    };

    p.torso.m.update = (_, t) => {
      applyTransform(baseYaw + Math.sin(t * 0.7 + z) * 0.08, t);
    };
    applyTransform(baseYaw, 0);

    return {
      setTalking(v) { talking = !!v; }
    };
  }

  /* Story NPC Dialogues (branching choices with real flags & gameplay rewards) */
  const DIALOGUES = {
    kaveh_ch1: {
      name: 'کاوه — مسافر مضطرب',
      role: 'نجات‌یافته آخرین قطار',
      lines: [
        '«تو هم بیدار شدی؟ هیچ‌کس توی این قطار نمونده... بلندگو هی تکرار می‌کنه که پیاده نشیم، اما دروغ می‌گه!»',
        '«پنج دقیقه پیش یه صدای سنگین آهنی از روی ریل شنیدم. انگار یه بشکه فلزی روی آسفالت کشیده می‌شد.»',
        '«کلید اضطراری کابین جلو رو همون لحظه روی صندلی سمت راست انداختم. برش دار و تا دیر نشده از اینجا بیرون بزن!»'
      ],
      choices: [
        { label: '«چرا با من نمیای؟»', reply: '«پام توی ترمز قطار گیر کرد... تو برو، اگر در خیابانِ بیرون کسی رو دیدی بهش بگو قطار شماره صفر اینجاست.»', flag: 'kaveh_promised' },
        { label: '«مواظب باش، چراغ‌قوه‌مو روشن نگه می‌دارم.»', reply: '«ممنون... توی خیابون بالای سکو به سوپرمارکت سپهر سر بزن، رضا مکانیک معمولاً اونجا مخفی می‌شه.»', flag: 'kaveh_tip' }
      ]
    },
    reza_ch2: {
      name: 'رضا — مکانیک خیابان ایستگاه صفر',
      role: 'شاهد عینی خیابان متروکه',
      lines: [
        '«هیس! چراغت رو زیاد بالا نگیر! از دیشب همه‌چیز توی این خیابون خاموش شده و بارون بند نمیاد.»',
        '«از وقتی اون آژیر زیرزمینی زد، دیگه هیچ ماشینی روشن نشد. کلید انبار سوپرمارکت سپهر افتاد داخل صندوقِ پشت پیشخوان.»',
        '«توی انبار مغازه یه کارت دسترسی آلفا و فیوز مرکزی هست. اگه می‌خوای بری داخل مترو، اول برق اتاق نگهبانی رو راه بنداز.»'
      ],
      choices: [
        { label: '«اون موجودی که می‌گن چیه؟»', reply: '«دقیق ندیدمش، اما بدنش شبیه یه مخزن سوخت یا بشکه آهنیه با دوتا چشم سرخ! اصلاً سمتش ندو، فقط آروم حرکت کن.»', flag: 'reza_warned' },
        { label: '«برات کمکی بیارم؟»', reply: '«نه رفیق، همین‌جا کنار ماشین می‌مونم تا اگه راه برگشت باز شد فرار کنم. مواظب کمدهای فلزی باش، بهترین جای مخفی شدنه.»', flag: 'reza_ally' }
      ]
    },
    karimi_ch3: {
      name: 'آقای کریمی — نگهبان بازنشسته',
      role: 'نگهبان قدیمی سکوی صفر',
      lines: [
        '«بالاخره یه انسان سالم! بیست ساله این ایستگاه نگهبانم، اما امشب درِ تونل ۱۳ خودبه‌خود باز شد.»',
        '«اگه صدای کوبیدن آهن شنیدی، سریع برو داخل کمدهای فلزی و چراغت رو خاموش کن. اون موجود به نور و صدای دویدن خیلی حساسه!»',
        '«رمز قفل ورودی ساختمان اداری پشت سکو رو توی دفترچه فنی نوشتم؛ عدد 4-1-3 هست. قبلش برق اضطراری اتاق سمت راست رو وصل کن.»'
      ],
      choices: [
        { label: '«پروژه آستانه چیه؟»', reply: '«ما فقط مأمور حراست بودیم، اما همیشه نصفه‌شب بشکه‌های مهروموم‌شده با کد ۰۹ رو می‌بردن طبقه زیرین...»', flag: 'karimi_lore' },
        { label: '«ممنون، الان می‌رم برق رو وصل کنم.»', reply: '«صندوق صدقه کنار پله رو هم دیدی؟ می‌گن توی این ایستگاه صدقه دل آدمو آروم می‌کنه... موفق باشی پسرم.»', flag: 'karimi_blessed' }
      ]
    },
    mina_ch4: {
      name: 'دکتر مینا فرهادی',
      role: 'پژوهشگر ارشد پروژه آستانه',
      lines: [
        '«صدای توئه؟ سیستم قفل آزمایشگاه منو پشت این در حبس کرده! گوش کن، وقت زیادی نداریم.»',
        '«سوژه ۰۹ یه موجود معمولی نیست؛ توی محفظه سوخت زیستی مهار شده بود تا رزونانس منولیت رو کنترل کنه، اما بعد از قطعی برق آزاد شد!»',
        '«توی بایگانی ساختمان، سیم‌پیچ رله و گزارش کامل رو گذاشتم. با فیوز مرکزی داخل کیفت ترکیبش کن تا سلول انرژی ساخته بشه.»'
      ],
      choices: [
        { label: '«چطور همه‌چیز رو متوقف کنیم؟»', reply: '«در اعماق تونل ۱۳، سیگنال آزمایشگاه رو همگام‌سازی کن تا آسانسور اتاق کنترل باز بشه. اونجا دو انتخاب داری: فرار یا کشف حقیقت.»', flag: 'mina_truth' },
        { label: '«قول می‌دم حقیقت رو افشا کنم.»', reply: '«پس کارت مستر روی میز آزمایشگاه زیرین رو حتماً بردار. مراقب باش... سوژه ۰۹ الان توی تونل پایین پرسه می‌زنه.»', flag: 'mina_trust' }
      ]
    }
  };

  global.NPCSystem = { createNpcModel, DIALOGUES };
})(window);
