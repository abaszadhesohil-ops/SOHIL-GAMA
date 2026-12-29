/* THE LAST STATION - 6 Interconnected Survival-Horror Chapters, Street/Shop/Building/Metro/Tunnel/Lab & Two Endings */
(function (global) {
  'use strict';

  /* Full Item Catalog with categories, inspection clues, and persistent combine/use metadata */
  const ITEMS = {
    flashlight: {
      id: 'flashlight', name: 'چراغ‌قوه تاکتیکی', en: 'Tactical Flashlight', category: 'tool',
      desc: 'چراغ LED آلومینیومی مقاوم در برابر آب با سه سطح روشنایی.',
      examine: 'روی بدنه فلزی‌اش شماره سریال ۰۹-تهران حک شده. باتری آن قابل تعویض است.',
      usable: false
    },
    battery: {
      id: 'battery', name: 'باتری لیتیومی ۳۴۰۰', en: 'Li-Ion Battery Cell', category: 'consumable',
      desc: 'شارژ چراغ‌قوه را ۵۵ درصد بازیابی می‌کند.',
      examine: 'سلول لیتیوم-یون ۳.۷ ولت با نوار مسی. قطب مثبت آن هنوز بدون زنگ‌زدگی است.',
      usable: true
    },
    medkit: {
      id: 'medkit', name: 'جعبه کمک‌های اولیه', en: 'First Aid Kit', category: 'consumable',
      desc: 'استرس را کم کرده و دید و ضربان قلب آراد را آرام می‌کند.',
      examine: 'کیف فلزی قرمز با دو قفل کرومی. داخلش باند استریل و آمپول آرام‌بخش دارد.',
      usable: true
    },
    train_key: {
      id: 'train_key', name: 'کلید اضطراری قطار', en: 'Train Cab Key', category: 'story',
      desc: 'کلید برنجی برای باز کردن درِ کابین جلو به سمت خیابان ایستگاه صفر.',
      examine: 'کلید برنجی سنگین با دندانه‌های عمیق. روی دسته حک شده: «کابین ۰ — خط متروکه».',
      usable: false
    },
    shop_key: {
      id: 'shop_key', name: 'کلید انبار سوپرمارکت', en: 'Storage Room Key', category: 'story',
      desc: 'درِ انبار پشتی سوپرمارکت شبانه سپهر را باز می‌کند.',
      examine: 'کلید نقره‌ای با برچسب پلاستیکی آبی: «انبار پشت — فقط پرسنل».',
      usable: false
    },
    alpha_card: {
      id: 'alpha_card', name: 'کارت دسترسی آلفا', en: 'Alpha Keycard', category: 'story',
      desc: 'اجازه ورود به درِ امنیتی بخش مترو و ساختمان تحقیقاتی را می‌دهد.',
      examine: 'کارت PVC امنیتی با تراشه طلایی EMV و نوار مغناطیسی. نام دارنده پاک شده است.',
      usable: false
    },
    apt_key: {
      id: 'apt_key', name: 'کلید بایگانی ساختمان', en: 'Archive Vault Key', category: 'story',
      desc: 'قفل بایگانی اسناد محرمانه در ساختمان اداری را باز می‌کند.',
      examine: 'کلید برنجی کهنه با ردّ روغن سیاه روی شیارهایش.',
      usable: false
    },
    fuse_core: {
      id: 'fuse_core', name: 'فیوز مرکزی', en: 'HV Fuse Core', category: 'component',
      desc: 'فیوز صنعتی فشار قوی. قابل ترکیب با سیم‌پیچ رله است.',
      examine: 'محفظه شیشه‌ای با دو سر برنجی. رشته داخلی سالم است و آماده ترکیب با رله است.',
      usable: false
    },
    relay_coil: {
      id: 'relay_coil', name: 'سیم‌پیچ رله', en: 'Copper Relay Coil', category: 'component',
      desc: 'با فیوز مرکزی ترکیب می‌شود تا سلول انرژی بسازد.',
      examine: 'بیش از صد دور سیم مسی لاک‌دار روی هسته آهنی. کاملاً منطبق با فیوز مرکزی.',
      usable: false
    },
    power_cell: {
      id: 'power_cell', name: 'سلول انرژی شارژشده', en: 'Charged Power Cell', category: 'story',
      desc: 'ساخته‌شده از ترکیب فیوز مرکزی و سیم‌پیچ رله.',
      examine: 'سلول آبی‌رنگ درخشان با ولتاژ پایدار. مدارهای قدیمی پروژه آستانه را تغذیه می‌کند.',
      usable: false
    },
    master_card: {
      id: 'master_card', name: 'کارت مستر مدیر', en: 'Director Master Card', category: 'story',
      desc: 'درِ آسانسور اتاق کنترل آخرین ایستگاه را باز می‌کند.',
      examine: 'کارت طلایی سطح ۵ با امضای دیجیتال دکتر فرهادی. کلید ورود به هسته اصلی.',
      usable: false
    },
    signal_note: {
      id: 'signal_note', name: 'گزارش فنی تونل ۱۳', en: 'Tunnel 13 Tech Report', category: 'story',
      desc: 'یادداشت پاره‌شده: «رمز صفحه‌کلید امنیتی روی عدد 4-1-3 تنظیم شده است.»',
      examine: 'روی کاغذ نم‌کشیده با خودکار قرمز خط‌کشی شده: رمز = ۴۱۳. «صدای دویدن سوژه ۰۹ را تحریک می‌کند.»',
      usable: false
    },
    lab_dossier: {
      id: 'lab_dossier', name: 'پرونده پروژه آستانه', en: 'Threshold Dossier', category: 'story',
      desc: 'گزارش واقعی درباره منولیت و سوژه ۰۹ در آزمایشگاه مخفی.',
      examine: 'سوژه ۰۹ داخل مخزن سوخت زیستی برای مهار رزونانس منولیت نگهداری می‌شد تا اینکه برق قطع شد.',
      usable: false
    }
  };

  /* Helpers */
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
        color, alpha: 0.20, unlit: true, additive: true, doubleSided: true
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

  /* Uses real multi-part Props3D manufactured objects + persistent collectedPickups check */
  function addPickup(interactables, engine, collectedSet, id, itemId, x, y, z, label, color) {
    if (collectedSet.has(id)) return null;
    const propGroup = global.Props3D.createPickupModel(engine, itemId, x, y, z);
    const light = engine.addLight({
      pos: [x, y + 0.34, z],
      color: color || [0.45, 0.85, 1.0],
      range: 2.9, pulse: 2.4
    });
    const obj = {
      id, type: 'pickup', itemId,
      label: label || `برداشتن ${ITEMS[itemId].name}`,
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
    const light = engine.addLight({ pos: [x, y + 0.3, z], color: [1.0, 0.72, 0.28], range: 2.4, pulse: 3.1 });
    const obj = {
      id: tapeId, type: 'tape', tapeId,
      label: `برداشتن ${info.title}`,
      x, y, z, radius: 2.5,
      propGroup, light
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
      active: false,
      z: -60,
      speed: 28,
      trigger() {
        this.active = true;
        this.z = -58;
        body.visible = true; headL.visible = true; headR.visible = true;
        light.enabled = true;
      },
      update(dt) {
        if (!this.active) return false;
        this.z += this.speed * dt;
        body.pos[2] = this.z;
        headL.pos[2] = this.z + 11.2;
        headR.pos[2] = this.z + 11.2;
        light.pos[2] = this.z + 11.4;
        if (this.z > 58) {
          this.active = false;
          body.visible = false; headL.visible = false; headR.visible = false;
          light.enabled = false;
        }
        return this.active;
      }
    };
  }

  /* Reusable Metro Station Platform builder (used in Chapter 3 & menu fallback) */
  function buildStationGeometry(engine, colliders, withPlayerProps, save) {
    engine.fogColor = [0.025, 0.04, 0.072];
    engine.fogDensity = 0.046;
    engine.ambient = [0.16, 0.22, 0.30];

    addBox(engine, colliders, 0, -0.1, 0, 16, 0.2, 40, { tex: 'wetTile', uvScale: [6, 14], specPower: 52, specStrength: 0.78, color: [0.88, 0.93, 1.0] }, false);
    addBox(engine, colliders, -7.8, -0.95, 0, 6.2, 0.2, 42, { tex: 'concrete', uvScale: [3, 14], color: [0.35, 0.36, 0.4], specStrength: 0.3 }, false);
    addBox(engine, null, -6.2, -0.8, 0, 0.12, 0.12, 40, { tex: 'trainSteel', color: [0.7, 0.72, 0.76], specPower: 64, specStrength: 0.9 }, false);
    addBox(engine, null, -4.8, -0.8, 0, 0.12, 0.12, 40, { tex: 'trainSteel', color: [0.7, 0.72, 0.76], specPower: 64, specStrength: 0.9 }, false);
    addBox(engine, colliders, -6.2, 1.15, 2, 3.0, 2.85, 26, { tex: 'trainSteel', uvScale: [1, 6], color: [0.46, 0.56, 0.72], specPower: 48, specStrength: 0.72 }, true);
    for (let wz = -9; wz <= 13; wz += 3.6) {
      engine.addMesh({ geo: 'box', tex: 'white', pos: [-4.68, 1.55, wz], scale: [0.06, 1.0, 2.1], color: [1.0, 0.72, 0.34], emissive: [1.1, 0.72, 0.28], unlit: true });
    }
    engine.addMesh({ geo: 'sphere', tex: 'white', pos: [-6.8, 0.8, -11.05], scale: [0.28, 0.28, 0.12], emissive: [2.4, 0.22, 0.16], unlit: true });
    engine.addMesh({ geo: 'sphere', tex: 'white', pos: [-5.6, 0.8, -11.05], scale: [0.28, 0.28, 0.12], emissive: [2.4, 0.22, 0.16], unlit: true });
    engine.addLight({ pos: [-6.2, 1.0, -11.8], color: [1.0, 0.22, 0.16], range: 9, pulse: 1.5 });
    engine.addMesh({ geo: 'box', tex: 'kerbIR', pos: [-4.22, 0.025, 0], scale: [39.0, 0.05, 0.42], rot: [0, Math.PI / 2, 0], uvScale: [13, 1], specPower: 34, specStrength: 0.4 });
    colliders.push({ minX: -4.8, maxX: -4.05, minY: 0, maxY: 2.5, minZ: -20, maxZ: 20, enabled: true, blocksSight: false });

    addBox(engine, colliders, 7.6, 2.6, 0, 0.5, 5.4, 40, { tex: 'tilePersian', uvScale: [10, 2], color: [0.84, 0.90, 0.96], specPower: 46, specStrength: 0.58 }, true);
    addBox(engine, colliders, -9.8, 2.6, 0, 0.5, 5.4, 40, { tex: 'tilePersian', uvScale: [10, 2], color: [0.64, 0.72, 0.80], specPower: 40, specStrength: 0.45 }, true);
    addBox(engine, colliders, 0, 5.1, 0, 20, 0.4, 40, { tex: 'ceilingGrate', uvScale: [7, 14], color: [0.68, 0.74, 0.84], specStrength: 0.28 }, false);
    addBox(engine, colliders, 0, 2.6, 19.5, 20, 5.4, 0.6, { tex: 'tilePersian', uvScale: [6, 2], color: [0.76, 0.82, 0.90] }, true);
    addBox(engine, colliders, 0, 2.6, -19.5, 20, 5.4, 0.6, { tex: 'tilePersian', uvScale: [6, 2], color: [0.76, 0.82, 0.90] }, true);

    [[-1.2, 4.2, 2.2], [2.0, -2.5, 2.6], [-0.4, -12.0, 2.4], [1.6, 11.4, 2.0]].forEach(([dx, dz, ds]) => {
      engine.addMesh({ geo: 'plane', tex: 'debrisDecal', pos: [dx, 0.015, dz], scale: [ds, ds, 1], rot: [-Math.PI / 2, 0, dx], alpha: 0.85 });
    });

    for (let pz = -12; pz <= 12; pz += 8) {
      addBox(engine, colliders, 0.9, 2.5, pz, 0.65, 5.0, 0.65, { tex: 'tilePersian', uvScale: [1, 2], color: [0.80, 0.86, 0.92] }, true);
      addShadowBlob(engine, 0.9, pz, 1.55, 1.55, 0.66);
      addCeilingLight(engine, 0.0, 4.75, pz, [0.55, 0.80, 1.0], 13.5, pz === -4 ? 0.82 : 0.0);
    }
    for (let bz = -16; bz <= 16; bz += 8) {
      addBox(engine, null, 0, 4.84, bz, 17.6, 0.32, 0.42, { tex: 'trainSteel', color: [0.28, 0.32, 0.38] }, false);
    }
    addBox(engine, null, -0.5, 3.35, -3.6, 2.6, 0.82, 0.18, { tex: 'metroSign', emissive: [0.42, 0.32, 0.12] }, false);
    addBox(engine, null, -0.5, 3.35, 6.2, 2.6, 0.82, 0.18, { tex: 'metroSign', emissive: [0.38, 0.28, 0.1] }, false);
    engine.addMesh({ geo: 'box', tex: 'tehranSign', pos: [2.4, 3.45, -10.5], scale: [3.2, 0.8, 0.14], emissive: [0.16, 0.26, 0.42] });
    engine.addMesh({ geo: 'box', tex: 'metroMapIR', pos: [7.26, 2.25, -1.2], scale: [3.2, 1.6, 0.12], rot: [0, -Math.PI / 2, 0], emissive: [0.22, 0.26, 0.32] });
    engine.addLight({ pos: [6.4, 2.25, -1.2], color: [0.55, 0.78, 1.0], range: 5.5 });
    engine.addMesh({ geo: 'box', tex: 'posterIR', pos: [7.27, 1.88, -9.2], scale: [1.18, 2.15, 0.08], rot: [0, -Math.PI / 2, 0] });

    // Authentic Octagonal Iranian Sadagheh Box (صندوق صدقه کمیته امداد)
    global.Props3D.addSadaghehBox(engine, colliders, 2.35, 5.8, Math.PI);
    engine.addLight({ pos: [2.35, 2.15, 6.45], color: [1.0, 0.82, 0.48], range: 4.8 });
    // Overhead industrial cable conduits running along metro station ceiling
    engine.addMesh({ geo: 'cyl', tex: 'rustPipe', pos: [-3.1, 4.58, 0], scale: [0.14, 38.0, 0.14], rot: [Math.PI / 2, 0, 0], color: [0.42, 0.36, 0.32] });
    engine.addMesh({ geo: 'cyl', tex: 'trainSteel', pos: [3.2, 4.62, 0], scale: [0.10, 38.0, 0.10], rot: [Math.PI / 2, 0, 0], color: [0.32, 0.36, 0.42] });
    engine.addMesh({ geo: 'cyl', tex: 'rustPipe', pos: [7.2, 3.85, 0], scale: [0.12, 38.0, 0.12], rot: [Math.PI / 2, 0, 0], color: [0.38, 0.32, 0.28] });

    [-13.5, 1.5, 13.5].forEach((bz) => {
      addBox(engine, colliders, -3.55, 0.42, bz, 0.18, 0.84, 0.18, { tex: 'kerbIR', uvScale: [1, 2] }, true, false);
    });
    [-8, 0, 8].forEach((bz) => {
      addBox(engine, colliders, -1.8, 0.42, bz, 0.85, 0.12, 2.2, { tex: 'trainSteel', color: [0.22, 0.24, 0.28] }, true, false);
      addBox(engine, null, -1.8, 0.82, bz, 0.12, 0.72, 2.2, { tex: 'trainSteel', color: [0.22, 0.24, 0.28] }, false);
      addShadowBlob(engine, -1.8, bz, 1.55, 2.85, 0.70);
    });
    addBox(engine, colliders, -1.8, 0.45, -10.0, 0.48, 0.9, 0.48, { tex: 'trainSteel', color: [0.18, 0.36, 0.26] }, true, false);
    addShadowBlob(engine, -1.8, -10.0, 1.0, 1.0, 0.70);

    addBox(engine, colliders, 3.6, 2.5, 7.0, 0.35, 5.0, 10.0, { tex: 'labWall', color: [0.7, 0.74, 0.8] }, true);
    addBox(engine, colliders, 5.6, 2.5, 12.0, 4.0, 5.0, 0.35, { tex: 'labWall' }, true);
    addBox(engine, colliders, 6.2, 2.5, 2.0, 2.5, 5.0, 0.35, { tex: 'labWall' }, true);
    engine.addMesh({ geo: 'box', tex: 'vendingIR', pos: [3.22, 1.06, 8.6], scale: [1.05, 2.1, 0.42], rot: [0, -Math.PI / 2, 0], emissive: [0.12, 0.28, 0.38] });
    addShadowBlob(engine, 3.15, 8.6, 1.05, 1.6, 0.74);
    colliders.push({ minX: 3.0, maxX: 3.45, minY: 0, maxY: 2.2, minZ: 8.05, maxZ: 9.15, enabled: true, blocksSight: false });
    engine.addLight({ pos: [2.5, 1.5, 8.6], color: [0.32, 0.86, 1.0], range: 4.5 });

    engine.addLight({ pos: [4.2, 3.2, -12], color: [1.0, 0.68, 0.30], range: 11, flicker: 0.15 });
    engine.addLight({ pos: [4.2, 3.2, 10], color: [0.45, 0.75, 1.0], range: 11 });
    engine.setParticles({ minX: -4, maxX: 7, minY: 0.2, maxY: 4.6, minZ: -17, maxZ: 17, color: [0.65, 0.82, 1.0], size: 2.8 }, 110);

    if (!withPlayerProps) return { interactables: [], enemyConfig: null };

    const interactables = [];
    const collected = new Set(save.collectedPickups || []);
    const unlocked = new Set(save.unlockedDoors || []);

    // Electrical breaker panel
    addBox(engine, colliders, 6.95, 1.45, 7.2, 0.45, 1.15, 0.95, {
      tex: 'elecPanel', emissive: save.completedPuzzles.includes('ch3_breaker') ? [0.1, 0.4, 0.18] : [0.35, 0.18, 0.05]
    }, true);
    interactables.push({ id: 'ch3_breaker', type: 'puzzle', puzzleType: 'breaker', label: 'وصل کردن برق اضطراری', x: 6.5, y: 1.4, z: 7.2, radius: 2.6 });

    // Security desk + tea flask + pickups
    addBox(engine, colliders, 5.5, 0.52, -4.5, 1.4, 1.0, 2.2, { tex: 'trainSteel', color: [0.3, 0.34, 0.4] }, true, false);
    addShadowBlob(engine, 5.5, -4.5, 2.25, 3.05, 0.72);
    engine.addMesh({ geo: 'cyl', tex: 'white', pos: [5.78, 1.18, -3.72], scale: [0.11, 0.32, 0.11], color: [0.72, 0.14, 0.14] });
    engine.addMesh({ geo: 'cyl', tex: 'white', pos: [5.78, 1.36, -3.72], scale: [0.09, 0.06, 0.09], color: [0.85, 0.85, 0.88] });
    addPickup(interactables, engine, collected, 'pickup_ch3_battery', 'battery', 5.3, 1.06, -5.0, 'برداشتن باتری لیتیومی', [0.35, 1.0, 0.55]);
    addPickup(interactables, engine, collected, 'pickup_fuse_core', 'fuse_core', 6.1, 1.06, 10.6, 'برداشتن فیوز مرکزی', [1.0, 0.72, 0.25]);
    addPickup(interactables, engine, collected, 'pickup_ch3_medkit', 'medkit', -1.8, 0.50, 8.0, 'برداشتن جعبه کمک‌های اولیه', [1.0, 0.3, 0.3]);
    addTape(interactables, engine, save, 'tape_ch3', 5.8, 1.06, -3.5);
    const anomalies = addAnomalies(engine, 3, save);
    const ghostTrain = createGhostTrain(engine);

    // NPC: Retired station guard Mr. Karimi
    addNPC(interactables, engine, 'karimi_ch3', 4.6, 0.2, -1.6, { style: 'guard', coat: [0.18, 0.26, 0.38], hatColor: [0.12, 0.18, 0.28], accent: [0.88, 0.72, 0.26] });

    // Storage crate & hiding lockers
    addStorageCrate(interactables, engine, colliders, 'stash_ch3', 5.4, 9.6);
    addLocker(interactables, engine, colliders, 'locker_ch3_a', 6.8, -11.5, -Math.PI / 2);
    addLocker(interactables, engine, colliders, 'locker_ch3_b', 6.8, -1.5, -Math.PI / 2);
    // Extra safe hiding point near the spawn so first-time players can learn the stealth loop.
    addLocker(interactables, engine, colliders, 'locker_ch3_c', 6.8, 13.0, -Math.PI / 2);

    interactables.push({ id: 'sadagheh_ch3', type: 'coinbox', label: 'انداختن سکه در صندوق صدقه', x: 2.35, y: 1.18, z: 5.8, radius: 2.6 });
    interactables.push({
      id: 'vending_ch3', type: 'note', label: 'بررسی دستگاه شارژ کارت بلیت', x: 2.8, y: 1.1, z: 8.6, radius: 2.4,
      title: 'دستگاه شارژ کارت بلیت مترو',
      body: 'صفحه‌نمایش چشمک می‌زند:\n«خطا در ارتباط با شبکه متروی تهران\nآخرین تراکنش: کارت آراد — ایستگاه صفر — ۰۳:۱۷ بامداد\nهشدار: سوژه ۰۹ خارج از محفظه مهار است.»'
    });
    engine.addMesh({ geo: 'box', tex: 'notePaper', pos: [-1.8, 0.50, -8.0], scale: [0.26, 0.02, 0.34], rot: [0, 0.25, 0], color: [0.95, 0.9, 0.78] });
    interactables.push({
      id: 'note_ch3_shift', type: 'note', label: 'خواندن گزارش شیفت شب', x: -1.8, y: 0.7, z: -8.0, radius: 2.4,
      title: 'گزارش شیفت نگهبانی — ۰۲:۵۵',
      body: '«صدای کشیده‌شدن یک بشکه سنگین روی ریل غربی قطع نمی‌شود. وقتی برق سکو می‌پرد، این موجود تنها به صدا و نور مستقیم واکنش نشان می‌دهد. برای فرار از جلوی چشمش در کمدهای انتهای سالن پنهان شوید.»'
    });

    // Exit door to Chapter 4: Abandoned Building & Research Annex
    addBox(engine, null, 1.8, 3.6, -18.9, 2.8, 0.7, 0.16, { tex: 'tunnelSign', emissive: [0.22, 0.22, 0.22] }, false);
    addDoor(interactables, engine, colliders, unlocked, {
      id: 'door_to_building', x: 1.8, z: -18.7, sx: 2.5, sy: 3.1, sz: 0.3,
      label: 'ورود به ساختمان اداری و بایگانی', requiresItem: 'alpha_card', requiresPuzzle: 'ch3_breaker',
      nextChapter: 4, lockedMsg: 'قفل است! ابتدا برق را وصل کنید و کارت دسترسی آلفا را از سوپرمارکت/انبار داشته باشید.'
    });

    return {
      interactables,
      anomalies,
      ghostTrain,
      spawn: { x: 0.2, y: 0, z: 14.5, yaw: 0 },
      objective: 'با آقای کریمی صحبت کنید، برق اضطراری را وصل کنید و از دست سوژه ۰۹ مخفی شوید.',
      surface: 'wet',
      enemyConfig: {
        start: [-2.4, 0, -14.5],
        waypoints: [[-2.4, -14.5], [-2.2, -3.5], [1.6, -6.5], [-2.2, 6.0]],
        // Chapter 3 is the first full stealth encounter: keep pressure readable, not punishing.
        patrolSpeed: 1.2,
        investigateSpeed: 1.75,
        chaseSpeed: 2.55,
        sightRange: 11.8,
        hearingRange: 10.2,
        catchDist: 0.98
      },
      cutscene: {
        id: 'cs_ch3_reveal',
        duration: 4.8,
        from: [0.4, 1.8, 12.5, -0.3, 1.6, -14.5],
        to: [-0.8, 1.9, -4.5, -2.4, 1.8, -14.5],
        speaker: 'هشدار سیستم امنیتی',
        text: 'سوژه ۰۹ در انتهای سکو شناسایی شد! به سرعت داخل کمدها مخفی شوید یا چراغ‌قوه را خاموش کنید.'
      },
      introSubtitle: 'آراد: «اینجا همان سکوی ایستگاه صفر است... صدای کوبیدن فلز می‌آید!»'
    };
  }

  function buildMenuScene(engine) {
    engine.clearScene();
    const colliders = [];
    buildStationGeometry(engine, colliders, false, { inventory: [], collectedPickups: [], unlockedDoors: [], completedPuzzles: [] });
    return { colliders, interactables: [] };
  }

  /* CHAPTER 1: THE BEGINNING — Stranded Midnight Train */
  function buildChapter1(engine, save) {
    engine.clearScene();
    const colliders = [];
    const interactables = [];
    const collected = new Set(save.collectedPickups || []);
    const unlocked = new Set(save.unlockedDoors || []);

    engine.fogColor = [0.022, 0.028, 0.045];
    engine.fogDensity = 0.055;
    engine.ambient = [0.18, 0.21, 0.27];

    addBox(engine, colliders, 0, -0.1, 0, 3.8, 0.2, 28, { tex: 'trainFloor', uvScale: [1, 8], specPower: 46, specStrength: 0.65 }, false);
    addBox(engine, colliders, 0, 2.85, 0, 3.8, 0.25, 28, { tex: 'trainSteel', color: [0.35, 0.38, 0.42] }, false);
    addBox(engine, colliders, -1.9, 1.4, 0, 0.2, 2.9, 28, { tex: 'trainSteel', uvScale: [10, 1], specPower: 42, specStrength: 0.55 }, true);
    addBox(engine, colliders, 1.9, 1.4, 0, 0.2, 2.9, 28, { tex: 'trainSteel', uvScale: [10, 1], specPower: 42, specStrength: 0.55 }, true);
    addBox(engine, colliders, 0, 1.4, 14.0, 4.0, 2.9, 0.3, { tex: 'trainSteel' }, true);
    addBox(engine, colliders, 0, 1.4, -14.0, 4.0, 2.9, 0.3, { tex: 'blastDoor', color: [0.75, 0.78, 0.85] }, true);

    for (let wz = -11; wz <= 11; wz += 3.6) {
      engine.addMesh({ geo: 'box', tex: 'white', pos: [-1.78, 1.55, wz], scale: [0.04, 0.9, 1.9], color: [0.08, 0.11, 0.16], specPower: 80, specStrength: 0.9 });
      engine.addMesh({ geo: 'box', tex: 'white', pos: [1.78, 1.55, wz], scale: [0.04, 0.9, 1.9], color: [0.1, 0.08, 0.06], specPower: 80, specStrength: 0.9 });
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

    // NPC: Kaveh (frightened passenger)
    addNPC(interactables, engine, 'kaveh_ch1', -0.9, 6.4, Math.PI / 2, { coat: [0.34, 0.22, 0.18], accent: [0.75, 0.62, 0.42] });

    // Detailed manufactured key, battery, medkit & document
    addPickup(interactables, engine, collected, 'pickup_train_key', 'train_key', 1.25, 0.68, -10.2, 'برداشتن کلید اضطراری قطار', [1.0, 0.82, 0.32]);
    addPickup(interactables, engine, collected, 'pickup_ch1_battery', 'battery', -1.25, 0.68, -3.8, 'برداشتن باتری لیتیومی', [0.35, 1.0, 0.55]);
    addPickup(interactables, engine, collected, 'pickup_ch1_medkit', 'medkit', 1.25, 0.68, 3.8, 'برداشتن جعبه کمک‌های اولیه', [1.0, 0.3, 0.3]);
    addTape(interactables, engine, save, 'tape_ch1', 1.25, 0.68, 10.2);

    engine.addMesh({ geo: 'box', tex: 'notePaper', pos: [-1.25, 0.66, 4.0], scale: [0.28, 0.02, 0.34], color: [0.95, 0.9, 0.78] });
    interactables.push({
      id: 'note_ch1_warning', type: 'note', label: 'خواندن یادداشت پاره‌شده', x: -1.25, y: 0.85, z: 4.0, radius: 2.4,
      title: 'هشدار دست‌نویس',
      body: 'قطار بدون راننده ایستاد. بلندگو مرتب می‌گوید: «لطفاً در قطار بمانید.» باور نکن! کلید اضطراری روی صندلی سمت راست کابین جلو است.'
    });

    addDoor(interactables, engine, colliders, unlocked, {
      id: 'door_ch1_exit', x: 0, z: -13.7, sx: 1.8, sy: 2.45, sz: 0.25, tex: 'blastDoor',
      label: 'خروج به خیابان‌های متروکه ایستگاه صفر', requiresItem: 'train_key', nextChapter: 2,
      lockedMsg: 'در قفل است! کلید اضطراری را در واگن جلو پیدا کنید.'
    });

    engine.setParticles({ minX: -1.6, maxX: 1.6, minY: 0.2, maxY: 2.6, minZ: -13, maxZ: 13, color: [0.75, 0.85, 1.0], size: 2.2 }, 65);
    return {
      colliders, interactables, anomalies: [],
      spawn: { x: 0, y: 0, z: 11.2, yaw: 0 },
      objective: 'با کاوه صحبت کنید، تجهیزات را بردارید و کلید اضطراری قطار را پیدا کنید.',
      surface: 'metal',
      enemyConfig: null,
      cutscene: {
        id: 'cs_ch1_intro',
        duration: 4.2,
        from: [0.3, 1.8, 12.2, 0, 1.2, -6],
        to: [0, 1.62, 11.0, -0.5, 1.4, 5.5],
        speaker: 'بلندگوی قطار',
        text: '«لطفاً در قطار بمانید... این ایستگاه در نقشه ثبت نشده است.»'
      },
      introSubtitle: 'آراد: «قطار چرا اینجا ایستاد؟ باید با آن مسافر صحبت کنم.»'
    };
  }

  /* CHAPTER 2: THE ABANDONED STREETS — Road, Cars, Convenience Store & Residential Alley */
  function buildChapter2(engine, save) {
    engine.clearScene();
    const colliders = [];
    const interactables = [];
    const collected = new Set(save.collectedPickups || []);
    const unlocked = new Set(save.unlockedDoors || []);
    const P = global.Props3D;

    engine.fogColor = [0.024, 0.032, 0.052];
    engine.fogDensity = 0.032;
    engine.ambient = [0.18, 0.23, 0.32];

    // Main long wet asphalt road (x: -7..7, z: -30..30)
    addBox(engine, colliders, 0, -0.12, 0, 14.5, 0.24, 64, { tex: 'asphalt', uvScale: [2, 12], specPower: 54, specStrength: 0.72 }, false);
    // Raised concrete sidewalks on East & West sides
    addBox(engine, colliders, -10.5, 0.02, 0, 7.2, 0.32, 64, { tex: 'sidewalk', uvScale: [3, 16] }, false);
    addBox(engine, colliders, 10.5, 0.02, 0, 7.2, 0.32, 64, { tex: 'sidewalk', uvScale: [3, 16] }, false);
    // Road kerbs (Iranian yellow-black safety stripes)
    engine.addMesh({ geo: 'box', tex: 'kerbIR', pos: [-6.95, 0.14, 0], scale: [62, 0.16, 0.22], rot: [0, Math.PI / 2, 0], uvScale: [24, 1] });
    engine.addMesh({ geo: 'box', tex: 'kerbIR', pos: [6.95, 0.14, 0], scale: [62, 0.16, 0.22], rot: [0, Math.PI / 2, 0], uvScale: [24, 1] });

    // Street end boundaries
    addBox(engine, colliders, 0, 2.0, 31.0, 30, 4.4, 0.8, { tex: 'concrete', color: [0.22, 0.24, 0.28] }, true);
    P.addBarrier(engine, colliders, -3.5, 29.0, 0);
    P.addBarrier(engine, colliders, 0.2, 28.8, 0.15);
    P.addBarrier(engine, colliders, 3.6, 29.0, -0.1);
    addBox(engine, colliders, 0, 2.5, -31.5, 30, 5.2, 0.8, { tex: 'brickApt', uvScale: [8, 2] }, true);

    // East residential yellow-brick apartment blocks lining the street
    addBox(engine, colliders, 14.5, 4.5, 16, 1.4, 9.0, 18, { tex: 'brickApt', uvScale: [4, 3] }, true);
    addBox(engine, colliders, 14.5, 4.5, -14, 1.4, 9.0, 18, { tex: 'brickApt', uvScale: [4, 3] }, true);
    // Warm lit apartment windows high up
    [-20, -12, 10, 18].forEach((wz) => {
      engine.addMesh({ geo: 'box', tex: 'white', pos: [13.75, 4.8, wz], scale: [0.08, 1.4, 1.8], color: [0.16, 0.20, 0.26] });
      if (wz === 10) engine.addMesh({ geo: 'box', tex: 'white', pos: [13.74, 4.8, wz], scale: [0.08, 1.4, 1.8], color: [1.0, 0.72, 0.34], emissive: [0.7, 0.45, 0.16], unlit: true });
    });

    // West Convenience Store («سوپرمارکت شبانه سپهر» — interior x:-19..-7.5, z:-8..8)
    addBox(engine, colliders, -13.5, 0.01, 0, 12.2, 0.26, 16.4, { tex: 'shopTile', uvScale: [6, 8], specPower: 42, specStrength: 0.55 }, false);
    addBox(engine, colliders, -13.5, 3.85, 0, 12.4, 0.35, 16.8, { tex: 'ceilingGrate', uvScale: [4, 5], color: [0.72, 0.76, 0.8] }, false);
    // Back, North, South store walls
    addBox(engine, colliders, -19.5, 1.95, 0, 0.5, 3.9, 16.8, { tex: 'labWall', uvScale: [5, 2] }, true);
    addBox(engine, colliders, -13.5, 1.95, 8.2, 12.5, 3.9, 0.5, { tex: 'brickApt', uvScale: [4, 2] }, true);
    addBox(engine, colliders, -13.5, 1.95, -8.2, 12.5, 3.9, 0.5, { tex: 'brickApt', uvScale: [4, 2] }, true);
    // Storefront with open doorway (z:-1.6..1.6)
    addBox(engine, colliders, -7.5, 1.95, 5.0, 0.4, 3.9, 6.4, { tex: 'brickApt', uvScale: [2, 2] }, true);
    addBox(engine, colliders, -7.5, 1.95, -5.0, 0.4, 3.9, 6.4, { tex: 'brickApt', uvScale: [2, 2] }, true);
    addBox(engine, colliders, -7.5, 3.2, 0, 0.4, 1.4, 3.6, { tex: 'brickApt' }, true);
    // Glowing Persian Storefront Sign
    engine.addMesh({ geo: 'box', tex: 'shopSign', pos: [-7.12, 3.35, 0], scale: [5.4, 1.15, 0.16], rot: [0, Math.PI / 2, 0], emissive: [0.42, 0.34, 0.22] });
    addCeilingLight(engine, -11.5, 3.62, -2.5, [0.85, 0.94, 1.0], 11, 0.35);
    addCeilingLight(engine, -14.5, 3.62, 3.5, [0.95, 0.88, 0.72], 10, 0.0);

    // Store interior stocked shelves, checkout counter & back storage room divider
    P.addShopShelf(engine, colliders, -12.0, 4.4, 4.2, 0);
    P.addShopShelf(engine, colliders, -12.0, -4.4, 4.2, 0);
    // Wooden checkout counter
    addBox(engine, colliders, -10.5, 0.52, -1.6, 1.1, 1.02, 2.8, { tex: 'woodCounter', specPower: 32, specStrength: 0.36 }, true, false);
    addShadowBlob(engine, -10.5, -1.6, 1.7, 3.4, 0.74);
    // Cash register on counter
    engine.addMesh({ geo: 'box', tex: 'elecPanel', pos: [-10.5, 1.18, -1.1], scale: [0.48, 0.32, 0.42], emissive: [0.08, 0.35, 0.18] });
    // Storage backroom wall with locked door (x: -15.4)
    addBox(engine, colliders, -15.4, 1.95, 4.5, 0.35, 3.9, 7.2, { tex: 'labWall' }, true);
    addBox(engine, colliders, -15.4, 1.95, -5.2, 0.35, 3.9, 6.2, { tex: 'labWall' }, true);
    addDoor(interactables, engine, colliders, unlocked, {
      // Match the full 3.0-unit wall opening so the locked slab has no visible side gaps.
      id: 'door_shop_storage', x: -15.4, z: -0.6, sx: 0.3, sy: 2.8, sz: 2.88,
      label: 'باز کردن درِ انبار سوپرمارکت', requiresItem: 'shop_key',
      lockedMsg: 'درِ انبار قفل است! کلید انبار پشت پیشخوان صندوق است.'
    });

    // Street outer West walls beyond shop
    addBox(engine, colliders, -14.2, 4.2, 20, 1.2, 8.4, 23, { tex: 'brickApt', uvScale: [5, 3] }, true);
    addBox(engine, colliders, -14.2, 4.2, -20, 1.2, 8.4, 23, { tex: 'brickApt', uvScale: [5, 3] }, true);

    // Curved Streetlights along both sidewalks
    P.addStreetlight(engine, colliders, -6.5, 18, 1, 0.15, true);
    P.addStreetlight(engine, colliders, 6.5, 8, -1, 0.0, true);
    P.addStreetlight(engine, colliders, -6.5, -10, 1, 0.6, true);
    P.addStreetlight(engine, colliders, 6.5, -22, -1, 0.0, true);

    // Detailed Multi-Part Abandoned Cars!
    P.addAbandonedCar(engine, colliders, -2.6, 12.0, 0.18, [0.58, 0.66, 0.74]);
    P.addAbandonedCar(engine, colliders, 2.8, -4.5, -0.32, [0.68, 0.34, 0.28]);
    P.addAbandonedCar(engine, colliders, -2.2, -20.5, 0.45, [0.76, 0.74, 0.68]);

    // Road signs, dumpsters, trees, Sadagheh box
    P.addRoadSign(engine, colliders, 7.6, 16.5, -0.5);
    P.addDumpster(engine, colliders, 11.4, -2.5, Math.PI / 2);
    P.addUrbanTree(engine, colliders, 10.6, 14.0, 1.05);
    P.addUrbanTree(engine, colliders, 10.8, -16.5, 0.95);
    P.addUrbanTree(engine, colliders, -9.8, 15.5, 1.1);

    // Authentic Octagonal Iranian Street Sadagheh Charity Box
    P.addSadaghehBox(engine, colliders, 8.2, 2.2, -Math.PI * 0.5);
    engine.addLight({ pos: [7.6, 2.1, 2.2], color: [1.0, 0.80, 0.44], range: 4.5 });
    interactables.push({ id: 'sadagheh_ch2', type: 'coinbox', label: 'انداختن سکه در صندوق صدقه', x: 8.2, y: 1.18, z: 2.2, radius: 2.6 });
    // Street puddles/wear decals & extra convenience store lore receipt
    [[-1.8, 17.5, 2.8], [1.4, 2.5, 3.2], [-2.5, -13.0, 3.0]].forEach(([dx, dz, ds]) => {
      engine.addMesh({ geo: 'plane', tex: 'debrisDecal', pos: [dx, 0.015, dz], scale: [ds, ds, 1], rot: [-Math.PI / 2, 0, dx * 0.5], alpha: 0.72 });
    });
    engine.addMesh({ geo: 'box', tex: 'notePaper', pos: [-10.5, 1.04, -0.9], scale: [0.24, 0.02, 0.30], rot: [0, -0.18, 0], color: [0.95, 0.9, 0.78] });
    interactables.push({
      id: 'note_ch2_receipt', type: 'note', label: 'خواندن رسید شیفت شب سپهر', x: -10.5, y: 1.05, z: -0.9, radius: 2.3,
      title: 'رسید صندوق — ساعت ۰۳:۱۵',
      body: '«تمام چراغ‌های خیابان چشمک زدند و رادیوی مغازه روی فرکانس نامشخصی رفت. مردی با لباس نگهبانی گفت درِ متروی ایستگاه صفر نباید تا صبح باز شود.»'
    });

    // NPC: Reza the street mechanic standing beside stalled sedan
    addNPC(interactables, engine, 'reza_ch2', 5.2, 10.6, -Math.PI * 0.65, { style: 'mechanic', coat: [0.24, 0.34, 0.24], hatColor: [0.18, 0.22, 0.20], accent: [0.85, 0.56, 0.24] });

    // Storage crate inside shop
    addStorageCrate(interactables, engine, colliders, 'stash_ch2', -10.8, 6.2);

    // Detailed pickups (realistic keys, keycard, battery, medkit!)
    addPickup(interactables, engine, collected, 'pickup_shop_key', 'shop_key', -10.5, 1.08, -2.1, 'برداشتن کلید انبار سوپرمارکت', [0.45, 0.85, 1.0]);
    addPickup(interactables, engine, collected, 'pickup_alpha_card', 'alpha_card', -17.6, 1.08, -0.8, 'برداشتن کارت دسترسی آلفا', [0.25, 0.82, 1.0]);
    addPickup(interactables, engine, collected, 'pickup_ch2_battery', 'battery', -17.6, 1.08, 1.6, 'برداشتن باتری لیتیومی', [0.35, 1.0, 0.55]);
    addPickup(interactables, engine, collected, 'pickup_ch2_medkit', 'medkit', 11.2, 0.16, 4.5, 'برداشتن جعبه کمک‌های اولیه', [1.0, 0.3, 0.3]);
    addTape(interactables, engine, save, 'tape_ch2', -10.5, 1.08, -0.35);
    const anomalies = addAnomalies(engine, 2, save);

    // Shop storage shelf table inside backroom
    addBox(engine, colliders, -17.8, 0.50, 0.4, 1.2, 1.0, 3.8, { tex: 'woodCounter' }, true, false);
    addShadowBlob(engine, -17.8, 0.4, 1.8, 4.4, 0.72);

    // Metro Station Entrance Sign & Door at North end of street (leads to Chapter 3)
    addBox(engine, null, 0, 3.7, -30.8, 4.2, 0.9, 0.2, { tex: 'metroSign', emissive: [0.55, 0.40, 0.16] }, false);
    addBox(engine, null, 0, 1.9, -30.9, 5.2, 3.8, 0.3, { tex: 'concrete', color: [0.22, 0.24, 0.28] }, false);
    addDoor(interactables, engine, colliders, unlocked, {
      id: 'door_to_metro_ch3', x: 0, z: -30.6, sx: 2.8, sy: 3.1, sz: 0.32,
      label: 'ورود به سکوی متروی ایستگاه صفر', requiresItem: 'alpha_card', nextChapter: 3,
      lockedMsg: 'درِ ایستگاه قفل است! کارت دسترسی آلفا را از انبار سوپرمارکت سپهر پیدا کنید.'
    });

    // Night Rain particles falling continuously
    engine.setParticles({ minX: -18, maxX: 14, minY: 0.1, maxY: 7.5, minZ: -29, maxZ: 28, color: [0.68, 0.84, 1.0], size: 2.4 }, 190);

    return {
      colliders, interactables, anomalies,
      spawn: { x: 0.4, y: 0, z: 24.5, yaw: 0 },
      objective: 'با رضا مکانیک صحبت کنید، کلید انبار سوپرمارکت سپهر را بیابید و کارت آلفا را بردارید.',
      surface: 'wet',
      enemyConfig: null,
      introSubtitle: 'آراد: «هوا بارانیه و تمام خیابون خالیه... اون تابلو سوپرمارکت سپهره!»'
    };
  }

  /* CHAPTER 3: THE FIRST ENCOUNTER — Metro Station & Subject 09 Reveal */
  function buildChapter3(engine, save) {
    engine.clearScene();
    const colliders = [];
    const data = buildStationGeometry(engine, colliders, true, save);
    return Object.assign({ colliders }, data);
  }

  /* CHAPTER 4: THE HIDDEN TRUTH — Abandoned Building, Archive Vault & Dr. Mina */
  function buildChapter4(engine, save) {
    engine.clearScene();
    const colliders = [];
    const interactables = [];
    const collected = new Set(save.collectedPickups || []);
    const unlocked = new Set(save.unlockedDoors || []);

    engine.fogColor = [0.025, 0.032, 0.044];
    engine.fogDensity = 0.048;
    engine.ambient = [0.16, 0.20, 0.26];

    addBox(engine, colliders, 0, -0.1, 0, 22, 0.2, 28, { tex: 'sidewalk', uvScale: [8, 10], specPower: 36, specStrength: 0.45 }, false);
    addBox(engine, colliders, 0, 4.4, 0, 22, 0.35, 28, { tex: 'concrete', uvScale: [6, 8], color: [0.32, 0.34, 0.38] }, false);
    addBox(engine, colliders, -10.8, 2.2, 0, 0.5, 4.6, 28, { tex: 'brickApt', uvScale: [8, 2] }, true);
    addBox(engine, colliders, 10.8, 2.2, 0, 0.5, 4.6, 28, { tex: 'brickApt', uvScale: [8, 2] }, true);
    addBox(engine, colliders, 0, 2.2, 13.8, 22, 4.6, 0.5, { tex: 'labWall', uvScale: [6, 2] }, true);
    addBox(engine, colliders, 0, 2.2, -13.8, 22, 4.6, 0.5, { tex: 'labWall', uvScale: [6, 2] }, true);

    // Interior office dividers creating Archive Room (West x:-10.5..-3) & Research Glass Room (East x:3..10.5)
    addBox(engine, colliders, -3.2, 2.2, -5.0, 0.4, 4.4, 10.0, { tex: 'labWall' }, true);
    addBox(engine, colliders, -3.2, 2.2, 7.5, 0.4, 4.4, 5.5, { tex: 'labWall' }, true);
    addBox(engine, colliders, 3.6, 2.2, 0, 0.4, 4.4, 18.0, { tex: 'labWall' }, true);
    // Glass observation window where Dr. Mina stands behind
    engine.addMesh({ geo: 'box', tex: 'cryoGlass', pos: [3.6, 1.9, -4.0], scale: [0.08, 2.2, 4.2], alpha: 0.42, unlit: true });

    // Overhead warm/cool lighting contrast
    addCeilingLight(engine, 0, 4.18, 6.0, [0.95, 0.78, 0.46], 12, 0.35);
    addCeilingLight(engine, -6.8, 4.18, -4.0, [0.65, 0.85, 1.0], 11, 0.0);
    addCeilingLight(engine, 7.0, 4.18, -4.0, [0.42, 0.88, 1.0], 11, 0.15);
    addCeilingLight(engine, 0, 4.18, -8.5, [1.0, 0.34, 0.24], 11, 0.5);

    // Office desks & filing shelves
    [-2.5, -7.5].forEach((dz) => {
      addBox(engine, colliders, -7.2, 0.48, dz, 2.6, 0.92, 1.1, { tex: 'woodCounter' }, true, false);
      addShadowBlob(engine, -7.2, dz, 3.2, 1.8, 0.72);
    });
    addBox(engine, colliders, 0, 0.5, 2.5, 2.8, 1.0, 1.2, { tex: 'woodCounter' }, true, false);
    addShadowBlob(engine, 0, 2.5, 3.5, 1.9, 0.72);

    // Locked Archive Vault Door
    addDoor(interactables, engine, colliders, unlocked, {
      id: 'door_archive_vault', x: -3.2, z: 2.2, sx: 0.32, sy: 2.8, sz: 2.4,
      label: 'باز کردن درِ بایگانی اسناد', requiresItem: 'apt_key',
      lockedMsg: 'درِ بایگانی قفل است! کلید بایگانی روی میز پذیرش است.'
    });

    // NPC: Dr. Mina Farhadi behind safety wall
    addNPC(interactables, engine, 'mina_ch4', 5.2, -3.5, -Math.PI / 2, { coat: [0.84, 0.88, 0.92], accent: [0.22, 0.62, 0.86], hair: [0.16, 0.10, 0.08] });

    // Storage crate & pickups
    addStorageCrate(interactables, engine, colliders, 'stash_ch4', 1.8, 8.2);
    addPickup(interactables, engine, collected, 'pickup_apt_key', 'apt_key', 0.0, 1.02, 2.5, 'برداشتن کلید بایگانی ساختمان', [0.95, 0.78, 0.34]);
    addPickup(interactables, engine, collected, 'pickup_relay_coil', 'relay_coil', -7.2, 0.98, -2.5, 'برداشتن سیم‌پیچ رله', [1.0, 0.62, 0.22]);
    addPickup(interactables, engine, collected, 'pickup_ch4_note', 'signal_note', -7.2, 0.98, -7.5, 'برداشتن گزارش فنی تونل ۱۳', [0.95, 0.88, 0.72]);
    addPickup(interactables, engine, collected, 'pickup_ch4_dossier', 'lab_dossier', -8.8, 0.42, 4.0, 'برداشتن پرونده پروژه آستانه', [0.85, 0.88, 0.96]);
    addPickup(interactables, engine, collected, 'pickup_ch4_battery', 'battery', 2.0, 0.18, 9.8, 'برداشتن باتری لیتیومی', [0.35, 1.0, 0.55]);
    addTape(interactables, engine, save, 'tape_ch4', -0.9, 1.02, 2.5);
    const anomalies = addAnomalies(engine, 4, save);

    // Security keypad door to Chapter 5 (code: 413)
    addBox(engine, colliders, 2.2, 1.35, -13.1, 0.48, 0.62, 0.32, {
      tex: 'elecPanel', emissive: save.completedPuzzles.includes('ch4_keypad') ? [0.1, 0.5, 0.2] : [0.45, 0.14, 0.08]
    }, true);
    interactables.push({ id: 'ch4_keypad', type: 'puzzle', puzzleType: 'keypad', label: 'وارد کردن رمز امنیتی (تونل ۱۳)', x: 2.0, y: 1.35, z: -12.5, radius: 2.8 });
    addDoor(interactables, engine, colliders, unlocked, {
      id: 'door_to_underground_ch5', x: 0, z: -13.4, sx: 2.8, sy: 3.1, sz: 0.35,
      label: 'فرود به اعماق تونل ۱۳ و آزمایشگاه', requiresPuzzle: 'ch4_keypad', nextChapter: 5,
      lockedMsg: 'در مهروموم است! رمز را در گزارش فنی داخل بایگانی بخوانید.'
    });

    engine.setParticles({ minX: -9, maxX: 9, minY: 0.2, maxY: 4.1, minZ: -12, maxZ: 12, color: [0.75, 0.82, 0.9], size: 2.2 }, 110);
    return {
      colliders, interactables, anomalies,
      spawn: { x: 0, y: 0, z: 11.4, yaw: 0 },
      objective: 'با دکتر فرهادی صحبت کنید، کلید بایگانی را بیابید و رمز ورود به اعماق را بزنید.',
      surface: 'concrete',
      enemyConfig: null,
      introSubtitle: 'آراد: «این ساختمان سال‌ها متروکه بوده... اما چرا چراغ‌های آزمایشگاه هنوز روشنه؟»'
    };
  }

  /* CHAPTER 5: THE UNDERGROUND — Tunnel 13 & Secret Containment Laboratory + Subject 09 */
  function buildChapter5(engine, save) {
    engine.clearScene();
    const colliders = [];
    const interactables = [];
    const collected = new Set(save.collectedPickups || []);
    const unlocked = new Set(save.unlockedDoors || []);

    engine.fogColor = [0.02, 0.044, 0.082];
    engine.fogDensity = 0.044;
    engine.ambient = [0.16, 0.24, 0.34];

    // Combined deep tunnel entrance + Containment Lab
    addBox(engine, colliders, 0, -0.1, 0, 20, 0.2, 28, { tex: 'labFloor', uvScale: [8, 10], specPower: 58, specStrength: 0.85, color: [0.85, 0.96, 1.0] }, false);
    addBox(engine, colliders, 0, 4.9, 0, 20, 0.3, 28, { tex: 'ceilingGrate', uvScale: [6, 8], color: [0.65, 0.78, 0.88] }, false);
    addBox(engine, colliders, -9.8, 2.4, 0, 0.5, 5.0, 28, { tex: 'labWall', uvScale: [8, 2] }, true);
    addBox(engine, colliders, 9.8, 2.4, 0, 0.5, 5.0, 28, { tex: 'labWall', uvScale: [8, 2] }, true);
    addBox(engine, colliders, 0, 2.4, 13.8, 20, 5.0, 0.5, { tex: 'tunnelWall', uvScale: [6, 2] }, true);
    addBox(engine, colliders, 0, 2.4, -13.8, 20, 5.0, 0.5, { tex: 'labWall', uvScale: [6, 2] }, true);

    // Overhead arched tunnel steel ribs & pressurized containment conduits
    for (let rz = 4; rz <= 12; rz += 4) {
      addBox(engine, null, -9.2, 2.4, rz, 0.32, 4.8, 0.32, { tex: 'rustPipe' }, false);
      addBox(engine, null, 9.2, 2.4, rz, 0.32, 4.8, 0.32, { tex: 'rustPipe' }, false);
      addBox(engine, null, 0, 4.65, rz, 18.8, 0.28, 0.32, { tex: 'trainSteel' }, false);
    }
    engine.addMesh({ geo: 'cyl', tex: 'rustPipe', pos: [-5.6, 4.32, 0], scale: [0.16, 26.5, 0.16], rot: [Math.PI / 2, 0, 0], color: [0.46, 0.36, 0.30] });
    engine.addMesh({ geo: 'cyl', tex: 'trainSteel', pos: [5.6, 4.32, 0], scale: [0.14, 26.5, 0.14], rot: [Math.PI / 2, 0, 0], color: [0.34, 0.42, 0.50] });
    [[-3.0, 6.2, 2.4], [2.8, -6.5, 2.8], [0.2, 1.4, 2.2]].forEach(([dx, dz, ds]) => {
      engine.addMesh({ geo: 'plane', tex: 'debrisDecal', pos: [dx, 0.014, dz], scale: [ds, ds, 1], rot: [-Math.PI / 2, 0, dz * 0.4], alpha: 0.78 });
    });

    [-7, 0, 7].forEach((lz) => {
      addCeilingLight(engine, -3.5, 4.55, lz, [0.48, 0.85, 1.0], 13, 0);
      addCeilingLight(engine, 4.0, 4.55, lz, [0.35, 0.78, 1.0], 13, lz === 0 ? 0.45 : 0);
    });

    // HERO Cryo Containment Cylinder with 4 steel stanchions
    addBox(engine, colliders, 5.2, 0.32, -2.5, 3.8, 0.65, 3.8, { tex: 'trainSteel', color: [0.32, 0.38, 0.46], specStrength: 0.7 }, true);
    addBox(engine, null, 5.2, 4.25, -2.5, 3.8, 0.55, 3.8, { tex: 'trainSteel', color: [0.32, 0.38, 0.46] }, false);
    addShadowBlob(engine, 5.2, -2.5, 5.2, 5.2, 0.64);
    [[-1.65, -1.65], [1.65, -1.65], [-1.65, 1.65], [1.65, 1.65]].forEach(([ox, oz]) => {
      engine.addMesh({ geo: 'cyl', tex: 'rustPipe', pos: [5.2 + ox, 2.3, -2.5 + oz], scale: [0.16, 3.55, 0.16], color: [0.62, 0.70, 0.78] });
    });
    engine.addMesh({ geo: 'cylOpen', tex: 'cryoGlass', pos: [5.2, 2.3, -2.5], scale: [2.6, 3.35, 2.6], color: [0.45, 0.9, 1.0], emissive: [0.18, 0.72, 1.05], alpha: 0.55, unlit: true, doubleSided: true });
    engine.addLight({ pos: [5.2, 2.4, -2.5], color: [0.18, 0.82, 1.0], range: 14, pulse: 1.6 });

    // Multi-monitor Research Desks & Server Racks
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
    [-8, -4, 0, 4, 8].forEach((rz) => {
      addBox(engine, colliders, -8.5, 1.35, rz, 1.1, 2.7, 1.6, { tex: 'elecPanel', color: [0.42, 0.52, 0.65] }, true);
      addShadowBlob(engine, -8.4, rz, 1.8, 2.2, 0.72);
    });

    addLocker(interactables, engine, colliders, 'locker_ch5_1', 8.8, 7.5, -Math.PI / 2);
    addLocker(interactables, engine, colliders, 'locker_ch5_2', -8.8, -10.5, Math.PI / 2);
    addStorageCrate(interactables, engine, colliders, 'stash_ch5', 2.4, 9.8);

    interactables.push({ id: 'ch5_signal', type: 'puzzle', puzzleType: 'signal', label: 'همگام‌سازی سیگنال زیستی', x: -3.5, y: 1.25, z: -2.0, radius: 2.8 });
    addPickup(interactables, engine, collected, 'pickup_master_card', 'master_card', -4.2, 1.0, 3.3, 'برداشتن کارت مستر مدیر', [0.95, 0.78, 0.24]);
    addPickup(interactables, engine, collected, 'pickup_ch5_battery', 'battery', 2.2, 0.18, 8.2, 'برداشتن باتری لیتیومی', [0.35, 1.0, 0.55]);
    addPickup(interactables, engine, collected, 'pickup_ch5_medkit', 'medkit', -1.8, 0.18, 8.2, 'برداشتن جعبه کمک‌های اولیه', [1.0, 0.3, 0.3]);
    addTape(interactables, engine, save, 'tape_ch5', -2.6, 1.0, 3.3);
    engine.addMesh({ geo: 'box', tex: 'notePaper', pos: [-3.5, 0.96, 3.6], scale: [0.24, 0.02, 0.30], rot: [0, 0.12, 0], color: [0.95, 0.9, 0.78] });
    interactables.push({
      id: 'note_ch5_subject09', type: 'note', label: 'خواندن گزارش کالبدشکافی سوژه ۰۹', x: -3.5, y: 1.02, z: 3.6, radius: 2.3,
      title: 'گزارش اضطراری آزمایشگاه — کد ۰۹',
      body: '«صدایی که از مخزن فلزی می‌آید، تقلید از موج رادیویی مسافران گم‌شده است. او فقط شکار نمی‌کند؛ خاطره‌های ایستگاه صفر را به خاطر می‌آورد.»'
    });
    const anomalies = addAnomalies(engine, 5, save);

    addDoor(interactables, engine, colliders, unlocked, {
      id: 'door_to_final_ch6', x: 0, z: -13.3, sx: 2.8, sy: 3.1, sz: 0.35,
      label: 'فرود به اتاق کنترل و هسته آخرین ایستگاه', requiresItem: 'master_card', requiresPuzzle: 'ch5_signal',
      nextChapter: 6, lockedMsg: 'نیازمند کارت مستر و همگام‌سازی سیگنال زیستی است.'
    });

    engine.setParticles({ minX: -8, maxX: 8, minY: 0.2, maxY: 4.5, minZ: -12, maxZ: 12, color: [0.35, 0.88, 1.0], size: 2.6 }, 125);
    return {
      colliders, interactables, anomalies,
      spawn: { x: 0, y: 0, z: 11.4, yaw: 0 },
      objective: 'کارت مستر را بردارید، سیگنال زیستی را همگام کنید و از سوژه ۰۹ بگریزید.',
      surface: 'wet',
      enemyConfig: {
        start: [1.5, 0, -8.5],
        waypoints: [[1.5, -8.5], [1.5, 4.5], [-6.2, 4.5], [-6.2, -8.5]],
        patrolSpeed: 1.95,
        chaseSpeed: 3.55
      },
      introSubtitle: 'آزمایشگاه اعماق: کپسول کرایو شکسته است و سوژه ۰۹ در این سالن پرسه می‌زند!'
    };
  }

  /* CHAPTER 6: THE FINAL MYSTERY — Control Room & Monolith Chamber */
  function buildChapter6(engine, save) {
    engine.clearScene();
    const colliders = [];
    const interactables = [];

    engine.fogColor = [0.022, 0.032, 0.068];
    engine.fogDensity = 0.038;
    engine.ambient = [0.16, 0.22, 0.34];

    addBox(engine, colliders, 0, -0.1, -3, 18, 0.2, 42, { tex: 'labFloor', uvScale: [7, 14], specPower: 64, specStrength: 0.88 }, false);
    addBox(engine, colliders, 0, 5.4, -3, 18, 0.4, 42, { tex: 'concrete', color: [0.22, 0.25, 0.32] }, false);
    addBox(engine, colliders, -8.8, 2.7, -3, 0.5, 5.6, 42, { tex: 'labWall', uvScale: [12, 2] }, true);
    addBox(engine, colliders, 8.8, 2.7, -3, 0.5, 5.6, 42, { tex: 'labWall', uvScale: [12, 2] }, true);
    addBox(engine, colliders, 0, 2.7, 17.5, 18, 5.6, 0.5, { tex: 'blastDoor' }, true);
    addBox(engine, colliders, 0, 2.7, -23.5, 18, 5.6, 0.5, { tex: 'monolith', color: [0.4, 0.42, 0.5] }, true);

    // Control Room monitors
    addBox(engine, colliders, 0, 0.5, 8.0, 5.4, 0.95, 1.4, { tex: 'trainSteel', color: [0.24, 0.28, 0.34] }, true, false);
    addShadowBlob(engine, 0, 8.0, 6.4, 2.3, 0.72);
    [-6.5, -3.5, 3.5, 6.5].forEach((mx) => {
      engine.addMesh({ geo: 'box', tex: mx > 5 ? 'monitorWarn' : 'monitorBlue', pos: [mx, 2.3, 11.2], scale: [2.2, 1.35, 0.14], emissive: mx > 5 ? [0.75, 0.28, 0.05] : [0.25, 0.65, 0.95], unlit: true });
    });
    [-1.8, 0, 1.8].forEach((mx) => {
      engine.addMesh({ geo: 'box', tex: 'monitorBlue', pos: [mx, 1.32, 7.6], scale: [1.3, 0.72, 0.1], emissive: [0.3, 0.72, 1.0], unlit: true });
    });
    engine.addLight({ pos: [0, 2.8, 8.0], color: [0.25, 0.75, 1.0], range: 14 });
    engine.addLight({ pos: [6.2, 2.6, 10.5], color: [1.0, 0.6, 0.18], range: 7.5 });
    engine.addMesh({ geo: 'box', tex: 'metroMapIR', pos: [-8.48, 2.35, 6.2], scale: [3.0, 1.5, 0.12], rot: [0, Math.PI / 2, 0], emissive: [0.24, 0.28, 0.36] });

    addBox(engine, colliders, -5.8, 2.7, 1.5, 6.2, 5.4, 0.6, { tex: 'labWall' }, true);
    addBox(engine, colliders, 5.8, 2.7, 1.5, 6.2, 5.4, 0.6, { tex: 'labWall' }, true);
    addStorageCrate(interactables, engine, colliders, 'stash_ch6', 5.2, 6.8);

    interactables.push({ id: 'ch6_matrix', type: 'puzzle', puzzleType: 'breaker', label: 'فعال‌سازی ماتریس کنترل مرکزی', x: 0, y: 1.3, z: 7.0, radius: 3.0 });

    // Monolith chamber + angled containment pillars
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

    // Golden Dawn Escape Portal (Ending A)
    engine.addMesh({ geo: 'box', tex: 'dawnExit', pos: [-8.3, 1.9, -12.0], scale: [2.6, 3.1, 0.16], rot: [0, Math.PI / 2, 0], emissive: [1.0, 0.65, 0.25], unlit: true });
    engine.addLight({ pos: [-6.6, 2.2, -12.0], color: [1.0, 0.7, 0.32], range: 11 });

    interactables.push({ id: 'ending_a_trigger', type: 'ending', endingId: 'A', label: 'پایان اول — فرار به سپیده‌دم', x: -7.2, y: 1.5, z: -12.0, radius: 3.6, requiresPuzzle: 'ch6_matrix' });
    interactables.push({ id: 'ending_b_trigger', type: 'ending', endingId: 'B', label: 'پایان دوم — فعال‌سازی منولیت و کشف حقیقت', x: 0, y: 1.6, z: -10.8, radius: 3.8, requiresPuzzle: 'ch6_matrix' });

    const anomalies = addAnomalies(engine, 6, save);
    engine.setParticles({ minX: -7.5, maxX: 7.5, minY: 0.2, maxY: 5.0, minZ: -20, maxZ: 15, color: [0.95, 0.25, 0.32], size: 3.2 }, 150);
    return {
      colliders, interactables, anomalies,
      spawn: { x: 0, y: 0, z: 14.5, yaw: 0 },
      objective: save.completedPuzzles.includes('ch6_matrix')
        ? 'سرنوشت را انتخاب کنید: خروجی سپیده‌دم (A) یا هسته منولیت (B).'
        : 'ماتریس کنترل مرکزی را فعال کنید.',
      surface: 'wet',
      enemyConfig: null,
      cutscene: {
        id: 'cs_ch6_monolith',
        duration: 5.0,
        from: [0, 2.3, 1.0, 0, 2.8, -13.5],
        to: [2.8, 2.5, -5.5, 0, 2.8, -13.5],
        speaker: 'آراد',
        text: 'این همان منولیتی است که دکتر فرهادی گفت... سرنوشت کل ایستگاه صفر همین‌جا رقم می‌خورد.'
      },
      introSubtitle: 'راز نهایی: برق مرکزی را وصل کنید و میان فرار یا حقیقت تصمیم بگیرید.'
    };
  }

  /* DISTINCT 3D ENDING A SCENE */
  function buildEndingAScene(engine) {
    engine.clearScene();
    engine.fogColor = [0.22, 0.14, 0.08];
    engine.fogDensity = 0.032;
    engine.ambient = [0.55, 0.38, 0.22];
    addBox(engine, null, 0, -0.1, 0, 10, 0.2, 46, { tex: 'wetTile', uvScale: [4, 16], specPower: 60, specStrength: 0.9, color: [1.0, 0.85, 0.65] }, false);
    addBox(engine, null, -4.8, 2.5, 0, 0.6, 5.2, 46, { tex: 'tunnelWall', color: [0.85, 0.68, 0.5] }, false);
    addBox(engine, null, 4.8, 2.5, 0, 0.6, 5.2, 46, { tex: 'tunnelWall', color: [0.85, 0.68, 0.5] }, false);
    addBox(engine, null, 0, 5.1, 0, 10, 0.5, 46, { tex: 'tunnelWall', color: [0.7, 0.55, 0.4] }, false);
    engine.addMesh({ geo: 'plane', tex: 'dawnExit', pos: [0, 2.4, -22], scale: [10, 5.2, 1], emissive: [1.25, 0.88, 0.45], unlit: true });
    engine.addLight({ pos: [0, 2.5, -18], color: [1.0, 0.78, 0.42], range: 28 });
    addBox(engine, null, 1.8, 1.25, -11, 2.6, 2.6, 12, { tex: 'trainSteel', color: [0.75, 0.62, 0.48], specPower: 48, specStrength: 0.8 }, false);
    engine.addMesh({ geo: 'sphere', tex: 'white', pos: [1.0, 0.8, -4.95], scale: [0.28, 0.28, 0.1], emissive: [2.0, 1.4, 0.6], unlit: true });
    engine.addMesh({ geo: 'sphere', tex: 'white', pos: [2.6, 0.8, -4.95], scale: [0.28, 0.28, 0.1], emissive: [2.0, 1.4, 0.6], unlit: true });
    engine.setParticles({ minX: -4, maxX: 4, minY: 0.2, maxY: 4.5, minZ: -20, maxZ: 12, color: [1.0, 0.82, 0.48], size: 3.0 }, 110);
  }

  /* DISTINCT 3D ENDING B SCENE */
  function buildEndingBScene(engine) {
    engine.clearScene();
    engine.fogColor = [0.028, 0.022, 0.072];
    engine.fogDensity = 0.036;
    engine.ambient = [0.22, 0.18, 0.36];
    addBox(engine, null, 0, -0.1, 0, 22, 0.2, 22, { tex: 'labFloor', uvScale: [8, 8], specPower: 72, specStrength: 0.95, color: [0.6, 0.65, 0.9] }, false);
    addBox(engine, null, 0, 0.5, -2, 6.4, 1.0, 6.4, { tex: 'concrete', color: [0.2, 0.22, 0.35] }, false);
    engine.addMesh({
      geo: 'box', tex: 'monolith', pos: [0, 3.6, -2], scale: [2.5, 6.2, 2.2],
      emissive: [1.4, 0.12, 0.28], specPower: 80, specStrength: 1.0,
      update: (m, t) => {
        m.rot[1] = Math.sin(t * 0.4) * 0.18;
        const p = 0.8 + 0.35 * Math.sin(t * 3.0);
        m.emissive[0] = 1.5 * p; m.emissive[2] = 0.35 * p;
      }
    });
    engine.addLight({ pos: [0, 3.5, 1.0], color: [1.0, 0.15, 0.28], range: 22, pulse: 2.8 });
    engine.addLight({ pos: [-5, 4.0, -4], color: [0.2, 0.5, 1.0], range: 16 });
    engine.addLight({ pos: [5, 4.0, -4], color: [0.2, 0.5, 1.0], range: 16 });
    engine.setParticles({ minX: -8, maxX: 8, minY: 0.2, maxY: 6.5, minZ: -10, maxZ: 8, color: [1.0, 0.24, 0.38], size: 4.0 }, 180);
  }

  const CHAPTER_META = [
    { num: 1, title: 'آغاز', fa: 'THE BEGINNING', mood: 'train', build: buildChapter1 },
    { num: 2, title: 'خیابان‌های متروکه', fa: 'THE ABANDONED STREETS', mood: 'street', build: buildChapter2 },
    { num: 3, title: 'نخستین رویارویی', fa: 'THE FIRST ENCOUNTER', mood: 'station', build: buildChapter3 },
    { num: 4, title: 'حقیقت پنهان', fa: 'THE HIDDEN TRUTH', mood: 'building', build: buildChapter4 },
    { num: 5, title: 'اعماق زیرزمینی', fa: 'THE UNDERGROUND', mood: 'lab', build: buildChapter5 },
    { num: 6, title: 'راز نهایی', fa: 'THE FINAL MYSTERY', mood: 'final', build: buildChapter6 }
  ];

  global.Levels = { ITEMS, CHAPTER_META, buildMenuScene, buildEndingAScene, buildEndingBScene };
})(window);
