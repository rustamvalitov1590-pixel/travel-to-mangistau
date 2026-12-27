/* ==========================================================================
   Travel to Mangistau — Interactive 3D Expedition Toyota Land Cruiser Prado 120
   Built with vendored Three.js (zero external CDN dependencies)
   Features: 360° Orbit & Zoom, Opening Doors (4), Opening Hood (V6 Engine Bay),
   Swing-Out Tailgate (Camp Gear & Field Kitchen), Deployable Side Awning,
   Roof Box + Starlink + Red Recovery Boards + Camp Lights Toggle
   ========================================================================== */

import * as THREE from '../vendor/three.module.min.js';
import { OrbitControls } from '../vendor/OrbitControls.js';

const FEATURE_INFO = {
  overview: {
    tag: 'Toyota Land Cruiser Prado 120 · 4×4',
    title: 'Built for the Ustyurt Plateau',
    text: 'Drag to orbit 360° or pinch/scroll to zoom. Use the controls below to open the doors, lift the hood, inspect our camping gear in the trunk, or unfurl the desert awning.',
  },
  doors: {
    tag: 'Cabin · Max 4 Guests',
    title: 'Air-Conditioned Comfort for Four',
    text: 'We cap every 4×4 at four travelers so everyone has a window seat, full legroom, charging ports, and space for daypacks — zero cramped minivans.',
  },
  hood: {
    tag: 'Reliability · Off-Road Prep',
    title: '4.0L V6 & Expedition Snorkel',
    text: 'Raised Safari snorkel for dusty steppe tracks, dual-battery electrical prep for 220V power & fridge, heavy steel skid plate, and reinforced suspension.',
  },
  trunk: {
    tag: 'Field Camp & Kitchen',
    title: 'Self-Contained Desert Base',
    text: 'Side-hinged Prado tailgate opens onto our organized expedition cargo: wind-sheltered tents, warm sleeping bags, field stove crate, 12V fridge, 220V inverter, and fresh water.',
  },
  awning: {
    tag: 'Desert Shade · Camp Setup',
    title: '2.4m Roll-Out Side Awning',
    text: 'Deploys in 60 seconds with telescopic poles to create instant shade for hot field lunches in the middle of Bozzhyra, Tuzbair, or Kyzylkup.',
  },
  roof: {
    tag: 'Plus Package · Connectivity',
    title: 'Roof Box, Sand Tracks & Starlink',
    text: 'Aerodynamic roof cargo box, bright red recovery sand tracks, high-output LED trail bar, and high-speed Starlink satellite internet on Plus 4×4 expeditions.',
  },
  lights: {
    tag: 'Dusk & Night Trail',
    title: 'Amber Fog Lamps & Roof LED Bar',
    text: 'Dual amber steel-bumper fog lamps cut through desert dust, backed by a full-width roof LED light bar for setting up camp after sunset.',
  },
};

function makeLicensePlateTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f5f5f5';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 504, 120);
  // Kazakhstan blue flag band on left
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
  // Plate text matching Eduard's real Prado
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
  const grad = ctx.createRadialGradient(256, 256, 40, 256, 256, 256);
  grad.addColorStop(0, '#3a3228');
  grad.addColorStop(0.55, '#29231c');
  grad.addColorStop(1, '#161411');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  // Subtle desert sand/grit speckle
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = Math.random() * 1.8 + 0.4;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(226,184,107,0.09)' : 'rgba(0,0,0,0.16)';
    ctx.fillRect(x, y, r, r);
  }
  // Subtle tire track arc hint
  ctx.strokeStyle = 'rgba(228,87,46,0.18)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(256, 256, 236, 0, Math.PI * 2);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWheel(mats) {
  const wheel = new THREE.Group();

  // Tire main rubber cylinder (aligned on X axis)
  const tireGeo = new THREE.CylinderGeometry(0.41, 0.41, 0.27, 32);
  tireGeo.rotateZ(Math.PI / 2);
  const tire = new THREE.Mesh(tireGeo, mats.rubber);
  tire.castShadow = true;
  tire.receiveShadow = true;
  wheel.add(tire);

  // Sidewall bevel rings
  const ringGeo = new THREE.TorusGeometry(0.32, 0.082, 12, 28);
  ringGeo.rotateY(Math.PI / 2);
  const ringOut = new THREE.Mesh(ringGeo, mats.rubber);
  ringOut.position.x = 0.065;
  wheel.add(ringOut);
  const ringIn = new THREE.Mesh(ringGeo, mats.rubber);
  ringIn.position.x = -0.065;
  wheel.add(ringIn);

  // Chunky off-road A/T tread blocks around perimeter
  const lugGeo = new THREE.BoxGeometry(0.25, 0.032, 0.055);
  const lugCount = 24;
  for (let i = 0; i < lugCount; i++) {
    const a = (i / lugCount) * Math.PI * 2;
    const lug = new THREE.Mesh(lugGeo, mats.rubberDark);
    lug.position.set(0, Math.cos(a) * 0.415, Math.sin(a) * 0.415);
    lug.rotation.x = a;
    wheel.add(lug);
  }

  // Alloy rim dish
  const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.25, 24);
  rimGeo.rotateZ(Math.PI / 2);
  const rim = new THREE.Mesh(rimGeo, mats.alloy);
  wheel.add(rim);

  // Dark inner recess
  const recessGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.258, 20);
  recessGeo.rotateZ(Math.PI / 2);
  const recess = new THREE.Mesh(recessGeo, mats.matteBlack);
  wheel.add(recess);

  // 6 Prado alloy spokes (proud of inner recess so silver rims pop clearly)
  const spokeGeo = new THREE.BoxGeometry(0.275, 0.4, 0.046);
  for (let s = 0; s < 3; s++) {
    const spoke = new THREE.Mesh(spokeGeo, mats.chrome);
    spoke.rotation.x = (s * Math.PI) / 3;
    wheel.add(spoke);
  }

  // Center hub cap
  const hubGeo = new THREE.CylinderGeometry(0.072, 0.072, 0.285, 16);
  hubGeo.rotateZ(Math.PI / 2);
  const hub = new THREE.Mesh(hubGeo, mats.chrome);
  wheel.add(hub);

  return wheel;
}

