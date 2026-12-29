/* THE LAST STATION - 6 Chapters (Arad & Niki / Subject 09), Branching Choices & 2 Endings */
(function (global) {
  'use strict';

  const ITEMS = {
    flashlight: {
      id: 'flashlight', name: 'چراغ‌قوه تاکتیکی', en: 'Tactical Flashlight', category: 'tool',
      desc: 'چراغ LED آلومینیومی با سه سطح روشنایی. برای صرفه‌جویی، گاهی خاموشش کن.',
      examine: 'روی بدنه فلزی‌اش شماره سریال ۰۹ حک شده. باتری آن قابل تعویض است.',
      usable: false
    },
    battery: {
      id: 'battery', name: 'باتری لیتیومی', en: 'Li-Ion Battery Cell', category: 'consumable',
      desc: 'شارژ چراغ‌قوه را ۵۵ درصد بازیابی می‌کند.',
      examine: 'سلول لیتیوم-یون ۳.۷ ولت با نوار مسی. قطب مثبت هنوز سالم است.',
      usable: true
    },
    medkit: {
      id: 'medkit', name: 'جعبه کمک‌های اولیه', en: 'First Aid Kit', category: 'consumable',
      desc: 'استرس را کم کرده و ضربان قلب و دید آراد را آرام می‌کند.',
      examine: 'کیف فلزی قرمز با دو قفل کرومی. داخلش باند استریل و آرام‌بخش دارد.',
      usable: true
    },
    train_key: {
      id: 'train_key', name: 'کلید اضطراری قطار', en: 'Train Cab Key', category: 'story',
      desc: 'کلید برنجی درِ خروج واگن آخر به سمت خیابان بارانی.',
      examine: 'روی دسته حک شده: «واگن ۰ — ایستگاه صفر».',
      usable: false
    },
    shop_key: {
      id: 'shop_key', name: 'کلید انبار سوپرمارکت سپهر', en: 'Sepehr Storage Key', category: 'story',
      desc: 'درِ انبار پشتی سوپرمارکت شبانه سپهر را باز می‌کند.',
      examine: 'برچسب پلاستیکی آبی: «انبار پشت — مراقب شیشه باشید».',
      usable: false
    },
    alpha_card: {
      id: 'alpha_card', name: 'کارت دسترسی تونل', en: 'Tunnel Access Card', category: 'story',
      desc: 'اجازه ورود به ورودی مترو و ساختمان بایگانی را می‌دهد.',
      examine: 'کارت امنیتی آبی با تراشه طلایی. نام دارنده با خودکار خط خورده است.',
      usable: false
    },
    apt_key: {
      id: 'apt_key', name: 'کلید بایگانی', en: 'Archive Vault Key', category: 'story',
      desc: 'قفل اتاق اسناد محرمانه در ساختمان اداری را باز می‌کند.',
      examine: 'کلید برنجی کهنه با ردِ روغن و برچسب «پرونده ۰۹».',
      usable: false
    },
    yellow_ribbon: {
      id: 'yellow_ribbon', name: 'روبان زرد نیکی', en: 'Niki Yellow Ribbon', category: 'story',
      desc: 'روبان پارچه‌ای زردی که از کوله پشتی نیکی افتاده است.',
      examine: 'هنوز بوی باران می‌دهد. پشت گره‌اش اسم «نیکی» ریز نوشته شده.',
      usable: false
    },
    lavashak: {
      id: 'lavashak', name: 'لواشک آلوچه', en: 'Sour Plum Roll', category: 'story',
      desc: 'خوراکی مورد علاقه نیکی. «داداش یادته همیشه سه‌تا می‌گرفتی؟»',
      examine: 'بسته لواشک قرمز با روبان زرد؛ یادگاری از روزهای معمولی پیش از ایستگاه صفر.',
      usable: false
    },
    photo: {
      id: 'photo', name: 'عکس قدیمی آراد و نیکی', en: 'Faded Polaroid', category: 'story',
      desc: 'عکس رنگ‌پریده از روز تولد ۱۷ سالگی نیکی کنار سکو.',
      examine: 'پشت عکس با خط نیکی نوشته شده: «اگر گم شدم، سه تا ضربه بزن.»',
      usable: false
    },
    can_item: {
      id: 'can_item', name: 'قوطی بازی بچگی', en: 'Tin Can Keepsake', category: 'story',
      desc: 'قوطی فلزی له شده‌ای که با آن بازی سه‌تا-ضربه می‌کردید.',
      examine: 'روی درپوش سه خط ناخن افتاده: تق... تق... تق.',
      usable: false
    },
    fuse_core: {
      id: 'fuse_core', name: 'فیوز مرکزی', en: 'HV Fuse Core', category: 'component',
      desc: 'فیوز صنعتی فشار قوی. قابل ترکیب با سیم‌پیچ رله است.',
      examine: 'محفظه شیشه‌ای با دو سر برنجی. رشته داخلی سالم است.',
      usable: false
    },
    relay_coil: {
      id: 'relay_coil', name: 'سیم‌پیچ رله', en: 'Copper Relay Coil', category: 'component',
      desc: 'با فیوز مرکزی ترکیب می‌شود تا سلول انرژی بسازد.',
      examine: 'بیش از صد دور سیم مسی لاک‌دار روی هسته آهنی.',
      usable: false
    },
    power_cell: {
      id: 'power_cell', name: 'سلول انرژی شارژشده', en: 'Charged Power Cell', category: 'story',
      desc: 'ساخته‌شده از ترکیب فیوز مرکزی و سیم‌پیچ رله.',
      examine: 'ولتاژ پایدار برای تغذیه مدارهای قدیمی ایستگاه صفر.',
      usable: false
    },
    master_card: {
      id: 'master_card', name: 'کارت مستر اتاق فرمان', en: 'Control Room Card', category: 'story',
      desc: 'درِ اتاق فرمان نهایی ایستگاه صفر را باز می‌کند.',
      examine: 'کارت طلایی سطح ۵ با امضای دکتر مهتاب صدر.',
      usable: false
    },
    signal_note: {
      id: 'signal_note', name: 'یادداشت ساعت ۰۳:۱۷', en: 'Note 03:17', category: 'story',
      desc: 'ساعت دیواری سوپرمارکت و بایگانی روی ۰۳:۱۷ ایستاده است.',
      examine: '«سه تا ضربه... بعد صبر کن. اگه جواب داد، نترس.»',
      usable: false
    },
    lab_dossier: {
      id: 'lab_dossier', name: 'پرونده سوژه ۰۹ — نیکی', en: 'Subject 09 Dossier', category: 'story',
      desc: 'یادداشت‌های دکتر مهتاب صدر درباره دستگاه تثبیت حافظه.',
      examine: 'دکتر صدر دستگاه را برای نگه داشتن پسر هشت‌ساله‌اش امیر ساخته بود؛ اما نیکی به اشتباه در آن گرفتار شد.',
      usable: false
    }
  };

  function addBox(engine, colliders, cx, cy, cz, sx, sy, sz, mat, solid = true, blocksSight = true) {
    const m = engine.addMesh(Object.assign({
      geo: 'box', pos: [cx, cy, cz], scale: [sx, sy, sz],
      tex: 'concrete', uvScale: [1, 1], specPower: 22, specStrength: 0.18
    }, mat));
    if (solid && colliders) {
      colliders.push({
        minX: cx - sx * 0.5, maxX: cx + sx * 0.5,
        minY: cy - sy * 0.5, maxY: cy + sy * 0.5,
        minZ: cz - sz * 0.5, maxZ: cz + sz * 0.5,
        enabled: true, blocksSight
      });
    }
    return m;
  }

  function addCeilingLight(engine, x, y, z, color, range, flicker = 0, addCone = true) {
    engine.addMesh({
      geo: 'box', tex: 'white', pos: [x, y, z], scale: [1.4, 0.08, 0.24],
      color, emissive: [color[0] * 2.1, color[1] * 2.1, color[2] * 2.1], unlit: true
    });
    if (addCone) {
      engine.addMesh({
        geo: 'plane', tex: 'lightCone', pos: [x, y - 1.75, z], scale: [3.4, 3.4, 1],
        color, alpha: 0.18, unlit: true, additive: true, doubleSided: true
      });
    }
    return engine.addLight({ pos: [x, y - 0.35, z], color, range, flicker });
  }

  function addShadowBlob(engine, x, z, sx, sz, alpha = 0.72) {
    return global.Props3D.addShadow(engine, x, z, sx, sz, alpha);
  }

  function addLocker(interactables, engine, colliders, id, x, z, rotY) {
    addBox(engine, colliders, x, 1.15, z, 0.95, 2.3, 0.72, {
      tex: 'locker', color: [0.85, 0.9, 0.96], specPower: 30, specStrength: 0.35
    }, true, true);
    addShadowBlob(engine, x, z, 1.45, 1.45, 0.74);
    interactables.push({
      id, type: 'locker', label: 'مخفی شدن در کمد', x, y: 1.15, z, radius: 2.3,
      exitX: x + Math.sin(rotY) * 1.18,
      exitZ: z + Math.cos(rotY) * 1.18,
      yaw: rotY
    });
  }

  function addStorageCrate(interactables, engine, colliders, id, x, z) {
    addBox(engine, colliders, x, 0.42, z, 1.05, 0.84, 0.76, {
      tex: 'woodCounter', color: [0.76, 0.66, 0.56], specPower: 28, specStrength: 0.3
    }, true, false);
    engine.addMesh({ geo: 'box', tex: 'trainSteel', pos: [x, 0.86, z], scale: [1.08, 0.06, 0.80], color: [0.35, 0.38, 0.42] });
    engine.addMesh({ geo: 'box', tex: 'brassKey', pos: [x, 0.66, z + 0.39], scale: [0.16, 0.14, 0.04] });
    addShadowBlob(engine, x, z, 1.55, 1.25, 0.74);
    interactables.push({ id, type: 'storage', label: 'صندوق انبار تجهیزات', x, y: 0.85, z, radius: 2.5 });
  }

  function addPickup(interactables, engine, collectedSet, id, itemId, x, y, z, label, color) {
    if (collectedSet.has(id)) return null;
    const itemDef = ITEMS[itemId] || { name: itemId };
    const propGroup = global.Props3D.createPickupModel(engine, itemId, x, y, z);
    const light = engine.addLight({
      pos: [x, y + 0.34, z],
      color: color || [0.55, 0.88, 1.0],
      range: 3.1, pulse: 2.4
    });
    const obj = {
      id, type: 'pickup', itemId,
      label: label || `برداشتن ${itemDef.name}`,
      x, y, z, radius: 2.5,
      propGroup, light
    };
    interactables.push(obj);
    return obj;
  }

  function addDoor(interactables, engine, colliders, unlockedSet, opts) {
    const isOpen = unlockedSet.has(opts.id);
    const sx = opts.sx || 2.2, sy = opts.sy || 2.9, sz = opts.sz || 0.25;
    const m = addBox(engine, colliders, opts.x, sy * 0.5, opts.z, sx, sy, sz, {
      tex: opts.tex || 'blastDoor', color: opts.color || [0.9, 0.92, 0.96],
      specPower: 28, specStrength: 0.35
    }, !isOpen, true);
    const col = !isOpen ? colliders[colliders.length - 1] : null;
    if (isOpen && !opts.nextChapter) m.visible = false;
    const statusLight = engine.addLight({
      pos: [opts.x, sy + 0.2, opts.z + (opts.lightOffsetZ || 0.5)],
      color: isOpen ? [0.2, 0.95, 0.45] : [0.95, 0.2, 0.16],
      range: 3.8
    });
    const obj = Object.assign({
      type: 'door', mesh: m, collider: col, statusLight, open: isOpen, radius: 2.85
    }, opts);
    interactables.push(obj);
    return obj;
  }

  function addNPC(interactables, engine, npcId, x, z, yaw, appearance) {
    const ctrl = global.NPCSystem.createNpcModel(engine, Object.assign({ x, z, yaw, lamp: true }, appearance));
    const d = global.NPCSystem.DIALOGUES[npcId];
    interactables.push({
      id: `npc_${npcId}`, type: 'npc', npcId, ctrl,
      label: `گفت‌وگو با ${d.name.split('—')[0].trim()}`,
      x, y: 1.4, z, radius: 2.9
    });
  }

  function addTape(interactables, engine, save, tapeId, x, y, z) {
    if ((save.tapesFound || []).includes(tapeId)) return null;
    const info = global.GameFeatures && global.GameFeatures.getTapeById(tapeId);
    if (!info) return null;
    const propGroup = global.Props3D.createPickupModel(engine, 'tape', x, y, z);
    const light = engine.addLight({ pos: [x, y + 0.3, z], color: [1.0, 0.72, 0.28], range: 2.6, pulse: 3.1 });
    const obj = {
      id: tapeId, type: 'tape', tapeId,
      label: `برداشتن ${info.title}`,
      x, y, z, radius: 2.5,
      propGroup, light
    };
    interactables.push(obj);
    return obj;
  }

  function addWallSwitch(interactables, engine, doneSet, id, x, y, z, rotY, label) {
    const isOn = doneSet.has(id);
    const prop = global.Props3D.addPowerSwitchProp(engine, x, y, z, rotY, isOn);
    const obj = {
      id, type: 'switch', label, x, y, z, radius: 2.6,
      done: isOn, prop
    };
    interactables.push(obj);
    return obj;
  }

  function addAnomalies(engine, ch, save) {
    const list = (global.GameFeatures && global.GameFeatures.ANOMALIES && global.GameFeatures.ANOMALIES[ch]) || [];
    const found = new Set(save.anomaliesFound || []);
    return list.map((an) => {
      const revealed = found.has(an.id);
      const mesh = engine.addMesh({
        geo: 'plane', tex: 'white',
        pos: [an.x, an.y, an.z],
        scale: [0.65, 0.65, 1],
        color: [0.95, 0.28, 0.88],
        emissive: [1.0, 0.28, 0.92],
        alpha: revealed ? 0.58 : 0.06,
        unlit: true, additive: true, doubleSided: true,
        update: (m, t) => {
          const base = m._revealed ? 0.58 : 0.07;
          m.alpha = base * (0.72 + 0.28 * Math.sin(t * 3.4));
        }
      });
      mesh._revealed = revealed;
      return Object.assign({ mesh, revealed }, an);
    });
  }

  function createGhostTrain(engine) {
    const body = engine.addMesh({
      geo: 'box', tex: 'trainSteel',
      pos: [-5.8, 1.35, -60], scale: [2.75, 2.55, 22],
      color: [0.35, 0.55, 0.95], emissive: [0.16, 0.30, 0.62],
      alpha: 0.42, additive: true, visible: false, keepVisible: true
    });
    const headL = engine.addMesh({
      geo: 'sphere', tex: 'white',
      pos: [-6.45, 0.95, -49], scale: [0.36, 0.36, 0.36],
      color: [1.0, 0.25, 0.2], emissive: [3.2, 0.42, 0.24],
      unlit: true, additive: true, visible: false, keepVisible: true
    });
    const headR = engine.addMesh({
      geo: 'sphere', tex: 'white',
      pos: [-5.15, 0.95, -49], scale: [0.36, 0.36, 0.36],
      color: [1.0, 0.25, 0.2], emissive: [3.2, 0.42, 0.24],
      unlit: true, additive: true, visible: false, keepVisible: true
    });
    const light = engine.addLight({ pos: [-5.8, 1.3, -49], color: [1.0, 0.28, 0.22], range: 18, enabled: false });
    return {
      active: false, z: -60, speed: 28,
      trigger() {
        this.active = true; this.z = -58;
        body.visible = true; headL.visible = true; headR.visible = true; light.enabled = true;
      },
      update(dt) {
        if (!this.active) return false;
        this.z += this.speed * dt;
        body.pos[2] = this.z;
        headL.pos[2] = this.z + 11.2; headR.pos[2] = this.z + 11.2; light.pos[2] = this.z + 11.4;
        if (this.z > 58) {
          this.active = false;
          body.visible = false; headL.visible = false; headR.visible = false; light.enabled = false;
        }
        return this.active;
      }
    };
  }

  /* Reusable Metro Platform & Tunnel Geometry (Ch3 & menu fallback) */
  function buildStationGeometry(engine, colliders, withPlayerProps, save) {
    const P = global.Props3D;
    engine.fogColor = [0.022, 0.036, 0.068];
    engine.fogDensity = 0.044;
    engine.ambient = [0.16, 0.22, 0.30];

    addBox(engine, colliders, 0, -0.1, 0, 16, 0.2, 42, { tex: 'wetTile', uvScale: [6, 14], specPower: 52, specStrength: 0.78, color: [0.88, 0.93, 1.0] }, false);
    addBox(engine, colliders, -7.8, -0.95, 0, 6.2, 0.2, 44, { tex: 'concrete', uvScale: [3, 14], color: [0.35, 0.36, 0.4], specStrength: 0.3 }, false);
    P.addRailTrack(engine, -5.5, -21, 21, -0.82, 1.44);

    addBox(engine, colliders, -6.2, 1.15, 2, 3.0, 2.85, 24, { tex: 'trainSteel', uvScale: [1, 6], color: [0.44, 0.54, 0.68], specPower: 48, specStrength: 0.72 }, true);
    for (let wz = -8; wz <= 12; wz += 3.6) {
      engine.addMesh({ geo: 'box', tex: 'white', pos: [-4.68, 1.55, wz], scale: [0.06, 1.0, 2.1], color: [1.0, 0.72, 0.34], emissive: [1.1, 0.72, 0.28], unlit: true });
    }
    engine.addMesh({ geo: 'sphere', tex: 'white', pos: [-6.8, 0.8, -10.05], scale: [0.28, 0.28, 0.12], emissive: [2.4, 0.22, 0.16], unlit: true });
    engine.addMesh({ geo: 'sphere', tex: 'white', pos: [-5.6, 0.8, -10.05], scale: [0.28, 0.28, 0.12], emissive: [2.4, 0.22, 0.16], unlit: true });
    engine.addLight({ pos: [-6.2, 1.0, -10.8], color: [1.0, 0.22, 0.16], range: 9, pulse: 1.5 });
    engine.addMesh({ geo: 'box', tex: 'kerbIR', pos: [-4.22, 0.025, 0], scale: [40.0, 0.05, 0.42], rot: [0, Math.PI / 2, 0], uvScale: [13, 1] });
    colliders.push({ minX: -4.8, maxX: -4.05, minY: 0, maxY: 2.5, minZ: -21, maxZ: 21, enabled: true, blocksSight: false });

    addBox(engine, colliders, 7.6, 2.6, 0, 0.5, 5.4, 42, { tex: 'tilePersian', uvScale: [10, 2], color: [0.84, 0.90, 0.96], specPower: 46, specStrength: 0.58 }, true);
    addBox(engine, colliders, -9.8, 2.6, 0, 0.5, 5.4, 42, { tex: 'tilePersian', uvScale: [10, 2], color: [0.64, 0.72, 0.80] }, true);
    addBox(engine, colliders, 0, 5.1, 0, 20, 0.4, 42, { tex: 'ceilingGrate', uvScale: [7, 14], color: [0.68, 0.74, 0.84] }, false);
    addBox(engine, colliders, 0, 2.6, 20.5, 20, 5.4, 0.6, { tex: 'tilePersian', uvScale: [6, 2] }, true);
    addBox(engine, colliders, 0, 2.6, -20.5, 20, 5.4, 0.6, { tex: 'tilePersian', uvScale: [6, 2] }, true);

    P.addWaterPuddle(engine, -1.6, 5.0, 2.8, 2.2);
    P.addWaterPuddle(engine, 1.8, -6.5, 2.4, 2.0);
    P.addDebrisPaper(engine, -0.5, 10.5, 1.6, 0.4);
    P.addDebrisPaper(engine, 2.2, -11.0, 1.8, -0.6);
    P.addOverheadPipes(engine, -3.2, 4.58, -19, 19, 2);
    P.addOverheadPipes(engine, 3.2, 4.62, -19, 19, 2);
    P.addWallClock(engine, 7.28, 3.4, -3.2, -Math.PI / 2);

    for (let pz = -12; pz <= 12; pz += 8) {
      addBox(engine, colliders, 0.9, 2.5, pz, 0.65, 5.0, 0.65, { tex: 'tilePersian', uvScale: [1, 2], color: [0.80, 0.86, 0.92] }, true);
      addShadowBlob(engine, 0.9, pz, 1.55, 1.55, 0.66);
      addCeilingLight(engine, 0.0, 4.75, pz, [0.55, 0.80, 1.0], 13.5, pz === -4 ? 0.82 : 0.0);
    }
    addBox(engine, null, -0.5, 3.35, -3.6, 2.6, 0.82, 0.18, { tex: 'metroSign', emissive: [0.42, 0.32, 0.12] }, false);
    engine.addMesh({ geo: 'box', tex: 'tehranSign', pos: [2.4, 3.45, -10.5], scale: [3.2, 0.8, 0.14], emissive: [0.16, 0.26, 0.42] });
    engine.addMesh({ geo: 'box', tex: 'metroMapIR', pos: [7.26, 2.25, -1.2], scale: [3.2, 1.6, 0.12], rot: [0, -Math.PI / 2, 0], emissive: [0.22, 0.26, 0.32] });

    P.addSadaghehBox(engine, colliders, 2.35, 5.8, Math.PI);
    P.addBrokenBench(engine, colliders, -1.8, -8.0, 0);
    P.addBrokenBench(engine, colliders, -1.8, 0.0, 0);
    P.addBrokenBench(engine, colliders, -1.8, 8.0, 0);

    addBox(engine, colliders, 3.6, 2.5, 7.0, 0.35, 5.0, 10.0, { tex: 'labWall', color: [0.7, 0.74, 0.8] }, true);
    addBox(engine, colliders, 5.6, 2.5, 12.0, 4.0, 5.0, 0.35, { tex: 'labWall' }, true);
    addBox(engine, colliders, 6.45, 2.5, 2.0, 2.2, 5.0, 0.35, { tex: 'labWall' }, true);
    engine.addMesh({ geo: 'box', tex: 'vendingIR', pos: [3.22, 1.06, 8.6], scale: [1.05, 2.1, 0.42], rot: [0, -Math.PI / 2, 0], emissive: [0.12, 0.28, 0.38] });
    addShadowBlob(engine, 3.15, 8.6, 1.05, 1.6, 0.74);
    colliders.push({ minX: 3.0, maxX: 3.45, minY: 0, maxY: 2.2, minZ: 8.05, maxZ: 9.15, enabled: true, blocksSight: false });
    engine.addLight({ pos: [2.5, 1.5, 8.6], color: [0.32, 0.86, 1.0], range: 4.5 });

    engine.setParticles({ minX: -4, maxX: 7, minY: 0.2, maxY: 4.6, minZ: -17, maxZ: 17, color: [0.65, 0.82, 1.0], size: 2.6 }, 105);

    if (!withPlayerProps) return { interactables: [], enemyConfig: null };

    const interactables = [];
    const collected = new Set(save.collectedPickups || []);
    const unlocked = new Set(save.unlockedDoors || []);
    const done = new Set(save.completedPuzzles || []);

    // Three tunnel power switches to restore emergency track power
    addWallSwitch(interactables, engine, done, 'ch3_sw1', 7.22, 1.45, 7.2, -Math.PI / 2, 'کلید برق ۱ — بخش جنوبی');
    addWallSwitch(interactables, engine, done, 'ch3_sw2', 7.22, 1.45, -5.8, -Math.PI / 2, 'کلید برق ۲ — مرکز سکو');
    addWallSwitch(interactables, engine, done, 'ch3_sw3', -3.8, 1.45, -15.5, Math.PI / 2, 'کلید برق ۳ — دهانه تونل');

    addBox(engine, colliders, 5.5, 0.52, -4.5, 1.4, 1.0, 2.2, { tex: 'trainSteel', color: [0.3, 0.34, 0.4] }, true, false);
    addShadowBlob(engine, 5.5, -4.5, 2.25, 3.05, 0.72);
    addPickup(interactables, engine, collected, 'pickup_ch3_battery', 'battery', 5.3, 1.06, -5.0, 'برداشتن باتری لیتیومی', [0.35, 1.0, 0.55]);
    addPickup(interactables, engine, collected, 'pickup_fuse_core', 'fuse_core', 6.1, 1.06, 10.6, 'برداشتن فیوز مرکزی', [1.0, 0.72, 0.25]);
    addPickup(interactables, engine, collected, 'pickup_ch3_medkit', 'medkit', -1.8, 0.50, 8.0, 'برداشتن جعبه کمک‌های اولیه', [1.0, 0.3, 0.3]);
    addTape(interactables, engine, save, 'tape_ch3', 5.8, 1.06, -3.5);
    const anomalies = addAnomalies(engine, 3, save);
    const ghostTrain = createGhostTrain(engine);

    addNPC(interactables, engine, 'pariya_ch3', 4.6, 0.2, -1.6, { coat: [0.30, 0.20, 0.28], hair: [0.10, 0.08, 0.09], accent: [0.92, 0.74, 0.24] });

    addStorageCrate(interactables, engine, colliders, 'stash_ch3', 5.4, 9.6);
    addLocker(interactables, engine, colliders, 'locker_ch3_a', 6.8, -11.5, -Math.PI / 2);
    addLocker(interactables, engine, colliders, 'locker_ch3_b', 6.8, -1.5, -Math.PI / 2);

    interactables.push({ id: 'sadagheh_ch3', type: 'coinbox', label: 'انداختن سکه در صندوق صدقه', x: 2.35, y: 1.18, z: 5.8, radius: 2.6 });
    interactables.push({
      id: 'vending_ch3', type: 'note', label: 'بررسی دستگاه بلیت مترو', x: 2.8, y: 1.1, z: 8.6, radius: 2.4,
      title: 'دستگاه شارژ کارت بلیت',
      body: 'صفحه چشمک می‌زند:\n«خطا در ارتباط با شبکه مترو\nآخرین کارت: نیکی — ایستگاه صفر — ۰۳:۱۷ بامداد\nهشدار: سوژه ۰۹ در تونل پرسه می‌زند.»'
    });

    addBox(engine, null, 1.8, 3.6, -19.8, 2.8, 0.7, 0.16, { tex: 'tunnelSign', emissive: [0.22, 0.22, 0.22] }, false);
    addDoor(interactables, engine, colliders, unlocked, {
      id: 'door_to_building', x: 1.8, z: -19.6, sx: 2.5, sy: 3.1, sz: 0.3,
      label: 'ورود به ساختمان بایگانی', requiresItem: 'alpha_card', requiresAllPuzzles: ['ch3_sw1', 'ch3_sw2', 'ch3_sw3'],
      nextChapter: 4, lockedMsg: 'قفل است! هر ۳ کلید برق تونل را بزنید و کارت دسترسی را داشته باشید.'
    });

    return {
      interactables, anomalies, ghostTrain,
      spawn: { x: 0.2, y: 0, z: 14.5, yaw: 0 },
      objective: 'با پریا صحبت کنید، ۳ کلید برق تونل را بزنید و از سوژه ۰۹ مخفی شوید.',
      surface: 'tile',
      enemyConfig: {
        start: [-2.4, 0, -14.5],
        waypoints: [[-2.4, -14.5], [-2.2, -3.5], [1.6, -6.5], [-2.2, 6.0]],
        patrolSpeed: 1.65,
        chaseSpeed: 3.25
      },
      cutscene: {
        id: 'cs_ch3_reveal',
        duration: 4.8,
        from: [0.4, 1.8, 12.5, -0.3, 1.6, -14.5],
        to: [-0.8, 1.9, -4.5, -2.4, 1.8, -14.5],
        speaker: 'پریا (روی رادیو)',
        text: '«آراد، تکون نخور! توی تونل یه دختر قدبلند با کوله زرد پاره‌ست... وقتی می‌ایسته سرش رو کج می‌کنه و گوش می‌ده.»'
      },
      introSubtitle: 'آراد: «صدای زمزمه‌اش توی تونل می‌پیچه...»'
    };
  }

  function buildMenuScene(engine) {
    engine.clearScene();
    const colliders = [];
    buildStationGeometry(engine, colliders, false, { inventory: [], collectedPickups: [], unlockedDoors: [], completedPuzzles: [] });
    return { colliders, interactables: [] };
  }

  /* CHAPTER 1: THE LAST TRAIN («آخرین قطار») */
  function buildChapter1(engine, save) {
    engine.clearScene();
    const colliders = [];
    const interactables = [];
    const collected = new Set(save.collectedPickups || []);
    const unlocked = new Set(save.unlockedDoors || []);
    const P = global.Props3D;

    engine.fogColor = [0.020, 0.026, 0.042];
    engine.fogDensity = 0.052;
    engine.ambient = [0.18, 0.21, 0.28];

    addBox(engine, colliders, 0, -0.1, 0, 3.8, 0.2, 28, { tex: 'trainFloor', uvScale: [1, 8], specPower: 46, specStrength: 0.65 }, false);
    addBox(engine, colliders, 0, 2.85, 0, 3.8, 0.25, 28, { tex: 'trainSteel', color: [0.35, 0.38, 0.42] }, false);
    addBox(engine, colliders, -1.9, 1.4, 0, 0.2, 2.9, 28, { tex: 'trainSteel', uvScale: [10, 1], specPower: 42, specStrength: 0.55 }, true);
    addBox(engine, colliders, 1.9, 1.4, 0, 0.2, 2.9, 28, { tex: 'trainSteel', uvScale: [10, 1], specPower: 42, specStrength: 0.55 }, true);
    addBox(engine, colliders, 0, 1.4, 14.0, 4.0, 2.9, 0.3, { tex: 'trainSteel' }, true);
    addBox(engine, colliders, 0, 1.4, -14.0, 4.0, 2.9, 0.3, { tex: 'blastDoor', color: [0.75, 0.78, 0.85] }, true);

    P.addRailTrack(engine, -3.5, -16, 16, -0.75, 1.3);
    P.addDebrisPaper(engine, 0.4, 2.5, 1.1, 0.3);
    P.addDebrisPaper(engine, -0.3, -6.5, 1.0, -0.4);
    P.addWallClock(engine, 1.72, 2.15, -11.5, -Math.PI / 2);

    for (let wz = -11; wz <= 11; wz += 3.6) {
      engine.addMesh({ geo: 'box', tex: 'glassPanel', pos: [-1.78, 1.55, wz], scale: [0.04, 0.9, 1.9], color: [0.08, 0.11, 0.16], specPower: 80, specStrength: 0.9 });
      engine.addMesh({ geo: 'box', tex: 'glassPanel', pos: [1.78, 1.55, wz], scale: [0.04, 0.9, 1.9], color: [0.1, 0.08, 0.06], specPower: 80, specStrength: 0.9 });
      if (Math.abs(wz) % 7 < 3) engine.addLight({ pos: [-1.45, 1.5, wz], color: [0.95, 0.62, 0.26], range: 5.2, flicker: 0.2 });
    }
    [-10, -4, 4, 10].forEach((sz) => {
      addBox(engine, colliders, -1.32, 0.38, sz, 0.78, 0.52, 2.8, { tex: 'trainSeat', specPower: 28, specStrength: 0.38 }, true, false);
      addBox(engine, null, -1.68, 0.85, sz, 0.14, 0.75, 2.8, { tex: 'trainSeat' }, false);
      addBox(engine, colliders, 1.32, 0.38, sz, 0.78, 0.52, 2.8, { tex: 'trainSeat', specPower: 28, specStrength: 0.38 }, true, false);
      addBox(engine, null, 1.68, 0.85, sz, 0.14, 0.75, 2.8, { tex: 'trainSeat' }, false);
    });
    for (let pz = -9; pz <= 9; pz += 4.5) {
      engine.addMesh({ geo: 'cyl', tex: 'trainSteel', pos: [-0.62, 1.4, pz], scale: [0.06, 2.75, 0.06], color: [0.85, 0.88, 0.92] });
      engine.addMesh({ geo: 'cyl', tex: 'trainSteel', pos: [0.62, 1.4, pz], scale: [0.06, 2.75, 0.06], color: [0.85, 0.88, 0.92] });
    }
    [-10, -3.5, 3.5, 10].forEach((lz, i) => {
      addCeilingLight(engine, 0, 2.68, lz, i === 2 ? [0.72, 0.88, 1.0] : [0.55, 0.76, 1.0], 8.5, i === 1 ? 0.85 : 0.15);
    });
    engine.addLight({ pos: [0, 1.8, -13.0], color: [1.0, 0.16, 0.12], range: 6.5, pulse: 2.2 });
    engine.addMesh({ geo: 'box', tex: 'posterIR', pos: [-1.77, 1.65, 7.6], scale: [0.68, 1.15, 0.04], rot: [0, Math.PI / 2, 0] });
    engine.addMesh({ geo: 'box', tex: 'metroMapIR', pos: [1.77, 1.68, 0.0], scale: [1.6, 0.8, 0.04], rot: [0, -Math.PI / 2, 0], emissive: [0.16, 0.22, 0.3] });

    // NPC: Uncle Rahman (station kiosk elder)
    addNPC(interactables, engine, 'rahman_ch1', -0.9, 6.4, Math.PI / 2, { coat: [0.34, 0.24, 0.18], hatColor: [0.22, 0.20, 0.18], accent: [0.84, 0.72, 0.44] });

    addPickup(interactables, engine, collected, 'pickup_train_key', 'train_key', 1.25, 0.68, -10.2, 'برداشتن کلید اضطراری قطار', [1.0, 0.82, 0.32]);
    addPickup(interactables, engine, collected, 'pickup_ch1_ribbon', 'yellow_ribbon', -1.25, 0.68, -9.8, 'برداشتن روبان زرد نیکی', [1.0, 0.86, 0.24]);
    addPickup(interactables, engine, collected, 'pickup_ch1_battery', 'battery', -1.25, 0.68, -3.8, 'برداشتن باتری لیتیومی', [0.35, 1.0, 0.55]);
    addPickup(interactables, engine, collected, 'pickup_ch1_medkit', 'medkit', 1.25, 0.68, 3.8, 'برداشتن جعبه کمک‌های اولیه', [1.0, 0.3, 0.3]);
    addTape(interactables, engine, save, 'tape_ch1', 1.25, 0.68, 10.2);

    engine.addMesh({ geo: 'box', tex: 'notePaper', pos: [-1.25, 0.66, 4.0], scale: [0.28, 0.02, 0.34], color: [0.95, 0.9, 0.78] });
    interactables.push({
      id: 'note_ch1_warning', type: 'note', label: 'خواندن یادداشت نیکی', x: -1.25, y: 0.85, z: 4.0, radius: 2.4,
      title: 'یادداشت پاره‌شده از کوله زرد',
      body: '«داداش... اگر این رو می‌بینی، رمز درِ جلو چهار تا صفره (0000). نترس، من همین نزدیکام. ساعت هنوز ۰۳:۱۷ است.»'
    });

    // Keypad 0000 unlocks exit door to Chapter 2
    addBox(engine, colliders, 1.45, 1.32, -13.5, 0.36, 0.48, 0.22, {
      tex: 'elecPanel', emissive: save.completedPuzzles.includes('ch1_keypad') ? [0.1, 0.5, 0.2] : [0.45, 0.14, 0.08]
    }, true);
    interactables.push({
      id: 'ch1_keypad', type: 'puzzle', puzzleType: 'keypad', code: '0000',
      kicker: 'درِ خروج واگن', title: 'رمز چهاررقمی کابین', hint: 'روی یادداشت نیکی نوشته شده بود: چهار تا صفر.',
      label: 'زدن رمز درِ خروج (0000)', x: 1.2, y: 1.32, z: -13.0, radius: 2.7
    });

    addDoor(interactables, engine, colliders, unlocked, {
      id: 'door_ch1_exit', x: 0, z: -13.7, sx: 1.8, sy: 2.45, sz: 0.25, tex: 'blastDoor',
      label: 'خروج به شب بارانی', requiresItem: 'train_key', requiresPuzzle: 'ch1_keypad', nextChapter: 2,
      lockedMsg: 'قفل است! کلید اضطراری را بردارید و رمز 0000 را بزنید.'
    });

    engine.setParticles({ minX: -1.6, maxX: 1.6, minY: 0.2, maxY: 2.6, minZ: -13, maxZ: 13, color: [0.75, 0.85, 1.0], size: 2.2 }, 65);
    return {
      colliders, interactables, anomalies: [],
      spawn: { x: 0, y: 0, z: 11.2, yaw: 0 },
      objective: 'با عمو رحمان حرف بزنید، کلید اضطراری را بیابید و رمز 0000 را بزنید.',
      surface: 'metal',
      enemyConfig: null,
      cutscene: {
        id: 'cs_ch1_intro',
        duration: 4.5,
        brakeShake: true,
        from: [0.3, 1.8, 12.2, 0, 1.2, -6],
        to: [0, 1.62, 11.0, -0.5, 1.4, 5.5],
        speaker: 'بلندگوی قطار',
        text: '«مسافران گرامی... ساعت ۰۳:۱۷ بامداد. ایستگاه صفر در نقشه ثبت نشده است. لطفاً آرامش خود را حفظ کنید.»'
      },
      introSubtitle: 'آراد: «قطار یهو ترمز زد... باید نیکی رو پیدا کنم.»'
    };
  }

  /* CHAPTER 2: RAINY NIGHT («شب بارانی») — Street, Sepehr Supermarket (safe zone), Safe 0317, Choice 1 */
  function buildChapter2(engine, save) {
    engine.clearScene();
    const colliders = [];
    const interactables = [];
    const collected = new Set(save.collectedPickups || []);
    const unlocked = new Set(save.unlockedDoors || []);
    const P = global.Props3D;

    engine.fogColor = [0.022, 0.030, 0.050];
    engine.fogDensity = 0.032;
    engine.ambient = [0.18, 0.23, 0.32];

    addBox(engine, colliders, 0, -0.12, 0, 14.5, 0.24, 64, { tex: 'asphalt', uvScale: [2, 12], specPower: 54, specStrength: 0.72 }, false);
    addBox(engine, colliders, -10.5, 0.02, 0, 7.2, 0.32, 64, { tex: 'sidewalk', uvScale: [3, 16] }, false);
    addBox(engine, colliders, 10.5, 0.02, 0, 7.2, 0.32, 64, { tex: 'sidewalk', uvScale: [3, 16] }, false);
    engine.addMesh({ geo: 'box', tex: 'kerbIR', pos: [-6.95, 0.14, 0], scale: [62, 0.16, 0.22], rot: [0, Math.PI / 2, 0], uvScale: [24, 1] });
    engine.addMesh({ geo: 'box', tex: 'kerbIR', pos: [6.95, 0.14, 0], scale: [62, 0.16, 0.22], rot: [0, Math.PI / 2, 0], uvScale: [24, 1] });

    addBox(engine, colliders, 0, 2.0, 31.0, 30, 4.4, 0.8, { tex: 'concrete', color: [0.22, 0.24, 0.28] }, true);
    P.addBarrier(engine, colliders, -3.5, 29.0, 0);
    P.addBarrier(engine, colliders, 0.2, 28.8, 0.15);
    P.addBarrier(engine, colliders, 3.6, 29.0, -0.1);
    addBox(engine, colliders, 0, 2.5, -31.5, 30, 5.2, 0.8, { tex: 'brickApt', uvScale: [8, 2] }, true);

    addBox(engine, colliders, 14.5, 4.5, 16, 1.4, 9.0, 18, { tex: 'brickApt', uvScale: [4, 3] }, true);
    addBox(engine, colliders, 14.5, 4.5, -14, 1.4, 9.0, 18, { tex: 'brickApt', uvScale: [4, 3] }, true);
    [-20, -12, 10, 18].forEach((wz) => {
      engine.addMesh({ geo: 'box', tex: 'white', pos: [13.75, 4.8, wz], scale: [0.08, 1.4, 1.8], color: [0.16, 0.20, 0.26] });
      if (wz === 10) engine.addMesh({ geo: 'box', tex: 'white', pos: [13.74, 4.8, wz], scale: [0.08, 1.4, 1.8], color: [1.0, 0.72, 0.34], emissive: [0.7, 0.45, 0.16], unlit: true });
    });

    // West Convenience Store («سوپرمارکت شبانه سپهر» — SAFE ZONE against Subject 09!)
    addBox(engine, colliders, -13.5, 0.01, 0, 12.2, 0.26, 16.4, { tex: 'shopTile', uvScale: [6, 8], specPower: 42, specStrength: 0.55 }, false);
    addBox(engine, colliders, -13.5, 3.85, 0, 12.4, 0.35, 16.8, { tex: 'ceilingGrate', uvScale: [4, 5], color: [0.72, 0.76, 0.8] }, false);
    addBox(engine, colliders, -19.5, 1.95, 0, 0.5, 3.9, 16.8, { tex: 'labWall', uvScale: [5, 2] }, true);
    addBox(engine, colliders, -13.5, 1.95, 8.2, 12.5, 3.9, 0.5, { tex: 'brickApt', uvScale: [4, 2] }, true);
    addBox(engine, colliders, -13.5, 1.95, -8.2, 12.5, 3.9, 0.5, { tex: 'brickApt', uvScale: [4, 2] }, true);
    // Glass storefront framing doorway (z: -1.6..1.6)
    engine.addMesh({ geo: 'box', tex: 'glassPanel', pos: [-7.5, 1.95, 5.0], scale: [0.12, 3.8, 6.2], alpha: 0.44, unlit: true });
    engine.addMesh({ geo: 'box', tex: 'glassPanel', pos: [-7.5, 1.95, -5.0], scale: [0.12, 3.8, 6.2], alpha: 0.44, unlit: true });
    addBox(engine, colliders, -7.5, 1.95, 5.0, 0.35, 3.9, 6.2, { tex: 'brickApt', alpha: 0.01 }, true, false).visible = false;
    addBox(engine, colliders, -7.5, 1.95, -5.0, 0.35, 3.9, 6.2, { tex: 'brickApt', alpha: 0.01 }, true, false).visible = false;
    addBox(engine, colliders, -7.5, 3.3, 0, 0.4, 1.2, 3.6, { tex: 'brickApt' }, true);
    engine.addMesh({ geo: 'box', tex: 'shopSign', pos: [-7.12, 3.45, 0], scale: [5.4, 1.15, 0.16], rot: [0, Math.PI / 2, 0], emissive: [0.46, 0.36, 0.24] });
    addCeilingLight(engine, -11.5, 3.62, -2.5, [0.95, 0.90, 0.78], 11, 0.22);
    addCeilingLight(engine, -14.5, 3.62, 3.5, [0.95, 0.88, 0.72], 10, 0.0);

    // Wall clock showing 03:17 (safe code hint!)
    P.addWallClock(engine, -15.2, 2.75, 0.6, Math.PI / 2);

    P.addShopShelf(engine, colliders, -12.0, 4.4, 4.2, 0);
    P.addShopShelf(engine, colliders, -12.0, -4.4, 4.2, 0);
    addBox(engine, colliders, -10.5, 0.52, -1.6, 1.1, 1.02, 2.8, { tex: 'woodCounter', specPower: 32, specStrength: 0.36 }, true, false);
    addShadowBlob(engine, -10.5, -1.6, 1.7, 3.4, 0.74);
    engine.addMesh({ geo: 'box', tex: 'elecPanel', pos: [-10.5, 1.18, -1.1], scale: [0.48, 0.32, 0.42], emissive: [0.08, 0.35, 0.18] });

    // Storage backroom wall with safe keypad 0317
    addBox(engine, colliders, -15.4, 1.95, 4.5, 0.35, 3.9, 7.2, { tex: 'labWall' }, true);
    addBox(engine, colliders, -15.4, 1.95, -5.2, 0.35, 3.9, 6.2, { tex: 'labWall' }, true);
    interactables.push({
      id: 'ch2_safe', type: 'puzzle', puzzleType: 'keypad', code: '0317',
      kicker: 'گاوصندوق سپهر', title: 'رمز ساعت مغازه', hint: 'ساعت دیواری روی دیوار پشت پیشخوان روی چه ساعتی ایستاده؟',
      label: 'باز کردن گاوصندوق انبار (0317)', x: -14.8, y: 1.32, z: -2.0, radius: 2.5
    });
    addDoor(interactables, engine, colliders, unlocked, {
      id: 'door_shop_storage', x: -15.4, z: -0.6, sx: 0.3, sy: 2.8, sz: 2.1,
      label: 'باز کردن درِ انبار سوپرمارکت', requiresItem: 'shop_key', requiresPuzzle: 'ch2_safe',
      lockedMsg: 'قفل است! کلید انبار پشت پیشخوان و رمز گاوصندوق از ساعت دیواری (0317) است.'
    });

    addBox(engine, colliders, -14.2, 4.2, 20, 1.2, 8.4, 23, { tex: 'brickApt', uvScale: [5, 3] }, true);
    addBox(engine, colliders, -14.2, 4.2, -20, 1.2, 8.4, 23, { tex: 'brickApt', uvScale: [5, 3] }, true);

    P.addStreetlight(engine, colliders, -6.5, 18, 1, 0.15, true);
    P.addStreetlight(engine, colliders, 6.5, 8, -1, 0.0, true);
    P.addStreetlight(engine, colliders, -6.5, -10, 1, 0.6, true);
    P.addStreetlight(engine, colliders, 6.5, -22, -1, 0.0, true);
    P.addAbandonedCar(engine, colliders, -2.6, 12.0, 0.18, [0.58, 0.66, 0.74]);
    P.addAbandonedCar(engine, colliders, 2.8, -4.5, -0.32, [0.68, 0.34, 0.28]);
    P.addAbandonedCar(engine, colliders, -2.2, -20.5, 0.45, [0.76, 0.74, 0.68]);

    P.addRoadSign(engine, colliders, 7.6, 16.5, -0.5);
    P.addDumpster(engine, colliders, 11.4, -2.5, Math.PI / 2);
    P.addUrbanTree(engine, colliders, 10.6, 14.0, 1.05);
    P.addUrbanTree(engine, colliders, 10.8, -16.5, 0.95);
    P.addUrbanTree(engine, colliders, -9.8, 15.5, 1.1);

    // Reflective puddles & scattered newspapers
    P.addWaterPuddle(engine, -1.2, 18.0, 3.2, 2.4);
    P.addWaterPuddle(engine, 2.0, 4.0, 3.6, 2.6);
    P.addWaterPuddle(engine, -3.2, -14.0, 3.2, 2.4);
    P.addDebrisPaper(engine, -5.0, 8.2, 1.5, 0.5);
    P.addDebrisPaper(engine, 4.4, -1.0, 1.7, -0.4);

    // Choice 1: Sadagheh Box (donatedCoin!)
    P.addSadaghehBox(engine, colliders, 8.2, 2.2, -Math.PI * 0.5);
    engine.addLight({ pos: [7.6, 2.1, 2.2], color: [1.0, 0.80, 0.44], range: 4.5 });
    interactables.push({
      id: 'sadagheh_ch2', type: 'choice', flag: 'donatedCoin',
      kicker: 'انتخاب اول',
      title: 'صندوق صدقه کنار خیابان',
      text: 'ته جیبت فقط یک سکه مانده. عمو رحمان گفته بود: «صدقه ردِ بلاست، اگه جایی گیر کردی راه باز می‌شه.»',
      yesLabel: 'سکه را بینداز',
      noLabel: 'نگهش دار',
      yesMsg: 'سکه با صدای بلندی داخل صندوق افتاد... آرامش روان (+۲۵٪).',
      noMsg: 'سکه را در جیبت نگه داشتی. خیابان هنوز سرد و بی‌صدا است.',
      label: 'صندوق صدقه (انتخاب)', x: 8.2, y: 1.18, z: 2.2, radius: 2.6
    });

    // NPC: Sepehr inside supermarket
    addNPC(interactables, engine, 'sepehr_ch2', -10.5, 0.8, Math.PI * 0.5, { coat: [0.24, 0.34, 0.24], hatColor: [0.18, 0.22, 0.20], accent: [0.95, 0.72, 0.28] });

    addStorageCrate(interactables, engine, colliders, 'stash_ch2', -10.8, 6.2);
    addLocker(interactables, engine, colliders, 'locker_ch2_a', 12.2, -4.0, -Math.PI / 2);

    addPickup(interactables, engine, collected, 'pickup_shop_key', 'shop_key', -10.5, 1.08, -2.1, 'برداشتن کلید انبار سوپرمارکت', [0.45, 0.85, 1.0]);
    addPickup(interactables, engine, collected, 'pickup_alpha_card', 'alpha_card', -17.6, 1.08, -0.8, 'برداشتن کارت دسترسی تونل', [0.25, 0.82, 1.0]);
    addPickup(interactables, engine, collected, 'pickup_ch2_battery', 'battery', -17.6, 1.08, 1.6, 'برداشتن باتری لیتیومی', [0.35, 1.0, 0.55]);
    addPickup(interactables, engine, collected, 'pickup_ch2_medkit', 'medkit', 11.2, 0.16, 4.5, 'برداشتن جعبه کمک‌های اولیه', [1.0, 0.3, 0.3]);
    addPickup(interactables, engine, collected, 'pickup_ch2_lavashak', 'lavashak', -12.0, 1.08, 3.0, 'برداشتن لواشک آلوچه', [0.95, 0.30, 0.42]);
    addTape(interactables, engine, save, 'tape_ch2', -10.5, 1.08, -0.35);
    const anomalies = addAnomalies(engine, 2, save);

    addBox(engine, colliders, -17.8, 0.50, 0.4, 1.2, 1.0, 3.8, { tex: 'woodCounter' }, true, false);
    addShadowBlob(engine, -17.8, 0.4, 1.8, 4.4, 0.72);

    addBox(engine, null, 0, 3.7, -30.8, 4.2, 0.9, 0.2, { tex: 'metroSign', emissive: [0.55, 0.40, 0.16] }, false);
    addBox(engine, null, 0, 1.9, -30.9, 5.2, 3.8, 0.3, { tex: 'concrete', color: [0.22, 0.24, 0.28] }, false);
    addDoor(interactables, engine, colliders, unlocked, {
      id: 'door_to_metro_ch3', x: 0, z: -30.6, sx: 2.8, sy: 3.1, sz: 0.32,
      label: 'ورود به تونل ایستگاه صفر', requiresItem: 'alpha_card', nextChapter: 3,
      lockedMsg: 'قفل است! کارت دسترسی را از انبار سوپرمارکت سپهر بردارید.'
    });

    // Night rain falling DOWNWARD (rain: true)
    engine.setParticles({ minX: -18, maxX: 14, minY: 0.1, maxY: 7.5, minZ: -29, maxZ: 28, color: [0.68, 0.84, 1.0], size: 2.4, rain: true }, 210);

    return {
      colliders, interactables, anomalies,
      rainGlass: true,
      spawn: { x: 0.4, y: 0, z: 24.5, yaw: 0 },
      objective: 'داخل سوپرمارکت سپهر امن است. رمز گاوصندوق (ساعت دیواری) را بیابید و به تونل بروید.',
      surface: 'wet',
      enemyConfig: {
        start: [-2.0, 0, -16.0],
        waypoints: [[-2.0, -16.0], [2.4, -2.0], [2.4, 14.0], [-2.0, 0.5]],
        keepOutZones: [{ minX: -19.8, maxX: -7.0, minZ: -8.4, maxZ: 8.4 }],
        patrolSpeed: 1.55,
        chaseSpeed: 3.15
      },
      introSubtitle: 'آراد: «هوا بارانیه... سپهر توی مغازه‌ست؛ اون هیچ‌وقت نمی‌آد داخل شیشه!»'
    };
  }

  /* CHAPTER 3: THE TUNNEL («تونل») */
  function buildChapter3(engine, save) {
    engine.clearScene();
    const colliders = [];
    const data = buildStationGeometry(engine, colliders, true, save);
    return Object.assign({ colliders, coldBreath: true }, data);
  }

  /* CHAPTER 4: THE ARCHIVE («بایگانی») — 4 Tapes Order Puzzle, Dr. Sadr, Vanishing Reflection */
  function buildChapter4(engine, save) {
    engine.clearScene();
    const colliders = [];
    const interactables = [];
    const collected = new Set(save.collectedPickups || []);
    const unlocked = new Set(save.unlockedDoors || []);
    const P = global.Props3D;

    engine.fogColor = [0.025, 0.032, 0.044];
    engine.fogDensity = 0.046;
    engine.ambient = [0.16, 0.20, 0.26];

    addBox(engine, colliders, 0, -0.1, 0, 22, 0.2, 28, { tex: 'sidewalk', uvScale: [8, 10], specPower: 36, specStrength: 0.45 }, false);
    addBox(engine, colliders, 0, 4.4, 0, 22, 0.35, 28, { tex: 'concrete', uvScale: [6, 8], color: [0.32, 0.34, 0.38] }, false);
    addBox(engine, colliders, -10.8, 2.2, 0, 0.5, 4.6, 28, { tex: 'brickApt', uvScale: [8, 2] }, true);
    addBox(engine, colliders, 10.8, 2.2, 0, 0.5, 4.6, 28, { tex: 'brickApt', uvScale: [8, 2] }, true);
    addBox(engine, colliders, 0, 2.2, 13.8, 22, 4.6, 0.5, { tex: 'labWall', uvScale: [6, 2] }, true);
    addBox(engine, colliders, 0, 2.2, -13.8, 22, 4.6, 0.5, { tex: 'labWall', uvScale: [6, 2] }, true);

    addBox(engine, colliders, -3.2, 2.2, -5.0, 0.4, 4.4, 10.0, { tex: 'labWall' }, true);
    addBox(engine, colliders, -3.2, 2.2, 7.5, 0.4, 4.4, 5.5, { tex: 'labWall' }, true);
    // Split wall around real see-through observation window (z: -6.1..-1.9) facing Dr. Sadr
    addBox(engine, colliders, 3.6, 2.2, 3.6, 0.4, 4.4, 11.0, { tex: 'labWall' }, true);
    addBox(engine, colliders, 3.6, 2.2, -8.2, 0.4, 4.4, 4.2, { tex: 'labWall' }, true);
    addBox(engine, colliders, 3.6, 0.48, -4.0, 0.4, 0.96, 4.2, { tex: 'labWall' }, true);
    addBox(engine, colliders, 3.6, 3.7, -4.0, 0.4, 1.4, 4.2, { tex: 'labWall' }, true);
    engine.addMesh({ geo: 'box', tex: 'glassPanel', pos: [3.6, 1.98, -4.0], scale: [0.06, 2.08, 4.2], alpha: 0.38, unlit: true });
    // Brief vanishing silhouette of Subject 09 behind/in glass when reflectionTrigger fires
    const reflectionMesh = engine.addMesh({
      geo: 'plane', tex: 'nikiFace', pos: [3.46, 1.82, -4.0], scale: [1.15, 1.55, 1],
      rot: [0, -Math.PI / 2, 0], color: [0.85, 0.82, 0.92], emissive: [0.22, 0.16, 0.28],
      alpha: 0.52, unlit: true, doubleSided: true, visible: false, keepVisible: true
    });

    P.addDebrisPaper(engine, -0.8, 6.2, 1.8, 0.25);
    P.addDebrisPaper(engine, -6.2, 1.5, 1.6, -0.35);
    P.addWallClock(engine, 0.0, 3.4, -13.4, 0);

    addCeilingLight(engine, 0, 4.18, 6.0, [0.95, 0.78, 0.46], 12, 0.35);
    addCeilingLight(engine, -6.8, 4.18, -4.0, [0.65, 0.85, 1.0], 11, 0.0);
    addCeilingLight(engine, 7.0, 4.18, -4.0, [0.42, 0.88, 1.0], 11, 0.15);
    addCeilingLight(engine, 0, 4.18, -8.5, [1.0, 0.34, 0.24], 11, 0.5);

    [-2.5, -7.5].forEach((dz) => {
      addBox(engine, colliders, -7.2, 0.48, dz, 2.6, 0.92, 1.1, { tex: 'woodCounter' }, true, false);
      addShadowBlob(engine, -7.2, dz, 3.2, 1.8, 0.72);
    });
    addBox(engine, colliders, 0, 0.5, 2.5, 2.8, 1.0, 1.2, { tex: 'woodCounter' }, true, false);
    addShadowBlob(engine, 0, 2.5, 3.5, 1.9, 0.72);

    addDoor(interactables, engine, colliders, unlocked, {
      id: 'door_archive_vault', x: -3.2, z: 2.2, sx: 0.32, sy: 2.8, sz: 2.4,
      label: 'باز کردن درِ بایگانی اسناد', requiresItem: 'apt_key',
      lockedMsg: 'درِ بایگانی قفل است! کلید روی میز پذیرش است.'
    });

    addNPC(interactables, engine, 'sadr_ch4', 5.2, -3.5, -Math.PI / 2, { coat: [0.84, 0.88, 0.92], accent: [0.22, 0.62, 0.86], hair: [0.16, 0.10, 0.08] });

    addStorageCrate(interactables, engine, colliders, 'stash_ch4', 1.8, 8.2);
    addLocker(interactables, engine, colliders, 'locker_ch4_a', -9.8, 8.2, Math.PI / 2);

    addPickup(interactables, engine, collected, 'pickup_apt_key', 'apt_key', 0.0, 1.02, 2.5, 'برداشتن کلید بایگانی', [0.95, 0.78, 0.34]);
    addPickup(interactables, engine, collected, 'pickup_relay_coil', 'relay_coil', -7.2, 0.98, -2.5, 'برداشتن سیم‌پیچ رله', [1.0, 0.62, 0.22]);
    addPickup(interactables, engine, collected, 'pickup_ch4_note', 'signal_note', -7.2, 0.98, -7.5, 'برداشتن یادداشت ساعت ۰۳:۱۷', [0.95, 0.88, 0.72]);
    addPickup(interactables, engine, collected, 'pickup_ch4_dossier', 'lab_dossier', -8.8, 0.42, 4.0, 'برداشتن پرونده نیکی', [0.85, 0.88, 0.96]);
    addPickup(interactables, engine, collected, 'pickup_ch4_battery', 'battery', 2.0, 0.18, 9.8, 'برداشتن باتری لیتیومی', [0.35, 1.0, 0.55]);

    // 4 Chronological Archive Tapes
    addTape(interactables, engine, save, 'tape_ch4_1', -0.9, 1.02, 2.5);
    addTape(interactables, engine, save, 'tape_ch4_2', -6.8, 0.98, -2.1);
    addTape(interactables, engine, save, 'tape_ch4_3', -6.8, 0.98, -7.0);
    addTape(interactables, engine, save, 'tape_ch4_4', 2.4, 0.98, -5.0);
    const anomalies = addAnomalies(engine, 4, save);

    // Playback machine puzzle: arrange the 4 archive tapes chronologically
    addBox(engine, colliders, 2.2, 1.35, -13.1, 0.58, 0.72, 0.36, {
      tex: 'elecPanel', emissive: save.completedPuzzles.includes('ch4_tape_order') ? [0.1, 0.5, 0.2] : [0.45, 0.14, 0.08]
    }, true);
    interactables.push({
      id: 'ch4_tape_order', type: 'puzzle', puzzleType: 'tape_order',
      label: 'چیدن ۴ نوار بایگانی به ترتیب تاریخ', x: 2.0, y: 1.35, z: -12.5, radius: 2.8
    });

    addDoor(interactables, engine, colliders, unlocked, {
      id: 'door_to_underground_ch5', x: 0, z: -13.4, sx: 2.8, sy: 3.1, sz: 0.35,
      label: 'فرود به راه ایستگاه صفر', requiresPuzzle: 'ch4_tape_order', nextChapter: 5,
      lockedMsg: 'ابتدا هر ۴ نوار بایگانی را پیدا کنید و روی دستگاه به ترتیب تاریخ بچینید.'
    });

    engine.setParticles({ minX: -9, maxX: 9, minY: 0.2, maxY: 4.1, minZ: -12, maxZ: 12, color: [0.75, 0.82, 0.9], size: 2.2 }, 110);
    return {
      colliders, interactables, anomalies,
      reflectionTrigger: { x: 2.2, z: -4.0, fired: false, mesh: reflectionMesh, timer: 0 },
      spawn: { x: 0, y: 0, z: 11.4, yaw: 0 },
      objective: 'با دکتر صدر حرف بزنید، ۴ نوار بایگانی را پیدا کرده و به ترتیب تاریخ بچینید.',
      surface: 'concrete',
      enemyConfig: {
        start: [-0.8, 0, -10.5],
        waypoints: [[-0.8, -10.5], [1.4, 5.5], [-0.8, 1.5]],
        patrolSpeed: 1.50,
        chaseSpeed: 3.10
      },
      introSubtitle: 'آراد: «این ساختمان سال‌ها متروکه بوده... اما انگار از پشت شیشه کسی من رو می‌بینه.»'
    };
  }

  /* CHAPTER 5: ROAD TO STATION ZERO («راه ایستگاه صفر») — 3 Keepsakes, Cut Speakers, Choice 2 */
  function buildChapter5(engine, save) {
    engine.clearScene();
    const colliders = [];
    const interactables = [];
    const collected = new Set(save.collectedPickups || []);
    const unlocked = new Set(save.unlockedDoors || []);
    const done = new Set(save.completedPuzzles || []);
    const P = global.Props3D;

    engine.fogColor = [0.02, 0.044, 0.082];
    engine.fogDensity = 0.044;
    engine.ambient = [0.16, 0.24, 0.34];

    addBox(engine, colliders, 0, -0.1, 0, 20, 0.2, 28, { tex: 'labFloor', uvScale: [8, 10], specPower: 58, specStrength: 0.85, color: [0.85, 0.96, 1.0] }, false);
    addBox(engine, colliders, 0, 4.9, 0, 20, 0.3, 28, { tex: 'ceilingGrate', uvScale: [6, 8], color: [0.65, 0.78, 0.88] }, false);
    addBox(engine, colliders, -9.8, 2.4, 0, 0.5, 5.0, 28, { tex: 'labWall', uvScale: [8, 2] }, true);
    addBox(engine, colliders, 9.8, 2.4, 0, 0.5, 5.0, 28, { tex: 'labWall', uvScale: [8, 2] }, true);
    addBox(engine, colliders, 0, 2.4, 13.8, 20, 5.0, 0.5, { tex: 'tunnelWall', uvScale: [6, 2] }, true);
    addBox(engine, colliders, 0, 2.4, -13.8, 20, 5.0, 0.5, { tex: 'labWall', uvScale: [6, 2] }, true);

    P.addOverheadPipes(engine, -5.6, 4.32, -13, 13, 2);
    P.addOverheadPipes(engine, 5.6, 4.32, -13, 13, 2);
    P.addWaterPuddle(engine, -2.0, 6.2, 2.6, 2.0);
    P.addBrokenBench(engine, colliders, 3.2, 7.6, Math.PI * 0.5);

    [-7, 0, 7].forEach((lz) => {
      addCeilingLight(engine, -3.5, 4.55, lz, [0.48, 0.85, 1.0], 13, 0);
      addCeilingLight(engine, 4.0, 4.55, lz, [0.35, 0.78, 1.0], 13, lz === 0 ? 0.45 : 0);
    });

    // Containment cylinder
    addBox(engine, colliders, 5.2, 0.32, -2.5, 3.8, 0.65, 3.8, { tex: 'trainSteel', color: [0.32, 0.38, 0.46] }, true);
    addBox(engine, null, 5.2, 4.25, -2.5, 3.8, 0.55, 3.8, { tex: 'trainSteel', color: [0.32, 0.38, 0.46] }, false);
    addShadowBlob(engine, 5.2, -2.5, 5.2, 5.2, 0.64);
    [[-1.65, -1.65], [1.65, -1.65], [-1.65, 1.65], [1.65, 1.65]].forEach(([ox, oz]) => {
      engine.addMesh({ geo: 'cyl', tex: 'rustPipe', pos: [5.2 + ox, 2.3, -2.5 + oz], scale: [0.16, 3.55, 0.16], color: [0.62, 0.70, 0.78] });
    });
    engine.addMesh({ geo: 'cylOpen', tex: 'cryoGlass', pos: [5.2, 2.3, -2.5], scale: [2.6, 3.35, 2.6], color: [0.45, 0.9, 1.0], emissive: [0.18, 0.72, 1.05], alpha: 0.55, unlit: true, doubleSided: true });
    engine.addLight({ pos: [5.2, 2.4, -2.5], color: [0.18, 0.82, 1.0], range: 14, pulse: 1.6 });

    [-2.5, 3.0].forEach((dz, di) => {
      addBox(engine, colliders, -3.5, 0.48, dz, 3.6, 0.92, 1.2, { tex: 'trainSteel', color: [0.26, 0.3, 0.35] }, true, false);
      addShadowBlob(engine, -3.5, dz, 4.4, 2.0, 0.72);
      [-4.6, -3.5, -2.4].forEach((mx, mi) => {
        engine.addMesh({
          geo: 'box', tex: (di === 1 && mi === 2) ? 'monitorWarn' : 'monitorBlue',
          pos: [mx, 1.25, dz - 0.18], scale: [0.85, 0.56, 0.08],
          emissive: (di === 1 && mi === 2) ? [0.65, 0.22, 0.05] : [0.22, 0.55, 0.78], unlit: true
        });
      });
    });

    // Cut PA Speakers redirecting Subject 09
    const pa1 = P.addPaSpeaker(engine, -9.2, 2.6, 6.2, Math.PI / 2, done.has('ch5_pa1'));
    const pa2 = P.addPaSpeaker(engine, 9.2, 2.6, -9.2, -Math.PI / 2, done.has('ch5_pa2'));
    interactables.push({ id: 'ch5_pa1', type: 'speaker', label: 'قطع بلندگوی تونل غربی', x: -8.2, y: 1.5, z: 6.2, radius: 2.8, done: done.has('ch5_pa1'), prop: pa1 });
    interactables.push({ id: 'ch5_pa2', type: 'speaker', label: 'قطع بلندگوی سالن شرقی', x: 8.2, y: 1.5, z: -9.2, radius: 2.8, done: done.has('ch5_pa2'), prop: pa2 });

    // Choice 2: Pariya
    addNPC(interactables, engine, 'pariya_ch5', -1.2, 10.0, Math.PI * 0.2, { coat: [0.30, 0.20, 0.28], hair: [0.10, 0.08, 0.09], accent: [0.92, 0.74, 0.24] });

    // Uncle Rahman full battery gift under bench if donatedCoin!
    if (save.dialogFlags && save.dialogFlags.donatedCoin) {
      addPickup(interactables, engine, collected, 'pickup_rahman_battery', 'battery', 3.2, 0.22, 8.2, 'باتری هدیه عمو رحمان (زیر نیمکت)', [1.0, 0.85, 0.35]);
    }

    // 3 Keepsakes for Niki
    addPickup(interactables, engine, collected, 'pickup_ch5_lavashak', 'lavashak', -4.2, 1.0, 3.3, 'برداشتن لواشک نیکی', [0.95, 0.32, 0.44]);
    addPickup(interactables, engine, collected, 'pickup_ch5_photo', 'photo', -2.6, 1.0, -2.5, 'برداشتن عکس قدیمی آراد و نیکی', [1.0, 0.88, 0.62]);
    addPickup(interactables, engine, collected, 'pickup_ch5_can', 'can_item', 1.8, 0.16, 4.5, 'برداشتن قوطی بازی بچگی', [0.88, 0.92, 1.0]);

    addLocker(interactables, engine, colliders, 'locker_ch5_1', 8.8, 7.5, -Math.PI / 2);
    addLocker(interactables, engine, colliders, 'locker_ch5_2', -8.8, -10.5, Math.PI / 2);
    addStorageCrate(interactables, engine, colliders, 'stash_ch5', 2.4, 9.8);

    interactables.push({ id: 'ch5_signal', type: 'puzzle', puzzleType: 'signal', label: 'همگام‌سازی سیگنال ایستگاه صفر', x: -3.5, y: 1.25, z: -2.0, radius: 2.8 });
    addPickup(interactables, engine, collected, 'pickup_master_card', 'master_card', -4.8, 1.0, 3.3, 'برداشتن کارت مستر اتاق فرمان', [0.95, 0.78, 0.24]);
    addPickup(interactables, engine, collected, 'pickup_ch5_battery', 'battery', 2.2, 0.18, 8.2, 'برداشتن باتری لیتیومی', [0.35, 1.0, 0.55]);
    addPickup(interactables, engine, collected, 'pickup_ch5_medkit', 'medkit', -1.8, 0.18, 8.2, 'برداشتن جعبه کمک‌های اولیه', [1.0, 0.3, 0.3]);
    addTape(interactables, engine, save, 'tape_ch5', -2.6, 1.0, 3.3);
    const anomalies = addAnomalies(engine, 5, save);

    addDoor(interactables, engine, colliders, unlocked, {
      id: 'door_to_final_ch6', x: 0, z: -13.3, sx: 2.8, sy: 3.1, sz: 0.35,
      label: 'ورود به آخرین ایستگاه', requiresItem: 'master_card', requiresPuzzle: 'ch5_signal',
      nextChapter: 6, lockedMsg: 'نیازمند کارت مستر و همگام‌سازی سیگنال است.'
    });

    engine.setParticles({ minX: -8, maxX: 8, minY: 0.2, maxY: 4.5, minZ: -12, maxZ: 12, color: [0.35, 0.88, 1.0], size: 2.6 }, 125);
    return {
      colliders, interactables, anomalies,
      coldBreath: true,
      spawn: { x: 0, y: 0, z: 11.4, yaw: 0 },
      objective: '۳ یادگاری نیکی را جمع کنید، با پریا حرف بزنید و سیگنال را همگام کنید.',
      surface: 'wet',
      enemyConfig: {
        start: [1.5, 0, -8.5],
        waypoints: [[1.5, -8.5], [1.5, 4.5], [-6.2, 4.5], [-6.2, -8.5]],
        patrolSpeed: 1.92,
        chaseSpeed: 3.45
      },
      introSubtitle: 'آراد: «یادگاری‌های نیکی اینجاست... اگه قوطی رو پرتاب کنم شاید یادش بیاد.»'
    };
  }

  /* CHAPTER 6: THE LAST STATION («آخرین ایستگاه») — 3 Power Sources, Dr. Sadr, Choice 3 & 2 Endings */
  function buildChapter6(engine, save) {
    engine.clearScene();
    const colliders = [];
    const interactables = [];
    const done = new Set(save.completedPuzzles || []);
    const P = global.Props3D;

    engine.fogColor = [0.022, 0.032, 0.068];
    engine.fogDensity = 0.038;
    engine.ambient = [0.16, 0.22, 0.34];

    addBox(engine, colliders, 0, -0.1, -3, 18, 0.2, 42, { tex: 'labFloor', uvScale: [7, 14], specPower: 64, specStrength: 0.88 }, false);
    addBox(engine, colliders, 0, 5.4, -3, 18, 0.4, 42, { tex: 'concrete', color: [0.22, 0.25, 0.32] }, false);
    addBox(engine, colliders, -8.8, 2.7, -3, 0.5, 5.6, 42, { tex: 'labWall', uvScale: [12, 2] }, true);
    addBox(engine, colliders, 8.8, 2.7, -3, 0.5, 5.6, 42, { tex: 'labWall', uvScale: [12, 2] }, true);
    addBox(engine, colliders, 0, 2.7, 17.5, 18, 5.6, 0.5, { tex: 'blastDoor' }, true);
    addBox(engine, colliders, 0, 2.7, -23.5, 18, 5.6, 0.5, { tex: 'monolith', color: [0.4, 0.42, 0.5] }, true);

    P.addOverheadPipes(engine, -6.2, 4.8, -22, 16, 2);
    P.addOverheadPipes(engine, 6.2, 4.8, -22, 16, 2);

    addBox(engine, colliders, 0, 0.5, 8.0, 5.4, 0.95, 1.4, { tex: 'trainSteel', color: [0.24, 0.28, 0.34] }, true, false);
    addShadowBlob(engine, 0, 8.0, 6.4, 2.3, 0.72);
    [-6.5, -3.5, 3.5, 6.5].forEach((mx) => {
      engine.addMesh({ geo: 'box', tex: mx > 5 ? 'monitorWarn' : 'monitorBlue', pos: [mx, 2.3, 11.2], scale: [2.2, 1.35, 0.14], emissive: mx > 5 ? [0.75, 0.28, 0.05] : [0.25, 0.65, 0.95], unlit: true });
    });
    engine.addLight({ pos: [0, 2.8, 8.0], color: [0.25, 0.75, 1.0], range: 14 });
    engine.addLight({ pos: [6.2, 2.6, 10.5], color: [1.0, 0.6, 0.18], range: 7.5 });

    addBox(engine, colliders, -5.8, 2.7, 1.5, 6.2, 5.4, 0.6, { tex: 'labWall' }, true);
    addBox(engine, colliders, 5.8, 2.7, 1.5, 6.2, 5.4, 0.6, { tex: 'labWall' }, true);
    addStorageCrate(interactables, engine, colliders, 'stash_ch6', 5.2, 6.8);

    // Dr. Mahtab Sadr revealing 8yo Amir
    addNPC(interactables, engine, 'sadr_ch6', -3.6, 6.8, Math.PI * 0.65, { coat: [0.84, 0.88, 0.92], accent: [0.22, 0.62, 0.86], hair: [0.16, 0.10, 0.08] });

    // 3 Device Power Sources to shut down
    addWallSwitch(interactables, engine, done, 'ch6_src1', -8.4, 1.5, -5.5, Math.PI / 2, 'خاموش کردن منبع تغذیه ۱ (غرب)');
    addWallSwitch(interactables, engine, done, 'ch6_src2', 8.4, 1.5, -5.5, -Math.PI / 2, 'خاموش کردن منبع تغذیه ۲ (شرق)');
    addWallSwitch(interactables, engine, done, 'ch6_src3', 0.0, 1.5, 7.2, Math.PI, 'خاموش کردن منبع اصلی کنترل (۳)');

    // Core Device / Containment Pillar
    addBox(engine, colliders, 0, 0.35, -13.5, 5.8, 0.7, 5.8, { tex: 'concrete', color: [0.22, 0.24, 0.3] }, true);
    addShadowBlob(engine, 0, -13.5, 7.6, 7.6, 0.72);
    [[-4.4, -15.5, 0.18], [4.4, -15.5, -0.18], [-4.8, -10.8, 0.14], [4.8, -10.8, -0.14]].forEach(([px, pz, tilt]) => {
      engine.addMesh({ geo: 'box', tex: 'monolith', pos: [px, 2.7, pz], scale: [0.85, 5.4, 0.85], rot: [0, 0, tilt], color: [0.34, 0.36, 0.44], specPower: 54, specStrength: 0.75 });
    });
    engine.addMesh({
      geo: 'box', tex: 'monolith', pos: [0, 2.9, -13.5], scale: [2.3, 4.9, 1.6],
      emissive: [0.85, 0.08, 0.12], specPower: 64, specStrength: 0.9,
      update: (m, t) => {
        const p = 0.72 + 0.32 * Math.sin(t * 2.1);
        m.emissive[0] = 0.95 * p; m.emissive[1] = 0.08 * p; m.emissive[2] = 0.16 * p;
      }
    });
    engine.addLight({ pos: [0, 3.0, -11.5], color: [1.0, 0.14, 0.22], range: 16, pulse: 2.0 });

    // Golden Dawn Escape Portal hint
    engine.addMesh({ geo: 'box', tex: 'dawnExit', pos: [-8.3, 1.9, -12.0], scale: [2.6, 3.1, 0.16], rot: [0, Math.PI / 2, 0], emissive: [1.0, 0.65, 0.25], unlit: true });
    engine.addLight({ pos: [-6.6, 2.2, -12.0], color: [1.0, 0.7, 0.32], range: 11 });

    // Final encounter trigger with Niki (Choice 3!)
    interactables.push({
      id: 'ch6_final_choice', type: 'final_choice',
      label: 'رویارویی با نیکی — چراغ‌قوه را خاموش کن و سه تا ضربه بزن',
      x: 0, y: 1.5, z: -10.4, radius: 4.0,
      requiresAllPuzzles: ['ch6_src1', 'ch6_src2', 'ch6_src3']
    });

    const anomalies = addAnomalies(engine, 6, save);
    engine.setParticles({ minX: -7.5, maxX: 7.5, minY: 0.2, maxY: 5.0, minZ: -20, maxZ: 15, color: [0.95, 0.25, 0.32], size: 3.2 }, 150);
    return {
      colliders, interactables, anomalies,
      coldBreath: true,
      spawn: { x: 0, y: 0, z: 14.5, yaw: 0 },
      objective: 'با دکتر صدر حرف بزنید، ۳ منبع تغذیه دستگاه را خاموش کنید و پیش نیکی بروید.',
      surface: 'wet',
      enemyConfig: {
        start: [3.2, 0, -10.5],
        waypoints: [[3.2, -10.5], [-3.2, -10.5], [-3.2, -2.5], [3.2, -2.5]],
        patrolSpeed: 1.85,
        chaseSpeed: 3.55
      },
      cutscene: {
        id: 'cs_ch6_monolith',
        duration: 5.0,
        from: [0, 2.3, 1.0, 0, 2.8, -13.5],
        to: [2.8, 2.5, -5.5, 0, 2.8, -13.5],
        speaker: 'آراد',
        text: '«دستگاه هنوز روشنه... نیکی اون‌جا ایستاده. اگه سه منبع برق رو خاموش کنم می‌تونم باهاش حرف بزنم.»'
      },
      introSubtitle: 'آراد: «این آخرین ایستگاهه... دیگه فرار نمی‌کنم.»'
    };
  }

  /* ENDING A SCENE: «سحر» (Dawn) — Warm sunrise platform & 3 lavashak! */
  function buildEndingAScene(engine) {
    engine.clearScene();
    const P = global.Props3D;
    engine.fogColor = [0.28, 0.17, 0.09];
    engine.fogDensity = 0.028;
    engine.ambient = [0.62, 0.42, 0.26];
    addBox(engine, null, 0, -0.1, 0, 10, 0.2, 46, { tex: 'wetTile', uvScale: [4, 16], specPower: 60, specStrength: 0.9, color: [1.0, 0.88, 0.68] }, false);
    addBox(engine, null, -4.8, 2.5, 0, 0.6, 5.2, 46, { tex: 'tunnelWall', color: [0.85, 0.68, 0.5] }, false);
    addBox(engine, null, 4.8, 2.5, 0, 0.6, 5.2, 46, { tex: 'tunnelWall', color: [0.85, 0.68, 0.5] }, false);
    addBox(engine, null, 0, 5.1, 0, 10, 0.5, 46, { tex: 'tunnelWall', color: [0.7, 0.55, 0.4] }, false);
    engine.addMesh({ geo: 'plane', tex: 'dawnExit', pos: [0, 2.4, -22], scale: [10, 5.2, 1], emissive: [1.35, 0.94, 0.50], unlit: true });
    engine.addLight({ pos: [0, 2.5, -18], color: [1.0, 0.82, 0.46], range: 30 });
    // Sunlit bench holding 3 lavashak packets!
    addBox(engine, null, 1.4, 0.42, -5.0, 1.0, 0.12, 2.4, { tex: 'woodCounter', color: [0.68, 0.48, 0.30] }, false);
    P.createPickupModel(engine, 'lavashak', 1.25, 0.52, -4.6);
    P.createPickupModel(engine, 'lavashak', 1.45, 0.52, -5.0);
    P.createPickupModel(engine, 'lavashak', 1.25, 0.52, -5.4);
    engine.setParticles({ minX: -4, maxX: 4, minY: 0.2, maxY: 4.5, minZ: -20, maxZ: 12, color: [1.0, 0.86, 0.54], size: 3.0 }, 110);
  }

  /* ENDING B SCENE: «قطار بعدی» (Next Train) — Closed train door, Niki outside behind kiosk */
  function buildEndingBScene(engine) {
    engine.clearScene();
    engine.fogColor = [0.025, 0.028, 0.062];
    engine.fogDensity = 0.036;
    engine.ambient = [0.20, 0.20, 0.34];
    addBox(engine, null, 0, -0.1, 0, 16, 0.2, 24, { tex: 'trainFloor', uvScale: [6, 8], color: [0.5, 0.55, 0.7] }, false);
    // Closed train door & glass
    addBox(engine, null, -3.2, 1.8, -4, 4.0, 3.6, 0.25, { tex: 'blastDoor' }, false);
    addBox(engine, null, 3.2, 1.8, -4, 4.0, 3.6, 0.25, { tex: 'blastDoor' }, false);
    engine.addMesh({ geo: 'plane', tex: 'glassPanel', pos: [0, 1.8, -4.0], scale: [2.5, 2.8, 1], alpha: 0.48, unlit: true });
    // Silhouette with torn yellow backpack behind the kiosk glass!
    engine.addMesh({ geo: 'cyl', tex: 'clothDark', pos: [0.1, 1.1, -8.5], scale: [0.46, 1.9, 0.36], color: [0.10, 0.12, 0.18] });
    engine.addMesh({ geo: 'sphere', tex: 'yellowPack', pos: [-0.08, 1.48, -8.65], scale: [0.28, 0.34, 0.18], emissive: [0.25, 0.19, 0.02] });
    engine.addLight({ pos: [0, 2.2, -7.2], color: [0.95, 0.28, 0.26], range: 12, pulse: 2.0 });
    engine.setParticles({ minX: -6, maxX: 6, minY: 0.2, maxY: 4.5, minZ: -10, maxZ: 6, color: [0.7, 0.75, 0.95], size: 2.6 }, 90);
  }

  const CHAPTER_META = [
    { num: 1, title: 'آخرین قطار', fa: 'THE LAST TRAIN', mood: 'train', build: buildChapter1 },
    { num: 2, title: 'شب بارانی', fa: 'RAINY NIGHT', mood: 'street', build: buildChapter2 },
    { num: 3, title: 'تونل', fa: 'THE TUNNEL', mood: 'tunnel', build: buildChapter3 },
    { num: 4, title: 'بایگانی', fa: 'THE ARCHIVE', mood: 'building', build: buildChapter4 },
    { num: 5, title: 'راه ایستگاه صفر', fa: 'ROAD TO STATION ZERO', mood: 'lab', build: buildChapter5 },
    { num: 6, title: 'آخرین ایستگاه', fa: 'THE LAST STATION', mood: 'final', build: buildChapter6 }
  ];

  global.Levels = { ITEMS, CHAPTER_META, buildMenuScene, buildEndingAScene, buildEndingBScene };
})(window);
