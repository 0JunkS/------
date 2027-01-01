import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createPuppyRigController } from './puppyRig.js';
import { EndlessRhythmGame, calculateCoinsEarned } from './rhythmGame.js';
import { createShopController, getHouseTier } from './shop.js';
import { createHouseInteriorController } from './houseInterior.js';
import { createStoryPlayer } from './storyPlayer.js';

// --- Constants ---
const TILE_SIZE = 4.0;
const TILE_HALF = TILE_SIZE / 2;
const WALL_THICKNESS = 0.28;
const WALL_HEIGHT = 1.15;
const PUPPY_RADIUS = 0.42;

const PUPPY_SPEED = 2.9;
const JUMP_VELOCITY = 6.6;
const GRAVITY = -18.5;

const GAME_ZONE_POS = { x: -1.26, z: -1.26 };
const GAME_ZONE_RADIUS = 0.92;
const STORY_ZONE_POS = { x: 1.24, z: 1.24 };
const STORY_ZONE_RADIUS = 0.9;

const CARDINALS = [
  { dx: 0, dz: -1, axis: 'z', sign: -1 },
  { dx: 0, dz: 1, axis: 'z', sign: 1 },
  { dx: -1, dz: 0, axis: 'x', sign: -1 },
  { dx: 1, dz: 0, axis: 'x', sign: 1 },
];

// --- DOM Elements ---
const canvas = document.getElementById('game-canvas');
const coinHud = document.getElementById('coin-hud');
const coinCountEl = document.getElementById('coin-count');
const contextActionBtn = document.getElementById('context-action-btn');
const contextActionLabel = document.getElementById('context-action-label');
const houseActionBar = document.getElementById('house-action-bar');
const housePrimaryBtn = document.getElementById('house-primary-btn');
const houseUpgradeBtn = document.getElementById('house-upgrade-btn');
const houseUpgradeLabel = document.getElementById('house-upgrade-label');
const whiteFadeEl = document.getElementById('white-fade');
const playGameBtn = document.getElementById('play-game-btn');
const storyMainBtn = document.getElementById('story-main-btn');
const storyProgressBadge = document.getElementById('story-progress-badge');
const shopToggleBtn = document.getElementById('shop-toggle-btn');
const shopPanel = document.getElementById('shop-panel');
const shopCloseBtn = document.getElementById('shop-close-btn');
const shopItemsList = document.getElementById('shop-items-list');
const placementBar = document.getElementById('placement-bar');
const placementNameEl = document.getElementById('placement-name');
const placementRotateBtn = document.getElementById('placement-rotate-btn');
const placementCancelBtn = document.getElementById('placement-cancel-btn');
const joystickZone = document.getElementById('joystick-zone');
const joystickBase = document.getElementById('joystick-base');
const joystickKnob = document.getElementById('joystick-knob');
const jumpBtn = document.getElementById('jump-btn');

// Rhythm Mini-Game DOM
const rhythmOverlay = document.getElementById('rhythm-overlay');
const rhythmCanvas = document.getElementById('rhythm-canvas');
const rhythmExitBtn = document.getElementById('rhythm-exit-btn');
const rhythmSoundBtn = document.getElementById('rhythm-sound-btn');
const rhythmHudScore = document.getElementById('rhythm-hud-score');
const rhythmHudBest = document.getElementById('rhythm-hud-best');
const rhythmHudCombo = document.getElementById('rhythm-hud-combo');
const rhythmHudLives = document.getElementById('rhythm-hud-lives');
const rhythmHudCoins = document.getElementById('rhythm-hud-coins');
const rhythmResultOverlay = document.getElementById('rhythm-result-overlay');
const rhythmResultNewBest = document.getElementById('rhythm-result-newbest');
const rhythmResultScore = document.getElementById('rhythm-result-score');
const rhythmResultCoins = document.getElementById('rhythm-result-coins');
const rhythmResultMeta = document.getElementById('rhythm-result-meta');
const rhythmRetryBtn = document.getElementById('rhythm-retry-btn');
const rhythmBackBtn = document.getElementById('rhythm-back-btn');
const bgmAudio = document.getElementById('bgm-audio');

// --- Scene Setup ---
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  200
);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

// --- Textures ---
const textureLoader = new THREE.TextureLoader();

const bgTexture = textureLoader.load('/assets/background.jpg');
bgTexture.mapping = THREE.EquirectangularReflectionMapping;
bgTexture.colorSpace = THREE.SRGBColorSpace;
scene.background = bgTexture;
scene.environment = bgTexture;
scene.environmentIntensity = 0.65;

const coinTexture = textureLoader.load('/assets/coin.jpg');
coinTexture.colorSpace = THREE.SRGBColorSpace;

const gameStandTexture = textureLoader.load('/assets/game-bg.jpg');
gameStandTexture.colorSpace = THREE.SRGBColorSpace;

// Keep raw Image for drawing crisp wall price plaques
const coinImgElement = new Image();
coinImgElement.src = '/assets/coin.jpg';
coinImgElement.onload = () => refreshAllWallSigns();

// --- Lighting ---
const hemiLight = new THREE.HemisphereLight(0xe6f4ff, 0x678a3e, 1.15);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xfff7e6, 2.0);
dirLight.position.set(6, 12, 7);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(1024, 1024);
dirLight.shadow.camera.near = 1;
dirLight.shadow.camera.far = 36;
dirLight.shadow.camera.left = -10;
dirLight.shadow.camera.right = 10;
dirLight.shadow.camera.top = 10;
dirLight.shadow.camera.bottom = -10;
dirLight.shadow.bias = -0.0005;
scene.add(dirLight);

// --- Shared Tile & Wall Geometries / Materials ---
const grassGeo = new RoundedBoxGeometry(TILE_SIZE, 0.24, TILE_SIZE, 3, 0.08);
const grassMat = new THREE.MeshStandardMaterial({
  color: 0x68c44c,
  roughness: 0.78,
  metalness: 0.03,
});
const innerPatchGeo = new RoundedBoxGeometry(
  TILE_SIZE - 0.44,
  0.02,
  TILE_SIZE - 0.44,
  2,
  0.01
);
const innerPatchMat = new THREE.MeshStandardMaterial({
  color: 0x77d258,
  roughness: 0.82,
  metalness: 0.02,
});
const soilGeo = new RoundedBoxGeometry(
  TILE_SIZE - 0.24,
  0.52,
  TILE_SIZE - 0.24,
  3,
  0.1
);
const soilMat = new THREE.MeshStandardMaterial({
  color: 0x8d6241,
  roughness: 0.9,
  metalness: 0.02,
});
const rockGeo = new RoundedBoxGeometry(
  TILE_SIZE - 0.72,
  0.24,
  TILE_SIZE - 0.72,
  3,
  0.09
);
const rockMat = new THREE.MeshStandardMaterial({
  color: 0x6c4c36,
  roughness: 0.92,
  metalness: 0.02,
});

// Opaque impassable wall materials (strictly non-transparent)
const wallBodyGeo = new RoundedBoxGeometry(
  TILE_SIZE + WALL_THICKNESS,
  WALL_HEIGHT,
  WALL_THICKNESS,
  2,
  0.04
);
const wallBodyMat = new THREE.MeshStandardMaterial({
  color: 0xd9e2ec,
  roughness: 0.62,
  metalness: 0.08,
  transparent: false,
  opacity: 1,
});
const wallCapGeo = new RoundedBoxGeometry(
  TILE_SIZE + WALL_THICKNESS + 0.04,
  0.14,
  WALL_THICKNESS + 0.06,
  2,
  0.03
);
const wallCapMat = new THREE.MeshStandardMaterial({
  color: 0x9fb3c8,
  roughness: 0.5,
  metalness: 0.14,
  transparent: false,
  opacity: 1,
});
const signGeo = new THREE.PlaneGeometry(1.45, 0.62);