export function initPrado3D(containerId = 'prado-3d-stage') {
  const container = document.getElementById(containerId);
  if (!container) return;

  // WebGL feature check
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

  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
  camera.position.set(4.5, 2.35, 5.15);

  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 3.2;
  controls.maxDistance = 10.5;
  controls.minPolarAngle = 0.22;
  controls.maxPolarAngle = Math.PI / 2 - 0.04;
  controls.target.set(0, 1.05, 0);
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.65;

  // Stop camera tween / auto-rotate as soon as user interacts directly
  let cameraTween = null;
  controls.addEventListener('start', () => {
    cameraTween = null;
    controls.autoRotate = false;
  });

  /* ------------------------------------------------------------------------
     Studio Mangystau Sunset Lighting
     ------------------------------------------------------------------------ */
  const hemi = new THREE.HemisphereLight(0xfff4e4, 0x2a241d, 1.15);
  scene.add(hemi);

  const sunKey = new THREE.DirectionalLight(0xffead2, 2.35);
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

  const skyFill = new THREE.DirectionalLight(0x9ec5e8, 0.85);
  skyFill.position.set(-7, 5, -5);
  scene.add(skyFill);

  const canyonRim = new THREE.DirectionalLight(0xe4572e, 0.95);
  canyonRim.position.set(-4.5, 2.2, 6.5);
  scene.add(canyonRim);

  /* ------------------------------------------------------------------------
     Shared PBR Materials
     ------------------------------------------------------------------------ */
  const mats = {
    bodyWhite: new THREE.MeshPhysicalMaterial({
      color: 0xf4f2ec,
      metalness: 0.15,
      roughness: 0.26,
      clearcoat: 0.85,
      clearcoatRoughness: 0.16,
    }),
    silverCladding: new THREE.MeshStandardMaterial({ color: 0xc8c5bd, metalness: 0.45, roughness: 0.38 }),
    matteBlack: new THREE.MeshStandardMaterial({ color: 0x191b18, metalness: 0.25, roughness: 0.72 }),
    steelBumper: new THREE.MeshStandardMaterial({ color: 0x1e201e, metalness: 0.62, roughness: 0.42 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xe6e8eb, metalness: 0.9, roughness: 0.14 }),
    alloy: new THREE.MeshStandardMaterial({ color: 0xd0d4d9, metalness: 0.75, roughness: 0.28 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x171817, metalness: 0.05, roughness: 0.9 }),
    rubberDark: new THREE.MeshStandardMaterial({ color: 0x111211, metalness: 0.04, roughness: 0.95 }),
    glassTint: new THREE.MeshPhysicalMaterial({
      color: 0x10171b,
      metalness: 0.1,
      roughness: 0.08,
      transmission: 0.45,
      transparent: true,
      opacity: 0.84,
      clearcoat: 1,
    }),
    glassClear: new THREE.MeshPhysicalMaterial({
      color: 0xd9ebf4,
      metalness: 0.05,
      roughness: 0.06,
      transparent: true,
      opacity: 0.36,
      clearcoat: 1,
    }),
    seatTan: new THREE.MeshStandardMaterial({ color: 0x9c8b74, metalness: 0.04, roughness: 0.82 }),
    dashDark: new THREE.MeshStandardMaterial({ color: 0x262624, metalness: 0.1, roughness: 0.78 }),
    engineMetal: new THREE.MeshStandardMaterial({ color: 0x7a7f85, metalness: 0.72, roughness: 0.34 }),
    redAccent: new THREE.MeshStandardMaterial({ color: 0xd9381e, metalness: 0.2, roughness: 0.42 }),
    orangeAccent: new THREE.MeshStandardMaterial({ color: 0xe4572e, metalness: 0.15, roughness: 0.45 }),
    sandTent: new THREE.MeshStandardMaterial({ color: 0xc9b48c, metalness: 0.02, roughness: 0.88 }),
    awningCanvas: new THREE.MeshStandardMaterial({
      color: 0xdfd4be,
      metalness: 0.02,
      roughness: 0.9,
      side: THREE.DoubleSide,
    }),
    waterBlue: new THREE.MeshStandardMaterial({ color: 0x2563eb, metalness: 0.1, roughness: 0.4 }),
    fridgeSilver: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.5, roughness: 0.35 }),
    woodDrawer: new THREE.MeshStandardMaterial({ color: 0x7c5c3e, metalness: 0.05, roughness: 0.8 }),
    headlight: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfff4d6,
      emissiveIntensity: 0.35,
      roughness: 0.1,
    }),
    amberFog: new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.45,
      roughness: 0.15,
    }),
    ledBar: new THREE.MeshStandardMaterial({
      color: 0xeff6ff,
      emissive: 0xffffff,
      emissiveIntensity: 0.15,
      roughness: 0.1,
    }),
    tailRed: new THREE.MeshStandardMaterial({
      color: 0xc81e1e,
      emissive: 0xdc2626,
      emissiveIntensity: 0.28,
      roughness: 0.2,
    }),
    plate: new THREE.MeshStandardMaterial({ map: makeLicensePlateTexture(), roughness: 0.45 }),
  };

  /* ------------------------------------------------------------------------
     Mangystau Desert Diorama Plinth
     ------------------------------------------------------------------------ */
  const plinthGroup = new THREE.Group();
  const groundGeo = new THREE.CylinderGeometry(3.45, 3.65, 0.22, 64);
  const groundMat = new THREE.MeshStandardMaterial({
    map: makeDesertGroundTexture(),
    roughness: 0.94,
    metalness: 0.04,
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.position.y = -0.11;
  ground.receiveShadow = true;
  plinthGroup.add(ground);

  // Sculpted Mangystau limestone rocks along plinth perimeter
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x6f6354, roughness: 0.95, flatShading: true });
  const rockCoords = [
    [-2.5, 0.08, -1.6, 0.36],
    [-2.8, 0.05, -1.2, 0.22],
    [2.55, 0.09, -1.5, 0.32],
    [2.2, 0.05, 1.9, 0.26],
    [-2.35, 0.06, 1.75, 0.28],
    [0.5, 0.04, -2.75, 0.24],
  ];
  rockCoords.forEach(([x, y, z, s], i) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rockMat);
    rock.position.set(x, y, z);
    rock.scale.set(1.25, 0.55, 0.9);
    rock.rotation.set(i * 0.4, i * 1.1, 0);
    rock.castShadow = true;
    rock.receiveShadow = true;
    plinthGroup.add(rock);
  });
  scene.add(plinthGroup);

  /* ------------------------------------------------------------------------
     TOYOTA LAND CRUISER PRADO 120 (J120) EXPEDITION RIG
     Orientation: Front = +Z, Rear = -Z, Right (Driver/Snorkel) = -X, Left = +X
     ------------------------------------------------------------------------ */
  const car = new THREE.Group();
  scene.add(car);

  const addBox = (parent, w, h, d, mat, x, y, z, cast = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  /* 1. CHASSIS, SUSPENSION & 4 OFF-ROAD WHEELS */
  addBox(car, 0.14, 0.14, 3.85, mats.matteBlack, -0.46, 0.44, 0);
  addBox(car, 0.14, 0.14, 3.85, mats.matteBlack, 0.46, 0.44, 0);
  addBox(car, 1.56, 0.09, 3.25, mats.matteBlack, 0, 0.53, -0.08); // floorpan
  // Front aluminum skid plate
  const skid = addBox(car, 0.88, 0.05, 0.65, mats.alloy, 0, 0.42, 1.88);
  skid.rotation.x = -0.38;

  // Axles & orange off-road shocks
  const axleGeo = new THREE.CylinderGeometry(0.05, 0.05, 1.62, 12);
  axleGeo.rotateZ(Math.PI / 2);
  [1.42, -1.32].forEach((zPos) => {
    const axle = new THREE.Mesh(axleGeo, mats.matteBlack);
    axle.position.set(0, 0.41, zPos);
    car.add(axle);
    [-0.58, 0.58].forEach((xPos) => {
      const shock = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.34, 10), mats.orangeAccent);
      shock.position.set(xPos, 0.58, zPos);
      car.add(shock);
    });
  });

  // 4 Wheels
  const wheelCoords = [
    [0.86, 0.41, 1.42],
    [-0.86, 0.41, 1.42],
    [0.86, 0.41, -1.32],
    [-0.86, 0.41, -1.32],
  ];
  wheelCoords.forEach(([x, y, z]) => {
    const w = createWheel(mats);
    w.position.set(x, y, z);
    if (x < 0) w.rotation.y = Math.PI;
    car.add(w);
  });

  /* 2. LOWER BODY SHELL, FENDERS, RUNNING BOARDS & PILLARS */
  // Front fenders (left & right of engine bay so lifting hood shows open bay!)
  [-0.78, 0.78].forEach((xSide) => {
    addBox(car, 0.3, 0.54, 1.18, mats.bodyWhite, xSide, 0.95, 1.56);
    // Flared Prado wheel arch overfender (front & rear)
    addBox(car, 0.14, 0.24, 0.96, mats.silverCladding, xSide + Math.sign(xSide) * 0.14, 0.82, 1.42);
    addBox(car, 0.14, 0.24, 0.96, mats.silverCladding, xSide + Math.sign(xSide) * 0.14, 0.82, -1.32);
    // Side step / rock slider
    addBox(car, 0.22, 0.06, 1.88, mats.matteBlack, xSide + Math.sign(xSide) * 0.12, 0.51, 0.06);
    // Rear quarter body panels (around cargo bay)
    addBox(car, 0.22, 0.62, 1.38, mats.bodyWhite, xSide + Math.sign(xSide) * 0.04, 0.92, -1.38);
    // Rear side tinted windows (cargo area)
    addBox(car, 0.08, 0.5, 1.06, mats.glassTint, xSide + Math.sign(xSide) * 0.08, 1.47, -1.32);
    // C & D pillars
    addBox(car, 0.11, 0.58, 0.14, mats.bodyWhite, xSide + Math.sign(xSide) * 0.06, 1.48, -0.76);
    addBox(car, 0.11, 0.58, 0.18, mats.bodyWhite, xSide + Math.sign(xSide) * 0.06, 1.48, -1.96);
    // B pillar (center between front & rear doors)
    addBox(car, 0.09, 0.62, 0.11, mats.matteBlack, xSide + Math.sign(xSide) * 0.06, 1.48, 0.08);
    // A pillar (angled windshield frame)
    const aPillar = addBox(car, 0.09, 0.66, 0.09, mats.bodyWhite, xSide + Math.sign(xSide) * 0.06, 1.45, 0.86);
    aPillar.rotation.x = -0.44;
    // Lower sill beam under doors
    addBox(car, 0.18, 0.14, 1.86, mats.silverCladding, xSide + Math.sign(xSide) * 0.05, 0.61, 0.06);
  });

  // Roof panel
  addBox(car, 1.72, 0.09, 2.74, mats.bodyWhite, 0, 1.78, -0.64);

  // Raked front windshield
  const windshield = addBox(car, 1.62, 0.64, 0.05, mats.glassClear, 0, 1.46, 0.86, false);
  windshield.rotation.x = -0.44;

  // Front radiator support & Prado signature chrome-slat grille
  addBox(car, 1.56, 0.44, 0.12, mats.matteBlack, 0, 0.92, 2.1);
  // Chrome grille surround + 5 vertical slats
  addBox(car, 0.86, 0.3, 0.06, mats.chrome, 0, 0.99, 2.16);
  addBox(car, 0.78, 0.23, 0.07, mats.matteBlack, 0, 0.99, 2.17);
  for (let g = -2; g <= 2; g++) {
    addBox(car, 0.032, 0.22, 0.08, mats.chrome, g * 0.14, 0.99, 2.18);
  }
  // Headlights + corner indicators
  [-0.64, 0.64].forEach((xH) => {
    addBox(car, 0.36, 0.22, 0.12, mats.headlight, xH, 1.0, 2.14);
    addBox(car, 0.12, 0.2, 0.13, mats.amberFog, xH + Math.sign(xH) * 0.22, 1.0, 2.1);
  });

  /* 3. HEAVY-DUTY ARB STEEL BULLBAR BUMPER + AMBER FOG LAMPS + KZ PLATE */
  addBox(car, 1.94, 0.26, 0.26, mats.steelBumper, 0, 0.68, 2.22);
  addBox(car, 0.96, 0.14, 0.28, mats.steelBumper, 0, 0.57, 2.24);
  // Bullbar protective A-frame hoop
  addBox(car, 0.92, 0.055, 0.055, mats.steelBumper, 0, 1.15, 2.29);
  [-0.44, 0.44].forEach((xB) => {
    addBox(car, 0.055, 0.44, 0.055, mats.steelBumper, xB, 0.95, 2.29);
    // Signature round amber fog lamps!
    const fogHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.09, 20), mats.matteBlack);
    fogHousing.rotation.x = Math.PI / 2;
    fogHousing.position.set(xB * 0.56, 0.89, 2.28);
    car.add(fogHousing);
    const fogLens = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.03, 20), mats.amberFog);
    fogLens.rotation.x = Math.PI / 2;
    fogLens.position.set(xB * 0.56, 0.89, 2.33);
    car.add(fogLens);
    // Red recovery tow shackles
    addBox(car, 0.05, 0.08, 0.08, mats.redAccent, xB * 1.18, 0.56, 2.34);
  });
  // Side wing hoops protecting headlights
  [-0.78, 0.78].forEach((xW) => {
    addBox(car, 0.36, 0.045, 0.045, mats.steelBumper, xW, 0.96, 2.26);
    addBox(car, 0.045, 0.22, 0.045, mats.steelBumper, xW + Math.sign(xW) * 0.17, 0.85, 2.26);
  });
  // Kazakhstan front license plate
  addBox(car, 0.46, 0.11, 0.02, mats.plate, 0, 0.67, 2.36, false);

  // Rear bumper & vertical Prado tail lights
  addBox(car, 1.9, 0.22, 0.22, mats.silverCladding, 0, 0.65, -2.14);
  [-0.82, 0.82].forEach((xT) => {
    addBox(car, 0.16, 0.44, 0.08, mats.tailRed, xT, 1.02, -2.08);
    addBox(car, 0.14, 0.1, 0.09, mats.amberFog, xT, 1.08, -2.09);
  });

  /* 4. DETAILED INTERIOR CABIN (4 COMFORT SEATS, DASH, STEERING WHEEL) */
  const cabin = new THREE.Group();
  car.add(cabin);
  // Dashboard & center console
  addBox(cabin, 1.54, 0.32, 0.44, mats.dashDark, 0, 1.02, 0.78);
  addBox(cabin, 0.28, 0.26, 0.95, mats.dashDark, 0, 0.78, 0.35);
  // Steering wheel (left-hand drive Kazakhstan = +X side is left side when facing +Z!)
  const swGeo = new THREE.TorusGeometry(0.15, 0.022, 10, 20);
  const sw = new THREE.Mesh(swGeo, mats.matteBlack);
  sw.position.set(0.42, 1.12, 0.56);
  sw.rotation.x = 0.38;
  cabin.add(sw);
  // 4 Individual Expedition Seats (2 front + 2 rear comfort bench/captain seats)
  [
    [0.42, 0.18],
    [-0.42, 0.18],
    [0.42, -0.58],
    [-0.42, -0.58],
  ].forEach(([sx, sz]) => {
    addBox(cabin, 0.48, 0.14, 0.48, mats.seatTan, sx, 0.74, sz); // cushion
    const back = addBox(cabin, 0.46, 0.54, 0.12, mats.seatTan, sx, 1.04, sz - 0.2);
    back.rotation.x = -0.14;
    addBox(cabin, 0.24, 0.16, 0.09, mats.seatTan, sx, 1.38, sz - 0.24); // headrest
  });

  /* 5. DETAILED 4.0L V6 ENGINE BAY (REVEALED WHEN HOOD OPENS) */
  const engineBay = new THREE.Group();
  car.add(engineBay);
  addBox(engineBay, 1.24, 0.06, 1.0, mats.matteBlack, 0, 0.62, 1.56);
  // V6 Engine block & sculpted cover
  addBox(engineBay, 0.58, 0.34, 0.64, mats.engineMetal, 0, 0.84, 1.52);
  addBox(engineBay, 0.48, 0.08, 0.52, mats.dashDark, 0, 1.04, 1.52);
  addBox(engineBay, 0.32, 0.02, 0.08, mats.orangeAccent, 0, 1.09, 1.52); // V6 accent badge
  // Intake runners
  [-0.22, 0.22].forEach((ix) => {
    addBox(engineBay, 0.09, 0.12, 0.46, mats.alloy, ix, 0.96, 1.52);
  });
  // Expedition red-top battery
  addBox(engineBay, 0.24, 0.2, 0.18, mats.matteBlack, 0.44, 0.78, 1.72);
  addBox(engineBay, 0.24, 0.04, 0.18, mats.redAccent, 0.44, 0.89, 1.72);
  // Air filter box (connects to Safari snorkel on -X side)
  addBox(engineBay, 0.24, 0.22, 0.28, mats.matteBlack, -0.44, 0.82, 1.62);
  // Radiator
  addBox(engineBay, 1.05, 0.36, 0.08, mats.alloy, 0, 0.82, 1.98);

  /* 6. DETAILED TRUNK CAMPING GEAR & FIELD KITCHEN (REVEALED WHEN TAILGATE OPENS) */
  const cargo = new THREE.Group();
  car.add(cargo);
  // Dual wooden/aluminum expedition drawer deck
  addBox(cargo, 1.38, 0.24, 0.96, mats.woodDrawer, 0, 0.72, -1.42);
  addBox(cargo, 0.64, 0.18, 0.04, mats.matteBlack, -0.34, 0.72, -1.91);
  addBox(cargo, 0.64, 0.18, 0.04, mats.matteBlack, 0.34, 0.72, -1.91);
  addBox(cargo, 0.18, 0.03, 0.05, mats.chrome, -0.34, 0.74, -1.93);
  addBox(cargo, 0.18, 0.03, 0.05, mats.chrome, 0.34, 0.74, -1.93);

  // 12V Expedition Fridge / Cooler (left side)
  addBox(cargo, 0.46, 0.42, 0.64, mats.fridgeSilver, 0.4, 1.05, -1.42);
  addBox(cargo, 0.48, 0.06, 0.66, mats.matteBlack, 0.4, 1.27, -1.42);

  // Rolled wind-sheltered desert tents & warm sleeping bags (center/right)
  const tentGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.66, 16);
  tentGeo.rotateX(Math.PI / 2);
  const tent1 = new THREE.Mesh(tentGeo, mats.sandTent);
  tent1.position.set(-0.18, 0.96, -1.42);
  tent1.castShadow = true;
  cargo.add(tent1);
  const tent2 = new THREE.Mesh(tentGeo, mats.orangeAccent);
  tent2.position.set(-0.42, 0.96, -1.42);
  tent2.castShadow = true;
  cargo.add(tent2);
  const bag = new THREE.Mesh(tentGeo, mats.sandTent);
  bag.position.set(-0.3, 1.15, -1.42);
  bag.castShadow = true;
  cargo.add(bag);

  // 20L Blue Drinking Water Jerrycan & 220V Power Station
  addBox(cargo, 0.22, 0.34, 0.3, mats.waterBlue, -0.52, 1.01, -1.72);
  addBox(cargo, 0.24, 0.22, 0.24, mats.orangeAccent, 0.02, 0.95, -1.74); // 220V power station

  /* 7. EXTERIOR EXPEDITION GEAR: SNORKEL, ROOF RACK, ROOF BOX, STARLINK, RED SAND TRACKS */
  // Safari Snorkel on right (-X) fender & A-pillar
  addBox(car, 0.08, 0.09, 0.68, mats.matteBlack, -0.95, 1.16, 1.24);
  const snkUp = addBox(car, 0.08, 0.66, 0.09, mats.matteBlack, -0.94, 1.48, 0.85);
  snkUp.rotation.x = -0.42;
  addBox(car, 0.12, 0.14, 0.18, mats.matteBlack, -0.94, 1.82, 0.72); // ram intake head

  // Expedition Roof Rack
  const rack = new THREE.Group();
  car.add(rack);
  [-0.74, 0.74].forEach((rx) => {
    addBox(rack, 0.05, 0.06, 2.38, mats.matteBlack, rx, 1.87, -0.66);
  });
  for (let rz = -1.8; rz <= 0.5; rz += 0.46) {
    addBox(rack, 1.52, 0.035, 0.045, mats.matteBlack, 0, 1.86, rz);
  }
  // Full-width Front LED Light Bar
  addBox(rack, 1.28, 0.07, 0.08, mats.matteBlack, 0, 1.9, 0.54);
  addBox(rack, 1.22, 0.045, 0.02, mats.ledBar, 0, 1.9, 0.585, false);

  // Sleek White Aerodynamic Roof Cargo Box (left-center)
  addBox(rack, 0.78, 0.28, 1.65, mats.bodyWhite, 0.24, 2.02, -0.58);
  addBox(rack, 0.8, 0.04, 1.68, mats.matteBlack, 0.24, 1.93, -0.58);

  // Starlink Satellite Dish mounted at rear-right of roof rack!
  const starlinkGroup = new THREE.Group();
  starlinkGroup.position.set(-0.38, 1.9, -1.32);
  addBox(starlinkGroup, 0.04, 0.22, 0.04, mats.matteBlack, 0, 0.11, 0);
  const dish = addBox(starlinkGroup, 0.44, 0.028, 0.34, mats.bodyWhite, 0, 0.25, 0);
  dish.rotation.x = 0.28;
  dish.rotation.z = -0.12;
  rack.add(starlinkGroup);

  // Bright Red Maxtrax Recovery Sand Tracks mounted on right (-X) rear window
  const board = addBox(car, 0.055, 0.32, 1.02, mats.redAccent, -0.94, 1.46, -1.32);
  for (let t = -0.38; t <= 0.38; t += 0.19) {
    addBox(car, 0.068, 0.24, 0.05, mats.matteBlack, -0.945, 1.46, -1.32 + t);
  }

  /* 8. ANIMATED HINGED PARTS: HOOD, 4 DOORS, SWING-OUT TAILGATE, SIDE AWNING */
  // 8A. Hood Pivot (hinged at windshield cowl z = 0.98, y = 1.22)
  const hoodPivot = new THREE.Group();
  hoodPivot.position.set(0, 1.22, 0.98);
  car.add(hoodPivot);
  addBox(hoodPivot, 1.32, 0.07, 1.12, mats.bodyWhite, 0, 0.01, 0.56);
  // Signature Prado 120 sculpted hood center bulge
  addBox(hoodPivot, 0.68, 0.05, 0.96, mats.bodyWhite, 0, 0.05, 0.52);

  // 8B. 4 Doors (Front Left/Right + Rear Left/Right)
  function makeDoor(side, isFront) {
    // side: +1 = Left (+X), -1 = Right (-X)
    const doorLen = isFront ? 0.94 : 0.86;
    const hingeZ = isFront ? 0.96 : 0.03;
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.87, 0.96, hingeZ);
    car.add(pivot);

    // Lower white painted door panel
    addBox(pivot, 0.08, 0.62, doorLen, mats.bodyWhite, 0, 0, -doorLen / 2);
    // Silver lower cladding strip
    addBox(pivot, 0.1, 0.18, doorLen - 0.02, mats.silverCladding, side * 0.015, -0.2, -doorLen / 2);
    // Window frame & glass
    addBox(pivot, 0.05, 0.5, doorLen - 0.06, isFront ? mats.glassClear : mats.glassTint, 0, 0.52, -doorLen / 2, false);
    addBox(pivot, 0.06, 0.05, doorLen, mats.bodyWhite, 0, 0.79, -doorLen / 2); // top window rail
    addBox(pivot, 0.06, 0.52, 0.05, mats.matteBlack, 0, 0.52, -doorLen + 0.025); // rear vertical window rail
    // Door handle
    addBox(pivot, 0.04, 0.045, 0.14, mats.chrome, side * 0.04, 0.18, -doorLen + 0.16);
    // Side mirror on front doors
    if (isFront) {
      addBox(pivot, 0.18, 0.14, 0.1, mats.bodyWhite, side * 0.13, 0.34, -0.14);
    }
    return pivot;
  }

  const doorFL = makeDoor(1, true);
  const doorFR = makeDoor(-1, true);
  const doorRL = makeDoor(1, false);
  const doorRR = makeDoor(-1, false);

  // 8C. Authentic Side-Hinged Prado Swing-Out Tailgate (hinged on right -X side at z = -2.05)
  const trunkPivot = new THREE.Group();
  trunkPivot.position.set(-0.78, 1.15, -2.06);
  car.add(trunkPivot);
  addBox(trunkPivot, 1.56, 0.62, 0.1, mats.bodyWhite, 0.78, -0.22, 0);
  addBox(trunkPivot, 1.44, 0.52, 0.06, mats.glassTint, 0.78, 0.34, 0.01, false);
  addBox(trunkPivot, 1.56, 0.08, 0.1, mats.bodyWhite, 0.78, 0.62, 0);
  // Rear license plate
  addBox(trunkPivot, 0.42, 0.1, 0.02, mats.plate, 0.44, -0.24, -0.06, false);
  // Full-size spare wheel mounted on the tailgate!
  const spare = createWheel(mats);
  spare.rotation.y = Math.PI / 2;
  spare.position.set(1.06, -0.04, -0.22);
  trunkPivot.add(spare);

  // 8D. Deployable Left-Side Expedition Awning (mounted on +X roof rail)
  addBox(car, 0.1, 0.11, 2.15, mats.matteBlack, 0.84, 1.87, -0.66); // closed awning casing
  const awningGroup = new THREE.Group();
  awningGroup.position.set(0.89, 1.87, -0.66);
  car.add(awningGroup);
  // Extending canvas roof (scales along X from 0.01 -> 1.0)
  const awningCanopy = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.025, 2.08), mats.awningCanvas);
  awningCanopy.position.set(0.975, 0, 0);
  awningCanopy.castShadow = true;
  awningGroup.add(awningCanopy);
  // Front edge aluminum bar
  const awningBar = addBox(awningGroup, 0.05, 0.06, 2.12, mats.alloy, 1.95, 0, 0);
  // 2 Telescopic vertical support poles dropping to the ground
  const pole1 = addBox(awningGroup, 0.032, 1.87, 0.032, mats.alloy, 1.94, -0.94, 0.98);
  const pole2 = addBox(awningGroup, 0.032, 1.87, 0.032, mats.alloy, 1.94, -0.94, -0.98);
  awningGroup.visible = false;

  // Warm real camp lights illuminating the desert ground (no harsh clipped cones!)
  const campLights = new THREE.Group();
  const frontGlow = new THREE.PointLight(0xffe1a8, 4.2, 6.5, 1.5);
  frontGlow.position.set(0, 0.95, 2.85);
  campLights.add(frontGlow);
  const fogGlow = new THREE.PointLight(0xf59e0b, 3.2, 4.8, 1.6);
  fogGlow.position.set(0, 0.78, 2.55);
  campLights.add(fogGlow);
  const roofGlow = new THREE.PointLight(0xeef6ff, 2.8, 7.0, 1.5);
  roofGlow.position.set(0, 2.05, 1.15);
  campLights.add(roofGlow);
  const rearGlow = new THREE.PointLight(0xef4444, 1.6, 3.2, 1.6);
  rearGlow.position.set(0, 1.0, -2.45);
  campLights.add(rearGlow);
  campLights.visible = false;
  car.add(campLights);

  /* ------------------------------------------------------------------------
     Interactive State & Smooth Animations
     ------------------------------------------------------------------------ */
  const state = {
    doors: false,
    hood: false,
    trunk: false,
    awning: false,
    lights: false,
  };

  const anim = {
    doors: 0,
    hood: 0,
    trunk: 0,
    awning: 0,
  };

  const CAMERA_PRESETS = {
    overview: { pos: [4.5, 2.35, 5.15], target: [0, 1.05, 0] },
    doors: { pos: [4.9, 1.75, 1.6], target: [0.1, 1.05, 0.05] },
    hood: { pos: [2.4, 2.25, 4.75], target: [0, 1.0, 1.55] },
    trunk: { pos: [2.6, 1.85, -4.95], target: [0, 1.0, -1.5] },
    awning: { pos: [5.6, 2.45, 2.3], target: [1.1, 1.15, -0.5] },
    roof: { pos: [-3.9, 3.25, -3.2], target: [0, 1.75, -0.7] },
    lights: { pos: [2.8, 1.65, 5.25], target: [0, 0.95, 1.4] },
  };

  const getCamScale = () => ((container.clientWidth || 720) < 560 ? 1.42 : 1);
  // Apply initial mobile framing distance right away
  if (getCamScale() > 1) {
    camera.position.multiplyScalar(getCamScale());
  }

  const tagEl = document.getElementById('rig-info-tag');
  const titleEl = document.getElementById('rig-info-title');
  const textEl = document.getElementById('rig-info-text');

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
    cameraTween = {
      toPos,
      toTarget,
      progress: 0,
    };
  };

  const syncButtons = () => {
    document.querySelectorAll('[data-rig-toggle]').forEach((btn) => {
      const k = btn.getAttribute('data-rig-toggle');
      if (k && k in state) {
        btn.setAttribute('aria-pressed', String(state[k]));
      }
    });
  };

  const applyLights = () => {
    const on = state.lights;
    mats.headlight.emissiveIntensity = on ? 2.8 : 0.35;
    mats.amberFog.emissiveIntensity = on ? 2.6 : 0.45;
    mats.ledBar.emissiveIntensity = on ? 3.0 : 0.15;
    mats.tailRed.emissiveIntensity = on ? 2.0 : 0.28;
    campLights.visible = on;
    sunKey.intensity = on ? 0.95 : 2.35;
    canyonRim.intensity = on ? 1.65 : 0.95;
  };

  // Bind interactive UI buttons
  document.querySelectorAll('[data-rig-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-rig-toggle');
      if (!key || !(key in state)) return;
      state[key] = !state[key];
      if (key === 'lights') applyLights();
      syncButtons();
      updateInfo(state[key] ? key : 'overview');
      if (state[key]) moveCameraTo(key);
    });
  });

  document.querySelectorAll('[data-rig-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const view = btn.getAttribute('data-rig-view') || 'overview';
      updateInfo(view);
      moveCameraTo(view);
    });
  });

  document.getElementById('rig-open-all')?.addEventListener('click', () => {
    const anyClosed = !state.doors || !state.hood || !state.trunk || !state.awning;
    state.doors = anyClosed;
    state.hood = anyClosed;
    state.trunk = anyClosed;
    state.awning = anyClosed;
    syncButtons();
    updateInfo(anyClosed ? 'trunk' : 'overview');
    moveCameraTo(anyClosed ? 'overview' : 'overview');
  });

  document.getElementById('rig-reset')?.addEventListener('click', () => {
    state.doors = false;
    state.hood = false;
    state.trunk = false;
    state.awning = false;
    state.lights = false;
    applyLights();
    syncButtons();
    updateInfo('overview');
    moveCameraTo('overview');
    setTimeout(() => {
      if (!cameraTween) controls.autoRotate = true;
    }, 1100);
  });

  /* ------------------------------------------------------------------------
     Responsive Resize + Offscreen Pause (Battery-Friendly on Mobile)
     ------------------------------------------------------------------------ */
  let isVisible = true;
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);
  }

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

  /* ------------------------------------------------------------------------
     Render Loop
     ------------------------------------------------------------------------ */
  const lerp = (a, b, t) => a + (b - a) * t;

  function tick() {
    requestAnimationFrame(tick);
    if (!isVisible) return;

    // Smooth mechanical animations
    anim.doors = lerp(anim.doors, state.doors ? 1 : 0, 0.1);
    anim.hood = lerp(anim.hood, state.hood ? 1 : 0, 0.1);
    anim.trunk = lerp(anim.trunk, state.trunk ? 1 : 0, 0.1);
    anim.awning = lerp(anim.awning, state.awning ? 1 : 0, 0.1);

    // Apply rotations
    const doorAng = anim.doors * 1.06;
    doorFL.rotation.y = doorAng;
    doorRL.rotation.y = doorAng;
    doorFR.rotation.y = -doorAng;
    doorRR.rotation.y = -doorAng;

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
  tick();
}
