/* THE LAST STATION - Detailed Multi-Part Manufactured 3D Props & Environment Builders */
(function (global) {
  'use strict';

  function addShadow(engine, x, z, sx, sz, alpha = 0.72) {
    return engine.addMesh({
      geo: 'plane', tex: 'shadowBlob',
      pos: [x, 0.016, z],
      scale: [sx, sz, 1],
      rot: [-Math.PI / 2, 0, 0],
      alpha, unlit: true
    });
  }

  function createPropGroup(engine, x, y, z, partsDef, animate = false) {
    const meshes = partsDef.map((d) => {
      const m = engine.addMesh(Object.assign({
        pos: [x + d.p[0], y + d.p[1], z + d.p[2]],
        scale: d.s,
        rot: d.r ? [d.r[0], d.r[1], d.r[2]] : [0, 0, 0]
      }, d.mat));
      return { m, lp: d.p, lr: d.r || [0, 0, 0] };
    });

    if (animate && meshes.length > 0) {
      const lead = meshes[0].m;
      lead.update = (_, t) => {
        const yaw = t * 1.15;
        const bob = Math.sin(t * 2.6 + x * 0.7) * 0.045;
        const sy = Math.sin(yaw), cy = Math.cos(yaw);
        for (let i = 0; i < meshes.length; i++) {
          const item = meshes[i];
          const lx = item.lp[0], ly = item.lp[1], lz = item.lp[2];
          item.m.pos[0] = x + lx * cy + lz * sy;
          item.m.pos[1] = y + ly + bob;
          item.m.pos[2] = z - lx * sy + lz * cy;
          item.m.rot[0] = item.lr[0];
          item.m.rot[1] = item.lr[1] + yaw;
          item.m.rot[2] = item.lr[2];
        }
      };
    }

    return {
      meshes,
      setVisible(v) {
        for (let i = 0; i < meshes.length; i++) meshes[i].m.visible = v;
      }
    };
  }

  /* 1. Detailed manufactured collectible models (NO raw single cubes!) */
  function createPickupModel(engine, itemId, x, y, z) {
    const brass = { tex: 'brassKey', color: [1.0, 0.90, 0.62], emissive: [0.24, 0.17, 0.06], roughness: 0.22, metallic: 0.94, specPower: 68, specStrength: 0.92 };
    const chrome = { tex: 'trainSteel', color: [0.85, 0.9, 0.96], roughness: 0.20, metallic: 0.95, specPower: 72, specStrength: 0.95 };

    if (itemId === 'train_key' || itemId === 'shop_key' || itemId === 'apt_key' || itemId === 'vault_key') {
      const tint = itemId === 'shop_key' ? [0.82, 0.90, 0.96] : itemId === 'apt_key' ? [0.96, 0.72, 0.42] : [1.0, 0.90, 0.62];
      const mBrass = Object.assign({}, brass, { color: tint });
      return createPropGroup(engine, x, y, z, [
        { p: [-0.08, 0.08, 0], s: [0.032, 0.028, 0.085], mat: { geo: 'box', ...mBrass } },
        { p: [0.08,  0.08, 0], s: [0.032, 0.028, 0.085], mat: { geo: 'box', ...mBrass } },
        { p: [-0.12, 0.08, 0.04], s: [0.03, 0.028, 0.09], r: [0, Math.PI / 2, 0], mat: { geo: 'box', ...mBrass } },
        { p: [-0.12, 0.08, -0.04], s: [0.03, 0.028, 0.09], r: [0, Math.PI / 2, 0], mat: { geo: 'box', ...mBrass } },
        { p: [-0.02, 0.08, 0], s: [0.04, 0.055, 0.055], r: [0, 0, Math.PI / 2], mat: { geo: 'cyl', ...chrome } },
        { p: [0.10, 0.08, 0], s: [0.032, 0.24, 0.032], r: [0, 0, Math.PI / 2], mat: { geo: 'cyl', ...mBrass } },
        { p: [0.15, 0.08, 0.04], s: [0.026, 0.022, 0.055], mat: { geo: 'box', ...mBrass } },
        { p: [0.19, 0.08, 0.05], s: [0.024, 0.022, 0.072], mat: { geo: 'box', ...mBrass } },
        { p: [0.22, 0.08, 0.035], s: [0.020, 0.022, 0.048], mat: { geo: 'box', ...mBrass } }
      ], true);
    }

    if (itemId === 'battery') {
      return createPropGroup(engine, x, y, z, [
        { p: [0, 0.13, 0], s: [0.13, 0.24, 0.13], mat: { geo: 'cyl', tex: 'batteryLabel', emissive: [0.16, 0.22, 0.12], roughness: 0.28, metallic: 0.58 } },
        { p: [0, 0.015, 0], s: [0.138, 0.03, 0.138], mat: { geo: 'cyl', ...chrome } },
        { p: [0, 0.255, 0], s: [0.136, 0.026, 0.136], mat: { geo: 'cyl', ...chrome } },
        { p: [0, 0.28, 0], s: [0.052, 0.032, 0.052], mat: { geo: 'cyl', ...brass } }
      ], true);
    }

    if (itemId === 'medkit') {
      return createPropGroup(engine, x, y, z, [
        { p: [0, 0.11, 0], s: [0.34, 0.18, 0.24], mat: { geo: 'box', tex: 'white', color: [0.84, 0.16, 0.15], emissive: [0.18, 0.03, 0.03], roughness: 0.36, metallic: 0.18 } },
        { p: [0, 0.205, 0], s: [0.14, 0.018, 0.042], mat: { geo: 'box', tex: 'white', color: [0.98, 0.98, 0.98], emissive: [0.22, 0.22, 0.22] } },
        { p: [0, 0.205, 0], s: [0.042, 0.018, 0.14], mat: { geo: 'box', tex: 'white', color: [0.98, 0.98, 0.98], emissive: [0.22, 0.22, 0.22] } },
        { p: [-0.09, 0.12, 0.125], s: [0.045, 0.06, 0.022], mat: { geo: 'box', ...chrome } },
        { p: [0.09,  0.12, 0.125], s: [0.045, 0.06, 0.022], mat: { geo: 'box', ...chrome } },
        { p: [0, 0.12, -0.14], s: [0.14, 0.028, 0.028], mat: { geo: 'box', ...chrome } }
      ], true);
    }

    if (itemId === 'lavashak') {
      return createPropGroup(engine, x, y, z, [
        { p: [0, 0.07, 0], s: [0.26, 0.04, 0.16], mat: { geo: 'box', tex: 'clothDark', color: [0.58, 0.10, 0.16], emissive: [0.20, 0.04, 0.06], roughness: 0.28 } },
        { p: [-0.14, 0.07, 0], s: [0.04, 0.055, 0.16], mat: { geo: 'cyl', tex: 'white', color: [0.92, 0.88, 0.82], alpha: 0.85, roughness: 0.18 } },
        { p: [0.14, 0.07, 0], s: [0.04, 0.055, 0.16], mat: { geo: 'cyl', tex: 'white', color: [0.92, 0.88, 0.82], alpha: 0.85, roughness: 0.18 } },
        { p: [0, 0.092, 0], s: [0.14, 0.008, 0.09], mat: { geo: 'box', tex: 'yellowPack', color: [0.98, 0.84, 0.28], emissive: [0.22, 0.16, 0.02] } }
      ], true);
    }

    if (itemId === 'photo') {
      return createPropGroup(engine, x, y, z, [
        { p: [0, 0.09, 0], s: [0.24, 0.28, 0.016], mat: { geo: 'box', tex: 'white', color: [0.94, 0.90, 0.82], emissive: [0.16, 0.14, 0.10], roughness: 0.55 } },
        { p: [0, 0.115, 0.01], s: [0.20, 0.20, 0.008], mat: { geo: 'box', tex: 'nikiFace', color: [0.85, 0.78, 0.68], emissive: [0.10, 0.08, 0.06] } }
      ], true);
    }

    if (itemId === 'can_item' || itemId === 'can') {
      return createPropGroup(engine, x, y, z, [
        { p: [0, 0.10, 0], s: [0.14, 0.20, 0.14], mat: { geo: 'cyl', tex: 'trainSteel', color: [0.82, 0.85, 0.88], emissive: [0.12, 0.14, 0.18], roughness: 0.24, metallic: 0.92 } },
        { p: [0, 0.20, 0], s: [0.15, 0.02, 0.15], mat: { geo: 'cyl', ...chrome } },
        { p: [0, 0.005, 0], s: [0.15, 0.02, 0.15], mat: { geo: 'cyl', ...chrome } },
        { p: [0, 0.10, 0], s: [0.146, 0.08, 0.146], mat: { geo: 'cyl', tex: 'yellowPack', color: [0.86, 0.30, 0.22], roughness: 0.42 } }
      ], true);
    }

    if (itemId === 'yellow_ribbon') {
      return createPropGroup(engine, x, y, z, [
        { p: [-0.07, 0.08, 0], s: [0.12, 0.08, 0.06], r: [0, 0, 0.32], mat: { geo: 'sphere', tex: 'yellowPack', emissive: [0.24, 0.18, 0.02] } },
        { p: [0.07, 0.08, 0], s: [0.12, 0.08, 0.06], r: [0, 0, -0.32], mat: { geo: 'sphere', tex: 'yellowPack', emissive: [0.24, 0.18, 0.02] } },
        { p: [0, 0.08, 0], s: [0.055, 0.055, 0.065], mat: { geo: 'sphere', tex: 'yellowPack', emissive: [0.28, 0.22, 0.04] } }
      ], true);
    }

    if (itemId === 'camera') {
      return createPropGroup(engine, x, y, z, [
        { p: [0, 0.10, 0], s: [0.26, 0.16, 0.10], mat: { geo: 'box', tex: 'trainSteel', color: [0.18, 0.20, 0.24], roughness: 0.35 } },
        { p: [0, 0.10, 0.08], s: [0.11, 0.09, 0.11], r: [Math.PI / 2, 0, 0], mat: { geo: 'cyl', ...chrome } },
        { p: [0.08, 0.19, 0], s: [0.06, 0.03, 0.05], mat: { geo: 'box', tex: 'white', emissive: [0.45, 0.45, 0.35] } }
      ], true);
    }

    if (itemId === 'radio') {
      return createPropGroup(engine, x, y, z, [
        { p: [0, 0.13, 0], s: [0.16, 0.24, 0.07], mat: { geo: 'box', tex: 'trainSteel', color: [0.16, 0.22, 0.20], roughness: 0.42 } },
        { p: [0.05, 0.32, 0], s: [0.018, 0.24, 0.018], mat: { geo: 'cyl', ...chrome } },
        { p: [0, 0.19, 0.04], s: [0.10, 0.045, 0.012], mat: { geo: 'box', tex: 'white', color: [0.22, 0.85, 0.56], emissive: [0.15, 0.55, 0.34] } }
      ], true);
    }

    if (itemId === 'power_switch') {
      return createPropGroup(engine, x, y, z, [
        { p: [0, 0.14, 0], s: [0.22, 0.28, 0.10], mat: { geo: 'box', tex: 'elecPanel', emissive: [0.24, 0.08, 0.04] } },
        { p: [0, 0.15, 0.08], s: [0.04, 0.16, 0.04], r: [0.45, 0, 0], mat: { geo: 'cyl', ...brass } }
      ], true);
    }

    if (itemId === 'alpha_card' || itemId === 'master_card') {
      const isMaster = itemId === 'master_card';
      return createPropGroup(engine, x, y, z, [
        { p: [0, 0.08, 0], s: [0.28, 0.018, 0.18], mat: { geo: 'box', tex: 'white', color: isMaster ? [0.95, 0.72, 0.22] : [0.22, 0.68, 0.96], emissive: isMaster ? [0.32, 0.22, 0.05] : [0.08, 0.26, 0.42], roughness: 0.22, metallic: 0.4 } },
        { p: [0, 0.092, -0.05], s: [0.26, 0.008, 0.032], mat: { geo: 'box', tex: 'white', color: [0.1, 0.12, 0.15] } },
        { p: [-0.075, 0.093, 0.025], s: [0.055, 0.008, 0.045], mat: { geo: 'box', ...brass } }
      ], true);
    }

    if (itemId === 'fuse_core') {
      return createPropGroup(engine, x, y, z, [
        { p: [0, 0.10, 0], s: [0.11, 0.24, 0.11], r: [0, 0, Math.PI / 2], mat: { geo: 'cyl', tex: 'cryoGlass', color: [0.95, 0.85, 0.45], emissive: [0.42, 0.28, 0.08], alpha: 0.82 } },
        { p: [-0.12, 0.10, 0], s: [0.125, 0.06, 0.125], r: [0, 0, Math.PI / 2], mat: { geo: 'cyl', ...brass } },
        { p: [0.12,  0.10, 0], s: [0.125, 0.06, 0.125], r: [0, 0, Math.PI / 2], mat: { geo: 'cyl', ...brass } },
        { p: [0, 0.10, 0], s: [0.028, 0.20, 0.028], r: [0, 0, Math.PI / 2], mat: { geo: 'cyl', ...chrome } }
      ], true);
    }

    if (itemId === 'relay_coil') {
      return createPropGroup(engine, x, y, z, [
        { p: [0, 0.11, 0], s: [0.16, 0.20, 0.16], mat: { geo: 'cyl', tex: 'brassKey', color: [0.92, 0.48, 0.22], emissive: [0.22, 0.10, 0.04], roughness: 0.3, metallic: 0.88 } },
        { p: [0, 0.21, 0], s: [0.22, 0.026, 0.22], mat: { geo: 'cyl', ...chrome } },
        { p: [0, 0.015, 0], s: [0.22, 0.026, 0.22], mat: { geo: 'cyl', ...chrome } },
        { p: [0, 0.25, 0], s: [0.065, 0.06, 0.065], mat: { geo: 'cyl', ...chrome } }
      ], true);
    }

    if (itemId === 'power_cell') {
      return createPropGroup(engine, x, y, z, [
        { p: [0, 0.15, 0], s: [0.17, 0.30, 0.17], mat: { geo: 'cyl', tex: 'cryoGlass', color: [0.25, 0.92, 1.0], emissive: [0.2, 0.82, 1.0], alpha: 0.88 } },
        { p: [0, 0.30, 0], s: [0.20, 0.045, 0.20], mat: { geo: 'cyl', ...chrome } },
        { p: [0, 0.02, 0], s: [0.20, 0.045, 0.20], mat: { geo: 'cyl', ...chrome } },
        { p: [-0.095, 0.15, 0], s: [0.032, 0.26, 0.032], mat: { geo: 'box', ...brass } },
        { p: [0.095,  0.15, 0], s: [0.032, 0.26, 0.032], mat: { geo: 'box', ...brass } }
      ], true);
    }

    if (itemId === 'tape') {
      return createPropGroup(engine, x, y, z, [
        { p: [0, 0.065, 0], s: [0.30, 0.036, 0.20], mat: { geo: 'box', tex: 'trainSteel', color: [0.16, 0.18, 0.22], roughness: 0.34, metallic: 0.38 } },
        { p: [0, 0.086, -0.02], s: [0.25, 0.008, 0.10], mat: { geo: 'box', tex: 'notePaper', color: [0.95, 0.72, 0.32], emissive: [0.24, 0.15, 0.04] } },
        { p: [-0.065, 0.088, 0.038], s: [0.056, 0.014, 0.056], mat: { geo: 'cyl', ...chrome } },
        { p: [0.065, 0.088, 0.038], s: [0.056, 0.014, 0.056], mat: { geo: 'cyl', ...chrome } }
      ], true);
    }

    return createPropGroup(engine, x, y, z, [
      { p: [0, 0.04, 0], s: [0.30, 0.016, 0.38], mat: { geo: 'box', tex: 'woodCounter', color: [0.78, 0.62, 0.38], roughness: 0.8 } },
      { p: [0.01, 0.056, -0.01], s: [0.26, 0.012, 0.34], r: [0, 0.14, 0], mat: { geo: 'box', tex: 'notePaper', color: [0.96, 0.92, 0.84], emissive: [0.16, 0.14, 0.09] } },
      { p: [-0.09, 0.068, 0.11], s: [0.05, 0.014, 0.028], mat: { geo: 'box', ...chrome } }
    ], true);
  }

  /* 2. Full Multi-Part Abandoned Sedan Car */
  function addAbandonedCar(engine, colliders, cx, cz, rotY, tint = [0.68, 0.74, 0.82]) {
    const sy = Math.sin(rotY), cy = Math.cos(rotY);
    const place = (lx, ly, lz, sx, syy, sz, mat, rx = 0, ry = 0, rz = 0) => {
      return engine.addMesh(Object.assign({
        pos: [cx + lx * cy + lz * sy, ly, cz - lx * sy + lz * cy],
        scale: [sx, syy, sz],
        rot: [rx, ry + rotY, rz]
      }, mat));
    };
    const paint = { geo: 'box', tex: 'carPaint', color: tint, roughness: 0.28, metallic: 0.76, specPower: 52, specStrength: 0.78 };
    const glass = { geo: 'box', tex: 'glassPanel', color: [0.12, 0.17, 0.24], roughness: 0.10, metallic: 0.72, specPower: 84, specStrength: 0.94 };
    const tire = { geo: 'cyl', tex: 'asphalt', color: [0.14, 0.15, 0.17], roughness: 0.9 };
    const rim = { geo: 'cyl', tex: 'trainSteel', color: [0.72, 0.76, 0.8], roughness: 0.26, metallic: 0.92 };

    place(0, 0.56, 0, 1.88, 0.58, 4.18, paint);
    place(0, 0.36, 2.15, 1.94, 0.24, 0.22, { geo: 'box', tex: 'concrete', color: [0.18, 0.19, 0.21] });
    place(0, 0.36, -2.15, 1.94, 0.24, 0.22, { geo: 'box', tex: 'concrete', color: [0.18, 0.19, 0.21] });
    place(0, 1.12, -0.18, 1.62, 0.56, 2.05, paint);
    place(0, 1.10, 0.96, 1.54, 0.52, 0.08, glass, -0.46, 0, 0);
    place(0, 1.10, -1.28, 1.52, 0.48, 0.08, glass, 0.48, 0, 0);
    place(0.82, 1.11, -0.18, 0.04, 0.42, 1.72, glass);
    place(-0.82, 1.11, -0.18, 0.04, 0.42, 1.72, glass);
    [[-0.90, 1.28], [0.90, 1.28], [-0.90, -1.24], [0.90, -1.24]].forEach(([wx, wz]) => {
      place(wx, 0.34, wz, 0.66, 0.26, 0.66, tire, 0, 0, Math.PI / 2);
      place(wx + (wx > 0 ? 0.135 : -0.135), 0.34, wz, 0.38, 0.04, 0.38, rim, 0, 0, Math.PI / 2);
    });
    place(0, 0.54, 2.11, 0.96, 0.22, 0.06, { geo: 'box', tex: 'ceilingGrate', color: [0.22, 0.24, 0.26] });
    place(-0.62, 0.62, 2.11, 0.36, 0.16, 0.06, { geo: 'box', tex: 'white', color: [1.0, 0.9, 0.65], emissive: [0.9, 0.72, 0.38], unlit: true });
    place(0.62,  0.62, 2.11, 0.36, 0.16, 0.06, { geo: 'box', tex: 'white', color: [0.45, 0.42, 0.36] });
    place(-0.64, 0.62, -2.11, 0.36, 0.15, 0.06, { geo: 'box', tex: 'white', color: [1.0, 0.16, 0.12], emissive: [1.3, 0.12, 0.10], unlit: true });
    place(0.64,  0.62, -2.11, 0.36, 0.15, 0.06, { geo: 'box', tex: 'white', color: [1.0, 0.16, 0.12], emissive: [1.3, 0.12, 0.10], unlit: true });
    place(0.98, 0.94, 0.72, 0.18, 0.12, 0.10, paint);
    place(-0.98, 0.94, 0.72, 0.18, 0.12, 0.10, paint);
    addShadow(engine, cx, cz, 2.8, 4.9, 0.82);

    if (colliders) {
      const halfX = Math.abs(cy) * 1.0 + Math.abs(sy) * 2.15;
      const halfZ = Math.abs(sy) * 1.0 + Math.abs(cy) * 2.15;
      colliders.push({ minX: cx - halfX, maxX: cx + halfX, minY: 0, maxY: 1.5, minZ: cz - halfZ, maxZ: cz + halfZ, enabled: true, blocksSight: false });
    }
  }

  /* 3. Curved Industrial Streetlight Pole */
  function addStreetlight(engine, colliders, x, z, armDirX = 1, flicker = 0, addLight = true) {
    engine.addMesh({ geo: 'cyl', tex: 'trainSteel', pos: [x, 0.22, z], scale: [0.34, 0.44, 0.34], color: [0.22, 0.25, 0.29] });
    engine.addMesh({ geo: 'cyl', tex: 'trainSteel', pos: [x, 2.95, z], scale: [0.14, 5.5, 0.14], color: [0.28, 0.32, 0.36] });
    engine.addMesh({ geo: 'box', tex: 'trainSteel', pos: [x + armDirX * 0.85, 5.58, z], scale: [1.85, 0.11, 0.12], rot: [0, 0, armDirX * 0.10], color: [0.3, 0.34, 0.38] });
    engine.addMesh({ geo: 'box', tex: 'trainSteel', pos: [x + armDirX * 1.72, 5.64, z], scale: [0.58, 0.14, 0.28], color: [0.22, 0.26, 0.30] });
    engine.addMesh({ geo: 'box', tex: 'white', pos: [x + armDirX * 1.72, 5.54, z], scale: [0.46, 0.06, 0.20], color: [1.0, 0.78, 0.42], emissive: [2.2, 1.45, 0.62], unlit: true });
    engine.addMesh({ geo: 'plane', tex: 'lightCone', pos: [x + armDirX * 1.72, 2.9, z], scale: [4.2, 5.3, 1], color: [1.0, 0.74, 0.36], alpha: 0.18, unlit: true, additive: true, doubleSided: true });
    addShadow(engine, x, z, 0.9, 0.9, 0.68);
    if (colliders) {
      colliders.push({ minX: x - 0.24, maxX: x + 0.24, minY: 0, maxY: 5.5, minZ: z - 0.24, maxZ: z + 0.24, enabled: true, blocksSight: false });
    }
    if (addLight) {
      engine.addLight({ pos: [x + armDirX * 1.72, 5.0, z], color: [1.0, 0.72, 0.34], range: 15.5, flicker });
    }
  }

  /* 4. Stocked Convenience Store Shelf */
  function addShopShelf(engine, colliders, cx, cz, len = 3.6, rotY = 0) {
    const sx = Math.abs(Math.cos(rotY)) > 0.5 ? len : 0.78;
    const sz = Math.abs(Math.cos(rotY)) > 0.5 ? 0.78 : len;
    engine.addMesh({ geo: 'box', tex: 'shelfGoods', pos: [cx, 1.05, cz], scale: [len, 2.05, 0.68], rot: [0, rotY, 0], roughness: 0.44, metallic: 0.18 });
    engine.addMesh({ geo: 'box', tex: 'trainSteel', pos: [cx, 2.11, cz], scale: [len + 0.08, 0.08, 0.76], rot: [0, rotY, 0], color: [0.32, 0.36, 0.42] });
    addShadow(engine, cx, cz, sx + 0.6, sz + 0.6, 0.72);
    if (colliders) {
      colliders.push({ minX: cx - sx * 0.5, maxX: cx + sx * 0.5, minY: 0, maxY: 2.1, minZ: cz - sz * 0.5, maxZ: cz + sz * 0.5, enabled: true, blocksSight: true });
    }
  }

  /* 5. Street Concrete Jersey Barrier */
  function addBarrier(engine, colliders, cx, cz, rotY = 0) {
    const sx = Math.abs(Math.cos(rotY)) > 0.5 ? 2.2 : 0.56;
    const sz = Math.abs(Math.cos(rotY)) > 0.5 ? 0.56 : 2.2;
    engine.addMesh({ geo: 'box', tex: 'concrete', pos: [cx, 0.44, cz], scale: [2.1, 0.88, 0.48], rot: [0, rotY, 0], color: [0.76, 0.76, 0.74] });
    engine.addMesh({ geo: 'box', tex: 'kerbIR', pos: [cx, 0.82, cz], scale: [2.12, 0.18, 0.50], rot: [0, rotY, 0], uvScale: [3, 1] });
    addShadow(engine, cx, cz, sx + 0.7, sz + 0.7, 0.72);
    if (colliders) {
      colliders.push({ minX: cx - sx * 0.5, maxX: cx + sx * 0.5, minY: 0, maxY: 0.95, minZ: cz - sz * 0.5, maxZ: cz + sz * 0.5, enabled: true, blocksSight: false });
    }
  }

  /* 6. Weathered Metal Street Dumpster */
  function addDumpster(engine, colliders, cx, cz, rotY = 0) {
    engine.addMesh({ geo: 'box', tex: 'rustPipe', pos: [cx, 0.68, cz], scale: [1.8, 1.15, 1.08], rot: [0, rotY, 0], color: [0.24, 0.44, 0.32], roughness: 0.62, metallic: 0.65 });
    engine.addMesh({ geo: 'box', tex: 'trainSteel', pos: [cx, 1.32, cz], scale: [1.88, 0.14, 1.14], rot: [0.16, rotY, 0], color: [0.14, 0.16, 0.18] });
    addShadow(engine, cx, cz, 2.4, 1.6, 0.76);
    if (colliders) {
      const sx = Math.abs(Math.cos(rotY)) > 0.5 ? 1.85 : 1.12;
      const sz = Math.abs(Math.cos(rotY)) > 0.5 ? 1.12 : 1.85;
      colliders.push({ minX: cx - sx * 0.5, maxX: cx + sx * 0.5, minY: 0, maxY: 1.4, minZ: cz - sz * 0.5, maxZ: cz + sz * 0.5, enabled: true, blocksSight: true });
    }
  }

  /* 7. Bare Winter Urban Tree */
  function addUrbanTree(engine, colliders, x, z, scale = 1.0) {
    engine.addMesh({ geo: 'cyl', tex: 'woodCounter', pos: [x, 1.8 * scale, z], scale: [0.30 * scale, 3.6 * scale, 0.30 * scale], color: [0.42, 0.35, 0.28] });
    engine.addMesh({ geo: 'cyl', tex: 'woodCounter', pos: [x + 0.55 * scale, 3.4 * scale, z + 0.15 * scale], scale: [0.12 * scale, 2.1 * scale, 0.12 * scale], rot: [0.25, 0, -0.58], color: [0.38, 0.32, 0.26] });
    engine.addMesh({ geo: 'cyl', tex: 'woodCounter', pos: [x - 0.5 * scale, 3.6 * scale, z - 0.2 * scale], scale: [0.11 * scale, 2.0 * scale, 0.11 * scale], rot: [-0.2, 0, 0.62], color: [0.36, 0.3, 0.24] });
    engine.addMesh({ geo: 'sphere', tex: 'concrete', pos: [x, 4.4 * scale, z], scale: [2.4 * scale, 1.7 * scale, 2.3 * scale], color: [0.14, 0.19, 0.15], roughness: 0.94 });
    engine.addMesh({ geo: 'sphere', tex: 'concrete', pos: [x + 0.85 * scale, 4.0 * scale, z + 0.4 * scale], scale: [1.5 * scale, 1.2 * scale, 1.5 * scale], color: [0.12, 0.16, 0.13], roughness: 0.94 });
    addShadow(engine, x, z, 2.6 * scale, 2.6 * scale, 0.62);
    if (colliders) {
      colliders.push({ minX: x - 0.28, maxX: x + 0.28, minY: 0, maxY: 4.0, minZ: z - 0.28, maxZ: z + 0.28, enabled: true, blocksSight: false });
    }
  }

  /* 8. Persian Road Signpost */
  function addRoadSign(engine, colliders, x, z, rotY = 0) {
    engine.addMesh({ geo: 'cyl', tex: 'trainSteel', pos: [x, 1.55, z], scale: [0.10, 3.1, 0.10], color: [0.58, 0.62, 0.66] });
    engine.addMesh({ geo: 'box', tex: 'roadSign', pos: [x, 2.85, z], scale: [1.18, 1.18, 0.08], rot: [0, rotY, 0], emissive: [0.06, 0.14, 0.26] });
    addShadow(engine, x, z, 0.75, 0.75, 0.62);
    if (colliders) {
      colliders.push({ minX: x - 0.16, maxX: x + 0.16, minY: 0, maxY: 3.1, minZ: z - 0.16, maxZ: z + 0.16, enabled: true, blocksSight: false });
    }
  }

  /* 9. Authentic Octagonal Iranian Sadagheh Box (صندوق صدقه کمیته امداد) */
  function addSadaghehBox(engine, colliders, cx, cz, rotY = 0) {
    const sy = Math.sin(rotY), cy = Math.cos(rotY);
    const place = (lx, ly, lz, sx, syy, sz, mat, rx = 0, ry = 0, rz = 0) => {
      return engine.addMesh(Object.assign({
        pos: [cx + lx * cy + lz * sy, ly, cz - lx * sy + lz * cy],
        scale: [sx, syy, sz],
        rot: [rx, ry + rotY, rz]
      }, mat));
    };

    const navyMetal = { geo: 'box', tex: 'white', color: [0.055, 0.22, 0.44], roughness: 0.26, metallic: 0.62, specPower: 56, specStrength: 0.78 };
    const yellowHand = { geo: 'box', tex: 'white', color: [0.96, 0.74, 0.08], roughness: 0.28, metallic: 0.45, specPower: 48, specStrength: 0.66 };
    const yellowPost = { geo: 'box', tex: 'white', color: [0.90, 0.68, 0.08], roughness: 0.34, metallic: 0.52, specPower: 44, specStrength: 0.58 };
    const chrome = { geo: 'cyl', tex: 'trainSteel', color: [0.82, 0.88, 0.94], roughness: 0.16, metallic: 0.95, specPower: 76, specStrength: 0.96 };

    place(0, 0.03, 0, 0.44, 0.06, 0.44, { geo: 'box', tex: 'trainSteel', color: [0.16, 0.19, 0.24], roughness: 0.55, metallic: 0.72 });
    place(0, 0.42, 0, 0.13, 0.78, 0.13, yellowPost);
    place(0, 0.77, 0, 0.145, 0.06, 0.145, { geo: 'box', tex: 'white', color: [0.82, 0.18, 0.12], roughness: 0.42 });

    place(0, 1.24, 0, 0.56, 0.68, 0.34, navyMetal);
    place(0, 1.24, 0, 0.76, 0.36, 0.33, navyMetal);
    place(0, 1.60, 0, 0.44, 0.10, 0.32, navyMetal);
    place(0, 0.88, 0, 0.34, 0.14, 0.30, navyMetal);
    place(-0.27, 1.50, 0, 0.26, 0.16, 0.325, navyMetal, 0, 0, 0.62);
    place(0.27,  1.50, 0, 0.26, 0.16, 0.325, navyMetal, 0, 0, -0.62);
    place(-0.24, 0.98, 0, 0.28, 0.16, 0.315, navyMetal, 0, 0, -0.62);
    place(0.24,  0.98, 0, 0.28, 0.16, 0.315, navyMetal, 0, 0, 0.62);

    [-1, 1].forEach((side) => {
      place(side * 0.355, 1.25, 0.0, 0.11, 0.34, 0.355, yellowHand);
      place(side * 0.265, 1.49, 0.0, 0.24, 0.11, 0.348, yellowHand, 0, 0, side * -0.64);
      place(side * 0.235, 0.99, 0.0, 0.28, 0.12, 0.335, yellowHand, 0, 0, side * 0.66);
      place(side * 0.14,  0.86, 0.0, 0.14, 0.12, 0.32, yellowHand);
      place(side * 0.215, 1.33, 0.168, 0.06, 0.20, 0.04, yellowHand, 0, 0, side * 0.06);
      place(side * 0.215, 1.22, 0.168, 0.055, 0.06, 0.04, yellowHand);
    });

    place(0, 1.24, 0.176, 0.56, 0.74, 0.018, { geo: 'box', tex: 'sadagheh', emissive: [0.07, 0.14, 0.24], roughness: 0.22, metallic: 0.38, specPower: 60, specStrength: 0.72 });
    place(0, 1.24, -0.176, 0.52, 0.68, 0.016, navyMetal);
    place(0, 1.655, 0, 0.44, 0.022, 0.30, { geo: 'box', tex: 'sadaghehTop', roughness: 0.28, metallic: 0.52, specPower: 54, specStrength: 0.72 });
    place(0, 1.67, -0.04, 0.20, 0.014, 0.048, { geo: 'box', tex: 'trainSteel', color: [0.10, 0.16, 0.24] });
    place(0, 1.676, -0.04, 0.16, 0.012, 0.020, { geo: 'box', tex: 'white', color: [0.02, 0.02, 0.03], unlit: true });
    place(0, 1.678, 0.075, 0.056, 0.026, 0.056, chrome);
    place(0, 1.692, 0.075, 0.010, 0.008, 0.028, { geo: 'box', tex: 'white', color: [0.04, 0.05, 0.07], unlit: true });
    addShadow(engine, cx, cz, 1.18, 0.98, 0.76);

    if (colliders) {
      colliders.push({ minX: cx - 0.38, maxX: cx + 0.38, minY: 0, maxY: 1.72, minZ: cz - 0.26, maxZ: cz + 0.26, enabled: true, blocksSight: false });
    }
  }

  /* 10. Steel Railway Track + Wooden Sleepers */
  function addRailTrack(engine, x, zStart, zEnd, y = -0.85, gauge = 1.44) {
    const len = Math.abs(zEnd - zStart);
    const midZ = (zStart + zEnd) * 0.5;
    engine.addMesh({ geo: 'box', tex: 'trainSteel', pos: [x - gauge * 0.5, y + 0.08, midZ], scale: [0.11, 0.12, len], color: [0.68, 0.70, 0.74], roughness: 0.28, metallic: 0.92 });
    engine.addMesh({ geo: 'box', tex: 'trainSteel', pos: [x + gauge * 0.5, y + 0.08, midZ], scale: [0.11, 0.12, len], color: [0.68, 0.70, 0.74], roughness: 0.28, metallic: 0.92 });
    const step = 1.25;
    const minZ = Math.min(zStart, zEnd), maxZ = Math.max(zStart, zEnd);
    for (let z = minZ; z <= maxZ; z += step) {
      engine.addMesh({ geo: 'box', tex: 'woodCounter', pos: [x, y, z], scale: [gauge + 0.78, 0.09, 0.24], color: [0.26, 0.20, 0.15], roughness: 0.90 });
    }
  }

  /* 11. Broken Metro Bench */
  function addBrokenBench(engine, colliders, cx, cz, rotY = 0) {
    engine.addMesh({ geo: 'box', tex: 'woodCounter', pos: [cx, 0.42, cz], scale: [0.76, 0.08, 2.2], rot: [0.06, rotY, 0.05], color: [0.46, 0.36, 0.26], roughness: 0.85 });
    engine.addMesh({ geo: 'box', tex: 'trainSteel', pos: [cx - 0.18, 0.22, cz - 0.8], scale: [0.08, 0.42, 0.12], rot: [0, rotY, 0], color: [0.26, 0.28, 0.32] });
    engine.addMesh({ geo: 'box', tex: 'trainSteel', pos: [cx + 0.18, 0.22, cz + 0.8], scale: [0.08, 0.42, 0.12], rot: [0, rotY, 0.14], color: [0.26, 0.28, 0.32] });
    engine.addMesh({ geo: 'box', tex: 'woodCounter', pos: [cx + 0.30, 0.78, cz - 0.15], scale: [0.08, 0.45, 1.9], rot: [0.09, rotY, -0.18], color: [0.40, 0.30, 0.22], roughness: 0.88 });
    addShadow(engine, cx, cz, 1.4, 2.6, 0.72);
    if (colliders) {
      const sx = Math.abs(Math.cos(rotY)) > 0.5 ? 0.88 : 2.3;
      const sz = Math.abs(Math.cos(rotY)) > 0.5 ? 2.3 : 0.88;
      colliders.push({ minX: cx - sx * 0.5, maxX: cx + sx * 0.5, minY: 0, maxY: 0.9, minZ: cz - sz * 0.5, maxZ: cz + sz * 0.5, enabled: true, blocksSight: false });
    }
  }

  /* 12. Reflective Animated Water Puddle */
  function addWaterPuddle(engine, x, z, sx = 2.6, sz = 2.0) {
    return engine.addMesh({
      geo: 'plane', tex: 'glassPanel',
      pos: [x, 0.017, z],
      scale: [sx, sz, 1],
      rot: [-Math.PI / 2, 0, x * 0.4],
      color: [0.36, 0.48, 0.62],
      emissive: [0.03, 0.05, 0.08],
      roughness: 0.06, metallic: 0.85,
      specPower: 96, specStrength: 0.98,
      alpha: 0.52,
      update: (m, t) => {
        m.alpha = 0.48 + 0.07 * Math.sin(t * 2.2 + x + z);
      }
    });
  }

  /* 13. Wall Clock showing 03:17 */
  function addWallClock(engine, x, y, z, rotY = 0) {
    engine.addMesh({ geo: 'cyl', tex: 'trainSteel', pos: [x, y, z], scale: [0.82, 0.12, 0.82], rot: [Math.PI / 2, rotY, 0], color: [0.22, 0.24, 0.28], metallic: 0.85 });
    engine.addMesh({ geo: 'cyl', tex: 'clockFace', pos: [x + Math.sin(rotY) * 0.068, y, z + Math.cos(rotY) * 0.068], scale: [0.72, 0.02, 0.72], rot: [Math.PI / 2, rotY, 0], emissive: [0.18, 0.18, 0.16] });
  }

  /* 14. Overhead Industrial Pipe Bundle */
  function addOverheadPipes(engine, x, y, zStart, zEnd, count = 2) {
    const len = Math.abs(zEnd - zStart);
    const midZ = (zStart + zEnd) * 0.5;
    for (let i = 0; i < count; i++) {
      const ox = (i - (count - 1) * 0.5) * 0.24;
      engine.addMesh({
        geo: 'cyl', tex: i % 2 === 0 ? 'rustPipe' : 'trainSteel',
        pos: [x + ox, y - (i % 2) * 0.08, midZ],
        scale: [0.11 + (i % 2) * 0.03, len, 0.11 + (i % 2) * 0.03],
        rot: [Math.PI / 2, 0, 0],
        color: i % 2 === 0 ? [0.46, 0.34, 0.28] : [0.30, 0.34, 0.40]
      });
    }
  }

  /* 15. Scattered Newspapers / Debris */
  function addDebrisPaper(engine, x, z, scale = 1.6, rotY = 0) {
    return engine.addMesh({
      geo: 'plane', tex: 'debrisPaper',
      pos: [x, 0.015, z],
      scale: [scale, scale, 1],
      rot: [-Math.PI / 2, 0, rotY],
      alpha: 0.90
    });
  }

  /* 16. Wall-Mounted Breaker Switch Box */
  function addPowerSwitchProp(engine, x, y, z, rotY = 0, isOn = false) {
    const sy = Math.sin(rotY), cy = Math.cos(rotY);
    engine.addMesh({ geo: 'box', tex: 'elecPanel', pos: [x, y, z], scale: [0.46, 0.62, 0.18], rot: [0, rotY, 0], emissive: isOn ? [0.06, 0.32, 0.14] : [0.34, 0.08, 0.05] });
    const lever = engine.addMesh({
      geo: 'cyl', tex: 'brassKey',
      pos: [x + sy * 0.14, y + (isOn ? 0.12 : -0.10), z + cy * 0.14],
      scale: [0.045, 0.24, 0.045],
      rot: [isOn ? -0.55 : 0.55, rotY, 0]
    });
    const led = engine.addMesh({
      geo: 'sphere', tex: 'white',
      pos: [x + sy * 0.10, y + 0.22, z + cy * 0.10],
      scale: [0.06, 0.06, 0.04],
      color: isOn ? [0.2, 1.0, 0.45] : [1.0, 0.22, 0.16],
      emissive: isOn ? [0.4, 2.2, 0.9] : [2.2, 0.3, 0.2],
      unlit: true
    });
    return { lever, led };
  }

  /* 17. Metro PA Horn Speaker */
  function addPaSpeaker(engine, x, y, z, rotY = 0, cut = false) {
    const sy = Math.sin(rotY), cy = Math.cos(rotY);
    engine.addMesh({ geo: 'box', tex: 'trainSteel', pos: [x, y, z], scale: [0.32, 0.26, 0.24], rot: [0, rotY, 0], color: cut ? [0.22, 0.18, 0.18] : [0.32, 0.36, 0.42] });
    engine.addMesh({ geo: 'cyl', tex: 'trainSteel', pos: [x + sy * 0.16, y - 0.04, z + cy * 0.16], scale: [0.26, 0.18, 0.26], rot: [Math.PI / 2 + 0.2, rotY, 0], color: [0.18, 0.20, 0.24] });
    const led = engine.addMesh({
      geo: 'sphere', tex: 'white',
      pos: [x + sy * 0.13, y + 0.08, z + cy * 0.13],
      scale: [0.045, 0.045, 0.04],
      color: cut ? [0.15, 0.15, 0.15] : [1.0, 0.24, 0.16],
      emissive: cut ? [0, 0, 0] : [2.0, 0.4, 0.2],
      unlit: true
    });
    return { led };
  }

  global.Props3D = {
    addShadow,
    createPickupModel,
    addAbandonedCar,
    addStreetlight,
    addShopShelf,
    addBarrier,
    addDumpster,
    addUrbanTree,
    addRoadSign,
    addSadaghehBox,
    addRailTrack,
    addBrokenBench,
    addWaterPuddle,
    addWallClock,
    addOverheadPipes,
    addDebrisPaper,
    addPowerSwitchProp,
    addPaSpeaker
  };
})(window);
