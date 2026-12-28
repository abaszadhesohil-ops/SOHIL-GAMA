/* THE LAST STATION - Custom High-Performance Offline WebGL 3D Engine */
(function (global) {
  'use strict';

  const MAX_LIGHTS = 12;

  const VERT_SRC = `
    attribute vec3 aPos;
    attribute vec3 aNorm;
    attribute vec2 aUV;

    uniform mat4 uModel;
    uniform mat4 uView;
    uniform mat4 uProj;
    uniform mat3 uNormalMat;
    uniform vec2 uUVScale;

    varying vec3 vWorldPos;
    varying vec3 vNormal;
    varying vec2 vUV;

    void main() {
      vec4 wp = uModel * vec4(aPos, 1.0);
      vWorldPos = wp.xyz;
      vNormal = normalize(uNormalMat * aNorm);
      vUV = aUV * uUVScale;
      gl_Position = uProj * uView * wp;
    }
  `;

  const FRAG_SRC = `
    precision mediump float;

    varying vec3 vWorldPos;
    varying vec3 vNormal;
    varying vec2 vUV;

    uniform sampler2D uTex;
    uniform vec3 uColor;
    uniform vec3 uEmissive;
    uniform float uAlpha;
    uniform float uSpecPower;
    uniform float uSpecStrength;
    uniform float uUnlit;

    uniform vec3 uCamPos;
    uniform vec3 uAmbient;
    uniform vec3 uFogColor;
    uniform float uFogDensity;

    // Flashlight Spotlight
    uniform vec3 uFlashPos;
    uniform vec3 uFlashDir;
    uniform float uFlashIntensity;
    uniform float uFlashRange;

    // Point Lights
    uniform int uNumLights;
    uniform vec3 uLightPos[${MAX_LIGHTS}];
    uniform vec3 uLightColor[${MAX_LIGHTS}];
    uniform float uLightRange[${MAX_LIGHTS}];

    void main() {
      vec4 texCol = texture2D(uTex, vUV);
      vec3 baseColor = texCol.rgb * uColor;

      if (uUnlit > 0.5) {
        vec3 col = baseColor + uEmissive;
        float dist = length(vWorldPos - uCamPos);
        float fog = clamp(1.0 - exp(-uFogDensity * dist * 0.45), 0.0, 0.85);
        col = mix(col, uFogColor, fog);
        gl_FragColor = vec4(col, texCol.a * uAlpha);
        return;
      }

      vec3 N = normalize(vNormal);
      vec3 V = normalize(uCamPos - vWorldPos);

      // Subtle hemisphere ambient for readable dark horror silhouettes
      float hemi = N.y * 0.5 + 0.5;
      vec3 totalLight = baseColor * (uAmbient * (0.65 + 0.55 * hemi));
      vec3 specAccum = vec3(0.0);

      // Dynamic Flashlight Spotlight
      if (uFlashIntensity > 0.01) {
        vec3 toLight = uFlashPos - vWorldPos;
        float d = length(toLight);
        if (d < uFlashRange) {
          vec3 L = toLight / max(d, 0.001);
          float theta = dot(-L, normalize(uFlashDir));
          float spot = smoothstep(0.76, 0.96, theta);
          float att = clamp(1.0 - d / uFlashRange, 0.0, 1.0);
          att = att * att * spot * uFlashIntensity;
          float diff = max(dot(N, L), 0.0);
          vec3 fCol = vec3(0.95, 0.97, 1.0);
          totalLight += baseColor * fCol * diff * att * 2.1;
          vec3 H = normalize(L + V);
          specAccum += fCol * pow(max(dot(N, H), 0.0), uSpecPower) * att * uSpecStrength * 1.6;
        }
      }

      // Local Dynamic Point Lights
      for (int i = 0; i < ${MAX_LIGHTS}; i++) {
        if (i >= uNumLights) break;
        vec3 toL = uLightPos[i] - vWorldPos;
        float d = length(toL);
        float rng = uLightRange[i];
        if (d < rng) {
          vec3 L = toL / max(d, 0.001);
          float att = clamp(1.0 - d / rng, 0.0, 1.0);
          att = att * att;
          float diff = max(dot(N, L), 0.0);
          totalLight += baseColor * uLightColor[i] * diff * att * 1.55;
          vec3 H = normalize(L + V);
          specAccum += uLightColor[i] * pow(max(dot(N, H), 0.0), uSpecPower) * att * uSpecStrength;
        }
      }

      vec3 col = totalLight + specAccum + uEmissive;

      // Specular Fresnel wet-surface sheen for publish-grade tiles & steel
      float fresnel = pow(1.0 - max(dot(N, V), 0.0), 4.0) * clamp(uSpecStrength, 0.0, 1.0);
      col += mix(uFogColor, vec3(0.45, 0.62, 0.85), 0.35) * fresnel * 0.28;

      // Subtle rim glow for dark cinematic silhouettes
      float rim = pow(1.0 - max(dot(N, V), 0.0), 2.8);
      col += uFogColor * rim * 0.16;

      // Exponential squared fog
      float dist = length(vWorldPos - uCamPos);
      float fog = clamp(1.0 - exp(-(uFogDensity * dist) * (uFogDensity * dist)), 0.0, 1.0);
      col = mix(col, uFogColor, fog);

      // Filmic crisp tone curve
      col = col / (col + vec3(0.80)) * 1.48;
      col = pow(max(col, vec3(0.0)), vec3(0.95));

      gl_FragColor = vec4(col, texCol.a * uAlpha);
    }
  `;

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      throw new Error('Shader compile error: ' + gl.getShaderInfoLog(sh));
    }
    return sh;
  }

  function buildGeo(gl, pos, norm, uv, idx) {
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pos), gl.STATIC_DRAW);

    const nbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, nbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(norm), gl.STATIC_DRAW);

    const tbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, tbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uv), gl.STATIC_DRAW);

    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);

    return { vbo, nbo, tbo, ibo, count: idx.length };
  }

  function makeBox(gl) {
    const p = [
      // Front
      -0.5,-0.5, 0.5,  0.5,-0.5, 0.5,  0.5, 0.5, 0.5, -0.5, 0.5, 0.5,
      // Back
       0.5,-0.5,-0.5, -0.5,-0.5,-0.5, -0.5, 0.5,-0.5,  0.5, 0.5,-0.5,
      // Top
      -0.5, 0.5, 0.5,  0.5, 0.5, 0.5,  0.5, 0.5,-0.5, -0.5, 0.5,-0.5,
      // Bottom
      -0.5,-0.5,-0.5,  0.5,-0.5,-0.5,  0.5,-0.5, 0.5, -0.5,-0.5, 0.5,
      // Right
       0.5,-0.5, 0.5,  0.5,-0.5,-0.5,  0.5, 0.5,-0.5,  0.5, 0.5, 0.5,
      // Left
      -0.5,-0.5,-0.5, -0.5,-0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5,-0.5
    ];
    const n = [
      0,0,1, 0,0,1, 0,0,1, 0,0,1,
      0,0,-1, 0,0,-1, 0,0,-1, 0,0,-1,
      0,1,0, 0,1,0, 0,1,0, 0,1,0,
      0,-1,0, 0,-1,0, 0,-1,0, 0,-1,0,
      1,0,0, 1,0,0, 1,0,0, 1,0,0,
      -1,0,0, -1,0,0, -1,0,0, -1,0,0
    ];
    const u = [];
    const idx = [];
    for (let f = 0; f < 6; f++) {
      u.push(0, 0, 1, 0, 1, 1, 0, 1);
      const o = f * 4;
      idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
    }
    return buildGeo(gl, p, n, u, idx);
  }

  function makeCylinder(gl, segs = 12, openEnded = false) {
    const p = [], n = [], u = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const x = Math.cos(a) * 0.5;
      const z = Math.sin(a) * 0.5;
      const nx = Math.cos(a), nz = Math.sin(a);
      p.push(x, -0.5, z, x, 0.5, z);
      n.push(nx, 0, nz, nx, 0, nz);
      u.push(i / segs, 0, i / segs, 1);
    }
    for (let i = 0; i < segs; i++) {
      const k = i * 2;
      idx.push(k, k + 1, k + 3, k, k + 3, k + 2);
    }
    if (!openEnded) {
      const topCenter = p.length / 3;
      p.push(0, 0.5, 0); n.push(0, 1, 0); u.push(0.5, 0.5);
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        p.push(Math.cos(a) * 0.5, 0.5, Math.sin(a) * 0.5);
        n.push(0, 1, 0);
        u.push(Math.cos(a) * 0.5 + 0.5, Math.sin(a) * 0.5 + 0.5);
      }
      for (let i = 1; i <= segs; i++) idx.push(topCenter, topCenter + i + 1, topCenter + i);
      const botCenter = p.length / 3;
      p.push(0, -0.5, 0); n.push(0, -1, 0); u.push(0.5, 0.5);
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        p.push(Math.cos(a) * 0.5, -0.5, Math.sin(a) * 0.5);
        n.push(0, -1, 0);
        u.push(Math.cos(a) * 0.5 + 0.5, Math.sin(a) * 0.5 + 0.5);
      }
      for (let i = 1; i <= segs; i++) idx.push(botCenter, botCenter + i, botCenter + i + 1);
    }
    return buildGeo(gl, p, n, u, idx);
  }

  function makePlane(gl) {
    const p = [-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0];
    const n = [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1];
    const u = [0, 0, 1, 0, 1, 1, 0, 1];
    const idx = [0, 1, 2, 0, 2, 3];
    return buildGeo(gl, p, n, u, idx);
  }

  function makeSphere(gl, lat = 10, lon = 12) {
    const p = [], n = [], u = [], idx = [];
    for (let y = 0; y <= lat; y++) {
      const v = y / lat;
      const phi = v * Math.PI;
      for (let x = 0; x <= lon; x++) {
        const uu = x / lon;
        const theta = uu * Math.PI * 2;
        const nx = -Math.cos(theta) * Math.sin(phi);
        const ny = Math.cos(phi);
        const nz = Math.sin(theta) * Math.sin(phi);
        p.push(nx * 0.5, ny * 0.5, nz * 0.5);
        n.push(nx, ny, nz);
        u.push(uu, v);
      }
    }
    for (let y = 0; y < lat; y++) {
      for (let x = 0; x < lon; x++) {
        const a = y * (lon + 1) + x;
        const b = a + lon + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    return buildGeo(gl, p, n, u, idx);
  }

  function makeParticles(gl, count, bounds) {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = bounds.minX + Math.random() * (bounds.maxX - bounds.minX);
      positions[i * 3 + 1] = bounds.minY + Math.random() * (bounds.maxY - bounds.minY);
      positions[i * 3 + 2] = bounds.minZ + Math.random() * (bounds.maxZ - bounds.minZ);
      speeds[i] = 0.08 + Math.random() * 0.24;
    }
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.DYNAMIC_DRAW);
    return { vbo, positions, speeds, count, bounds, color: bounds.color || [0.75, 0.85, 1.0], size: bounds.size || 2.5 };
  }

  const PART_VERT = `
    attribute vec3 aPos;
    uniform mat4 uView;
    uniform mat4 uProj;
    uniform float uSize;
    void main() {
      vec4 vp = uView * vec4(aPos, 1.0);
      gl_Position = uProj * vp;
      gl_PointSize = clamp(uSize * (12.0 / max(1.0, -vp.z)), 1.5, 9.0);
    }
  `;
  const PART_FRAG = `
    precision mediump float;
    uniform vec3 uColor;
    uniform float uAlpha;
    void main() {
      vec2 c = gl_PointCoord - 0.5;
      float d = length(c);
      if (d > 0.5) discard;
      float a = (1.0 - d * 2.0) * uAlpha;
      gl_FragColor = vec4(uColor, a);
    }
  `;

  const QUALITY_PRESETS = {
    LOW:       { dpr: 0.75, maxLights: 5,  particles: 0.35, fogMult: 1.25 },
    MEDIUM:    { dpr: 1.0,  maxLights: 8,  particles: 0.65, fogMult: 1.05 },
    HIGH:      { dpr: 1.35, maxLights: 10, particles: 1.0,  fogMult: 0.95 },
    ULTRA:     { dpr: 1.75, maxLights: 12, particles: 1.3,  fogMult: 0.85 },
    CINEMATIC: { dpr: 2.0,  maxLights: 12, particles: 1.5,  fogMult: 0.8 }
  };

  class WebGLEngine {
    constructor(canvas, quality = 'HIGH') {
      this.canvas = canvas;
      this.quality = QUALITY_PRESETS[quality] ? quality : 'HIGH';
      const opts = { antialias: quality === 'HIGH' || quality === 'ULTRA' || quality === 'CINEMATIC', alpha: false, powerPreference: 'high-performance' };
      this.gl = canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts);
      if (!this.gl) throw new Error('WebGL is not supported on this device.');

      const gl = this.gl;
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);
      gl.clearColor(0.024, 0.035, 0.058, 1.0);

      // Main shader
      this.prog = gl.createProgram();
      gl.attachShader(this.prog, compileShader(gl, gl.VERTEX_SHADER, VERT_SRC));
      gl.attachShader(this.prog, compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC));
      gl.linkProgram(this.prog);
      if (!gl.getProgramParameter(this.prog, gl.LINK_STATUS)) {
        throw new Error('Program link error: ' + gl.getProgramInfoLog(this.prog));
      }

      this.loc = {
        aPos: gl.getAttribLocation(this.prog, 'aPos'),
        aNorm: gl.getAttribLocation(this.prog, 'aNorm'),
        aUV: gl.getAttribLocation(this.prog, 'aUV'),
        uModel: gl.getUniformLocation(this.prog, 'uModel'),
        uView: gl.getUniformLocation(this.prog, 'uView'),
        uProj: gl.getUniformLocation(this.prog, 'uProj'),
        uNormalMat: gl.getUniformLocation(this.prog, 'uNormalMat'),
        uUVScale: gl.getUniformLocation(this.prog, 'uUVScale'),
        uTex: gl.getUniformLocation(this.prog, 'uTex'),
        uColor: gl.getUniformLocation(this.prog, 'uColor'),
        uEmissive: gl.getUniformLocation(this.prog, 'uEmissive'),
        uAlpha: gl.getUniformLocation(this.prog, 'uAlpha'),
        uSpecPower: gl.getUniformLocation(this.prog, 'uSpecPower'),
        uSpecStrength: gl.getUniformLocation(this.prog, 'uSpecStrength'),
        uUnlit: gl.getUniformLocation(this.prog, 'uUnlit'),
        uCamPos: gl.getUniformLocation(this.prog, 'uCamPos'),
        uAmbient: gl.getUniformLocation(this.prog, 'uAmbient'),
        uFogColor: gl.getUniformLocation(this.prog, 'uFogColor'),
        uFogDensity: gl.getUniformLocation(this.prog, 'uFogDensity'),
        uFlashPos: gl.getUniformLocation(this.prog, 'uFlashPos'),
        uFlashDir: gl.getUniformLocation(this.prog, 'uFlashDir'),
        uFlashIntensity: gl.getUniformLocation(this.prog, 'uFlashIntensity'),
        uFlashRange: gl.getUniformLocation(this.prog, 'uFlashRange'),
        uNumLights: gl.getUniformLocation(this.prog, 'uNumLights'),
        uLightPos: gl.getUniformLocation(this.prog, 'uLightPos'),
        uLightColor: gl.getUniformLocation(this.prog, 'uLightColor'),
        uLightRange: gl.getUniformLocation(this.prog, 'uLightRange')
      };

      // Particle shader
      this.pProg = gl.createProgram();
      gl.attachShader(this.pProg, compileShader(gl, gl.VERTEX_SHADER, PART_VERT));
      gl.attachShader(this.pProg, compileShader(gl, gl.FRAGMENT_SHADER, PART_FRAG));
      gl.linkProgram(this.pProg);
      this.pLoc = {
        aPos: gl.getAttribLocation(this.pProg, 'aPos'),
        uView: gl.getUniformLocation(this.pProg, 'uView'),
        uProj: gl.getUniformLocation(this.pProg, 'uProj'),
        uSize: gl.getUniformLocation(this.pProg, 'uSize'),
        uColor: gl.getUniformLocation(this.pProg, 'uColor'),
        uAlpha: gl.getUniformLocation(this.pProg, 'uAlpha')
      };

      this.geos = {
        box: makeBox(gl),
        cyl: makeCylinder(gl, 12, false),
        cylOpen: makeCylinder(gl, 12, true),
        plane: makePlane(gl),
        sphere: makeSphere(gl, 10, 12)
      };

      this.textures = global.Textures.createTextures(gl, quality);
      this.meshes = [];
      this.lights = [];
      this.particles = null;

      this.fogColor = [0.028, 0.042, 0.072];
      this.fogDensity = 0.062;
      this.ambient = [0.16, 0.21, 0.28];

      this.projMat = global.Math3D.Mat4.create();
      this.viewMat = global.Math3D.Mat4.create();
      this.modelMat = global.Math3D.Mat4.create();
      this.normMat = new Float32Array(9);

      this.lPosBuf = new Float32Array(MAX_LIGHTS * 3);
      this.lColBuf = new Float32Array(MAX_LIGHTS * 3);
      this.lRngBuf = new Float32Array(MAX_LIGHTS);

      this.fov = 66 * Math.PI / 180;
      this.resize();
    }

    setQuality(q) {
      if (QUALITY_PRESETS[q]) {
        this.quality = q;
        this.resize();
      }
    }

    resize() {
      const preset = QUALITY_PRESETS[this.quality];
      const w = this.canvas.clientWidth || window.innerWidth;
      const h = this.canvas.clientHeight || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, preset.dpr);
      this.canvas.width = Math.max(1, Math.floor(w * dpr));
      this.canvas.height = Math.max(1, Math.floor(h * dpr));
      this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      global.Math3D.Mat4.perspective(this.projMat, this.fov, this.canvas.width / Math.max(1, this.canvas.height), 0.1, 110);
    }

    clearScene() {
      this.meshes.length = 0;
      this.lights.length = 0;
      if (this.particles) {
        this.gl.deleteBuffer(this.particles.vbo);
        this.particles = null;
      }
    }

    addMesh(opts) {
      const m = {
        geo: opts.geo || 'box',
        tex: opts.tex || 'white',
        pos: opts.pos || [0, 0, 0],
        rot: opts.rot || [0, 0, 0],
        scale: opts.scale || [1, 1, 1],
        uvScale: opts.uvScale || [1, 1],
        color: opts.color || [1, 1, 1],
        emissive: opts.emissive || [0, 0, 0],
        alpha: opts.alpha !== undefined ? opts.alpha : 1,
        specPower: opts.specPower || 28,
        specStrength: opts.specStrength !== undefined ? opts.specStrength : 0.25,
        unlit: !!opts.unlit,
        doubleSided: !!opts.doubleSided,
        visible: opts.visible !== false,
        id: opts.id || null,
        update: opts.update || null
      };
      this.meshes.push(m);
      return m;
    }

    addLight(opts) {
      const l = {
        pos: opts.pos || [0, 3, 0],
        color: opts.color || [0.7, 0.85, 1.0],
        baseColor: (opts.color || [0.7, 0.85, 1.0]).slice(),
        range: opts.range || 12,
        flicker: opts.flicker || 0,
        pulse: opts.pulse || 0,
        phase: Math.random() * 10,
        enabled: opts.enabled !== false,
        id: opts.id || null
      };
      this.lights.push(l);
      return l;
    }

    setParticles(bounds, baseCount) {
      if (this.particles) this.gl.deleteBuffer(this.particles.vbo);
      const count = Math.max(20, Math.floor(baseCount * QUALITY_PRESETS[this.quality].particles));
      this.particles = makeParticles(this.gl, count, bounds);
    }

    render(time, dt, cam, flash) {
      const gl = this.gl;
      const preset = QUALITY_PRESETS[this.quality];
      const { Mat4 } = global.Math3D;

      gl.clearColor(this.fogColor[0], this.fogColor[1], this.fogColor[2], 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      Mat4.lookAt(
        this.viewMat,
        cam.x, cam.y, cam.z,
        cam.x + cam.fx, cam.y + cam.fy, cam.z + cam.fz,
        0, 1, 0
      );

      // Update dynamic mesh callbacks
      for (let i = 0; i < this.meshes.length; i++) {
        if (this.meshes[i].update) this.meshes[i].update(this.meshes[i], time, dt);
      }

      // Select nearest active lights (capped by quality preset)
      const activeLights = [];
      for (let i = 0; i < this.lights.length; i++) {
        const l = this.lights[i];
        if (!l.enabled) continue;
        const dx = l.pos[0] - cam.x, dy = l.pos[1] - cam.y, dz = l.pos[2] - cam.z;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < (l.range + 16) * (l.range + 16)) {
          activeLights.push({ l, d2 });
        }
      }
      activeLights.sort((a, b) => a.d2 - b.d2);
      const numLights = Math.min(activeLights.length, preset.maxLights, MAX_LIGHTS);

      for (let i = 0; i < numLights; i++) {
        const l = activeLights[i].l;
        let mult = 1.0;
        if (l.flicker > 0) {
          const n = Math.sin(time * 21 + l.phase) * Math.sin(time * 43 + l.phase * 2.1);
          mult = n > 0.72 ? (1.0 - l.flicker) : (1.0 - l.flicker * 0.12 * Math.abs(Math.sin(time * 7 + l.phase)));
        }
        if (l.pulse > 0) {
          mult *= 0.62 + 0.38 * Math.sin(time * l.pulse + l.phase);
        }
        this.lPosBuf[i * 3] = l.pos[0];
        this.lPosBuf[i * 3 + 1] = l.pos[1];
        this.lPosBuf[i * 3 + 2] = l.pos[2];
        this.lColBuf[i * 3] = l.baseColor[0] * mult;
        this.lColBuf[i * 3 + 1] = l.baseColor[1] * mult;
        this.lColBuf[i * 3 + 2] = l.baseColor[2] * mult;
        this.lRngBuf[i] = l.range;
      }

      gl.useProgram(this.prog);
      gl.uniformMatrix4fv(this.loc.uView, false, this.viewMat);
      gl.uniformMatrix4fv(this.loc.uProj, false, this.projMat);
      gl.uniform3f(this.loc.uCamPos, cam.x, cam.y, cam.z);
      gl.uniform3f(this.loc.uAmbient, this.ambient[0], this.ambient[1], this.ambient[2]);
      gl.uniform3f(this.loc.uFogColor, this.fogColor[0], this.fogColor[1], this.fogColor[2]);
      gl.uniform1f(this.loc.uFogDensity, this.fogDensity * preset.fogMult);

      gl.uniform3f(this.loc.uFlashPos, flash.x, flash.y, flash.z);
      gl.uniform3f(this.loc.uFlashDir, flash.dx, flash.dy, flash.dz);
      gl.uniform1f(this.loc.uFlashIntensity, flash.intensity);
      gl.uniform1f(this.loc.uFlashRange, flash.range);

      gl.uniform1i(this.loc.uNumLights, numLights);
      gl.uniform3fv(this.loc.uLightPos, this.lPosBuf);
      gl.uniform3fv(this.loc.uLightColor, this.lColBuf);
      gl.uniform1fv(this.loc.uLightRange, this.lRngBuf);
      gl.uniform1i(this.loc.uTex, 0);

      gl.enableVertexAttribArray(this.loc.aPos);
      gl.enableVertexAttribArray(this.loc.aNorm);
      gl.enableVertexAttribArray(this.loc.aUV);

      const transparent = [];
      let lastGeo = null;
      let lastTex = null;

      const drawMesh = (m) => {
        const g = this.geos[m.geo] || this.geos.box;
        if (g !== lastGeo) {
          gl.bindBuffer(gl.ARRAY_BUFFER, g.vbo);
          gl.vertexAttribPointer(this.loc.aPos, 3, gl.FLOAT, false, 0, 0);
          gl.bindBuffer(gl.ARRAY_BUFFER, g.nbo);
          gl.vertexAttribPointer(this.loc.aNorm, 3, gl.FLOAT, false, 0, 0);
          gl.bindBuffer(gl.ARRAY_BUFFER, g.tbo);
          gl.vertexAttribPointer(this.loc.aUV, 2, gl.FLOAT, false, 0, 0);
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.ibo);
          lastGeo = g;
        }
        const tex = this.textures[m.tex] || this.textures.white;
        if (tex !== lastTex) {
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, tex);
          lastTex = tex;
        }
        if (m.doubleSided) gl.disable(gl.CULL_FACE); else gl.enable(gl.CULL_FACE);

        Mat4.fromTRS(
          this.modelMat,
          m.pos[0], m.pos[1], m.pos[2],
          m.rot[0], m.rot[1], m.rot[2],
          m.scale[0], m.scale[1], m.scale[2]
        );
        Mat4.normalFromMat4(this.normMat, this.modelMat);

        gl.uniformMatrix4fv(this.loc.uModel, false, this.modelMat);
        gl.uniformMatrix3fv(this.loc.uNormalMat, false, this.normMat);
        gl.uniform2f(this.loc.uUVScale, m.uvScale[0], m.uvScale[1]);
        gl.uniform3f(this.loc.uColor, m.color[0], m.color[1], m.color[2]);
        gl.uniform3f(this.loc.uEmissive, m.emissive[0], m.emissive[1], m.emissive[2]);
        gl.uniform1f(this.loc.uAlpha, m.alpha);
        gl.uniform1f(this.loc.uSpecPower, m.specPower);
        gl.uniform1f(this.loc.uSpecStrength, m.specStrength);
        gl.uniform1f(this.loc.uUnlit, m.unlit ? 1.0 : 0.0);

        gl.drawElements(gl.TRIANGLES, g.count, gl.UNSIGNED_SHORT, 0);
      };

      // Opaque pass
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      for (let i = 0; i < this.meshes.length; i++) {
        const m = this.meshes[i];
        if (!m.visible) continue;
        if (m.alpha < 0.99) { transparent.push(m); continue; }
        drawMesh(m);
      }

      // Transparent pass (cryo glass, volumetric beams, decals)
      if (transparent.length > 0) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        for (let i = 0; i < transparent.length; i++) drawMesh(transparent[i]);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }

      // Floating atmospheric dust / embers
      if (this.particles) {
        const pt = this.particles;
        const b = pt.bounds;
        for (let i = 0; i < pt.count; i++) {
          const k = i * 3;
          pt.positions[k + 1] += pt.speeds[i] * dt;
          pt.positions[k] += Math.sin(time * 0.7 + i) * 0.05 * dt;
          if (pt.positions[k + 1] > b.maxY) pt.positions[k + 1] = b.minY;
        }
        gl.useProgram(this.pProg);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
        gl.depthMask(false);
        gl.uniformMatrix4fv(this.pLoc.uView, false, this.viewMat);
        gl.uniformMatrix4fv(this.pLoc.uProj, false, this.projMat);
        gl.uniform1f(this.pLoc.uSize, pt.size);
        gl.uniform3f(this.pLoc.uColor, pt.color[0], pt.color[1], pt.color[2]);
        gl.uniform1f(this.pLoc.uAlpha, 0.36);

        gl.bindBuffer(gl.ARRAY_BUFFER, pt.vbo);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, pt.positions);
        gl.enableVertexAttribArray(this.pLoc.aPos);
        gl.vertexAttribPointer(this.pLoc.aPos, 3, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.POINTS, 0, pt.count);

        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
    }
  }

  global.WebGLEngine = WebGLEngine;
})(window);
