/* ==========================================================================
   Travel to Mangistau — Sculpted 3D Toyota Land Cruiser Prado 120 (J120)
   - Smooth beveled ExtrudeGeometry + curved fenders + PMREM studio reflections
   - Outward-opening 4 Doors, Lifted Hood (V6 + spinning fan), Swing-Out Tailgate
   - Deployable 2.4m Side Awning, Thule-style Roof Box, Starlink, Red Sand Tracks
   - Direct Touch/Click Raycasting on every part (Doors, Hood, Trunk, Awning, Lights)
   - Synthesized 4.0L V6 Engine Start / Idle / Rev (Web Audio API) + Exhaust Puffs
   ========================================================================== */

import * as THREE from '../vendor/three.module.min.js';
import { OrbitControls } from '../vendor/OrbitControls.js';

const FEATURE_INFO = {
  overview: {
    tag: 'Toyota Land Cruiser Prado 120 · 4×4',
    title: 'Built for the Ustyurt Plateau',
    text: 'Drag to orbit 360° or tap directly on the doors, hood, trunk, awning, or headlights to interact. Start the 4.0L V6 engine to hear it idle and rev.',
  },
  doors: {
    tag: 'Cabin · Max 4 Guests',
    title: 'Air-Conditioned Comfort for Four',
    text: 'All four doors open outward to reveal a spacious 4-guest cabin with contoured seats, AC vents, USB/220V power, and window views for every traveler.',
  },
  hood: {
    tag: '4.0L V6 · Off-Road Prep',
    title: '1GR-FE V6 Engine & Safari Snorkel',
    text: 'Reliable 4.0L V6 engine breathing clean air through a raised Safari snorkel, paired with an expedition battery, radiator shroud, and heavy steel skid plate.',
  },
  trunk: {
    tag: 'Field Camp & Kitchen',
    title: 'Self-Contained Desert Base',
    text: 'Side-hinged Prado tailgate swings open with the full-size spare to reveal dual camp drawers, 12V fridge, wind-sheltered tents, warm sleeping bags, 220V station & fresh water.',
  },
  awning: {
    tag: 'Desert Shade · Camp Setup',
    title: '2.4m Roll-Out Side Awning',
    text: 'Deploys in seconds with telescopic aluminum poles for instant desert shade during field lunches in Bozzhyra, Kyzylkup, and Tuzbair.',
  },
  roof: {
    tag: 'Plus Package · Connectivity',
    title: 'Roof Box, Sand Tracks & Starlink',
    text: 'Aerodynamic roof cargo box, canyon-red recovery sand tracks, full-width LED trail bar, and high-speed Starlink satellite internet on Plus 4×4 tours.',
  },
  lights: {
    tag: 'Dusk & Night Trail',
    title: 'Amber Fog Lamps & Roof LED Bar',
    text: 'Dual amber bullbar fog lamps cut cleanly through steppe dust, backed by a high-output roof LED bar for setting up wild desert camps after sunset.',
  },
  engine: {
    tag: '4.0L V6 Running · 720 RPM',
    title: 'Engine Started — Ready for the Track',
    text: 'Listen to the V6 idle, watch the cooling fan spin under the hood and exhaust wisps rise from the tailpipe. Hit “Rev Gas” to hear it roar.',
  },
};

/* ==========================================================================
   Procedural Web Audio 4.0L V6 Engine Synthesizer (Zero External Audio Files)
   ========================================================================== */
class V6EngineAudio {
  constructor() {
    this.ctx = null;
    this.running = false;
    this.rpm = 0;
    this.targetRpm = 0;
    this.osc1 = null;
    this.osc2 = null;
    this.sub = null;
    this.filter = null;
    this.master = null;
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

  start() {
    const ctx = this.ensureCtx();
    if (!ctx || this.running) return;
    this.running = true;

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, now);
    master.connect(ctx.destination);

    // Warm low-pass filter giving a deep throaty V6 muffler character
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(140, now);
    filter.Q.setValueAtTime(2.6, now);
    filter.connect(master);

    // Subtle waveshaper saturation for authentic combustion rumble
    const shaper = ctx.createWaveShaper();
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = (i * 2) / 256 - 1;
      curve[i] = Math.tanh(x * 2.2);
    }
    shaper.curve = curve;
    shaper.connect(filter);

    // 3 layered oscillators: V6 firing order fundamental + 1.5x harmonic + sub rumble
    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(28, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(42, now);

    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(21, now);

    const g1 = ctx.createGain();
    g1.gain.value = 0.24;
    const g2 = ctx.createGain();
    g2.gain.value = 0.2;
    const gSub = ctx.createGain();
    gSub.gain.value = 0.32;

    osc1.connect(g1).connect(shaper);
    osc2.connect(g2).connect(shaper);
    sub.connect(gSub).connect(filter);

    osc1.start(now);
    osc2.start(now);
    sub.start(now);

    // Starter crank burst (3 crisp pulses -> ignition flare -> smooth 720 RPM idle)
    const crankOsc = ctx.createOscillator();
    crankOsc.type = 'square';
    crankOsc.frequency.setValueAtTime(115, now);
    const crankGain = ctx.createGain();
    crankGain.gain.setValueAtTime(0.001, now);
    for (let c = 0; c < 3; c++) {
      const t0 = now + c * 0.14;
      crankGain.gain.linearRampToValueAtTime(0.08, t0 + 0.03);
      crankGain.gain.linearRampToValueAtTime(0.015, t0 + 0.11);
    }
    crankGain.gain.linearRampToValueAtTime(0.0001, now + 0.48);
    const crankFilter = ctx.createBiquadFilter();
    crankFilter.type = 'bandpass';
    crankFilter.frequency.value = 260;
    crankOsc.connect(crankFilter).connect(crankGain).connect(ctx.destination);
    crankOsc.start(now);
    crankOsc.stop(now + 0.52);

    // Engine catches at +0.42s, flares up, settles into warm idle
    master.gain.setValueAtTime(0.001, now);
    master.gain.linearRampToValueAtTime(0.06, now + 0.36);
    master.gain.linearRampToValueAtTime(0.28, now + 0.56);
    master.gain.exponentialRampToValueAtTime(0.16, now + 1.25);

    this.osc1 = osc1;
    this.osc2 = osc2;
    this.sub = sub;
    this.filter = filter;
    this.master = master;
    this.rpm = 1650;
    this.targetRpm = 720;
  }

