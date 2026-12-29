/* ==========================================================================
   Travel to Mangistau — Real 3D Toyota Land Cruiser Prado 120 (J120)
   - Real Prado J120 GLB (meshopt-compressed, CC-BY-4.0 by DEMON_SCARY1235)
   - Creased showroom PBR paint + PMREM studio reflections + clear headlights
   - 4 Matched Prado 6-Spoke Alloy Wheels with sculpted All-Terrain tires
   - Outward-opening 4 Real Doors (+ glass & mirrors), Lifted Hood, Side-Hinged Tailgate
   - Expedition Kit: Steel Bullbar + Amber Fogs, Safari Snorkel, Roof Box,
     Red Recovery Boards, Starlink, Roof LED Bar, Deployable 2.4m Side Awning, KZ Plates
   - Real Recorded 4×4 Engine Audio (Start, Seamless Idle Loop, Dynamic Rev, Shut-Off)
   - Direct Touch/Click Raycasting on every interactive part
   ========================================================================== */

import * as THREE from '../vendor/three.module.min.js';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import { MeshoptDecoder } from '../vendor/meshopt_decoder.module.js';
import { toCreasedNormals } from '../vendor/BufferGeometryUtils.js';

const MODEL_URL = '/assets/models/prado-120.glb';
const AUDIO_URLS = {
  start: '/assets/audio/engine-start.mp3',
  idle: '/assets/audio/engine-idle.mp3',
  stop: '/assets/audio/engine-stop.mp3',
};

const FEATURE_INFO = {
  overview: {
    tag: 'Toyota Land Cruiser Prado 120 · 4×4',
    title: 'Built for the Ustyurt Plateau',
    text: 'Drag to orbit 360° or tap directly on the doors, hood, tailgate, awning, or headlights to inspect. Start the engine to hear real 4×4 ignition, idle, and throttle rev.',
  },
  doors: {
    tag: 'Cabin · Max 4 Guests',
    title: 'Air-Conditioned Comfort for Four',
    text: 'All four doors swing open outward to reveal a spacious 4-guest cabin with contoured seats, AC vents, USB/220V power, and panoramic window views for every traveler.',
  },
  hood: {
    tag: '4.0L V6 · Off-Road Prep',
    title: '1GR-FE Engine Bay & Safari Snorkel',
    text: 'Expedition-prepped Land Cruiser breathing clean steppe air through a raised Safari snorkel, backed by an auxiliary battery, radiator shroud, and heavy steel bullbar.',
  },
  trunk: {
    tag: 'Field Camp & Kitchen',
    title: 'Self-Contained Desert Base',
    text: 'Side-hinged Prado tailgate swings open with the full-size rear spare to reveal dual camp drawers, 12V fridge, wind-sheltered tents, warm sleeping bags & fresh water.',
  },
  awning: {
    tag: 'Desert Shade · Camp Setup',
    title: '2.4m Roll-Out Side Awning',
    text: 'Deploys in seconds with telescopic aluminum poles for instant desert shade during field lunches in Bozzhyra, Kyzylkup, and Tuzbair.',
  },
  roof: {
    tag: 'Plus Package · Connectivity',
    title: 'Roof Box, Sand Tracks & Starlink',
    text: 'Aerodynamic roof cargo box, canyon-red recovery sand tracks, full-width LED trail bar, and high-speed Starlink satellite internet mounted on factory Prado rails.',
  },
  lights: {
    tag: 'Dusk & Night Trail',
    title: 'Headlights, Amber Fogs & Roof LED Bar',
    text: 'Factory Prado headlamps and dual amber bullbar fog lamps cut cleanly through steppe dust, backed by a high-output roof LED bar for wild desert camps after sunset.',
  },
  engine: {
    tag: '4×4 Engine Running · 720 RPM',
    title: 'Engine Started — Ready for the Track',
    text: 'Listen to the real recorded Toyota 4×4 ignition and idle, watch the cooling fan spin under the hood and exhaust rise from the tailpipe. Hit “Rev Gas” to hear it roar.',
  },
};

/* ==========================================================================
   Real Sample-Based 4×4 Engine Audio (Start -> Seamless Idle Loop -> Rev -> Stop)
   ========================================================================== */
class RealEngineAudio {
  constructor() {
    this.ctx = null;
    this.buffers = null;
    this.loadPromise = null;
    this.running = false;
    this.rpm = 0;
    this.targetRpm = 0;
    this.startSrc = null;
    this.idleSrc = null;
    this.startGain = null;
    this.idleGain = null;
    this.filter = null;
    this.master = null;
    this.startToken = 0;
  }

  ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  preload() {
    if (this.loadPromise) return this.loadPromise;
    this.loadPromise = (async () => {
      const entries = await Promise.all(
        Object.entries(AUDIO_URLS).map(async ([k, url]) => {
          const res = await fetch(url);
          if (!res.ok) throw new Error(`Audio HTTP ${res.status}`);
          return [k, await res.arrayBuffer()];
        })
      );
      this.rawArrays = Object.fromEntries(entries);
    })().catch(() => {
      this.loadPromise = null;
    });
    return this.loadPromise;
  }

  async ensureBuffers(ctx) {
    if (this.buffers) return this.buffers;
    await this.preload();
    if (!this.rawArrays) return null;
    const decoded = {};
    for (const [k, arr] of Object.entries(this.rawArrays)) {
      decoded[k] = await ctx.decodeAudioData(arr.slice(0));
    }
    this.buffers = decoded;
    return decoded;
  }

  async start() {
    const ctx = this.ensureCtx();
    if (!ctx || this.running) return;
    this.running = true;
    const token = ++this.startToken;
    this.rpm = 1450;
    this.targetRpm = 720;

    const buffers = await this.ensureBuffers(ctx);
    if (!buffers || !this.running || token !== this.startToken) return;
    if (ctx.state === 'suspended') await ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.88, now);
    master.connect(ctx.destination);

    // Dynamic lowpass lets revving open up high-frequency exhaust bark naturally
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.Q.setValueAtTime(0.9, now);
    filter.connect(master);

    // 1. Real crank + ignition clip
    const startSrc = ctx.createBufferSource();
    startSrc.buffer = buffers.start;
    const startGain = ctx.createGain();
    startGain.gain.setValueAtTime(0.95, now);
    // Crossfade out smoothly into the seamless idle loop at t = 3.15s..3.95s
    const fadeStart = now + Math.max(0.5, buffers.start.duration - 0.95);
    const fadeEnd = now + Math.max(1.1, buffers.start.duration - 0.15);
    startGain.gain.setValueAtTime(0.95, fadeStart);
    startGain.gain.linearRampToValueAtTime(0.0001, fadeEnd);
    startSrc.connect(startGain).connect(filter);
    startSrc.start(now);

    // 2. Seamless looping real idle (loopStart=0.3s, loopEnd=7.3s)
    const idleSrc = ctx.createBufferSource();
    idleSrc.buffer = buffers.idle;
    idleSrc.loop = true;
    idleSrc.loopStart = 0.3;
    idleSrc.loopEnd = Math.min(7.3, buffers.idle.duration - 0.25);
    idleSrc.playbackRate.setValueAtTime(1.0, now);

