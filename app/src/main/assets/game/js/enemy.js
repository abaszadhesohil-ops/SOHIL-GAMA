/* THE LAST STATION - Mysterious Entity 3D Model & 8-State AI FSM (Ref 06) */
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
      this.patrolSpeed = 1.9;
      this.investigateSpeed = 2.6;
      this.chaseSpeed = 3.55;
      this.sightRange = 14.5;
      this.hearingRange = 13.0;
      this.catchDist = 1.15;
      this.animTime = 0;
      this.alertedOnce = false;
      this.parts = null;

      if (config) this.spawn(config);
    }

    spawn(config) {
      this.active = true;
      this.pos = { x: config.start[0], y: config.start[1] || 0, z: config.start[2] };
      this.waypoints = config.waypoints || [[config.start[0], config.start[2]]];
      this.wpIndex = 0;
      this.state = AI_STATE.PATROL;
      this.stateTimer = 0;
      this.lastKnown = null;
      this.alertedOnce = false;
      this._buildModel();
    }

    _buildModel() {
      const e = this.engine;
      const skin = [0.16, 0.17, 0.21];
      const darkLimb = [0.11, 0.12, 0.15];
      const add = (opts) => e.addMesh(Object.assign({
        tex: 'concrete', specPower: 36, specStrength: 0.45, color: skin
      }, opts));

      this.parts = {
        torso: add({ geo: 'box', scale: [0.58, 0.92, 0.34] }),
        ribs: add({ geo: 'box', scale: [0.64, 0.48, 0.38], color: darkLimb }),
        head: add({ geo: 'sphere', scale: [0.42, 0.48, 0.44] }),
        jaw: add({ geo: 'box', scale: [0.22, 0.16, 0.22], color: [0.06, 0.05, 0.07] }),
        eyeL: add({ geo: 'sphere', scale: [0.065, 0.055, 0.05], color: [1, 0.1, 0.1], emissive: [2.2, 0.25, 0.18], unlit: true }),
        eyeR: add({ geo: 'sphere', scale: [0.065, 0.055, 0.05], color: [1, 0.1, 0.1], emissive: [2.2, 0.25, 0.18], unlit: true }),
        armL: add({ geo: 'cyl', scale: [0.14, 1.15, 0.14], color: darkLimb }),
        armR: add({ geo: 'cyl', scale: [0.14, 1.15, 0.14], color: darkLimb }),
        clawL: add({ geo: 'box', scale: [0.12, 0.28, 0.18], color: [0.08, 0.08, 0.1] }),
        clawR: add({ geo: 'box', scale: [0.12, 0.28, 0.18], color: [0.08, 0.08, 0.1] }),
        legL: add({ geo: 'cyl', scale: [0.17, 0.96, 0.17], color: darkLimb }),
        legR: add({ geo: 'cyl', scale: [0.17, 0.96, 0.17], color: darkLimb })
      };
      this.auraLight = e.addLight({
        pos: [this.pos.x, 1.6, this.pos.z],
        color: [0.95, 0.12, 0.1],
        range: 5.5,
        pulse: 3.2
      });
      this._syncModel();
    }

    _syncModel() {
      if (!this.parts) return;
      const x = this.pos.x, y = this.pos.y, z = this.pos.z;
      const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw);
      const rx = cy, rz = -sy; // right vector

      const isMoving = this.state !== AI_STATE.IDLE && this.state !== AI_STATE.SEARCH;
      const freq = this.state === AI_STATE.CHASE ? 8.5 : 4.2;
      const stride = isMoving ? Math.sin(this.animTime * freq) : 0;
      const bob = isMoving ? Math.abs(Math.cos(this.animTime * freq)) * 0.09 : Math.sin(this.animTime * 1.8) * 0.04;
      const hunch = this.state === AI_STATE.CHASE ? 0.34 : 0.22;

      const setP = (m, lx, ly, lz, rotX = 0, rotY = 0, rotZ = 0) => {
        m.pos[0] = x + rx * lx + sy * lz;
        m.pos[1] = y + ly;
        m.pos[2] = z + rz * lx + cy * lz;
        m.rot[0] = rotX;
        m.rot[1] = this.yaw + rotY;
        m.rot[2] = rotZ;
      };

      setP(this.parts.torso, 0, 1.38 + bob, 0.04, hunch, 0, stride * 0.06);
      setP(this.parts.ribs, 0, 1.56 + bob, 0.08, hunch, 0, stride * 0.06);
      setP(this.parts.head, 0, 1.98 + bob, 0.24, hunch * 0.7, Math.sin(this.animTime * 2.1) * 0.09, 0);
      setP(this.parts.jaw, 0, 1.80 + bob, 0.34, this.state === AI_STATE.CHASE ? 0.28 : 0.05, 0, 0);
      setP(this.parts.eyeL, -0.09, 2.02 + bob, 0.43, 0, 0, 0);
      setP(this.parts.eyeR, 0.09, 2.02 + bob, 0.43, 0, 0, 0);

      // Long stalking arms swinging opposite legs
      const armSwing = stride * 0.45;
      setP(this.parts.armL, -0.39, 1.24 + bob, 0.14 + armSwing * 0.28, -0.35 - armSwing, 0, 0.12);
      setP(this.parts.armR, 0.39, 1.24 + bob, 0.14 - armSwing * 0.28, -0.35 + armSwing, 0, -0.12);
      setP(this.parts.clawL, -0.44, 0.68 + bob, 0.34 + armSwing * 0.42, -0.15, 0, 0);
      setP(this.parts.clawR, 0.44, 0.68 + bob, 0.34 - armSwing * 0.42, -0.15, 0, 0);

      setP(this.parts.legL, -0.18, 0.48, -stride * 0.16, stride * 0.42, 0, 0);
      setP(this.parts.legR, 0.18, 0.48, stride * 0.16, -stride * 0.42, 0, 0);

      if (this.auraLight) {
        this.auraLight.pos[0] = x;
        this.auraLight.pos[1] = 1.65 + bob;
        this.auraLight.pos[2] = z;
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

    _moveToward(tx, tz, speed, dt, colliders) {
      const { angleDiff, resolveCircleAABB } = global.Math3D;
      const dx = tx - this.pos.x;
      const dz = tz - this.pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.25) return true;
      const desiredYaw = Math.atan2(dx, dz);
      this.yaw += angleDiff(this.yaw, desiredYaw) * Math.min(1, dt * 6.5);
      this.pos.x += (dx / dist) * speed * dt;
      this.pos.z += (dz / dist) * speed * dt;
      resolveCircleAABB(this.pos, 0.48, 2.0, colliders);
      return false;
    }

    update(dt, player, colliders, sound) {
      if (!this.active) return { caught: false, distance: 999, state: 'INACTIVE' };
      const { hasLineOfSight } = global.Math3D;
      this.animTime += dt;

      const dx = player.x - this.pos.x;
      const dz = player.z - this.pos.z;
      const dist = Math.hypot(dx, dz);

      // Sight cone + wall occlusion check (hiding conceals player unless already right on top)
      let seesPlayer = false;
      if (!player.hidden && dist < this.sightRange) {
        const toPlayerYaw = Math.atan2(dx, dz);
        const diff = Math.abs(global.Math3D.angleDiff(this.yaw, toPlayerYaw));
        const cone = player.flashOn ? 1.55 : (player.crouch ? 0.95 : 1.25);
        if (diff < cone || dist < 3.6) {
          if (hasLineOfSight(this.pos.x, 1.55, this.pos.z, player.x, player.y + 1.25, player.z, colliders)) {
            seesPlayer = true;
          }
        }
      }

      // Noise check (sprinting makes loud footsteps)
      if (!player.hidden && player.moving && !player.crouch && dist < (player.sprinting ? 12.0 : 5.2)) {
        if (this.state !== AI_STATE.CHASE) {
          this.lastKnown = { x: player.x, z: player.z };
          this.state = AI_STATE.INVESTIGATE;
          this.stateTimer = 4.5;
        }
      }

      switch (this.state) {
        case AI_STATE.IDLE:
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
          this.stateTimer -= dt;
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
            this.stateTimer = 3.6;
          }
          break;

        case AI_STATE.SEARCH:
          this.yaw += Math.sin(this.animTime * 1.9) * dt * 1.6;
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
              this.stateTimer = 2.6;
              break;
            }
          }
          if (this.lastKnown) {
            this._moveToward(this.lastKnown.x, this.lastKnown.z, this.chaseSpeed, dt, colliders);
          }
          break;

        case AI_STATE.LOSE_TARGET:
          this.yaw += dt * 1.8;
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