  rev() {
    if (!this.running || !this.ctx) return;
    this.rpm = Math.min(3400, this.rpm + 1900);
    this.targetRpm = 720;
    if (this.master) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(this.master.gain.value, now);
      this.master.gain.linearRampToValueAtTime(0.32, now + 0.14);
      this.master.gain.exponentialRampToValueAtTime(0.16, now + 1.05);
    }
  }

  update(dt) {
    if (!this.running || !this.ctx || !this.osc1) return;
    this.rpm += (this.targetRpm - this.rpm) * Math.min(1, dt * 3.4);
    // V6 firing frequency = (RPM / 60) * 3 cylinders per rev
    const baseHz = Math.max(24, (this.rpm / 60) * 3);
    const jitter = Math.sin(this.ctx.currentTime * 27) * 0.65;
    const now = this.ctx.currentTime;
    this.osc1.frequency.setTargetAtTime(baseHz + jitter, now, 0.04);
    this.osc2.frequency.setTargetAtTime(baseHz * 1.505, now, 0.04);
    this.sub.frequency.setTargetAtTime(baseHz * 0.5, now, 0.04);
    if (this.filter) {
      this.filter.frequency.setTargetAtTime(110 + (this.rpm / 3400) * 520, now, 0.05);
    }
  }

  stop() {
    if (!this.running || !this.ctx) return;
    this.running = false;
    const now = this.ctx.currentTime;
    try {
      this.master?.gain.cancelScheduledValues(now);
      this.master?.gain.setValueAtTime(this.master.gain.value, now);
      this.master?.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
      this.osc1?.frequency.exponentialRampToValueAtTime(14, now + 0.3);
      const o1 = this.osc1;
      const o2 = this.osc2;
      const sb = this.sub;
      setTimeout(() => {
        try {
          o1?.stop();
          o2?.stop();
          sb?.stop();
        } catch {}
      }, 360);
    } catch {}
    this.osc1 = null;
    this.osc2 = null;
    this.sub = null;
    this.rpm = 0;
    this.targetRpm = 0;
  }
}

/* ==========================================================================
   Procedural Studio PMREM Environment Map (Real Glossy Car Paint Reflections!)
   ========================================================================== */
function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x161412);

  // Soft studio overhead softbox strip
  const topBox = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 6),
    new THREE.MeshBasicMaterial({ color: 0xfff8ee, side: THREE.DoubleSide })
  );
  topBox.position.set(0, 7, 0);
  topBox.rotation.x = Math.PI / 2;
  envScene.add(topBox);

  // Warm Mangystau sunset horizon reflection strip
  const warmStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 3.5),
    new THREE.MeshBasicMaterial({ color: 0xffb67a, side: THREE.DoubleSide })
  );
  warmStrip.position.set(8, 2.2, 5);
  warmStrip.lookAt(0, 1, 0);
  envScene.add(warmStrip);

  // Cool desert sky opposite reflection strip
  const coolStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 4),
    new THREE.MeshBasicMaterial({ color: 0x89b4d8, side: THREE.DoubleSide })
  );
  coolStrip.position.set(-8, 3.5, -5);
  coolStrip.lookAt(0, 1, 0);
  envScene.add(coolStrip);

  // Subtle warm sand ground bounce
  const floorBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    new THREE.MeshBasicMaterial({ color: 0x3b3126, side: THREE.DoubleSide })
  );
  floorBounce.position.set(0, -3, 0);
  floorBounce.rotation.x = -Math.PI / 2;
  envScene.add(floorBounce);

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return envRT.texture;
}

/* ==========================================================================
   Procedural Textures (KZ License Plate + Desert Plinth)
   ========================================================================== */
function makeLicensePlateTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f6f6f6';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#141414';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 504, 120);
  ctx.fillStyle = '#00a8c8';
  ctx.fillRect(10, 10, 62, 108);
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(41, 46, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KZ', 41, 102);
  ctx.fillStyle = '#111111';
  ctx.font = 'bold 66px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('543 KBA', 90, 86);
  ctx.fillStyle = '#222222';
  ctx.font = 'bold 54px monospace';
  ctx.fillText('12', 416, 84);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeDesertGroundTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 256);
  grad.addColorStop(0, '#41372c');
  grad.addColorStop(0.58, '#2b241d');
  grad.addColorStop(1, '#141210');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = Math.random() * 1.8 + 0.4;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(226,184,107,0.09)' : 'rgba(0,0,0,0.16)';
    ctx.fillRect(x, y, r, r);
  }
  ctx.strokeStyle = 'rgba(228,87,46,0.22)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(256, 256, 238, 0, Math.PI * 2);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ==========================================================================
   Smooth Beveled Geometry Helpers (Anti-Minecraft Sculpted Automotive Shapes!)
   ========================================================================== */
function roundedBox(w, h, d, radius = 0.04, segments = 3) {
  const r = Math.min(radius, w * 0.45, h * 0.45, d * 0.45);
  const shape = new THREE.Shape();
  const hw = w / 2 - r;
  const hh = h / 2 - r;
  shape.moveTo(-hw, -hh - r);
  shape.lineTo(hw, -hh - r);
  shape.quadraticCurveTo(hw + r, -hh - r, hw + r, -hh);
  shape.lineTo(hw + r, hh);
  shape.quadraticCurveTo(hw + r, hh + r, hw, hh + r);
  shape.lineTo(-hw, hh + r);
  shape.quadraticCurveTo(-hw - r, hh + r, -hw - r, hh);
  shape.lineTo(-hw - r, -hh);
  shape.quadraticCurveTo(-hw - r, -hh - r, -hw, -hh - r);

  const depth = Math.max(0.01, d - r * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: r,
    bevelSize: r,
    bevelSegments: segments,
    curveSegments: 8,
  });
  geo.center();
  return geo;
}

function createSculptedWheel(mats) {
  const wheel = new THREE.Group();

  // Smooth rounded tire cross-section via LatheGeometry (no flat cylinder edges!)
  const pts = [
    new THREE.Vector2(0.245, -0.11),
    new THREE.Vector2(0.32, -0.135),
    new THREE.Vector2(0.385, -0.13),
    new THREE.Vector2(0.415, -0.095),
    new THREE.Vector2(0.422, 0),
    new THREE.Vector2(0.415, 0.095),
    new THREE.Vector2(0.385, 0.13),
    new THREE.Vector2(0.32, 0.135),
    new THREE.Vector2(0.245, 0.11),
  ];
  const tireGeo = new THREE.LatheGeometry(pts, 36);
  tireGeo.rotateZ(Math.PI / 2);
  const tire = new THREE.Mesh(tireGeo, mats.rubber);
  tire.castShadow = true;
  tire.receiveShadow = true;
  wheel.add(tire);

  // Sculpted shoulder A/T tread blocks
  const lugGeo = roundedBox(0.23, 0.026, 0.052, 0.008, 2);
  const lugCount = 26;
  for (let i = 0; i < lugCount; i++) {
    const a = (i / lugCount) * Math.PI * 2;
    const lug = new THREE.Mesh(lugGeo, mats.rubberDark);
    lug.position.set(0, Math.cos(a) * 0.42, Math.sin(a) * 0.42);
    lug.rotation.x = a;
    wheel.add(lug);
  }

  // Deep machined 6-spoke Prado alloy rim + visible ventilated brake disc & caliper
  const outerLip = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.022, 12, 32), mats.chrome);
  outerLip.rotation.y = Math.PI / 2;
  outerLip.position.x = 0.115;
  wheel.add(outerLip);

  const rimDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.22, 28), mats.alloy);
  rimDrum.rotation.z = Math.PI / 2;
  wheel.add(rimDrum);

  const innerWell = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.215, 0.228, 24), mats.matteBlack);
  innerWell.rotation.z = Math.PI / 2;
  wheel.add(innerWell);

  // Brake rotor & red brake caliper behind spokes
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.022, 24), mats.engineMetal);
  disc.rotation.z = Math.PI / 2;
  disc.position.x = 0.04;
  wheel.add(disc);
  const caliper = new THREE.Mesh(roundedBox(0.05, 0.11, 0.07, 0.015, 2), mats.redAccent);
  caliper.position.set(0.05, 0.04, 0.13);
  wheel.add(caliper);

  // 6 Sculpted tapered alloy spokes
  const spokeGeo = roundedBox(0.036, 0.42, 0.05, 0.01, 2);
  for (let s = 0; s < 3; s++) {
    const spoke = new THREE.Mesh(spokeGeo, mats.alloy);
    spoke.position.x = 0.105;
    spoke.rotation.x = (s * Math.PI) / 3;
    wheel.add(spoke);
  }

  // Center hub & 6 chrome lug nuts
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.075, 0.055, 20), mats.chrome);
  hub.rotation.z = Math.PI / 2;
  hub.position.x = 0.115;
  wheel.add(hub);

  return wheel;
}