// --- Territory Grid & Opaque Walls (Inside Exterior World Group) ---
const exteriorGroup = new THREE.Group();
scene.add(exteriorGroup);

const tilesGroup = new THREE.Group();
const wallsGroup = new THREE.Group();
exteriorGroup.add(tilesGroup);
exteriorGroup.add(wallsGroup);

const unlockedTiles = new Set();
const tileMeshes = new Map();
const animatingTiles = [];
let boundaryWalls = []; // { targetGx, targetGz, minX, maxX, minZ, maxZ, mesh, signMat, signCanvas, signTex, cx, cz }

function tileKey(gx, gz) {
  return `${gx},${gz}`;
}

function getUnlockCost() {
  const expansions = Math.max(0, unlockedTiles.size - 1);
  return 1 + expansions * 2 + Math.floor((expansions * (expansions - 1)) / 2);
}

function addTileMesh(gx, gz, animatePop = false) {
  const key = tileKey(gx, gz);
  if (unlockedTiles.has(key)) return;
  unlockedTiles.add(key);

  const g = new THREE.Group();
  g.position.set(gx * TILE_SIZE, 0, gz * TILE_SIZE);

  const grassDeck = new THREE.Mesh(grassGeo, grassMat);
  grassDeck.position.y = -0.12;
  grassDeck.receiveShadow = true;
  grassDeck.castShadow = true;
  g.add(grassDeck);

  const innerPatch = new THREE.Mesh(innerPatchGeo, innerPatchMat);
  innerPatch.position.y = -0.005;
  innerPatch.receiveShadow = true;
  g.add(innerPatch);

  const soilBase = new THREE.Mesh(soilGeo, soilMat);
  soilBase.position.y = -0.44;
  soilBase.castShadow = true;
  soilBase.receiveShadow = true;
  g.add(soilBase);

  const rockBase = new THREE.Mesh(rockGeo, rockMat);
  rockBase.position.y = -0.74;
  g.add(rockBase);

  if (animatePop) {
    g.scale.setScalar(0.08);
    animatingTiles.push({ group: g, progress: 0 });
  }

  tilesGroup.add(g);
  tileMeshes.set(key, g);
}

function drawWallSign(canvasEl, cost, canAfford) {
  const ctx = canvasEl.getContext('2d');
  const w = canvasEl.width;
  const h = canvasEl.height;
  ctx.clearRect(0, 0, w, h);

  // Opaque plaque background
  ctx.fillStyle = canAfford ? '#14532d' : '#334155';
  ctx.beginPath();
  ctx.roundRect(4, 4, w - 8, h - 8, 22);
  ctx.fill();

  ctx.lineWidth = 8;
  ctx.strokeStyle = canAfford ? '#4ade80' : '#94a3b8';
  ctx.stroke();

  // Coin icon on left
  if (coinImgElement.complete && coinImgElement.naturalWidth > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(24, 24, h - 48, h - 48, 16);
    ctx.clip();
    ctx.drawImage(coinImgElement, 24, 24, h - 48, h - 48);
    ctx.restore();
  } else {
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(24 + (h - 48) / 2, h / 2, (h - 48) / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Price & unlock text
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = '800 32px "Pretendard", "Segoe UI", sans-serif';
  ctx.fillText('해금', h - 8, h * 0.34);

  ctx.fillStyle = canAfford ? '#fde047' : '#e2e8f0';
  ctx.font = '900 48px "Pretendard", "Segoe UI", sans-serif';
  ctx.fillText(`${cost}`, h - 8, h * 0.71);
}

function refreshAllWallSigns() {
  const cost = getUnlockCost();
  const canAfford = coins >= cost;
  for (const wall of boundaryWalls) {
    drawWallSign(wall.signCanvas, cost, canAfford);
    wall.signTex.needsUpdate = true;
  }
}

function rebuildWalls() {
  while (wallsGroup.children.length > 0) {
    const child = wallsGroup.children.pop();
    wallsGroup.remove(child);
  }
  for (const w of boundaryWalls) {
    w.signTex.dispose();
    w.signMat.dispose();
  }
  boundaryWalls = [];

  const cost = getUnlockCost();
  const canAfford = coins >= cost;
  const seenWallKeys = new Set();

  for (const key of unlockedTiles) {
    const [gx, gz] = key.split(',').map(Number);

    for (const dir of CARDINALS) {
      const nx = gx + dir.dx;
      const nz = gz + dir.dz;
      if (unlockedTiles.has(tileKey(nx, nz))) continue;

      const edgeKey = `${gx},${gz}->${nx},${nz}`;
      if (seenWallKeys.has(edgeKey)) continue;
      seenWallKeys.add(edgeKey);

      const wallGroup = new THREE.Group();
      const cx = gx * TILE_SIZE + dir.dx * TILE_HALF;
      const cz = gz * TILE_SIZE + dir.dz * TILE_HALF;
      wallGroup.position.set(cx, 0, cz);
      if (dir.axis === 'x') {
        wallGroup.rotation.y = Math.PI / 2;
      }

      const body = new THREE.Mesh(wallBodyGeo, wallBodyMat);
      body.position.y = WALL_HEIGHT / 2 - 0.06;
      body.castShadow = true;
      body.receiveShadow = true;
      wallGroup.add(body);

      const cap = new THREE.Mesh(wallCapGeo, wallCapMat);
      cap.position.y = WALL_HEIGHT - 0.04;
      cap.castShadow = true;
      cap.receiveShadow = true;
      wallGroup.add(cap);

      // Price plaque on both front and back faces
      const signCanvas = document.createElement('canvas');
      signCanvas.width = 320;
      signCanvas.height = 140;
      drawWallSign(signCanvas, cost, canAfford);
      const signTex = new THREE.CanvasTexture(signCanvas);
      signTex.colorSpace = THREE.SRGBColorSpace;

      const signMat = new THREE.MeshBasicMaterial({ map: signTex });
      const frontSign = new THREE.Mesh(signGeo, signMat);
      frontSign.position.set(0, WALL_HEIGHT * 0.5, WALL_THICKNESS / 2 + 0.008);
      wallGroup.add(frontSign);

      const backSign = new THREE.Mesh(signGeo, signMat);
      backSign.position.set(0, WALL_HEIGHT * 0.5, -WALL_THICKNESS / 2 - 0.008);
      backSign.rotation.y = Math.PI;
      wallGroup.add(backSign);

      const wallRecord = {
        targetGx: nx,
        targetGz: nz,
        cx,
        cz,
        minX:
          dir.axis === 'z'
            ? cx - TILE_HALF - WALL_THICKNESS / 2
            : cx - WALL_THICKNESS / 2,
        maxX:
          dir.axis === 'z'
            ? cx + TILE_HALF + WALL_THICKNESS / 2
            : cx + WALL_THICKNESS / 2,
        minZ:
          dir.axis === 'x'
            ? cz - TILE_HALF - WALL_THICKNESS / 2
            : cz - WALL_THICKNESS / 2,
        maxZ:
          dir.axis === 'x'
            ? cz + TILE_HALF + WALL_THICKNESS / 2
            : cz + WALL_THICKNESS / 2,
        group: wallGroup,
        signCanvas,
        signTex,
        signMat,
      };

      // Tag meshes so Raycaster can detect clicks on walls
      wallGroup.traverse((obj) => {
        if (obj.isMesh) obj.userData.wallRecord = wallRecord;
      });

      wallsGroup.add(wallGroup);
      boundaryWalls.push(wallRecord);
    }
  }
}

// Initialize 1x1 board
addTileMesh(0, 0, false);

// --- Corner Mini-Game Stand (SE PLAY Solo Mode) ---
const gameStationGroup = new THREE.Group();
gameStationGroup.position.set(GAME_ZONE_POS.x, 0, GAME_ZONE_POS.z);
exteriorGroup.add(gameStationGroup);

// Glowing pad on the floor
const padGeo = new THREE.CylinderGeometry(0.62, 0.68, 0.05, 32);
const padMat = new THREE.MeshStandardMaterial({
  color: 0x3b82f6,
  roughness: 0.35,
  metalness: 0.25,
  emissive: 0x1d4ed8,
  emissiveIntensity: 0.35,
});
const gamePad = new THREE.Mesh(padGeo, padMat);
gamePad.position.y = 0.025;
gamePad.receiveShadow = true;
gameStationGroup.add(gamePad);

// Small arcade cabinet in the far corner of the pad facing inward
const arcadeGroup = new THREE.Group();
arcadeGroup.position.set(-0.28, 0, -0.28);
arcadeGroup.rotation.y = Math.PI / 4;
gameStationGroup.add(arcadeGroup);

const cabBase = new THREE.Mesh(
  new RoundedBoxGeometry(0.56, 0.86, 0.44, 2, 0.05),
  new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.45, metalness: 0.2 })
);
cabBase.position.y = 0.43;
cabBase.castShadow = true;
arcadeGroup.add(cabBase);

