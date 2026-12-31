/* THE LAST STATION - Custom High-Performance Offline WebGL 3D Engine (Optimized for 4GB+ Android) */
(function (global) {
  'use strict';

  const MAX_LIGHTS = 16;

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

  function buildFragSrc(hasDerivatives) {
    return `
    ${hasDerivatives ? '#extension GL_OES_standard_derivatives : enable' : ''}
    precision mediump float;

    varying vec3 vWorldPos;
    varying vec3 vNormal;
    varying vec2 vUV;

    uniform sampler2D uTex;
    uniform sampler2D uNormMap;
    uniform sampler2D uRoughMap;
    uniform float uHasNorm;
    uniform float uHasRough;
    uniform float uRoughness;
    uniform float uMetallic;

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
    uniform float uBrightness;
    uniform float uSanity;
    uniform float uFlashBurst;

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

    ${hasDerivatives ? `
    vec3 perturbNormal(vec3 N, vec3 pos, vec2 uv) {
      vec3 mapN = texture2D(uNormMap, uv).xyz * 2.0 - 1.0;
      vec3 dp1 = dFdx(pos);
      vec3 dp2 = dFdy(pos);
      vec2 duv1 = dFdx(uv);
      vec2 duv2 = dFdy(uv);
      vec3 dp2perp = cross(dp2, N);
      vec3 dp1perp = cross(N, dp1);
      vec3 T = dp2perp * duv1.x + dp1perp * duv2.x;
      vec3 B = dp2perp * duv1.y + dp1perp * duv2.y;
      float maxLen = max(dot(T, T), dot(B, B));
      if (maxLen < 0.000001) return N;
      float invmax = inversesqrt(maxLen);
      return normalize(mat3(T * invmax, B * invmax, N) * mapN);
    }
    ` : ''}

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
      ${hasDerivatives ? `if (uHasNorm > 0.5) N = perturbNormal(N, vWorldPos, vUV);` : ''}
      vec3 V = normalize(uCamPos - vWorldPos);

      // Per-material roughness map + procedural wet-puddle roughness variation on horizontal floors
      float rough = uHasRough > 0.5 ? texture2D(uRoughMap, vUV).r : uRoughness;
      rough = clamp(rough, 0.10, 0.96);
      float puddleMask = 0.0;
      if (abs(vNormal.y) > 0.85 && rough < 0.46) {
        float pw = sin(vWorldPos.x * 1.15 + cos(vWorldPos.z * 0.92)) * cos(vWorldPos.z * 1.08 - sin(vWorldPos.x * 0.74));
        puddleMask = smoothstep(0.16, 0.62, pw);
        rough = mix(rough, 0.08, puddleMask * 0.88);
      }
      float metal = clamp(uMetallic, 0.0, 1.0);
      vec3 F0 = mix(vec3(0.04), baseColor, metal);
      float kD = 1.0 - metal * 0.88;
      float specPow = mix(max(uSpecPower, 84.0), 8.0, rough * rough);
      float specGain = mix(1.18, 0.16, rough) * max(uSpecStrength, 0.22) * (1.0 + puddleMask * 0.65);

      // Hemisphere ambient sky/ground bounce + floor-contact AO grounding walls & props
      float hemi = N.y * 0.5 + 0.5;
      float contactAO = mix(0.56, 1.0, smoothstep(0.0, 0.55, vWorldPos.y));
      float wallAO = mix(contactAO, 1.0, abs(vNormal.y));
      vec3 ambSky = uAmbient * 1.25;
      vec3 ambGnd = uAmbient * vec3(0.45, 0.42, 0.48);
      vec3 totalLight = baseColor * kD * mix(ambGnd, ambSky, hemi) * wallAO;
      vec3 specAccum = vec3(0.0);

      // Real Instant/Polaroid Camera Flash burst illuminating the full 3D scene
      float flashBurstPow = uFlashBurst * clamp(1.0 - length(vWorldPos - uCamPos) / 26.0, 0.0, 1.0);
      if (flashBurstPow > 0.005) {
        float fb = flashBurstPow * flashBurstPow * 3.4;
        vec3 Lf = normalize(uCamPos - vWorldPos);
        totalLight += baseColor * kD * vec3(0.86, 0.95, 1.0) * max(dot(N, Lf), 0.18) * fb;
        vec3 Hf = normalize(Lf + V);
        specAccum += vec3(0.9, 0.97, 1.0) * pow(max(dot(N, Hf), 0.0), specPow) * fb * specGain;
      }

      // Soft-edged dual-zone dynamic flashlight (warm-white hotspot core + gentle scatter halo)
      if (uFlashIntensity > 0.01) {
        vec3 toLight = uFlashPos - vWorldPos;
        float d = length(toLight);
        if (d < uFlashRange) {
          vec3 L = toLight / max(d, 0.001);
          float theta = dot(-L, normalize(uFlashDir));
          float core = smoothstep(0.84, 0.978, theta);
          float halo = smoothstep(0.64, 0.90, theta) * 0.42;
          float spot = max(core, halo);
          float att = clamp(1.0 - d / uFlashRange, 0.0, 1.0);
          att = att * att * spot * uFlashIntensity;
          float diff = max(dot(N, L), 0.0);
          vec3 fCol = mix(vec3(0.74, 0.87, 1.0), vec3(1.0, 0.94, 0.82), core);
          totalLight += baseColor * kD * fCol * diff * att * 2.48;
          vec3 H = normalize(L + V);
          float nh = max(dot(N, H), 0.0);
          specAccum += mix(fCol, F0 * 2.1, metal) * pow(nh, specPow) * att * specGain * 2.2;
        }
      }

      // Local Dynamic Point Lights (up to 16 simultaneous overlapping lights)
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
          totalLight += baseColor * kD * uLightColor[i] * diff * att * 1.78 * wallAO;
          vec3 H = normalize(L + V);
          specAccum += mix(uLightColor[i], uLightColor[i] * F0 * 1.9, metal) * pow(max(dot(N, H), 0.0), specPow) * att * specGain * 1.32;
        }
      }

      // Subtle cool puddle darkening + gentle single-pass bloom shoulder on bright lights/emissives
      vec3 col = totalLight * (1.0 - puddleMask * 0.24) + specAccum + uEmissive;
      float bright = max(col.r, max(col.g, col.b));
      if (bright > 0.78) {
        col += (col - vec3(0.55)) * 0.14 * clamp((bright - 0.78) * 1.6, 0.0, 1.0);
      }

      // Controlled Schlick Fresnel wet/metallic grazing sheen
      float ndv = clamp(1.0 - max(dot(N, V), 0.0), 0.0, 1.0);
      float ndv4 = ndv * ndv * ndv * ndv;
      vec3 fresCol = mix(mix(uFogColor, vec3(0.56, 0.76, 0.98), 0.45), baseColor, metal);
      col += fresCol * ndv4 * (1.0 - rough * 0.78) * (0.38 + puddleMask * 0.42);

      // Atmospheric silhouette rim so props & Subject 09 cut sharply against dark corridors
      col += (uFogColor * 1.45 + vec3(0.05, 0.08, 0.14)) * (ndv * ndv * ndv) * 0.22;

      // Exponential squared depth fog
      float dist = length(vWorldPos - uCamPos);
      float fog = clamp(1.0 - exp(-(uFogDensity * dist) * (uFogDensity * dist)), 0.0, 1.0);
      col = mix(col, uFogColor, fog);

      // Real-time psychological Sanity grade (subtle desaturation + cold-crimson drift at low sanity)
      float san = clamp(uSanity, 0.0, 1.0);
      if (san < 0.85) {
        float luma = dot(col, vec3(0.299, 0.587, 0.114));
        float dread = (0.85 - san) / 0.85;
        col = mix(col, vec3(luma * 1.08, luma * 0.90, luma * 0.96), dread * 0.58);
      }

      // ACES Filmic tone mapping + user brightness/gamma calibration
      col = clamp((col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14), 0.0, 1.0);
      col = pow(max(col, vec3(0.0)), vec3(0.95 / clamp(uBrightness, 0.65, 1.55)));

      // Subtle screen-space anti-banding dither (eliminates 8-bit fog banding rings on OLED)
      float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.008;
      col = clamp(col + dither, 0.0, 1.0);

      gl_FragColor = vec4(col, texCol.a * uAlpha);
    }
  `;
  }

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

  function makeParticles(gl, count, bounds, rawBaseCount) {
    const base = rawBaseCount || count;
    const allocatedCount = Math.max(count, Math.max(18, Math.floor(base * 1.65)));
    const positions = new Float32Array(allocatedCount * 3);
    const speeds = new Float32Array(allocatedCount);
    for (let i = 0; i < allocatedCount; i++) {
      positions[i * 3] = bounds.minX + Math.random() * (bounds.maxX - bounds.minX);
      positions[i * 3 + 1] = bounds.minY + Math.random() * (bounds.maxY - bounds.minY);
      positions[i * 3 + 2] = bounds.minZ + Math.random() * (bounds.maxZ - bounds.minZ);
      speeds[i] = bounds.rain ? (-(5.8 + Math.random() * 4.4)) : (0.08 + Math.random() * 0.24);
    }
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.DYNAMIC_DRAW);
    return {
      vbo,
      positions,
      speeds,
      count: Math.min(allocatedCount, count),
      allocatedCount,
      rawBaseCount: base,
      baseCount: count,
      bounds,
      rain: !!bounds.rain,
      color: bounds.color || [0.75, 0.85, 1.0],
      size: bounds.size || 2.5
    };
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

  // Enhanced Graphics Presets pushing up to WebGL1 engine ceiling (MEDIUM stays balanced for 4 GB RAM)
  // Conservative mobile-first budgets: pixel count dominates GPU cost on high-DPI phones.
  const QUALITY_PRESETS = {
    LOW:       { dpr: 0.65, maxLights: 5,  particles: 0.25, fogMult: 1.24, cullDist: 30 },
    MEDIUM:    { dpr: 0.90, maxLights: 7,  particles: 0.50, fogMult: 1.08, cullDist: 42 },
    HIGH:      { dpr: 1.15, maxLights: 9,  particles: 0.82, fogMult: 0.98, cullDist: 56 },
    ULTRA:     { dpr: 1.35, maxLights: 11, particles: 1.00, fogMult: 0.90, cullDist: 68 },
    CINEMATIC: { dpr: 1.50, maxLights: 12, particles: 1.10, fogMult: 0.86, cullDist: 74 }
  };

  class WebGLEngine {
    constructor(canvas, quality = 'MEDIUM') {
      this.canvas = canvas;
      this.quality = QUALITY_PRESETS[quality] ? quality : 'MEDIUM';
      this.contextLost = false;

      const opts = { antialias: false, alpha: false, powerPreference: 'high-performance' };
      this.gl = canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts);
      if (!this.gl) throw new Error('WebGL is not supported on this device.');

      // Graceful Android background/context-loss handling
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        this.contextLost = true;
      }, false);
      canvas.addEventListener('webglcontextrestored', () => {
        this.contextLost = false;
        this._initGL();
      }, false);

      this.meshes = [];
      this.lights = [];
      this.particles = null;
      this.hasDeriv = !!this.gl.getExtension('OES_standard_derivatives');
      this.matLib = null;
      this.textures = null;
      this.normalMaps = {};
      this.roughMaps = {};
      this.geos = null;

      this.fogColor = [0.028, 0.042, 0.072];
      this.fogDensity = 0.062;
      this.ambient = [0.16, 0.21, 0.28];
      this.brightness = 1.0;
      this.sanity = 1.0;
      this.flashBurst = 0.0;

      this.projMat = global.Math3D.Mat4.create();
      this.viewMat = global.Math3D.Mat4.create();
      this.modelMat = global.Math3D.Mat4.create();
      this.normMat = new Float32Array(9);

      this.lPosBuf = new Float32Array(MAX_LIGHTS * 3);
      this.lColBuf = new Float32Array(MAX_LIGHTS * 3);
      this.lRngBuf = new Float32Array(MAX_LIGHTS);
      this._lightPool = [];
      this._transparentPool = [];

      this.fov = 66 * Math.PI / 180;
      this.baseFov = this.fov;
      this._initGL();
      this.resize();
    }

    _initGL() {
      const gl = this.gl;
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);
      gl.clearColor(0.024, 0.035, 0.058, 1.0);

      // Main shader (uses OES_standard_derivatives tangent-space normal mapping when supported)
      this.hasDeriv = !!gl.getExtension('OES_standard_derivatives');
      this.prog = gl.createProgram();
      gl.attachShader(this.prog, compileShader(gl, gl.VERTEX_SHADER, VERT_SRC));
      try {
        gl.attachShader(this.prog, compileShader(gl, gl.FRAGMENT_SHADER, buildFragSrc(this.hasDeriv)));
      } catch (_) {
        this.hasDeriv = false;
        gl.attachShader(this.prog, compileShader(gl, gl.FRAGMENT_SHADER, buildFragSrc(false)));
      }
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
        uNormMap: gl.getUniformLocation(this.prog, 'uNormMap'),
        uRoughMap: gl.getUniformLocation(this.prog, 'uRoughMap'),
        uHasNorm: gl.getUniformLocation(this.prog, 'uHasNorm'),
        uHasRough: gl.getUniformLocation(this.prog, 'uHasRough'),
        uRoughness: gl.getUniformLocation(this.prog, 'uRoughness'),
        uMetallic: gl.getUniformLocation(this.prog, 'uMetallic'),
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
        uBrightness: gl.getUniformLocation(this.prog, 'uBrightness'),
        uSanity: gl.getUniformLocation(this.prog, 'uSanity'),
        uFlashBurst: gl.getUniformLocation(this.prog, 'uFlashBurst'),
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

      if (global.Textures.createMaterialLibrary) {
        this.matLib = global.Textures.createMaterialLibrary(gl, this.quality);
        this.textures = this.matLib.diffuse;
        this.normalMaps = this.matLib.normals || {};
        this.roughMaps = this.matLib.roughness || {};
      } else {
        this.textures = global.Textures.createTextures(gl, this.quality);
        this.normalMaps = {};
        this.roughMaps = {};
      }

      // Restore particle GPU buffer seamlessly after Android WebGL context loss
      if (this.particles && this.particles.bounds) {
        const b = this.particles.bounds;
        const raw = this.particles.rawBaseCount || this.particles.baseCount || this.particles.count;
        const cnt = Math.max(18, Math.floor(raw * QUALITY_PRESETS[this.quality].particles));
        this.particles = makeParticles(gl, cnt, b, raw);
      }
    }

    setQuality(q) {
      if (!QUALITY_PRESETS[q]) return;
      const tierChanged = q !== this.quality;
      const texTierChanged = tierChanged && (
        (q === 'LOW' || this.quality === 'LOW') ||
        (q === 'MEDIUM' || this.quality === 'MEDIUM')
      );
      this.quality = q;
      if (texTierChanged && !this.contextLost) {
        if (global.Textures.disposeMaterialLibrary && this.matLib) {
          global.Textures.disposeMaterialLibrary(this.gl, this.matLib);
        } else if (global.Textures.disposeTextures) {
          global.Textures.disposeTextures(this.gl, this.textures);
        }
        if (global.Textures.createMaterialLibrary) {
          this.matLib = global.Textures.createMaterialLibrary(this.gl, this.quality);
          this.textures = this.matLib.diffuse;
          this.normalMaps = this.matLib.normals || {};
          this.roughMaps = this.matLib.roughness || {};
        } else {
          this.textures = global.Textures.createTextures(this.gl, this.quality);
          this.normalMaps = {};
          this.roughMaps = {};
        }
      }
      if (this.particles && this.particles.rawBaseCount) {
        const scaled = Math.max(18, Math.floor(this.particles.rawBaseCount * QUALITY_PRESETS[q].particles));
        this.particles.count = Math.min(this.particles.allocatedCount || scaled, scaled);
        this.particles.baseCount = this.particles.count;
      }
      this.resize();
    }

    setFov(deg) {
      const target = (deg * Math.PI) / 180;
      if (Math.abs(target - this.fov) > 0.002) {
        this.fov = target;
        global.Math3D.Mat4.perspective(this.projMat, this.fov, this.canvas.width / Math.max(1, this.canvas.height), 0.1, 110);
      }
    }

    setBrightness(val) {
      this.brightness = Math.max(0.65, Math.min(1.55, Number(val) || 1.0));
    }

    setSanity(val) {
      this.sanity = Math.max(0.0, Math.min(1.0, Number(val)));
    }

    setFlashBurst(val) {
      this.flashBurst = Math.max(0.0, Math.min(1.0, Number(val) || 0));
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

    dispose() {
      this.clearScene();
      if (global.Textures && global.Textures.disposeMaterialLibrary && this.matLib) {
        global.Textures.disposeMaterialLibrary(this.gl, this.matLib);
      } else if (global.Textures && global.Textures.disposeTextures) {
        global.Textures.disposeTextures(this.gl, this.textures);
      }
      if (this.geos) {
        Object.keys(this.geos).forEach((k) => {
          const g = this.geos[k];
          this.gl.deleteBuffer(g.vbo);
          this.gl.deleteBuffer(g.nbo);
          this.gl.deleteBuffer(g.tbo);
          this.gl.deleteBuffer(g.ibo);
        });
      }
      if (this.prog) this.gl.deleteProgram(this.prog);
      if (this.pProg) this.gl.deleteProgram(this.pProg);
    }

    addMesh(opts) {
      const texName = opts.tex || 'white';
      const mats = global.Textures && global.Textures.MATERIALS;
      const meta = (mats && (mats[texName] || mats.default)) || { roughness: 0.58, metallic: 0.08 };
      const m = {
        geo: opts.geo || 'box',
        tex: texName,
        pos: opts.pos || [0, 0, 0],
        rot: opts.rot || [0, 0, 0],
        scale: opts.scale || [1, 1, 1],
        uvScale: opts.uvScale || [1, 1],
        color: opts.color || [1, 1, 1],
        emissive: opts.emissive || [0, 0, 0],
        alpha: opts.alpha !== undefined ? opts.alpha : 1,
        roughness: opts.roughness !== undefined ? opts.roughness : meta.roughness,
        metallic: opts.metallic !== undefined ? opts.metallic : meta.metallic,
        specPower: opts.specPower || 28,
        specStrength: opts.specStrength !== undefined ? opts.specStrength : 0.25,
        unlit: !!opts.unlit,
        additive: !!opts.additive,
        doubleSided: !!opts.doubleSided,
        keepVisible: !!opts.keepVisible,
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
      const count = Math.max(18, Math.floor(baseCount * QUALITY_PRESETS[this.quality].particles));
      this.particles = makeParticles(this.gl, count, bounds, baseCount);
    }

    render(time, dt, cam, flash) {
      if (this.contextLost) return;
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

      // Keep only the nearest lights with a bounded insertion pass.
      // This avoids sorting every nearby light on every frame when a chapter has many lights.
      const activeLights = this._lightPool;
      activeLights.length = 0;
      const maxActiveLights = Math.min(preset.maxLights, MAX_LIGHTS);
      for (let i = 0; i < this.lights.length; i++) {
        const l = this.lights[i];
        if (!l.enabled) continue;
        const dx = l.pos[0] - cam.x, dy = l.pos[1] - cam.y, dz = l.pos[2] - cam.z;
        const d2 = dx * dx + dy * dy + dz * dz;
        const maxR = l.range + 16;
        if (d2 >= maxR * maxR) continue;

        l._d2 = d2;
        let insertAt = activeLights.length;
        if (insertAt === maxActiveLights && d2 >= activeLights[insertAt - 1]._d2) continue;
        while (insertAt > 0 && activeLights[insertAt - 1]._d2 > d2) insertAt--;
        if (activeLights.length < maxActiveLights) activeLights.push(l);
        for (let j = activeLights.length - 1; j > insertAt; j--) {
          activeLights[j] = activeLights[j - 1];
        }
        activeLights[insertAt] = l;
      }
      const numLights = activeLights.length;

      for (let i = 0; i < numLights; i++) {
        const l = activeLights[i];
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
      gl.uniform1f(this.loc.uBrightness, this.brightness);
      gl.uniform1f(this.loc.uSanity, this.sanity);
      gl.uniform1f(this.loc.uFlashBurst, this.flashBurst);

      gl.uniform3f(this.loc.uFlashPos, flash.x, flash.y, flash.z);
      gl.uniform3f(this.loc.uFlashDir, flash.dx, flash.dy, flash.dz);
      gl.uniform1f(this.loc.uFlashIntensity, flash.intensity);
      gl.uniform1f(this.loc.uFlashRange, flash.range);

      gl.uniform1i(this.loc.uNumLights, numLights);
      gl.uniform3fv(this.loc.uLightPos, this.lPosBuf);
      gl.uniform3fv(this.loc.uLightColor, this.lColBuf);
      gl.uniform1fv(this.loc.uLightRange, this.lRngBuf);
      gl.uniform1i(this.loc.uTex, 0);
      gl.uniform1i(this.loc.uNormMap, 1);
      gl.uniform1i(this.loc.uRoughMap, 2);

      gl.enableVertexAttribArray(this.loc.aPos);
      gl.enableVertexAttribArray(this.loc.aNorm);
      gl.enableVertexAttribArray(this.loc.aUV);

      const transparent = this._transparentPool;
      transparent.length = 0;
      const cullDist2 = preset.cullDist * preset.cullDist;
      const useNorms = this.hasDeriv && this.quality !== 'LOW';
      const useRough = this.quality !== 'LOW';
      let lastGeo = null;
      let lastTex = null;
      let lastNorm = null;
      let lastRough = null;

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
        const normTex = (useNorms && !m.unlit && this.normalMaps) ? (this.normalMaps[m.tex] || null) : null;
        if (normTex !== lastNorm) {
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, normTex || tex);
          gl.activeTexture(gl.TEXTURE0);
          lastNorm = normTex;
        }
        const roughTex = (useRough && !m.unlit && this.roughMaps) ? (this.roughMaps[m.tex] || null) : null;
        if (roughTex !== lastRough) {
          gl.activeTexture(gl.TEXTURE2);
          gl.bindTexture(gl.TEXTURE_2D, roughTex || tex);
          gl.activeTexture(gl.TEXTURE0);
          lastRough = roughTex;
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
        gl.uniform1f(this.loc.uHasNorm, normTex ? 1.0 : 0.0);
        gl.uniform1f(this.loc.uHasRough, roughTex ? 1.0 : 0.0);
        gl.uniform1f(this.loc.uRoughness, m.roughness);
        gl.uniform1f(this.loc.uMetallic, m.metallic);
        gl.uniform3f(this.loc.uColor, m.color[0], m.color[1], m.color[2]);
        gl.uniform3f(this.loc.uEmissive, m.emissive[0], m.emissive[1], m.emissive[2]);
        gl.uniform1f(this.loc.uAlpha, m.alpha);
        gl.uniform1f(this.loc.uSpecPower, m.specPower);
        gl.uniform1f(this.loc.uSpecStrength, m.specStrength);
        gl.uniform1f(this.loc.uUnlit, m.unlit ? 1.0 : 0.0);

        gl.drawElements(gl.TRIANGLES, g.count, gl.UNSIGNED_SHORT, 0);
      };

      // Opaque pass with distance + camera-forward frustum rejection culling
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      for (let i = 0; i < this.meshes.length; i++) {
        const m = this.meshes[i];
        if (!m.visible) continue;
        if (!m.keepVisible) {
          const maxScale = Math.max(m.scale[0], m.scale[1], m.scale[2]);
          if (maxScale < 6.0) {
            const dx = m.pos[0] - cam.x;
            const dz = m.pos[2] - cam.z;
            const d2 = dx * dx + dz * dz;
            if (d2 > cullDist2) continue;
            // Cull small props cleanly behind the camera view frustum
            if (d2 > 14.0 && (dx * cam.fx + dz * cam.fz) < -maxScale * 1.4) continue;
          }
        }
        if (m.alpha < 0.99 || m.additive) { transparent.push(m); continue; }
        drawMesh(m);
      }

      // Transparent & Additive volumetric light-cone pass (sorted back-to-front)
      if (transparent.length > 0) {
        if (transparent.length > 1) {
          for (let i = 0; i < transparent.length; i++) {
            const m = transparent[i];
            const dx = m.pos[0] - cam.x, dy = m.pos[1] - cam.y, dz = m.pos[2] - cam.z;
            m._td2 = dx * dx + dy * dy + dz * dz;
          }
          transparent.sort((a, b) => b._td2 - a._td2);
        }
        gl.enable(gl.BLEND);
        gl.depthMask(false);
        for (let i = 0; i < transparent.length; i++) {
          const m = transparent[i];
          if (m.additive) gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
          else gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
          drawMesh(m);
        }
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
          if (pt.rain) {
            pt.positions[k] -= 0.45 * dt;
            if (pt.positions[k + 1] < b.minY) {
              pt.positions[k + 1] = b.maxY;
              pt.positions[k] = b.minX + Math.random() * (b.maxX - b.minX);
            }
          } else {
            pt.positions[k] += Math.sin(time * 0.7 + i) * 0.05 * dt;
            if (pt.positions[k + 1] > b.maxY) pt.positions[k + 1] = b.minY;
          }
        }
        gl.useProgram(this.pProg);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
        gl.depthMask(false);
        gl.uniformMatrix4fv(this.pLoc.uView, false, this.viewMat);
        gl.uniformMatrix4fv(this.pLoc.uProj, false, this.projMat);
        gl.uniform1f(this.pLoc.uSize, pt.size);
        gl.uniform3f(this.pLoc.uColor, pt.color[0], pt.color[1], pt.color[2]);
        gl.uniform1f(this.pLoc.uAlpha, pt.rain ? 0.56 : 0.36);

        gl.bindBuffer(gl.ARRAY_BUFFER, pt.vbo);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, pt.positions.subarray(0, pt.count * 3));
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
