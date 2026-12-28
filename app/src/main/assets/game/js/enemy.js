/* THE LAST STATION - Chapter 3 Mysterious Entity: Reconstructed 36-Part Articulated Horror Predator & Spatial 8-State AI */
(function (global) {
  'use strict';

  const AI_STATE = {
    IDLE: 'IDLE',
    PATROL: 'PATROL',
    INVESTIGATE: 'INVESTIGATE',
    HEAR_SOUND: 'HEAR_SOUND',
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
      this.patrolSpeed = 1.95;
      this.investigateSpeed = 2.65;
      this.chaseSpeed = 3.55;
      this.curSpeed = 0;
      this.sightRange = 15.0;
      this.hearingRange = 13.5;
      this.catchDist = 1.15;
      this.lungeAmount = 0;
      this.animTime = 0;
      this.stepPhase = 0;
      this.lastStepSign = 1;
      this.alertedOnce = false;
      this.stuckTimer = 0;
      this.lastCheckPos = { x: 0, z: 0 };
      this.detourDir = 1;
      this.parts = null;
      this.auraLight = null;
      this.shadowBlob = null;

      if (config) this.spawn(config);
    }

    spawn(config) {
      this.active = true;
      this.pos = { x: config.start[0], y: config.start[1] || 0, z: config.start[2] };
      this.lastCheckPos = { x: this.pos.x, z: this.pos.z };
      this.waypoints = config.waypoints || [[config.start[0], config.start[2]]];
      this.wpIndex = 0;
      this.state = AI_STATE.PATROL;
      this.stateTimer = 0;
      this.curSpeed = 0;
      this.lungeAmount = 0;
      this.stuckTimer = 0;
      this.lastKnown = null;
      this.alertedOnce = false;
      this._buildModel();
    }

    _buildModel() {
      const e = this.engine;
      const flesh = [0.68, 0.58, 0.62];
      const darkFlesh = [0.42, 0.36, 0.42];
      const bone = [0.66, 0.62, 0.56];
      const clawCol = [0.16, 0.12, 0.14];
      const add = (opts) => e.addMesh(Object.assign({
        tex: 'enemyFlesh', roughness: 0.32, metallic: 0.12,
        specPower: 58, specStrength: 0.78, color: flesh, keepVisible: true
      }, opts));

      // Grounded soft contact shadow tracking beneath creature
      this.shadowBlob = e.addMesh({
        geo: 'plane', tex: 'shadowBlob',
        pos: [this.pos.x, 0.018, this.pos.z],
        scale: [1.55, 1.55, 1],
        rot: [-Math.PI / 2, 0, 0],
        alpha: 0.85, unlit: true, keepVisible: true
      });

      this.parts = {
        // Articulated core, scapula blades & protruding dorsal vertebrae chain (Ref 06)
        pelvis: add({ geo: 'box', scale: [0.42, 0.24, 0.26], color: darkFlesh }),
        abdomen: add({ geo: 'cyl', scale: [0.32, 0.44, 0.24], color: darkFlesh }),
        torso: add({ geo: 'box', scale: [0.56, 0.54, 0.34], color: flesh }),
        ribs: add({ geo: 'box', scale: [0.68, 0.36, 0.38], color: [0.48, 0.40, 0.44] }),
        collar: add({ geo: 'box', scale: [0.76, 0.13, 0.26], color: bone }),
        scapulaL: add({ geo: 'box', scale: [0.18, 0.28, 0.10], color: bone }),
        scapulaR: add({ geo: 'box', scale: [0.18, 0.28, 0.10], color: bone }),
        spine1: add({ geo: 'box', scale: [0.08, 0.16, 0.20], color: bone }),
        spine2: add({ geo: 'box', scale: [0.07, 0.19, 0.24], color: bone }),
        spine3: add({ geo: 'box', scale: [0.06, 0.16, 0.20], color: bone }),
        spine4: add({ geo: 'box', scale: [0.05, 0.14, 0.16], color: bone }),

        // Tattered hanging rags / trailing organic tendrils
        ragL: add({ geo: 'plane', tex: 'enemyFlesh', scale: [0.18, 0.54, 1], color: [0.16, 0.13, 0.16], doubleSided: true }),
        ragR: add({ geo: 'plane', tex: 'enemyFlesh', scale: [0.18, 0.52, 1], color: [0.14, 0.12, 0.15], doubleSided: true }),

        // Sculpted skull, sunken sockets, brow ridge, gaping jaw & fangs
        neck: add({ geo: 'cyl', scale: [0.16, 0.26, 0.18], color: darkFlesh }),
        head: add({ geo: 'sphere', scale: [0.38, 0.46, 0.42], color: [0.74, 0.66, 0.68] }),
        brow: add({ geo: 'box', scale: [0.34, 0.08, 0.15], color: darkFlesh }),
        socketL: add({ geo: 'sphere', scale: [0.10, 0.08, 0.05], color: [0.04, 0.02, 0.03], unlit: true }),
        socketR: add({ geo: 'sphere', scale: [0.10, 0.08, 0.05], color: [0.04, 0.02, 0.03], unlit: true }),
        eyeL: add({ geo: 'sphere', scale: [0.055, 0.044, 0.042], color: [1, 0.22, 0.12], emissive: [2.8, 0.32, 0.16], unlit: true }),
        eyeR: add({ geo: 'sphere', scale: [0.055, 0.044, 0.042], color: [1, 0.22, 0.12], emissive: [2.8, 0.32, 0.16], unlit: true }),
        jaw: add({ geo: 'box', scale: [0.22, 0.20, 0.24], color: [0.13, 0.07, 0.09] }),
        upperFangs: add({ geo: 'box', scale: [0.16, 0.055, 0.06], color: [0.88, 0.84, 0.74], emissive: [0.06, 0.04, 0.03] }),
        lowerFangs: add({ geo: 'box', scale: [0.14, 0.055, 0.06], color: [0.82, 0.78, 0.68], emissive: [0.05, 0.04, 0.03] }),

        // Ball-jointed stalking arms + elbows + palms + triple elongated razor claws
        shoulderL: add({ geo: 'sphere', scale: [0.23, 0.21, 0.23], color: flesh }),
        shoulderR: add({ geo: 'sphere', scale: [0.23, 0.21, 0.23], color: flesh }),
        upperArmL: add({ geo: 'cyl', scale: [0.125, 0.60, 0.125], color: darkFlesh }),
        upperArmR: add({ geo: 'cyl', scale: [0.125, 0.60, 0.125], color: darkFlesh }),
        elbowL: add({ geo: 'sphere', scale: [0.135, 0.135, 0.135], color: bone }),
        elbowR: add({ geo: 'sphere', scale: [0.135, 0.135, 0.135], color: bone }),
        foreArmL: add({ geo: 'cyl', scale: [0.105, 0.66, 0.105], color: flesh }),
        foreArmR: add({ geo: 'cyl', scale: [0.105, 0.66, 0.105], color: flesh }),
        palmL: add({ geo: 'box', scale: [0.13, 0.14, 0.10], color: darkFlesh }),
        palmR: add({ geo: 'box', scale: [0.13, 0.14, 0.10], color: darkFlesh }),
        clawL1: add({ geo: 'box', scale: [0.032, 0.28, 0.036], color: clawCol }),
        clawL2: add({ geo: 'box', scale: [0.032, 0.32, 0.036], color: clawCol }),
        clawL3: add({ geo: 'box', scale: [0.032, 0.26, 0.036], color: clawCol }),
        clawR1: add({ geo: 'box', scale: [0.032, 0.28, 0.036], color: clawCol }),
        clawR2: add({ geo: 'box', scale: [0.032, 0.32, 0.036], color: clawCol }),
        clawR3: add({ geo: 'box', scale: [0.032, 0.26, 0.036], color: clawCol }),

        // Articulated crouching legs with kneecaps & clawed feet
        thighL: add({ geo: 'cyl', scale: [0.16, 0.56, 0.16], color: darkFlesh }),
        thighR: add({ geo: 'cyl', scale: [0.16, 0.56, 0.16], color: darkFlesh }),
        kneeL: add({ geo: 'sphere', scale: [0.15, 0.14, 0.15], color: bone }),
        kneeR: add({ geo: 'sphere', scale: [0.15, 0.14, 0.15], color: bone }),
        calfL: add({ geo: 'cyl', scale: [0.12, 0.54, 0.12], color: flesh }),
        calfR: add({ geo: 'cyl', scale: [0.12, 0.54, 0.12], color: flesh }),
        footL: add({ geo: 'box', scale: [0.16, 0.09, 0.32], color: clawCol }),
        footR: add({ geo: 'box', scale: [0.16, 0.09, 0.32], color: clawCol })
      };

      this.auraLight = e.addLight({
        pos: [this.pos.x, 1.75, this.pos.z],
        color: [0.95, 0.14, 0.12],
        range: 6.2,
        pulse: 3.0
      });
      this._syncModel();
    }

    _syncModel() {
      if (!this.parts) return;
      const x = this.pos.x, y = this.pos.y, z = this.pos.z;
      const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw);
      const rx = cy, rz = -sy;

      const moveFactor = Math.min(1, this.curSpeed / 2.2);
      const isChase = this.state === AI_STATE.CHASE;
      const isSearch = this.state === AI_STATE.SEARCH || this.state === AI_STATE.HEAR_SOUND;
      const lunge = this.lungeAmount;
      const s = Math.sin(this.stepPhase);
      const c = Math.cos(this.stepPhase);
      const bob = moveFactor * (Math.abs(c) * 0.095 - 0.04) + (1 - moveFactor) * Math.sin(this.animTime * 1.9) * 0.032;
      const breathe = Math.sin(this.animTime * (isChase ? 6.8 : 2.1)) * 0.026;
      const hunch = (isChase ? 0.44 : (0.24 + moveFactor * 0.08)) + lunge * 0.28;
      const twitch = isSearch ? Math.sin(this.animTime * 12.5) * 0.14 : Math.sin(this.animTime * 2.4) * 0.05;
      const twist = s * 0.12 * moveFactor;

      const setP = (m, lx, ly, lz, rotX = 0, rotY = 0, rotZ = 0) => {
        m.pos[0] = x + rx * lx + sy * lz;
        m.pos[1] = y + ly;
        m.pos[2] = z + rz * lx + cy * lz;
        m.rot[0] = rotX;
        m.rot[1] = this.yaw + rotY;
        m.rot[2] = rotZ;
      };

      // Update grounded contact shadow
      if (this.shadowBlob) {
        this.shadowBlob.pos[0] = x + sy * 0.08;
        this.shadowBlob.pos[1] = 0.018;
        this.shadowBlob.pos[2] = z + cy * 0.08;
        const sc = 1.48 + (isChase ? 0.26 : 0) + lunge * 0.35 - bob * 0.5;
        this.shadowBlob.scale[0] = sc;
        this.shadowBlob.scale[1] = sc * 1.18;
      }

      // Core spine & shoulder blades
      setP(this.parts.pelvis, 0, 0.96 + bob, -0.02, hunch * 0.35, -twist * 0.6, s * 0.04 * moveFactor);
      setP(this.parts.abdomen, 0, 1.21 + bob, 0.04, hunch * 0.68, twist * 0.3, s * 0.05 * moveFactor);
      setP(this.parts.torso, 0, 1.48 + bob + breathe, 0.14 + lunge * 0.12, hunch, twist, -s * 0.06 * moveFactor);
      setP(this.parts.ribs, 0, 1.56 + bob + breathe, 0.18 + lunge * 0.14, hunch, twist, -s * 0.06 * moveFactor);
      setP(this.parts.collar, 0, 1.72 + bob + breathe, 0.22 + lunge * 0.16, hunch * 0.85, twist * 1.1, 0);
      setP(this.parts.scapulaL, -0.22, 1.62 + bob + breathe, -0.04 + lunge * 0.08, hunch - 0.18, twist + 0.24, 0.18);
      setP(this.parts.scapulaR, 0.22, 1.62 + bob + breathe, -0.04 + lunge * 0.08, hunch - 0.18, twist - 0.24, -0.18);

      // 4 protruding dorsal vertebrae spikes
      setP(this.parts.spine1, 0, 1.26 + bob, -0.11, hunch - 0.42, twist * 0.3, 0);
      setP(this.parts.spine2, 0, 1.44 + bob, -0.08, hunch - 0.34, twist * 0.6, 0);
      setP(this.parts.spine3, 0, 1.62 + bob + breathe, -0.04, hunch - 0.26, twist * 0.9, 0);
      setP(this.parts.spine4, 0, 1.78 + bob + breathe, 0.04, hunch - 0.20, twist, 0);

      // Trailing tattered rags
      const ragSway = Math.sin(this.animTime * 4.5 + moveFactor * 2) * 0.14 + moveFactor * 0.32;
      setP(this.parts.ragL, -0.16, 0.72 + bob, -0.14, 0.18 + ragSway, twist, 0.12);
      setP(this.parts.ragR, 0.16, 0.70 + bob, -0.15, 0.22 + ragSway * 0.85, -twist, -0.14);

      // Sculpted skull, dark sockets, glowing eyes & snapping jaws
      const headZ = (isChase ? 0.44 : 0.34) + lunge * 0.22;
      const headY = (isChase ? 1.86 : 1.97) + bob + breathe * 0.7 - lunge * 0.12;
      setP(this.parts.neck, 0, headY - 0.16, headZ - 0.08, hunch * 0.9, twist * 0.9, 0);
      setP(this.parts.head, 0, headY + 0.02, headZ, hunch * 0.55, twitch, Math.sin(this.animTime * 1.7) * 0.06);
      setP(this.parts.brow, 0, headY + 0.10, headZ + 0.17, 0.28, twitch, 0);
      setP(this.parts.socketL, -0.086, headY + 0.05, headZ + 0.19, 0, twitch, 0);
      setP(this.parts.socketR, 0.086, headY + 0.05, headZ + 0.19, 0, twitch, 0);

      const eyePulse = isChase ? (3.6 + Math.sin(this.animTime * 16) * 0.9) : (2.3 + Math.sin(this.animTime * 3.1) * 0.4);
      this.parts.eyeL.emissive[0] = eyePulse;
      this.parts.eyeR.emissive[0] = eyePulse;
      setP(this.parts.eyeL, -0.086, headY + 0.05, headZ + 0.21, 0, twitch, 0);
      setP(this.parts.eyeR, 0.086, headY + 0.05, headZ + 0.21, 0, twitch, 0);

      const jawOpen = (isChase ? 0.48 : 0.14) + lunge * 0.36;
      setP(this.parts.jaw, 0, headY - 0.14 - (isChase ? 0.04 : 0) - lunge * 0.04, headZ + 0.12, jawOpen, twitch, 0);
      setP(this.parts.upperFangs, 0, headY - 0.055, headZ + 0.21, 0.08, twitch, 0);
      setP(this.parts.lowerFangs, 0, headY - 0.15 - lunge * 0.05, headZ + 0.21, jawOpen * 0.85, twitch, 0);

      // Long stalking arms + articulated elbows + palms + 3-claw fans
      const aL = -s * 0.52 * moveFactor - (isChase ? 0.62 : 0.12) - lunge * 0.58;
      const aR = s * 0.52 * moveFactor - (isChase ? 0.62 : 0.12) - lunge * 0.42;
      setP(this.parts.shoulderL, -0.40, 1.66 + bob + breathe, 0.18 + Math.sin(aL) * 0.06, hunch * 0.5, twist, 0.18);
      setP(this.parts.shoulderR, 0.40, 1.66 + bob + breathe, 0.18 + Math.sin(aR) * 0.06, hunch * 0.5, twist, -0.18);

      setP(this.parts.upperArmL, -0.44, 1.38 + bob, 0.22 + Math.sin(aL) * 0.12, aL, twist * 0.5, 0.14);
      setP(this.parts.upperArmR, 0.44, 1.38 + bob, 0.22 + Math.sin(aR) * 0.12, aR, twist * 0.5, -0.14);

      const elLz = 0.24 + Math.sin(aL) * 0.28, elRz = 0.24 + Math.sin(aR) * 0.28;
      setP(this.parts.elbowL, -0.46, 1.15 + bob, elLz, 0, 0, 0);
      setP(this.parts.elbowR, 0.46, 1.15 + bob, elRz, 0, 0, 0);

      const fL = aL - 0.58 - (isChase ? 0.30 : 0.0) - lunge * 0.35;
      const fR = aR - 0.58 - (isChase ? 0.30 : 0.0) - lunge * 0.30;
      const pLx = -0.51, pRx = 0.51;
      const pLy = 0.66 + bob + lunge * 0.38, pRy = 0.66 + bob + lunge * 0.32;
      const pLz = elLz + 0.30 + Math.sin(fL) * 0.18, pRz = elRz + 0.30 + Math.sin(fR) * 0.18;

      setP(this.parts.foreArmL, -0.48, 0.94 + bob + lunge * 0.18, elLz + 0.14, fL, 0, 0.08);
      setP(this.parts.foreArmR, 0.48, 0.94 + bob + lunge * 0.15, elRz + 0.14, fR, 0, -0.08);

      setP(this.parts.palmL, pLx, pLy, pLz, fL + 0.28, 0, 0.1);
      setP(this.parts.palmR, pRx, pRy, pRz, fR + 0.28, 0, -0.1);

      // 3 elongated curved claws per hand fanning slightly outward
      setP(this.parts.clawL1, pLx - 0.05, pLy - 0.15, pLz + 0.06, fL + 0.52, -0.15, 0.22);
      setP(this.parts.clawL2, pLx,        pLy - 0.17, pLz + 0.08, fL + 0.48, 0, 0.05);
      setP(this.parts.clawL3, pLx + 0.05, pLy - 0.14, pLz + 0.05, fL + 0.56, 0.15, -0.12);
      setP(this.parts.clawR1, pRx - 0.05, pRy - 0.14, pRz + 0.05, fR + 0.56, -0.15, 0.12);
      setP(this.parts.clawR2, pRx,        pRy - 0.17, pRz + 0.08, fR + 0.48, 0, -0.05);
      setP(this.parts.clawR3, pRx + 0.05, pRy - 0.15, pRz + 0.06, fR + 0.52, 0.15, -0.22);

      // Two-segment leg stride with spherical kneecaps & natural foot lift
      const lThigh = s * 0.48 * moveFactor;
      const rThigh = -s * 0.48 * moveFactor;
      const lLift = Math.max(0, c) * 0.14 * moveFactor;
      const rLift = Math.max(0, -c) * 0.14 * moveFactor;
      const lKnee = lThigh < 0 ? 0.42 * moveFactor : 0.12;
      const rKnee = rThigh < 0 ? 0.42 * moveFactor : 0.12;

      setP(this.parts.thighL, -0.17, 0.68 + bob * 0.4, Math.sin(lThigh) * 0.08, lThigh, 0, 0);
      setP(this.parts.thighR, 0.17, 0.68 + bob * 0.4, Math.sin(rThigh) * 0.08, rThigh, 0, 0);
      setP(this.parts.kneeL, -0.17, 0.50 + lLift * 0.5, Math.sin(lThigh) * 0.22 + 0.04, 0, 0, 0);
      setP(this.parts.kneeR, 0.17, 0.50 + rLift * 0.5, Math.sin(rThigh) * 0.22 + 0.04, 0, 0, 0);
      setP(this.parts.calfL, -0.17, 0.29 + lLift, Math.sin(lThigh) * 0.26 - 0.08, lThigh + lKnee, 0, 0);
      setP(this.parts.calfR, 0.17, 0.29 + rLift, Math.sin(rThigh) * 0.26 - 0.08, rThigh + rKnee, 0, 0);
      setP(this.parts.footL, -0.17, 0.05 + lLift, Math.sin(lThigh) * 0.36 + 0.05, lLift * 0.9, 0, 0);
      setP(this.parts.footR, 0.17, 0.05 + rLift, Math.sin(rThigh) * 0.36 + 0.05, rLift * 0.9, 0, 0);

      if (this.auraLight) {
        this.auraLight.pos[0] = x;
        this.auraLight.pos[1] = 1.78 + bob;
        this.auraLight.pos[2] = z;
        this.auraLight.range = isChase ? 8.2 : 5.6;
        this.auraLight.baseColor[0] = isChase ? 1.2 : 0.85;
        this.auraLight.baseColor[1] = isChase ? 0.16 : 0.12;
        this.auraLight.baseColor[2] = isChase ? 0.14 : 0.12;
      }
    }

    notifySound(sx, sz, radius) {
      if (!this.active) return;
      const d = Math.hypot(sx - this.pos.x, sz - this.pos.z);
      if (d <= Math.max(radius, this.hearingRange * 0.65) && this.state !== AI_STATE.CHASE) {
        this.lastKnown = { x: sx, z: sz };
        this.state = AI_STATE.HEAR_SOUND;
        this.stateTimer = 0.65;
      }
    }

    _moveToward(tx, tz, targetSpeed, dt, colliders) {
      const { angleDiff, resolveCircleAABB } = global.Math3D;
      const dx = tx - this.pos.x;
      const dz = tz - this.pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.38) {
        this.curSpeed *= Math.max(0, 1 - dt * 8);
        return true;
      }

      this.curSpeed += (targetSpeed - this.curSpeed) * Math.min(1, dt * 6.0);

      let dirX = dx / dist;
      let dirZ = dz / dist;

      // Anti-stuck detour check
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
      this.yaw += angleDiff(this.yaw, desiredYaw) * Math.min(1, dt * (this.state === AI_STATE.CHASE ? 8.2 : 5.8));
      this.pos.x += dirX * this.curSpeed * dt;
      this.pos.z += dirZ * this.curSpeed * dt;
      resolveCircleAABB(this.pos, 0.46, 2.0, colliders);
      return false;
    }

    update(dt, player, colliders, sound) {
      if (!this.active) return { caught: false, distance: 999, state: 'INACTIVE' };
      const { hasLineOfSight } = global.Math3D;
      this.animTime += dt;

      const dx = player.x - this.pos.x;
      const dz = player.z - this.pos.z;
      const dist = Math.hypot(dx, dz);

      // Sight cone + wall occlusion check
      let seesPlayer = false;
      if (!player.hidden && dist < this.sightRange) {
        const toPlayerYaw = Math.atan2(dx, dz);
        const diff = Math.abs(global.Math3D.angleDiff(this.yaw, toPlayerYaw));
        const cone = player.flashOn ? 1.55 : (player.crouch ? 0.92 : 1.25);
        if (diff < cone || dist < 3.4) {
          if (hasLineOfSight(this.pos.x, 1.55, this.pos.z, player.x, player.y + 1.25, player.z, colliders)) {
            seesPlayer = true;
          }
        }
      }

      // Noise check (sprinting attracts from farther away)
      if (!player.hidden && player.moving && !player.crouch && dist < (player.sprinting ? 12.2 : 5.0)) {
        if (this.state !== AI_STATE.CHASE) {
          this.lastKnown = { x: player.x, z: player.z };
          this.state = AI_STATE.INVESTIGATE;
          this.stateTimer = 4.6;
        }
      }

      switch (this.state) {
        case AI_STATE.IDLE:
          this.curSpeed *= Math.max(0, 1 - dt * 7);
          this.stateTimer -= dt;
          if (seesPlayer) this._enterChase(player, sound);
          else if (this.stateTimer <= 0) this.state = AI_STATE.PATROL;
          break;

        case AI_STATE.PATROL: {
          if (seesPlayer) { this._enterChase(player, sound); break; }
          const wp = this.waypoints[this.wpIndex];
          if (this._moveToward(wp[0], wp[1], this.patrolSpeed, dt, colliders)) {
            this.wpIndex = (this.wpIndex + 1) % this.waypoints.length;
            this.state = AI_STATE.IDLE;
            this.stateTimer = 1.3;
          }
          break;
        }

        case AI_STATE.HEAR_SOUND:
          this.curSpeed *= Math.max(0, 1 - dt * 6);
          this.stateTimer -= dt;
          if (this.lastKnown) {
            const dYaw = Math.atan2(this.lastKnown.x - this.pos.x, this.lastKnown.z - this.pos.z);
            this.yaw += global.Math3D.angleDiff(this.yaw, dYaw) * Math.min(1, dt * 4.5);
          }
          if (seesPlayer) { this._enterChase(player, sound); break; }
          if (this.stateTimer <= 0) {
            this.state = AI_STATE.INVESTIGATE;
            this.stateTimer = 5.0;
          }
          break;

        case AI_STATE.INVESTIGATE:
          if (seesPlayer) { this._enterChase(player, sound); break; }
          if (!this.lastKnown) { this.state = AI_STATE.RETURN_TO_PATROL; break; }
          if (this._moveToward(this.lastKnown.x, this.lastKnown.z, this.investigateSpeed, dt, colliders)) {
            this.state = AI_STATE.SEARCH;
            this.stateTimer = 3.5;
          }
          break;

        case AI_STATE.SEARCH:
          this.curSpeed *= Math.max(0, 1 - dt * 7);
          this.yaw += Math.sin(this.animTime * 1.9) * dt * 1.65;
          this.stateTimer -= dt;
          if (seesPlayer) { this._enterChase(player, sound); break; }
          if (this.stateTimer <= 0) {
            this.state = AI_STATE.RETURN_TO_PATROL;
          }
          break;

        case AI_STATE.CHASE:
          if (seesPlayer) {
            this.lastKnown = { x: player.x, z: player.z };
            this.stateTimer = 2.8;
          } else {
            this.stateTimer -= dt;
            if (this.stateTimer <= 0) {
              this.state = AI_STATE.LOSE_TARGET;
              this.stateTimer = 2.5;
              break;
            }
          }
          if (this.lastKnown) {
            this._moveToward(this.lastKnown.x, this.lastKnown.z, this.chaseSpeed, dt, colliders);
          }
          break;

        case AI_STATE.LOSE_TARGET:
          this.curSpeed *= Math.max(0, 1 - dt * 6);
          this.yaw += dt * 1.85;
          this.stateTimer -= dt;
          if (seesPlayer) { this._enterChase(player, sound); break; }
          if (this.stateTimer <= 0) {
            this.state = AI_STATE.RETURN_TO_PATROL;
            this.alertedOnce = false;
          }
          break;

        case AI_STATE.RETURN_TO_PATROL: {
          if (seesPlayer) { this._enterChase(player, sound); break; }
          const wp = this.waypoints[this.wpIndex];
          if (this._moveToward(wp[0], wp[1], this.patrolSpeed, dt, colliders)) {
            this.state = AI_STATE.PATROL;
          }
          break;
        }
      }

      // Smooth predatory attack lunge anticipation when closing in
      const targetLunge = (this.state === AI_STATE.CHASE && dist < 2.8 && !player.hidden) ? Math.min(1, (2.8 - dist) / 1.65) : 0;
      this.lungeAmount += (targetLunge - this.lungeAmount) * Math.min(1, dt * 8.5);

      // Advance gait phase proportional to actual ground speed (zero foot sliding!)
      this.stepPhase += dt * (this.curSpeed * 2.55);
      const sign = Math.sin(this.stepPhase) >= 0 ? 1 : -1;
      if (sign !== this.lastStepSign && this.curSpeed > 0.7 && dist < 15.0) {
        this.lastStepSign = sign;
        if (sound && sound.playEnemyStep) {
          // Compute true stereo pan (-1 left .. +1 right) relative to player camera heading
          const rx = Math.cos(player.yaw || 0), rz = -Math.sin(player.yaw || 0);
          const toEx = this.pos.x - player.x, toEz = this.pos.z - player.z;
          const invD = 1.0 / Math.max(0.5, dist);
          const pan = Math.max(-0.95, Math.min(0.95, (toEx * rx + toEz * rz) * invD));
          sound.playEnemyStep(Math.max(0.08, 1 - dist / 15.0), pan);
        }
      }

      this._syncModel();
      const caught = !player.hidden && dist < this.catchDist;
      return { caught, distance: dist, state: this.state };
    }

    _enterChase(player, sound) {
      this.state = AI_STATE.CHASE;
      this.lastKnown = { x: player.x, z: player.z };
      this.stateTimer = 3.0;
      if (!this.alertedOnce) {
        this.alertedOnce = true;
        if (sound) sound.playEntityAlert();
        if (window.AndroidBridge && window.AndroidBridge.vibrate) window.AndroidBridge.vibrate(140);
      }
    }
  }

  global.MysteriousEntity = MysteriousEntity;
  global.AI_STATE = AI_STATE;
})(window);