const cabScreen = new THREE.Mesh(
  new THREE.PlaneGeometry(0.42, 0.34),
  new THREE.MeshBasicMaterial({ map: gameStandTexture })
);
cabScreen.position.set(0, 0.62, 0.225);
arcadeGroup.add(cabScreen);

const floatingBadge = new THREE.Mesh(
  new THREE.OctahedronGeometry(0.14, 0),
  new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.45,
    roughness: 0.25,
    metalness: 0.5,
  })
);
floatingBadge.position.set(0, 1.12, 0);
arcadeGroup.add(floatingBadge);

gameStationGroup.traverse((obj) => {
  if (obj.isMesh) obj.userData.isMiniGameStand = true;
});

// --- Main Content Pedestal: Echo of Magic Story Altar ---
const storyAltarGroup = new THREE.Group();
storyAltarGroup.position.set(STORY_ZONE_POS.x, 0, STORY_ZONE_POS.z);
exteriorGroup.add(storyAltarGroup);

const altarPillar = new THREE.Mesh(
  new THREE.CylinderGeometry(0.32, 0.42, 0.62, 8),
  new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.45, metalness: 0.25 })
);
altarPillar.position.y = 0.31;
altarPillar.castShadow = true;
altarPillar.receiveShadow = true;
storyAltarGroup.add(altarPillar);

const altarTome = new THREE.Mesh(
  new RoundedBoxGeometry(0.46, 0.1, 0.34, 2, 0.02),
  new THREE.MeshStandardMaterial({
    color: 0x7c3aed,
    emissive: 0x5b21b6,
    emissiveIntensity: 0.4,
    roughness: 0.35,
  })
);
altarTome.position.y = 0.72;
altarTome.rotation.x = 0.22;
altarTome.castShadow = true;
storyAltarGroup.add(altarTome);

const altarStar = new THREE.Mesh(
  new THREE.OctahedronGeometry(0.14, 0),
  new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.65,
    roughness: 0.2,
    metalness: 0.5,
  })
);
altarStar.position.y = 1.05;
storyAltarGroup.add(altarStar);

storyAltarGroup.traverse((obj) => {
  if (obj.isMesh) obj.userData.isStoryAltar = true;
});

// --- Puppy Character & Rig ---
const puppyRoot = new THREE.Group();
scene.add(puppyRoot);

const shadowGeo = new THREE.CircleGeometry(0.42, 24);
shadowGeo.rotateX(-Math.PI / 2);
const shadowMat = new THREE.MeshBasicMaterial({
  color: 0x1e3816,
  transparent: true,
  opacity: 0.28,
  depthWrite: false,
});
const puppyShadow = new THREE.Mesh(shadowGeo, shadowMat);
puppyShadow.position.y = 0.008;
scene.add(puppyShadow);

let rigController = null;
let puppyLoaded = false;

const puppyState = {
  x: 0.25,
  y: 0,
  z: 0.25,
  vy: 0,
  yaw: 0,
  vx: 0,
  vz: 0,
  isGrounded: true,
};

const gltfLoader = new GLTFLoader();
gltfLoader.load(
  '/assets/floating-puppy.glb',
  (gltf) => {
    const model = gltf.scene;
    model.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });

    // Build procedural step-by-step walk rig controller and set standing pose
    rigController = createPuppyRigController(model);

    // Normalize size & plant feet cleanly on y = 0
    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    box.getSize(size);
    const targetHeight = 1.25;
    const scale = size.y > 0 ? targetHeight / size.y : 1;
    model.scale.setScalar(scale);

    model.updateMatrixWorld(true);
    const scaledBox = new THREE.Box3().setFromObject(model);
    const center = new THREE.Vector3();
    scaledBox.getCenter(center);

    model.position.x -= center.x;
    model.position.z -= center.z;
    model.position.y -= scaledBox.min.y;

    puppyRoot.add(model);
    puppyLoaded = true;
  },
  undefined,
  (err) => {
    console.error('Failed to load floating-puppy.glb:', err);
  }
);

// --- Single Starter Star Coin (Only 1 spawns, never respawns) ---
let coins = 0;
let starterCoinCollected = false;

const coinGroup = new THREE.Group();
exteriorGroup.add(coinGroup);

const coinRimGeo = new RoundedBoxGeometry(0.62, 0.62, 0.08, 2, 0.025);
const coinRimMat = new THREE.MeshStandardMaterial({
  color: 0xf7c331,
  roughness: 0.28,
  metalness: 0.68,
});
const coinRim = new THREE.Mesh(coinRimGeo, coinRimMat);
coinRim.castShadow = true;
coinGroup.add(coinRim);

const faceGeo = new THREE.PlaneGeometry(0.56, 0.56);
const faceMat = new THREE.MeshStandardMaterial({
  map: coinTexture,
  roughness: 0.35,
  metalness: 0.15,
});
const frontFace = new THREE.Mesh(faceGeo, faceMat);
frontFace.position.z = 0.042;
coinGroup.add(frontFace);

const backFace = new THREE.Mesh(faceGeo, faceMat);
backFace.position.z = -0.042;
backFace.rotation.y = Math.PI;
coinGroup.add(backFace);

const STARTER_COIN_POS = { x: 1.05, z: -0.95 };
coinGroup.position.set(STARTER_COIN_POS.x, 0.52, STARTER_COIN_POS.z);

// Initial build of opaque walls around 1x1
rebuildWalls();

// --- Coin HUD Helper & Burst Particles ---
function syncCoinHud(bump = false) {
  coinCountEl.textContent = String(coins);
  if (bump) {
    coinHud.classList.remove('bump');
    void coinHud.offsetWidth;
    coinHud.classList.add('bump');
    window.setTimeout(() => coinHud.classList.remove('bump'), 160);
  }
  refreshAllWallSigns();
  if (shopController) shopController.refresh();
}

function addCoins(amount) {
  if (amount <= 0) return;
  coins += amount;
  syncCoinHud(true);
}

function spendCoins(amount) {
  if (amount <= 0 || coins < amount) {
    syncCoinHud(true);
    return false;
  }
  coins -= amount;
  syncCoinHud(true);
  return true;
}

function isPointInsideUnlockedFloor(x, z, margin = 0.4) {
  for (const key of unlockedTiles) {
    const [gx, gz] = key.split(',').map(Number);
    const tx = gx * TILE_SIZE;
    const tz = gz * TILE_SIZE;
    const half = TILE_HALF - margin;
    if (x >= tx - half && x <= tx + half && z >= tz - half && z <= tz + half) {
      return true;
    }
  }
  return false;
}

