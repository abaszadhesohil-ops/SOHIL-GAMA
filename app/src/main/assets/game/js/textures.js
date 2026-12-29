/* THE LAST STATION - Ultra High-Resolution Procedural PBR-Style Texture Engine (up to 1024px + Anisotropy) */
(function (global) {
  'use strict';

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function seededRand(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function getAnisoExt(gl) {
    return (
      gl.getExtension('EXT_texture_filter_anisotropic') ||
      gl.getExtension('MOZ_EXT_texture_filter_anisotropic') ||
      gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic')
    );
  }

  function isPowerOf2(v) {
    return (v & (v - 1)) === 0 && v > 0;
  }

  function uploadTexture(gl, canvas, repeat = true, anisoExt = null, maxAniso = 8) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    const pot = isPowerOf2(canvas.width) && isPowerOf2(canvas.height);
    if (pot) {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (anisoExt && maxAniso > 1) {
        const maxA = gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 4;
        gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(maxAniso, maxA));
      }
      gl.generateMipmap(gl.TEXTURE_2D);
    } else {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    }
    return tex;
  }

  /* Physically-inspired material metadata registry for WebGL shading */
  const MATERIALS = {
    wetTile:      { roughness: 0.24, metallic: 0.06, normalStrength: 1.85 },
    concrete:     { roughness: 0.86, metallic: 0.02, normalStrength: 2.35 },
    tunnelWall:   { roughness: 0.88, metallic: 0.04, normalStrength: 2.85 },
    tunnelSign:   { roughness: 0.42, metallic: 0.32, normalStrength: 1.1 },
    metroSign:    { roughness: 0.36, metallic: 0.25, normalStrength: 0.6 },
    trainFloor:   { roughness: 0.38, metallic: 0.12, normalStrength: 1.75 },
    trainSteel:   { roughness: 0.32, metallic: 0.82, normalStrength: 1.45 },
    trainSeat:    { roughness: 0.62, metallic: 0.02, normalStrength: 1.65 },
    labFloor:     { roughness: 0.22, metallic: 0.10, normalStrength: 1.15 },
    labWall:      { roughness: 0.48, metallic: 0.28, normalStrength: 1.55 },
    monolith:     { roughness: 0.18, metallic: 0.45, normalStrength: 2.65 },
    blastDoor:    { roughness: 0.40, metallic: 0.72, normalStrength: 2.1 },
    locker:       { roughness: 0.38, metallic: 0.74, normalStrength: 1.5 },
    elecPanel:    { roughness: 0.44, metallic: 0.58, normalStrength: 1.6 },
    tilePersian:  { roughness: 0.26, metallic: 0.08, normalStrength: 2.2 },
    sadagheh:     { roughness: 0.30, metallic: 0.68, normalStrength: 1.4 },
    kerbIR:       { roughness: 0.72, metallic: 0.02, normalStrength: 1.75 },
    enemyFlesh:   { roughness: 0.34, metallic: 0.10, normalStrength: 2.95 },
    rustPipe:     { roughness: 0.64, metallic: 0.68, normalStrength: 2.6 },
    ceilingGrate: { roughness: 0.52, metallic: 0.70, normalStrength: 2.2 },
    metroMapIR:   { roughness: 0.28, metallic: 0.06, normalStrength: 0.4 },
    tehranSign:   { roughness: 0.34, metallic: 0.38, normalStrength: 0.8 },
    vendingIR:    { roughness: 0.32, metallic: 0.48, normalStrength: 1.1 },
    posterIR:     { roughness: 0.78, metallic: 0.0,  normalStrength: 0.6 },
    asphalt:      { roughness: 0.34, metallic: 0.06, normalStrength: 2.35 },
    sidewalk:     { roughness: 0.78, metallic: 0.02, normalStrength: 2.2 },
    shopTile:     { roughness: 0.32, metallic: 0.06, normalStrength: 1.5 },
    brickApt:     { roughness: 0.88, metallic: 0.02, normalStrength: 2.85 },
    shopSign:     { roughness: 0.28, metallic: 0.25, normalStrength: 0.65 },
    roadSign:     { roughness: 0.38, metallic: 0.62, normalStrength: 1.05 },
    carPaint:     { roughness: 0.26, metallic: 0.78, normalStrength: 1.25 },
    batteryLabel: { roughness: 0.28, metallic: 0.58, normalStrength: 0.85 },
    brassKey:     { roughness: 0.22, metallic: 0.94, normalStrength: 1.35 },
    shelfGoods:   { roughness: 0.44, metallic: 0.16, normalStrength: 1.15 },
    woodCounter:  { roughness: 0.66, metallic: 0.04, normalStrength: 1.85 },
    nikiFace:     { roughness: 0.42, metallic: 0.02, normalStrength: 1.45 },
    wetHair:      { roughness: 0.22, metallic: 0.08, normalStrength: 2.25 },
    yellowPack:   { roughness: 0.78, metallic: 0.02, normalStrength: 2.05 },
    clothDark:    { roughness: 0.88, metallic: 0.01, normalStrength: 1.75 },
    clockFace:    { roughness: 0.28, metallic: 0.12, normalStrength: 0.75 },
    glassPanel:   { roughness: 0.08, metallic: 0.18, normalStrength: 0.55 },
    debrisPaper:  { roughness: 0.90, metallic: 0.0,  normalStrength: 1.35 },
    default:      { roughness: 0.58, metallic: 0.08, normalStrength: 0.0 }
  };

  /* Seamless Sobel 3x3 Tangent-Space Normal Map Generator from Diffuse Luminance */
  function buildNormalCanvas(srcCanvas, targetSz, strength = 2.0) {
    const tmp = makeCanvas(targetSz, targetSz);
    const tctx = tmp.getContext('2d');
    tctx.drawImage(srcCanvas, 0, 0, targetSz, targetSz);
    const src = tctx.getImageData(0, 0, targetSz, targetSz).data;
    const outImg = tctx.createImageData(targetSz, targetSz);
    const dst = outImg.data;
    const mask = targetSz - 1; // targetSz is strict Power-Of-Two for fast wrapping

    const lum = (x, y) => {
      const idx = (((y & mask) * targetSz) + (x & mask)) * 4;
      return (src[idx] * 0.299 + src[idx + 1] * 0.587 + src[idx + 2] * 0.114) / 255.0;
    };

    for (let y = 0; y < targetSz; y++) {
      for (let x = 0; x < targetSz; x++) {
        const tl = lum(x - 1, y - 1), tc = lum(x, y - 1), tr = lum(x + 1, y - 1);
        const ml = lum(x - 1, y),                        mr = lum(x + 1, y);
        const bl = lum(x - 1, y + 1), bc = lum(x, y + 1), br = lum(x + 1, y + 1);
        const dx = (tr + 2 * mr + br) - (tl + 2 * ml + bl);
        const dy = (bl + 2 * bc + br) - (tl + 2 * tc + tr);
        let nx = -dx * strength;
        let ny = -dy * strength;
        let nz = 1.0;
        const inv = 1.0 / Math.hypot(nx, ny, nz);
        const oi = (y * targetSz + x) * 4;
        dst[oi]     = Math.max(0, Math.min(255, Math.round((nx * inv * 0.5 + 0.5) * 255)));
        dst[oi + 1] = Math.max(0, Math.min(255, Math.round((ny * inv * 0.5 + 0.5) * 255)));
        dst[oi + 2] = Math.max(0, Math.min(255, Math.round((nz * inv * 0.5 + 0.5) * 255)));
        dst[oi + 3] = 255;
      }
    }
    tctx.putImageData(outImg, 0, 0);
    return tmp;
  }

  /* Procedural Roughness Map derived from diffuse luminance + micro wear */
  function buildRoughnessCanvas(srcCanvas, targetSz, baseRough = 0.55) {
    const tmp = makeCanvas(targetSz, targetSz);
    const tctx = tmp.getContext('2d');
    tctx.drawImage(srcCanvas, 0, 0, targetSz, targetSz);
    const img = tctx.getImageData(0, 0, targetSz, targetSz);
    const d = img.data;
    const base = Math.max(0.08, Math.min(0.96, baseRough));
    for (let i = 0; i < d.length; i += 4) {
      const lum = (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) / 255.0;
      // Darker crevices/grime tend to be rougher; bright polished spots/wet streaks smoother
      const r = Math.max(0.06, Math.min(0.98, base + (0.48 - lum) * 0.34));
      const v = Math.round(r * 255);
      d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = 255;
    }
    tctx.putImageData(img, 0, 0);
    return tmp;
  }

  function disposeTextures(gl, texMap) {
    if (!texMap) return;
    Object.keys(texMap).forEach((k) => {
      if (texMap[k]) gl.deleteTexture(texMap[k]);
    });
  }

  function disposeMaterialLibrary(gl, lib) {
    if (!lib) return;
    disposeTextures(gl, lib.diffuse);
    disposeTextures(gl, lib.normals);
    disposeTextures(gl, lib.roughness);
  }

  /* Multi-octave surface grime, micro-grain, and ambient speckle */
  function drawMicroGrain(ctx, w, h, seed, intensity, warmTint = 0) {
    const rnd = seededRand(seed);
    const count = Math.min(28000, Math.floor((w * h) / 28));
    for (let i = 0; i < count; i++) {
      const x = rnd() * w;
      const y = rnd() * h;
      const s = rnd() > 0.85 ? (2 + rnd() * 5) : (1 + rnd() * 2.2);
      const dark = rnd() > 0.35;
      const v = dark ? Math.floor(rnd() * 38) : Math.floor(175 + rnd() * 75);
      const r = Math.min(255, Math.max(0, v + warmTint));
      const g = v;
      const b = Math.min(255, Math.max(0, v + 8 - warmTint));
      ctx.fillStyle = `rgba(${r},${g},${b},${intensity * (0.35 + rnd() * 0.65)})`;
      ctx.fillRect(x, y, s, s);
    }
  }

  function drawCracks(ctx, w, h, seed, count, alpha = 0.45) {
    const rnd = seededRand(seed);
    ctx.save();
    for (let c = 0; c < count; c++) {
      let x = rnd() * w, y = rnd() * h;
      ctx.strokeStyle = `rgba(6,8,10,${alpha})`;
      ctx.lineWidth = 1 + rnd() * 2.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      const segs = 5 + Math.floor(rnd() * 8);
      for (let s = 0; s < segs; s++) {
        x += (rnd() - 0.5) * (w * 0.12);
        y += (rnd() - 0.5) * (h * 0.12);
        ctx.lineTo(x, y);
      }
      ctx.stroke();
      // Subtle highlight edge next to crack for pseudo-bump relief
      ctx.strokeStyle = `rgba(170,185,205,${alpha * 0.22})`;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawRivets(ctx, pts, radius, lightCol = '#7a8796', darkCol = '#10141b') {
    pts.forEach(([rx, ry]) => {
      ctx.beginPath();
      ctx.arc(rx + 1.5, ry + 1.5, radius, 0, Math.PI * 2);
      ctx.fillStyle = darkCol;
      ctx.fill();
      const g = ctx.createRadialGradient(rx - radius * 0.35, ry - radius * 0.35, 0.5, rx, ry, radius);
      g.addColorStop(0, lightCol);
      g.addColorStop(1, '#262d36');
      ctx.beginPath();
      ctx.arc(rx, ry, radius, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
    });
  }

  function createMaterialLibrary(gl, quality) {
    const aniso = getAnisoExt(gl);
    const maxAniso = (quality === 'LOW') ? 1 : (quality === 'MEDIUM') ? 4 : 8;
    const sz = (quality === 'LOW') ? 256 : (quality === 'MEDIUM') ? 512 : 1024;
    const normSz = (quality === 'LOW') ? 0 : (quality === 'MEDIUM') ? 256 : 512;
    const roughSz = (quality === 'LOW') ? 0 : (quality === 'MEDIUM') ? 128 : 256;
    const t = {};
    const normals = {};
    const roughness = {};
    const up = (c, rep = true, key = null) => {
      const tex = uploadTexture(gl, c, rep, aniso, maxAniso);
      const meta = key && MATERIALS[key];
      if (meta && normSz > 0 && meta.normalStrength > 0.35) {
        const nc = buildNormalCanvas(c, normSz, meta.normalStrength);
        normals[key] = uploadTexture(gl, nc, rep, aniso, Math.min(2, maxAniso));
      }
      if (meta && roughSz > 0) {
        const rc = buildRoughnessCanvas(c, roughSz, meta.roughness);
        roughness[key] = uploadTexture(gl, rc, rep, aniso, 1);
      }
      return tex;
    };

    // 1. ULTRA Wet Reflective Metro Platform Tile (Ref 01)
    {
      const c = makeCanvas(sz, sz), x = c.getContext('2d');
      x.fillStyle = '#0e131b';
      x.fillRect(0, 0, sz, sz);
      const grid = 4, step = sz / grid;
      const rnd = seededRand(1101);
      for (let i = 0; i < grid; i++) {
        for (let j = 0; j < grid; j++) {
          const tx = i * step, ty = j * step;
          const base = 24 + Math.floor(rnd() * 18);
          const g = x.createLinearGradient(tx, ty, tx + step, ty + step);
          g.addColorStop(0, `rgb(${base + 8},${base + 14},${base + 22})`);
          g.addColorStop(0.5, `rgb(${base},${base + 5},${base + 12})`);
          g.addColorStop(1, `rgb(${base - 6},${base - 2},${base + 4})`);
          x.fillStyle = g;
          x.fillRect(tx + 3, ty + 3, step - 6, step - 6);
          // Beveled tile inner rim
          x.strokeStyle = 'rgba(130,165,205,0.14)';
          x.lineWidth = 2;
          x.strokeRect(tx + 4, ty + 4, step - 8, step - 8);
          // Subtle diagonal terrazzo streaks
          x.strokeStyle = `rgba(180,200,225,${0.03 + rnd() * 0.04})`;
          x.lineWidth = 1.5;
          x.beginPath();
          x.moveTo(tx + rnd() * step, ty);
          x.lineTo(tx + rnd() * step, ty + step);
          x.stroke();
        }
      }
      // Glossy rainwater puddles with specular rings
      for (let p = 0; p < 7; p++) {
        const px = rnd() * sz, py = rnd() * sz, pr = sz * (0.09 + rnd() * 0.16);
        const pg = x.createRadialGradient(px, py, 4, px, py, pr);
        pg.addColorStop(0, 'rgba(135,178,225,0.28)');
        pg.addColorStop(0.65, 'rgba(65,105,150,0.16)');
        pg.addColorStop(0.92, 'rgba(18,28,42,0.08)');
        pg.addColorStop(1, 'rgba(10,14,20,0)');
        x.fillStyle = pg;
        x.beginPath(); x.ellipse(px, py, pr, pr * (0.7 + rnd() * 0.35), rnd() * Math.PI, 0, Math.PI * 2); x.fill();
      }
      drawCracks(x, sz, sz, 1109, 6, 0.38);
      drawMicroGrain(x, sz, sz, 1120, 0.22, -4);
      t.wetTile = up(c, true, 'wetTile');
    }

    // 2. ULTRA Weathered Subterranean Concrete Wall
    {
      const c = makeCanvas(sz, sz), x = c.getContext('2d');
      x.fillStyle = '#232832';
      x.fillRect(0, 0, sz, sz);
      // Formwork slabs + recessed joints
      const step = sz / 2;
      for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 2; j++) {
          const sx = i * step, sy = j * step;
          const g = x.createLinearGradient(sx, sy, sx, sy + step);
          g.addColorStop(0, '#2e3541');
          g.addColorStop(0.5, '#252b36');
          g.addColorStop(1, '#1a1f28');
          x.fillStyle = g;
          x.fillRect(sx + 4, sy + 4, step - 8, step - 8);
          x.strokeStyle = 'rgba(140,158,182,0.12)';
          x.lineWidth = 2;
          x.strokeRect(sx + 5, sy + 5, step - 10, step - 10);
          // Tie-rod bolt holes
          drawRivets(x, [
            [sx + 28, sy + 28], [sx + step - 28, sy + 28],
            [sx + 28, sy + step - 28], [sx + step - 28, sy + step - 28]
          ], 5.5, '#596370', '#090c10');
        }
      }
      // Heavy rust & damp seepage streaks from top seams
      const rnd = seededRand(2301);
      for (let i = 0; i < 36; i++) {
        const sx = rnd() * sz;
        const len = sz * (0.28 + rnd() * 0.72);
        const w = 3 + rnd() * 20;
        const g = x.createLinearGradient(sx, 0, sx, len);
        g.addColorStop(0, rnd() > 0.45 ? 'rgba(10,12,15,0.68)' : 'rgba(66,40,22,0.44)');
        g.addColorStop(0.6, 'rgba(38,28,20,0.20)');
        g.addColorStop(1, 'rgba(10,12,16,0)');
        x.fillStyle = g;
        x.fillRect(sx, 0, w, len);
      }
      drawCracks(x, sz, sz, 2310, 9, 0.48);
      drawMicroGrain(x, sz, sz, 2319, 0.25, 2);
      t.concrete = up(c, true, 'concrete');
    }

    // 3. ULTRA Tunnel 13 Brick & Riveted Arch Wall (Ref 03)
    {
      const c = makeCanvas(sz, sz), x = c.getContext('2d');
      x.fillStyle = '#14100d';
      x.fillRect(0, 0, sz, sz);
      const rows = 12, cols = 6;
      const rw = sz / cols, rh = sz / rows;
      const rnd = seededRand(3301);
      for (let r = 0; r < rows; r++) {
        for (let col = -1; col <= cols; col++) {
          const ox = (r % 2) * (rw * 0.5);
          const bx = col * rw + ox, by = r * rh;
          const v = 34 + Math.floor(rnd() * 28);
          const g = x.createLinearGradient(bx, by, bx, by + rh);
          g.addColorStop(0, `rgb(${v + 24},${v + 12},${v + 4})`);
          g.addColorStop(0.85, `rgb(${v + 8},${v + 1},${v - 4})`);
          g.addColorStop(1, `rgb(${Math.max(8, v - 14)},${Math.max(6, v - 16)},${Math.max(5, v - 18)})`);
          x.fillStyle = g;
          x.fillRect(bx + 3, by + 3, rw - 6, rh - 6);
          // Top chisel highlight
          x.fillStyle = 'rgba(220,175,130,0.09)';
          x.fillRect(bx + 4, by + 4, rw - 8, 3);
        }
      }
      // Soot band along lower wall + wet iron staining
      const sg = x.createLinearGradient(0, sz * 0.65, 0, sz);
      sg.addColorStop(0, 'rgba(0,0,0,0)');
      sg.addColorStop(1, 'rgba(5,4,3,0.72)');
      x.fillStyle = sg;
      x.fillRect(0, sz * 0.65, sz, sz * 0.35);
      drawCracks(x, sz, sz, 3312, 8, 0.55);
      drawMicroGrain(x, sz, sz, 3320, 0.28, 10);
      t.tunnelWall = up(c, true, 'tunnelWall');
    }

    // 4. ULTRA TUNNEL 13 Sign (1024x256 Power-Of-Two for WebGL1 mipmaps)
    {
      const c = makeCanvas(1024, 256), x = c.getContext('2d');
      const bg = x.createLinearGradient(0, 0, 1024, 256);
      bg.addColorStop(0, '#cfc8ba');
      bg.addColorStop(0.5, '#dcd6c9');
      bg.addColorStop(1, '#aea696');
      x.fillStyle = bg;
      x.fillRect(0, 0, 1024, 256);
      drawMicroGrain(x, 1024, 256, 4131, 0.24, 8);
      x.strokeStyle = '#18191c';
      x.lineWidth = 16;
      x.strokeRect(12, 12, 1000, 232);
      x.fillStyle = '#131416';
      x.font = 'bold 124px sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText('TUNNEL 13', 512, 106);
      x.font = 'bold 40px sans-serif';
      x.fillStyle = '#6c1814';
      x.fillText('تونل شماره ۱۳ — ورود ممنوع', 512, 194);
      drawRivets(x, [[38,38],[986,38],[38,218],[986,218]], 8, '#a8a298', '#151515');
      // Rust blooms
      const rnd = seededRand(415);
      for (let i = 0; i < 24; i++) {
        const rx = rnd() * 980, ry = rnd() * 230, rr = 12 + rnd() * 38;
        const rg = x.createRadialGradient(rx, ry, 2, rx, ry, rr);
        rg.addColorStop(0, 'rgba(72,38,16,0.42)');
        rg.addColorStop(1, 'rgba(72,38,16,0)');
        x.fillStyle = rg;
        x.fillRect(rx - rr, ry - rr, rr * 2, rr * 2);
      }
      t.tunnelSign = up(c, false, 'tunnelSign');
    }

    // 5. ULTRA Metro Station Hanging Sign (1024x256 Power-Of-Two for WebGL1 mipmaps)
    {
      const c = makeCanvas(1024, 256), x = c.getContext('2d');
      const bg = x.createLinearGradient(0, 0, 0, 256);
      bg.addColorStop(0, '#121822');
      bg.addColorStop(1, '#080b10');
      x.fillStyle = bg;
      x.fillRect(0, 0, 1024, 256);
      x.strokeStyle = '#e5a944';
      x.lineWidth = 12;
      x.strokeRect(16, 16, 992, 224);
      x.strokeStyle = 'rgba(255,212,125,0.35)';
      x.lineWidth = 3;
      x.strokeRect(28, 28, 968, 200);
      // Glowing M emblem
      x.beginPath(); x.arc(165, 128, 68, 0, Math.PI * 2);
      x.strokeStyle = '#f0bc5e'; x.lineWidth = 10; x.stroke();
      x.fillStyle = '#ffe099';
      x.font = 'bold 88px sans-serif';
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('M', 165, 132);
      x.textAlign = 'left';
      x.fillStyle = '#fae5b8';
      x.font = 'bold 104px sans-serif';
      x.fillText('Metro', 280, 104);
      x.fillStyle = '#d4a652';
      x.font = 'bold 40px sans-serif';
      x.fillText('ایستگاه مترو — خط صفر', 284, 182);
      t.metroSign = up(c, false, 'metroSign');
    }

    // 6. ULTRA Subway Train Floor (Ref 02)
    {
      const c = makeCanvas(sz, sz), x = c.getContext('2d');
      x.fillStyle = '#181a1f';
      x.fillRect(0, 0, sz, sz);
      // Anti-slip diamond rubber texture
      const step = sz / 32;
      x.fillStyle = 'rgba(72,78,90,0.22)';
      for (let i = 0; i < 32; i++) {
        for (let j = 0; j < 32; j++) {
          if ((i + j) % 2 === 0) x.fillRect(i * step + 2, j * step + 2, step * 0.45, step * 0.25);
        }
      }
      // Subtle glossy wet footprints & scuffs
      const rnd = seededRand(6101);
      for (let i = 0; i < 10; i++) {
        const px = sz * (0.18 + rnd() * 0.64), py = rnd() * sz, pr = sz * 0.09;
        const g = x.createRadialGradient(px, py, 2, px, py, pr);
        g.addColorStop(0, 'rgba(120,145,175,0.16)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = g;
        x.fillRect(px - pr, py - pr, pr * 2, pr * 2);
      }
      // Crisp hazard yellow safety strips
      x.fillStyle = 'rgba(218,162,38,0.68)';
      x.fillRect(sz * 0.055, 0, 14, sz);
      x.fillRect(sz * 0.945 - 14, 0, 14, sz);
      drawMicroGrain(x, sz, sz, 6109, 0.22, 0);
      t.trainFloor = up(c, true, 'trainFloor');
    }

    // 7. ULTRA Brushed Stainless Steel Train Wall (Ref 02)
    {
      const c = makeCanvas(sz, sz), x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, 0, sz);
      g.addColorStop(0, '#6a727e');
      g.addColorStop(0.28, '#4e5560');
      g.addColorStop(0.65, '#343a44');
      g.addColorStop(1, '#20242c');
      x.fillStyle = g;
      x.fillRect(0, 0, sz, sz);
      // Anisotropic fine horizontal brushed metal lines
      const rnd = seededRand(7101);
      for (let y = 0; y < sz; y += 2) {
        const a = 0.02 + rnd() * 0.045;
        x.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
        x.fillRect(0, y, sz, 1);
      }
      // Recessed vertical carriage panel seam
      x.fillStyle = '#14181f';
      x.fillRect(sz * 0.5 - 3, 0, 6, sz);
      x.fillStyle = 'rgba(200,220,240,0.12)';
      x.fillRect(sz * 0.5 + 3, 0, 2, sz);
      drawRivets(x, [[26,42],[26,sz-42],[sz-26,42],[sz-26,sz-42],[sz/2-22,42],[sz/2+22,42]], 6, '#a0aab8', '#0d1015');
      drawMicroGrain(x, sz, sz, 7112, 0.14, 0);
      t.trainSteel = up(c, true, 'trainSteel');
    }

    // 8. ULTRA Worn Crimson Ribbed Vinyl Subway Seat (Ref 02)
    {
      const c = makeCanvas(512, 512), x = c.getContext('2d');
      x.fillStyle = '#5a1014';
      x.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 8; i++) {
        const rx = i * 64;
        const g = x.createLinearGradient(rx, 0, rx + 64, 0);
        g.addColorStop(0, '#2c080b');
        g.addColorStop(0.22, '#7d1b22');
        g.addColorStop(0.5, '#a82a32');
        g.addColorStop(0.78, '#74171e');
        g.addColorStop(1, '#26070a');
        x.fillStyle = g;
        x.fillRect(rx + 1, 0, 62, 512);
        // Specular crease line
        x.fillStyle = 'rgba(255,175,165,0.08)';
        x.fillRect(rx + 28, 0, 6, 512);
      }
      drawMicroGrain(x, 512, 512, 8104, 0.28, 12);
      t.trainSeat = up(c, true, 'trainSeat');
    }

    // 9. ULTRA Laboratory Reflective Slate Tile Floor (Ref 04)
    {
      const c = makeCanvas(sz, sz), x = c.getContext('2d');
      x.fillStyle = '#0d1520';
      x.fillRect(0, 0, sz, sz);
      const step = sz / 4;
      const rnd = seededRand(9101);
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
          const b = 22 + Math.floor(rnd() * 14);
          const g = x.createLinearGradient(i * step, j * step, (i + 1) * step, (j + 1) * step);
          g.addColorStop(0, `rgb(${b + 10},${b + 20},${b + 30})`);
          g.addColorStop(1, `rgb(${b - 4},${b + 4},${b + 12})`);
          x.fillStyle = g;
          x.fillRect(i * step + 3, j * step + 3, step - 6, step - 6);
          x.strokeStyle = 'rgba(85,175,235,0.14)';
          x.lineWidth = 2;
          x.strokeRect(i * step + 4, j * step + 4, step - 8, step - 8);
        }
      }
      drawMicroGrain(x, sz, sz, 9109, 0.14, -6);
      t.labFloor = up(c, true, 'labFloor');
    }

    // 10. ULTRA Clean-Room Industrial Lab Wall (Ref 04)
    {
      const c = makeCanvas(sz, sz), x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, 0, sz);
      g.addColorStop(0, '#2c3a4b');
      g.addColorStop(0.65, '#1e2835');
      g.addColorStop(1, '#121922');
      x.fillStyle = g;
      x.fillRect(0, 0, sz, sz);
      x.strokeStyle = '#0e141c';
      x.lineWidth = 10;
      x.strokeRect(10, 10, sz - 20, sz - 20);
      // Glowing cyan safety trim stripe
      const sg = x.createLinearGradient(0, sz * 0.63, 0, sz * 0.66);
      sg.addColorStop(0, '#2072a8');
      sg.addColorStop(0.5, '#68d2ff');
      sg.addColorStop(1, '#1c6596');
      x.fillStyle = sg;
      x.fillRect(16, sz * 0.635, sz - 32, 16);
      // Vent grate below
      x.fillStyle = '#0d141d';
      for (let vy = sz * 0.72; vy < sz * 0.9; vy += 24) {
        x.fillRect(sz * 0.12, vy, sz * 0.76, 10);
      }
      drawRivets(x, [[36,36],[sz-36,36],[36,sz*0.58],[sz-36,sz*0.58]], 6, '#7ba4c7', '#0a1018');
      drawMicroGrain(x, sz, sz, 10031, 0.15, -4);
      t.labWall = up(c, true, 'labWall');
    }

    // 11. ULTRA High-Res Cyan Diagnostic Monitor (512x256 Power-Of-Two)
    {
      const c = makeCanvas(512, 256), x = c.getContext('2d');
      x.fillStyle = '#03111f';
      x.fillRect(0, 0, 512, 256);
      // Scanlines
      x.fillStyle = 'rgba(0,0,0,0.22)';
      for (let sy = 0; sy < 256; sy += 4) x.fillRect(0, sy, 512, 2);
      x.strokeStyle = '#3dc2ff';
      x.lineWidth = 5;
      x.strokeRect(8, 8, 496, 240);
      // Radar / harmonic grid
      x.strokeStyle = 'rgba(55,190,255,0.24)';
      x.lineWidth = 1.5;
      for (let gx = 32; gx < 496; gx += 32) { x.beginPath(); x.moveTo(gx, 16); x.lineTo(gx, 240); x.stroke(); }
      for (let gy = 32; gy < 240; gy += 32) { x.beginPath(); x.moveTo(16, gy); x.lineTo(496, gy); x.stroke(); }
      // Crisp double sine telemetry
      x.strokeStyle = '#8ef0ff';
      x.lineWidth = 4;
      x.beginPath();
      for (let px = 22; px < 490; px += 4) {
        const py = 86 + Math.sin(px * 0.055) * 28 * Math.cos(px * 0.015);
        if (px === 22) x.moveTo(px, py); else x.lineTo(px, py);
      }
      x.stroke();
      x.strokeStyle = '#2fe09a';
      x.lineWidth = 2.5;
      x.beginPath();
      for (let px = 22; px < 490; px += 4) {
        const py = 86 + Math.cos(px * 0.04) * 16;
        if (px === 22) x.moveTo(px, py); else x.lineTo(px, py);
      }
      x.stroke();
      // Bar graph
      const bars = [48, 84, 62, 118, 76, 134, 92, 110, 68];
      bars.forEach((bh, idx) => {
        const bg = x.createLinearGradient(0, 228 - bh * 0.56, 0, 228);
        bg.addColorStop(0, '#9bf2ff');
        bg.addColorStop(1, '#1d82c4');
        x.fillStyle = bg;
        x.fillRect(28 + idx * 28, 228 - bh * 0.56, 18, bh * 0.56);
      });
      x.fillStyle = '#c4f5ff';
      x.font = 'bold 20px monospace';
      x.fillText('SECTOR 0 // ACTIVE', 284, 178);
      x.fillStyle = '#3ef5a8';
      x.font = 'bold 19px monospace';
      x.fillText('CORE SYNC: 94.2%', 284, 210);
      t.monitorBlue = uploadTexture(gl, c, false, aniso, maxAniso);
    }

    // 12. ULTRA Critical Warning Monitor (512x256 Power-Of-Two)
    {
      const c = makeCanvas(512, 256), x = c.getContext('2d');
      x.fillStyle = '#1e0804';
      x.fillRect(0, 0, 512, 256);
      x.strokeStyle = '#ff9824';
      x.lineWidth = 8;
      x.strokeRect(10, 10, 492, 236);
      x.fillStyle = '#ffae38';
      x.font = 'bold 46px sans-serif';
      x.textAlign = 'center';
      x.fillText('هشدار بحرانی', 256, 84);
      x.fillStyle = '#ff3b2a';
      x.font = 'bold 30px monospace';
      x.fillText('BREACH: TUNNEL 13', 256, 146);
      x.fillStyle = '#ffd594';
      x.font = 'bold 24px sans-serif';
      x.fillText('فوراً محل را ترک کنید', 256, 200);
      t.monitorWarn = uploadTexture(gl, c, false, aniso, maxAniso);
    }

    // 13. ULTRA Cryo Containment Fluid Glass (Ref 04)
    {
      const c = makeCanvas(512, 512), x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, 0, 512);
      g.addColorStop(0, 'rgba(110,235,255,0.72)');
      g.addColorStop(0.5, 'rgba(14,142,225,0.44)');
      g.addColorStop(1, 'rgba(120,245,255,0.78)');
      x.fillStyle = g;
      x.fillRect(0, 0, 512, 512);
      const rnd = seededRand(1311);
      for (let i = 0; i < 110; i++) {
        const bx = rnd() * 512, by = rnd() * 512, br = 2 + rnd() * 8;
        const bg = x.createRadialGradient(bx - br * 0.3, by - br * 0.3, 0.5, bx, by, br);
        bg.addColorStop(0, 'rgba(230,252,255,0.78)');
        bg.addColorStop(1, 'rgba(80,210,255,0.08)');
        x.fillStyle = bg;
        x.beginPath(); x.arc(bx, by, br, 0, Math.PI * 2); x.fill();
      }
      t.cryoGlass = uploadTexture(gl, c, true, aniso, maxAniso);
    }

    // 14. ULTRA Fractured Obsidian Monolith with Glowing Crimson Veins (Ref 08B)
    {
      const c = makeCanvas(sz, sz), x = c.getContext('2d');
      const bg = x.createLinearGradient(0, 0, sz, sz);
      bg.addColorStop(0, '#090a10');
      bg.addColorStop(0.5, '#13141f');
      bg.addColorStop(1, '#07080d');
      x.fillStyle = bg;
      x.fillRect(0, 0, sz, sz);
      drawCracks(x, sz, sz, 1412, 16, 0.65);
      const rnd = seededRand(1425);
      for (let v = 0; v < 14; v++) {
        x.save();
        x.shadowColor = '#ff1c32';
        x.shadowBlur = 18;
        x.strokeStyle = v % 3 === 0 ? 'rgba(255,140,120,0.92)' : 'rgba(255,32,52,0.88)';
        x.lineWidth = 2.5 + rnd() * 5;
        x.beginPath();
        let px = rnd() * sz, py = 0;
        x.moveTo(px, py);
        for (let s = 0; s < 10; s++) {
          px += (rnd() - 0.5) * (sz * 0.14);
          py += sz / 10;
          x.lineTo(px, py);
        }
        x.stroke();
        x.restore();
      }
      drawMicroGrain(x, sz, sz, 1430, 0.24, -6);
      t.monolith = up(c, true, 'monolith');
    }

    // 15. ULTRA Heavy Security Blast Door
    {
      const c = makeCanvas(512, 1024), x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, 512, 1024);
      g.addColorStop(0, '#3a424d');
      g.addColorStop(0.5, '#2b313a');
      g.addColorStop(1, '#1c2026');
      x.fillStyle = g;
      x.fillRect(0, 0, 512, 1024);
      x.strokeStyle = '#0f1217'; x.lineWidth = 20; x.strokeRect(14, 14, 484, 996);
      // Hazard chevron band
      x.save();
      x.beginPath(); x.rect(28, 720, 456, 92); x.clip();
      x.fillStyle = '#d49420'; x.fillRect(28, 720, 456, 92);
      x.fillStyle = '#15171b';
      for (let s = -80; s < 560; s += 56) {
        x.beginPath(); x.moveTo(s, 720); x.lineTo(s + 28, 720); x.lineTo(s - 18, 812); x.lineTo(s - 46, 812); x.fill();
      }
      x.restore();
      // Reinforced glass viewport
      x.fillStyle = '#0d1924'; x.fillRect(136, 232, 240, 152);
      x.strokeStyle = '#55606e'; x.lineWidth = 10; x.strokeRect(136, 232, 240, 152);
      drawRivets(x, [[46,46],[466,46],[46,512],[466,512],[46,978],[466,978]], 9, '#8b96a4', '#0b0e13');
      drawCracks(x, 512, 1024, 1510, 4, 0.28);
      drawMicroGrain(x, 512, 1024, 1515, 0.22, 2);
      t.blastDoor = up(c, false, 'blastDoor');
    }

    // 16. ULTRA Hiding Locker Door
    {
      const c = makeCanvas(512, 1024), x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, 512, 0);
      g.addColorStop(0, '#1e2732'); g.addColorStop(0.5, '#2b3847'); g.addColorStop(1, '#1a222c');
      x.fillStyle = g; x.fillRect(0, 0, 512, 1024);
      x.strokeStyle = '#0b1016'; x.lineWidth = 16; x.strokeRect(16, 16, 480, 992);
      // Louver vents with depth shadow
      for (let i = 0; i < 6; i++) {
        x.fillStyle = '#06090e'; x.fillRect(96, 140 + i * 44, 320, 22);
        x.fillStyle = 'rgba(130,155,185,0.22)'; x.fillRect(96, 162 + i * 44, 320, 4);
      }
      for (let i = 0; i < 4; i++) {
        x.fillStyle = '#06090e'; x.fillRect(96, 720 + i * 44, 320, 22);
        x.fillStyle = 'rgba(130,155,185,0.22)'; x.fillRect(96, 742 + i * 44, 320, 4);
      }
      // Brushed chrome handle
      x.fillStyle = '#a8b8c9'; x.fillRect(392, 468, 28, 104);
      drawMicroGrain(x, 512, 1024, 1612, 0.18, 0);
      t.locker = up(c, false, 'locker');
    }

    // 17. ULTRA Electrical Breaker Panel
    {
      const c = makeCanvas(512, 512), x = c.getContext('2d');
      x.fillStyle = '#2d3540'; x.fillRect(0, 0, 512, 512);
      x.strokeStyle = '#0f141a'; x.lineWidth = 18; x.strokeRect(14, 14, 484, 484);
      x.fillStyle = '#eb9e24';
      x.beginPath(); x.moveTo(256, 82); x.lineTo(354, 242); x.lineTo(158, 242); x.closePath(); x.fill();
      x.fillStyle = '#121212'; x.font = 'bold 104px sans-serif'; x.textAlign = 'center'; x.fillText('!', 256, 224);
      x.fillStyle = '#dce4ec'; x.font = 'bold 38px monospace'; x.fillText('HIGH VOLTAGE', 256, 336);
      x.fillStyle = '#ff3b30'; x.beginPath(); x.arc(192, 412, 18, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#32e872'; x.beginPath(); x.arc(320, 412, 18, 0, Math.PI * 2); x.fill();
      drawRivets(x, [[42,42],[470,42],[42,470],[470,470]], 8, '#95a2b0', '#0a0e13');
      drawMicroGrain(x, 512, 512, 1711, 0.18, 4);
      t.elecPanel = up(c, false, 'elecPanel');
    }

    // 18. Aged Paper Memo / Note
    {
      const c = makeCanvas(512, 512), x = c.getContext('2d');
      x.fillStyle = '#d6cab0'; x.fillRect(0, 0, 512, 512);
      drawMicroGrain(x, 512, 512, 1810, 0.22, 14);
      x.fillStyle = '#2d261f';
      for (let i = 0; i < 9; i++) x.fillRect(52, 78 + i * 44, 300 + ((i * 57) % 108), 8);
      x.fillStyle = '#922020'; x.fillRect(320, 36, 140, 42);
      t.notePaper = uploadTexture(gl, c, false, aniso, maxAniso);
    }

    // 19. Golden Dawn Daylight Exit Portal (Ref 08A)
    {
      const c = makeCanvas(512, 512), x = c.getContext('2d');
      const g = x.createRadialGradient(256, 272, 24, 256, 256, 300);
      g.addColorStop(0, '#fffbe6');
      g.addColorStop(0.38, '#f5c06b');
      g.addColorStop(0.78, '#965824');
      g.addColorStop(1, '#22140c');
      x.fillStyle = g; x.fillRect(0, 0, 512, 512);
      t.dawnExit = uploadTexture(gl, c, false, aniso, maxAniso);
    }

    // 20. White fallback
    {
      const c = makeCanvas(4, 4), x = c.getContext('2d');
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, 4, 4);
      t.white = uploadTexture(gl, c, true, aniso, maxAniso);
    }

    // 21. IRANIAN ICONIC OCTAGONAL CHARITY BOX — صندوق صدقه کمیته امداد (512x1024 POT)
    {
      const c = makeCanvas(512, 1024), x = c.getContext('2d');
      // Deep glossy navy-blue enamel steel background
      const bg = x.createLinearGradient(0, 0, 512, 1024);
      bg.addColorStop(0, '#0f4c92');
      bg.addColorStop(0.45, '#0b3870');
      bg.addColorStop(1, '#062045');
      x.fillStyle = bg;
      x.fillRect(0, 0, 512, 1024);

      // Subtle glossy highlight band across upper front panel
      const sheen = x.createLinearGradient(0, 0, 512, 520);
      sheen.addColorStop(0, 'rgba(160,215,255,0.20)');
      sheen.addColorStop(0.5, 'rgba(160,215,255,0.04)');
      sheen.addColorStop(1, 'rgba(0,0,0,0.22)');
      x.fillStyle = sheen;
      x.fillRect(0, 0, 512, 1024);

      // Iconic bright-yellow sculpted cradling hands framing left & right edges
      const drawHand = (mirror) => {
        x.save();
        if (mirror) {
          x.translate(512, 0);
          x.scale(-1, 1);
        }
        // Subtle bevel shadow under raised yellow metal hand
        x.fillStyle = 'rgba(0,0,0,0.42)';
        x.beginPath();
        x.moveTo(0, 128);
        x.lineTo(132, 34);
        x.lineTo(154, 48);
        x.lineTo(154, 300);
        x.quadraticCurveTo(154, 342, 124, 342);
        x.quadraticCurveTo(96, 342, 96, 300);
        x.lineTo(96, 178);
        x.lineTo(64, 240);
        x.lineTo(64, 598);
        x.lineTo(166, 742);
        x.lineTo(166, 1024);
        x.lineTo(0, 1024);
        x.closePath();
        x.fill();

        const hg = x.createLinearGradient(0, 40, 170, 960);
        hg.addColorStop(0, '#ffd93d');
        hg.addColorStop(0.45, '#f4be1a');
        hg.addColorStop(1, '#d89b0e');
        x.fillStyle = hg;
        x.beginPath();
        x.moveTo(0, 120);
        x.lineTo(124, 26);
        x.lineTo(146, 42);
        x.lineTo(146, 290);
        x.quadraticCurveTo(146, 330, 118, 330);
        x.quadraticCurveTo(90, 330, 90, 290);
        x.lineTo(90, 168);
        x.lineTo(54, 232);
        x.lineTo(54, 590);
        x.lineTo(158, 734);
        x.lineTo(158, 1024);
        x.lineTo(0, 1024);
        x.closePath();
        x.fill();

        x.strokeStyle = 'rgba(255,245,180,0.65)';
        x.lineWidth = 4;
        x.stroke();
        x.restore();
      };
      drawHand(false);
      drawHand(true);

      // Authentic Arabic/Persian top motto (clean spelling)
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillStyle = 'rgba(0,0,0,0.45)';
      x.font = 'bold 46px sans-serif';
      x.fillText('الصَّدَقَةُ', 258, 162);
      x.fillStyle = '#ffffff';
      x.fillText('الصَّدَقَةُ', 256, 158);

      x.font = 'bold 31px sans-serif';
      x.fillStyle = 'rgba(0,0,0,0.45)';
      x.fillText('تَدْفَعُ مِيتَةَ السُّوءِ', 258, 224);
      x.fillStyle = '#f8f5e8';
      x.fillText('تَدْفَعُ مِيتَةَ السُّوءِ', 256, 220);

      x.font = 'bold 24px sans-serif';
      x.fillStyle = '#a8d6ff';
      x.fillText('صدقه دفع بلا است', 256, 274);

      // Decorative subtle banknote slot graphic (top-right tilted, classic sticker feel)
      x.save();
      x.translate(322, 86);
      x.rotate(0.28);
      x.fillStyle = '#d7e3ee';
      x.fillRect(-38, -14, 76, 28);
      x.fillStyle = '#1b3b5a';
      x.fillRect(-32, -8, 64, 16);
      x.restore();

      // Circular golden charity emblem in the middle
      const ecx = 256, ecy = 486;
      x.fillStyle = '#071d3d';
      x.beginPath(); x.arc(ecx, ecy, 108, 0, Math.PI * 2); x.fill();
      x.strokeStyle = '#ffd54a';
      x.lineWidth = 8;
      x.stroke();
      x.strokeStyle = '#d49a16';
      x.lineWidth = 3;
      x.beginPath(); x.arc(ecx, ecy, 94, 0, Math.PI * 2); x.stroke();

      // Emblem inner golden cradling hands + tiny silhouette
      x.fillStyle = '#ffd54a';
      x.beginPath();
      x.arc(ecx, ecy + 2, 46, 0.15 * Math.PI, 0.85 * Math.PI);
      x.lineWidth = 10;
      x.strokeStyle = '#ffd54a';
      x.stroke();
      // Left & right stylized palms inside emblem
      x.beginPath();
      x.moveTo(ecx - 54, ecy + 14); x.quadraticCurveTo(ecx - 62, ecy - 26, ecx - 28, ecy - 44);
      x.lineTo(ecx - 22, ecy - 30); x.quadraticCurveTo(ecx - 44, ecy - 14, ecx - 38, ecy + 16);
      x.closePath(); x.fill();
      x.beginPath();
      x.moveTo(ecx + 54, ecy + 14); x.quadraticCurveTo(ecx + 62, ecy - 26, ecx + 28, ecy - 44);
      x.lineTo(ecx + 22, ecy - 30); x.quadraticCurveTo(ecx + 44, ecy - 14, ecx + 38, ecy + 16);
      x.closePath(); x.fill();
      // Small emblem crest dot
      x.beginPath(); x.arc(ecx, ecy - 54, 10, 0, Math.PI * 2); x.fill();

      // Center small elder & child inside emblem
      x.beginPath(); x.arc(ecx - 8, ecy - 8, 9, 0, Math.PI * 2); x.fill();
      x.fillRect(ecx - 16, ecy + 3, 16, 30);
      x.beginPath(); x.arc(ecx + 14, ecy + 4, 7, 0, Math.PI * 2); x.fill();
      x.fillRect(ecx + 8, ecy + 13, 12, 20);

      // Arched light-blue banner ribbon underneath emblem
      x.save();
      x.strokeStyle = '#8cc9f5';
      x.lineWidth = 44;
      x.lineCap = 'round';
      x.beginPath();
      x.arc(ecx, ecy - 4, 122, 0.14 * Math.PI, 0.86 * Math.PI);
      x.stroke();
      x.strokeStyle = '#072a58';
      x.lineWidth = 3;
      x.beginPath();
      x.arc(ecx, ecy - 4, 142, 0.14 * Math.PI, 0.86 * Math.PI);
      x.stroke();
      x.font = 'bold 21px sans-serif';
      x.fillStyle = '#062045';
      x.fillText('صندوق صدقات و خیرات', ecx, ecy + 120);
      x.restore();

      // Iconic yellow elder-with-cane & child silhouette near lower base
      const scx = 256, scy = 856;
      x.fillStyle = '#f8ca26';
      // Elder head & coat
      x.beginPath(); x.arc(scx + 12, scy - 68, 17, 0, Math.PI * 2); x.fill();
      x.beginPath();
      x.moveTo(scx - 10, scy - 44);
      x.quadraticCurveTo(scx + 28, scy - 46, scx + 36, scy - 12);
      x.lineTo(scx + 42, scy + 52);
      x.lineTo(scx - 12, scy + 52);
      x.closePath(); x.fill();
      // Legs
      x.fillRect(scx - 4, scy + 52, 13, 62);
      x.fillRect(scx + 18, scy + 52, 13, 62);
      // Walking cane
      x.strokeStyle = '#f8ca26';
      x.lineWidth = 7;
      x.beginPath();
      x.moveTo(scx + 42, scy - 8);
      x.lineTo(scx + 48, scy + 114);
      x.stroke();
      // Child silhouette beside elder
      x.beginPath(); x.arc(scx - 28, scy - 24, 13, 0, Math.PI * 2); x.fill();
      x.beginPath();
      x.moveTo(scx - 46, scy - 4);
      x.lineTo(scx - 12, scy - 4);
      x.lineTo(scx - 8, scy + 58);
      x.lineTo(scx - 50, scy + 58);
      x.closePath(); x.fill();
      x.fillRect(scx - 40, scy + 58, 11, 56);
      x.fillRect(scx - 22, scy + 58, 11, 56);

      // Subtle enamel scratches, weathering & rain grime
      drawMicroGrain(x, 512, 1024, 2101, 0.12, 2);
      const rnd = seededRand(2102);
      for (let i = 0; i < 14; i++) {
        const sx = rnd() * 512;
        const g = x.createLinearGradient(sx, 0, sx, 420 + rnd() * 480);
        g.addColorStop(0, 'rgba(0,0,0,0.18)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = g; x.fillRect(sx, 0, 2 + rnd() * 6, 560);
      }
      t.sadagheh = up(c, false, 'sadagheh');
    }

    // 21b. Sadagheh Box Top Cap with Recessed Coin Slot & Round Chrome Cylinder Lock (256x256 POT)
    {
      const c = makeCanvas(256, 256), x = c.getContext('2d');
      const bg = x.createLinearGradient(0, 0, 256, 256);
      bg.addColorStop(0, '#125096');
      bg.addColorStop(1, '#07244d');
      x.fillStyle = bg;
      x.fillRect(0, 0, 256, 256);
      // Side yellow trim caps
      x.fillStyle = '#f2bd18';
      x.fillRect(0, 0, 24, 256);
      x.fillRect(232, 0, 24, 256);
      // Recessed metallic coin slot bezel
      x.fillStyle = '#38516e';
      x.fillRect(58, 72, 140, 36);
      x.fillStyle = '#05080d';
      x.fillRect(68, 80, 120, 20);
      // Round chrome cylinder lock
      x.fillStyle = '#d0dbe6';
      x.beginPath(); x.arc(128, 168, 22, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#6f7e8e';
      x.beginPath(); x.arc(128, 168, 16, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#121820';
      x.fillRect(125, 158, 6, 20);
      drawMicroGrain(x, 256, 256, 2109, 0.14, 2);
      t.sadaghehTop = up(c, false, 'sadaghehTop');
    }

    // 22. IRANIAN PERSIAN METRO CERAMIC TILE WALL (sz x sz POT)
    {
      const c = makeCanvas(sz, sz), x = c.getContext('2d');
      x.fillStyle = '#1a232e';
      x.fillRect(0, 0, sz, sz);
      // Main subway glossy cream-slate bricks
      const rows = 8, cols = 4;
      const rw = sz / cols, rh = sz / rows;
      const rnd = seededRand(2201);
      for (let r = 0; r < rows; r++) {
        const isFrieze = (r === 1 || r === 6);
        for (let col = 0; col < cols; col++) {
          const tx = col * rw, ty = r * rh;
          if (isFrieze) {
            // Iconic Persian turquoise & lapis-blue geometric border frieze
            x.fillStyle = '#0f3c66';
            x.fillRect(tx + 2, ty + 2, rw - 4, rh - 4);
            const cx = tx + rw * 0.5, cy = ty + rh * 0.5;
            const d = Math.min(rw, rh) * 0.34;
            x.fillStyle = '#1995ad';
            x.beginPath();
            x.moveTo(cx, cy - d); x.lineTo(cx + d, cy);
            x.lineTo(cx, cy + d); x.lineTo(cx - d, cy);
            x.closePath(); x.fill();
            x.strokeStyle = '#e6c26b'; x.lineWidth = 4; x.stroke();
            x.fillStyle = '#e6e2d3';
            x.beginPath(); x.arc(cx, cy, d * 0.28, 0, Math.PI * 2); x.fill();
          } else {
            const v = 54 + Math.floor(rnd() * 18);
            const g = x.createLinearGradient(tx, ty, tx, ty + rh);
            g.addColorStop(0, `rgb(${v + 12},${v + 16},${v + 20})`);
            g.addColorStop(1, `rgb(${v - 10},${v - 6},${v})`);
            x.fillStyle = g;
            x.fillRect(tx + 3, ty + 3, rw - 6, rh - 6);
            // Glossy ceramic top bevel
            x.fillStyle = 'rgba(200,225,245,0.12)';
            x.fillRect(tx + 4, ty + 4, rw - 8, 5);
          }
        }
      }
      // Realistic vertical water & subway grime streaks
      for (let i = 0; i < 24; i++) {
        const sx = rnd() * sz;
        const g = x.createLinearGradient(sx, 0, sx, sz * (0.4 + rnd() * 0.6));
        g.addColorStop(0, 'rgba(10,12,16,0.52)');
        g.addColorStop(1, 'rgba(10,12,16,0)');
        x.fillStyle = g; x.fillRect(sx, 0, 4 + rnd() * 14, sz);
      }
      drawCracks(x, sz, sz, 2209, 6, 0.42);
      drawMicroGrain(x, sz, sz, 2212, 0.16, 0);
      t.tilePersian = up(c, true, 'tilePersian');
    }

    // 23. TEHRAN METRO ROUTE MAP LIGHTBOX (1024x512 POT)
    {
      const c = makeCanvas(1024, 512), x = c.getContext('2d');
      x.fillStyle = '#0e1621';
      x.fillRect(0, 0, 1024, 512);
      x.strokeStyle = '#d49d3a'; x.lineWidth = 12; x.strokeRect(12, 12, 1000, 488);
      x.fillStyle = '#dce8f5'; x.font = 'bold 40px sans-serif'; x.textAlign = 'right';
      x.fillText('نقشه خطوط متروی تهران', 964, 66);
      x.fillStyle = '#ff4a3d'; x.font = 'bold 26px sans-serif';
      x.fillText('خط صفر: نامعلوم / مسدود', 964, 108);
      // Colored intersecting metro lines
      const drawLine = (pts, color, dash = false) => {
        x.save(); x.strokeStyle = color; x.lineWidth = 12; x.lineJoin = 'round';
        if (dash) x.setLineDash([18, 12]);
        x.beginPath(); pts.forEach(([px, py], i) => i === 0 ? x.moveTo(px, py) : x.lineTo(px, py));
        x.stroke(); x.restore();
        pts.forEach(([px, py]) => {
          x.fillStyle = '#ffffff'; x.beginPath(); x.arc(px, py, 9, 0, Math.PI * 2); x.fill();
          x.strokeStyle = color; x.lineWidth = 4; x.stroke();
        });
      };
      drawLine([[110,160],[280,220],[480,220],[690,180],[900,180]], '#e53935');
      drawLine([[180,380],[360,310],[520,250],[720,310],[890,380]], '#1e88e5');
      drawLine([[480,100],[480,220],[520,340],[520,440]], '#43a047');
      drawLine([[140,290],[360,310],[580,410],[860,260]], '#fdd835');
      drawLine([[280,440],[380,390],[600,360],[780,430]], '#ff3030', true);
      // Glowing red mystery station marker
      x.strokeStyle = '#ff2a2a'; x.lineWidth = 6;
      x.beginPath(); x.arc(600, 360, 26, 0, Math.PI * 2); x.stroke();
      x.fillStyle = '#ff8a80'; x.textAlign = 'center'; x.font = 'bold 24px sans-serif';
      x.fillText('آخرین ایستگاه؟', 600, 412);
      t.metroMapIR = up(c, false, 'metroMapIR');
    }

    // 24. IRANIAN MUNICIPAL BLUE DIRECTION SIGN (1024x256 POT)
    {
      const c = makeCanvas(1024, 256), x = c.getContext('2d');
      const bg = x.createLinearGradient(0, 0, 0, 256);
      bg.addColorStop(0, '#0c4fa3'); bg.addColorStop(1, '#08346e');
      x.fillStyle = bg; x.fillRect(0, 0, 1024, 256);
      x.strokeStyle = '#ffffff'; x.lineWidth = 10; x.strokeRect(18, 18, 988, 220);
      x.fillStyle = '#ffffff'; x.textAlign = 'right'; x.textBaseline = 'middle';
      x.font = 'bold 68px sans-serif'; x.fillText('خروجی / خیابان انقلاب', 944, 96);
      x.fillStyle = '#ffd562'; x.font = 'bold 42px sans-serif'; x.fillText('← سکوی صفر  |  تونل شماره ۱۳', 944, 178);
      // White left directional arrow
      x.fillStyle = '#ffffff';
      x.beginPath(); x.moveTo(74, 128); x.lineTo(154, 72); x.lineTo(154, 104); x.lineTo(222, 104);
      x.lineTo(222, 152); x.lineTo(154, 152); x.lineTo(154, 184); x.closePath(); x.fill();
      drawMicroGrain(x, 1024, 256, 2401, 0.14, 0);
      t.tehranSign = up(c, false, 'tehranSign');
    }

    // 25. IRANIAN METRO TICKET / CARD CHARGE KIOSK (512x1024 POT)
    {
      const c = makeCanvas(512, 1024), x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, 512, 0);
      g.addColorStop(0, '#1e3a5f'); g.addColorStop(0.5, '#2d5482'); g.addColorStop(1, '#182f4c');
      x.fillStyle = g; x.fillRect(0, 0, 512, 1024);
      x.strokeStyle = '#0d1929'; x.lineWidth = 18; x.strokeRect(12, 12, 488, 1000);
      // Header band
      x.fillStyle = '#e89b28'; x.fillRect(28, 32, 456, 92);
      x.fillStyle = '#121822'; x.textAlign = 'center'; x.font = 'bold 46px sans-serif';
      x.fillText('شارژ کارت بلیت مترو', 256, 92);
      // Backlit cyan screen
      x.fillStyle = '#062133'; x.fillRect(58, 168, 396, 260);
      x.strokeStyle = '#4ad8ff'; x.lineWidth = 6; x.strokeRect(58, 168, 396, 260);
      x.fillStyle = '#8ef0ff'; x.font = 'bold 34px sans-serif'; x.fillText('کارت خود را نزدیک کنید', 256, 262);
      x.fillStyle = '#ff6b57'; x.font = 'bold 28px sans-serif'; x.fillText('خطا: ایستگاه ناشناخته', 256, 336);
      // Contactless pad
      x.fillStyle = '#102438'; x.fillRect(148, 492, 216, 150);
      x.strokeStyle = '#38e89e'; x.lineWidth = 5; x.strokeRect(148, 492, 216, 150);
      x.fillStyle = '#38e89e'; x.font = 'bold 46px sans-serif'; x.fillText('(( NFC ))', 256, 582);
      // Coin/bill slot + tray
      x.fillStyle = '#0c141d'; x.fillRect(110, 718, 292, 160);
      x.fillStyle = '#9aa8b8'; x.fillRect(130, 742, 252, 14);
      drawMicroGrain(x, 512, 1024, 2501, 0.14, 0);
      t.vendingIR = up(c, false, 'vendingIR');
    }

    // 26. IRANIAN STATION NOTICE BOARD (512x1024 POT)
    {
      const c = makeCanvas(512, 1024), x = c.getContext('2d');
      x.fillStyle = '#1e242c'; x.fillRect(0, 0, 512, 1024);
      x.strokeStyle = '#6c7988'; x.lineWidth = 18; x.strokeRect(12, 12, 488, 1000);
      // Taped safety poster 1
      x.fillStyle = '#f2ede1'; x.fillRect(42, 60, 428, 300);
      x.fillStyle = '#b71c1c'; x.fillRect(42, 60, 428, 72);
      x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.font = 'bold 40px sans-serif';
      x.fillText('اطلاعیه فوری مترو', 256, 110);
      x.fillStyle = '#1e1e1e'; x.font = 'bold 30px sans-serif';
      x.fillText('لطفاً پشت خط زرد بایستید', 256, 200);
      x.fillText('آخرین حرکت: ۲۳:۴۵', 256, 260);
      x.fillStyle = '#c62828'; x.font = 'bold 26px sans-serif';
      x.fillText('از ورود به تونل ۱۳ خودداری کنید', 256, 318);
      // Yellow notice sheet 2
      x.save(); x.translate(256, 560); x.rotate(-0.04);
      x.fillStyle = '#e5cf7e'; x.fillRect(-180, -110, 360, 220);
      x.fillStyle = '#241f14'; x.font = 'bold 32px sans-serif'; x.fillText('نگهبانی شبانه', 0, -42);
      x.font = 'bold 24px sans-serif'; x.fillText('اگر چراغ‌ها چشمک زدند', 0, 12);
      x.fillText('فوراً به کمد فلزی پناه ببرید', 0, 56);
      x.restore();
      // Taped small blue flyer 3
      x.fillStyle = '#c6dcf2'; x.fillRect(72, 740, 368, 190);
      x.fillStyle = '#0d47a1'; x.font = 'bold 30px sans-serif'; x.fillText('حفظ نظافت ایستگاه', 256, 818);
      x.fillStyle = '#1a237e'; x.font = 'bold 24px sans-serif'; x.fillText('نشانه فرهنگ شهروندی است', 256, 874);
      drawMicroGrain(x, 512, 1024, 2601, 0.16, 4);
      t.posterIR = up(c, false, 'posterIR');
    }

    // 27. IRANIAN PLATFORM / STREET CURBSTONE (512x256 POT)
    {
      const c = makeCanvas(512, 256), x = c.getContext('2d');
      for (let i = 0; i < 4; i++) {
        x.fillStyle = i % 2 === 0 ? '#e0a92b' : '#1b1f26';
        x.fillRect(i * 128, 0, 128, 256);
        x.strokeStyle = 'rgba(0,0,0,0.4)'; x.lineWidth = 4; x.strokeRect(i * 128, 0, 128, 256);
      }
      drawMicroGrain(x, 512, 256, 2701, 0.28, 6);
      t.kerbIR = up(c, true, 'kerbIR');
    }

    // 28. CHAPTER 3 ENEMY ORGANIC CHARRED FLESH & SINEW (512x512 POT)
    {
      const eSz = (quality === 'LOW') ? 256 : 512;
      const c = makeCanvas(eSz, eSz), x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, eSz, eSz);
      g.addColorStop(0, '#271e22');
      g.addColorStop(0.5, '#191418');
      g.addColorStop(1, '#100d11');
      x.fillStyle = g;
      x.fillRect(0, 0, eSz, eSz);
      // Muscle striations & wet bruised sinew bands
      const rnd = seededRand(2801);
      for (let i = 0; i < 42; i++) {
        const sx = rnd() * eSz;
        const w = 3 + rnd() * 14;
        const sg = x.createLinearGradient(sx, 0, sx + w, 0);
        sg.addColorStop(0, 'rgba(6,4,6,0)');
        sg.addColorStop(0.5, rnd() > 0.35 ? 'rgba(68,42,46,0.42)' : 'rgba(95,72,70,0.24)');
        sg.addColorStop(1, 'rgba(6,4,6,0)');
        x.fillStyle = sg;
        x.fillRect(sx, 0, w, eSz);
      }
      // Subtle crimson/pale capillary veins
      for (let v = 0; v < 18; v++) {
        let px = rnd() * eSz, py = rnd() * eSz;
        x.strokeStyle = v % 3 === 0 ? 'rgba(130,28,34,0.38)' : 'rgba(105,82,88,0.25)';
        x.lineWidth = 1.2 + rnd() * 2;
        x.beginPath(); x.moveTo(px, py);
        for (let s = 0; s < 6; s++) {
          px += (rnd() - 0.5) * eSz * 0.16;
          py += (rnd() - 0.5) * eSz * 0.16;
          x.lineTo(px, py);
        }
        x.stroke();
      }
      drawCracks(x, eSz, eSz, 2810, 10, 0.52);
      drawMicroGrain(x, eSz, eSz, 2815, 0.28, 6);
      t.enemyFlesh = up(c, true, 'enemyFlesh');
    }

    // 29. CORRODED INDUSTRIAL IRON PIPE (512x512 POT)
    {
      const c = makeCanvas(512, 512), x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, 512, 0);
      g.addColorStop(0, '#1f2329');
      g.addColorStop(0.32, '#434952');
      g.addColorStop(0.6, '#2d3239');
      g.addColorStop(1, '#181b20');
      x.fillStyle = g;
      x.fillRect(0, 0, 512, 512);
      // Bolted flange collars
      [128, 384].forEach((fy) => {
        x.fillStyle = '#525862'; x.fillRect(0, fy - 14, 512, 28);
        x.fillStyle = '#12151a'; x.fillRect(0, fy - 16, 512, 4); x.fillRect(0, fy + 12, 512, 4);
        drawRivets(x, [[36,fy],[128,fy],[220,fy],[312,fy],[404,fy],[476,fy]], 5, '#96a0ac', '#0a0d11');
      });
      // Rust corrosion patches
      const rnd = seededRand(2901);
      for (let i = 0; i < 32; i++) {
        const rx = rnd() * 512, ry = rnd() * 512, rr = 14 + rnd() * 44;
        const rg = x.createRadialGradient(rx, ry, 2, rx, ry, rr);
        rg.addColorStop(0, 'rgba(98,46,20,0.52)');
        rg.addColorStop(1, 'rgba(65,30,14,0)');
        x.fillStyle = rg;
        x.fillRect(rx - rr, ry - rr, rr * 2, rr * 2);
      }
      drawMicroGrain(x, 512, 512, 2909, 0.24, 6);
      t.rustPipe = up(c, true, 'rustPipe');
    }

    // 30. INDUSTRIAL CEILING GRATE & CABLE TRAY (512x512 POT)
    {
      const c = makeCanvas(512, 512), x = c.getContext('2d');
      x.fillStyle = '#0d1117';
      x.fillRect(0, 0, 512, 512);
      // Heavy structural steel ribs
      x.fillStyle = '#252c36';
      for (let i = 0; i < 512; i += 128) {
        x.fillRect(i, 0, 20, 512);
        x.fillRect(0, i, 512, 20);
      }
      // Fine ventilation mesh slats
      x.fillStyle = '#181e26';
      for (let y = 26; y < 512; y += 32) {
        x.fillRect(0, y, 512, 8);
      }
      // Subtle rusted bolt points
      drawRivets(x, [[10,10],[138,10],[266,10],[394,10],[10,266],[266,266]], 4, '#5a6675', '#06080b');
      drawMicroGrain(x, 512, 512, 3001, 0.18, 0);
      t.ceilingGrate = up(c, true, 'ceilingGrate');
    }

    // 31. FLOOR DEBRIS & GRIME DECAL PATCH (512x512 POT, transparent alpha)
    {
      const c = makeCanvas(512, 512), x = c.getContext('2d');
      x.clearRect(0, 0, 512, 512);
      const rg = x.createRadialGradient(256, 256, 18, 256, 256, 228);
      rg.addColorStop(0, 'rgba(12,10,9,0.58)');
      rg.addColorStop(0.55, 'rgba(22,18,15,0.28)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = rg;
      x.fillRect(0, 0, 512, 512);
      const rnd = seededRand(3101);
      for (let i = 0; i < 55; i++) {
        const a = rnd() * Math.PI * 2;
        const r = Math.pow(rnd(), 0.7) * 185;
        const px = 256 + Math.cos(a) * r;
        const py = 256 + Math.sin(a) * r;
        const s = 3 + rnd() * 14;
        x.fillStyle = `rgba(${38 + Math.floor(rnd() * 34)},${34 + Math.floor(rnd() * 28)},${30 + Math.floor(rnd() * 22)},0.72)`;
        x.fillRect(px, py, s, s * (0.6 + rnd() * 0.8));
      }
      t.debrisDecal = up(c, false);
    }

    // 32. SOFT VOLUMETRIC LIGHT CONE GRADIENT (256x256 POT)
    {
      const c = makeCanvas(256, 256), x = c.getContext('2d');
      x.clearRect(0, 0, 256, 256);
      const g = x.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, 'rgba(255,255,255,0.24)');
      g.addColorStop(0.45, 'rgba(255,255,255,0.08)');
      g.addColorStop(1, 'rgba(255,255,255,0.0)');
      x.fillStyle = g;
      x.beginPath();
      x.moveTo(86, 0); x.lineTo(170, 0);
      x.lineTo(256, 256); x.lineTo(0, 256);
      x.closePath();
      x.fill();
      t.lightCone = up(c, false);
    }

    // 33. SOFT CONTACT BLOB SHADOW DECAL (128x128 POT, radial alpha)
    {
      const c = makeCanvas(128, 128), x = c.getContext('2d');
      x.clearRect(0, 0, 128, 128);
      const rg = x.createRadialGradient(64, 64, 6, 64, 64, 62);
      rg.addColorStop(0, 'rgba(0,0,0,0.78)');
      rg.addColorStop(0.55, 'rgba(0,0,0,0.38)');
      rg.addColorStop(1, 'rgba(0,0,0,0.0)');
      x.fillStyle = rg;
      x.fillRect(0, 0, 128, 128);
      t.shadowBlob = uploadTexture(gl, c, false, aniso, 1);
    }

    // 34. WET CRACKED STREET ASPHALT (512x512 POT)
    {
      const c = makeCanvas(512, 512), x = c.getContext('2d');
      x.fillStyle = '#171b20';
      x.fillRect(0, 0, 512, 512);
      const rnd = seededRand(3401);
      // Asphalt aggregate pebbles
      for (let i = 0; i < 3600; i++) {
        const px = rnd() * 512, py = rnd() * 512;
        const v = 18 + Math.floor(rnd() * 30);
        const s = 1 + rnd() * 2.2;
        x.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
        x.fillRect(px, py, s, s);
      }
      // Wet puddle sheen patches
      for (let i = 0; i < 7; i++) {
        const px = rnd() * 512, py = rnd() * 512, r = 45 + rnd() * 85;
        const g = x.createRadialGradient(px, py, 4, px, py, r);
        g.addColorStop(0, 'rgba(6,10,16,0.68)');
        g.addColorStop(0.65, 'rgba(18,24,32,0.28)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = g;
        x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); x.fill();
      }
      // Faded yellow center dash
      x.fillStyle = 'rgba(202,158,54,0.48)';
      x.fillRect(246, 20, 20, 180);
      x.fillRect(246, 290, 20, 180);
      drawCracks(x, 512, 512, 3402, 14, 0.58);
      t.asphalt = up(c, true, 'asphalt');
    }

    // 35. SIDEWALK PAVING SLABS (512x512 POT)
    {
      const c = makeCanvas(512, 512), x = c.getContext('2d');
      x.fillStyle = '#3d4146';
      x.fillRect(0, 0, 512, 512);
      const rnd = seededRand(3501);
      for (let gy = 0; gy < 4; gy++) {
        for (let gx = 0; gx < 4; gx++) {
          const v = 54 + Math.floor(rnd() * 24);
          x.fillStyle = `rgb(${v},${v + 1},${v + 3})`;
          x.fillRect(gx * 128 + 3, gy * 128 + 3, 122, 122);
          // Edge wear highlight
          x.strokeStyle = 'rgba(120,130,140,0.18)';
          x.lineWidth = 2;
          x.strokeRect(gx * 128 + 4, gy * 128 + 4, 120, 120);
        }
      }
      // Grime & moss in joints
      x.fillStyle = 'rgba(28,36,24,0.48)';
      for (let i = 0; i <= 512; i += 128) {
        x.fillRect(i - 2, 0, 4, 512);
        x.fillRect(0, i - 2, 512, 4);
      }
      drawMicroGrain(x, 512, 512, 3502, 0.24, 0);
      drawCracks(x, 512, 512, 3503, 9, 0.52);
      t.sidewalk = up(c, true, 'sidewalk');
    }

    // 36. CONVENIENCE STORE LINOLEUM CHECKERBOARD (256x256 POT)
    {
      const c = makeCanvas(256, 256), x = c.getContext('2d');
      const sz = 64;
      for (let y = 0; y < 4; y++) {
        for (let i = 0; i < 4; i++) {
          x.fillStyle = (i + y) % 2 === 0 ? '#747a74' : '#252a2b';
          x.fillRect(i * sz, y * sz, sz, sz);
        }
      }
      drawMicroGrain(x, 256, 256, 3601, 0.24, 1);
      drawCracks(x, 256, 256, 3602, 6, 0.44);
      t.shopTile = up(c, true, 'shopTile');
    }

    // 37. WEATHERED IRANIAN YELLOW-OCHRE BRICK APARTMENT WALL (512x512 POT)
    {
      const c = makeCanvas(512, 512), x = c.getContext('2d');
      x.fillStyle = '#332e28';
      x.fillRect(0, 0, 512, 512);
      const rnd = seededRand(3701);
      const bh = 32, bw = 85;
      for (let row = 0; row < 16; row++) {
        const off = (row % 2) * 42;
        for (let col = -1; col < 8; col++) {
          const r = 112 + Math.floor(rnd() * 34);
          const g = 92 + Math.floor(rnd() * 24);
          const b = 62 + Math.floor(rnd() * 18);
          x.fillStyle = `rgb(${r},${g},${b})`;
          x.fillRect(col * bw + off + 2, row * bh + 2, bw - 4, bh - 4);
        }
      }
      // Rain streaks from roofline
      for (let i = 0; i < 24; i++) {
        const sx = rnd() * 512;
        const g = x.createLinearGradient(sx, 0, sx, 160 + rnd() * 280);
        g.addColorStop(0, 'rgba(18,16,12,0.52)');
        g.addColorStop(1, 'rgba(18,16,12,0)');
        x.fillStyle = g;
        x.fillRect(sx, 0, 6 + rnd() * 18, 420);
      }
      drawMicroGrain(x, 512, 512, 3702, 0.22, 0);
      drawCracks(x, 512, 512, 3703, 7, 0.45);
      t.brickApt = up(c, true, 'brickApt');
    }

    // 38. PERSIAN CONVENIENCE STORE SIGNBOARD (512x128 POT)
    {
      const c = makeCanvas(512, 128), x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, 0, 128);
      g.addColorStop(0, '#0c3048');
      g.addColorStop(1, '#061a29');
      x.fillStyle = g;
      x.fillRect(0, 0, 512, 128);
      x.strokeStyle = '#e89634';
      x.lineWidth = 6;
      x.strokeRect(8, 8, 496, 112);
      x.fillStyle = '#ffcf76';
      x.font = 'bold 42px sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText('سوپرمارکت شبانه سپهر', 256, 54);
      x.fillStyle = '#8ad4ff';
      x.font = 'bold 18px sans-serif';
      x.fillText('۲۴ ساعته · خیابان ایستگاه صفر', 256, 94);
      // Slight dirt weathering
      x.fillStyle = 'rgba(0,0,0,0.22)';
      x.fillRect(0, 0, 512, 16);
      t.shopSign = up(c, false, 'shopSign');
    }

    // 39. WEATHERED PERSIAN ROAD / WARNING SIGN (256x256 POT)
    {
      const c = makeCanvas(256, 256), x = c.getContext('2d');
      x.fillStyle = '#0d4a8a';
      x.fillRect(0, 0, 256, 256);
      x.strokeStyle = '#eef4fa';
      x.lineWidth = 10;
      x.strokeRect(12, 12, 232, 232);
      x.fillStyle = '#f2f7fb';
      x.font = 'bold 34px sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText('ایستگاه صفر', 128, 86);
      x.fillStyle = '#ffd15c';
      x.font = 'bold 26px sans-serif';
      x.fillText('بن‌بست · خطر', 128, 146);
      x.fillStyle = '#d0dce8';
      x.font = 'bold 22px sans-serif';
      x.fillText('ورود ممنوع ⬅', 128, 198);
      drawCracks(x, 256, 256, 3901, 4, 0.3);
      t.roadSign = up(c, false, 'roadSign');
    }

    // 40. OXIDIZED METALLIC CAR PAINT (256x256 POT)
    {
      const c = makeCanvas(256, 256), x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#4a5662');
      g.addColorStop(0.5, '#343d46');
      g.addColorStop(1, '#26292d');
      x.fillStyle = g;
      x.fillRect(0, 0, 256, 256);
      const rnd = seededRand(4001);
      // Rust edges & scratches
      for (let i = 0; i < 16; i++) {
        const px = rnd() * 256, py = rnd() * 256;
        const rg = x.createRadialGradient(px, py, 2, px, py, 14 + rnd() * 26);
        rg.addColorStop(0, 'rgba(98,42,18,0.65)');
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = rg;
        x.beginPath(); x.arc(px, py, 36, 0, Math.PI * 2); x.fill();
      }
      drawMicroGrain(x, 256, 256, 4002, 0.16, 0);
      t.carPaint = up(c, true, 'carPaint');
    }

    // 41. INDUSTRIAL LITHIUM BATTERY LABEL (256x128 POT)
    {
      const c = makeCanvas(256, 128), x = c.getContext('2d');
      x.fillStyle = '#12151a';
      x.fillRect(0, 0, 256, 128);
      // Iconic copper-gold top band
      x.fillStyle = '#c97e2a';
      x.fillRect(0, 0, 256, 38);
      x.fillStyle = '#e8ecf2';
      x.font = 'bold 26px monospace';
      x.textAlign = 'center';
      x.fillText('LI-ION +', 128, 76);
      x.fillStyle = '#6fd69b';
      x.font = 'bold 16px monospace';
      x.fillText('3.7V · 3400mAh', 128, 104);
      x.strokeStyle = '#d49438';
      x.lineWidth = 3;
      x.strokeRect(2, 38, 252, 88);
      t.batteryLabel = up(c, false, 'batteryLabel');
    }

    // 43. BRUSHED BRASS KEY METAL (256x256 POT)
    {
      const c = makeCanvas(256, 256), x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, 256, 256);
      g.addColorStop(0, '#e5c158');
      g.addColorStop(0.5, '#b88928');
      g.addColorStop(1, '#f0cf6c');
      x.fillStyle = g;
      x.fillRect(0, 0, 256, 256);
      const rnd = seededRand(4301);
      for (let i = 0; i < 180; i++) {
        x.strokeStyle = i % 2 === 0 ? 'rgba(255,244,196,0.22)' : 'rgba(72,48,10,0.22)';
        x.lineWidth = 1;
        const y = rnd() * 256;
        x.beginPath(); x.moveTo(0, y); x.lineTo(256, y + (rnd() - 0.5) * 6); x.stroke();
      }
      t.brassKey = up(c, true, 'brassKey');
    }

    // 44. CONVENIENCE STORE STOCKED SHELF GOODS (256x256 POT)
    {
      const c = makeCanvas(256, 256), x = c.getContext('2d');
      x.fillStyle = '#181c20';
      x.fillRect(0, 0, 256, 256);
      const rnd = seededRand(4401);
      const palette = ['#b83b32', '#2d6fa8', '#d49a2a', '#2c8a56', '#7b4fa0', '#d8d8d2', '#b85c24'];
      for (let row = 0; row < 4; row++) {
        const y = row * 64 + 8;
        // Metal shelf ledge
        x.fillStyle = '#5a626a';
        x.fillRect(0, row * 64 + 54, 256, 8);
        let cx = 6;
        while (cx < 240) {
          const w = 14 + Math.floor(rnd() * 20);
          const h = 28 + Math.floor(rnd() * 18);
          x.fillStyle = palette[Math.floor(rnd() * palette.length)];
          x.fillRect(cx, row * 64 + 54 - h, w, h);
          // Product label stripe
          x.fillStyle = 'rgba(255,255,255,0.48)';
          x.fillRect(cx + 2, row * 64 + 54 - h + 8, w - 4, 6);
          cx += w + 4 + Math.floor(rnd() * 6);
        }
      }
      t.shelfGoods = up(c, true, 'shelfGoods');
    }

    // 45. WORN WALNUT WOOD COUNTER (256x256 POT)
    {
      const c = makeCanvas(256, 256), x = c.getContext('2d');
      x.fillStyle = '#4e3522';
      x.fillRect(0, 0, 256, 256);
      const rnd = seededRand(4501);
      for (let i = 0; i < 64; i++) {
        x.fillStyle = i % 2 === 0 ? 'rgba(34,20,10,0.34)' : 'rgba(116,78,48,0.24)';
        x.fillRect(0, rnd() * 256, 256, 2 + rnd() * 6);
      }
      drawMicroGrain(x, 256, 256, 4502, 0.2, 0);
      t.woodCounter = up(c, true, 'woodCounter');
    }

    // 46. SUBJECT 09 / NIKI FADED PALE GIRL FACE (512x512 POT)
    {
      const c = makeCanvas(512, 512), x = c.getContext('2d');
      const g = x.createRadialGradient(256, 240, 20, 256, 256, 270);
      g.addColorStop(0, '#c8c2ba');
      g.addColorStop(0.55, '#a49ea0');
      g.addColorStop(1, '#555258');
      x.fillStyle = g;
      x.fillRect(0, 0, 512, 512);
      // Softly blurred shadowed eye hollows (eerie faded likeness)
      [196, 316].forEach((ex) => {
        const eg = x.createRadialGradient(ex, 226, 4, ex, 226, 48);
        eg.addColorStop(0, 'rgba(14,12,18,0.92)');
        eg.addColorStop(0.42, 'rgba(26,24,34,0.68)');
        eg.addColorStop(1, 'rgba(90,84,88,0)');
        x.fillStyle = eg;
        x.beginPath(); x.ellipse(ex, 226, 48, 34, 0, 0, Math.PI * 2); x.fill();
        // Faint glassy glint
        x.fillStyle = 'rgba(220,235,255,0.28)';
        x.beginPath(); x.arc(ex + 6, 220, 5, 0, Math.PI * 2); x.fill();
      });
      // Soft damp smudges & faint nose shadow
      x.fillStyle = 'rgba(42,38,44,0.34)';
      x.beginPath(); x.ellipse(256, 286, 18, 28, 0, 0, Math.PI * 2); x.fill();
      // Slightly parted faded mouth
      const mg = x.createLinearGradient(212, 344, 300, 358);
      mg.addColorStop(0, 'rgba(52,32,38,0)');
      mg.addColorStop(0.5, 'rgba(32,20,26,0.72)');
      mg.addColorStop(1, 'rgba(52,32,38,0)');
      x.fillStyle = mg;
      x.beginPath(); x.ellipse(256, 350, 44, 14, 0, 0, Math.PI * 2); x.fill();
      // Wet water/rain tear streaks
      const rnd = seededRand(4601);
      for (let i = 0; i < 16; i++) {
        const sx = 140 + rnd() * 232;
        x.strokeStyle = `rgba(38,44,54,${0.12 + rnd() * 0.22})`;
        x.lineWidth = 2 + rnd() * 3;
        x.beginPath(); x.moveTo(sx, 140 + rnd() * 110); x.lineTo(sx + (rnd() - 0.5) * 14, 380 + rnd() * 120); x.stroke();
      }
      drawMicroGrain(x, 512, 512, 4602, 0.14, 4);
      t.nikiFace = up(c, false, 'nikiFace');
    }

    // 47. WET DARK CLINGING HAIR STRANDS (512x512 POT)
    {
      const c = makeCanvas(512, 512), x = c.getContext('2d');
      x.fillStyle = '#0c0d11';
      x.fillRect(0, 0, 512, 512);
      const rnd = seededRand(4701);
      for (let i = 0; i < 240; i++) {
        const sx = rnd() * 512;
        const light = rnd() > 0.72;
        x.strokeStyle = light ? `rgba(74,84,102,${0.25 + rnd() * 0.35})` : `rgba(18,20,26,${0.6 + rnd() * 0.35})`;
        x.lineWidth = 1.5 + rnd() * 4;
        x.beginPath();
        x.moveTo(sx, 0);
        x.bezierCurveTo(sx + (rnd() - 0.5) * 28, 170, sx + (rnd() - 0.5) * 28, 340, sx + (rnd() - 0.5) * 20, 512);
        x.stroke();
      }
      t.wetHair = up(c, true, 'wetHair');
    }

    // 48. TORN YELLOW BACKPACK CANVAS FRAGMENT (512x512 POT)
    {
      const c = makeCanvas(512, 512), x = c.getContext('2d');
      x.fillStyle = '#c89a1c';
      x.fillRect(0, 0, 512, 512);
      const rnd = seededRand(4801);
      // Woven nylon grid
      x.fillStyle = 'rgba(0,0,0,0.08)';
      for (let i = 0; i < 512; i += 6) {
        x.fillRect(i, 0, 2, 512);
        x.fillRect(0, i, 512, 2);
      }
      // Heavy grime, rain stains & dark mud near hem
      const dirt = x.createLinearGradient(0, 0, 0, 512);
      dirt.addColorStop(0, 'rgba(30,24,14,0.12)');
      dirt.addColorStop(0.65, 'rgba(28,22,10,0.34)');
      dirt.addColorStop(1, 'rgba(18,14,8,0.68)');
      x.fillStyle = dirt;
      x.fillRect(0, 0, 512, 512);
      // Zipper seam & torn stitches
      x.strokeStyle = '#2c261c';
      x.lineWidth = 8;
      x.beginPath(); x.moveTo(40, 180); x.lineTo(472, 180); x.stroke();
      x.setLineDash([12, 10]);
      x.strokeStyle = '#e8d08a';
      x.lineWidth = 3;
      x.beginPath(); x.moveTo(40, 198); x.lineTo(472, 198); x.stroke();
      x.setLineDash([]);
      // Scratches & frayed threads
      for (let i = 0; i < 28; i++) {
        x.strokeStyle = `rgba(38,28,12,${0.25 + rnd() * 0.4})`;
        x.lineWidth = 1.5 + rnd() * 2.5;
        const px = rnd() * 512, py = rnd() * 512;
        x.beginPath(); x.moveTo(px, py); x.lineTo(px + (rnd() - 0.5) * 90, py + (rnd() - 0.5) * 60); x.stroke();
      }
      drawMicroGrain(x, 512, 512, 4802, 0.22, 6);
      t.yellowPack = up(c, true, 'yellowPack');
    }

    // 49. WET DARK WOOL / COAT FABRIC (512x512 POT)
    {
      const c = makeCanvas(512, 512), x = c.getContext('2d');
      x.fillStyle = '#1f232b';
      x.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 512; i += 4) {
        x.fillStyle = i % 8 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.14)';
        x.fillRect(i, 0, 2, 512);
        x.fillRect(0, i, 512, 2);
      }
      drawCracks(x, 512, 512, 4901, 6, 0.16);
      drawMicroGrain(x, 512, 512, 4902, 0.22, 0);
      t.clothDark = up(c, true, 'clothDark');
    }

    // 50. ANALOG WALL CLOCK FACE SHOWING 03:17 (256x256 POT — Ch2 safe clue!)
    {
      const c = makeCanvas(256, 256), x = c.getContext('2d');
      x.fillStyle = '#1e2228';
      x.fillRect(0, 0, 256, 256);
      x.fillStyle = '#ded8c8';
      x.beginPath(); x.arc(128, 128, 108, 0, Math.PI * 2); x.fill();
      x.strokeStyle = '#2d3238'; x.lineWidth = 10; x.stroke();
      for (let h = 0; h < 12; h++) {
        const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
        x.strokeStyle = '#181a1f';
        x.lineWidth = h % 3 === 0 ? 6 : 3;
        x.beginPath();
        x.moveTo(128 + Math.cos(a) * 82, 128 + Math.sin(a) * 82);
        x.lineTo(128 + Math.cos(a) * 98, 128 + Math.sin(a) * 98);
        x.stroke();
      }
      // Hour hand (03:17)
      const ah = ((3 + 17 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
      x.strokeStyle = '#15181d'; x.lineWidth = 8; x.lineCap = 'round';
      x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.cos(ah) * 56, 128 + Math.sin(ah) * 56); x.stroke();
      // Minute hand (17)
      const am = (17 / 60) * Math.PI * 2 - Math.PI / 2;
      x.strokeStyle = '#9e2420'; x.lineWidth = 5;
      x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.cos(am) * 82, 128 + Math.sin(am) * 82); x.stroke();
      x.fillStyle = '#15181d'; x.beginPath(); x.arc(128, 128, 7, 0, Math.PI * 2); x.fill();
      t.clockFace = up(c, false, 'clockFace');
    }

    // 51. RAIN-STREAKED GLASS PANEL (256x256 POT)
    {
      const c = makeCanvas(256, 256), x = c.getContext('2d');
      x.fillStyle = 'rgba(130,175,210,0.22)';
      x.fillRect(0, 0, 256, 256);
      const rnd = seededRand(5101);
      for (let i = 0; i < 42; i++) {
        const sx = rnd() * 256, sy = rnd() * 256, ln = 24 + rnd() * 88;
        x.strokeStyle = `rgba(210,235,255,${0.18 + rnd() * 0.32})`;
        x.lineWidth = 1 + rnd() * 1.8;
        x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx - 6, sy + ln); x.stroke();
      }
      t.glassPanel = up(c, true, 'glassPanel');
    }

    // 52. SCATTERED NEWSPAPER & TRASH DEBRIS (256x256 POT)
    {
      const c = makeCanvas(256, 256), x = c.getContext('2d');
      x.clearRect(0, 0, 256, 256);
      x.save();
      x.translate(128, 128); x.rotate(0.24);
      x.fillStyle = 'rgba(198,188,162,0.88)';
      x.fillRect(-74, -56, 148, 112);
      x.fillStyle = 'rgba(54,50,42,0.68)';
      x.fillRect(-62, -44, 124, 16);
      for (let y = -18; y < 44; y += 10) {
        x.fillRect(-62, y, 56, 4);
        x.fillRect(6, y, 56, 4);
      }
      x.restore();
      t.debrisPaper = up(c, false, 'debrisPaper');
    }

    return { diffuse: t, normals, roughness };
  }

  function createTextures(gl, quality) {
    return createMaterialLibrary(gl, quality).diffuse;
  }

  global.Textures = {
    MATERIALS,
    createTextures,
    createMaterialLibrary,
    disposeTextures,
    disposeMaterialLibrary
  };
})(window);
