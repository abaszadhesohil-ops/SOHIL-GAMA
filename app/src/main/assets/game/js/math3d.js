/* THE LAST STATION - 3D Math, Collision & Raycasting Utilities */
(function (global) {
  'use strict';

  const Mat4 = {
    create() {
      const m = new Float32Array(16);
      m[0] = m[5] = m[10] = m[15] = 1;
      return m;
    },
    identity(out) {
      out.fill(0);
      out[0] = out[5] = out[10] = out[15] = 1;
      return out;
    },
    perspective(out, fovy, aspect, near, far) {
      const f = 1.0 / Math.tan(fovy * 0.5);
      out.fill(0);
      out[0] = f / aspect;
      out[5] = f;
      out[10] = (far + near) / (near - far);
      out[11] = -1;
      out[14] = (2 * far * near) / (near - far);
      return out;
    },
    lookAt(out, ex, ey, ez, cx, cy, cz, ux, uy, uz) {
      let zx = ex - cx, zy = ey - cy, zz = ez - cz;
      let len = Math.hypot(zx, zy, zz) || 1;
      zx /= len; zy /= len; zz /= len;
      let xx = uy * zz - uz * zy;
      let xy = uz * zx - ux * zz;
      let xz = ux * zy - uy * zx;
      len = Math.hypot(xx, xy, xz);
      if (len < 1e-6) { xx = 1; xy = 0; xz = 0; }
      else { xx /= len; xy /= len; xz /= len; }
      const yx = zy * xz - zz * xy;
      const yy = zz * xx - zx * xz;
      const yz = zx * xy - zy * xx;
      out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
      out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
      out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
      out[12] = -(xx * ex + xy * ey + xz * ez);
      out[13] = -(yx * ex + yy * ey + yz * ez);
      out[14] = -(zx * ex + zy * ey + zz * ez);
      out[15] = 1;
      return out;
    },
    fromTRS(out, px, py, pz, rx, ry, rz, sx, sy, sz) {
      const cx = Math.cos(rx), sinx = Math.sin(rx);
      const cy = Math.cos(ry), siny = Math.sin(ry);
      const cz = Math.cos(rz), sinz = Math.sin(rz);
      // Y * X * Z order
      const r00 = cy * cz + siny * sinx * sinz;
      const r01 = cz * siny * sinx - cy * sinz;
      const r02 = siny * cx;
      const r10 = cx * sinz;
      const r11 = cx * cz;
      const r12 = -sinx;
      const r20 = cy * sinx * sinz - siny * cz;
      const r21 = siny * sinz + cy * cz * sinx;
      const r22 = cy * cx;

      out[0] = r00 * sx; out[1] = r10 * sx; out[2] = r20 * sx; out[3] = 0;
      out[4] = r01 * sy; out[5] = r11 * sy; out[6] = r21 * sy; out[7] = 0;
      out[8] = r02 * sz; out[9] = r12 * sz; out[10] = r22 * sz; out[11] = 0;
      out[12] = px; out[13] = py; out[14] = pz; out[15] = 1;
      return out;
    },
    normalFromMat4(out3, m) {
      const a00 = m[0], a01 = m[1], a02 = m[2];
      const a10 = m[4], a11 = m[5], a12 = m[6];
      const a20 = m[8], a21 = m[9], a22 = m[10];
      const b01 = a22 * a11 - a12 * a21;
      const b11 = -a22 * a10 + a12 * a20;
      const b21 = a21 * a10 - a11 * a20;
      let det = a00 * b01 + a01 * b11 + a02 * b21;
      if (Math.abs(det) < 1e-8) {
        out3[0] = 1; out3[1] = 0; out3[2] = 0;
        out3[3] = 0; out3[4] = 1; out3[5] = 0;
        out3[6] = 0; out3[7] = 0; out3[8] = 1;
        return out3;
      }
      det = 1.0 / det;
      out3[0] = b01 * det;
      out3[1] = b11 * det;
      out3[2] = b21 * det;
      out3[3] = (-a22 * a01 + a02 * a21) * det;
      out3[4] = (a22 * a00 - a02 * a20) * det;
      out3[5] = (-a21 * a00 + a01 * a20) * det;
      out3[6] = (a12 * a01 - a02 * a11) * det;
      out3[7] = (-a12 * a00 + a02 * a10) * det;
      out3[8] = (a11 * a00 - a01 * a10) * det;
      return out3;
    }
  };

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function angleDiff(a, b) {
    let d = b - a;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  /* Sliding circle (x, z, r) vs array of AABB colliders ({minX,maxX,minY,maxY,minZ,maxZ,enabled}) */
  function resolveCircleAABB(pos, radius, height, colliders) {
    const pMinY = pos.y;
    const pMaxY = pos.y + height;
    for (let iter = 0; iter < 2; iter++) {
      for (let i = 0; i < colliders.length; i++) {
        const c = colliders[i];
        if (c.enabled === false) continue;
        if (pMaxY <= c.minY + 0.05 || pMinY >= c.maxY - 0.05) continue;
        const closestX = clamp(pos.x, c.minX, c.maxX);
        const closestZ = clamp(pos.z, c.minZ, c.maxZ);
        let dx = pos.x - closestX;
        let dz = pos.z - closestZ;
        const distSq = dx * dx + dz * dz;
        if (distSq < radius * radius) {
          if (distSq > 1e-8) {
            const dist = Math.sqrt(distSq);
            const push = radius - dist;
            pos.x += (dx / dist) * push;
            pos.z += (dz / dist) * push;
          } else {
            // Inside box — push out along shallowest axis
            const left = Math.abs(pos.x - c.minX);
            const right = Math.abs(c.maxX - pos.x);
            const back = Math.abs(pos.z - c.minZ);
            const front = Math.abs(c.maxZ - pos.z);
            const minSide = Math.min(left, right, back, front);
            if (minSide === left) pos.x = c.minX - radius;
            else if (minSide === right) pos.x = c.maxX + radius;
            else if (minSide === back) pos.z = c.minZ - radius;
            else pos.z = c.maxZ + radius;
          }
        }
      }
    }
  }

  /*
   * Continuous circle-vs-AABB movement.
   * Substeps prevent fast frame updates from skipping thin walls; resolving X
   * and Z independently preserves natural wall sliding instead of sticking.
   */
  function moveCircleAABB(pos, dx, dz, radius, height, colliders) {
    const distance = Math.hypot(dx, dz);
    if (distance < 1e-8) return;
    const steps = Math.max(1, Math.ceil(distance / Math.max(0.08, radius * 0.45)));
    const stepX = dx / steps;
    const stepZ = dz / steps;
    for (let i = 0; i < steps; i++) {
      if (stepX !== 0) {
        pos.x += stepX;
        const beforeZ = pos.z;
        resolveCircleAABB(pos, radius, height, colliders);
        // Keep the X pass from introducing unintended Z drift.
        if (Math.abs(pos.z - beforeZ) > 1e-7) pos.z = beforeZ;
      }
      if (stepZ !== 0) {
        pos.z += stepZ;
        const beforeX = pos.x;
        resolveCircleAABB(pos, radius, height, colliders);
        // Keep the Z pass from introducing unintended X drift.
        if (Math.abs(pos.x - beforeX) > 1e-7) pos.x = beforeX;
      }
    }
  }

  /* Slab ray-AABB intersection (returns t >= 0 or Infinity) */
  function rayAABB(ox, oy, oz, dx, dy, dz, b) {
    let tmin = -Infinity;
    let tmax = Infinity;
    const invX = Math.abs(dx) > 1e-6 ? 1 / dx : 1e9;
    const tx1 = (b.minX - ox) * invX;
    const tx2 = (b.maxX - ox) * invX;
    tmin = Math.max(tmin, Math.min(tx1, tx2));
    tmax = Math.min(tmax, Math.max(tx1, tx2));

    const invY = Math.abs(dy) > 1e-6 ? 1 / dy : 1e9;
    const ty1 = (b.minY - oy) * invY;
    const ty2 = (b.maxY - oy) * invY;
    tmin = Math.max(tmin, Math.min(ty1, ty2));
    tmax = Math.min(tmax, Math.max(ty1, ty2));

    const invZ = Math.abs(dz) > 1e-6 ? 1 / dz : 1e9;
    const tz1 = (b.minZ - oz) * invZ;
    const tz2 = (b.maxZ - oz) * invZ;
    tmin = Math.max(tmin, Math.min(tz1, tz2));
    tmax = Math.min(tmax, Math.max(tz1, tz2));

    if (tmax >= Math.max(0, tmin)) return tmin >= 0 ? tmin : tmax;
    return Infinity;
  }

  /* Check if line segment (ax,ay,az)->(bx,by,bz) is blocked by any solid collider */
  function hasLineOfSight(ax, ay, az, bx, by, bz, colliders) {
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const dist = Math.hypot(dx, dy, dz);
    if (dist < 1e-4) return true;
    const nx = dx / dist, ny = dy / dist, nz = dz / dist;
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (c.enabled === false || c.blocksSight === false) continue;
      const t = rayAABB(ax, ay, az, nx, ny, nz, c);
      if (t > 0.1 && t < dist - 0.15) return false;
    }
    return true;
  }

  global.Math3D = { Mat4, clamp, lerp, angleDiff, resolveCircleAABB, moveCircleAABB, rayAABB, hasLineOfSight };
})(window);