// --- Second Room (House Interior) Controller ---
const interiorController = createHouseInteriorController(scene);
const INTERIOR_BG_COLOR = new THREE.Color(0x26201b);

const shopController = createShopController({
  scene,
  camera,
  tilesGroup,
  parentGroup: exteriorGroup,
  getCoins: () => coins,
  spendCoins,
  refundCoins: addCoins,
  isPointInsideUnlockedFloor,
  onHouseUpgraded: (houseRecord) => {
    spawnBurst(houseRecord.x, 2.2, houseRecord.z, particleMat, 14);
    syncCoinHud(true);
    if (activeHouse === houseRecord && worldMode === 'interior') {
      // Smoothly transition into the upgraded Lv.2 interior room
      isTransitioningRoom = true;
      whiteFadeEl.classList.add('active');
      window.setTimeout(() => {
        interiorController.show(houseRecord.level);
        const spawn = interiorController.getSpawn();
        const floorY = interiorController.getFloorY();
        activeSeat = null;
        puppyState.x = spawn.x;
        puppyState.y = floorY;
        puppyState.z = spawn.z;
        puppyState.vx = 0;
        puppyState.vz = 0;
        puppyState.vy = 0;
        puppyState.isGrounded = true;
        puppyState.yaw = spawn.yaw;
        camTarget.set(puppyState.x * 0.35, floorY + 0.72, puppyState.z * 0.35);
        camState.radius = houseRecord.level >= 2 ? 7.8 : 4.6;
        camState.targetRadius = camState.radius;
        updateCameraImmediate();
        whiteFadeEl.classList.remove('active');
        window.setTimeout(() => {
          isTransitioningRoom = false;
        }, 380);
      }, 450);
    }
  },
  elements: {
    shopToggleBtn,
    shopPanel,
    shopCloseBtn,
    shopItemsList,
    placementBar,
    placementNameEl,
    placementRotateBtn,
    placementCancelBtn,
  },
});

// --- World Mode & House Transition State ---
let worldMode = 'exterior'; // 'exterior' | 'interior'
let activeHouse = null;
let isTransitioningRoom = false;
let activeSeat = null; // null | { id, x, y, z, yaw }
let exteriorSavedPos = { x: 0.25, z: 0.25, yaw: 0 };

function enterHouse(houseRecord) {
  if (!houseRecord || isTransitioningRoom || worldMode === 'interior') return;
  isTransitioningRoom = true;
  resetJoystick();
  keys.clear();
  shopController.closeShop();
  contextActionBtn.hidden = true;
  playGameBtn.hidden = true;
  houseActionBar.hidden = true;

  // Face the front door and play exterior door-open animation
  const frontStand = shopController.getHouseFrontStandPos(houseRecord);
  puppyState.yaw = frontStand.yaw + Math.PI;
  shopController.playHouseDoorOpen(houseRecord);

  // Fade screen to pure white while door swings open
  window.setTimeout(() => {
    whiteFadeEl.classList.add('active');
  }, 180);

  window.setTimeout(() => {
    exteriorSavedPos = {
      x: frontStand.x,
      z: frontStand.z,
      yaw: frontStand.yaw,
    };

    activeHouse = houseRecord;
    worldMode = 'interior';
    activeSeat = null;
    exteriorGroup.visible = false;
    shopToggleBtn.hidden = true;
    scene.background = INTERIOR_BG_COLOR;
    scene.environmentIntensity = 0.28;
    interiorController.show(houseRecord.level);
    shopController.resetHouseDoor(houseRecord);

    const spawn = interiorController.getSpawn();
    const floorY = interiorController.getFloorY();
    puppyState.x = spawn.x;
    puppyState.y = floorY;
    puppyState.z = spawn.z;
    puppyState.vx = 0;
    puppyState.vz = 0;
    puppyState.vy = 0;
    puppyState.isGrounded = true;
    puppyState.yaw = spawn.yaw;

    camTarget.set(puppyState.x * 0.35, floorY + 0.72, puppyState.z * 0.35);
    camState.theta = 0.35;
    camState.targetTheta = 0.35;
    camState.phi = 1.08;
    camState.targetPhi = 1.08;
    camState.radius = houseRecord.level >= 2 ? 7.8 : 4.6;
    camState.targetRadius = camState.radius;
    updateCameraImmediate();

    whiteFadeEl.classList.remove('active');
    window.setTimeout(() => {
      isTransitioningRoom = false;
    }, 380);
  }, 720);
}

function exitHouse() {
  if (isTransitioningRoom || worldMode !== 'interior') return;
  isTransitioningRoom = true;
  activeSeat = null;
  resetJoystick();
  keys.clear();
  houseActionBar.hidden = true;

  // Play interior exit door opening animation
  interiorController.playExitDoorOpen();

  // Fade screen to pure white while exit door swings open
  window.setTimeout(() => {
    whiteFadeEl.classList.add('active');
  }, 180);

  window.setTimeout(() => {
    interiorController.hide();
    exteriorGroup.visible = true;
    shopToggleBtn.hidden = false;
    worldMode = 'exterior';
    scene.background = bgTexture;
    scene.environmentIntensity = 0.65;

    const returnPos = activeHouse
      ? shopController.getHouseFrontStandPos(activeHouse)
      : exteriorSavedPos;
    puppyState.x = returnPos.x;
    puppyState.y = 0;
    puppyState.z = returnPos.z;
    puppyState.vx = 0;
    puppyState.vz = 0;
    puppyState.vy = 0;
    puppyState.isGrounded = true;
    puppyState.yaw = returnPos.yaw;

    activeHouse = null;

    camTarget.set(puppyState.x * 0.55, 0.45, puppyState.z * 0.55);
    camState.radius = 7.4;
    camState.targetRadius = 7.4;
    updateCameraImmediate();

    whiteFadeEl.classList.remove('active');
    window.setTimeout(() => {
      isTransitioningRoom = false;
    }, 380);
  }, 720);
}

function sitOnSpot(spot) {
  if (!spot || worldMode !== 'interior' || isTransitioningRoom) return;
  activeSeat = spot;
  puppyState.x = spot.x;
  puppyState.y = spot.y;
  puppyState.z = spot.z;
  puppyState.vx = 0;
  puppyState.vz = 0;
  puppyState.vy = 0;
  puppyState.isGrounded = true;
  puppyState.yaw = spot.yaw;
}

function standUpFromSeat() {
  if (!activeSeat) return;
  const off = activeSeat.standOffset || { dx: 0.56, dz: 0 };
  const resolved = interiorController.resolveCollision(
    activeSeat.x + off.dx,
    activeSeat.z + off.dz,
    0.36
  );
  puppyState.x = resolved.x;
  puppyState.y = interiorController.getFloorY();
  puppyState.z = resolved.z;
  puppyState.vy = 0;
  puppyState.isGrounded = true;
  activeSeat = null;
}

const burstParticles = [];
const particleGeo = new THREE.SphereGeometry(0.055, 8, 8);
const particleMat = new THREE.MeshBasicMaterial({ color: 0xffe066 });
const unlockParticleMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });

function spawnBurst(x, y, z, mat = particleMat, count = 8) {
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2;
    const mesh = new THREE.Mesh(particleGeo, mat);
    mesh.position.set(x, y, z);
    scene.add(mesh);
    burstParticles.push({
      mesh,
      vx: Math.cos(angle) * (1.5 + Math.random() * 1.2),
      vy: 2.2 + Math.random() * 1.6,
      vz: Math.sin(angle) * (1.5 + Math.random() * 1.2),
      life: 0.48,
    });
  }
}

