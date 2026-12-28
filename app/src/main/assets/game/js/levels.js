/* THE LAST STATION - All 5 Complete 3D Chapters + Menu & Two Distinct 3D Endings */
(function (global) {
  'use strict';

  /* Item Catalog — every item has a real icon, name, lore description, and gameplay use */
  const ITEMS = {
    flashlight: { id: 'flashlight', name: 'چراغ‌قوه تاکتیکی', fa: 'تجهیز اصلی', icon: '🔦', desc: 'نور LED قدرتمند با باتری محدود. با دکمه بالای صفحه روشن و خاموش می‌شود.', usable: false },
    battery: { id: 'battery', name: 'باتری لیتیومی', fa: 'منبع انرژی', icon: '🔋', desc: 'شارژ چراغ‌قوه را ۵۵ درصد بازیابی می‌کند.', usable: true },
    medkit: { id: 'medkit', name: 'جعبه کمک‌های اولیه', fa: 'درمانی', icon: '✚', desc: 'استرس را کم کرده و دید و ضربان قلب آراد را آرام می‌کند.', usable: true },
    train_key: { id: 'train_key', name: 'کلید اضطراری قطار', fa: 'کلید برنجی', icon: '🗝', desc: 'درِ خروجی کابین جلو را به سمت سکوی ایستگاه باز می‌کند.', usable: false },
    alpha_card: { id: 'alpha_card', name: 'کارت دسترسی آلفا', fa: 'کارت امنیتی', icon: '💳', desc: 'اجازه ورود به درِ امنیتی تونل ۱۳ را می‌دهد.', usable: false },
    fuse_core: { id: 'fuse_core', name: 'فیوز مرکزی', fa: 'قطعه الکتریکی', icon: '⚡', desc: 'فیوز صنعتی فشار قوی. قابل ترکیب با سیم‌پیچ رله است.', usable: false },
    relay_coil: { id: 'relay_coil', name: 'سیم‌پیچ رله', fa: 'قطعه مسی', icon: '🧲', desc: 'با فیوز مرکزی ترکیب می‌شود تا سلول انرژی بسازد.', usable: false },
    power_cell: { id: 'power_cell', name: 'سلول انرژی شارژشده', fa: 'آیتم ترکیبی', icon: '💠', desc: 'ساخته‌شده از ترکیب فیوز مرکزی و سیم‌پیچ رله.', usable: false },
    master_card: { id: 'master_card', name: 'کارت مستر مدیر', fa: 'دسترسی سطح ۵', icon: '🪪', desc: 'درِ آسانسور اتاق کنترل آخرین ایستگاه را باز می‌کند.', usable: false },
    signal_note: { id: 'signal_note', name: 'گزارش فنی تونل ۱۳', fa: 'مدرک متنی', icon: '📄', desc: 'یادداشت پاره‌شده: «رمز صفحه‌کلید تونل ۱۳ روی عدد 4-1-3 تنظیم شده است.»', usable: false },
    lab_dossier: { id: 'lab_dossier', name: 'پرونده پروژه آستانه', fa: 'سند محرمانه', icon: '📋', desc: 'گزارش واقعی درباره منولیت و سوژه صفر در آزمایشگاه مخفی.', usable: false }
  };

  /* Helper to add a solid mesh + optional AABB collider */
  function addBox(engine, colliders, cx, cy, cz, sx, sy, sz, mat, solid = true, blocksSight = true) {
    const m = engine.addMesh(Object.assign({
      geo: 'box',
      pos: [cx, cy, cz],
      scale: [sx, sy, sz],
      tex: 'concrete',
      uvScale: [1, 1],
      specPower: 22,
      specStrength: 0.18
    }, mat));
    if (solid && colliders) {
      colliders.push({
        minX: cx - sx * 0.5, maxX: cx + sx * 0.5,
        minY: cy - sy * 0.5, maxY: cy + sy * 0.5,
        minZ: cz - sz * 0.5, maxZ: cz + sz * 0.5,
        enabled: true,
        blocksSight
      });
    }
    return m;
  }

  /* Reusable hanging fluorescent ceiling light fixture + subtle volumetric haze shaft */
  function addCeilingLight(engine, x, y, z, color, range, flicker = 0, addCone = true) {
    engine.addMesh({
      geo: 'box', tex: 'white', pos: [x, y, z], scale: [1.4, 0.08, 0.24],
      color, emissive: [color[0] * 2.1, color[1] * 2.1, color[2] * 2.1], unlit: true
    });
    if (addCone) {
      engine.addMesh({
        geo: 'plane', tex: 'lightCone', pos: [x, y - 1.75, z], scale: [3.4, 3.4, 1],
        color, alpha: 0.22, unlit: true, additive: true, doubleSided: true
      });
    }
    return engine.addLight({ pos: [x, y - 0.35, z], color, range, flicker });
  }

  /* Reusable soft contact shadow decal for grounding props & structures */
  function addShadowBlob(engine, x, z, sx, sz, alpha = 0.72) {
    return engine.addMesh({
      geo: 'plane', tex: 'shadowBlob',
      pos: [x, 0.016, z],
      scale: [sx, sz, 1],
      rot: [-Math.PI / 2, 0, 0],
      alpha, unlit: true
    });
  }

  /* Reusable hiding locker alcove */
  function addLocker(interactables, engine, colliders, id, x, z, rotY) {
    addBox(engine, colliders, x, 1.15, z, 0.95, 2.3, 0.72, {
      tex: 'locker', color: [0.85, 0.9, 0.96], specPower: 30, specStrength: 0.35
    }, true, true);
    interactables.push({
      id, type: 'locker', label: 'مخفی شدن در کمد', x, y: 1.15, z, radius: 2.3,
      exitX: x + Math.sin(rotY) * 1.15,
      exitZ: z + Math.cos(rotY) * 1.15,
      yaw: rotY
    });
  }

  /* Reusable collectible pickup prop */
  function addPickup(interactables, engine, collectedSet, id, itemId, x, y, z, label, color) {
    if (collectedSet.has(id)) return null;
    const mesh = engine.addMesh({
      geo: itemId === 'battery' ? 'cyl' : 'box',
      tex: itemId.includes('note') || itemId.includes('dossier') ? 'notePaper' : 'white',
      pos: [x, y, z],
      scale: itemId === 'battery' ? [0.16, 0.28, 0.16] : [0.34, 0.08, 0.26],
      color: color || [0.95, 0.85, 0.4],
      emissive: [(color ? color[0] : 0.9) * 0.45, (color ? color[1] : 0.8) * 0.45, (color ? color[2] : 0.35) * 0.45],
      specPower: 42, specStrength: 0.6,
      update: (m, t) => {
        m.pos[1] = y + Math.sin(t * 2.8 + x) * 0.04;
        m.rot[1] = t * 0.9;
      }
    });
    const light = engine.addLight({
      pos: [x, y + 0.3, z],
      color: color || [0.45, 0.85, 1.0],
      range: 2.8,
      pulse: 2.4
    });
    const obj = { id, type: 'pickup', itemId, label: label || `برداشتن ${ITEMS[itemId].name}`, x, y, z, radius: 2.4, mesh, light };
    interactables.push(obj);
    return obj;
  }

  /* Reusable interactive blast/sliding door */
  function addDoor(interactables, engine, colliders, unlockedSet, opts) {
    const isOpen = unlockedSet.has(opts.id);
    const sx = opts.sx || 2.2, sy = opts.sy || 2.9, sz = opts.sz || 0.25;
    const m = addBox(engine, colliders, opts.x, sy * 0.5, opts.z, sx, sy, sz, {
      tex: opts.tex || 'blastDoor',
      color: opts.color || [0.9, 0.92, 0.96],
      specPower: 28, specStrength: 0.35
    }, !isOpen, true);
    const col = !isOpen ? colliders[colliders.length - 1] : null;
    if (isOpen) {
      m.pos[0] += opts.axis === 'x' ? 0 : sx * 0.92;
      m.pos[2] += opts.axis === 'x' ? sz * 0.92 : 0;
      m.visible = false;
    }
    const statusLight = engine.addLight({
      pos: [opts.x, sy + 0.2, opts.z + (opts.lightOffsetZ || 0.5)],
      color: isOpen ? [0.2, 0.95, 0.45] : [0.95, 0.2, 0.16],
      range: 3.8
    });
    const obj = Object.assign({
      type: 'door', mesh: m, collider: col, statusLight, open: isOpen, radius: 2.7
    }, opts);
    interactables.push(obj);
    return obj;
  }

  /* Reusable Metro Station scene builder (used by both Main Menu & Chapter 2) */
  function buildStationGeometry(engine, colliders, withPlayerProps, save) {
    engine.fogColor = [0.025, 0.04, 0.072];
    engine.fogDensity = 0.046;
    engine.ambient = [0.16, 0.22, 0.30];

    // Wet reflective platform floor (Ref 01)
    addBox(engine, colliders, 0, -0.1, 0, 16, 0.2, 40, {
      tex: 'wetTile', uvScale: [6, 14], specPower: 52, specStrength: 0.78, color: [0.88, 0.93, 1.0]
    }, false);
    // Railway track bed pit on left (x < -4.5)
    addBox(engine, colliders, -7.8, -0.95, 0, 6.2, 0.2, 42, {
      tex: 'concrete', uvScale: [3, 14], color: [0.35, 0.36, 0.4], specStrength: 0.3
    }, false);
    // Rails
    addBox(engine, null, -6.2, -0.8, 0, 0.12, 0.12, 40, { tex: 'trainSteel', color: [0.7, 0.72, 0.76], specPower: 64, specStrength: 0.9 }, false);
    addBox(engine, null, -4.8, -0.8, 0, 0.12, 0.12, 40, { tex: 'trainSteel', color: [0.7, 0.72, 0.76], specPower: 64, specStrength: 0.9 }, false);
    // Parked dark metro train alongside platform (Ref 01)
    addBox(engine, colliders, -6.2, 1.15, 2, 3.0, 2.85, 26, {
      tex: 'trainSteel', uvScale: [1, 6], color: [0.46, 0.56, 0.72], specPower: 48, specStrength: 0.72
    }, true);
    // Glowing warm carriage windows along train side facing platform
    for (let wz = -9; wz <= 13; wz += 3.6) {
      engine.addMesh({
        geo: 'box', tex: 'white', pos: [-4.68, 1.55, wz], scale: [0.06, 1.0, 2.1],
        color: [1.0, 0.72, 0.34], emissive: [1.1, 0.72, 0.28], unlit: true
      });
    }
    // Red tail lamps on train front
    engine.addMesh({ geo: 'sphere', tex: 'white', pos: [-6.8, 0.8, -11.05], scale: [0.28, 0.28, 0.12], emissive: [2.4, 0.22, 0.16], unlit: true });
    engine.addMesh({ geo: 'sphere', tex: 'white', pos: [-5.6, 0.8, -11.05], scale: [0.28, 0.28, 0.12], emissive: [2.4, 0.22, 0.16], unlit: true });
    engine.addLight({ pos: [-6.2, 1.0, -11.8], color: [1.0, 0.22, 0.16], range: 9, pulse: 1.5 });

    // Iranian yellow-black platform safety curbstone strip (kerbIR)
    engine.addMesh({
      geo: 'box', tex: 'kerbIR', pos: [-4.22, 0.025, 0], scale: [39.0, 0.05, 0.42],
      rot: [0, Math.PI / 2, 0], uvScale: [13, 1], specPower: 34, specStrength: 0.4
    });

    // Invisible safety curb collider along platform edge so player doesn't fall into pit
    colliders.push({ minX: -4.8, maxX: -4.05, minY: 0, maxY: 2.5, minZ: -20, maxZ: 20, enabled: true, blocksSight: false });

    // Back wall, left wall, ceiling, front wall — glossy Persian geometric metro tiles (tilePersian)
    addBox(engine, colliders, 7.6, 2.6, 0, 0.5, 5.4, 40, { tex: 'tilePersian', uvScale: [10, 2], color: [0.84, 0.90, 0.96], specPower: 46, specStrength: 0.58 }, true);
    addBox(engine, colliders, -9.8, 2.6, 0, 0.5, 5.4, 40, { tex: 'tilePersian', uvScale: [10, 2], color: [0.64, 0.72, 0.80], specPower: 40, specStrength: 0.45 }, true);
    addBox(engine, colliders, 0, 5.1, 0, 20, 0.4, 40, { tex: 'ceilingGrate', uvScale: [7, 14], color: [0.68, 0.74, 0.84], specStrength: 0.28 }, false);
    // Floor debris & grime decal patches for lived-in abandoned realism
    [[-1.2, 4.2, 2.2], [2.0, -2.5, 2.6], [-0.4, -12.0, 2.4], [1.6, 11.4, 2.0]].forEach(([dx, dz, ds]) => {
      engine.addMesh({
        geo: 'plane', tex: 'debrisDecal', pos: [dx, 0.015, dz], scale: [ds, ds, 1],
        rot: [-Math.PI / 2, 0, dx], alpha: 0.85
      });
    });
    addBox(engine, colliders, 0, 2.6, 19.5, 20, 5.4, 0.6, { tex: 'tilePersian', uvScale: [6, 2], color: [0.76, 0.82, 0.90], specPower: 44, specStrength: 0.52 }, true);
    addBox(engine, colliders, 0, 2.6, -19.5, 20, 5.4, 0.6, { tex: 'tilePersian', uvScale: [6, 2], color: [0.76, 0.82, 0.90], specPower: 44, specStrength: 0.52 }, true);

    // Support pillars with Persian tiled finish & glowing "M Metro" hanging signs (Ref 01)
    for (let pz = -12; pz <= 12; pz += 8) {
      addBox(engine, colliders, 0.9, 2.5, pz, 0.65, 5.0, 0.65, { tex: 'tilePersian', uvScale: [1, 2], color: [0.80, 0.86, 0.92], specPower: 48, specStrength: 0.56 }, true);
      addShadowBlob(engine, 0.9, pz, 1.55, 1.55, 0.66);
      addCeilingLight(engine, 0.0, 4.75, pz, [0.55, 0.80, 1.0], 13.5, pz === -4 ? 0.82 : 0.0);
    }
    // Overhead steel ceiling cross-beams framing station perspective
    for (let bz = -16; bz <= 16; bz += 8) {
      addBox(engine, null, 0, 4.84, bz, 17.6, 0.32, 0.42, {
        tex: 'trainSteel', color: [0.28, 0.32, 0.38], specPower: 38, specStrength: 0.45
      }, false);
    }
    // Iconic hanging M Metro signs
    addBox(engine, null, -0.5, 3.35, -3.6, 2.6, 0.82, 0.18, {
      tex: 'metroSign', emissive: [0.42, 0.32, 0.12], specPower: 30, specStrength: 0.5
    }, false);
    addBox(engine, null, -0.5, 3.35, 6.2, 2.6, 0.82, 0.18, {
      tex: 'metroSign', emissive: [0.38, 0.28, 0.1], specPower: 30, specStrength: 0.5
    }, false);

    // Iranian Municipal Blue Direction Sign (خیابان انقلاب / سکوی صفر)
    engine.addMesh({
      geo: 'box', tex: 'tehranSign', pos: [2.4, 3.45, -10.5], scale: [3.2, 0.8, 0.14],
      emissive: [0.16, 0.26, 0.42], specPower: 36, specStrength: 0.48
    });

    // Backlit Tehran Metro Route Map Lightbox on right tiled wall
    engine.addMesh({
      geo: 'box', tex: 'metroMapIR', pos: [7.26, 2.25, -1.2], scale: [3.2, 1.6, 0.12],
      rot: [0, -Math.PI / 2, 0], emissive: [0.22, 0.26, 0.32], specPower: 42, specStrength: 0.55
    });
    engine.addLight({ pos: [6.4, 2.25, -1.2], color: [0.55, 0.78, 1.0], range: 5.5 });

    // Iranian Station Notice Board on right tiled wall
    engine.addMesh({
      geo: 'box', tex: 'posterIR', pos: [7.27, 1.88, -9.2], scale: [1.18, 2.15, 0.08],
      rot: [0, -Math.PI / 2, 0], specPower: 18, specStrength: 0.16
    });

    // Iconic Blue Iranian Sadagheh Charity Box (صندوق صدقه) on bolted steel pedestal
    addBox(engine, colliders, 2.35, 0.34, 5.8, 0.26, 0.68, 0.26, {
      tex: 'trainSteel', color: [0.26, 0.30, 0.36], specPower: 42, specStrength: 0.55
    }, true, false);
    addBox(engine, null, 2.35, 0.03, 5.8, 0.48, 0.06, 0.48, {
      tex: 'trainSteel', color: [0.2, 0.22, 0.26]
    }, false);
    engine.addMesh({
      geo: 'box', tex: 'sadagheh', pos: [2.35, 1.18, 5.8], scale: [0.56, 1.0, 0.34],
      emissive: [0.06, 0.14, 0.28], specPower: 46, specStrength: 0.6
    });
    engine.addMesh({
      geo: 'box', tex: 'trainSteel', pos: [2.35, 1.71, 5.8], scale: [0.62, 0.06, 0.40],
      color: [0.16, 0.32, 0.56], specPower: 52, specStrength: 0.65
    });
    engine.addLight({ pos: [2.35, 2.15, 6.45], color: [1.0, 0.82, 0.48], range: 4.8 });
    addShadowBlob(engine, 2.35, 5.8, 1.15, 0.95, 0.72);

    // Iranian yellow platform safety bollards (میله ایمنی زرد-مشکی)
    [-13.5, 1.5, 13.5].forEach((bz) => {
      addBox(engine, colliders, -3.55, 0.42, bz, 0.18, 0.84, 0.18, {
        tex: 'kerbIR', uvScale: [1, 2], specPower: 38, specStrength: 0.45
      }, true, false);
    });

    // Platform benches (Ref 01) + Iranian street metal trash bin
    [-8, 0, 8].forEach((bz) => {
      addBox(engine, colliders, -1.8, 0.42, bz, 0.85, 0.12, 2.2, { tex: 'trainSteel', color: [0.22, 0.24, 0.28], specPower: 40, specStrength: 0.55 }, true, false);
      addBox(engine, null, -1.8, 0.82, bz, 0.12, 0.72, 2.2, { tex: 'trainSteel', color: [0.22, 0.24, 0.28] }, false);
      addShadowBlob(engine, -1.8, bz, 1.55, 2.85, 0.70);
    });
    // Green-slate street trash bin beside bench
    addBox(engine, colliders, -1.8, 0.45, -10.0, 0.48, 0.9, 0.48, {
      tex: 'trainSteel', color: [0.18, 0.36, 0.26], specPower: 36, specStrength: 0.42
    }, true, false);
    addShadowBlob(engine, -1.8, -10.0, 1.0, 1.0, 0.70);

    // Warm sodium lamp accent in distance
    engine.addLight({ pos: [4.2, 3.2, -12], color: [1.0, 0.68, 0.30], range: 11, flicker: 0.15 });
    engine.addLight({ pos: [4.2, 3.2, 10], color: [0.45, 0.75, 1.0], range: 11 });

    // Electrical Room partition on right side (x: 3.5..7.4, z: 2..12)
    addBox(engine, colliders, 3.6, 2.5, 7.0, 0.35, 5.0, 10.0, { tex: 'labWall', color: [0.7, 0.74, 0.8] }, true);
    addBox(engine, colliders, 5.6, 2.5, 12.0, 4.0, 5.0, 0.35, { tex: 'labWall' }, true);
    // Open doorway into electrical room at z: 2.0..4.0
    addBox(engine, colliders, 6.2, 2.5, 2.0, 2.5, 5.0, 0.35, { tex: 'labWall' }, true);

    // Iranian Metro Ticket / Card Charge Kiosk mounted flush on electrical room wall
    engine.addMesh({
      geo: 'box', tex: 'vendingIR', pos: [3.22, 1.06, 8.6], scale: [1.05, 2.1, 0.42],
      rot: [0, -Math.PI / 2, 0], emissive: [0.12, 0.28, 0.38], specPower: 48, specStrength: 0.65
    });
    addShadowBlob(engine, 3.15, 8.6, 1.05, 1.6, 0.74);
    colliders.push({ minX: 3.0, maxX: 3.45, minY: 0, maxY: 2.2, minZ: 8.05, maxZ: 9.15, enabled: true, blocksSight: false });
    engine.addLight({ pos: [2.5, 1.5, 8.6], color: [0.32, 0.86, 1.0], range: 4.5 });

    // Floating dust motes
    engine.setParticles({ minX: -4, maxX: 7, minY: 0.2, maxY: 4.6, minZ: -17, maxZ: 17, color: [0.65, 0.82, 1.0], size: 2.8 }, 110);

    if (!withPlayerProps) return { interactables: [], enemyConfig: null };

    const interactables = [];
    const collected = new Set(save.inventory);
    const unlocked = new Set(save.unlockedDoors);

    // Electrical Breaker Panel inside room (Puzzle: ch2_breaker)
    addBox(engine, colliders, 6.95, 1.45, 7.2, 0.45, 1.15, 0.95, {
      tex: 'elecPanel', emissive: save.completedPuzzles.includes('ch2_breaker') ? [0.1, 0.4, 0.18] : [0.35, 0.18, 0.05]
    }, true);
    interactables.push({
      id: 'ch2_breaker', type: 'puzzle', puzzleType: 'breaker',
      label: 'وصل کردن برق اضطراری', x: 6.5, y: 1.4, z: 7.2, radius: 2.6
    });

    // Collectible Access Card Alpha on security desk + guard tea flask prop (فلاسک چای نگهبانی)
    addBox(engine, colliders, 5.5, 0.52, -4.5, 1.4, 1.0, 2.2, { tex: 'trainSteel', color: [0.3, 0.34, 0.4] }, true, false);
    addShadowBlob(engine, 5.5, -4.5, 2.25, 3.05, 0.72);
    engine.addMesh({ geo: 'cyl', tex: 'white', pos: [5.78, 1.18, -3.72], scale: [0.11, 0.32, 0.11], color: [0.72, 0.14, 0.14], specPower: 64, specStrength: 0.82 });
    engine.addMesh({ geo: 'cyl', tex: 'white', pos: [5.78, 1.36, -3.72], scale: [0.09, 0.06, 0.09], color: [0.85, 0.85, 0.88], specPower: 72, specStrength: 0.9 });
    engine.addMesh({ geo: 'cyl', tex: 'white', pos: [5.52, 1.07, -3.68], scale: [0.065, 0.1, 0.065], color: [0.85, 0.38, 0.12], alpha: 0.85, specPower: 80, specStrength: 0.9 });
    addPickup(interactables, engine, collected, 'pickup_alpha_card', 'alpha_card', 5.3, 1.16, -4.3, 'برداشتن کارت دسترسی آلفا', [0.3, 0.82, 1.0]);
    addPickup(interactables, engine, collected, 'pickup_ch2_battery', 'battery', 5.3, 1.16, -5.0, 'برداشتن باتری لیتیومی', [0.35, 1.0, 0.55]);
    addPickup(interactables, engine, collected, 'pickup_fuse_core', 'fuse_core', 6.1, 1.16, 10.6, 'برداشتن فیوز مرکزی', [1.0, 0.72, 0.25]);
    addPickup(interactables, engine, collected, 'pickup_ch2_medkit', 'medkit', -1.8, 0.65, 8.0, 'برداشتن جعبه کمک‌های اولیه', [1.0, 0.3, 0.3]);

    // Interactive Sadagheh Charity Box (صندوق صدقه)
    interactables.push({
      id: 'sadagheh_ch2', type: 'coinbox', label: 'انداختن سکه در صندوق صدقه',
      x: 2.35, y: 1.18, z: 5.8, radius: 2.6
    });

    // Interactive Metro Card Charge Kiosk (دستگاه شارژ کارت بلیت مترو)
    interactables.push({
      id: 'vending_ch2', type: 'note', label: 'بررسی دستگاه شارژ کارت بلیت',
      x: 2.8, y: 1.1, z: 8.6, radius: 2.4,
      title: 'دستگاه شارژ کارت بلیت مترو',
      body: 'صفحه‌نمایش با صدای وزوز چشمک می‌زند:\n«خطا در ارتباط با شبکه مرکزی متروی تهران\nآخرین تراکنش ثبت‌شده: کارت آراد — ایستگاه صفر — ساعت ۰۳:۱۷ بامداد\nهشدار: اعتبار خروج مسدود شده است.»'
    });

    // Story Memo #04 on bench
    interactables.push({
      id: 'note_ch2_memo', type: 'note', label: 'خواندن یادداشت شماره ۴',
      x: -1.8, y: 0.75, z: -8.0, radius: 2.4,
      title: 'پروژه آستانه — یادداشت شماره ۰۴',
      body: 'برق تونل شماره ۱۳ پس از نوسان مهار قطع شد. وارد اتاق برق در سمت راست سکو شوید، مدار را وصل کنید و با کارت دسترسی آلفا درِ تونل ۱۳ را باز کنید. در تونل هرگز سر و صدا نکنید!'
    });
    engine.addMesh({ geo: 'box', tex: 'notePaper', pos: [-1.8, 0.52, -8.0], scale: [0.32, 0.02, 0.4], color: [0.95, 0.9, 0.8] });

    // Hiding locker
    addLocker(interactables, engine, colliders, 'locker_ch2_1', 6.8, -11.5, -Math.PI / 2);
    addShadowBlob(engine, 6.8, -11.5, 1.45, 1.45, 0.74);

    // Blast Door to Chapter 3: Tunnel 13
    addBox(engine, null, 1.8, 3.6, -18.9, 2.8, 0.7, 0.16, { tex: 'tunnelSign', emissive: [0.22, 0.22, 0.22] }, false);
    addDoor(interactables, engine, colliders, unlocked, {
      id: 'door_to_tunnel13', x: 1.8, z: -18.7, sx: 2.5, sy: 3.1, sz: 0.3,
      label: 'ورود به تونل ۱۳', requiresItem: 'alpha_card', requiresPuzzle: 'ch2_breaker',
      nextChapter: 3, lockedMsg: 'قفل است! ابتدا برق اتاق برق را وصل کنید و کارت دسترسی آلفا را بردارید.'
    });

    return {
      interactables,
      spawn: { x: 0.2, y: 0, z: 14.5, yaw: 0 },
      objective: save.completedPuzzles.includes('ch2_breaker')
        ? (save.inventory.includes('alpha_card') ? 'درِ امنیتی تونل ۱۳ را باز کنید.' : 'کارت دسترسی آلفا را از روی میز نگهبانی پیدا کنید.')
        : 'وارد اتاق برق شوید و مدار را وصل کنید.',
      surface: 'wet',
      enemyConfig: null,
      introSubtitle: 'آراد: «این ایستگاه در هیچ نقشه‌ای وجود ندارد... باید راهی برای وصل کردن برق پیدا کنم.»'
    };
  }

  /* Main Menu Animated Background (Ref 01 live 3D station) */
  function buildMenuScene(engine) {
    engine.clearScene();
    const colliders = [];
    buildStationGeometry(engine, colliders, false, { inventory: [], unlockedDoors: [], completedPuzzles: [] });
    return { colliders, interactables: [] };
  }

  /* CHAPTER 1: THE LAST TRAIN (Ref 02) */
  function buildChapter1(engine, save) {
    engine.clearScene();
    const colliders = [];
    const interactables = [];
    const collected = new Set(save.inventory);
    const unlocked = new Set(save.unlockedDoors);

    engine.fogColor = [0.022, 0.028, 0.045];
    engine.fogDensity = 0.055;
    engine.ambient = [0.18, 0.21, 0.27];

    // Carriage Floor (two connected metro cars, total z: -14 to +14)
    addBox(engine, colliders, 0, -0.1, 0, 3.8, 0.2, 28, {
      tex: 'trainFloor', uvScale: [1, 8], specPower: 46, specStrength: 0.65
    }, false);
    // Ceiling
    addBox(engine, colliders, 0, 2.85, 0, 3.8, 0.25, 28, { tex: 'trainSteel', color: [0.35, 0.38, 0.42] }, false);
    // Side Walls
    addBox(engine, colliders, -1.9, 1.4, 0, 0.2, 2.9, 28, { tex: 'trainSteel', uvScale: [10, 1], specPower: 42, specStrength: 0.55 }, true);
    addBox(engine, colliders, 1.9, 1.4, 0, 0.2, 2.9, 28, { tex: 'trainSteel', uvScale: [10, 1], specPower: 42, specStrength: 0.55 }, true);
    // Front & rear bulkheads
    addBox(engine, colliders, 0, 1.4, 14.0, 4.0, 2.9, 0.3, { tex: 'trainSteel' }, true);
    addBox(engine, colliders, 0, 1.4, -14.0, 4.0, 2.9, 0.3, { tex: 'blastDoor', color: [0.75, 0.78, 0.85] }, true);

    // Subtle dark windows + amber exterior spill strips (Ref 02)
    for (let wz = -11; wz <= 11; wz += 3.6) {
      engine.addMesh({ geo: 'box', tex: 'white', pos: [-1.78, 1.55, wz], scale: [0.04, 0.9, 1.9], color: [0.08, 0.11, 0.16], specPower: 80, specStrength: 0.9 });
      engine.addMesh({ geo: 'box', tex: 'white', pos: [1.78, 1.55, wz], scale: [0.04, 0.9, 1.9], color: [0.1, 0.08, 0.06], specPower: 80, specStrength: 0.9 });
      if (Math.abs(wz) % 7 < 3) {
        engine.addLight({ pos: [-1.45, 1.5, wz], color: [0.95, 0.62, 0.26], range: 5.2, flicker: 0.2 });
      }
    }

    // Crimson ribbed vinyl subway seats along left & right walls (Ref 02)
    [-10, -4, 4, 10].forEach((sz) => {
      // Left bench
      addBox(engine, colliders, -1.32, 0.38, sz, 0.78, 0.52, 2.8, { tex: 'trainSeat', specPower: 28, specStrength: 0.38 }, true, false);
      addBox(engine, null, -1.68, 0.85, sz, 0.14, 0.75, 2.8, { tex: 'trainSeat' }, false);
      // Right bench
      addBox(engine, colliders, 1.32, 0.38, sz, 0.78, 0.52, 2.8, { tex: 'trainSeat', specPower: 28, specStrength: 0.38 }, true, false);
      addBox(engine, null, 1.68, 0.85, sz, 0.14, 0.75, 2.8, { tex: 'trainSeat' }, false);
    });

    // Vertical stainless grab poles
    for (let pz = -9; pz <= 9; pz += 4.5) {
      engine.addMesh({ geo: 'cyl', tex: 'trainSteel', pos: [-0.62, 1.4, pz], scale: [0.06, 2.75, 0.06], color: [0.85, 0.88, 0.92], specPower: 72, specStrength: 0.9 });
      engine.addMesh({ geo: 'cyl', tex: 'trainSteel', pos: [0.62, 1.4, pz], scale: [0.06, 2.75, 0.06], color: [0.85, 0.88, 0.92], specPower: 72, specStrength: 0.9 });
    }

    // Overhead cool-blue flickering fluorescent strips (Ref 02)
    [-10, -3.5, 3.5, 10].forEach((lz, i) => {
      addCeilingLight(engine, 0, 2.68, lz, i === 2 ? [0.72, 0.88, 1.0] : [0.55, 0.76, 1.0], 8.5, i === 1 ? 0.85 : 0.15);
    });
    // Eerie crimson stop signal near front cab + Iranian metro safety notice & map
    engine.addLight({ pos: [0, 1.8, -13.0], color: [1.0, 0.16, 0.12], range: 6.5, pulse: 2.2 });
    engine.addMesh({
      geo: 'box', tex: 'posterIR', pos: [-1.77, 1.65, 7.6], scale: [0.68, 1.15, 0.04],
      rot: [0, Math.PI / 2, 0], specPower: 18, specStrength: 0.14
    });
    engine.addMesh({
      geo: 'box', tex: 'metroMapIR', pos: [1.77, 1.68, 0.0], scale: [1.6, 0.8, 0.04],
      rot: [0, -Math.PI / 2, 0], emissive: [0.16, 0.22, 0.3], specPower: 30, specStrength: 0.4
    });

    // Interconnected note + Emergency Key + Battery
    engine.addMesh({ geo: 'box', tex: 'notePaper', pos: [-1.25, 0.68, 4.0], scale: [0.28, 0.02, 0.34], color: [0.95, 0.9, 0.78] });
    interactables.push({
      id: 'note_ch1_warning', type: 'note', label: 'خواندن یادداشت پاره‌شده',
      x: -1.25, y: 0.85, z: 4.0, radius: 2.4,
      title: 'هشدار دست‌نویس',
      body: 'قطار بدون راننده ایستاد. بلندگو مرتب می‌گوید: «لطفاً در قطار بمانید.» باور نکن! کلید اضطراری را روی صندلی سمت راست کابین جلو پنهان کرده‌ام.'
    });
    addPickup(interactables, engine, collected, 'pickup_train_key', 'train_key', 1.25, 0.72, -10.2, 'برداشتن کلید اضطراری', [1.0, 0.82, 0.32]);
    addPickup(interactables, engine, collected, 'pickup_ch1_battery', 'battery', -1.25, 0.72, -3.8, 'برداشتن باتری لیتیومی', [0.35, 1.0, 0.55]);

    // Exit cab bulkhead to Chapter 2: Abandoned Station
    addDoor(interactables, engine, colliders, unlocked, {
      id: 'door_ch1_exit', x: 0, z: -13.7, sx: 1.8, sy: 2.45, sz: 0.25, tex: 'blastDoor',
      label: 'خروج به سکوی ایستگاه متروکه', requiresItem: 'train_key', nextChapter: 2,
      lockedMsg: 'در قفل است! کلید اضطراری را در واگن جلو پیدا کنید.'
    });

    engine.setParticles({ minX: -1.6, maxX: 1.6, minY: 0.2, maxY: 2.6, minZ: -13, maxZ: 13, color: [0.75, 0.85, 1.0], size: 2.2 }, 65);

    return {
      colliders,
      interactables,
      spawn: { x: 0, y: 0, z: 11.2, yaw: 0 },
      objective: 'داخل واگن‌ها را بگردید و کلید اضطراری قطار را پیدا کنید.',
      surface: 'metal',
      enemyConfig: null,
      introSubtitle: 'بلندگوی قطار: «لطفاً در قطار بمانید... ایستگاه بعدی در نقشه ثبت نشده است.»'
    };
  }

  /* CHAPTER 2: THE ABANDONED STATION (Ref 01) */
  function buildChapter2(engine, save) {
    engine.clearScene();
    const colliders = [];
    const data = buildStationGeometry(engine, colliders, true, save);
    return Object.assign({ colliders }, data);
  }

  /* CHAPTER 3: TUNNEL 13 (Ref 03) — Enemy AI Actively Patrols! */
  function buildChapter3(engine, save) {
    engine.clearScene();
    const colliders = [];
    const interactables = [];
    const collected = new Set(save.inventory);
    const unlocked = new Set(save.unlockedDoors);

    engine.fogColor = [0.025, 0.018, 0.016];
    engine.fogDensity = 0.052;
    engine.ambient = [0.14, 0.12, 0.11];

    // Long tunnel bed (z: -24 to +24)
    addBox(engine, colliders, 0, -0.1, 0, 8.8, 0.2, 52, {
      tex: 'wetTile', uvScale: [3, 18], color: [0.72, 0.65, 0.58], specPower: 52, specStrength: 0.8
    }, false);
    // Steel railway tracks
    addBox(engine, null, -1.1, 0.06, 0, 0.12, 0.12, 50, { tex: 'trainSteel', color: [0.68, 0.66, 0.64], specPower: 64, specStrength: 0.9 }, false);
    addBox(engine, null, 1.1, 0.06, 0, 0.12, 0.12, 50, { tex: 'trainSteel', color: [0.68, 0.66, 0.64], specPower: 64, specStrength: 0.9 }, false);
    for (let z = -22; z <= 22; z += 1.8) {
      addBox(engine, null, 0, 0.02, z, 2.8, 0.05, 0.22, { tex: 'tunnelWall', color: [0.42, 0.3, 0.2] }, false);
    }

    // Brick/concrete arched side walls & overhead crown
    addBox(engine, colliders, -4.4, 2.2, 0, 0.6, 4.6, 52, { tex: 'tunnelWall', uvScale: [14, 2] }, true);
    addBox(engine, colliders, 4.4, 2.2, 0, 0.6, 4.6, 52, { tex: 'tunnelWall', uvScale: [14, 2] }, true);
    addBox(engine, colliders, -3.1, 4.2, 0, 2.6, 0.6, 52, { tex: 'tunnelWall', rot: [0, 0, -0.42] }, false);
    addBox(engine, colliders, 3.1, 4.2, 0, 2.6, 0.6, 52, { tex: 'tunnelWall', rot: [0, 0, 0.42] }, false);
    addBox(engine, colliders, 0, 4.8, 0, 4.6, 0.6, 52, { tex: 'tunnelWall' }, false);
    // Tunnel end caps
    addBox(engine, colliders, 0, 2.4, 25.0, 9.5, 5.0, 0.6, { tex: 'blastDoor' }, true);
    addBox(engine, colliders, 0, 2.4, -25.0, 9.5, 5.0, 0.6, { tex: 'concrete' }, true);

    // Arched steel tunnel reinforcement ribs framing Tunnel 13 perspective
    for (let rz = -20; rz <= 20; rz += 6) {
      addBox(engine, null, -3.96, 1.9, rz, 0.28, 3.8, 0.32, { tex: 'rustPipe', color: [0.58, 0.54, 0.50], specStrength: 0.5 }, false);
      addBox(engine, null, 3.96, 1.9, rz, 0.28, 3.8, 0.32, { tex: 'rustPipe', color: [0.58, 0.54, 0.50], specStrength: 0.5 }, false);
      addBox(engine, null, -2.85, 3.98, rz, 2.4, 0.28, 0.32, { tex: 'trainSteel', rot: [0, 0, -0.44], color: [0.46, 0.44, 0.42] }, false);
      addBox(engine, null, 2.85, 3.98, rz, 2.4, 0.28, 0.32, { tex: 'trainSteel', rot: [0, 0, 0.44], color: [0.46, 0.44, 0.42] }, false);
      addBox(engine, null, 0, 4.5, rz, 4.2, 0.28, 0.34, { tex: 'trainSteel', color: [0.44, 0.42, 0.40] }, false);
    }

    // Bold "TUNNEL 13" sign mounted on right wall (Ref 03) + Iranian hazard kerb stripes
    addBox(engine, null, 4.02, 2.25, 11.5, 3.6, 1.05, 0.14, {
      tex: 'tunnelSign', rot: [0, -Math.PI / 2, 0], emissive: [0.22, 0.2, 0.18]
    }, false);
    engine.addMesh({
      geo: 'box', tex: 'kerbIR', pos: [-3.98, 0.14, 0], scale: [46.0, 0.28, 0.12],
      rot: [0, Math.PI / 2, 0], uvScale: [16, 1], color: [0.75, 0.72, 0.66]
    });
    engine.addMesh({
      geo: 'box', tex: 'kerbIR', pos: [3.98, 0.14, 0], scale: [46.0, 0.28, 0.12],
      rot: [0, -Math.PI / 2, 0], uvScale: [16, 1], color: [0.75, 0.72, 0.66]
    });
    engine.addMesh({
      geo: 'box', tex: 'posterIR', pos: [-4.02, 1.9, 17.5], scale: [1.05, 1.9, 0.08],
      rot: [0, Math.PI / 2, 0], color: [0.75, 0.72, 0.68]
    });
    // Small weathered Sadagheh charity box bolted near tunnel maintenance entry
    addBox(engine, colliders, 3.55, 0.34, 19.6, 0.22, 0.68, 0.22, {
      tex: 'trainSteel', color: [0.24, 0.26, 0.3]
    }, true, false);
    engine.addMesh({
      geo: 'box', tex: 'sadagheh', pos: [3.55, 1.12, 19.6], scale: [0.52, 0.92, 0.3],
      rot: [0, -Math.PI / 2, 0], emissive: [0.04, 0.09, 0.2], color: [0.85, 0.88, 0.92]
    });
    interactables.push({
      id: 'sadagheh_ch3', type: 'coinbox', label: 'انداختن سکه در صندوق صدقه',
      x: 3.55, y: 1.12, z: 19.6, radius: 2.5
    });
    // Red railway signal beacons (Ref 03)
    [-16, -4, 8, 18].forEach((sz, idx) => {
      const side = idx % 2 === 0 ? 3.1 : -3.1;
      addBox(engine, colliders, side, 1.3, sz, 0.22, 2.6, 0.22, { tex: 'trainSteel', color: [0.2, 0.2, 0.22] }, true, false);
      addShadowBlob(engine, side, sz, 0.9, 0.9, 0.72);
      engine.addMesh({
        geo: 'sphere', tex: 'white', pos: [side, 2.55, sz + 0.18], scale: [0.32, 0.32, 0.2],
        color: [1, 0.15, 0.1], emissive: [2.8, 0.2, 0.14], unlit: true
      });
      engine.addLight({ pos: [side * 0.72, 2.55, sz + 0.3], color: [1.0, 0.14, 0.1], range: 9.5, pulse: 2.0 });
    });
    // Distant cool-blue maintenance light
    engine.addLight({ pos: [0, 3.6, -21], color: [0.35, 0.68, 1.0], range: 14 });
    // Industrial corroded iron wall pipes (rustPipe) + floor rubble decals
    addBox(engine, null, 3.9, 1.0, 0, 0.25, 0.25, 48, { tex: 'rustPipe', uvScale: [1, 14], color: [0.82, 0.76, 0.70], specStrength: 0.55 }, false);
    addBox(engine, null, -3.9, 1.15, 0, 0.22, 0.22, 48, { tex: 'rustPipe', uvScale: [1, 14], color: [0.74, 0.76, 0.80], specStrength: 0.55 }, false);
    addBox(engine, null, 0, 4.46, 0, 3.2, 0.14, 48, { tex: 'ceilingGrate', uvScale: [2, 16], color: [0.58, 0.54, 0.52] }, false);
    [[-1.6, 14.5, 2.4], [1.8, 1.2, 2.2], [-0.5, -8.8, 2.6], [1.4, -18.0, 2.1]].forEach(([dx, dz, ds]) => {
      engine.addMesh({
        geo: 'plane', tex: 'debrisDecal', pos: [dx, 0.015, dz], scale: [ds, ds, 1],
        rot: [-Math.PI / 2, 0, dz * 0.4], alpha: 0.88
      });
    });

    // Hiding lockers along tunnel sides so player can evade the Entity!
    addLocker(interactables, engine, colliders, 'locker_ch3_1', -3.7, 13.0, Math.PI / 2);
    addLocker(interactables, engine, colliders, 'locker_ch3_2', 3.7, -2.5, -Math.PI / 2);
    addLocker(interactables, engine, colliders, 'locker_ch3_3', -3.7, -14.5, Math.PI / 2);
    addShadowBlob(engine, -3.7, 13.0, 1.4, 1.4, 0.74);
    addShadowBlob(engine, 3.7, -2.5, 1.4, 1.4, 0.74);
    addShadowBlob(engine, -3.7, -14.5, 1.4, 1.4, 0.74);

    // Collectible electrical components & note with keypad code 413
    addPickup(interactables, engine, collected, 'pickup_relay_coil', 'relay_coil', 3.3, 0.45, 3.5, 'برداشتن سیم‌پیچ رله', [1.0, 0.62, 0.22]);
    addPickup(interactables, engine, collected, 'pickup_ch3_battery', 'battery', -3.2, 0.45, 5.2, 'برداشتن باتری لیتیومی', [0.35, 1.0, 0.55]);
    addPickup(interactables, engine, collected, 'pickup_ch3_note', 'signal_note', 3.1, 0.45, 16.0, 'برداشتن گزارش فنی', [0.95, 0.88, 0.72]);

    // Keypad terminal beside far blast door (code: 413)
    addBox(engine, colliders, 2.2, 1.35, -23.9, 0.48, 0.62, 0.32, {
      tex: 'elecPanel', emissive: save.completedPuzzles.includes('ch3_keypad') ? [0.1, 0.5, 0.2] : [0.45, 0.14, 0.08]
    }, true);
    interactables.push({
      id: 'ch3_keypad', type: 'puzzle', puzzleType: 'keypad',
      label: 'وارد کردن رمز امنیتی', x: 2.0, y: 1.35, z: -23.3, radius: 2.8
    });

    // Exit door to Secret Laboratory (Chapter 4)
    addDoor(interactables, engine, colliders, unlocked, {
      id: 'door_to_lab', x: 0, z: -24.4, sx: 2.8, sy: 3.2, sz: 0.35,
      label: 'ورود به آزمایشگاه مخفی', requiresPuzzle: 'ch3_keypad', nextChapter: 4,
      lockedMsg: 'در مهر و موم است. گزارش فنی را بخوانید و رمز را روی صفحه‌کلید بزنید.'
    });

    engine.setParticles({ minX: -3.8, maxX: 3.8, minY: 0.2, maxY: 4.2, minZ: -23, maxZ: 23, color: [1.0, 0.45, 0.32], size: 2.6 }, 95);

    return {
      colliders,
      interactables,
      spawn: { x: 0, y: 0, z: 21.0, yaw: 0 },
      objective: 'از موجود مرموز در کمدها پنهان شوید، گزارش فنی را بردارید و رمز درِ آزمایشگاه را بزنید.',
      surface: 'wet',
      enemyConfig: {
        start: [0, 0, -10.5],
        waypoints: [[0, -16], [1.6, -4], [-1.5, 8], [0, -2]]
      },
      introSubtitle: 'هشدار تونل ۱۳: موجود ناشناخته‌ای در تاریکی پرسه می‌زند. آرام حرکت کنید!'
    };
  }

  /* CHAPTER 4: THE SECRET LABORATORY (Ref 04) */
  function buildChapter4(engine, save) {
    engine.clearScene();
    const colliders = [];
    const interactables = [];
    const collected = new Set(save.inventory);
    const unlocked = new Set(save.unlockedDoors);

    engine.fogColor = [0.02, 0.048, 0.088];
    engine.fogDensity = 0.044;
    engine.ambient = [0.16, 0.26, 0.36];

    // Cold reflective lab floor
    addBox(engine, colliders, 0, -0.1, 0, 20, 0.2, 26, {
      tex: 'labFloor', uvScale: [8, 10], specPower: 58, specStrength: 0.85, color: [0.85, 0.96, 1.0]
    }, false);
    addBox(engine, colliders, 0, 4.9, 0, 20, 0.3, 26, { tex: 'ceilingGrate', uvScale: [6, 8], color: [0.65, 0.78, 0.88], specStrength: 0.3 }, false);
    // Outer walls
    addBox(engine, colliders, -9.8, 2.4, 0, 0.5, 5.0, 26, { tex: 'labWall', uvScale: [8, 2] }, true);
    addBox(engine, colliders, 9.8, 2.4, 0, 0.5, 5.0, 26, { tex: 'labWall', uvScale: [8, 2] }, true);
    addBox(engine, colliders, 0, 2.4, 12.8, 20, 5.0, 0.5, { tex: 'labWall', uvScale: [6, 2] }, true);
    addBox(engine, colliders, 0, 2.4, -12.8, 20, 5.0, 0.5, { tex: 'labWall', uvScale: [6, 2] }, true);

    // Overhead cool cyan lights
    [-7, 0, 7].forEach((lz) => {
      addCeilingLight(engine, -3.5, 4.55, lz, [0.48, 0.85, 1.0], 13, 0);
      addCeilingLight(engine, 4.0, 4.55, lz, [0.35, 0.78, 1.0], 13, lz === 0 ? 0.4 : 0);
    });

    // HERO PROP: Glowing Cyan Glass Cryo Containment Cylinder with humanoid silhouette (Ref 04)
    addBox(engine, colliders, 5.2, 0.32, -2.5, 3.8, 0.65, 3.8, { tex: 'trainSteel', color: [0.32, 0.38, 0.46], specStrength: 0.7 }, true);
    addBox(engine, null, 5.2, 4.25, -2.5, 3.8, 0.55, 3.8, { tex: 'trainSteel', color: [0.32, 0.38, 0.46] }, false);
    addShadowBlob(engine, 5.2, -2.5, 5.2, 5.2, 0.62);
    // 4 vertical cryo containment framing stanchions with warning collars
    [[-1.65, -1.65], [1.65, -1.65], [-1.65, 1.65], [1.65, 1.65]].forEach(([ox, oz]) => {
      engine.addMesh({
        geo: 'cyl', tex: 'rustPipe', pos: [5.2 + ox, 2.3, -2.5 + oz], scale: [0.16, 3.55, 0.16],
        color: [0.62, 0.70, 0.78], specPower: 52, specStrength: 0.72
      });
    });
    // Suspended silhouette inside tube
    engine.addMesh({ geo: 'box', tex: 'concrete', pos: [5.2, 2.05, -2.5], scale: [0.48, 0.85, 0.28], color: [0.05, 0.14, 0.2] });
    engine.addMesh({ geo: 'sphere', tex: 'concrete', pos: [5.2, 2.68, -2.5], scale: [0.32, 0.36, 0.32], color: [0.05, 0.14, 0.2] });
    engine.addMesh({ geo: 'cyl', tex: 'concrete', pos: [5.2, 1.25, -2.5], scale: [0.22, 0.8, 0.22], color: [0.05, 0.14, 0.2] });
    // Glowing translucent cyan cryo glass cylinder
    engine.addMesh({
      geo: 'cylOpen', tex: 'cryoGlass', pos: [5.2, 2.3, -2.5], scale: [2.6, 3.35, 2.6],
      color: [0.45, 0.9, 1.0], emissive: [0.18, 0.72, 1.05], alpha: 0.55, unlit: true, doubleSided: true
    });
    engine.addLight({ pos: [5.2, 2.4, -2.5], color: [0.18, 0.82, 1.0], range: 14, pulse: 1.6 });

    // Multi-monitor Research Desks (Ref 04)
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

    // Server racks lining left wall
    [-8, -4, 0, 4, 8].forEach((rz) => {
      addBox(engine, colliders, -8.5, 1.35, rz, 1.1, 2.7, 1.6, { tex: 'elecPanel', color: [0.42, 0.52, 0.65] }, true);
      addShadowBlob(engine, -8.4, rz, 1.8, 2.2, 0.72);
    });

    // Hiding Lockers
    addLocker(interactables, engine, colliders, 'locker_ch4_1', 8.8, 7.5, -Math.PI / 2);
    addLocker(interactables, engine, colliders, 'locker_ch4_2', -8.8, -10.5, Math.PI / 2);
    addShadowBlob(engine, 8.8, 7.5, 1.45, 1.45, 0.74);
    addShadowBlob(engine, -8.8, -10.5, 1.45, 1.45, 0.74);

    // Signal Synchronization Oscilloscope Puzzle Console
    interactables.push({
      id: 'ch4_signal', type: 'puzzle', puzzleType: 'signal',
      label: 'همگام‌سازی سیگنال زیستی', x: -3.5, y: 1.25, z: -2.0, radius: 2.8
    });

    // Master Keycard & Lab Dossier
    addPickup(interactables, engine, collected, 'pickup_master_card', 'master_card', -4.2, 1.06, 3.3, 'برداشتن کارت مستر مدیر', [0.35, 0.9, 1.0]);
    addPickup(interactables, engine, collected, 'pickup_ch4_battery', 'battery', 2.2, 0.4, 9.4, 'برداشتن باتری لیتیومی', [0.35, 1.0, 0.55]);
    engine.addMesh({ geo: 'box', tex: 'notePaper', pos: [2.2, 0.45, -6.5], scale: [0.34, 0.02, 0.4], color: [0.95, 0.92, 0.85] });
    interactables.push({
      id: 'note_ch4_dossier', type: 'note', label: 'خواندن پرونده پروژه آستانه',
      x: 2.2, y: 0.7, z: -6.5, radius: 2.6,
      title: 'پروژه آستانه — گزارش نهایی',
      body: 'آن موجود هرگز از بیرون نیامده بود. او سایه‌ی تشدیدشده‌ی منولیتی است که زیر ایستگاه صفر قرار دارد. سیگنال آزمایشگاه را همگام‌سازی کنید تا آسانسور اعماق باز شود.'
    });

    // Lift Door to Chapter 5: The Last Station
    addDoor(interactables, engine, colliders, unlocked, {
      id: 'door_to_final', x: 0, z: -12.3, sx: 2.8, sy: 3.1, sz: 0.35,
      label: 'فرود به آخرین ایستگاه', requiresItem: 'master_card', requiresPuzzle: 'ch4_signal',
      nextChapter: 5, lockedMsg: 'نیازمند کارت مستر و همگام‌سازی سیگنال است.'
    });

    engine.setParticles({ minX: -8, maxX: 8, minY: 0.2, maxY: 4.5, minZ: -11, maxZ: 11, color: [0.35, 0.88, 1.0], size: 2.6 }, 120);

    return {
      colliders,
      interactables,
      spawn: { x: 0, y: 0, z: 10.5, yaw: 0 },
      objective: 'کارت مستر را بردارید، سیگنال آزمایشگاه را همگام کنید و به آخرین ایستگاه بروید.',
      surface: 'wet',
      enemyConfig: {
        start: [1.5, 0, -8.5],
        waypoints: [[1.5, -8.5], [1.5, 4.5], [-6.2, 4.5], [-6.2, -8.5]]
      },
      introSubtitle: 'آزمایشگاه بخش صفر: پایداری کپسول کرایو فقط ۱۴ درصد است!'
    };
  }

  /* CHAPTER 5: THE LAST STATION — Control Room (Ref 07) + Monolith Chamber (Ref 08) */
  function buildChapter5(engine, save) {
    engine.clearScene();
    const colliders = [];
    const interactables = [];
    const unlocked = new Set(save.unlockedDoors);

    engine.fogColor = [0.022, 0.032, 0.068];
    engine.fogDensity = 0.038;
    engine.ambient = [0.16, 0.22, 0.34];

    // Combined Floor (Control Room z: 0..16, Monolith Chamber z: -22..0)
    addBox(engine, colliders, 0, -0.1, -3, 18, 0.2, 42, {
      tex: 'labFloor', uvScale: [7, 14], specPower: 64, specStrength: 0.88
    }, false);
    addBox(engine, colliders, 0, 5.4, -3, 18, 0.4, 42, { tex: 'concrete', color: [0.22, 0.25, 0.32] }, false);
    // Side walls
    addBox(engine, colliders, -8.8, 2.7, -3, 0.5, 5.6, 42, { tex: 'labWall', uvScale: [12, 2] }, true);
    addBox(engine, colliders, 8.8, 2.7, -3, 0.5, 5.6, 42, { tex: 'labWall', uvScale: [12, 2] }, true);
    addBox(engine, colliders, 0, 2.7, 17.5, 18, 5.6, 0.5, { tex: 'blastDoor' }, true);
    addBox(engine, colliders, 0, 2.7, -23.5, 18, 5.6, 0.5, { tex: 'monolith', color: [0.4, 0.42, 0.5] }, true);

    // CONTROL ROOM (Ref 07): Bank of glowing blue CRT/LCD diagnostic monitors
    addBox(engine, colliders, 0, 0.5, 8.0, 5.4, 0.95, 1.4, { tex: 'trainSteel', color: [0.24, 0.28, 0.34] }, true, false);
    addShadowBlob(engine, 0, 8.0, 6.4, 2.3, 0.72);
    [-6.5, -3.5, 3.5, 6.5].forEach((mx) => {
      engine.addMesh({
        geo: 'box', tex: mx > 5 ? 'monitorWarn' : 'monitorBlue',
        pos: [mx, 2.3, 11.2], scale: [2.2, 1.35, 0.14],
        emissive: mx > 5 ? [0.75, 0.28, 0.05] : [0.25, 0.65, 0.95], unlit: true
      });
    });
    [-1.8, 0, 1.8].forEach((mx) => {
      engine.addMesh({
        geo: 'box', tex: 'monitorBlue',
        pos: [mx, 1.32, 7.6], scale: [1.3, 0.72, 0.1],
        emissive: [0.3, 0.72, 1.0], unlit: true
      });
    });
    engine.addLight({ pos: [0, 2.8, 8.0], color: [0.25, 0.75, 1.0], range: 14 });
    engine.addLight({ pos: [6.2, 2.6, 10.5], color: [1.0, 0.6, 0.18], range: 7.5 });
    // Tehran Metro Route Map mounted on Control Room wall for narrative continuity
    engine.addMesh({
      geo: 'box', tex: 'metroMapIR', pos: [-8.48, 2.35, 6.2], scale: [3.0, 1.5, 0.12],
      rot: [0, Math.PI / 2, 0], emissive: [0.24, 0.28, 0.36], specPower: 42, specStrength: 0.55
    });

    // Divider arch separating Control Room from Final Chamber
    addBox(engine, colliders, -5.8, 2.7, 1.5, 6.2, 5.4, 0.6, { tex: 'labWall' }, true);
    addBox(engine, colliders, 5.8, 2.7, 1.5, 6.2, 5.4, 0.6, { tex: 'labWall' }, true);

    // Final Power Matrix Puzzle Console in Control Room
    interactables.push({
      id: 'ch5_matrix', type: 'puzzle', puzzleType: 'breaker',
      label: 'فعال‌سازی ماتریس کنترل مرکزی', x: 0, y: 1.3, z: 7.0, radius: 3.0
    });

    // MONOLITH CHAMBER (Ref 08B): Towering jagged obsidian monolith pulsing crimson!
    addBox(engine, colliders, 0, 0.35, -13.5, 5.8, 0.7, 5.8, { tex: 'concrete', color: [0.22, 0.24, 0.3] }, true);
    addShadowBlob(engine, 0, -13.5, 7.6, 7.6, 0.72);
    // Flanking angled containment pillars framing the monolith chamber
    [[-4.4, -15.5, 0.18], [4.4, -15.5, -0.18], [-4.8, -10.8, 0.14], [4.8, -10.8, -0.14]].forEach(([px, pz, tilt]) => {
      engine.addMesh({
        geo: 'box', tex: 'monolith', pos: [px, 2.7, pz], scale: [0.85, 5.4, 0.85],
        rot: [0, 0, tilt], color: [0.34, 0.36, 0.44], specPower: 54, specStrength: 0.75
      });
    });
    engine.addMesh({
      geo: 'box', tex: 'monolith', pos: [0, 2.9, -13.5], scale: [2.3, 4.9, 1.6],
      emissive: [0.85, 0.08, 0.12], specPower: 64, specStrength: 0.9,
      update: (m, t) => {
        const p = 0.72 + 0.32 * Math.sin(t * 2.1);
        m.emissive[0] = 0.95 * p;
        m.emissive[1] = 0.08 * p;
        m.emissive[2] = 0.16 * p;
      }
    });
    engine.addLight({ pos: [0, 3.0, -11.5], color: [1.0, 0.14, 0.22], range: 16, pulse: 2.0 });

    // Emergency Exit Dawn Portal on West Chamber Wall (Ending A trigger)
    engine.addMesh({
      geo: 'box', tex: 'dawnExit', pos: [-8.3, 1.9, -12.0], scale: [2.6, 3.1, 0.16],
      rot: [0, Math.PI / 2, 0], emissive: [1.0, 0.65, 0.25], unlit: true
    });
    engine.addLight({ pos: [-6.6, 2.2, -12.0], color: [1.0, 0.7, 0.32], range: 11 });

    // ENDING A: Escape the Station
    interactables.push({
      id: 'ending_a_trigger', type: 'ending', endingId: 'A',
      label: 'پایان اول — فرار به سطح زمین', x: -7.2, y: 1.5, z: -12.0, radius: 3.6,
      requiresPuzzle: 'ch5_matrix'
    });

    // ENDING B: Discover the Truth
    interactables.push({
      id: 'ending_b_trigger', type: 'ending', endingId: 'B',
      label: 'پایان دوم — فعال‌سازی منولیت و کشف حقیقت', x: 0, y: 1.6, z: -10.8, radius: 3.8,
      requiresPuzzle: 'ch5_matrix'
    });

    engine.setParticles({ minX: -7.5, maxX: 7.5, minY: 0.2, maxY: 5.0, minZ: -20, maxZ: 15, color: [0.95, 0.25, 0.32], size: 3.2 }, 150);

    return {
      colliders,
      interactables,
      spawn: { x: 0, y: 0, z: 14.5, yaw: 0 },
      objective: save.completedPuzzles.includes('ch5_matrix')
        ? 'سرنوشت را در تالار نهایی انتخاب کنید: خروجی سطح زمین یا هسته منولیت.'
        : 'ماتریس کنترل مرکزی را فعال کنید.',
      surface: 'wet',
      enemyConfig: null,
      introSubtitle: 'آخرین ایستگاه: همه‌چیز اینجا به پایان می‌رسد. برق مرکزی را وصل کنید و تصمیم بگیرید.'
    };
  }

  /* DISTINCT 3D ENDING A SCENE — Golden Dawn Escape Tunnel (Ref 08A) */
  function buildEndingAScene(engine) {
    engine.clearScene();
    engine.fogColor = [0.22, 0.14, 0.08];
    engine.fogDensity = 0.032;
    engine.ambient = [0.55, 0.38, 0.22];

    addBox(engine, null, 0, -0.1, 0, 10, 0.2, 46, { tex: 'wetTile', uvScale: [4, 16], specPower: 60, specStrength: 0.9, color: [1.0, 0.85, 0.65] }, false);
    addBox(engine, null, -4.8, 2.5, 0, 0.6, 5.2, 46, { tex: 'tunnelWall', color: [0.85, 0.68, 0.5] }, false);
    addBox(engine, null, 4.8, 2.5, 0, 0.6, 5.2, 46, { tex: 'tunnelWall', color: [0.85, 0.68, 0.5] }, false);
    addBox(engine, null, 0, 5.1, 0, 10, 0.5, 46, { tex: 'tunnelWall', color: [0.7, 0.55, 0.4] }, false);

    // Warm golden sunrise exit wall (Ref 08A)
    engine.addMesh({ geo: 'plane', tex: 'dawnExit', pos: [0, 2.4, -22], scale: [10, 5.2, 1], emissive: [1.25, 0.88, 0.45], unlit: true });
    engine.addLight({ pos: [0, 2.5, -18], color: [1.0, 0.78, 0.42], range: 28 });

    // Waiting dawn train silhouetted against daylight
    addBox(engine, null, 1.8, 1.25, -11, 2.6, 2.6, 12, { tex: 'trainSteel', color: [0.75, 0.62, 0.48], specPower: 48, specStrength: 0.8 }, false);
    engine.addMesh({ geo: 'sphere', tex: 'white', pos: [1.0, 0.8, -4.95], scale: [0.28, 0.28, 0.1], emissive: [2.0, 1.4, 0.6], unlit: true });
    engine.addMesh({ geo: 'sphere', tex: 'white', pos: [2.6, 0.8, -4.95], scale: [0.28, 0.28, 0.1], emissive: [2.0, 1.4, 0.6], unlit: true });

    engine.setParticles({ minX: -4, maxX: 4, minY: 0.2, maxY: 4.5, minZ: -20, maxZ: 12, color: [1.0, 0.82, 0.48], size: 3.0 }, 110);
  }

  /* DISTINCT 3D ENDING B SCENE — Monolith Revelation Chamber (Ref 08B) */
  function buildEndingBScene(engine) {
    engine.clearScene();
    engine.fogColor = [0.028, 0.022, 0.072];
    engine.fogDensity = 0.036;
    engine.ambient = [0.22, 0.18, 0.36];

    addBox(engine, null, 0, -0.1, 0, 22, 0.2, 22, { tex: 'labFloor', uvScale: [8, 8], specPower: 72, specStrength: 0.95, color: [0.6, 0.65, 0.9] }, false);
    addBox(engine, null, 0, 0.5, -2, 6.4, 1.0, 6.4, { tex: 'concrete', color: [0.2, 0.22, 0.35] }, false);

    // Massive glowing obsidian monolith spinning slowly in final reveal
    engine.addMesh({
      geo: 'box', tex: 'monolith', pos: [0, 3.6, -2], scale: [2.5, 6.2, 2.2],
      emissive: [1.4, 0.12, 0.28], specPower: 80, specStrength: 1.0,
      update: (m, t) => {
        m.rot[1] = Math.sin(t * 0.4) * 0.18;
        const p = 0.8 + 0.35 * Math.sin(t * 3.0);
        m.emissive[0] = 1.5 * p;
        m.emissive[2] = 0.35 * p;
      }
    });
    engine.addLight({ pos: [0, 3.5, 1.0], color: [1.0, 0.15, 0.28], range: 22, pulse: 2.8 });
    engine.addLight({ pos: [-5, 4.0, -4], color: [0.2, 0.5, 1.0], range: 16 });
    engine.addLight({ pos: [5, 4.0, -4], color: [0.2, 0.5, 1.0], range: 16 });

    engine.setParticles({ minX: -8, maxX: 8, minY: 0.2, maxY: 6.5, minZ: -10, maxZ: 8, color: [1.0, 0.24, 0.38], size: 4.0 }, 180);
  }

  const CHAPTER_META = [
    { num: 1, title: 'آخرین قطار', fa: 'THE LAST TRAIN', mood: 'train', build: buildChapter1 },
    { num: 2, title: 'ایستگاه متروکه', fa: 'THE ABANDONED STATION', mood: 'station', build: buildChapter2 },
    { num: 3, title: 'تونل شماره ۱۳', fa: 'TUNNEL 13', mood: 'tunnel', build: buildChapter3 },
    { num: 4, title: 'آزمایشگاه مخفی', fa: 'THE SECRET LABORATORY', mood: 'lab', build: buildChapter4 },
    { num: 5, title: 'آخرین ایستگاه', fa: 'THE LAST STATION', mood: 'final', build: buildChapter5 }
  ];

  global.Levels = { ITEMS, CHAPTER_META, buildMenuScene, buildEndingAScene, buildEndingBScene };
})(window);
