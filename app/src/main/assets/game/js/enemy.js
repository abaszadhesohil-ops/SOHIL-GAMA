/* THE LAST STATION - Subject 09 (Niki): Organic Tall Girl-Form Horror Entity & Spatial AI */
(function (global) {
  'use strict';

  const AI_STATE = {
    IDLE: 'IDLE',
    PATROL: 'PATROL',
    INVESTIGATE: 'INVESTIGATE',
    HEAR_SOUND: 'HEAR_SOUND',
    STARE: 'STARE',
    SEARCH: 'SEARCH',
    CHASE: 'CHASE',
    LOSE_TARGET: 'LOSE_TARGET',
    RETURN_TO_PATROL: 'RETURN_TO_PATROL'
  };

  class MysteriousEntity {
    constructor(engine, config) {
      this.engine = engine;
      this.active = !!config;
      this.state = AI_STATE.PATROL;
      this.pos = { x: 0, y: 0, z: -18 };
      this.yaw = 0;
      this.waypoints = [];
      this.wpIndex = 0;
      this.lastKnown = null;
      this.stateTimer = 0;
      this.patrolSpeed = 1.85;
      this.investigateSpeed = 2.5;
      this.chaseSpeed = 3.55;
      this.curSpeed = 0;
      this.sightRange = 15.5;
      this.hearingRange = 14.5;
      this.catchDist = 1.18;
      this.lungeAmount = 0;
      this.animTime = 0;
      this.stepPhase = 0;
      this.lastStepSign = 1;
      this.alertedOnce = false;
      this.hasSeenPlayerOnce = false;
      this.onEvent = null;
      this.stuckTimer = 0;
      this.lastCheckPos = { x: 0, z: 0 };
      this.detourDir = 1;
      this.parts = null;
      this.auraLight = null;
      this.shadowBlob = null;
      this.keepOutZones = [];
      this.headTilt = 0;
      this.targetHeadTilt = 0;
      this.canPauseTimer = 0;
      this.recoilTimer = 0;
      this.humCooldown = 6.0;
      this.twitchPhase = 0;
      this.lastSoundType = '';

      if (config) this.spawn(config);
    }

    spawn(config) {
      this.active = true;
      this.pos = { x: config.start[0], y: config.start[1] || 0, z: config.start[2] };
      this.lastCheckPos = { x: this.pos.x, z: this.pos.z };
      this.waypoints = config.waypoints || [[config.start[0], config.start[2]]];
      this.keepOutZones = config.keepOutZones || [];
      this.wpIndex = 0;
      this.state = AI_STATE.PATROL;
      this.stateTimer = 0;
      this.curSpeed = 0;
      this.lungeAmount = 0;
      this.stuckTimer = 0;
      this.lastKnown = null;
      this.alertedOnce = false;
      this.hasSeenPlayerOnce = false;
      this.headTilt = 0;
      this.targetHeadTilt = 0;
      this.canPauseTimer = 0;
      this.recoilTimer = 0;
      this.humCooldown = 5.5 + Math.random() * 4.5;
      this.patrolSpeed = config.patrolSpeed || 1.85;
      this.chaseSpeed = config.chaseSpeed || 3.55;
      this._buildModel();
    }

    /* Subject 09 (Niki, 17yo):
       Tall, slender, elongated organic silhouette — dark rain-soaked coat/dress (clothDark),
       pale faded girl's face (nikiFace), wet hanging hair strands (wetHair),
       and a torn yellow backpack fragment (yellowPack) clinging to her left shoulder.
       Zero cubes/barrel torso — built from smooth cylinders, spheres & tapered draped forms. */
    _buildModel() {
      const e = this.engine;
      const coatMat = { tex: 'clothDark', roughness: 0.78, metallic: 0.08, specPower: 18, specStrength: 0.22, color: [0.36, 0.38, 0.44] };
      const wetCoat = { tex: 'clothDark', roughness: 0.38, metallic: 0.14, specPower: 40, specStrength: 0.44, color: [0.22, 0.25, 0.32] };
      const skinMat = { tex: 'enemyFlesh', roughness: 0.56, metallic: 0.04, specPower: 26, specStrength: 0.32, color: [0.80, 0.76, 0.78] };
      const faceMat = { tex: 'nikiFace', roughness: 0.44, metallic: 0.04, specPower: 32, specStrength: 0.40, color: [0.94, 0.90, 0.92] };
      const hairMat = { tex: 'wetHair', roughness: 0.24, metallic: 0.18, specPower: 64, specStrength: 0.68, color: [0.16, 0.17, 0.22] };
      const packMat = { tex: 'yellowPack', roughness: 0.52, metallic: 0.10, specPower: 24, specStrength: 0.32, color: [0.96, 0.84, 0.28], emissive: [0.06, 0.05, 0.01] };

      const add = (opts) => e.addMesh(Object.assign({ keepVisible: true }, opts));

      this.shadowBlob = add({
        geo: 'plane', tex: 'shadowBlob',
        pos: [this.pos.x, 0.018, this.pos.z],
        scale: [1.55, 1.65, 1],
        rot: [-Math.PI / 2, 0, 0],
        alpha: 0.86, unlit: true
      });

      this.parts = {
        // ---- Slender Draped Torso & Wet Coat ----
        pelvis:      add(Object.assign({ geo: 'cyl', scale: [0.34, 0.24, 0.26] }, coatMat)),
        waist:       add(Object.assign({ geo: 'cyl', scale: [0.26, 0.38, 0.21] }, wetCoat)),
        chest:       add(Object.assign({ geo: 'sphere', scale: [0.38, 0.48, 0.28] }, coatMat)),
        collar:      add(Object.assign({ geo: 'cyl', scale: [0.28, 0.14, 0.24] }, wetCoat)),
        coatSkirt:   add(Object.assign({ geo: 'cyl', scale: [0.46, 0.66, 0.36] }, coatMat)),
        coatHemL:    add(Object.assign({ geo: 'cyl', scale: [0.28, 0.44, 0.22] }, wetCoat)),
        coatHemR:    add(Object.assign({ geo: 'cyl', scale: [0.28, 0.44, 0.22] }, wetCoat)),
        coatTailB:   add(Object.assign({ geo: 'cyl', scale: [0.36, 0.56, 0.14] }, wetCoat)),

        // ---- Torn Yellow Backpack Fragment (Signature Story Silhouette!) ----
        yellowPack:  add(Object.assign({ geo: 'sphere', scale: [0.29, 0.38, 0.19] }, packMat)),
        packFlap:    add(Object.assign({ geo: 'cyl', scale: [0.26, 0.14, 0.16] }, packMat)),
        packStrapL:  add(Object.assign({ geo: 'cyl', scale: [0.055, 0.46, 0.045] }, packMat)),
        packTear:    add(Object.assign({ geo: 'plane', scale: [0.18, 0.24, 1], doubleSided: true }, packMat)),

        // ---- Long Neck, Pale Girl's Face & Wet Hair ----
        neck:        add(Object.assign({ geo: 'cyl', scale: [0.10, 0.28, 0.10] }, skinMat)),
        headBase:    add(Object.assign({ geo: 'sphere', scale: [0.27, 0.32, 0.26] }, skinMat)),
        faceFront:   add(Object.assign({ geo: 'sphere', scale: [0.245, 0.29, 0.16] }, faceMat)),
        eyeSocketL:  add({ geo: 'sphere', tex: 'white', scale: [0.055, 0.036, 0.032], color: [0.02, 0.01, 0.02], unlit: true }),
        eyeSocketR:  add({ geo: 'sphere', tex: 'white', scale: [0.055, 0.036, 0.032], color: [0.02, 0.01, 0.02], unlit: true }),
        eyeL:        add({ geo: 'sphere', tex: 'white', scale: [0.026, 0.022, 0.024], color: [0.95, 0.88, 0.92], emissive: [1.8, 0.42, 0.46], unlit: true }),
        eyeR:        add({ geo: 'sphere', tex: 'white', scale: [0.026, 0.022, 0.024], color: [0.95, 0.88, 0.92], emissive: [1.8, 0.42, 0.46], unlit: true }),
        hairCrown:   add(Object.assign({ geo: 'sphere', scale: [0.30, 0.26, 0.29] }, hairMat)),
        hairBack:    add(Object.assign({ geo: 'cyl', scale: [0.29, 0.66, 0.17] }, hairMat)),
        hairStrandL: add(Object.assign({ geo: 'cyl', scale: [0.095, 0.54, 0.08] }, hairMat)),
        hairStrandR: add(Object.assign({ geo: 'cyl', scale: [0.095, 0.58, 0.08] }, hairMat)),
        hairBang:    add(Object.assign({ geo: 'sphere', scale: [0.20, 0.12, 0.09] }, hairMat)),

        // ---- Elongated Slender Arms & Graceful Eerie Fingers ----
        shoulderL:   add(Object.assign({ geo: 'sphere', scale: [0.16, 0.15, 0.15] }, coatMat)),
        shoulderR:   add(Object.assign({ geo: 'sphere', scale: [0.16, 0.15, 0.15] }, coatMat)),
        upperArmL:   add(Object.assign({ geo: 'cyl', scale: [0.095, 0.62, 0.095] }, wetCoat)),
        upperArmR:   add(Object.assign({ geo: 'cyl', scale: [0.095, 0.62, 0.095] }, wetCoat)),
        elbowL:      add(Object.assign({ geo: 'sphere', scale: [0.085, 0.085, 0.085] }, skinMat)),
        elbowR:      add(Object.assign({ geo: 'sphere', scale: [0.085, 0.085, 0.085] }, skinMat)),
        foreArmL:    add(Object.assign({ geo: 'cyl', scale: [0.072, 0.68, 0.072] }, skinMat)),
        foreArmR:    add(Object.assign({ geo: 'cyl', scale: [0.072, 0.68, 0.072] }, skinMat)),
        palmL:       add(Object.assign({ geo: 'sphere', scale: [0.075, 0.11, 0.055] }, skinMat)),
        palmR:       add(Object.assign({ geo: 'sphere', scale: [0.075, 0.11, 0.055] }, skinMat)),
        fingerL1:    add(Object.assign({ geo: 'cyl', scale: [0.020, 0.20, 0.020] }, skinMat)),
        fingerL2:    add(Object.assign({ geo: 'cyl', scale: [0.020, 0.22, 0.020] }, skinMat)),
        fingerL3:    add(Object.assign({ geo: 'cyl', scale: [0.018, 0.18, 0.018] }, skinMat)),
        fingerR1:    add(Object.assign({ geo: 'cyl', scale: [0.020, 0.20, 0.020] }, skinMat)),
        fingerR2:    add(Object.assign({ geo: 'cyl', scale: [0.020, 0.22, 0.020] }, skinMat)),
        fingerR3:    add(Object.assign({ geo: 'cyl', scale: [0.018, 0.18, 0.018] }, skinMat)),

        // ---- Long Slender Striding Legs & Bare/Dark Shoes ----
        thighL:      add(Object.assign({ geo: 'cyl', scale: [0.11, 0.62, 0.11] }, wetCoat)),
        thighR:      add(Object.assign({ geo: 'cyl', scale: [0.11, 0.62, 0.11] }, wetCoat)),
        kneeL:       add(Object.assign({ geo: 'sphere', scale: [0.095, 0.095, 0.095] }, skinMat)),
        kneeR:       add(Object.assign({ geo: 'sphere', scale: [0.095, 0.095, 0.095] }, skinMat)),
        shinL:       add(Object.assign({ geo: 'cyl', scale: [0.082, 0.56, 0.082] }, skinMat)),
        shinR:       add(Object.assign({ geo: 'cyl', scale: [0.082, 0.56, 0.082] }, skinMat)),
        footL:       add(Object.assign({ geo: 'sphere', scale: [0.11, 0.065, 0.24] }, hairMat)),
        footR:       add(Object.assign({ geo: 'sphere', scale: [0.11, 0.065, 0.24] }, hairMat))
      };

      this.auraLight = e.addLight({
        pos: [this.pos.x, 1.9, this.pos.z],
        color: [0.58, 0.64, 0.86],
        range: 5.8,
        pulse: 2.2
      });
      this._syncModel();
    }

    _syncModel() {
      if (!this.parts) return;
      const P = this.parts;
      const x = this.pos.x, y = this.pos.y, z = this.pos.z;
      const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw);
      const rx = cy, rz = -sy;

      const moveFactor = Math.min(1, this.curSpeed / 2.0);
      const isChase = this.state === AI_STATE.CHASE;
      const isListening = this.state === AI_STATE.HEAR_SOUND || this.state === AI_STATE.STARE || this.state === AI_STATE.SEARCH || this.canPauseTimer > 0;
      const lunge = this.lungeAmount;
      const recoil = this.recoilTimer > 0 ? Math.min(1, this.recoilTimer * 0.65) : 0;
      const s = Math.sin(this.stepPhase);
      const c = Math.cos(this.stepPhase);

      // Subtle unsettling neck/shoulder twitch
      const twitchBurst = Math.sin(this.animTime * 19.0) * Math.pow(Math.max(0, Math.sin(this.animTime * 1.45 + this.twitchPhase)), 10);
      const bob = moveFactor * (Math.abs(c) * 0.065 - 0.03) + (1 - moveFactor) * Math.sin(this.animTime * 1.55) * 0.024;
      const breathe = Math.sin(this.animTime * (isChase ? 6.5 : 1.9)) * 0.018;
      const hunch = (isChase ? 0.34 : (isListening ? 0.14 : 0.10 + moveFactor * 0.08)) + lunge * 0.26 - recoil * 0.32;
      const twist = s * 0.11 * moveFactor + twitchBurst * 0.09;

      const setP = (m, lx, ly, lz, rotX = 0, rotY = 0, rotZ = 0) => {
        m.pos[0] = x + rx * lx + sy * lz;
        m.pos[1] = y + ly;
        m.pos[2] = z + rz * lx + cy * lz;
        m.rot[0] = rotX;
        m.rot[1] = this.yaw + rotY;
        m.rot[2] = rotZ;
      };

      if (this.shadowBlob) {
        this.shadowBlob.pos[0] = x + sy * 0.06;
        this.shadowBlob.pos[1] = 0.018;
        this.shadowBlob.pos[2] = z + cy * 0.06;
        const sc = 1.48 + (isChase ? 0.26 : 0) + lunge * 0.30;
        this.shadowBlob.scale[0] = sc;
        this.shadowBlob.scale[1] = sc * 1.12;
      }

      // ---- Tall Slender Torso & Wet Coat ----
      setP(P.pelvis, 0, 1.06 + bob, -0.01, hunch * 0.25, -twist * 0.3, s * 0.04 * moveFactor);
      setP(P.waist, 0, 1.32 + bob + breathe * 0.4, 0.01, hunch * 0.6, twist * 0.5, -s * 0.04 * moveFactor);
      setP(P.chest, 0, 1.62 + bob + breathe, 0.04 + lunge * 0.08 - recoil * 0.10, hunch, twist, twitchBurst * 0.06);
      setP(P.collar, 0, 1.88 + bob + breathe, 0.07 + lunge * 0.10 - recoil * 0.12, hunch * 0.9, twist, 0);
      setP(P.coatSkirt, 0, 0.78 + bob * 0.6, -0.02, hunch * 0.15 + moveFactor * 0.06, -twist * 0.4, s * 0.06 * moveFactor);
      setP(P.coatHemL, -0.14, 0.52 + bob * 0.4, Math.sin(s) * 0.07 * moveFactor, -s * 0.16 * moveFactor, 0, -0.06);
      setP(P.coatHemR, 0.14, 0.52 + bob * 0.4, -Math.sin(s) * 0.07 * moveFactor, s * 0.16 * moveFactor, 0, 0.06);
      setP(P.coatTailB, 0, 0.72 + bob * 0.5, -0.18 - moveFactor * 0.08, 0.18 + moveFactor * 0.22, twist * 0.3, Math.sin(this.animTime * 2.1) * 0.04);

      // ---- Torn Yellow Backpack Fragment on Back / Left Shoulder ----
      setP(P.yellowPack, -0.13, 1.63 + bob + breathe, -0.18 - recoil * 0.06, hunch * 0.85, twist - 0.18, 0.22 + twitchBurst * 0.08);
      setP(P.packFlap, -0.14, 1.80 + bob + breathe, -0.17 - recoil * 0.06, hunch * 0.9 + 0.22, twist - 0.18, 0.24);
      setP(P.packStrapL, -0.20, 1.68 + bob + breathe, 0.01, hunch * 0.7, 0.1, 0.18);
      setP(P.packTear, -0.24, 1.44 + bob, -0.24, 0.14 + Math.sin(this.animTime * 3.1) * 0.10, -0.22, 0.30);

      // ---- Head Tilt (eerie sideways curiosity while listening!) + Face + Wet Hair ----
      const headY = (isChase ? 2.08 : 2.18) + bob + breathe * 0.7 - lunge * 0.08 - recoil * 0.05;
      const headZ = (isChase ? 0.24 : 0.14) + lunge * 0.18 - recoil * 0.18;
      const tilt = this.headTilt + twitchBurst * 0.36;
      const headYaw = (isListening ? Math.sin(this.animTime * 1.4) * 0.16 : Math.sin(this.animTime * 0.9) * 0.05) + twitchBurst * 0.22;

      setP(P.neck, 0, headY - 0.20, headZ - 0.05, hunch * 0.65, headYaw * 0.5, tilt * 0.45);
      setP(P.headBase, 0, headY, headZ, hunch * 0.28 - recoil * 0.25, headYaw, tilt);
      setP(P.faceFront, 0, headY - 0.01, headZ + 0.08, hunch * 0.28 - recoil * 0.25, headYaw, tilt);

      setP(P.eyeSocketL, -0.056, headY + 0.02, headZ + 0.145, 0, headYaw, tilt);
      setP(P.eyeSocketR, 0.056, headY + 0.02, headZ + 0.145, 0, headYaw, tilt);
      const eyeGlow = isChase ? (2.8 + Math.sin(this.animTime * 14) * 0.6) : (isListening ? 1.9 : 1.05);
      P.eyeL.emissive[0] = eyeGlow; P.eyeR.emissive[0] = eyeGlow;
      setP(P.eyeL, -0.056, headY + 0.02, headZ + 0.162, 0, headYaw, tilt);
      setP(P.eyeR, 0.056, headY + 0.02, headZ + 0.162, 0, headYaw, tilt);

      // Wet dark hair draped around face and back
      setP(P.hairCrown, 0, headY + 0.06, headZ - 0.02, 0.08 - recoil * 0.15, headYaw, tilt);
      setP(P.hairBack, 0, headY - 0.22, headZ - 0.13, 0.14 + hunch * 0.4, headYaw * 0.5, tilt * 0.35);
      setP(P.hairStrandL, -0.115, headY - 0.16, headZ + 0.04, 0.05, headYaw, tilt * 0.7 + 0.08);
      setP(P.hairStrandR, 0.115, headY - 0.18, headZ + 0.03, 0.06, headYaw, tilt * 0.7 - 0.08);
      setP(P.hairBang, -0.03, headY + 0.10, headZ + 0.125, 0.25, headYaw, tilt + 0.22);

      // ---- Long Slender Arms & Fingers ----
      const aL = -s * 0.42 * moveFactor - (isChase ? 0.72 : 0.08) - lunge * 0.64 + recoil * 0.45;
      const aR = s * 0.42 * moveFactor - (isChase ? 0.66 : 0.12) - lunge * 0.72 + recoil * 0.42;
      setP(P.shoulderL, -0.24, 1.80 + bob + breathe, 0.04, hunch * 0.3, twist, 0.12);
      setP(P.shoulderR, 0.24, 1.80 + bob + breathe, 0.04, hunch * 0.3, twist, -0.12);
      setP(P.upperArmL, -0.27, 1.50 + bob, 0.06 + Math.sin(aL) * 0.12, aL, twist * 0.4, 0.10);
      setP(P.upperArmR, 0.27, 1.50 + bob, 0.06 + Math.sin(aR) * 0.12, aR, twist * 0.4, -0.10);

      const elLz = 0.08 + Math.sin(aL) * 0.24, elRz = 0.08 + Math.sin(aR) * 0.24;
      setP(P.elbowL, -0.29, 1.20 + bob, elLz, 0, 0, 0);
      setP(P.elbowR, 0.29, 1.20 + bob, elRz, 0, 0, 0);

      const fL = aL - (isChase ? 0.42 : 0.14) - lunge * 0.34;
      const fR = aR - (isChase ? 0.46 : 0.18) - lunge * 0.38;
      const pLx = -0.32, pRx = 0.32;
      const pLy = 0.62 + bob + lunge * 0.42, pRy = 0.60 + bob + lunge * 0.48;
      const pLz = elLz + Math.sin(fL) * 0.24 + (isChase ? 0.28 : 0.06);
      const pRz = elRz + Math.sin(fR) * 0.24 + (isChase ? 0.28 : 0.06);

      setP(P.foreArmL, -0.31, 0.90 + bob + lunge * 0.20, elLz + (isChase ? 0.14 : 0.03), fL, 0, 0.06);
      setP(P.foreArmR, 0.31, 0.89 + bob + lunge * 0.22, elRz + (isChase ? 0.14 : 0.03), fR, 0, -0.06);
      setP(P.palmL, pLx, pLy, pLz, fL + 0.2, 0, 0.08);
      setP(P.palmR, pRx, pRy, pRz, fR + 0.2, 0, -0.08);

      setP(P.fingerL1, pLx - 0.032, pLy - 0.12, pLz + 0.03, fL + 0.42, -0.1, 0.14);
      setP(P.fingerL2, pLx,         pLy - 0.14, pLz + 0.04, fL + 0.36, 0, 0.02);
      setP(P.fingerL3, pLx + 0.032, pLy - 0.11, pLz + 0.03, fL + 0.44, 0.1, -0.12);
      setP(P.fingerR1, pRx - 0.032, pRy - 0.12, pRz + 0.03, fR + 0.44, -0.1, 0.12);
      setP(P.fingerR2, pRx,         pRy - 0.14, pRz + 0.04, fR + 0.36, 0, -0.02);
      setP(P.fingerR3, pRx + 0.032, pRy - 0.11, pRz + 0.03, fR + 0.42, 0.1, -0.14);

      // ---- Slender Legs ----
      const lThigh = s * 0.40 * moveFactor;
      const rThigh = -s * 0.40 * moveFactor;
      const lLift = Math.max(0, c) * 0.12 * moveFactor;
      const rLift = Math.max(0, -c) * 0.12 * moveFactor;
      const lKnee = lThigh < 0 ? 0.38 * moveFactor : 0.10;
      const rKnee = rThigh < 0 ? 0.38 * moveFactor : 0.10;

      setP(P.thighL, -0.125, 0.78 + bob * 0.3, Math.sin(lThigh) * 0.08, lThigh, 0, 0);
      setP(P.thighR, 0.125, 0.78 + bob * 0.3, Math.sin(rThigh) * 0.08, rThigh, 0, 0);
      setP(P.kneeL, -0.125, 0.50 + lLift * 0.5, Math.sin(lThigh) * 0.20 + 0.04, 0, 0, 0);
      setP(P.kneeR, 0.125, 0.50 + rLift * 0.5, Math.sin(rThigh) * 0.20 + 0.04, 0, 0, 0);
      setP(P.shinL, -0.125, 0.26 + lLift, Math.sin(lThigh) * 0.24 - 0.04, lThigh + lKnee, 0, 0);
      setP(P.shinR, 0.125, 0.26 + rLift, Math.sin(rThigh) * 0.24 - 0.04, rThigh + rKnee, 0, 0);
      setP(P.footL, -0.125, 0.045 + lLift, Math.sin(lThigh) * 0.32 + 0.05, lLift * 0.7, 0, 0);
      setP(P.footR, 0.125, 0.045 + rLift, Math.sin(rThigh) * 0.32 + 0.05, rLift * 0.7, 0, 0);

      if (this.auraLight) {
        this.auraLight.pos[0] = x;
        this.auraLight.pos[1] = 1.95 + bob;
        this.auraLight.pos[2] = z;
        this.auraLight.range = isChase ? 8.2 : 5.4;
        this.auraLight.baseColor[0] = isChase ? 1.05 : 0.48;
        this.auraLight.baseColor[1] = isChase ? 0.24 : 0.56;
        this.auraLight.baseColor[2] = isChase ? 0.28 : 0.82;
      }
    }

    _enforceKeepOutZones(px, pz) {
      if (!this.keepOutZones || this.keepOutZones.length === 0) return { x: px, z: pz, blocked: false };
      let blocked = false;
      for (let i = 0; i < this.keepOutZones.length; i++) {
        const z = this.keepOutZones[i];
        if (px > z.minX && px < z.maxX && pz > z.minZ && pz < z.maxZ) {
          blocked = true;
          const dLeft = Math.abs(px - z.minX);
          const dRight = Math.abs(z.maxX - px);
          const dTop = Math.abs(pz - z.minZ);
          const dBot = Math.abs(z.maxZ - pz);
          const m = Math.min(dLeft, dRight, dTop, dBot);
          if (m === dLeft) px = z.minX - 0.15;
          else if (m === dRight) px = z.maxX + 0.15;
          else if (m === dTop) pz = z.minZ - 0.15;
          else pz = z.maxZ + 0.15;
        }
      }
      return { x: px, z: pz, blocked };
    }

    notifySound(sx, sz, radius, sourceType = '') {
      if (!this.active) return;
      const d = Math.hypot(sx - this.pos.x, sz - this.pos.z);
      if (d <= Math.max(radius, this.hearingRange * 0.65)) {
        // Tin-can curiosity! Childhood game with Arad pauses her even from patrol/investigate
        if (sourceType === 'can' && this.state !== AI_STATE.CHASE) {
          this.lastKnown = { x: sx, z: sz };
          this.lastSoundType = 'can';
          this.canPauseTimer = 2.6;
          this.state = AI_STATE.HEAR_SOUND;
          this.stateTimer = 2.6;
          this.targetHeadTilt = 0.42;
          return;
        }
        if (this.state !== AI_STATE.CHASE) {
          this.lastKnown = { x: sx, z: sz };
          this.lastSoundType = sourceType;
          this.state = AI_STATE.HEAR_SOUND;
          this.stateTimer = 0.85;
          this.targetHeadTilt = 0.30;
        }
      }
    }

    stun(seconds = 2.6) {
      if (!this.active) return;
      this.stunTimer = Math.max(this.stunTimer || 0, seconds);
      this.recoilTimer = Math.min(1.6, seconds * 0.7);
      this.curSpeed = 0;
      // Recoil slightly backward away from facing direction
      this.pos.x -= Math.sin(this.yaw) * 0.45;
      this.pos.z -= Math.cos(this.yaw) * 0.45;
      const k = this._enforceKeepOutZones(this.pos.x, this.pos.z);
      this.pos.x = k.x; this.pos.z = k.z;
      if (this.state === AI_STATE.CHASE) {
        this.state = AI_STATE.SEARCH;
        this.stateTimer = 3.6;
      }
    }

    _moveToward(tx, tz, targetSpeed, dt, colliders) {
      const { angleDiff, resolveCircleAABB } = global.Math3D;
      const dx = tx - this.pos.x;
      const dz = tz - this.pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.42) {
        this.curSpeed *= Math.max(0, 1 - dt * 8);
        return true;
      }
      this.curSpeed += (targetSpeed - this.curSpeed) * Math.min(1, dt * 6.0);

      let dirX = dx / dist;
      let dirZ = dz / dist;

      this.stuckTimer += dt;
      if (this.stuckTimer >= 0.7) {
        const moved = Math.hypot(this.pos.x - this.lastCheckPos.x, this.pos.z - this.lastCheckPos.z);
        this.lastCheckPos.x = this.pos.x;
        this.lastCheckPos.z = this.pos.z;
        this.stuckTimer = 0;
        if (moved < 0.18) this.detourDir = -this.detourDir;
      }
      if (this.stuckTimer > 0.35 && Math.hypot(this.pos.x - this.lastCheckPos.x, this.pos.z - this.lastCheckPos.z) < 0.08) {
        const px = -dirZ * this.detourDir;
        const pz = dirX * this.detourDir;
        dirX = dirX * 0.45 + px * 0.85;
        dirZ = dirZ * 0.45 + pz * 0.85;
        const dl = Math.hypot(dirX, dirZ) || 1;
        dirX /= dl; dirZ /= dl;
      }

      const desiredYaw = Math.atan2(dirX, dirZ);
      this.yaw += angleDiff(this.yaw, desiredYaw) * Math.min(1, dt * (this.state === AI_STATE.CHASE ? 8.0 : 5.4));
      const nextX = this.pos.x + dirX * this.curSpeed * dt;
      const nextZ = this.pos.z + dirZ * this.curSpeed * dt;
      const k = this._enforceKeepOutZones(nextX, nextZ);
      this.pos.x = k.x;
      this.pos.z = k.z;
      resolveCircleAABB(this.pos, 0.44, 2.0, colliders);
      if (k.blocked) {
        // Stops outside Sepehr supermarket glass, staring in eerily
        this.curSpeed *= 0.25;
        return true;
      }
      return false;
    }

    update(dt, player, colliders, sound) {
      if (!this.active) return { caught: false, distance: 999, state: 'INACTIVE' };
      const { hasLineOfSight } = global.Math3D;
      this.animTime += dt;

      const dx = player.x - this.pos.x;
      const dz = player.z - this.pos.z;
      const dist = Math.hypot(dx, dz);

      if (this.recoilTimer > 0) this.recoilTimer = Math.max(0, this.recoilTimer - dt);
      if (this.canPauseTimer > 0) this.canPauseTimer = Math.max(0, this.canPauseTimer - dt);

      // Smooth head-tilt interpolation
      this.headTilt += (this.targetHeadTilt - this.headTilt) * Math.min(1, dt * 6.0);

      // Periodic eerie humming of Niki's childhood melody when nearby
      this.humCooldown -= dt;
      if (this.humCooldown <= 0 && dist < 17.5 && this.state !== AI_STATE.CHASE) {
        this.humCooldown = 9.5 + Math.random() * 8.0;
        if (sound && sound.playNikiHum) {
          const rx = Math.cos(player.yaw || 0), rz = -Math.sin(player.yaw || 0);
          const invD = 1.0 / Math.max(0.5, dist);
          const pan = Math.max(-0.95, Math.min(0.95, ((this.pos.x - player.x) * rx + (this.pos.z - player.z) * rz) * invD));
          sound.playNikiHum(Math.max(0.10, 1 - dist / 18.0), pan);
        }
      }

      if (this.stunTimer && this.stunTimer > 0) {
        this.stunTimer = Math.max(0, this.stunTimer - dt);
        this.curSpeed *= Math.max(0, 1 - dt * 10);
        this.targetHeadTilt = -0.35;
        this.yaw += Math.sin(this.animTime * 24) * 0.05;
        this._syncModel();
        return { caught: false, distance: dist, state: 'STUNNED' };
      }

      // If player is inside a keepOutZone (e.g., Sepehr supermarket behind glass), Subject 09 stays outside watching
      const playerSafeInside = this.keepOutZones.some(z => player.x > z.minX && player.x < z.maxX && player.z > z.minZ && player.z < z.maxZ);

      let seesPlayer = false;
      if (!player.hidden && !playerSafeInside && dist < this.sightRange) {
        const toPlayerYaw = Math.atan2(dx, dz);
        const diff = Math.abs(global.Math3D.angleDiff(this.yaw, toPlayerYaw));
        const cone = player.flashOn ? 1.55 : (player.crouch ? 0.92 : 1.25);
        if (diff < cone || dist < 3.5) {
          if (hasLineOfSight(this.pos.x, 1.65, this.pos.z, player.x, player.y + 1.25, player.z, colliders)) {
            seesPlayer = true;
          }
        }
      }

      if (!player.hidden && !playerSafeInside && player.moving && !player.crouch && dist < (player.sprinting ? 12.8 : 5.2)) {
        if (this.state !== AI_STATE.CHASE) {
          this.lastKnown = { x: player.x, z: player.z };
          this.state = AI_STATE.INVESTIGATE;
          this.stateTimer = 4.6;
          this.targetHeadTilt = 0.22;
        }
      }

      switch (this.state) {
        case AI_STATE.IDLE:
          this.curSpeed *= Math.max(0, 1 - dt * 7);
          this.targetHeadTilt = 0.06;
          this.stateTimer -= dt;
          if (seesPlayer) this._enterChase(player, sound);
          else if (this.stateTimer <= 0) this.state = AI_STATE.PATROL;
          break;

        case AI_STATE.PATROL: {
          this.targetHeadTilt = Math.sin(this.animTime * 0.7) * 0.08;
          if (seesPlayer) { this._enterChase(player, sound); break; }
          if (playerSafeInside && dist < 11.0) {
            // Lingers eerie outside supermarket glass looking at player
            const wYaw = Math.atan2(dx, dz);
            this.yaw += global.Math3D.angleDiff(this.yaw, wYaw) * Math.min(1, dt * 3.0);
            this.targetHeadTilt = 0.34;
            this.curSpeed *= Math.max(0, 1 - dt * 6);
            break;
          }
          const wp = this.waypoints[this.wpIndex];
          if (this._moveToward(wp[0], wp[1], this.patrolSpeed, dt, colliders)) {
            this.wpIndex = (this.wpIndex + 1) % this.waypoints.length;
            this.state = AI_STATE.IDLE;
            this.stateTimer = 1.4;
          }
          break;
        }

        case AI_STATE.HEAR_SOUND:
          this.curSpeed *= Math.max(0, 1 - dt * 6);
          this.targetHeadTilt = this.lastSoundType === 'can' ? 0.42 : 0.28;
          this.stateTimer -= dt;
          if (this.lastKnown) {
            const dYaw = Math.atan2(this.lastKnown.x - this.pos.x, this.lastKnown.z - this.pos.z);
            this.yaw += global.Math3D.angleDiff(this.yaw, dYaw) * Math.min(1, dt * 4.5);
          }
          if (seesPlayer && this.canPauseTimer <= 0) { this._enterChase(player, sound); break; }
          if (this.stateTimer <= 0) {
            this.state = AI_STATE.INVESTIGATE;
            this.stateTimer = 5.2;
          }
          break;

        case AI_STATE.INVESTIGATE:
          this.targetHeadTilt = 0.20;
          if (seesPlayer) { this._enterChase(player, sound); break; }
          if (!this.lastKnown) { this.state = AI_STATE.RETURN_TO_PATROL; break; }
          if (this._moveToward(this.lastKnown.x, this.lastKnown.z, this.investigateSpeed, dt, colliders)) {
            this.state = AI_STATE.SEARCH;
            this.stateTimer = 3.5;
          }
          break;

        case AI_STATE.STARE:
          this.curSpeed *= Math.max(0, 1 - dt * 10);
          this.targetHeadTilt = 0.38;
          if (this.lastKnown) {
            const sYaw = Math.atan2(this.lastKnown.x - this.pos.x, this.lastKnown.z - this.pos.z);
            this.yaw += global.Math3D.angleDiff(this.yaw, sYaw) * Math.min(1, dt * 7.5);
          }
          if (seesPlayer) this.lastKnown = { x: player.x, z: player.z };
          this.stateTimer -= dt;
          if (dist < 4.0 && seesPlayer) { this._enterChase(player, sound, true); break; }
          if (this.stateTimer <= 0) {
            if (seesPlayer || dist < 11.5) this._enterChase(player, sound, true);
            else { this.state = AI_STATE.INVESTIGATE; this.stateTimer = 4.2; }
          }
          break;

        case AI_STATE.SEARCH:
          this.curSpeed *= Math.max(0, 1 - dt * 7);
          this.targetHeadTilt = Math.sin(this.animTime * 1.4) * 0.32;
          this.yaw += Math.sin(this.animTime * 1.9) * dt * 1.65;
          this.stateTimer -= dt;
          if (seesPlayer) { this._enterChase(player, sound); break; }
          if (this.stateTimer <= 0) this.state = AI_STATE.RETURN_TO_PATROL;
          break;

        case AI_STATE.CHASE:
          this.targetHeadTilt = Math.sin(this.animTime * 8.5) * 0.14;
          if (playerSafeInside) {
            this.state = AI_STATE.STARE;
            this.stateTimer = 2.0;
            this.lastKnown = { x: player.x, z: player.z };
            break;
          }
          if (seesPlayer) {
            this.lastKnown = { x: player.x, z: player.z };
            this.stateTimer = 2.8;
          } else {
            this.stateTimer -= dt;
            if (this.stateTimer <= 0) {
              this.state = AI_STATE.LOSE_TARGET;
              this.stateTimer = 2.5;
              if (this.onEvent) this.onEvent('lost', dist);
              break;
            }
          }
          if (this.lastKnown) this._moveToward(this.lastKnown.x, this.lastKnown.z, this.chaseSpeed, dt, colliders);
          break;

        case AI_STATE.LOSE_TARGET:
          this.curSpeed *= Math.max(0, 1 - dt * 6);
          this.targetHeadTilt = 0.28;
          this.yaw += dt * 1.85;
          this.stateTimer -= dt;
          if (seesPlayer) { this._enterChase(player, sound); break; }
          if (this.stateTimer <= 0) {
            this.state = AI_STATE.RETURN_TO_PATROL;
            this.alertedOnce = false;
          }
          break;

        case AI_STATE.RETURN_TO_PATROL: {
          this.targetHeadTilt = 0.05;
          if (seesPlayer) { this._enterChase(player, sound); break; }
          const wp = this.waypoints[this.wpIndex];
          if (this._moveToward(wp[0], wp[1], this.patrolSpeed, dt, colliders)) {
            this.state = AI_STATE.PATROL;
          }
          break;
        }
      }

      const targetLunge = (this.state === AI_STATE.CHASE && dist < 2.9 && !player.hidden && !playerSafeInside) ? Math.min(1, (2.9 - dist) / 1.7) : 0;
      this.lungeAmount += (targetLunge - this.lungeAmount) * Math.min(1, dt * 8.5);

      this.stepPhase += dt * (this.curSpeed * 2.35);
      const sign = Math.sin(this.stepPhase) >= 0 ? 1 : -1;
      if (sign !== this.lastStepSign && this.curSpeed > 0.5 && dist < 16.0) {
        this.lastStepSign = sign;
        if (sound && sound.playEnemyStep) {
          const rx = Math.cos(player.yaw || 0), rz = -Math.sin(player.yaw || 0);
          const toEx = this.pos.x - player.x, toEz = this.pos.z - player.z;
          const invD = 1.0 / Math.max(0.5, dist);
          const pan = Math.max(-0.95, Math.min(0.95, (toEx * rx + toEz * rz) * invD));
          sound.playEnemyStep(Math.max(0.08, 1 - dist / 16.0), pan);
        }
      }

      this._syncModel();
      return { caught: !player.hidden && !playerSafeInside && dist < this.catchDist, distance: dist, state: this.state };
    }

    _enterChase(player, sound, skipStare = false) {
      const dist = Math.hypot(player.x - this.pos.x, player.z - this.pos.z);
      if (!skipStare && !this.alertedOnce && dist > 4.6) {
        this.state = AI_STATE.STARE;
        this.lastKnown = { x: player.x, z: player.z };
        this.stateTimer = 0.72;
        this.targetHeadTilt = 0.40;
        if (!this.hasSeenPlayerOnce) {
          this.hasSeenPlayerOnce = true;
          if (this.onEvent) this.onEvent('first_sight', dist);
        } else {
          if (this.onEvent) this.onEvent('spot', dist);
        }
        return;
      }
      this.state = AI_STATE.CHASE;
      this.lastKnown = { x: player.x, z: player.z };
      this.stateTimer = 3.0;
      if (!this.alertedOnce) {
        this.alertedOnce = true;
        if (sound) sound.playEntityAlert();
        if (this.onEvent) {
          if (!this.hasSeenPlayerOnce) {
            this.hasSeenPlayerOnce = true;
            this.onEvent('first_sight', dist);
          } else {
            this.onEvent('chase', dist);
          }
        }
        if (window.AndroidBridge && window.AndroidBridge.vibrate) window.AndroidBridge.vibrate(140);
      }
    }
  }

  global.MysteriousEntity = MysteriousEntity;
  global.AI_STATE = AI_STATE;
})(window);