// --- Unlock Tile Action ---
function tryUnlockWall(wall) {
  if (!wall) return false;
  const cost = getUnlockCost();
  if (!spendCoins(cost)) {
    return false;
  }

  addTileMesh(wall.targetGx, wall.targetGz, true);
  spawnBurst(wall.cx, 0.5, wall.cz, unlockParticleMat, 12);
  rebuildWalls();
  return true;
}

// --- Collision Resolution Against Opaque Walls, Houses & Unlocked Tiles ---
function resolveMovementCollision(nextX, nextZ) {
  if (worldMode === 'interior') {
    return interiorController.resolveCollision(nextX, nextZ, 0.36);
  }

  let x = nextX;
  let z = nextZ;

  // Push puppy circle out of every opaque wall AABB
  for (let pass = 0; pass < 2; pass += 1) {
    for (const w of boundaryWalls) {
      const closestX = THREE.MathUtils.clamp(x, w.minX, w.maxX);
      const closestZ = THREE.MathUtils.clamp(z, w.minZ, w.maxZ);
      const dx = x - closestX;
      const dz = z - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < PUPPY_RADIUS * PUPPY_RADIUS) {
        if (distSq > 0.000001) {
          const dist = Math.sqrt(distSq);
          const push = PUPPY_RADIUS - dist;
          x += (dx / dist) * push;
          z += (dz / dist) * push;
        } else {
          // Center inside AABB: push out along shallowest axis
          const penLeft = Math.abs(x - w.minX);
          const penRight = Math.abs(w.maxX - x);
          const penTop = Math.abs(z - w.minZ);
          const penBottom = Math.abs(w.maxZ - z);
          const minPen = Math.min(penLeft, penRight, penTop, penBottom);
          if (minPen === penLeft) x = w.minX - PUPPY_RADIUS;
          else if (minPen === penRight) x = w.maxX + PUPPY_RADIUS;
          else if (minPen === penTop) z = w.minZ - PUPPY_RADIUS;
          else z = w.maxZ + PUPPY_RADIUS;
        }
      }
    }

    const houseResolved = shopController.resolveHouseCollisions(
      x,
      z,
      PUPPY_RADIUS
    );
    x = houseResolved.x;
    z = houseResolved.z;
  }

  // Safety clamp to nearest unlocked tile interior if ever outside
  let insideAny = false;
  let bestTileX = 0;
  let bestTileZ = 0;
  let bestDistSq = Infinity;

  for (const key of unlockedTiles) {
    const [gx, gz] = key.split(',').map(Number);
    const tx = gx * TILE_SIZE;
    const tz = gz * TILE_SIZE;
    const half = TILE_HALF;
    if (
      x >= tx - half &&
      x <= tx + half &&
      z >= tz - half &&
      z <= tz + half
    ) {
      insideAny = true;
      break;
    }
    const cx = THREE.MathUtils.clamp(x, tx - half, tx + half);
    const cz = THREE.MathUtils.clamp(z, tz - half, tz + half);
    const d2 = (x - cx) ** 2 + (z - cz) ** 2;
    if (d2 < bestDistSq) {
      bestDistSq = d2;
      bestTileX = cx;
      bestTileZ = cz;
    }
  }

  if (!insideAny) {
    x = bestTileX;
    z = bestTileZ;
  }

  return { x, z };
}

// --- SE PLAY Solo Rhythm Mini-Game Integration ---
let isPlayingMiniGame = false;
let bestMiniGameScore = 0;
let miniGameSoundEnabled = true;
let activeRunCredited = false;

function formatLives(lives, maxLives) {
  const safe = Math.max(0, Math.min(maxLives, lives));
  return '♥'.repeat(safe) + '♡'.repeat(Math.max(0, maxLives - safe));
}

const rhythmEngine = new EndlessRhythmGame({
  canvas: rhythmCanvas,
  bgmAudio,
  onHudUpdate: ({ score, bestScore, combo, lives, maxLives, coinsEarned }) => {
    rhythmHudScore.textContent = score.toLocaleString();
    if (rhythmHudBest) rhythmHudBest.textContent = bestScore.toLocaleString();
    rhythmHudCombo.textContent = `${combo} COMBO`;
    rhythmHudLives.textContent = formatLives(lives, maxLives);
    rhythmHudCoins.textContent = `+${coinsEarned}`;
  },
  onBestScore: (nextBest) => {
    bestMiniGameScore = Math.max(bestMiniGameScore, nextBest);
  },
  onGameOver: ({ score, bestScore, isNewBest, maxCombo, hits, coinsEarned }) => {
    bestMiniGameScore = Math.max(bestMiniGameScore, bestScore);
    if (!activeRunCredited && coinsEarned > 0) {
      addCoins(coinsEarned);
      activeRunCredited = true;
    }
    rhythmResultNewBest.hidden = !isNewBest;
    rhythmResultScore.textContent = score.toLocaleString();
    rhythmResultCoins.textContent = `+${coinsEarned}`;
    rhythmResultMeta.textContent = `적중 ${hits}개 · 최대 ${maxCombo} 연속타`;
    rhythmResultOverlay.hidden = false;
  },
});

function openMiniGame() {
  if (isPlayingMiniGame) return;
  isPlayingMiniGame = true;
  activeRunCredited = false;
  resetJoystick();
  keys.clear();

  rhythmResultOverlay.hidden = true;
  rhythmOverlay.hidden = false;
  rhythmEngine.sound.setEnabled(miniGameSoundEnabled);
  rhythmEngine.start(bestMiniGameScore);
}

function closeMiniGame() {
  if (!isPlayingMiniGame) return;
  const stats = rhythmEngine.getRunStats();
  const pendingCoins = !activeRunCredited
    ? calculateCoinsEarned({
        elapsedMs: stats.elapsedMs,
        hits: stats.hits,
        bossesCleared: stats.bossesCleared,
      })
    : 0;
  rhythmEngine.stop();
  rhythmResultOverlay.hidden = true;
  rhythmOverlay.hidden = true;
  isPlayingMiniGame = false;
  if (pendingCoins > 0) {
    addCoins(pendingCoins);
    activeRunCredited = true;
  }
}

rhythmExitBtn.addEventListener('click', closeMiniGame);
rhythmBackBtn.addEventListener('click', closeMiniGame);
rhythmRetryBtn.addEventListener('click', () => {
  activeRunCredited = false;
  rhythmResultOverlay.hidden = true;
  rhythmEngine.start(bestMiniGameScore);
});

rhythmSoundBtn.addEventListener('click', () => {
  miniGameSoundEnabled = !miniGameSoundEnabled;
  rhythmEngine.sound.setEnabled(miniGameSoundEnabled);
  rhythmSoundBtn.textContent = miniGameSoundEnabled ? 'SOUND ON' : 'SOUND OFF';
  rhythmSoundBtn.setAttribute('aria-pressed', String(!miniGameSoundEnabled));
});

const storyPlayer = createStoryPlayer({
  onRewardCoins: (amount) => {
    addCoins(amount);
    syncStoryProgressBadge();
  },
  onClose: () => {
    syncStoryProgressBadge();
  },
});

function syncStoryProgressBadge() {
  if (storyProgressBadge) {
    storyProgressBadge.textContent = `제1장 스토리 (${storyPlayer.getCompletedCount()}/${storyPlayer.getTotalScenes()})`;
  }
}
syncStoryProgressBadge();

storyMainBtn.addEventListener('click', () => {
  if (isPlayingMiniGame || isTransitioningRoom) return;
  resetJoystick();
  keys.clear();
  shopController.closeShop();
  storyPlayer.open();
});

// --- Contextual Action State (Wall Unlock / Corner Mini-Game / House / Seat) ---
let currentContextAction = null; // { type: 'minigame' } | { type: 'unlock', wall }
let activeHousePrompt = null;
let housePrimaryAction = null; // { type: 'enter', house } | { type: 'exit' } | { type: 'sit', spot } | { type: 'stand' }

