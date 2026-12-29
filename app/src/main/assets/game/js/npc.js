/* THE LAST STATION - Sculpted 3D NPC Characters & New Story Dialogue System */
(function (global) {
  'use strict';

  /* Multi-part animated 3D NPC builder (NOT a raw cube) */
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

    // Soft grounded contact shadow under NPC
    engine.addMesh({
      geo: 'plane', tex: 'shadowBlob', pos: [x, 0.017, z], scale: [1.08, 1.08, 1],
      rot: [-Math.PI / 2, 0, 0], alpha: 0.78, unlit: true
    });

    const clothMat = { tex: 'clothDark', color: coat, roughness: 0.86 };
    const p = {
      legL:   add([-0.11, 0.42, 0], [0.135, 0.80, 0.145], { geo: 'cyl', tex: 'concrete', color: pants }),
      legR:   add([0.11,  0.42, 0], [0.135, 0.80, 0.145], { geo: 'cyl', tex: 'concrete', color: pants }),
      shoeL:  add([-0.11, 0.05, 0.05], [0.14, 0.09, 0.26], { geo: 'box', tex: 'trainSteel', color: [0.12, 0.11, 0.10] }),
      shoeR:  add([0.11,  0.05, 0.05], [0.14, 0.09, 0.26], { geo: 'box', tex: 'trainSteel', color: [0.12, 0.11, 0.10] }),
      torso:  add([0, 1.12, 0], [0.43, 0.62, 0.25], Object.assign({ geo: 'cyl' }, clothMat)),
      shoulder: add([0, 1.38, 0], [0.48, 0.16, 0.24], Object.assign({ geo: 'sphere' }, clothMat)),
      collar: add([0, 1.46, 0.02], [0.27, 0.11, 0.23], { geo: 'cyl', tex: 'clothDark', color: cfg.accent || [0.68, 0.56, 0.36] }),
      armL:   add([-0.27, 1.14, 0], [0.105, 0.54, 0.105], Object.assign({ geo: 'cyl' }, clothMat)),
      armR:   add([0.27,  1.14, 0], [0.105, 0.54, 0.105], Object.assign({ geo: 'cyl' }, clothMat)),
      handL:  add([-0.27, 0.84, 0.02], [0.088, 0.098, 0.088], { geo: 'sphere', tex: 'white', color: skin }),
      handR:  add([0.27,  0.84, 0.02], [0.088, 0.098, 0.088], { geo: 'sphere', tex: 'white', color: skin }),
      neck:   add([0, 1.51, 0], [0.105, 0.14, 0.105], { geo: 'cyl', tex: 'white', color: skin }),
      head:   add([0, 1.67, 0.02], [0.235, 0.275, 0.235], { geo: 'sphere', tex: 'white', color: skin }),
      hair:   add([0, 1.77, -0.02], [0.25, 0.155, 0.25], { geo: 'sphere', tex: 'wetHair', color: cfg.hatColor || hair }),
      eyeL:   add([-0.052, 1.68, 0.118], [0.030, 0.024, 0.020], { geo: 'sphere', tex: 'white', color: [0.07, 0.05, 0.05] }),
      eyeR:   add([0.052,  1.68, 0.118], [0.030, 0.024, 0.020], { geo: 'sphere', tex: 'white', color: [0.07, 0.05, 0.05] })
    };

    if (cfg.lamp) {
      engine.addLight({ pos: [x, 1.78, z + 0.65], color: cfg.lampColor || [1.0, 0.80, 0.48], range: 4.9 });
    }

    const parts = Object.values(p);
    let talking = false;

    const applyTransform = (yaw, t) => {
      const sy = Math.sin(yaw), cy = Math.cos(yaw);
      const breathe = Math.sin(t * 2.0 + x) * 0.015;
      const headNod = talking ? Math.sin(t * 7.2) * 0.065 : Math.sin(t * 1.05) * 0.025;
      const armWave = talking ? Math.sin(t * 4.6) * 0.22 : Math.sin(t * 1.7) * 0.04;
      for (let i = 0; i < parts.length; i++) {
        const it = parts[i];
        const isUpper = it.lp[1] >= 1.0;
        const isHead = it.lp[1] >= 1.56;
        let ly = it.lp[1] + (isUpper ? breathe : 0);
        let lz = it.lp[2];
        let rx = it.lr[0];
        if (it === p.armR || it === p.handR) {
          rx -= (talking ? 0.34 : 0.0) + armWave;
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
      applyTransform(baseYaw + Math.sin(t * 0.65 + z) * 0.075, t);
    };
    applyTransform(baseYaw, 0);

    return {
      setTalking(v) { talking = !!v; }
    };
  }

  /* New 4 Core Characters: Uncle Rahman, Sepehr, Pariya, Dr. Mahtab Sadr */
  const DIALOGUES = {
    rahman_ch1: {
      name: 'عمو رحمان — مسئول کیوسک بلیت',
      role: 'کیوسک‌دار خسته و شوخ‌طبع',
      lines: [
        '«بلیتت کو پسر؟ ...آه، ولش کن، امشب همه بدون بلیت میان. من رحمانم؛ سی ساله اینجا می‌شینم و چای سرد می‌خورم.»',
        '«اون دخترِ با کوله‌ی زرد؟ اسمش نیکی بود، نه؟ ساعت دوازده از همین‌جا رد شد. گفت داداشم می‌رسه، واسم لواشک می‌خره.»',
        '«این چراغ‌قوه قدیمی رو بگیر، دستم رو دیگه گرم نمی‌کنه. سوار واگن جلو شو؛ رمز درِ اضطراری همون ساعتِ وایستاده‌ست: 0000.»'
      ],
      choices: [
        { label: '«نیکی تنها بود؟ کسی دنبالش نبود؟»', reply: '«یه زن با روپوش سفید سر راهش وایستاد، صداش خیلی آروم بود... آراد، مراقب خودت باش. اینجا وقت زیاده.»', flag: 'rahman_warned' },
        { label: '«ممنون عمو رحمان، برمی‌گردیم.»', reply: '«خدا کنه پسر... اگه توی خیابون به صندوق صدقه رسیدی، دلِ این ایستگاه رو آروم کن.»', flag: 'rahman_blessed' }
      ]
    },
    sepehr_ch2: {
      name: 'سپهر — صاحب سوپرمارکت',
      role: 'مغازه‌دار خاموش شبانه',
      lines: [
        '«در رو زود ببند، بارون می‌آد تو... من سپهرم. بیست ساله پشت این پیشخوان منتظرم پسرم از نونوایی برگرده.»',
        '«اون موجود که تو خیابونه؟ هر شب می‌آد پشت شیشه و زل می‌زنه به قفسه لواشک‌ها. نمی‌دونم چرا، هیچ‌وقت پاشو نمی‌ذاره داخل مغازه.»',
        '«رمز گاوصندوق انبار؟ ساعت دیواری پشت پیشخوان روی چه عددی وایستاده، همونه — اینجا زمان همیشه روی ۰۳:۱۷ قفل می‌مونه.»'
      ],
      choices: [
        { label: '«نیکی هم از اینجا لواشک می‌گرفت؟»', reply: '«آره... هر جمعه با یه کوله زرد. قوطی‌های فلزی کنسرو رو هم می‌نداخت زمین می‌خندید. دست تو باشه، شاید هنوز بشناستش.»', flag: 'sepehr_lavashak' },
        { label: '«نمی‌خوای از این خیابون بری؟»', reply: '«برم؟ اگه پسرم برگرده و چراغ مغازه خاموش باشه چی؟ تو برو... خواهرت منتظرتِ.»', flag: 'sepehr_stay' }
      ]
    },
    pariya_ch3: {
      name: 'پریا — تکنسین سابق دکتر صدر',
      role: 'رک، عملی و محتاط',
      lines: [
        '«بالاخره از تونل گذشتی؟ تو نباید این پایین باشی، آراد... وایسا، از کجا اسمتو می‌دونم؟ این دروغ است... بذار نفس بکشم.»',
        '«من قبلاً دست راست دکتر مهتاب صدر بودم. سه‌تا کلید برق داخل تونل هست که خطِ راهنما رو می‌بنده؛ باید خاموششون کنی.»',
        '«وقتی اون کوله زرده رو دیدم، فهمیدم... دیگه نمی‌تونم پشت دروغ‌های دکتر قایم شم.»'
      ],
      choices: [
        { label: '«چی به سر نیکی آوردین؟»', reply: '«دکتر می‌خواست یه راه برگشت باز کنه... نوارهای بایگانی رو به ترتیب تاریخ گوش بده. همه چیز اونجاست.»', flag: 'pariya_clue' },
        { label: '«فقط بگو چطور کمکم می‌کنی.»', reply: '«در رادیو رو روشن نگه دار؛ قبل از هر پیامم خش‌خش می‌ده. اگه زنده برسی به راه ایستگاه صفر، خودم منتظرت می‌مونم.»', flag: 'pariya_radio' }
      ]
    },
    sadr_ch4: {
      name: 'دکتر مهتاب صدر',
      role: 'آرام، مودب و مصر',
      lines: [
        '«من بودم، آقا آراد... متأسفم که این‌طور شد. ولی لطفاً منو یک قاتل نبینید.»',
        '«من هیچ‌وقت نخواستم خواهرتون آسیب ببینه. فقط می‌خواستم ساعت رو برگردونم... یک لحظه عقب‌تر، فقط برای امیرم.»',
        '«اگه دوربینتون رو سمتش بگیرید، فلاشش می‌ترسونتش. ولی آقا آراد... خودتون هم می‌دونید اگه دستگاه خاموش بشه، کی رو از دست می‌دم.»'
      ],
      choices: [
        { label: '«ببخشید، ولی نیکی مال این دنیا نیست!»', reply: '«همین حرف رو پریا هم زد... برید بایگانی، نوارهای خودشو گوش کنید. بعد دوباره با هم حرف می‌زنیم.»', flag: 'sadr_confronted' },
        { label: '«امیر چند سالش بود؟»', reply: '«هشت سال... فقط هشت سال، آقا آراد. اگه شما جاش بودین، واقعاً کلید رو خاموش می‌کردین؟»', flag: 'sadr_amir_asked' }
      ]
    },
    pariya_ch5: {
      name: 'پریا — دالان ایستگاه صفر',
      role: 'متحد بی‌تکلف',
      lines: [
        '«سه تا یادگاری باید پیدا کنی تا هنوز اسمش یادش بمونه: یه لواشک، یه عکس و یه قوطی فلزی.»',
        '«بلندگوهای راهنما همونایین که سوژه ۰۹ رو می‌کشونن سمت ما؛ سیمشون رو ببر تا دکتر نتونه صداش بزنه.»',
        '«وقت تصمیمه، آراد. می‌تونی بهم اعتماد کنی تا درِ اتاق کنترل رو واست نگه دارم، یا تنها بری.»'
      ],
      choices: [
        { label: '«با هم می‌ریم. در رو نگه دار.»', reply: '«باشه... این بار پشتتو خالی نمی‌کنم. مواظب سه تا ضربه باش.»', flag: 'trustedPariya' },
        { label: '«نمی‌تونم ریسک کنم، تنها می‌رم.»', reply: '«حق داری به هیچ‌کس اعتماد نکنی... فقط راستش رو به نیکی بگو. باشه؟»', flag: 'went_alone' }
      ]
    },
    sadr_ch6: {
      name: 'دکتر مهتاب صدر — آخرین ایستگاه',
      role: 'طراح دستگاه ایستگاه صفر',
      lines: [
        '«امیرم فقط هشت سالش بود... می‌خواست بره نون بخره، بارون می‌اومد. هنوزم هر شب ساعت دوازده می‌شنومش.»',
        '«سه‌تا منبع برق دستگاه رو که قطع کردی... همه‌چیز خاموش می‌شه. دیگه حتی زمزمه‌ش هم نمی‌مونه.»',
        '«پیش از این‌که خاموشش کنی، باهاش حرف بزن، آقا آراد. ببین خودش چی می‌خواد.»'
      ],
      choices: [
        { label: '«دکتر... دیگه دوازده تموم شده.»', reply: '«می‌دونم... شاید همیشه از سحر می‌ترسیدم.»', flag: 'sadr_accepted' },
        { label: '«نیکی نباید تاوان امیر رو بده.»', reply: '«راست می‌گی. برو پیشش... چراغ‌قوه رو خاموش کن و آروم سه تا ضربه بزن.»', flag: 'sadr_let_go' }
      ]
    }
  };

  global.NPCSystem = { createNpcModel, DIALOGUES };
})(window);