function createWheelArchFlare(mat) {
  // Smooth half-torus wheel arch overfender framing each wheel cleanly
  const archGeo = new THREE.TorusGeometry(0.49, 0.065, 14, 28, Math.PI);
  archGeo.rotateY(Math.PI / 2);
  const arch = new THREE.Mesh(archGeo, mat);
  arch.castShadow = true;
  arch.receiveShadow = true;
  return arch;
}

function tagInteractive(obj, action) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.userData.action = action;
    }
  });
}

/* ==========================================================================
   Main Initializer
   ========================================================================== */
export function initPrado3D(containerId = 'prado-3d-stage') {
  const container = document.getElementById(containerId);
  if (!container) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    container.innerHTML =
      '<div class="rig-fallback"><p>WebGL 3D preview is unavailable on this browser. Your expedition rides in Eduard’s white 4×4 Toyota Land Cruiser Prado 120 equipped with snorkel, recovery gear, heated camp kit, and Starlink.</p></div>';
    return;
  }

  const scene = new THREE.Scene();
  const width = container.clientWidth || 720;
  const height = container.clientHeight || 480;

  const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 60);
  camera.position.set(4.4, 2.15, 5.1);

  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  // Apply real studio reflections so curved car paint gleams!
  scene.environment = createStudioEnvironment(renderer);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.enablePan = false;
  controls.minDistance = 3.1;
  controls.maxDistance = 10.5;
  controls.minPolarAngle = 0.2;
  controls.maxPolarAngle = Math.PI / 2 - 0.04;
  controls.target.set(0, 1.05, 0);
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.55;

  let cameraTween = null;
  controls.addEventListener('start', () => {
    cameraTween = null;
    controls.autoRotate = false;
  });

  /* Studio Sunset Lighting */
  const hemi = new THREE.HemisphereLight(0xfff5e8, 0x2c241d, 0.9);
  scene.add(hemi);

  const sunKey = new THREE.DirectionalLight(0xffebd4, 2.2);
  sunKey.position.set(7.5, 9.5, 6.5);
  sunKey.castShadow = true;
  sunKey.shadow.mapSize.set(1024, 1024);
  sunKey.shadow.camera.near = 2;
  sunKey.shadow.camera.far = 24;
  const d = 4.6;
  sunKey.shadow.camera.left = -d;
  sunKey.shadow.camera.right = d;
  sunKey.shadow.camera.top = d;
  sunKey.shadow.camera.bottom = -d;
  sunKey.shadow.bias = -0.0005;
  scene.add(sunKey);

  const skyFill = new THREE.DirectionalLight(0x9ec8eb, 0.75);
  skyFill.position.set(-7, 5.5, -5);
  scene.add(skyFill);

  const canyonRim = new THREE.DirectionalLight(0xe4572e, 0.85);
  canyonRim.position.set(-4.5, 2.2, 6.5);
  scene.add(canyonRim);

  /* Glossy Automotive PBR Materials */
  const mats = {
    bodyWhite: new THREE.MeshPhysicalMaterial({
      color: 0xf6f4ef,
      metalness: 0.14,
      roughness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.15,
    }),
    silverCladding: new THREE.MeshPhysicalMaterial({
      color: 0xc9c6be,
      metalness: 0.42,
      roughness: 0.3,
      clearcoat: 0.65,
      envMapIntensity: 1.0,
    }),
    matteBlack: new THREE.MeshStandardMaterial({ color: 0x1a1c19, metalness: 0.28, roughness: 0.68 }),
    steelBumper: new THREE.MeshStandardMaterial({
      color: 0x202220,
      metalness: 0.68,
      roughness: 0.36,
      envMapIntensity: 1.1,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xf0f2f5,
      metalness: 0.96,
      roughness: 0.1,
      envMapIntensity: 1.4,
    }),
    alloy: new THREE.MeshStandardMaterial({
      color: 0xd9dde2,
      metalness: 0.84,
      roughness: 0.2,
      envMapIntensity: 1.25,
    }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x181918, metalness: 0.04, roughness: 0.88 }),
    rubberDark: new THREE.MeshStandardMaterial({ color: 0x111211, metalness: 0.04, roughness: 0.94 }),
    glassTint: new THREE.MeshPhysicalMaterial({
      color: 0x0d1519,
      metalness: 0.12,
      roughness: 0.05,
      transparent: true,
      opacity: 0.86,
      clearcoat: 1.0,
      envMapIntensity: 1.5,
    }),
    glassClear: new THREE.MeshPhysicalMaterial({
      color: 0xd6e8f2,
      metalness: 0.06,
      roughness: 0.04,
      transparent: true,
      opacity: 0.34,
      clearcoat: 1.0,
      envMapIntensity: 1.4,
    }),
    seatLeather: new THREE.MeshStandardMaterial({ color: 0x9b866d, metalness: 0.05, roughness: 0.65 }),
    dashDark: new THREE.MeshStandardMaterial({ color: 0x242522, metalness: 0.12, roughness: 0.72 }),
    engineMetal: new THREE.MeshStandardMaterial({ color: 0x868c94, metalness: 0.8, roughness: 0.28 }),
    redAccent: new THREE.MeshPhysicalMaterial({
      color: 0xdc321a,
      metalness: 0.18,
      roughness: 0.32,
      clearcoat: 0.6,
    }),
    orangeAccent: new THREE.MeshStandardMaterial({ color: 0xe4572e, metalness: 0.18, roughness: 0.4 }),
    sandTent: new THREE.MeshStandardMaterial({ color: 0xcab68f, metalness: 0.02, roughness: 0.86 }),
    awningCanvas: new THREE.MeshStandardMaterial({
      color: 0xe2d8c4,
      metalness: 0.02,
      roughness: 0.88,
      side: THREE.DoubleSide,
    }),
    waterBlue: new THREE.MeshStandardMaterial({ color: 0x2563eb, metalness: 0.1, roughness: 0.38 }),
    fridgeSilver: new THREE.MeshStandardMaterial({ color: 0xa4adb8, metalness: 0.56, roughness: 0.3 }),
    woodDrawer: new THREE.MeshStandardMaterial({ color: 0x7c5c3e, metalness: 0.05, roughness: 0.78 }),
    headlight: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      emissive: 0xfff5db,
      emissiveIntensity: 0.35,
      roughness: 0.06,
      clearcoat: 1,
    }),
    amberFog: new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.45,
      roughness: 0.1,
      clearcoat: 1,
    }),
    ledBar: new THREE.MeshStandardMaterial({
      color: 0xf0f8ff,
      emissive: 0xffffff,
      emissiveIntensity: 0.18,
      roughness: 0.1,
    }),
    tailRed: new THREE.MeshPhysicalMaterial({
      color: 0xc81e1e,
      emissive: 0xdc2626,
      emissiveIntensity: 0.3,
      roughness: 0.14,
      clearcoat: 0.9,
    }),
    plate: new THREE.MeshStandardMaterial({ map: makeLicensePlateTexture(), roughness: 0.4 }),
  };

  /* Mangystau Desert Plinth */
  const plinthGroup = new THREE.Group();
  const ground = new THREE.Mesh(
    new THREE.CylinderGeometry(3.45, 3.68, 0.22, 64),
    new THREE.MeshStandardMaterial({ map: makeDesertGroundTexture(), roughness: 0.92, metalness: 0.04 })
  );
  ground.position.y = -0.11;
  ground.receiveShadow = true;
  plinthGroup.add(ground);

  const rockMat = new THREE.MeshStandardMaterial({ color: 0x6f6354, roughness: 0.94, flatShading: true });
  [
    [-2.5, 0.08, -1.6, 0.34],
    [-2.8, 0.05, -1.2, 0.2],
    [2.55, 0.09, -1.5, 0.3],
    [2.2, 0.05, 1.9, 0.24],
    [-2.35, 0.06, 1.75, 0.26],
  ].forEach(([x, y, z, s], i) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 1), rockMat);
    rock.position.set(x, y, z);
    rock.scale.set(1.25, 0.52, 0.9);
    rock.rotation.set(i * 0.4, i * 1.1, 0);
    rock.castShadow = true;
    rock.receiveShadow = true;
    plinthGroup.add(rock);
  });
  scene.add(plinthGroup);

  /* ========================================================================
     CAR ROOT (Chassis + Vibrating Body Group for V6 Engine Idle/Rev!)
     Orientation: Front = +Z, Rear = -Z, Left (Driver KZ) = +X, Right = -X
     ======================================================================== */
  const carRoot = new THREE.Group();
  scene.add(carRoot);

  // Chassis + Wheels stay planted on ground while `body` vibrates subtly when V6 runs!
  const wheelsGroup = new THREE.Group();
  carRoot.add(wheelsGroup);
  const body = new THREE.Group();
  carRoot.add(body);

  const addSmooth = (parent, w, h, d, r, mat, x, y, z, cast = true) => {
    const m = new THREE.Mesh(roundedBox(w, h, d, r, 3), mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  /* 1. LADDER CHASSIS, SUSPENSION & 4 SCULPTED OFF-ROAD WHEELS */
  addSmooth(wheelsGroup, 0.13, 0.13, 3.85, 0.025, mats.matteBlack, -0.46, 0.44, 0);
  addSmooth(wheelsGroup, 0.13, 0.13, 3.85, 0.025, mats.matteBlack, 0.46, 0.44, 0);
  const skid = addSmooth(body, 0.88, 0.05, 0.66, 0.015, mats.alloy, 0, 0.43, 1.88);
  skid.rotation.x = -0.36;

  // Axles & orange off-road shocks
  const axleGeo = new THREE.CylinderGeometry(0.048, 0.048, 1.62, 16);
  axleGeo.rotateZ(Math.PI / 2);
  [1.42, -1.32].forEach((zPos) => {
    const axle = new THREE.Mesh(axleGeo, mats.matteBlack);
    axle.position.set(0, 0.42, zPos);
    wheelsGroup.add(axle);
    [-0.58, 0.58].forEach((xPos) => {
      const shock = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.34, 14), mats.orangeAccent);
      shock.position.set(xPos, 0.58, zPos);
      wheelsGroup.add(shock);
    });
  });

  [
    [0.87, 0.42, 1.42],
    [-0.87, 0.42, 1.42],
    [0.87, 0.42, -1.32],
    [-0.87, 0.42, -1.32],
  ].forEach(([x, y, z]) => {
    const w = createSculptedWheel(mats);
    w.position.set(x, y, z);
    if (x < 0) w.rotation.y = Math.PI;
    wheelsGroup.add(w);
  });

  // Floorpan
  addSmooth(body, 1.58, 0.09, 3.28, 0.02, mats.matteBlack, 0, 0.54, -0.06);

  /* 2. SCULPTED SMOOTH PRADO 120 BODY SHELL + ROUNDED WHEEL ARCHES */
  // Sculpted tapered Prado 120 front fender profile (slopes gently toward crystal headlights!)
  const fenderProfile = new THREE.Shape();
  fenderProfile.moveTo(0.96, 0.72);
  fenderProfile.lineTo(2.08, 0.72);
  fenderProfile.quadraticCurveTo(2.14, 0.94, 2.08, 1.09);
  fenderProfile.quadraticCurveTo(1.62, 1.18, 0.96, 1.21);
  fenderProfile.closePath();
  const fenderGeo = new THREE.ExtrudeGeometry(fenderProfile, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.045,
    bevelSegments: 4,
    curveSegments: 14,
  });
  fenderGeo.translate(0, 0, -0.12);
  fenderGeo.rotateY(-Math.PI / 2);

  [-1, 1].forEach((side) => {
    // Sculpted Tapered Front Fender (tap -> opens hood!)
    const fender = new THREE.Mesh(fenderGeo, mats.bodyWhite);
    fender.position.set(side * 0.77, 0, 0);
    fender.castShadow = true;
    fender.receiveShadow = true;
    tagInteractive(fender, 'hood');
    body.add(fender);

    // Smooth curved Prado 120 overfender wheel arches (front & rear!)
    const fArch = createWheelArchFlare(mats.silverCladding);
    fArch.position.set(side * 0.92, 0.48, 1.42);
    tagInteractive(fArch, 'hood');
    body.add(fArch);
    const rArch = createWheelArchFlare(mats.silverCladding);
    rArch.position.set(side * 0.92, 0.48, -1.32);
    tagInteractive(rArch, 'trunk');
    body.add(rArch);

    // Tubular matte-black side running board / rock slider (tap -> doors!)
    const step = addSmooth(body, 0.22, 0.065, 1.88, 0.025, mats.matteBlack, side * 0.93, 0.52, 0.06);
    tagInteractive(step, 'doors');

    // Sculpted rear quarter panel & lower silver Prado cladding
    const rearQ = addSmooth(body, 0.24, 0.62, 1.4, 0.065, mats.bodyWhite, side * 0.82, 0.94, -1.36);
    tagInteractive(rearQ, 'trunk');
    const sill = addSmooth(body, 0.16, 0.14, 1.86, 0.035, mats.silverCladding, side * 0.85, 0.62, 0.06);
    tagInteractive(sill, 'doors');

    // Tinted rear cargo window + smooth C & D pillars
    const cargoWin = addSmooth(body, 0.06, 0.48, 1.04, 0.015, mats.glassTint, side * 0.87, 1.47, -1.32, false);
    tagInteractive(cargoWin, 'trunk');
    addSmooth(body, 0.11, 0.58, 0.16, 0.035, mats.bodyWhite, side * 0.84, 1.48, -0.76);
    const dPillar = addSmooth(body, 0.11, 0.58, 0.18, 0.035, mats.bodyWhite, side * 0.84, 1.48, -1.94);
    dPillar.rotation.x = 0.08;

    // B pillar & raked A pillar
    const bPillar = addSmooth(body, 0.09, 0.6, 0.11, 0.025, mats.matteBlack, side * 0.85, 1.47, 0.08);
    tagInteractive(bPillar, 'doors');
    const aPillar = addSmooth(body, 0.095, 0.68, 0.095, 0.032, mats.bodyWhite, side * 0.84, 1.45, 0.86);
    aPillar.rotation.x = -0.46;
  });

  // Smooth Rounded Prado Roof Shell (beveled edges catch softbox reflections!)
  const roofShell = addSmooth(body, 1.74, 0.11, 2.74, 0.05, mats.bodyWhite, 0, 1.78, -0.64);
  tagInteractive(roofShell, 'roof');
  // Subtle roof lip spoiler at rear
  addSmooth(body, 1.66, 0.08, 0.2, 0.035, mats.bodyWhite, 0, 1.79, -2.01);

  // Raked glossy front windshield
  const windshield = addSmooth(body, 1.6, 0.66, 0.04, 0.012, mats.glassClear, 0, 1.46, 0.86, false);
  windshield.rotation.x = -0.46;

  /* 3. SCULPTED PRADO 120 FRONT FACE, GRILLE, CRYSTAL HEADLIGHTS & TUBULAR BULLBAR */
  const frontLightsGroup = new THREE.Group();
  body.add(frontLightsGroup);

  addSmooth(frontLightsGroup, 1.56, 0.44, 0.12, 0.03, mats.matteBlack, 0, 0.92, 2.09);
  // Rounded chrome Prado grille frame + 5 signature vertical chrome slats + Toyota oval emblem
  addSmooth(frontLightsGroup, 0.88, 0.31, 0.07, 0.025, mats.chrome, 0, 0.99, 2.15);
  addSmooth(frontLightsGroup, 0.78, 0.23, 0.08, 0.018, mats.matteBlack, 0, 0.99, 2.165);
  for (let g = -2; g <= 2; g++) {
    addSmooth(frontLightsGroup, 0.034, 0.22, 0.085, 0.01, mats.chrome, g * 0.145, 0.99, 2.18);
  }
  const emblem = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 10, 24), mats.chrome);
  emblem.scale.set(1.35, 0.9, 1);
  emblem.position.set(0, 0.99, 2.225);
  frontLightsGroup.add(emblem);

  // Sculpted wrapped crystal headlights with internal projector lenses
  [-1, 1].forEach((side) => {
    addSmooth(frontLightsGroup, 0.36, 0.23, 0.13, 0.045, mats.headlight, side * 0.64, 1.0, 2.13);
    addSmooth(frontLightsGroup, 0.13, 0.21, 0.15, 0.04, mats.amberFog, side * 0.85, 1.0, 2.08);
  });

  // Heavy-Duty Matte-Black Steel ARB Bullbar with REAL Curved Tubular Hoops!
  addSmooth(frontLightsGroup, 1.94, 0.26, 0.28, 0.045, mats.steelBumper, 0, 0.68, 2.22);
  addSmooth(frontLightsGroup, 0.96, 0.14, 0.28, 0.03, mats.steelBumper, 0, 0.56, 2.23);

  // Curved Center Bullbar Hoop (TubeGeometry!)
  const centerHoopCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.46, 0.76, 2.28),
    new THREE.Vector3(-0.42, 1.12, 2.3),
    new THREE.Vector3(0, 1.17, 2.31),
    new THREE.Vector3(0.42, 1.12, 2.3),
    new THREE.Vector3(0.46, 0.76, 2.28),
  ]);
  const centerHoop = new THREE.Mesh(new THREE.TubeGeometry(centerHoopCurve, 28, 0.03, 12, false), mats.steelBumper);
  centerHoop.castShadow = true;
  frontLightsGroup.add(centerHoop);

  // Curved Side Headlight Guard Hoops
  [-1, 1].forEach((side) => {
    const wingCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.44, 1.04, 2.29),
      new THREE.Vector3(side * 0.86, 1.02, 2.26),
      new THREE.Vector3(side * 0.96, 0.95, 2.14),
      new THREE.Vector3(side * 0.95, 0.74, 2.12),
    ]);
    const wing = new THREE.Mesh(new THREE.TubeGeometry(wingCurve, 20, 0.024, 10, false), mats.steelBumper);
    wing.castShadow = true;
    frontLightsGroup.add(wing);

    // Iconic Round Amber Fog Lamps with Chrome Bezel
    const fogBody = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.085, 0.09, 24), mats.matteBlack);
    fogBody.rotation.x = Math.PI / 2;
    fogBody.position.set(side * 0.24, 0.89, 2.27);
    frontLightsGroup.add(fogBody);
    const fogRing = new THREE.Mesh(new THREE.TorusGeometry(0.102, 0.012, 10, 24), mats.chrome);
    fogRing.position.set(side * 0.24, 0.89, 2.315);
    frontLightsGroup.add(fogRing);
    const fogLens = new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.094, 0.025, 24), mats.amberFog);
    fogLens.rotation.x = Math.PI / 2;
    fogLens.position.set(side * 0.24, 0.89, 2.315);
    frontLightsGroup.add(fogLens);

    // Red recovery shackles
    addSmooth(frontLightsGroup, 0.055, 0.085, 0.085, 0.015, mats.redAccent, side * 0.52, 0.56, 2.34);
  });

  // Kazakhstan Plate on Front Bumper (BoxGeometry for crisp 0..1 UVs!)
  const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.11, 0.02), mats.plate);
  frontPlate.position.set(0, 0.67, 2.37);
  frontLightsGroup.add(frontPlate);
  tagInteractive(frontLightsGroup, 'lights');

  // Sculpted Rear Bumper, Chrome Tailpipe & Vertical Prado Tail Lights
  const rearBumper = addSmooth(body, 1.9, 0.23, 0.24, 0.055, mats.silverCladding, 0, 0.65, -2.14);
  tagInteractive(rearBumper, 'trunk');
  [-1, 1].forEach((side) => {
    const tl = addSmooth(body, 0.17, 0.44, 0.1, 0.035, mats.tailRed, side * 0.82, 1.03, -2.07);
    const ti = addSmooth(body, 0.15, 0.1, 0.11, 0.025, mats.amberFog, side * 0.82, 1.09, -2.08);
    tagInteractive(tl, 'lights');
    tagInteractive(ti, 'lights');
  });

  // Chrome Exhaust Tailpipe under rear-right (-X) bumper
  const exhaustCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.56, 0.47, -1.75),
    new THREE.Vector3(-0.62, 0.44, -2.12),
    new THREE.Vector3(-0.64, 0.42, -2.26),
  ]);
  const tailpipe = new THREE.Mesh(new THREE.TubeGeometry(exhaustCurve, 14, 0.038, 14, false), mats.chrome);
  body.add(tailpipe);

  /* 4. DETAILED 4-GUEST EXPEDITION CABIN */
  const cabin = new THREE.Group();
  body.add(cabin);
  addSmooth(cabin, 1.54, 0.32, 0.44, 0.06, mats.dashDark, 0, 1.02, 0.78);
  addSmooth(cabin, 0.28, 0.26, 0.96, 0.05, mats.dashDark, 0, 0.78, 0.34);
  // Instrument cluster hood + center screen
  addSmooth(cabin, 0.42, 0.12, 0.24, 0.04, mats.dashDark, 0.42, 1.18, 0.78);
  addSmooth(cabin, 0.24, 0.14, 0.04, 0.01, mats.glassTint, 0, 1.08, 0.56);
  // Steering wheel (KZ Left-Hand Drive = +X)
  const sw = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.022, 12, 28), mats.matteBlack);
  sw.position.set(0.42, 1.12, 0.55);
  sw.rotation.x = 0.38;
  cabin.add(sw);
  // 4 Contoured Leather/Tan Expedition Seats
  [
    [0.42, 0.18],
    [-0.42, 0.18],
    [0.42, -0.58],
    [-0.42, -0.58],
  ].forEach(([sx, sz]) => {
    addSmooth(cabin, 0.48, 0.14, 0.48, 0.045, mats.seatLeather, sx, 0.74, sz);
    const back = addSmooth(cabin, 0.46, 0.54, 0.13, 0.045, mats.seatLeather, sx, 1.05, sz - 0.2);
    back.rotation.x = -0.14;
    addSmooth(cabin, 0.24, 0.17, 0.095, 0.035, mats.seatLeather, sx, 1.39, sz - 0.25);
  });

  /* 5. DETAILED 4.0L V6 ENGINE BAY + SPINNING RADIATOR FAN! */
  const engineBay = new THREE.Group();
  engineBay.position.y = 0.08;
  body.add(engineBay);
  addSmooth(engineBay, 1.24, 0.06, 1.0, 0.015, mats.matteBlack, 0, 0.62, 1.56);
  // V6 Block + Sculpted Valve Covers
  addSmooth(engineBay, 0.6, 0.34, 0.64, 0.05, mats.engineMetal, 0, 0.84, 1.52);
  addSmooth(engineBay, 0.48, 0.09, 0.52, 0.035, mats.dashDark, 0, 1.04, 1.52);
  addSmooth(engineBay, 0.32, 0.025, 0.09, 0.008, mats.orangeAccent, 0, 1.09, 1.52);
  [-0.23, 0.23].forEach((ix) => {
    const bank = addSmooth(engineBay, 0.13, 0.16, 0.52, 0.03, mats.alloy, ix, 0.94, 1.52);
    bank.rotation.z = Math.sign(ix) * -0.35;
  });
  // Expedition Red-Top Battery
  addSmooth(engineBay, 0.25, 0.2, 0.19, 0.02, mats.matteBlack, 0.44, 0.78, 1.72);
  addSmooth(engineBay, 0.25, 0.045, 0.19, 0.015, mats.redAccent, 0.44, 0.89, 1.72);
  // Air filter box + intake pipe to Safari Snorkel
  addSmooth(engineBay, 0.25, 0.22, 0.28, 0.03, mats.matteBlack, -0.44, 0.82, 1.62);
  // Radiator & Spinning Cooling Fan
  addSmooth(engineBay, 1.05, 0.36, 0.07, 0.02, mats.alloy, 0, 0.82, 1.98);
  const fanGroup = new THREE.Group();
  fanGroup.position.set(0, 0.84, 1.9);
  const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 14), mats.matteBlack);
  fanHub.rotation.x = Math.PI / 2;
  fanGroup.add(fanHub);
  for (let b = 0; b < 6; b++) {
    const blade = new THREE.Mesh(roundedBox(0.045, 0.28, 0.015, 0.005, 1), mats.orangeAccent);
    blade.rotation.z = (b * Math.PI) / 3;
    fanGroup.add(blade);
  }
  engineBay.add(fanGroup);
  tagInteractive(engineBay, 'engine');

  /* 6. DETAILED TRUNK CAMPING GEAR & FIELD KITCHEN */
  const cargo = new THREE.Group();
  body.add(cargo);
  addSmooth(cargo, 1.38, 0.24, 0.96, 0.03, mats.woodDrawer, 0, 0.72, -1.42);
  addSmooth(cargo, 0.64, 0.18, 0.04, 0.012, mats.matteBlack, -0.34, 0.72, -1.91);
  addSmooth(cargo, 0.64, 0.18, 0.04, 0.012, mats.matteBlack, 0.34, 0.72, -1.91);
  addSmooth(cargo, 0.18, 0.03, 0.05, 0.01, mats.chrome, -0.34, 0.74, -1.93);
  addSmooth(cargo, 0.18, 0.03, 0.05, 0.01, mats.chrome, 0.34, 0.74, -1.93);

  // 12V Expedition Fridge
  addSmooth(cargo, 0.46, 0.42, 0.64, 0.04, mats.fridgeSilver, 0.4, 1.05, -1.42);
  addSmooth(cargo, 0.48, 0.06, 0.66, 0.025, mats.matteBlack, 0.4, 1.27, -1.42);

  // Rolled Desert Tents & Warm Sleeping Bags
  const tentGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.66, 20);
  tentGeo.rotateX(Math.PI / 2);
  [
    [-0.18, 0.96, mats.sandTent],
    [-0.42, 0.96, mats.orangeAccent],
    [-0.3, 1.15, mats.sandTent],
  ].forEach(([tx, ty, m]) => {
    const t = new THREE.Mesh(tentGeo, m);
    t.position.set(tx, ty, -1.42);
    t.castShadow = true;
    cargo.add(t);
  });

  // 20L Water Jerrycan & 220V Power Station
  addSmooth(cargo, 0.22, 0.34, 0.3, 0.035, mats.waterBlue, -0.52, 1.01, -1.72);
  addSmooth(cargo, 0.24, 0.22, 0.24, 0.03, mats.orangeAccent, 0.02, 0.95, -1.74);

  /* 7. CURVED SAFARI SNORKEL + EXPEDITION ROOF RACK + AERODYNAMIC BOX + STARLINK + RED BOARDS */
  const snorkelCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.95, 1.12, 1.52),
    new THREE.Vector3(-0.97, 1.17, 1.08),
    new THREE.Vector3(-0.95, 1.48, 0.85),
    new THREE.Vector3(-0.94, 1.82, 0.72),
  ]);
  const snorkelTube = new THREE.Mesh(new THREE.TubeGeometry(snorkelCurve, 24, 0.042, 12, false), mats.matteBlack);
  snorkelTube.castShadow = true;
  body.add(snorkelTube);
  addSmooth(body, 0.13, 0.14, 0.2, 0.035, mats.matteBlack, -0.94, 1.84, 0.72);

  // Roof Rack & Expedition Gear Group (clickable -> Roof & Starlink)
  const roofGroup = new THREE.Group();
  body.add(roofGroup);
  [-0.74, 0.74].forEach((rx) => {
    addSmooth(roofGroup, 0.05, 0.055, 2.38, 0.018, mats.matteBlack, rx, 1.87, -0.66);
  });
  for (let rz = -1.8; rz <= 0.5; rz += 0.46) {
    addSmooth(roofGroup, 1.52, 0.035, 0.045, 0.012, mats.matteBlack, 0, 1.86, rz);
  }
  // Full-width Curved LED Light Bar
  addSmooth(roofGroup, 1.28, 0.075, 0.085, 0.025, mats.matteBlack, 0, 1.9, 0.54);
  addSmooth(roofGroup, 1.2, 0.045, 0.025, 0.01, mats.ledBar, 0, 1.9, 0.585, false);

  // Aerodynamic Sculpted Thule-Style Roof Cargo Box (curved profile!)
  const boxShape = new THREE.Shape();
  boxShape.moveTo(-0.84, 0);
  boxShape.lineTo(0.84, 0);
  boxShape.quadraticCurveTo(0.86, 0.14, 0.62, 0.23);
  boxShape.quadraticCurveTo(0.1, 0.31, -0.62, 0.26);
  boxShape.quadraticCurveTo(-0.86, 0.2, -0.84, 0);
  const roofBoxGeo = new THREE.ExtrudeGeometry(boxShape, {
    depth: 0.68,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.055,
    bevelSegments: 4,
    curveSegments: 14,
  });
  roofBoxGeo.center();
  roofBoxGeo.rotateY(Math.PI / 2);
  const roofBox = new THREE.Mesh(roofBoxGeo, mats.bodyWhite);
  roofBox.position.set(0.24, 2.04, -0.58);
  roofBox.castShadow = true;
  roofBox.receiveShadow = true;
  roofGroup.add(roofBox);
  addSmooth(roofGroup, 0.78, 0.045, 1.66, 0.02, mats.matteBlack, 0.24, 1.92, -0.58);

  // Starlink Satellite Dish on Roof Rack
  const starlinkGroup = new THREE.Group();
  starlinkGroup.position.set(-0.38, 1.9, -1.32);
  const slPole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.22, 12), mats.matteBlack);
  slPole.position.y = 0.11;
  starlinkGroup.add(slPole);
  const dish = addSmooth(starlinkGroup, 0.44, 0.032, 0.34, 0.014, mats.bodyWhite, 0, 0.25, 0);
  dish.rotation.x = 0.28;
  dish.rotation.z = -0.12;
  roofGroup.add(starlinkGroup);

  // Red Maxtrax Recovery Sand Tracks on Right (-X) Side
  addSmooth(roofGroup, 0.055, 0.32, 1.02, 0.02, mats.redAccent, -0.95, 1.46, -1.32);
  for (let t = -0.38; t <= 0.38; t += 0.19) {
    addSmooth(roofGroup, 0.068, 0.24, 0.05, 0.012, mats.matteBlack, -0.955, 1.46, -1.32 + t);
  }
  tagInteractive(roofGroup, 'roof');

  /* 8. HINGED INTERACTIVE MECHANISMS (FIXED OUTWARD DOORS + TAP RAYCAST!) */
  // 8A. Sculpted Sloped Hood Pivot (hinged at windshield cowl z = 0.98, y = 1.22)
  const hoodPivot = new THREE.Group();
  hoodPivot.position.set(0, 1.22, 0.98);
  body.add(hoodPivot);

  const hoodShape = new THREE.Shape();
  hoodShape.moveTo(0, 0);
  hoodShape.lineTo(1.12, -0.05);
  hoodShape.quadraticCurveTo(1.18, -0.09, 1.15, -0.13);
  hoodShape.lineTo(0, -0.07);
  hoodShape.closePath();
  const hoodGeo = new THREE.ExtrudeGeometry(hoodShape, {
    depth: 1.22,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.035,
    bevelSegments: 4,
  });
  hoodGeo.translate(0, 0, -0.61);
  hoodGeo.rotateY(-Math.PI / 2);
  const hoodMesh = new THREE.Mesh(hoodGeo, mats.bodyWhite);
  hoodMesh.castShadow = true;
  hoodMesh.receiveShadow = true;
  hoodPivot.add(hoodMesh);
  // Signature Prado 120 sculpted hood center power dome
  const dome = addSmooth(hoodPivot, 0.64, 0.055, 0.94, 0.025, mats.bodyWhite, 0, 0.02, 0.5);
  dome.rotation.x = 0.045;
  tagInteractive(hoodPivot, 'hood');

  // 8B. 4 Sculpted Outward-Opening Doors (FIXED ROTATION SIGN!)
  function makeDoor(side, isFront) {
    const doorLen = isFront ? 0.94 : 0.86;
    const hingeZ = isFront ? 0.96 : 0.03;
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.87, 0.96, hingeZ);
    body.add(pivot);

    // Sculpted lower white painted door panel
    addSmooth(pivot, 0.085, 0.62, doorLen, 0.03, mats.bodyWhite, 0, 0, -doorLen / 2);
    // Silver lower body cladding
    addSmooth(pivot, 0.105, 0.18, doorLen - 0.02, 0.025, mats.silverCladding, side * 0.015, -0.2, -doorLen / 2);
    // Glass window
    addSmooth(
      pivot,
      0.04,
      0.5,
      doorLen - 0.08,
      0.01,
      isFront ? mats.glassClear : mats.glassTint,
      0,
      0.52,
      -doorLen / 2,
      false
    );
    // Smooth window frame rails
    addSmooth(pivot, 0.065, 0.055, doorLen, 0.022, mats.bodyWhite, 0, 0.79, -doorLen / 2);
    addSmooth(pivot, 0.06, 0.52, 0.055, 0.018, mats.matteBlack, 0, 0.52, -doorLen + 0.028);
    // Chrome exterior door handle
    addSmooth(pivot, 0.045, 0.045, 0.15, 0.016, mats.chrome, side * 0.045, 0.18, -doorLen + 0.16);
    // Sculpted rounded side wing mirror
    if (isFront) {
      addSmooth(pivot, 0.2, 0.145, 0.11, 0.045, mats.bodyWhite, side * 0.14, 0.34, -0.14);
    }
    tagInteractive(pivot, 'doors');
    return pivot;
  }

  const doorFL = makeDoor(1, true);
  const doorFR = makeDoor(-1, true);
  const doorRL = makeDoor(1, false);
  const doorRR = makeDoor(-1, false);

  // 8C. Authentic Side-Hinged Prado Swing-Out Tailgate + Full-Size Spare Wheel
  const trunkPivot = new THREE.Group();
  trunkPivot.position.set(-0.78, 1.15, -2.06);
  body.add(trunkPivot);
  addSmooth(trunkPivot, 1.56, 0.62, 0.11, 0.04, mats.bodyWhite, 0.78, -0.22, 0);
  addSmooth(trunkPivot, 1.42, 0.52, 0.05, 0.015, mats.glassTint, 0.78, 0.34, 0.01, false);
  addSmooth(trunkPivot, 1.56, 0.085, 0.1, 0.03, mats.bodyWhite, 0.78, 0.62, 0);
  const rearPlate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.02), mats.plate);
  rearPlate.position.set(0.44, -0.24, -0.065);
  trunkPivot.add(rearPlate);
  const spare = createSculptedWheel(mats);
  spare.rotation.y = Math.PI / 2;
  spare.position.set(1.06, -0.04, -0.22);
  trunkPivot.add(spare);
  tagInteractive(trunkPivot, 'trunk');

  // 8D. Deployable Left-Side Awning (+X roof rail)
  const awningCase = addSmooth(body, 0.11, 0.11, 2.15, 0.03, mats.matteBlack, 0.85, 1.87, -0.66);
  tagInteractive(awningCase, 'awning');

  const awningGroup = new THREE.Group();
  awningGroup.position.set(0.89, 1.87, -0.66);
  body.add(awningGroup);
  const awningCanopy = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.025, 2.08), mats.awningCanvas);
  awningCanopy.position.set(0.975, 0, 0);
  awningCanopy.castShadow = true;
  awningGroup.add(awningCanopy);
  const awningBar = addSmooth(awningGroup, 0.055, 0.06, 2.12, 0.018, mats.alloy, 1.95, 0, 0);
  const pole1 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.87, 10), mats.alloy);
  pole1.position.set(1.94, -0.94, 0.98);
  awningGroup.add(pole1);
  const pole2 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.87, 10), mats.alloy);
  pole2.position.set(1.94, -0.94, -0.98);
  awningGroup.add(pole2);
  tagInteractive(awningGroup, 'awning');
  awningGroup.visible = false;

  // Warm real camp lights illuminating the desert ground
  const campLights = new THREE.Group();
  const frontGlow = new THREE.PointLight(0xffe1a8, 4.4, 6.5, 1.5);
  frontGlow.position.set(0, 0.95, 2.85);
  campLights.add(frontGlow);
  const fogGlow = new THREE.PointLight(0xf59e0b, 3.4, 4.8, 1.6);
  fogGlow.position.set(0, 0.78, 2.55);
  campLights.add(fogGlow);
  const roofGlow = new THREE.PointLight(0xeef6ff, 3.0, 7.0, 1.5);
  roofGlow.position.set(0, 2.05, 1.15);
  campLights.add(roofGlow);
  const rearGlow = new THREE.PointLight(0xef4444, 1.8, 3.2, 1.6);
  rearGlow.position.set(0, 1.0, -2.45);
  campLights.add(rearGlow);
  campLights.visible = false;
  body.add(campLights);

  /* 9. SUBTLE EXHAUST PUFF PARTICLES WHEN V6 ENGINE IS RUNNING */
  const exhaustGroup = new THREE.Group();
  scene.add(exhaustGroup);
  const puffs = [];
  const puffGeo = new THREE.SphereGeometry(0.065, 10, 10);

  function spawnExhaustPuff(intensity = 1) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xd6d3cd,
      transparent: true,
      opacity: 0.28 * intensity,
      depthWrite: false,
    });
    const m = new THREE.Mesh(puffGeo, mat);
    m.position.set(-0.64 + (Math.random() - 0.5) * 0.04, 0.42, -2.32);
    exhaustGroup.add(m);
    puffs.push({
      mesh: m,
      vx: (Math.random() - 0.5) * 0.14,
      vy: 0.22 + Math.random() * 0.16,
      vz: -(0.65 + Math.random() * 0.55) * intensity,
      life: 0,
      maxLife: 0.95 + Math.random() * 0.45,
      baseOpacity: mat.opacity,
    });
  }

  /* ========================================================================
     Interactive State, Engine Audio & Direct Touch/Click Raycasting
     ======================================================================== */
  const engineAudio = new V6EngineAudio();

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
    overview: { pos: [4.4, 2.15, 5.1], target: [0, 1.05, 0] },
    doors: { pos: [4.85, 1.75, 1.6], target: [0.1, 1.05, 0.05] },
    hood: { pos: [2.35, 2.25, 4.75], target: [0, 1.0, 1.55] },
    trunk: { pos: [2.55, 1.85, -4.95], target: [0, 1.0, -1.5] },
    awning: { pos: [5.5, 2.4, 2.2], target: [1.05, 1.15, -0.5] },
    roof: { pos: [-3.9, 3.2, -3.2], target: [0, 1.75, -0.7] },
    lights: { pos: [2.8, 1.65, 5.2], target: [0, 0.95, 1.4] },
    engine: { pos: [3.6, 1.9, 4.5], target: [0, 1.0, 0.8] },
  };

  const getCamScale = () => ((container.clientWidth || 720) < 560 ? 1.42 : 1);
  if (getCamScale() > 1) {
    camera.position.multiplyScalar(getCamScale());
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
    mats.headlight.emissiveIntensity = on ? 2.8 : 0.35;
    mats.amberFog.emissiveIntensity = on ? 2.6 : 0.45;
    mats.ledBar.emissiveIntensity = on ? 3.0 : 0.18;
    mats.tailRed.emissiveIntensity = on ? 2.0 : 0.3;
    campLights.visible = on;
    sunKey.intensity = on ? 0.95 : 2.2;
    canyonRim.intensity = on ? 1.65 : 0.85;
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

  /* Direct Touch / Click Raycasting on the 3D Prado 120! */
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

      // Only treat as a clean tap/click if pointer barely moved (not a 360° drag!)
      if (Math.hypot(dx, dy) > 16) return;

      const hitAction = pickInteractiveAction(e.clientX, e.clientY);
      if (!hitAction) return;

      // If V6 is already running and user taps the engine bay, rev the gas!
      if (hitAction === 'engine' && state.engine) {
        engineAudio.rev();
        anim.revKick = 1.25;
        for (let i = 0; i < 6; i++) spawnExhaustPuff(1.8);
        return;
      }

      // On direct tap, toggle the touched part immediately without jarring camera jump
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

  /* Offscreen Pause + Cleanup on Page Unload */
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

  /* ========================================================================
     Render & Physics Loop
     ======================================================================== */
  const lerp = (a, b, t) => a + (b - a) * t;
  const clock = new THREE.Clock();
  let puffTimer = 0;

  function tick() {
    requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;
    if (!isVisible) return;

    // Smooth mechanical openings
    anim.doors = lerp(anim.doors, state.doors ? 1 : 0, 0.11);
    anim.hood = lerp(anim.hood, state.hood ? 1 : 0, 0.11);
    anim.trunk = lerp(anim.trunk, state.trunk ? 1 : 0, 0.11);
    anim.awning = lerp(anim.awning, state.awning ? 1 : 0, 0.11);

    // FIXED: Doors swing cleanly OUTWARD away from cabin!
    const doorAng = anim.doors * 1.05;
    doorFL.rotation.y = -doorAng;
    doorRL.rotation.y = -doorAng;
    doorFR.rotation.y = doorAng;
    doorRR.rotation.y = doorAng;

    hoodPivot.rotation.x = -anim.hood * 0.84;
    trunkPivot.rotation.y = anim.trunk * 1.52;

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
      pole1.position.y = -0.94 * legScale;
      pole2.position.y = -0.94 * legScale;
    }

    // V6 Engine Running Effects: audio sync, spinning cooling fan, chassis rumble & exhaust puffs!
    if (state.engine) {
      engineAudio.update(dt);
      anim.revKick = lerp(anim.revKick, 0, dt * 3.8);
      const rpmNorm = Math.max(0.25, (engineAudio.rpm || 720) / 1400);
      fanGroup.rotation.z += dt * 26 * rpmNorm;
      body.position.y = Math.sin(elapsed * 52) * (0.004 + anim.revKick * 0.007);
      body.rotation.z = Math.sin(elapsed * 26) * 0.003 + anim.revKick * 0.022;

      puffTimer += dt;
      if (puffTimer > 0.14) {
        puffTimer = 0;
        spawnExhaustPuff(0.75 + anim.revKick * 0.6);
      }
    } else {
      body.position.y = lerp(body.position.y, 0, 0.15);
      body.rotation.z = lerp(body.rotation.z, 0, 0.15);
    }

    // Update floating exhaust puffs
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

    // Smooth camera preset glide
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