contextActionBtn.addEventListener('click', () => {
  if (!currentContextAction || isPlayingMiniGame || isTransitioningRoom) return;
  if (currentContextAction.type === 'unlock') {
    tryUnlockWall(currentContextAction.wall);
  } else if (currentContextAction.type === 'story') {
    storyPlayer.open();
  }
});

playGameBtn.addEventListener('click', () => {
  if (isPlayingMiniGame || isTransitioningRoom) return;
  openMiniGame();
});

housePrimaryBtn.addEventListener('click', () => {
  if (!housePrimaryAction || isPlayingMiniGame || isTransitioningRoom) return;
  if (housePrimaryAction.type === 'enter') {
    enterHouse(housePrimaryAction.house);
  } else if (housePrimaryAction.type === 'exit') {
    exitHouse();
  } else if (housePrimaryAction.type === 'sit') {
    sitOnSpot(housePrimaryAction.spot);
  } else if (housePrimaryAction.type === 'stand') {
    standUpFromSeat();
  }
});

houseUpgradeBtn.addEventListener('click', () => {
  if (!activeHousePrompt || isPlayingMiniGame || isTransitioningRoom) return;
  shopController.upgradeHouse(activeHousePrompt);
});

function syncUpgradeButton(houseRecord) {
  if (!houseRecord) {
    houseUpgradeBtn.hidden = true;
    activeHousePrompt = null;
    return;
  }
  activeHousePrompt = houseRecord;
  const tier = getHouseTier(houseRecord.level);
  houseUpgradeBtn.hidden = false;
  if (tier.upgradeCost === null) {
    houseUpgradeBtn.className = 'house-btn house-btn--upgrade locked';
    houseUpgradeLabel.textContent = `Lv.${houseRecord.level} 최고 등급`;
    return;
  }
  const canAfford = coins >= tier.upgradeCost;
  houseUpgradeBtn.className = canAfford
    ? 'house-btn house-btn--upgrade'
    : 'house-btn house-btn--upgrade locked';
  houseUpgradeLabel.textContent = `Lv.${houseRecord.level}→${houseRecord.level + 1} (${tier.upgradeCost})`;
}

function updateContextualPrompt() {
  if (
    isPlayingMiniGame ||
    isTransitioningRoom ||
    storyPlayer.isOpen() ||
    shopController.isPlacing()
  ) {
    contextActionBtn.hidden = true;
    playGameBtn.hidden = true;
    houseActionBar.hidden = true;
    return;
  }

  if (worldMode === 'interior') {
    contextActionBtn.hidden = true;
    playGameBtn.hidden = true;

    if (activeSeat) {
      housePrimaryAction = { type: 'stand' };
      housePrimaryBtn.className = 'house-btn house-btn--sit';
      housePrimaryBtn.textContent = '일어나기';
      housePrimaryBtn.hidden = false;
      houseUpgradeBtn.hidden = true;
      houseActionBar.hidden = false;
      return;
    }

    const nearSeat = interiorController.getNearestSeat(puppyState.x, puppyState.z);
    if (nearSeat) {
      housePrimaryAction = { type: 'sit', spot: nearSeat };
      housePrimaryBtn.className = 'house-btn house-btn--sit';
      housePrimaryBtn.textContent = `앉기 · ${nearSeat.label}`;
      housePrimaryBtn.hidden = false;
      houseUpgradeBtn.hidden = true;
      houseActionBar.hidden = false;
      return;
    }

    const distToExit = interiorController.getDistanceToExit(puppyState.x, puppyState.z);
    if (distToExit <= 1.45) {
      housePrimaryAction = { type: 'exit' };
      housePrimaryBtn.className = 'house-btn house-btn--primary';
      housePrimaryBtn.textContent = '나가기';
      housePrimaryBtn.hidden = false;
      syncUpgradeButton(activeHouse);
      houseActionBar.hidden = false;
      return;
    }

    housePrimaryAction = null;
    housePrimaryBtn.hidden = true;
    syncUpgradeButton(activeHouse);
    houseActionBar.hidden = !activeHouse;
    return;
  }

  // Exterior mode
  // 1. Check nearby placed house door
  const nearHouse = shopController.getNearestHouseInteraction(
    puppyState.x,
    puppyState.z
  );
  if (nearHouse) {
    currentContextAction = null;
    contextActionBtn.hidden = true;
    playGameBtn.hidden = true;

    housePrimaryAction = { type: 'enter', house: nearHouse };
    housePrimaryBtn.className = 'house-btn house-btn--primary';
    housePrimaryBtn.textContent = '들어가기';
    housePrimaryBtn.hidden = false;
    syncUpgradeButton(nearHouse);
    houseActionBar.hidden = false;
    return;
  }

  housePrimaryAction = null;
  houseActionBar.hidden = true;

  // 2. Check corner mini-game zone & story altar zone
  const distToStory = Math.hypot(
    puppyState.x - STORY_ZONE_POS.x,
    puppyState.z - STORY_ZONE_POS.z
  );
  if (distToStory <= STORY_ZONE_RADIUS) {
    currentContextAction = { type: 'story' };
    playGameBtn.hidden = true;
    contextActionBtn.className = 'story';
    contextActionLabel.textContent = '📖 마법의 잔향 스토리 보기';
    contextActionBtn.hidden = false;
    return;
  }

  const distToGame = Math.hypot(
    puppyState.x - GAME_ZONE_POS.x,
    puppyState.z - GAME_ZONE_POS.z
  );
  if (distToGame <= GAME_ZONE_RADIUS) {
    currentContextAction = { type: 'minigame' };
    contextActionBtn.hidden = true;
    playGameBtn.hidden = false;
    return;
  }

  playGameBtn.hidden = true;

  // 3. Check nearest opaque unlock wall
  let nearestWall = null;
  let nearestDist = 1.15;
  for (const w of boundaryWalls) {
    const cx = THREE.MathUtils.clamp(puppyState.x, w.minX, w.maxX);
    const cz = THREE.MathUtils.clamp(puppyState.z, w.minZ, w.maxZ);
    const d = Math.hypot(puppyState.x - cx, puppyState.z - cz);
    if (d < nearestDist) {
      nearestDist = d;
      nearestWall = w;
    }
  }

  if (nearestWall) {
    const cost = getUnlockCost();
    const canAfford = coins >= cost;
    currentContextAction = { type: 'unlock', wall: nearestWall };
    contextActionBtn.className = canAfford ? '' : 'locked';
    contextActionLabel.textContent = canAfford
      ? `땅 해금 (${cost})`
      : `땅 해금 (${cost} 필요)`;
    contextActionBtn.hidden = false;
    return;
  }

  currentContextAction = null;
  contextActionBtn.hidden = true;
}

// --- Camera Orbit State (Swipe Only Moves Camera) ---
const camTarget = new THREE.Vector3(0, 0.45, 0);
const camState = {
  theta: 0.65,
  phi: 1.02,
  radius: 7.4,
  targetTheta: 0.65,
  targetPhi: 1.02,
  targetRadius: 7.4,
};

function updateCameraImmediate() {
  const sinPhi = Math.sin(camState.phi);
  camera.position.set(
    camTarget.x + camState.radius * sinPhi * Math.sin(camState.theta),
    camTarget.y + camState.radius * Math.cos(camState.phi),
    camTarget.z + camState.radius * sinPhi * Math.cos(camState.theta)
  );
  camera.lookAt(camTarget);
}
updateCameraImmediate();

// --- Input State: Virtual Joystick (Bottom Left) ---
const joyInput = { x: 0, y: 0 };
let joyPointerId = null;
const JOY_MAX_RADIUS = 42;