    const idleGain = ctx.createGain();
    idleGain.gain.setValueAtTime(0.0001, now);
    idleGain.gain.setValueAtTime(0.0001, fadeStart);
    idleGain.gain.linearRampToValueAtTime(0.82, fadeEnd);
    idleSrc.connect(idleGain).connect(filter);
    idleSrc.start(fadeStart, 0.3);

    this.startSrc = startSrc;
    this.idleSrc = idleSrc;
    this.startGain = startGain;
    this.idleGain = idleGain;
    this.filter = filter;
    this.master = master;
  }

  rev() {
    if (!this.running || !this.ctx) return;
    this.rpm = Math.min(3400, Math.max(1500, this.rpm) + 1650);
    this.targetRpm = 720;
    const now = this.ctx.currentTime;

    if (this.idleSrc && this.idleGain) {
      // Ensure idle layer is audible if user revs right after ignition
      this.idleGain.gain.cancelScheduledValues(now);
      this.idleGain.gain.setValueAtTime(Math.max(0.55, this.idleGain.gain.value), now);
      this.idleGain.gain.linearRampToValueAtTime(1.08, now + 0.18);
      this.idleGain.gain.exponentialRampToValueAtTime(0.82, now + 1.35);

      this.idleSrc.playbackRate.cancelScheduledValues(now);
      this.idleSrc.playbackRate.setValueAtTime(this.idleSrc.playbackRate.value, now);
      this.idleSrc.playbackRate.linearRampToValueAtTime(1.78, now + 0.26);
      this.idleSrc.playbackRate.exponentialRampToValueAtTime(1.0, now + 1.45);
    }
    if (this.filter) {
      this.filter.frequency.cancelScheduledValues(now);
      this.filter.frequency.setValueAtTime(this.filter.frequency.value, now);
      this.filter.frequency.linearRampToValueAtTime(5200, now + 0.22);
      this.filter.frequency.exponentialRampToValueAtTime(2200, now + 1.35);
    }
  }

  update(dt) {
    if (!this.running) return;
    this.rpm += (this.targetRpm - this.rpm) * Math.min(1, dt * 2.8);
  }

  stop() {
    if (!this.running) return;
    this.running = false;
    this.startToken++;
    this.rpm = 0;
    this.targetRpm = 0;

    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;

    const oldStart = this.startSrc;
    const oldIdle = this.idleSrc;
    const oldMaster = this.master;

    try {
      if (oldMaster) {
        oldMaster.gain.cancelScheduledValues(now);
        oldMaster.gain.setValueAtTime(Math.max(0.001, oldMaster.gain.value), now);
        oldMaster.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      }
      setTimeout(() => {
        try {
          oldStart?.stop();
          oldIdle?.stop();
        } catch {}
      }, 260);

      // Play real mechanical engine shut-off clip
      if (this.buffers?.stop) {
        const stopSrc = ctx.createBufferSource();
        stopSrc.buffer = this.buffers.stop;
        const stopGain = ctx.createGain();
        stopGain.gain.setValueAtTime(0.82, now);
        stopSrc.connect(stopGain).connect(ctx.destination);
        stopSrc.start(now);
      }
    } catch {}

    this.startSrc = null;
    this.idleSrc = null;
    this.startGain = null;
    this.idleGain = null;
    this.filter = null;
    this.master = null;
  }
}

/* ==========================================================================
   Procedural Studio PMREM Environment Map (Showroom Paint Reflections)
   ========================================================================== */
function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x1a1714);

  const topBox = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 7),
    new THREE.MeshBasicMaterial({ color: 0xfff8ee, side: THREE.DoubleSide })
  );
  topBox.position.set(0, 7.5, 0);
  topBox.rotation.x = Math.PI / 2;
  envScene.add(topBox);

  const warmStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 4),
    new THREE.MeshBasicMaterial({ color: 0xffc082, side: THREE.DoubleSide })
  );
  warmStrip.position.set(8.5, 2.5, 5);
  warmStrip.lookAt(0, 1, 0);
  envScene.add(warmStrip);

  const coolStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 4.5),
    new THREE.MeshBasicMaterial({ color: 0x99c2e4, side: THREE.DoubleSide })
  );
  coolStrip.position.set(-8.5, 3.6, -5);
  coolStrip.lookAt(0, 1, 0);
  envScene.add(coolStrip);

  const groundRefl = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshBasicMaterial({ color: 0x3b2c1d, side: THREE.DoubleSide })
  );
  groundRefl.position.set(0, -1.5, 0);
  groundRefl.rotation.x = -Math.PI / 2;
  envScene.add(groundRefl);

  const tex = pmrem.fromScene(envScene, 0.04).texture;
  pmrem.dispose();
  return tex;
}

/* ==========================================================================
   Textures & Geometry Helpers
   ========================================================================== */
function makePlateTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#f8f9fa';
  g.fillRect(0, 0, 512, 128);
  g.strokeStyle = '#111214';
  g.lineWidth = 8;
  g.strokeRect(4, 4, 504, 120);
  g.fillStyle = '#00a1de';
  g.fillRect(14, 16, 44, 26);
  g.fillStyle = '#f5c71a';
  g.beginPath();
  g.arc(36, 29, 7, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#111214';
  g.font = 'bold 28px sans-serif';
  g.fillText('KZ', 16, 98);
  g.font = 'bold 72px sans-serif';
  g.fillText('543 KBA', 78, 92);
  g.fillRect(398, 12, 5, 104);
  g.font = 'bold 68px sans-serif';
  g.fillText('12', 416, 92);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeEngineLabelTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#1d1f23';
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = '#525760';
  g.lineWidth = 6;
  g.strokeRect(10, 10, 492, 236);
  g.fillStyle = '#e5e7eb';
  g.font = 'bold 58px sans-serif';
  g.textAlign = 'center';
  g.fillText('V6 4.0L', 256, 118);
  g.fillStyle = '#e4572e';
  g.font = 'bold 34px sans-serif';
  g.fillText('TOYOTA · 1GR-FE', 256, 182);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function roundedBox(w, h, d, r = 0.04, bevel = 0.015) {
  const shape = new THREE.Shape();
  const hw = Math.max(0.01, w / 2 - bevel);
  const hh = Math.max(0.01, h / 2 - bevel);
  const rr = Math.min(r, hw * 0.45, hh * 0.45);
  shape.moveTo(-hw + rr, -hh);
  shape.lineTo(hw - rr, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + rr);
  shape.lineTo(hw, hh - rr);
  shape.quadraticCurveTo(hw, hh, hw - rr, hh);
  shape.lineTo(-hw + rr, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - rr);
  shape.lineTo(-hw, -hh + rr);
  shape.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.005, d - bevel * 2),
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
    curveSegments: 8,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

function addRounded(parent, w, h, d, r, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(roundedBox(w, h, d, r, Math.min(r * 0.45, 0.02)), mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function addTube(parent, pts, radius, mat) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const geo = new THREE.TubeGeometry(curve, 24, radius, 10, false);
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  parent.add(m);
  return m;
}

function createAllTerrainTireGeometry(outerR = 0.393, innerR = 0.224, width = 0.265) {
  const hw = width / 2;
  const pts = [
    new THREE.Vector2(innerR, -hw + 0.018),
    new THREE.Vector2(innerR + 0.03, -hw),
    new THREE.Vector2(outerR - 0.055, -hw - 0.012),
    new THREE.Vector2(outerR - 0.015, -hw + 0.01),
    new THREE.Vector2(outerR, -hw + 0.038),
    new THREE.Vector2(outerR, hw - 0.038),
    new THREE.Vector2(outerR - 0.015, hw - 0.01),
    new THREE.Vector2(outerR - 0.055, hw + 0.012),
    new THREE.Vector2(innerR + 0.03, hw),
    new THREE.Vector2(innerR, hw - 0.018),
  ];
  const geo = new THREE.LatheGeometry(pts, 40);
  geo.rotateZ(Math.PI / 2);
  return geo;
}

function tagInteractive(obj, action) {
  if (!obj) return;
  obj.userData.action = action;
  obj.traverse((child) => {
    child.userData.action = action;
  });
}

/**
 * Reparents one or more scene objects into a new hinge pivot placed at (px, py, pz)
 * inside `parentGroup`, preserving exact world transforms without drift.
 */
function createHingePivot(parentGroup, px, py, pz, nodes) {
  const pivot = new THREE.Group();
  pivot.position.set(px, py, pz);
  parentGroup.add(pivot);
  parentGroup.updateMatrixWorld(true);
  for (const n of nodes) {
    if (n) pivot.attach(n);
  }
  return pivot;
}

/* ==========================================================================
   Main 3D Inspector Entrypoint
   ========================================================================== */
export function initPrado3D(containerOrId) {
  const container =
    typeof containerOrId === 'string' ? document.getElementById(containerOrId) : containerOrId;
  if (!container || container.dataset.pradoInit === '1') return;
  container.dataset.pradoInit = '1';

  const width = container.clientWidth || 720;
  const height = container.clientHeight || 460;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    container.innerHTML =
      '<div class="rig-fallback">3D preview requires WebGL. Use a modern browser to explore our Land Cruiser Prado 120.</div>';
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'none';
  renderer.domElement.style.cursor = 'grab';
  container.prepend(renderer.domElement);

  // Sleek loading progress badge while real Prado GLB streams in
  const loaderEl = document.createElement('div');
  loaderEl.className = 'rig-loader';
  loaderEl.setAttribute('role', 'status');
  loaderEl.innerHTML =
    '<span class="rig-loader__dot"></span><span class="rig-loader__text">Loading Prado 120 3D…</span>';
  container.appendChild(loaderEl);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x11100e);
  scene.fog = new THREE.Fog(0x11100e, 14, 28);
  scene.environment = createStudioEnvironment(renderer);

  const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 60);
  camera.position.set(3.95, 1.82, 4.45);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.enablePan = false;
  controls.minDistance = 3.1;
  controls.maxDistance = 10.5;
  controls.minPolarAngle = 0.2;
  controls.maxPolarAngle = Math.PI / 2 - 0.04;
  controls.target.set(0, 1.0, 0);
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.42;

  let cameraTween = null;
  controls.addEventListener('start', () => {
    controls.autoRotate = false;
    cameraTween = null;
  });

  /* Lighting: Mangystau Golden-Hour Studio */
  scene.add(new THREE.HemisphereLight(0xfff5e4, 0x3b2c1d, 0.85));

  const sunKey = new THREE.DirectionalLight(0xfff1d6, 2.25);
  sunKey.position.set(6.5, 9.5, 6.0);
  sunKey.castShadow = true;
  sunKey.shadow.mapSize.set(2048, 2048);
  sunKey.shadow.camera.near = 2;
  sunKey.shadow.camera.far = 24;
  sunKey.shadow.camera.left = -4.5;
  sunKey.shadow.camera.right = 4.5;
  sunKey.shadow.camera.top = 4.5;
  sunKey.shadow.camera.bottom = -4.5;
  sunKey.shadow.bias = -0.0005;
  scene.add(sunKey);

  const canyonRim = new THREE.DirectionalLight(0xe4572e, 0.82);
  canyonRim.position.set(-6.5, 3.2, -5.0);
  scene.add(canyonRim);

  const skyFill = new THREE.DirectionalLight(0x9bc4e8, 0.55);
  skyFill.position.set(-5.0, 6.0, 4.5);
  scene.add(skyFill);

  /* Desert Turntable Plinth */
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 4.65, 0.14, 64),
    new THREE.MeshStandardMaterial({ color: 0x262018, roughness: 0.94, metalness: 0.02 })
  );
  plinth.position.y = -0.07;
  plinth.receiveShadow = true;
  scene.add(plinth);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(4.32, 4.4, 64),
    new THREE.MeshBasicMaterial({ color: 0xe4572e, transparent: true, opacity: 0.42 })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.004;
  scene.add(ring);

  const groundPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 46),
    new THREE.MeshStandardMaterial({ color: 0x11100e, roughness: 1 })
  );
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.position.y = -0.14;
  scene.add(groundPlane);

  /* Shared Automotive Materials */
  const mats = {
    paint: new THREE.MeshPhysicalMaterial({
      color: 0xf4f3ee,
      roughness: 0.21,
      metalness: 0.09,
      clearcoat: 0.95,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.25,
      side: THREE.DoubleSide,
    }),
    roofBoxWhite: new THREE.MeshPhysicalMaterial({
      color: 0xf0eee8,
      roughness: 0.18,
      metalness: 0.06,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
    }),
    bullbarBlack: new THREE.MeshStandardMaterial({
      color: 0x16171a,
      roughness: 0.56,
      metalness: 0.35,
      side: THREE.DoubleSide,
    }),
    trimBlack: new THREE.MeshStandardMaterial({
      color: 0x1b1d20,
      roughness: 0.78,
      metalness: 0.08,
      side: THREE.DoubleSide,
    }),
    interiorDark: new THREE.MeshStandardMaterial({
      color: 0x202226,
      roughness: 0.85,
      metalness: 0.04,
      side: THREE.DoubleSide,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xdce1e7,
      roughness: 0.13,
      metalness: 0.92,
      envMapIntensity: 1.35,
      side: THREE.DoubleSide,
    }),
    alloy: new THREE.MeshStandardMaterial({
      color: 0xcbd0d6,
      roughness: 0.25,
      metalness: 0.82,
      envMapIntensity: 1.15,
      side: THREE.DoubleSide,
    }),
    stepAlu: new THREE.MeshStandardMaterial({
      color: 0x8a8f96,
      roughness: 0.38,
      metalness: 0.62,
      side: THREE.DoubleSide,
    }),
    rubber: new THREE.MeshStandardMaterial({
      color: 0x18191b,
      roughness: 0.92,
      metalness: 0.03,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x0c1419,
      roughness: 0.06,
      metalness: 0.12,
      transparent: true,
      opacity: 0.78,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.45,
      side: THREE.DoubleSide,
    }),
    clearLens: new THREE.MeshPhysicalMaterial({
      color: 0xf4f9ff,
      roughness: 0.04,
      metalness: 0.06,
      transparent: true,
      opacity: 0.22,
      clearcoat: 1.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    headlightEmissive: new THREE.MeshStandardMaterial({
      color: 0xf4f6f9,
      emissive: 0xfff0cc,
      emissiveIntensity: 0.2,
      roughness: 0.14,
      metalness: 0.85,
      side: THREE.DoubleSide,
    }),
    tailRed: new THREE.MeshStandardMaterial({
      color: 0xb81818,
      emissive: 0xdc2626,
      emissiveIntensity: 0.28,
      roughness: 0.16,
      metalness: 0.08,
      side: THREE.DoubleSide,
    }),
    tailAmber: new THREE.MeshStandardMaterial({
      color: 0xd98a1e,
      emissive: 0xd97706,
      emissiveIntensity: 0.15,
      roughness: 0.18,
      metalness: 0.08,
      side: THREE.DoubleSide,
    }),
    amberFog: new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.45,
      roughness: 0.2,
    }),
    ledBar: new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xeef6ff,
      emissiveIntensity: 0.18,
      roughness: 0.18,
    }),
    redGear: new THREE.MeshStandardMaterial({
      color: 0xd9381e,
      roughness: 0.42,
      metalness: 0.08,
    }),
    sandCanvas: new THREE.MeshStandardMaterial({
      color: 0xcab087,
      roughness: 0.88,
      side: THREE.DoubleSide,
    }),
    fridgeWhite: new THREE.MeshStandardMaterial({
      color: 0xd6d3cd,
      roughness: 0.48,
      metalness: 0.15,
    }),
    waterCan: new THREE.MeshStandardMaterial({
      color: 0xe09f2d,
      roughness: 0.48,
    }),
    drawerWood: new THREE.MeshStandardMaterial({
      color: 0x2c2825,
      roughness: 0.82,
    }),
    plate: new THREE.MeshStandardMaterial({
      map: makePlateTexture(),
      roughness: 0.35,
      metalness: 0.1,
    }),
    engineLabel: new THREE.MeshStandardMaterial({
      map: makeEngineLabelTexture(),
      roughness: 0.42,
      metalness: 0.22,
    }),
  };

  /* Root Hierarchy */
  const carRoot = new THREE.Group();
  scene.add(carRoot);

  // `body` vibrates subtly when engine runs; wheels stay planted on plinth
  const body = new THREE.Group();
  carRoot.add(body);

  const wheelsGroup = new THREE.Group();
  carRoot.add(wheelsGroup);

  // Articulated pivot references (populated once GLB loads)
  let doorFL = null;
  let doorRL = null;
  let doorFR = null;
  let doorRR = null;
  let hoodPivot = null;
  let trunkPivot = null;
  const fanGroup = new THREE.Group();

  /* ==========================================================================
     Expedition Accessories + Under-Hood Fan + Camp Drawers (Attached to `body`)
     ========================================================================== */

  // 1. Dark Undercarriage & Inner Wheel-Arch Tubs (encloses rear/front arches cleanly)
  const underChassis = new THREE.Mesh(
    new THREE.BoxGeometry(1.52, 0.12, 3.85),
    mats.bullbarBlack
  );
  underChassis.position.set(0, 0.36, 0.02);
  underChassis.castShadow = true;
  body.add(underChassis);

  const archTubGeo = new THREE.CylinderGeometry(0.47, 0.47, 0.36, 24, 1, false, 0, Math.PI);
  archTubGeo.rotateZ(Math.PI / 2);
  [
    [0.72, 0.41, 1.545],
    [-0.72, 0.41, 1.545],
    [0.72, 0.41, -1.239],
    [-0.72, 0.41, -1.239],
  ].forEach(([x, y, z]) => {
    const tub = new THREE.Mesh(archTubGeo, mats.trimBlack);
    tub.position.set(x, y, z);
    body.add(tub);
  });

  // 2. Matte-Black Steel Expedition Bullbar + Amber Fog Lamps + Recovery Shackles + Front Plate
  const bullbarGroup = new THREE.Group();
  body.add(bullbarGroup);
  // Central low steel bumper bar (hugs below the chrome Toyota grille)
  addRounded(bullbarGroup, 1.66, 0.18, 0.14, 0.04, mats.bullbarBlack, 0, 0.56, 2.41);
  addRounded(bullbarGroup, 1.12, 0.1, 0.12, 0.03, mats.bullbarBlack, 0, 0.44, 2.38);
  // Subtle lower skid plate
  const skid = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.035, 0.42), mats.stepAlu);
  skid.position.set(0, 0.38, 2.22);
  skid.rotation.x = 0.32;
  bullbarGroup.add(skid);
  // Tubular A-bar loop in front of grille (kept clean so Toyota badge shines through!)
  addTube(
    bullbarGroup,
    [
      [-0.44, 0.62, 2.45],
      [-0.36, 0.94, 2.45],
      [0, 0.97, 2.46],
      [0.36, 0.94, 2.45],
      [0.44, 0.62, 2.45],
    ],
    0.028,
    mats.bullbarBlack
  );
  // Wing protection loops
  [-1, 1].forEach((side) => {
    addTube(
      bullbarGroup,
      [
        [side * 0.44, 0.62, 2.45],
        [side * 0.78, 0.62, 2.39],
        [side * 0.87, 0.61, 2.18],
      ],
      0.022,
      mats.bullbarBlack
    );
    // Red steel recovery shackles
    addRounded(bullbarGroup, 0.055, 0.095, 0.055, 0.014, mats.redGear, side * 0.36, 0.47, 2.46);
    // Dual Amber Round Off-Road Fog Lamps
    const housing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.088, 0.088, 0.065, 22),
      mats.bullbarBlack
    );
    housing.rotation.x = Math.PI / 2;
    housing.position.set(side * 0.25, 0.75, 2.46);
    bullbarGroup.add(housing);
    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.074, 0.074, 0.02, 22),
      mats.amberFog
    );
    lens.rotation.x = Math.PI / 2;
    lens.position.set(side * 0.25, 0.75, 2.495);
    bullbarGroup.add(lens);
  });
  // Front Kazakhstan Plate (KZ 543 KBA 12)
  const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.115, 0.012), mats.plate);
  frontPlate.position.set(0, 0.56, 2.485);
  bullbarGroup.add(frontPlate);
  tagInteractive(bullbarGroup, 'lights');

  // 3. Raised Black Safari Snorkel along Passenger (-X) Fender & A-Pillar
  const snorkelGroup = new THREE.Group();
  body.add(snorkelGroup);
  addTube(
    snorkelGroup,
    [
      [-0.935, 1.07, 1.38],
      [-0.945, 1.15, 1.02],
      [-0.92, 1.24, 0.82],
      [-0.84, 1.52, 0.62],
      [-0.78, 1.78, 0.48],
    ],
    0.044,
    mats.bullbarBlack
  );
  addRounded(snorkelGroup, 0.105, 0.125, 0.15, 0.025, mats.bullbarBlack, -0.78, 1.82, 0.52);
  tagInteractive(snorkelGroup, 'hood');

  // 4. Under-Hood V6 4.0L Engine Cover + Spinning Cooling Fan + Battery (augments real engine_bay)
  const engineAug = new THREE.Group();
  body.add(engineAug);
  const engCover = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.05, 0.48), mats.engineLabel);
  engCover.position.set(0.03, 1.11, 1.54);
  engineAug.add(engCover);
  // Expedition battery & air intake box
  addRounded(engineAug, 0.22, 0.18, 0.28, 0.02, mats.trimBlack, 0.48, 1.02, 1.62);
  addRounded(engineAug, 0.05, 0.03, 0.05, 0.008, mats.redGear, 0.53, 1.12, 1.54);
  addRounded(engineAug, 0.24, 0.17, 0.28, 0.02, mats.bullbarBlack, -0.46, 1.02, 1.52);
  // Spinning cooling fan behind radiator
  fanGroup.position.set(0, 0.94, 1.94);
  engineAug.add(fanGroup);
  const fanHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.048, 0.045, 16),
    mats.alloy
  );
  fanHub.rotation.x = Math.PI / 2;
  fanGroup.add(fanHub);
  for (let i = 0; i < 6; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.18, 0.012), mats.bullbarBlack);
    const ang = (i / 6) * Math.PI * 2;
    blade.position.set(Math.cos(ang) * 0.105, Math.sin(ang) * 0.105, 0);
    blade.rotation.z = ang + 0.35;
    fanGroup.add(blade);
  }
  tagInteractive(engineAug, 'engine');

  // 5. Rear Cargo Bay Camp Setup (revealed when real side-hinged tailgate opens!)
  const campCargo = new THREE.Group();
  body.add(campCargo);
  // Dual heavy-duty expedition drawers
  addRounded(campCargo, 1.18, 0.25, 0.82, 0.02, mats.drawerWood, 0, 0.86, -1.42);
  addRounded(campCargo, 0.54, 0.19, 0.04, 0.01, mats.trimBlack, -0.29, 0.86, -1.84);
  addRounded(campCargo, 0.54, 0.19, 0.04, 0.01, mats.trimBlack, 0.29, 0.86, -1.84);
  addRounded(campCargo, 0.14, 0.026, 0.03, 0.006, mats.alloy, -0.29, 0.88, -1.87);
  addRounded(campCargo, 0.14, 0.026, 0.03, 0.006, mats.alloy, 0.29, 0.88, -1.87);
  // 12V Expedition Fridge on left drawer
  addRounded(campCargo, 0.44, 0.36, 0.62, 0.03, mats.fridgeWhite, -0.32, 1.17, -1.44);
  addRounded(campCargo, 0.45, 0.045, 0.63, 0.015, mats.bullbarBlack, -0.32, 1.35, -1.44);
  // Rolled desert tents + 20L water jerrycan on right drawer
  const tentRoll = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.54, 16),
    mats.sandCanvas
  );
  tentRoll.rotation.x = Math.PI / 2;
  tentRoll.position.set(0.24, 1.09, -1.46);
  campCargo.add(tentRoll);
  const tentRoll2 = tentRoll.clone();
  tentRoll2.position.set(0.45, 1.09, -1.46);
  campCargo.add(tentRoll2);
  addRounded(campCargo, 0.16, 0.28, 0.26, 0.025, mats.waterCan, 0.32, 1.31, -1.45);
  tagInteractive(campCargo, 'trunk');

  // 6. Roof Expedition Rack Crossbars, White Roof Box, Red Sand Tracks, Starlink & LED Bar
  // Mounted directly onto the Prado 120's real factory roof rails (y ≈ 1.80)
  const roofGear = new THREE.Group();
  body.add(roofGear);
  [-1.38, -0.68, 0.02, 0.48].forEach((zPos) => {
    addRounded(roofGear, 1.24, 0.032, 0.055, 0.01, mats.bullbarBlack, 0, 1.815, zPos);
  });

  // Aerodynamic White Thule-Style Roof Cargo Box (left/center-left)
  addRounded(roofGear, 0.72, 0.27, 1.72, 0.09, mats.roofBoxWhite, -0.18, 1.96, -0.58);
  addRounded(roofGear, 0.73, 0.035, 1.66, 0.015, mats.bullbarBlack, -0.18, 1.87, -0.58);

  // Dual Canyon-Red Maxtrax Recovery Boards (right side of roof)
  addRounded(roofGear, 0.3, 0.045, 1.06, 0.015, mats.redGear, 0.37, 1.855, -0.82);
  addRounded(roofGear, 0.3, 0.045, 1.06, 0.015, mats.redGear, 0.37, 1.902, -0.82);

  // Starlink Satellite Dish (rear roof corner)
  const starlinkMount = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.028, 0.09, 12),
    mats.alloy
  );
  starlinkMount.position.set(0.36, 1.86, -1.56);
  roofGear.add(starlinkMount);
  addRounded(roofGear, 0.34, 0.025, 0.44, 0.02, mats.roofBoxWhite, 0.36, 1.92, -1.56, 0.08, 0, 0);

  // Full-Width Roof LED Trail Light Bar
  const ledGroup = new THREE.Group();
  body.add(ledGroup);
  addRounded(ledGroup, 1.08, 0.068, 0.078, 0.018, mats.bullbarBlack, 0, 1.86, 0.56);
  const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.038, 0.016), mats.ledBar);
  ledStrip.position.set(0, 1.86, 0.602);
  ledGroup.add(ledStrip);
  tagInteractive(ledGroup, 'lights');
  tagInteractive(roofGear, 'roof');

  // 7. Side Awning Casing (+X side) & Deployable 2.4m Desert Canopy + Telescopic Legs
  const awningCase = addRounded(body, 0.1, 0.11, 2.08, 0.02, mats.bullbarBlack, 0.67, 1.83, -0.45);
  tagInteractive(awningCase, 'awning');

  const awningGroup = new THREE.Group();
  awningGroup.position.set(0.71, 1.83, -0.45);
  body.add(awningGroup);
  const awningCanopy = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.024, 2.06), mats.sandCanvas);
  awningCanopy.position.set(0.975, 0, 0);
  awningCanopy.castShadow = true;
  awningGroup.add(awningCanopy);
  const awningBar = addRounded(awningGroup, 0.055, 0.058, 2.1, 0.016, mats.alloy, 1.95, 0, 0);
  const pole1 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.83, 10), mats.alloy);
  pole1.position.set(1.94, -0.915, 0.96);
  awningGroup.add(pole1);
  const pole2 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.83, 10), mats.alloy);
  pole2.position.set(1.94, -0.915, -0.96);
  awningGroup.add(pole2);
  tagInteractive(awningGroup, 'awning');
  awningGroup.visible = false;

  // 8. Camp Lights Glow (Real Dynamic Lights on Desert Plinth)
  const campLights = new THREE.Group();
  const frontGlow = new THREE.PointLight(0xffe1a8, 4.4, 6.8, 1.5);
  frontGlow.position.set(0, 0.95, 2.95);
  campLights.add(frontGlow);
  const fogGlow = new THREE.PointLight(0xf59e0b, 3.6, 5.0, 1.6);
  fogGlow.position.set(0, 0.78, 2.65);
  campLights.add(fogGlow);
  const roofGlow = new THREE.PointLight(0xeef6ff, 3.2, 7.2, 1.5);
  roofGlow.position.set(0, 2.02, 1.15);
  campLights.add(roofGlow);
  const rearGlow = new THREE.PointLight(0xef4444, 1.9, 3.4, 1.6);
  rearGlow.position.set(0, 1.0, -2.55);
  campLights.add(rearGlow);
  campLights.visible = false;
  body.add(campLights);

  // 9. Exhaust Puff Particles Emerging from Real Prado Tailpipe (-0.55, 0.36, -2.16)
  const exhaustGroup = new THREE.Group();
  scene.add(exhaustGroup);
  const puffs = [];
  const puffGeo = new THREE.SphereGeometry(0.06, 10, 10);

  function spawnExhaustPuff(intensity = 1) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xd6d3cd,
      transparent: true,
      opacity: 0.28 * intensity,
      depthWrite: false,
    });
    const m = new THREE.Mesh(puffGeo, mat);
    m.position.set(-0.55 + (Math.random() - 0.5) * 0.03, 0.36, -2.22);
    exhaustGroup.add(m);
    puffs.push({
      mesh: m,
      vx: (Math.random() - 0.5) * 0.14,
      vy: 0.2 + Math.random() * 0.15,
      vz: -(0.65 + Math.random() * 0.55) * intensity,
      life: 0,
      maxLife: 0.95 + Math.random() * 0.45,
      baseOpacity: mat.opacity,
    });
  }

  /* ==========================================================================
     Build 4 Real Prado 120 All-Terrain Wheels (Real 6-Spoke Rim + A/T Tire)
     ========================================================================== */
  function mountRealWheels(rimPrototype) {
    const tireGeo = createAllTerrainTireGeometry(0.393, 0.224, 0.265);
    const treadGeo = new THREE.BoxGeometry(0.24, 0.022, 0.052);
    const discGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.028, 22);
    discGeo.rotateZ(Math.PI / 2);

    // Center the real 6-spoke Prado alloy rim at local (0, 0, 0)
    let centeredRim = null;
    if (rimPrototype) {
      rimPrototype.updateMatrixWorld(true);
      const rimBox = new THREE.Box3().setFromObject(rimPrototype);
      const rimCenter = rimBox.getCenter(new THREE.Vector3());
      const rimSize = rimBox.getSize(new THREE.Vector3());

      centeredRim = new THREE.Group();
      const rimCopy = rimPrototype.clone(true);
      // Convert to clean world-baked coordinates centered at origin
      rimCopy.traverse((o) => {
        if (!o.isMesh) return;
        o.geometry = o.geometry.clone();
        o.updateMatrixWorld(true);
      });
      // Apply the world offset cleanly via wrapper
      const inner = new THREE.Group();
      inner.position.copy(rimCenter).negate();
      // Attach cloned world-transformed meshes
      rimPrototype.traverse((o) => {
        if (!o.isMesh) return;
        const g = o.geometry.clone();
        g.applyMatrix4(o.matrixWorld);
        const m = new THREE.Mesh(g, o.material);
        m.castShadow = true;
        m.receiveShadow = true;
        inner.add(m);
      });
      // Scale rim slightly if needed so diameter matches 17" inner bead (~0.465m)
      const targetRimDia = 0.465;
      const curDia = Math.max(rimSize.y, rimSize.z) || targetRimDia;
      const rimFixScale = targetRimDia / curDia;
      centeredRim.add(inner);
      centeredRim.scale.setScalar(rimFixScale);
    }

    const wheelCoords = [
      { x: 0.815, y: 0.393, z: 1.545, side: 1 },
      { x: -0.815, y: 0.393, z: 1.545, side: -1 },
      { x: 0.815, y: 0.393, z: -1.239, side: 1 },
      { x: -0.815, y: 0.393, z: -1.239, side: -1 },
    ];

    wheelCoords.forEach(({ x, y, z, side }) => {
      const wg = new THREE.Group();
      wg.position.set(x, y, z);

      const tire = new THREE.Mesh(tireGeo, mats.rubber);
      tire.castShadow = true;
      tire.receiveShadow = true;
      wg.add(tire);

      // 24 rugged all-terrain tread blocks around tire circumference
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const lug = new THREE.Mesh(treadGeo, mats.rubber);
        lug.position.set(0, Math.sin(a) * 0.394, Math.cos(a) * 0.394);
        lug.rotation.x = -a;
        wg.add(lug);
      }

      // Brake disc backing behind the alloy spokes
      const disc = new THREE.Mesh(discGeo, mats.stepAlu);
      disc.position.x = -side * 0.04;
      wg.add(disc);

      // Real 6-spoke Toyota Prado 120 alloy rim
      if (centeredRim) {
        const r = centeredRim.clone(true);
        r.position.x = side * 0.02;
        if (side < 0) r.rotation.y = Math.PI;
        wg.add(r);
      }

      wheelsGroup.add(wg);
    });
  }

  /* ==========================================================================
     Load Real Toyota Land Cruiser Prado J120 GLB
     ========================================================================== */
  const gltfLoader = new GLTFLoader();
  gltfLoader.setMeshoptDecoder(MeshoptDecoder);

  gltfLoader.load(
    MODEL_URL,
    (gltf) => {
      const model = gltf.scene;
      // Scale to exact real-world Prado J120 dimensions (4.79m long, 1.89m wide, 1.80m roof)
      const SCALE = 9.35;
      model.scale.setScalar(SCALE);
      model.position.set(0, 0.098 * SCALE, -0.256 * SCALE);
      body.add(model);
      body.updateMatrixWorld(true);

      // Identify front headlight & taillight subtrees for custom optical materials
      const lightsFrontNode = model.getObjectByName('lights_front');
      const lightsRearNode = model.getObjectByName('lights_rear');
      const frontLightSet = new Set();
      const rearLightSet = new Set();
      lightsFrontNode?.traverse((n) => frontLightSet.add(n));
      lightsRearNode?.traverse((n) => rearLightSet.add(n));

      // Upgrade every mesh to showroom PBR + creased normals on painted body panels
      model.traverse((obj) => {
        if (!obj.isMesh) return;
        obj.castShadow = true;
        obj.receiveShadow = true;
        const mName = obj.material?.name || '';

        if (mName === 'mat_paint' || mName === 'mat_body_shell') {
          obj.geometry = toCreasedNormals(obj.geometry, Math.PI * 0.25);
          obj.material = mats.paint;
        } else if (mName === 'mat_glass') {
          obj.material = frontLightSet.has(obj) ? mats.clearLens : mats.glass;
          obj.castShadow = false;
        } else if (mName === 'mat_chrome') {
          obj.material = frontLightSet.has(obj) ? mats.headlightEmissive : mats.chrome;
        } else if (mName === 'mat_alloy' || mName === 'mat_silver_trim') {
          obj.material = mats.alloy;
        } else if (mName === 'mat_step_alu') {
          obj.material = mats.stepAlu;
        } else if (mName === 'mat_taillight_red') {
          obj.material = mats.tailRed;
        } else if (mName === 'mat_taillight_clear' || mName === 'mat_amber_signal') {
          obj.material = mats.tailAmber;
        } else if (mName === 'mat_interior') {
          obj.material = mats.interiorDark;
        } else if (mName === 'mat_trim_black') {
          obj.material = mats.trimBlack;
        }
      });

      // Extract real 6-spoke Prado rim prototype, build 4 matched wheels, and hide prototype
      const rimProto = model.getObjectByName('rim_proto');
      mountRealWheels(rimProto);
      if (rimProto) rimProto.visible = false;

      // Wire all 6 articulated real body panels onto exact world-space hinge pivots
      const nDoorFL = model.getObjectByName('door_fl');
      const nDoorRL = model.getObjectByName('door_rl');
      const nDoorFR = model.getObjectByName('door_fr');
      const nDoorRR = model.getObjectByName('door_rr');
      const nHood = model.getObjectByName('hood');
      const nTailgate = model.getObjectByName('tailgate');
      const nEngine = model.getObjectByName('engine_bay');

      doorFL = createHingePivot(body, 0.879, 0.92, 0.954, [nDoorFL]);
      doorRL = createHingePivot(body, 0.879, 0.92, -0.112, [nDoorRL]);
      doorFR = createHingePivot(body, -0.879, 0.92, 0.954, [nDoorFR]);
      doorRR = createHingePivot(body, -0.879, 0.92, -0.112, [nDoorRR]);
      hoodPivot = createHingePivot(body, 0, 1.206, 1.122, [nHood]);
      trunkPivot = createHingePivot(body, -0.7, 1.05, -2.0, [nTailgate]);

      // Attach rear KZ license plate to the real swinging tailgate (left of spare wheel)
      const rearPlate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.012), mats.plate);
      rearPlate.position.set(1.12, -0.25, -0.13);
      rearPlate.rotation.y = Math.PI;
      trunkPivot.add(rearPlate);

      // Tag interactive zones for direct touch/click raycasting
      tagInteractive(doorFL, 'doors');
      tagInteractive(doorRL, 'doors');
      tagInteractive(doorFR, 'doors');
      tagInteractive(doorRR, 'doors');
      tagInteractive(hoodPivot, 'hood');
      tagInteractive(trunkPivot, 'trunk');
      tagInteractive(nEngine, 'engine');
      tagInteractive(lightsFrontNode, 'lights');
      tagInteractive(lightsRearNode, 'lights');

      // Fade out loading badge & quietly prefetch real engine audio clips
      loaderEl.classList.add('is-hidden');
      setTimeout(() => loaderEl.remove(), 350);
      engineAudio.preload();
    },
    (xhr) => {
      if (xhr.total > 0) {
        const pct = Math.min(99, Math.round((xhr.loaded / xhr.total) * 100));
        const txt = loaderEl.querySelector('.rig-loader__text');
        if (txt) txt.textContent = `Loading Prado 120 3D… ${pct}%`;
      }
    },
    () => {
      const txt = loaderEl.querySelector('.rig-loader__text');
      if (txt) txt.textContent = 'Unable to load 3D model. Refresh to retry.';
    }
  );

  /* ==========================================================================
     Interactive State, Real Engine Audio & Direct Touch/Click Raycasting
     ========================================================================== */
  const engineAudio = new RealEngineAudio();

  const state = {
    doors: false,
    hood: false,
    trunk: false,
    awning: false,
    lights: false,
    engine: false,
  };

  const anim = {
    doors: 0,
    hood: 0,
    trunk: 0,
    awning: 0,
    revKick: 0,
  };

  const CAMERA_PRESETS = {
    overview: { pos: [3.95, 1.82, 4.45], target: [0, 0.96, 0] },
    doors: { pos: [4.75, 1.7, 1.55], target: [0.1, 1.0, 0.05] },
    hood: { pos: [2.35, 2.15, 4.45], target: [0, 1.05, 1.5] },
    trunk: { pos: [2.55, 1.8, -4.75], target: [0, 1.0, -1.5] },
    awning: { pos: [5.4, 2.3, 2.15], target: [1.05, 1.15, -0.45] },
    roof: { pos: [-3.75, 3.15, -3.1], target: [0, 1.8, -0.6] },
    lights: { pos: [2.75, 1.58, 4.9], target: [0, 0.92, 1.4] },
    engine: { pos: [3.45, 1.8, 4.3], target: [0, 1.0, 0.8] },
  };

  const getCamScale = () => ((container.clientWidth || 720) < 560 ? 1.62 : 1);
  if (getCamScale() > 1) {
    const t = controls.target;
    camera.position.sub(t).multiplyScalar(getCamScale()).add(t);
  }

  const tagEl = document.getElementById('rig-info-tag');
  const titleEl = document.getElementById('rig-info-title');
  const textEl = document.getElementById('rig-info-text');
  const revBtn = document.getElementById('rig-rev-gas');
  const engineBtn = document.querySelector('[data-rig-toggle="engine"]');

  const updateInfo = (key) => {
    const info = FEATURE_INFO[key] || FEATURE_INFO.overview;
    if (tagEl) tagEl.textContent = info.tag;
    if (titleEl) titleEl.textContent = info.title;
    if (textEl) textEl.textContent = info.text;
  };

  const moveCameraTo = (key) => {
    const preset = CAMERA_PRESETS[key] || CAMERA_PRESETS.overview;
    const scale = getCamScale();
    const toTarget = new THREE.Vector3(...preset.target);
    const toPos = new THREE.Vector3(...preset.pos)
      .sub(toTarget)
      .multiplyScalar(scale)
      .add(toTarget);
    controls.autoRotate = false;
    cameraTween = { toPos, toTarget };
  };

  const syncButtons = () => {
    document.querySelectorAll('[data-rig-toggle]').forEach((btn) => {
      const k = btn.getAttribute('data-rig-toggle');
      if (k && k in state) {
        btn.setAttribute('aria-pressed', String(state[k]));
      }
    });
    if (engineBtn) {
      engineBtn.textContent = state.engine ? 'Stop Engine' : 'Start V6';
    }
    if (revBtn) {
      revBtn.hidden = !state.engine;
    }
  };

  const applyLights = () => {
    const on = state.lights;
    mats.headlightEmissive.emissiveIntensity = on ? 2.6 : 0.2;
    mats.amberFog.emissiveIntensity = on ? 2.8 : 0.45;
    mats.ledBar.emissiveIntensity = on ? 3.1 : 0.18;
    mats.tailRed.emissiveIntensity = on ? 2.2 : 0.28;
    mats.tailAmber.emissiveIntensity = on ? 1.2 : 0.15;
    campLights.visible = on;
    sunKey.intensity = on ? 1.0 : 2.25;
    canyonRim.intensity = on ? 1.6 : 0.82;
  };

  const triggerAction = (key, glideCamera = true) => {
    if (key === 'roof') {
      updateInfo('roof');
      if (glideCamera) moveCameraTo('roof');
      return;
    }
    if (!(key in state)) return;
    state[key] = !state[key];

    if (key === 'lights') applyLights();
    if (key === 'engine') {
      if (state.engine) {
        engineAudio.start();
        anim.revKick = 1.0;
        for (let i = 0; i < 4; i++) spawnExhaustPuff(1.4);
      } else {
        engineAudio.stop();
      }
    }

    syncButtons();
    updateInfo(state[key] ? key : 'overview');
    if (glideCamera && state[key]) moveCameraTo(key);
  };

  /* Direct Touch / Click Raycasting on the Real Prado 120 */
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPos = null;

  const pickInteractiveAction = (clientX, clientY) => {
    const rect = renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    camera.updateMatrixWorld();
    carRoot.updateMatrixWorld(true);
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObject(carRoot, true);
    for (const h of hits) {
      let node = h.object;
      while (node) {
        if (node.userData?.action) return node.userData.action;
        node = node.parent;
      }
    }
    return null;
  };

  renderer.domElement.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
      downPos = { x: e.clientX, y: e.clientY };
    },
    { capture: true }
  );

  renderer.domElement.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || downPos) return;
    const hitAction = pickInteractiveAction(e.clientX, e.clientY);
    renderer.domElement.style.cursor = hitAction ? 'pointer' : 'grab';
  });

  window.addEventListener('pointercancel', () => {
    downPos = null;
  });

  window.addEventListener(
    'pointerup',
    (e) => {
      if (!downPos) return;
      const dx = e.clientX - downPos.x;
      const dy = e.clientY - downPos.y;
      downPos = null;
      if (Math.hypot(dx, dy) > 16) return;

      const hitAction = pickInteractiveAction(e.clientX, e.clientY);
      if (!hitAction) return;

      if (hitAction === 'engine' && state.engine) {
        engineAudio.rev();
        anim.revKick = 1.25;
        for (let i = 0; i < 6; i++) spawnExhaustPuff(1.8);
        return;
      }

      triggerAction(hitAction, false);
    },
    { capture: true }
  );

  /* UI Button Controls */
  document.querySelectorAll('[data-rig-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-rig-toggle');
      if (key) triggerAction(key, true);
    });
  });

  document.querySelectorAll('[data-rig-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const view = btn.getAttribute('data-rig-view') || 'overview';
      updateInfo(view);
      moveCameraTo(view);
    });
  });

  revBtn?.addEventListener('click', () => {
    if (!state.engine) return;
    engineAudio.rev();
    anim.revKick = 1.25;
    for (let i = 0; i < 6; i++) spawnExhaustPuff(1.8);
  });

  document.getElementById('rig-open-all')?.addEventListener('click', () => {
    const anyClosed = !state.doors || !state.hood || !state.trunk || !state.awning;
    state.doors = anyClosed;
    state.hood = anyClosed;
    state.trunk = anyClosed;
    state.awning = anyClosed;
    syncButtons();
    updateInfo(anyClosed ? 'trunk' : 'overview');
    moveCameraTo('overview');
  });

  document.getElementById('rig-reset')?.addEventListener('click', () => {
    state.doors = false;
    state.hood = false;
    state.trunk = false;
    state.awning = false;
    state.lights = false;
    if (state.engine) {
      state.engine = false;
      engineAudio.stop();
    }
    applyLights();
    syncButtons();
    updateInfo('overview');
    moveCameraTo('overview');
    setTimeout(() => {
      if (!cameraTween) controls.autoRotate = true;
    }, 1100);
  });

  /* Offscreen Pause + Cleanup */
  let isVisible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    ).observe(container);
  }
  window.addEventListener('pagehide', () => engineAudio.stop());

  const handleResize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', handleResize);
  if ('ResizeObserver' in window) {
    new ResizeObserver(handleResize).observe(container);
  }

  /* ==========================================================================
     Render & Animation Loop
     ========================================================================== */
  const lerp = (a, b, t) => a + (b - a) * t;
  const clock = new THREE.Clock();
  let puffTimer = 0;

  function tick() {
    requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;
    if (!isVisible) return;

    anim.doors = lerp(anim.doors, state.doors ? 1 : 0, 0.11);
    anim.hood = lerp(anim.hood, state.hood ? 1 : 0, 0.11);
    anim.trunk = lerp(anim.trunk, state.trunk ? 1 : 0, 0.11);
    anim.awning = lerp(anim.awning, state.awning ? 1 : 0, 0.11);

    // Doors swing cleanly OUTWARD away from cabin!
    const doorAng = anim.doors * 1.02;
    if (doorFL) doorFL.rotation.y = -doorAng;
    if (doorRL) doorRL.rotation.y = -doorAng;
    if (doorFR) doorFR.rotation.y = doorAng;
    if (doorRR) doorRR.rotation.y = doorAng;

    if (hoodPivot) hoodPivot.rotation.x = -anim.hood * 0.72;
    if (trunkPivot) trunkPivot.rotation.y = anim.trunk * 1.38;

    // Awning unfurl + legs extend
    const a = anim.awning;
    awningGroup.visible = a > 0.02;
    if (awningGroup.visible) {
      awningCanopy.scale.x = Math.max(0.02, a);
      awningCanopy.position.x = 0.975 * Math.max(0.02, a);
      awningBar.position.x = 1.95 * a;
      const legScale = Math.max(0.01, (a - 0.35) / 0.65);
      pole1.visible = a > 0.36;
      pole2.visible = a > 0.36;
      pole1.position.x = 1.94 * a;
      pole2.position.x = 1.94 * a;
      pole1.scale.y = legScale;
      pole2.scale.y = legScale;
      pole1.position.y = -0.915 * legScale;
      pole2.position.y = -0.915 * legScale;
    }

    // Engine Running Effects: audio sync, spinning cooling fan, vibration & exhaust puffs
    if (state.engine) {
      engineAudio.update(dt);
      anim.revKick = lerp(anim.revKick, 0, dt * 3.4);
      const rpmNorm = Math.max(0.25, (engineAudio.rpm || 720) / 1400);
      fanGroup.rotation.z += dt * 26 * rpmNorm;
      body.position.y = Math.sin(elapsed * 52) * (0.0035 + anim.revKick * 0.0065);
      body.rotation.z = Math.sin(elapsed * 26) * 0.0025 + anim.revKick * 0.02;

      puffTimer += dt;
      if (puffTimer > 0.14) {
        puffTimer = 0;
        spawnExhaustPuff(0.75 + anim.revKick * 0.6);
      }
    } else {
      body.position.y = lerp(body.position.y, 0, 0.15);
      body.rotation.z = lerp(body.rotation.z, 0, 0.15);
    }

    // Floating exhaust puffs
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        exhaustGroup.remove(p.mesh);
        p.mesh.material.dispose();
        puffs.splice(i, 1);
      } else {
        const k = p.life / p.maxLife;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        const sc = 1 + k * 2.6;
        p.mesh.scale.set(sc, sc, sc);
        p.mesh.material.opacity = p.baseOpacity * (1 - k);
      }
    }

    if (cameraTween) {
      camera.position.lerp(cameraTween.toPos, 0.08);
      controls.target.lerp(cameraTween.toTarget, 0.08);
      if (camera.position.distanceTo(cameraTween.toPos) < 0.03) {
        cameraTween = null;
      }
    }

    controls.update();
    renderer.render(scene, camera);
  }

  updateInfo('overview');
  syncButtons();
  tick();
}
