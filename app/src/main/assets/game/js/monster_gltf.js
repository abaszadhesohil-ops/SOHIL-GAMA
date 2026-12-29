/* THE LAST STATION - animated GLB replacement for Subject 09 */
(function (global) {
  'use strict';

  let renderer = null;
  let scene = null;
  let camera = null;
  let modelRoot = null;
  let shadow = null;
  let redCore = null;
  let bones = Object.create(null);
  let ready = false;
  let failed = false;
  let lastWidth = 0;
  let lastHeight = 0;

  const canvas = document.getElementById('monster-canvas');
  const FORWARD_OFFSET = Math.PI;
  const vec = () => new THREE.Vector3();

  function resize() {
    if (!renderer || !canvas) return;
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    if (w === lastWidth && h === lastHeight) return;
    lastWidth = w;
    lastHeight = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function boneByPrefix(prefix) {
    const key = Object.keys(bones).find((name) => name.indexOf(prefix) === 0);
    return key ? bones[key] : null;
  }

  function addRotation(prefix, axis, amount) {
    const item = boneByPrefix(prefix);
    if (!item) return;
    item.node.rotation[axis] = item.rotation[axis] + amount;
  }

  function setBonePosition(prefix, axis, amount) {
    const item = boneByPrefix(prefix);
    if (!item) return;
    item.node.position[axis] = item.position[axis] + amount;
  }

  function cacheSkeleton(root) {
    bones = Object.create(null);
    root.traverse((node) => {
      if (!node.isBone) return;
      bones[node.name] = {
        node,
        rotation: node.rotation.clone(),
        position: node.position.clone()
      };
    });
  }

  function normalizeModel(root) {
    root.updateMatrixWorld(true);
    const sourceBox = new THREE.Box3().setFromObject(root);
    const sourceSize = sourceBox.getSize(vec());
    const height = Math.max(0.001, sourceSize.y);
    root.scale.multiplyScalar(1.92 / height);
    root.updateMatrixWorld(true);

    const scaledBox = new THREE.Box3().setFromObject(root);
    const center = scaledBox.getCenter(vec());
    root.position.x -= center.x;
    root.position.y -= scaledBox.min.y;
    root.position.z -= center.z;
    root.updateMatrixWorld(true);
  }

  function loadModel() {
    if (!global.THREE || !THREE.GLTFLoader) {
      failed = true;
      console.warn('[MonsterGLB] Three.js / GLTFLoader is unavailable.');
      return;
    }

    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: 'low-power',
      depth: true,
      stencil: false,
      preserveDrawingBuffer: false
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.setClearColor(0x000000, 0);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.autoClear = true;

    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x07101a, 18, 68);
    camera = new THREE.PerspectiveCamera(66, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 110);
    scene.add(new THREE.AmbientLight(0x9ba9bd, 1.35));

    const keyLight = new THREE.DirectionalLight(0x9db5d2, 1.25);
    keyLight.position.set(-4, 8, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x8c2630, 0.8);
    rimLight.position.set(3, 3, -4);
    scene.add(rimLight);

    shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.78, 28),
      new THREE.MeshBasicMaterial({
        color: 0x020407,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
        side: THREE.DoubleSide
      })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.025;
    scene.add(shadow);

    redCore = new THREE.PointLight(0xff2117, 2.2, 5.2, 2);
    redCore.position.set(0, 1.55, 0.1);
    scene.add(redCore);

    const loader = new THREE.GLTFLoader();
    loader.load(
      'models/horror_monster.glb',
      (gltf) => {
        modelRoot = gltf.scene;
        modelRoot.traverse((node) => {
          if (!node.isMesh) return;
          node.frustumCulled = true;
          if (Array.isArray(node.material)) {
            node.material.forEach((m) => { if (m) m.side = THREE.DoubleSide; });
          } else if (node.material) {
            node.material.side = THREE.DoubleSide;
          }
        });
        normalizeModel(modelRoot);
        cacheSkeleton(modelRoot);
        scene.add(modelRoot);
        ready = true;
        canvas.style.display = 'none';
        console.info('[MonsterGLB] Subject 09 GLB loaded; skeletal procedural animation ready.', {
          meshes: gltf.scene.children.length,
          bones: Object.keys(bones).length,
          sourceClips: gltf.animations ? gltf.animations.length : 0
        });
      },
      undefined,
      (error) => {
        failed = true;
        console.error('[MonsterGLB] Could not load models/horror_monster.glb', error);
      }
    );

    resize();
    window.addEventListener('resize', resize, { passive: true });
  }

  function prepare(enemy) {
    if (!ready || !enemy || !enemy.active) return;
    if (enemy.parts) {
      Object.keys(enemy.parts).forEach((key) => {
        const part = enemy.parts[key];
        if (part) part.visible = false;
      });
    }
    if (enemy.shadowBlob) enemy.shadowBlob.visible = false;
  }

  function animateSkeleton(enemy, time, distance) {
    const moving = (enemy.curSpeed || 0) > 0.28;
    const chasing = enemy.state === 'CHASE';
    const gait = moving ? Math.min(1, (enemy.curSpeed || 0) / (chasing ? 3.6 : 2.8)) : 0;
    const phase = time * (chasing ? 9.0 : 6.2);
    const swing = Math.sin(phase) * gait;

    addRotation('Thigh.L_03', 'x', swing * 0.42);
    addRotation('Thigh.R_015', 'x', -swing * 0.42);
    addRotation('Calf.L_04', 'x', Math.max(0, -swing) * 0.58);
    addRotation('Calf.R_016', 'x', Math.max(0, swing) * 0.58);

    addRotation('Bicep_034', 'x', -swing * 0.24);
    addRotation('Arm_049', 'x', swing * 0.30);
    addRotation('Shoulder.L_033', 'z', Math.sin(time * 1.7) * 0.035);
    addRotation('Shoulder.R_048', 'z', -Math.sin(time * 1.7) * 0.04);

    const attack = chasing && distance < 3.4 ? 1 : 0;
    addRotation('Arm_049', 'z', attack * (0.25 + Math.sin(time * 13.5) * 0.48));
    addRotation('Bicep_034', 'z', -attack * (0.18 + Math.max(0, Math.sin(time * 13.5)) * 0.32));
    addRotation('Spine.003_030', 'x', Math.sin(time * 1.8) * 0.025 - attack * 0.10);
    addRotation('Spine_027', 'z', Math.sin(time * 1.45) * 0.022 + attack * Math.sin(time * 13.5) * 0.07);
    setBonePosition('Hips_01', 'y', Math.abs(Math.sin(phase)) * 0.045 * gait + Math.sin(time * 1.55) * 0.012);
  }

  function render(cam, enemy, dt, time, player, colliders, engine) {
    if (document.hidden) { hide(); return; }
    if (!ready || !renderer || !enemy || !enemy.active || !player) {
      hide();
      return;
    }

    const dx = player.x - enemy.pos.x;
    const dz = player.z - enemy.pos.z;
    const distance = Math.hypot(dx, dz);
    if (distance > 42) {
      hide();
      return;
    }

    const visible = !player.hidden && global.Math3D && global.Math3D.hasLineOfSight
      ? global.Math3D.hasLineOfSight(enemy.pos.x, 1.05, enemy.pos.z, player.x, player.y + 1.15, player.z, colliders || [])
      : !player.hidden;

    if (!visible) {
      hide();
      return;
    }

    resize();
    canvas.style.display = 'block';
    camera.position.set(cam.x, cam.y, cam.z);
    camera.lookAt(cam.x + cam.fx, cam.y + cam.fy, cam.z + cam.fz);
    if (engine && Number.isFinite(engine.fov)) {
      camera.fov = engine.fov * 180 / Math.PI;
      camera.updateProjectionMatrix();
    }

    modelRoot.position.x = enemy.pos.x;
    modelRoot.position.y = enemy.pos.y || 0;
    modelRoot.position.z = enemy.pos.z;
    modelRoot.rotation.y = enemy.yaw + FORWARD_OFFSET;

    shadow.position.x = enemy.pos.x;
    shadow.position.z = enemy.pos.z;
    redCore.position.set(enemy.pos.x, (enemy.pos.y || 0) + 1.52, enemy.pos.z);
    animateSkeleton(enemy, time, distance);

    renderer.render(scene, camera);
  }

  function hide() {
    if (canvas) canvas.style.display = 'none';
  }

  function init() {
    if (!canvas || failed || renderer) return;
    try {
      loadModel();
    } catch (error) {
      failed = true;
      console.error('[MonsterGLB] Initialization failed; procedural fallback remains active.', error);
    }
  }

  global.MonsterGLB = { init, prepare, render, hide, get ready() { return ready; } };
})(window);