function updateJoystickFromEvent(e) {
  const rect = joystickBase.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  let dx = e.clientX - cx;
  let dy = e.clientY - cy;
  const dist = Math.hypot(dx, dy);

  if (dist > JOY_MAX_RADIUS) {
    dx = (dx / dist) * JOY_MAX_RADIUS;
    dy = (dy / dist) * JOY_MAX_RADIUS;
  }

  joystickKnob.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
  joyInput.x = dx / JOY_MAX_RADIUS;
  joyInput.y = dy / JOY_MAX_RADIUS;
}

function resetJoystick() {
  joyPointerId = null;
  joyInput.x = 0;
  joyInput.y = 0;
  joystickZone.classList.remove('active');
  joystickKnob.style.transform = 'translate3d(0, 0, 0)';
}

joystickZone.addEventListener('pointerdown', (e) => {
  if (isPlayingMiniGame || storyPlayer.isOpen()) return;
  e.preventDefault();
  e.stopPropagation();
  if (joyPointerId !== null) return;
  joyPointerId = e.pointerId;
  joystickZone.setPointerCapture(e.pointerId);
  joystickZone.classList.add('active');
  updateJoystickFromEvent(e);
});

joystickZone.addEventListener('pointermove', (e) => {
  if (e.pointerId !== joyPointerId) return;
  e.preventDefault();
  updateJoystickFromEvent(e);
});

joystickZone.addEventListener('pointerup', (e) => {
  if (e.pointerId !== joyPointerId) return;
  resetJoystick();
});

joystickZone.addEventListener('pointercancel', (e) => {
  if (e.pointerId !== joyPointerId) return;
  resetJoystick();
});

// --- Input State: Jump Button (Bottom Right) ---
function triggerJump() {
  if (isPlayingMiniGame || isTransitioningRoom || storyPlayer.isOpen()) return;
  if (activeSeat) {
    standUpFromSeat();
  }
  if (puppyState.isGrounded) {
    puppyState.vy = JUMP_VELOCITY;
    puppyState.isGrounded = false;
  }
}

jumpBtn.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopPropagation();
  jumpBtn.classList.add('pressed');
  triggerJump();
});

const releaseJumpBtn = () => jumpBtn.classList.remove('pressed');
jumpBtn.addEventListener('pointerup', releaseJumpBtn);
jumpBtn.addEventListener('pointercancel', releaseJumpBtn);
jumpBtn.addEventListener('pointerleave', releaseJumpBtn);

// --- Keyboard Support ---
const keys = new Set();
window.addEventListener('keydown', (e) => {
  if (storyPlayer.isOpen()) {
    if (e.code === 'Escape') storyPlayer.close();
    return;
  }
  if (isPlayingMiniGame) {
    if (e.code === 'Escape') closeMiniGame();
    return;
  }
  if (e.code === 'Space') {
    e.preventDefault();
    triggerJump();
    jumpBtn.classList.add('pressed');
  }
  keys.add(e.code);
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') {
    jumpBtn.classList.remove('pressed');
  }
  keys.delete(e.code);
});

// --- Screen Swipe to Orbit Camera + Tap Interaction on Walls/Arcade ---
const activeCanvasPointers = new Map();
const pointerTapStart = new Map();
let lastPinchDist = null;
const raycaster = new THREE.Raycaster();
const tapNdc = new THREE.Vector2();

function getPinchDistance() {
  const pts = Array.from(activeCanvasPointers.values());
  if (pts.length < 2) return null;
  return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
}

canvas.addEventListener('pointerdown', (e) => {
  if (isPlayingMiniGame || storyPlayer.isOpen()) return;
  e.preventDefault();
  canvas.setPointerCapture(e.pointerId);
  activeCanvasPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  pointerTapStart.set(e.pointerId, { x: e.clientX, y: e.clientY, moved: false });
  if (activeCanvasPointers.size === 2) {
    lastPinchDist = getPinchDistance();
  }
});

canvas.addEventListener('pointermove', (e) => {
  if (shopController.isPlacing()) {
    shopController.updatePlacementPointer(e.clientX, e.clientY);
  }
  const prev = activeCanvasPointers.get(e.pointerId);
  if (!prev) return;
  e.preventDefault();

  const dx = e.clientX - prev.x;
  const dy = e.clientY - prev.y;
  prev.x = e.clientX;
  prev.y = e.clientY;

  const start = pointerTapStart.get(e.pointerId);
  if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) {
    start.moved = true;
  }

  if (activeCanvasPointers.size === 1) {
    camState.targetTheta -= dx * 0.0075;
    camState.targetPhi = THREE.MathUtils.clamp(
      camState.targetPhi - dy * 0.006,
      0.32,
      1.42
    );
  } else if (activeCanvasPointers.size === 2) {
    const dist = getPinchDistance();
    if (dist !== null && lastPinchDist !== null) {
      const delta = lastPinchDist - dist;
      camState.targetRadius = THREE.MathUtils.clamp(
        camState.targetRadius + delta * 0.02,
        4.4,
        15.0
      );
    }
    lastPinchDist = dist;
  }
});

