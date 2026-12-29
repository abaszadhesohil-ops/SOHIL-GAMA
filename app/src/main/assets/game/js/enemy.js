/* THE LAST STATION - Subject 09: Redesigned Bio-Canister / Jerrycan-Inspired Horror Creature & 8-State Spatial AI */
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
      this.patrolSpeed = 1.9;
      this.investigateSpeed = 2.6;
      this.chaseSpeed = 3.55;
      this.curSpeed = 0;
      this.sightRange = 15.5;
      this.hearingRange = 14.0;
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
      this.hasSeenPlayerOnce = false;
      this.patrolSpeed = Number.isFinite(config.patrolSpeed) ? config.patrolSpeed : 1.9;
      this.chaseSpeed = Number.isFinite(config.chaseSpeed) ? config.chaseSpeed : 3.55;
      this.investigateSpeed = Number.isFinite(config.investigateSpeed) ? config.investigateSpeed : 2.6;
      this.sightRange = Number.isFinite(config.sightRange) ? config.sightRange : 15.5;
      this.hearingRange = Number.isFinite(config.hearingRange) ? config.hearingRange : 14.0;
      this.catchDist = Number.isFinite(config.catchDist) ? config.catchDist : 1.18;
      this._buildModel();
    }

    /* Original Bio-Canister / Jerrycan Horror Creature («سوژه ۰۹»):
       Corrugated steel pressurized barrel/jerrycan torso, riveted ribs, side handle,
       pressure gauge valve, fractured hazard vent, welded gas-mask skull with
       deeply inset shuttered crimson optic lenses & serrated jaw, two asymmetric
       hydraulic/rusted manipulator arms with tearing claws, and digitigrade legs. */
    _buildModel() {
      const e = this.engine;
      const barrelMat = { tex: 'monsterBarrel', roughness: 0.52, metallic: 0.68, specPower: 42, specStrength: 0.72, color: [0.88, 0.86, 0.80] };
      const rustMat   = { tex: 'rustPipe',      roughness: 0.66, metallic: 0.72, specPower: 34, specStrength: 0.58, color: [0.76, 0.52, 0.40] };
      const darkSteel = { tex: 'trainSteel',    roughness: 0.36, metallic: 0.88, specPower: 64, specStrength: 0.88, color: [0.28, 0.30, 0.32] };
      const brassMat  = { tex: 'brassKey',      roughness: 0.30, metallic: 0.90, specPower: 60, specStrength: 0.84, color: [0.82, 0.66, 0.36] };
      const fleshMat  = { tex: 'enemyFlesh',    roughness: 0.38, metallic: 0.14, specPower: 48, specStrength: 0.65, color: [0.56, 0.44, 0.46] };

      const add = (opts) => e.addMesh(Object.assign({ keepVisible: true }, opts));

      this.shadowBlob = add({
        geo: 'plane', tex: 'shadowBlob',
        pos: [this.pos.x, 0.018, this.pos.z],
        scale: [1.75, 1.85, 1],
        rot: [-Math.PI / 2, 0, 0],
        alpha: 0.88, unlit: true
      });

      this.parts = {
        // ---- Asymmetric Corrugated Jerrycan / Bio-Barrel Torso ----
        pelvis:      add(Object.assign({ geo: 'cyl', scale: [0.52, 0.24, 0.40] }, darkSteel)),
        bellyCan:    add(Object.assign({ geo: 'cyl', scale: [0.68, 0.86, 0.54] }, barrelMat)),
        jerryPack:   add(Object.assign({ geo: 'box', scale: [0.62, 0.72, 0.32] }, barrelMat)),
        // 3 heavy pressed reinforcing steel barrel hoops
        hoopLow:     add(Object.assign({ geo: 'cyl', scale: [0.74, 0.075, 0.60] }, rustMat)),
        hoopMid:     add(Object.assign({ geo: 'cyl', scale: [0.76, 0.085, 0.62] }, rustMat)),
        hoopTop:     add(Object.assign({ geo: 'cyl', scale: [0.71, 0.075, 0.57] }, rustMat)),
        // Irregular bolted front hatch plate + glowing cracked leakage slit
        hatchPlate:  add(Object.assign({ geo: 'box', scale: [0.38, 0.42, 0.08] }, darkSteel)),
        coreCrack:   add({ geo: 'box', tex: 'white', scale: [0.06, 0.32, 0.06], color: [1, 0.16, 0.1], emissive: [2.4, 0.22, 0.10], unlit: true }),
        // Jerrycan top carry handle, pouring spout & brass valve gauge on shoulders
        handleTop:   add(Object.assign({ geo: 'box', scale: [0.34, 0.065, 0.07] }, darkSteel)),
        handleStL:   add(Object.assign({ geo: 'box', scale: [0.06, 0.16, 0.065] }, darkSteel)),
        handleStR:   add(Object.assign({ geo: 'box', scale: [0.06, 0.16, 0.065] }, darkSteel)),
        spoutTank:   add(Object.assign({ geo: 'cyl', scale: [0.16, 0.38, 0.16] }, brassMat)),
        valveWheel:  add(Object.assign({ geo: 'cyl', scale: [0.24, 0.04, 0.24] }, { tex: 'trainSteel', color: [0.78, 0.16, 0.14], metallic: 0.72, roughness: 0.42 })),
        sideExhaust: add(Object.assign({ geo: 'cyl', scale: [0.13, 0.48, 0.13] }, rustMat)),

        // ---- Welded Canister / Gas-Mask Skull & Menacing Crimson Optics ----
        neckHose:    add(Object.assign({ geo: 'cyl', scale: [0.24, 0.30, 0.24] }, fleshMat)),
        collarRim:   add(Object.assign({ geo: 'cyl', scale: [0.46, 0.11, 0.44] }, darkSteel)),
        headShell:   add(Object.assign({ geo: 'cyl', scale: [0.38, 0.44, 0.36] }, barrelMat)),
        headDome:    add(Object.assign({ geo: 'sphere', scale: [0.39, 0.26, 0.38] }, rustMat)),
        cheekL:      add(Object.assign({ geo: 'box', scale: [0.14, 0.26, 0.22] }, darkSteel)),
        cheekR:      add(Object.assign({ geo: 'box', scale: [0.16, 0.28, 0.24] }, darkSteel)),
        hornL:       add(Object.assign({ geo: 'cyl', scale: [0.075, 0.34, 0.075] }, brassMat)),
        hornR:       add(Object.assign({ geo: 'cyl', scale: [0.06, 0.24, 0.06] }, rustMat)),
        browGuard:   add(Object.assign({ geo: 'box', scale: [0.38, 0.08, 0.16] }, darkSteel)),
        // Deep recessed dark optic housings + crimson glowing eyes
        socketL:     add({ geo: 'cyl', tex: 'white', scale: [0.115, 0.08, 0.115], color: [0.03, 0.01, 0.02], unlit: true }),
        socketR:     add({ geo: 'cyl', tex: 'white', scale: [0.105, 0.08, 0.105], color: [0.03, 0.01, 0.02], unlit: true }),
        eyeL:        add({ geo: 'sphere', tex: 'white', scale: [0.070, 0.048, 0.048], color: [1, 0.2, 0.1], emissive: [3.2, 0.28, 0.12], unlit: true }),
        eyeR:        add({ geo: 'sphere', tex: 'white', scale: [0.062, 0.042, 0.046], color: [1, 0.18, 0.1], emissive: [3.0, 0.26, 0.12], unlit: true }),
        // Hinged grille muzzle jaw & serrated metallic fangs
        jawClamp:    add(Object.assign({ geo: 'box', scale: [0.26, 0.18, 0.26] }, darkSteel)),
        snoutFilter: add(Object.assign({ geo: 'cyl', scale: [0.14, 0.18, 0.14] }, rustMat)),
        teethUp:     add(Object.assign({ geo: 'box', scale: [0.20, 0.06, 0.06] }, { tex: 'brassKey', color: [0.85, 0.78, 0.62] })),
        teethLo:     add(Object.assign({ geo: 'box', scale: [0.18, 0.06, 0.06] }, { tex: 'brassKey', color: [0.80, 0.72, 0.56] })),

        // ---- Two Asymmetric Modeled Hydraulic / Rusted Manipulator Arms ----
        pauldronL:   add(Object.assign({ geo: 'sphere', scale: [0.30, 0.24, 0.28] }, rustMat)),
        pauldronR:   add(Object.assign({ geo: 'sphere', scale: [0.36, 0.28, 0.34] }, barrelMat)),
        upperArmL:   add(Object.assign({ geo: 'cyl', scale: [0.14, 0.62, 0.14] }, fleshMat)),
        upperArmR:   add(Object.assign({ geo: 'cyl', scale: [0.165, 0.68, 0.165] }, darkSteel)),
        elbowL:      add(Object.assign({ geo: 'sphere', scale: [0.15, 0.15, 0.15] }, brassMat)),
        elbowR:      add(Object.assign({ geo: 'sphere', scale: [0.175, 0.175, 0.175] }, brassMat)),
        foreArmL:    add(Object.assign({ geo: 'cyl', scale: [0.125, 0.68, 0.125] }, darkSteel)),
        foreArmR:    add(Object.assign({ geo: 'cyl', scale: [0.15, 0.74, 0.15] }, rustMat)),
        wristBraceR: add(Object.assign({ geo: 'cyl', scale: [0.185, 0.12, 0.185] }, darkSteel)),
        palmL:       add(Object.assign({ geo: 'box', scale: [0.15, 0.16, 0.11] }, rustMat)),
        palmR:       add(Object.assign({ geo: 'box', scale: [0.18, 0.18, 0.13] }, darkSteel)),
        // 3 elongated curved talons per hand (right hand oversized predator claw!)
        clawL1:      add(Object.assign({ geo: 'box', scale: [0.036, 0.30, 0.042] }, darkSteel)),
        clawL2:      add(Object.assign({ geo: 'box', scale: [0.036, 0.34, 0.042] }, darkSteel)),
        clawL3:      add(Object.assign({ geo: 'box', scale: [0.036, 0.28, 0.042] }, darkSteel)),
        clawR1:      add(Object.assign({ geo: 'box', scale: [0.044, 0.36, 0.048] }, brassMat)),
        clawR2:      add(Object.assign({ geo: 'box', scale: [0.046, 0.42, 0.050] }, darkSteel)),
        clawR3:      add(Object.assign({ geo: 'box', scale: [0.042, 0.34, 0.046] }, rustMat)),

        // ---- Digitigrade Heavy Striding Legs with Knee Pistons & Clawed Boots ----
        thighL:      add(Object.assign({ geo: 'cyl', scale: [0.185, 0.56, 0.185] }, fleshMat)),
        thighR:      add(Object.assign({ geo: 'cyl', scale: [0.195, 0.56, 0.195] }, fleshMat)),
        kneeL:       add(Object.assign({ geo: 'sphere', scale: [0.165, 0.16, 0.165] }, darkSteel)),
        kneeR:       add(Object.assign({ geo: 'sphere', scale: [0.165, 0.16, 0.165] }, darkSteel)),
        shinGuardL:  add(Object.assign({ geo: 'box', scale: [0.17, 0.42, 0.18] }, rustMat)),
        shinGuardR:  add(Object.assign({ geo: 'box', scale: [0.18, 0.44, 0.19] }, rustMat)),
        footL:       add(Object.assign({ geo: 'box', scale: [0.22, 0.12, 0.38] }, darkSteel)),
        footR:       add(Object.assign({ geo: 'box', scale: [0.22, 0.12, 0.38] }, darkSteel)),
        // Additional robot-sentinel silhouette: chest plate, glowing reactor, shoulder guards and back spine.
        chestArmor:  add(Object.assign({ geo: 'box', scale: [0.54, 0.46, 0.12] }, { tex: 'trainSteel', color: [0.20, 0.25, 0.31], roughness: 0.34, metallic: 0.88, specPower: 70, specStrength: 0.9 })),
        reactorCore: add({ geo: 'sphere', tex: 'white', scale: [0.17, 0.17, 0.075], color: [0.96, 0.16, 0.08], emissive: [2.8, 0.16, 0.06], unlit: true }),
        reactorRing: add(Object.assign({ geo: 'cyl', scale: [0.28, 0.045, 0.28] }, brassMat)),
        shoulderGuardL: add(Object.assign({ geo: 'box', scale: [0.34, 0.25, 0.36] }, darkSteel)),
        shoulderGuardR: add(Object.assign({ geo: 'box', scale: [0.38, 0.29, 0.38] }, rustMat)),
        backSpine:   add(Object.assign({ geo: 'box', scale: [0.22, 0.76, 0.16] }, darkSteel)),
        antenna:     add(Object.assign({ geo: 'cyl', scale: [0.035, 0.34, 0.035] }, brassMat)),
        visorBar:    add({ geo: 'box', tex: 'white', scale: [0.34, 0.055, 0.035], color: [1.0, 0.12, 0.08], emissive: [2.2, 0.08, 0.04], unlit: true })
      };

      this.auraLight = e.addLight({
        pos: [this.pos.x, 1.8, this.pos.z],
        color: [1.0, 0.14, 0.10],
        range: 6.8,
        pulse: 3.1
      });
      this._syncModel();
    }

    _syncModel() {
      if (!this.parts) return;
      const P = this.parts;
      const x = this.pos.x, y = this.pos.y, z = this.pos.z;
      const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw);
      const rx = cy, rz = -sy;

      const moveFactor = Math.min(1, this.curSpeed / 2.1);
      const isChase = this.state === AI_STATE.CHASE;
      const isSearch = this.state === AI_STATE.SEARCH || this.state === AI_STATE.HEAR_SOUND;
      const lunge = this.lungeAmount;
      const s = Math.sin(this.stepPhase);
      const c = Math.cos(this.stepPhase);
      // Heavy asymmetric industrial limp gait
      const limp = moveFactor * Math.max(0, s) * 0.055;
      const bob = moveFactor * (Math.abs(c) * 0.10 - 0.045) - limp + (1 - moveFactor) * Math.sin(this.animTime * 1.8) * 0.036;
      const breathe = Math.sin(this.animTime * (isChase ? 7.2 : 2.1)) * 0.028;
      const hunch = (isChase ? 0.42 : (0.18 + moveFactor * 0.08)) + lunge * 0.28;
      const twitch = isSearch ? Math.sin(this.animTime * 10.5) * 0.22 : Math.sin(this.animTime * 2.2) * 0.06;
      const twist = s * 0.14 * moveFactor;

      const setP = (m, lx, ly, lz, rotX = 0, rotY = 0, rotZ = 0) => {
        m.pos[0] = x + rx * lx + sy * lz;
        m.pos[1] = y + ly;
        m.pos[2] = z + rz * lx + cy * lz;
        m.rot[0] = rotX;
        m.rot[1] = this.yaw + rotY;
        m.rot[2] = rotZ;
      };

      if (this.shadowBlob) {
        this.shadowBlob.pos[0] = x + sy * 0.1;
        this.shadowBlob.pos[1] = 0.018;
        this.shadowBlob.pos[2] = z + cy * 0.1;
        const sc = 1.65 + (isChase ? 0.28 : 0) + lunge * 0.35 - bob * 0.4;
        this.shadowBlob.scale[0] = sc;
        this.shadowBlob.scale[1] = sc * 1.15;
      }

      // ---- Barrel / Jerrycan Core Torso ----
      setP(P.pelvis, 0, 0.94 + bob, -0.02, hunch * 0.28, -twist * 0.5, s * 0.05 * moveFactor);
      setP(P.bellyCan, 0, 1.44 + bob + breathe, 0.08 + lunge * 0.10, hunch, twist, -s * 0.065 * moveFactor);
      setP(P.jerryPack, 0, 1.50 + bob + breathe, -0.22 + lunge * 0.05, hunch, twist, -s * 0.06 * moveFactor);
      setP(P.hoopLow, 0, 1.14 + bob + breathe * 0.4, 0.02, hunch, twist, 0);
      setP(P.hoopMid, 0, 1.44 + bob + breathe, 0.08 + lunge * 0.1, hunch, twist, 0);
      setP(P.hoopTop, 0, 1.74 + bob + breathe, 0.14 + lunge * 0.12, hunch, twist, 0);
      setP(P.hatchPlate, 0, 1.46 + bob + breathe, 0.34 + lunge * 0.12, hunch, twist, 0);
      setP(P.chestArmor, 0, 1.43 + bob + breathe, 0.405 + lunge * 0.12, hunch * 0.94, twist, 0);
      setP(P.reactorRing, 0, 1.47 + bob + breathe, 0.49 + lunge * 0.12, Math.PI / 2 + hunch, twist, 0);
      const reactorPulse = isChase ? 3.4 + Math.sin(this.animTime * 15) * 0.9 : 2.0 + Math.sin(this.animTime * 2.8) * 0.35;
      P.reactorCore.emissive[0] = reactorPulse;
      setP(P.reactorCore, 0, 1.47 + bob + breathe, 0.505 + lunge * 0.12, hunch, twist, 0);
      setP(P.shoulderGuardL, -0.47, 1.73 + bob + breathe, 0.12, hunch * 0.45, twist, 0.16);
      setP(P.shoulderGuardR, 0.49, 1.74 + bob + breathe, 0.14, hunch * 0.5, twist, -0.18);
      setP(P.backSpine, 0, 1.49 + bob + breathe, -0.34, hunch, twist, 0);
      setP(P.antenna, 0.32, 2.20 + bob, -0.16, -0.18, twist, 0.12);
      setP(P.visorBar, 0, headY + 0.09, headZ + 0.205, 0, twitch, 0);
      const glowPulse = isChase ? (3.5 + Math.sin(this.animTime * 18) * 1.0) : (1.8 + Math.sin(this.animTime * 3.0) * 0.5);
      P.coreCrack.emissive[0] = glowPulse;
      setP(P.coreCrack, 0.02, 1.46 + bob + breathe, 0.375 + lunge * 0.12, hunch, twist, 0.12);

      // Shoulders / Jerrycan Handle & Brass Valve Wheel
      setP(P.handleTop, 0, 1.98 + bob + breathe, -0.14, hunch * 0.6, twist, 0);
      setP(P.handleStL, -0.14, 1.88 + bob + breathe, -0.14, hunch * 0.6, twist, 0);
      setP(P.handleStR, 0.14, 1.88 + bob + breathe, -0.14, hunch * 0.6, twist, 0);
      setP(P.spoutTank, 0.28, 1.94 + bob + breathe, -0.10, hunch * 0.5, twist, -0.22);
      setP(P.valveWheel, -0.34, 1.86 + bob + breathe, -0.12, Math.PI / 2, this.animTime * (isChase ? 4.2 : 0.65), 0.3);
      setP(P.sideExhaust, -0.32, 1.96 + bob + breathe, -0.28, -0.15, twist, 0.22);

      // ---- Head & Menacing Gas-Mask Optics ----
      const headZ = (isChase ? 0.44 : 0.34) + lunge * 0.22;
      const headY = (isChase ? 1.92 : 2.04) + bob + breathe * 0.8 - lunge * 0.10;
      setP(P.collarRim, 0, headY - 0.19, headZ - 0.08, hunch * 0.85, twist * 0.9, 0);
      setP(P.neckHose, 0, headY - 0.12, headZ - 0.06, hunch * 0.7, twist * 0.8, 0);
      setP(P.headShell, 0, headY + 0.05, headZ, hunch * 0.42, twitch, Math.sin(this.animTime * 1.6) * 0.07);
      setP(P.headDome, 0, headY + 0.24, headZ - 0.02, hunch * 0.4, twitch, 0);
      setP(P.cheekL, -0.19, headY + 0.02, headZ + 0.08, 0.1, twitch + 0.25, 0.15);
      setP(P.cheekR, 0.20, headY + 0.01, headZ + 0.09, 0.12, twitch - 0.25, -0.18);
      setP(P.hornL, -0.22, headY + 0.32, headZ - 0.06, -0.35, twitch, 0.42);
      setP(P.hornR, 0.21, headY + 0.28, headZ - 0.08, -0.28, twitch, -0.38);
      setP(P.browGuard, 0, headY + 0.14, headZ + 0.17, 0.25, twitch, 0);
      setP(P.socketL, -0.095, headY + 0.06, headZ + 0.17, Math.PI / 2, twitch, 0);
      setP(P.socketR, 0.095, headY + 0.07, headZ + 0.17, Math.PI / 2, twitch, 0);

      const eyeGlow = isChase ? (4.0 + Math.sin(this.animTime * 16) * 1.0) : (2.6 + Math.sin(this.animTime * 3.1) * 0.45);
      P.eyeL.emissive[0] = eyeGlow;
      P.eyeR.emissive[0] = eyeGlow;
      setP(P.eyeL, -0.095, headY + 0.06, headZ + 0.215, 0, twitch, 0);
      setP(P.eyeR, 0.095, headY + 0.07, headZ + 0.215, 0, twitch, 0);

      const jawOpen = (isChase ? 0.50 : 0.15) + lunge * 0.38;
      setP(P.jawClamp, 0, headY - 0.14 - lunge * 0.04, headZ + 0.14, jawOpen, twitch, 0);
      setP(P.snoutFilter, 0, headY - 0.12, headZ + 0.25, Math.PI / 2 + jawOpen * 0.4, twitch, 0);
      setP(P.teethUp, 0, headY - 0.06, headZ + 0.22, 0.08, twitch, 0);
      setP(P.teethLo, 0, headY - 0.17 - lunge * 0.05, headZ + 0.22, jawOpen * 0.85, twitch, 0);

      // ---- Asymmetric Heavy Hydraulic Arms + Tearing Claws ----
      const aL = -s * 0.48 * moveFactor - (isChase ? 0.65 : 0.12) - lunge * 0.68;
      const aR = s * 0.48 * moveFactor - (isChase ? 0.58 : 0.18) - lunge * 0.82;
      setP(P.pauldronL, -0.46, 1.72 + bob + breathe, 0.12, hunch * 0.45, twist, 0.18);
      setP(P.pauldronR, 0.49, 1.74 + bob + breathe, 0.14, hunch * 0.50, twist, -0.22);

      setP(P.upperArmL, -0.50, 1.40 + bob, 0.18 + Math.sin(aL) * 0.14, aL, twist * 0.4, 0.14);
      setP(P.upperArmR, 0.54, 1.38 + bob, 0.20 + Math.sin(aR) * 0.14, aR, twist * 0.4, -0.18);

      const elLz = 0.22 + Math.sin(aL) * 0.28, elRz = 0.24 + Math.sin(aR) * 0.30;
      setP(P.elbowL, -0.52, 1.12 + bob, elLz, 0, 0, 0);
      setP(P.elbowR, 0.58, 1.08 + bob, elRz, 0, 0, 0);

      const fL = aL - 0.52 - (isChase ? 0.32 : 0.0) - lunge * 0.36;
      const fR = aR - 0.62 - (isChase ? 0.38 : 0.0) - lunge * 0.44;
      const pLx = -0.56, pRx = 0.62;
      const pLy = 0.62 + bob + lunge * 0.42, pRy = 0.56 + bob + lunge * 0.52;
      const pLz = elLz + 0.32 + Math.sin(fL) * 0.18, pRz = elRz + 0.34 + Math.sin(fR) * 0.20;

      setP(P.foreArmL, -0.54, 0.90 + bob + lunge * 0.18, elLz + 0.14, fL, 0, 0.08);
      setP(P.foreArmR, 0.60, 0.86 + bob + lunge * 0.22, elRz + 0.16, fR, 0, -0.10);
      setP(P.wristBraceR, 0.61, 0.72 + bob + lunge * 0.32, elRz + 0.24, fR, 0, -0.10);
      setP(P.palmL, pLx, pLy, pLz, fL + 0.28, 0, 0.12);
      setP(P.palmR, pRx, pRy, pRz, fR + 0.32, 0, -0.14);

      setP(P.clawL1, pLx - 0.055, pLy - 0.16, pLz + 0.07, fL + 0.56, -0.15, 0.22);
      setP(P.clawL2, pLx,         pLy - 0.19, pLz + 0.09, fL + 0.50, 0, 0.04);
      setP(P.clawL3, pLx + 0.055, pLy - 0.15, pLz + 0.06, fL + 0.58, 0.15, -0.14);
      setP(P.clawR1, pRx - 0.065, pRy - 0.20, pRz + 0.08, fR + 0.62, -0.18, 0.14);
      setP(P.clawR2, pRx,         pRy - 0.23, pRz + 0.10, fR + 0.52, 0, -0.05);
      setP(P.clawR3, pRx + 0.065, pRy - 0.19, pRz + 0.07, fR + 0.60, 0.18, -0.22);

      // ---- Digitigrade Hydraulic Legs ----
      const lThigh = s * 0.44 * moveFactor;
      const rThigh = -s * 0.44 * moveFactor;
      const lLift = Math.max(0, c) * 0.15 * moveFactor;
      const rLift = Math.max(0, -c) * 0.15 * moveFactor;
      const lKnee = lThigh < 0 ? 0.44 * moveFactor : 0.14;
      const rKnee = rThigh < 0 ? 0.44 * moveFactor : 0.14;

      setP(P.thighL, -0.21, 0.67 + bob * 0.4, Math.sin(lThigh) * 0.08, lThigh, 0, 0);
      setP(P.thighR, 0.21, 0.67 + bob * 0.4, Math.sin(rThigh) * 0.08, rThigh, 0, 0);
      setP(P.kneeL, -0.21, 0.49 + lLift * 0.5, Math.sin(lThigh) * 0.22 + 0.05, 0, 0, 0);
      setP(P.kneeR, 0.21, 0.49 + rLift * 0.5, Math.sin(rThigh) * 0.22 + 0.05, 0, 0, 0);
      setP(P.shinGuardL, -0.21, 0.28 + lLift, Math.sin(lThigh) * 0.26 - 0.06, lThigh + lKnee, 0, 0);
      setP(P.shinGuardR, 0.21, 0.28 + rLift, Math.sin(rThigh) * 0.26 - 0.06, rThigh + rKnee, 0, 0);
      setP(P.footL, -0.21, 0.06 + lLift, Math.sin(lThigh) * 0.36 + 0.06, lLift * 0.85, 0, 0);
      setP(P.footR, 0.21, 0.06 + rLift, Math.sin(rThigh) * 0.36 + 0.06, rLift * 0.85, 0, 0);

      if (this.auraLight) {
        this.auraLight.pos[0] = x;
        this.auraLight.pos[1] = 1.82 + bob;
        this.auraLight.pos[2] = z;
        this.auraLight.range = isChase ? 8.8 : 6.0;
        this.auraLight.baseColor[0] = isChase ? 1.25 : 0.88;
        this.auraLight.baseColor[1] = isChase ? 0.16 : 0.11;
        this.auraLight.baseColor[2] = isChase ? 0.12 : 0.10;
      }
    }

    notifySound(sx, sz, radius) {
      if (!this.active) return;
      const d = Math.hypot(sx - this.pos.x, sz - this.pos.z);
      if (d <= Math.max(radius, this.hearingRange * 0.65) && this.state !== AI_STATE.CHASE) {
        this.lastKnown = { x: sx, z: sz };
        this.state = AI_STATE.HEAR_SOUND;
        this.stateTimer = 0.7;
      }
    }

    stun(seconds = 2.4) {
      if (!this.active) return;
      this.stunTimer = Math.max(this.stunTimer || 0, seconds);
      this.curSpeed = 0;
      if (this.state === AI_STATE.CHASE) {
        this.state = AI_STATE.SEARCH;
        this.stateTimer = 3.5;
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
      this.yaw += angleDiff(this.yaw, desiredYaw) * Math.min(1, dt * (this.state === AI_STATE.CHASE ? 8.2 : 5.5));
      this.pos.x += dirX * this.curSpeed * dt;
      this.pos.z += dirZ * this.curSpeed * dt;
      resolveCircleAABB(this.pos, 0.50, 2.0, colliders);
      return false;
    }

    update(dt, player, colliders, sound) {
      if (!this.active) return { caught: false, distance: 999, state: 'INACTIVE' };
      const { hasLineOfSight } = global.Math3D;
      this.animTime += dt;

      const dx = player.x - this.pos.x;
      const dz = player.z - this.pos.z;
      const dist = Math.hypot(dx, dz);

      if (this.stunTimer && this.stunTimer > 0) {
        this.stunTimer = Math.max(0, this.stunTimer - dt);
        this.curSpeed *= Math.max(0, 1 - dt * 10);
        this.yaw += Math.sin(this.animTime * 22) * 0.06;
        this._syncModel();
        return { caught: false, distance: dist, state: 'STUNNED' };
      }

      let seesPlayer = false;
      if (!player.hidden && dist < this.sightRange) {
        const toPlayerYaw = Math.atan2(dx, dz);
        const diff = Math.abs(global.Math3D.angleDiff(this.yaw, toPlayerYaw));
        const cone = player.flashOn ? 1.55 : (player.crouch ? 0.92 : 1.25);
        if (diff < cone || dist < 3.5) {
          if (hasLineOfSight(this.pos.x, 1.55, this.pos.z, player.x, player.y + 1.25, player.z, colliders)) {
            seesPlayer = true;
          }
        }
      }

      if (!player.hidden && player.moving && !player.crouch && dist < (player.sprinting ? 12.8 : 5.2)) {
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
            this.stateTimer = 1.4;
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

        case AI_STATE.STARE:
          // Eerie dead-stop stare locking onto the player before lunging into chase
          this.curSpeed *= Math.max(0, 1 - dt * 10);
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
          this.yaw += Math.sin(this.animTime * 1.9) * dt * 1.65;
          this.stateTimer -= dt;
          if (seesPlayer) { this._enterChase(player, sound); break; }
          if (this.stateTimer <= 0) this.state = AI_STATE.RETURN_TO_PATROL;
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
              if (this.onEvent) this.onEvent('lost', dist);
              break;
            }
          }
          if (this.lastKnown) this._moveToward(this.lastKnown.x, this.lastKnown.z, this.chaseSpeed, dt, colliders);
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

      const targetLunge = (this.state === AI_STATE.CHASE && dist < 2.9 && !player.hidden) ? Math.min(1, (2.9 - dist) / 1.7) : 0;
      this.lungeAmount += (targetLunge - this.lungeAmount) * Math.min(1, dt * 8.5);

      this.stepPhase += dt * (this.curSpeed * 2.45);
      const sign = Math.sin(this.stepPhase) >= 0 ? 1 : -1;
      if (sign !== this.lastStepSign && this.curSpeed > 0.6 && dist < 16.0) {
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
      return { caught: !player.hidden && dist < this.catchDist, distance: dist, state: this.state };
    }

    _enterChase(player, sound, skipStare = false) {
      const dist = Math.hypot(player.x - this.pos.x, player.z - this.pos.z);
      if (!skipStare && !this.alertedOnce && dist > 4.6) {
        // Fair, terrifying stop-and-stare pause before charging
        this.state = AI_STATE.STARE;
        this.lastKnown = { x: player.x, z: player.z };
        this.stateTimer = 0.68;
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