function handleCanvasTap(clientX, clientY) {
  if (isTransitioningRoom) return;

  if (shopController.isPlacing()) {
    shopController.confirmPlacementAt(clientX, clientY);
    return;
  }

  tapNdc.x = (clientX / window.innerWidth) * 2 - 1;
  tapNdc.y = -(clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(tapNdc, camera);

  if (worldMode === 'interior') {
    const hits = raycaster.intersectObjects([interiorController.group], true);
    for (const hit of hits) {
      if (hit.object.userData.isInteriorSeat) {
        if (activeSeat) {
          standUpFromSeat();
        } else {
          const spot = interiorController.getNearestSeat(
            hit.point.x,
            hit.point.z,
            2.2
          );
          if (spot) sitOnSpot(spot);
        }
        return;
      }
      if (hit.object.userData.isInteriorExitDoor) {
        exitHouse();
        return;
      }
    }
    return;
  }

  const hits = raycaster.intersectObjects([exteriorGroup], true);
  for (const hit of hits) {
    const hitObj = hit.object;
    if (hitObj.userData.isStoryAltar) {
      storyPlayer.open();
      return;
    }
    if (hitObj.userData.isMiniGameStand) {
      openMiniGame();
      return;
    }
    if (hitObj.userData.houseRecord) {
      enterHouse(hitObj.userData.houseRecord);
      return;
    }
    if (hitObj.userData.wallRecord) {
      tryUnlockWall(hitObj.userData.wallRecord);
      return;
    }
  }
}

function removeCanvasPointer(e) {
  const start = pointerTapStart.get(e.pointerId);
  if (start && !start.moved && activeCanvasPointers.size === 1) {
    handleCanvasTap(e.clientX, e.clientY);
  }
  pointerTapStart.delete(e.pointerId);
  activeCanvasPointers.delete(e.pointerId);
  if (activeCanvasPointers.size < 2) {
    lastPinchDist = null;
  }
}

canvas.addEventListener('pointerup', removeCanvasPointer);
canvas.addEventListener('pointercancel', removeCanvasPointer);

canvas.addEventListener(
  'wheel',
  (e) => {
    if (isPlayingMiniGame || storyPlayer.isOpen()) return;
    e.preventDefault();
    camState.targetRadius = THREE.MathUtils.clamp(
      camState.targetRadius + e.deltaY * 0.004,
      4.4,
      15.0
    );
  },
  { passive: false }
);

// --- Resize Handler ---
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// --- Helpers ---
function shortestAngleDiff(from, to) {
  let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

const camForwardXZ = new THREE.Vector3();
const camRightXZ = new THREE.Vector3();
const upVec = new THREE.Vector3(0, 1, 0);

// --- Main Loop ---
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // Animate newly unlocked tiles popping in
  for (let i = animatingTiles.length - 1; i >= 0; i -= 1) {
    const item = animatingTiles[i];
    item.progress = Math.min(1, item.progress + dt * 4.2);
    const s = 1 - Math.pow(1 - item.progress, 3);
    item.group.scale.setScalar(0.08 + 0.92 * s);
    if (item.progress >= 1) {
      item.group.scale.setScalar(1);
      animatingTiles.splice(i, 1);
    }
  }

  // Animate corner mini-game badge & story altar
  floatingBadge.rotation.y += dt * 1.8;
  floatingBadge.position.y = 1.12 + Math.sin(elapsed * 2.6) * 0.06;
  altarStar.rotation.y -= dt * 1.6;
  altarStar.position.y = 1.05 + Math.sin(elapsed * 2.4 + 1) * 0.06;

  // Update placed houses & interior animations
  const nearSeatPreview =
    worldMode === 'interior' && !activeSeat
      ? interiorController.getNearestSeat(puppyState.x, puppyState.z)
      : null;
  shopController.update(dt);
  interiorController.update(
    dt,
    elapsed,
    camera,
    nearSeatPreview,
    Boolean(activeSeat)
  );

  if (!isPlayingMiniGame && !storyPlayer.isOpen()) {
    // 1. Camera smoothly follows puppy gently + orbits
    const floorY = worldMode === 'interior' ? interiorController.getFloorY() : 0;
    const followWeight = worldMode === 'interior' ? 0.35 : 0.55;
    const targetY = worldMode === 'interior' ? floorY + 0.75 : 0.45;
    camTarget.x += (puppyState.x * followWeight - camTarget.x) * (1 - Math.exp(-5 * dt));
    camTarget.y += (targetY - camTarget.y) * (1 - Math.exp(-5 * dt));
    camTarget.z += (puppyState.z * followWeight - camTarget.z) * (1 - Math.exp(-5 * dt));

    const minRad = worldMode === 'interior' ? 3.0 : 4.4;
    const maxRad =
      worldMode === 'interior'
        ? interiorController.getActiveLevel() >= 2
          ? 12.5
          : 6.2
        : 15.0;
    camState.targetRadius = THREE.MathUtils.clamp(camState.targetRadius, minRad, maxRad);

    const camLerp = 1 - Math.exp(-12 * dt);
    camState.theta += (camState.targetTheta - camState.theta) * camLerp;
    camState.phi += (camState.targetPhi - camState.phi) * camLerp;
    camState.radius += (camState.targetRadius - camState.radius) * camLerp;
    updateCameraImmediate();

    // 2. Gather movement input (frozen during door transition)
    let inX = isTransitioningRoom ? 0 : joyInput.x;
    let inY = isTransitioningRoom ? 0 : joyInput.y;

    if (!isTransitioningRoom) {
      if (keys.has('KeyA') || keys.has('ArrowLeft')) inX -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) inX += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) inY -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) inY += 1;
    }

    const inputMag = Math.hypot(inX, inY);
    if (inputMag > 1) {
      inX /= inputMag;
      inY /= inputMag;
    }

    // Moving joystick/keys while seated stands the puppy up smoothly
    if (activeSeat && inputMag > 0.18) {
      standUpFromSeat();
    }

    if (activeSeat) {
      puppyState.x = activeSeat.x;
      puppyState.y = activeSeat.y;
      puppyState.z = activeSeat.z;
      puppyState.vx = 0;
      puppyState.vz = 0;
      puppyState.vy = 0;
      puppyState.isGrounded = true;
      puppyState.yaw = activeSeat.yaw;
    } else {
      camera.getWorldDirection(camForwardXZ);
      camForwardXZ.y = 0;
      if (camForwardXZ.lengthSq() > 0.0001) {
        camForwardXZ.normalize();
      } else {
        camForwardXZ.set(0, 0, -1);
      }
      camRightXZ.crossVectors(camForwardXZ, upVec).normalize();

      const moveX = camRightXZ.x * inX + camForwardXZ.x * -inY;
      const moveZ = camRightXZ.z * inX + camForwardXZ.z * -inY;
      const moveStrength = Math.min(1, Math.hypot(inX, inY));

      const targetVx = moveX * PUPPY_SPEED;
      const targetVz = moveZ * PUPPY_SPEED;
      const velLerp = 1 - Math.exp(-14 * dt);
      puppyState.vx += (targetVx - puppyState.vx) * velLerp;
      puppyState.vz += (targetVz - puppyState.vz) * velLerp;

      if (!isTransitioningRoom) {
        const resolved = resolveMovementCollision(
          puppyState.x + puppyState.vx * dt,
          puppyState.z + puppyState.vz * dt
        );
        puppyState.x = resolved.x;
        puppyState.z = resolved.z;
      }

      if (moveStrength > 0.08) {
        const targetYaw = Math.atan2(moveX, moveZ);
        const diff = shortestAngleDiff(puppyState.yaw, targetYaw);
        puppyState.yaw += diff * (1 - Math.exp(-12 * dt));
      }

      // 3. Jump & Gravity
      if (!puppyState.isGrounded || puppyState.vy > 0 || puppyState.y > floorY) {
        puppyState.vy += GRAVITY * dt;
        puppyState.y += puppyState.vy * dt;
        if (puppyState.y <= floorY) {
          puppyState.y = floorY;
          puppyState.vy = 0;
          puppyState.isGrounded = true;
        }
      }
    }

    puppyRoot.position.set(puppyState.x, puppyState.y, puppyState.z);
    puppyRoot.rotation.y = puppyState.yaw;

    // Update shadow
    puppyShadow.visible = !activeSeat;
    puppyShadow.position.x = puppyState.x;
    puppyShadow.position.y = floorY + 0.008;
    puppyShadow.position.z = puppyState.z;
    const shadowScale = Math.max(0.45, 1 - (puppyState.y - floorY) * 0.25);
    puppyShadow.scale.setScalar(shadowScale);
    shadowMat.opacity = 0.28 * shadowScale;

    // 4. Procedural Step-by-Step Walk / Sit Rigging
    if (rigController && puppyLoaded) {
      rigController.update(dt, elapsed, {
        speed: Math.hypot(puppyState.vx, puppyState.vz),
        maxSpeed: PUPPY_SPEED,
        isGrounded: puppyState.isGrounded,
        vy: puppyState.vy,
        isSitting: Boolean(activeSeat),
      });
    }

    // 5. Single Starter Coin (only in exterior mode)
    if (worldMode === 'exterior' && !starterCoinCollected) {
      coinGroup.position.set(
        STARTER_COIN_POS.x,
        0.52 + Math.sin(elapsed * 2.8) * 0.08,
        STARTER_COIN_POS.z
      );
      coinGroup.rotation.y += dt * 1.9;

      const distToPuppy = Math.hypot(
        puppyState.x - STARTER_COIN_POS.x,
        puppyState.z - STARTER_COIN_POS.z
      );
      if (distToPuppy < 0.72 && puppyState.y < 1.15) {
        starterCoinCollected = true;
        coinGroup.visible = false;
        addCoins(1);
        spawnBurst(STARTER_COIN_POS.x, 0.55, STARTER_COIN_POS.z, particleMat, 10);
      }
    }

    updateContextualPrompt();
  }

  // 6. Burst Particles
  for (let i = burstParticles.length - 1; i >= 0; i -= 1) {
    const p = burstParticles[i];
    p.life -= dt;
    if (p.life <= 0) {
      scene.remove(p.mesh);
      burstParticles.splice(i, 1);
      continue;
    }
    p.vy -= 9.8 * dt;
    p.mesh.position.x += p.vx * dt;
    p.mesh.position.y += p.vy * dt;
    p.mesh.position.z += p.vz * dt;
    p.mesh.scale.setScalar(p.life / 0.48);
  }

  renderer.render(scene, camera);
}

animate();
