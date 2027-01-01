import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// --- Lv.1 Cozy Interior Room Config ---
const LV1_CONFIG = {
  floorY: 0,
  spawn: { x: -1.0, z: 1.18, yaw: Math.PI },
  exitPos: { x: -1.0, z: 1.62 },
  bounds: { minX: -2.42, maxX: 2.42, minZ: -1.5, maxZ: 1.58 },
  furnitureBoxes: [
    { minX: -2.72, maxX: -1.72, minZ: -1.38, maxZ: 0.68 }, // Sofa
    { minX: -1.26, maxX: -0.04, minZ: -0.88, maxZ: 0.58 }, // Coffee table
    { minX: -0.24, maxX: 1.9, minZ: -1.78, maxZ: -1.18 }, // Cabinet
  ],
  seats: [
    {
      id: 'lv1-sofa-left',
      label: '소파 왼쪽',
      x: -2.06,
      y: 0.68,
      z: 0.14,
      yaw: Math.PI / 2,
      standOffset: { dx: 0.58, dz: 0 },
    },
    {
      id: 'lv1-sofa-mid',
      label: '소파 가운데',
      x: -2.06,
      y: 0.68,
      z: -0.52,
      yaw: Math.PI / 2,
      standOffset: { dx: 0.58, dz: 0 },
    },
    {
      id: 'lv1-sofa-right',
      label: '소파 오른쪽',
      x: -2.06,
      y: 0.68,
      z: -1.0,
      yaw: Math.PI / 2,
      standOffset: { dx: 0.58, dz: 0 },
    },
  ],
};

// --- Lv.2 Luxury Wood Villa Room Config ---
const LV2_CONFIG = {
  floorY: 0.17,
  spawn: { x: 0, z: 3.65, yaw: Math.PI },
  exitPos: { x: 0, z: 4.55 },
  bounds: { minX: -7.55, maxX: 7.55, minZ: -4.48, maxZ: 4.58 },
  furnitureBoxes: [
    { minX: -6.88, maxX: -2.1, minZ: -2.65, maxZ: -1.38 }, // Main sofa
    { minX: -6.88, maxX: -5.42, minZ: -1.72, maxZ: 0.36 }, // Sofa chaise
    { minX: -5.22, maxX: -3.08, minZ: -0.55, maxZ: 1.22 }, // Coffee table
    { minX: -7.35, maxX: -2.05, minZ: -4.82, maxZ: -3.94 }, // Media console
    { minX: 1.82, maxX: 7.6, minZ: -4.8, maxZ: -3.55 }, // Kitchen cabinets
    { minX: 2.7, maxX: 6.7, minZ: -2.4, maxZ: -1.02 }, // Kitchen island
    { minX: 1.78, maxX: 4.82, minZ: 0.0, maxZ: 1.7 }, // Dining table
  ],
  seats: [
    // Sofa seats (4 cushions facing +Z)
    {
      id: 'lv2-sofa-1',
      label: '소파 1번 자리',
      x: -6.22,
      y: 0.85,
      z: -1.91,
      yaw: 0,
      standOffset: { dx: 0, dz: 0.82 },
    },
    {
      id: 'lv2-sofa-2',
      label: '소파 2번 자리',
      x: -5.07,
      y: 0.85,
      z: -1.91,
      yaw: 0,
      standOffset: { dx: 0, dz: 0.82 },
    },
    {
      id: 'lv2-sofa-3',
      label: '소파 3번 자리',
      x: -3.92,
      y: 0.85,
      z: -1.91,
      yaw: 0,
      standOffset: { dx: 0, dz: 0.82 },
    },
    {
      id: 'lv2-sofa-4',
      label: '소파 4번 자리',
      x: -2.77,
      y: 0.85,
      z: -1.91,
      yaw: 0,
      standOffset: { dx: 0, dz: 0.82 },
    },
    // Chaise lounge (facing +X)
    {
      id: 'lv2-chaise',
      label: '카우치 자리',
      x: -6.12,
      y: 0.87,
      z: -0.42,
      yaw: Math.PI / 2,
      standOffset: { dx: 0.85, dz: 0 },
    },
    // Dining chairs front row (facing -Z toward dining table)
    {
      id: 'lv2-chair-f1',
      label: '식탁 앞 왼쪽 의자',
      x: 2.35,
      y: 0.64,
      z: 2.05,
      yaw: Math.PI,
      standOffset: { dx: 0, dz: 0.72 },
    },
    {
      id: 'lv2-chair-f2',
      label: '식탁 앞 가운데 의자',
      x: 3.3,
      y: 0.64,
      z: 2.05,
      yaw: Math.PI,
      standOffset: { dx: 0, dz: 0.72 },
    },
    {
      id: 'lv2-chair-f3',
      label: '식탁 앞 오른쪽 의자',
      x: 4.25,
      y: 0.64,
      z: 2.05,
      yaw: Math.PI,
      standOffset: { dx: 0, dz: 0.72 },
    },
    // Dining chairs back row (facing +Z toward dining table)
    {
      id: 'lv2-chair-b1',
      label: '식탁 뒤 왼쪽 의자',
      x: 2.35,
      y: 0.64,
      z: -0.35,
      yaw: 0,
      standOffset: { dx: 0, dz: -0.72 },
    },
    {
      id: 'lv2-chair-b2',
      label: '식탁 뒤 가운데 의자',
      x: 3.3,
      y: 0.64,
      z: -0.35,
      yaw: 0,
      standOffset: { dx: 0, dz: -0.72 },
    },
    {
      id: 'lv2-chair-b3',
      label: '식탁 뒤 오른쪽 의자',
      x: 4.25,
      y: 0.64,
      z: -0.35,
      yaw: 0,
      standOffset: { dx: 0, dz: -0.72 },
    },
  ],
};

function setGroupListVisible(list, visible) {
  for (const obj of list) {
    obj.visible = visible;
  }
}

/**
 * Loads and manages both Lv.1 (cozy-interior.glb) and Lv.2 (luxury-wood-villa.glb)
 * interiors, exit door animations, cutaway walls/roof, collisions, and position-based seating.
 */
export function createHouseInteriorController(scene) {
  const interiorGroup = new THREE.Group();
  interiorGroup.visible = false;
  scene.add(interiorGroup);

  const lv1Group = new THREE.Group();
  const lv2Group = new THREE.Group();
  lv1Group.visible = false;
  lv2Group.visible = false;
  interiorGroup.add(lv1Group);
  interiorGroup.add(lv2Group);

  // Subtle floor ring highlighting the seat targeted from the puppy's standing spot
  const seatMarker = new THREE.Mesh(
    new THREE.RingGeometry(0.22, 0.3, 28),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    })
  );
  seatMarker.rotation.x = -Math.PI / 2;
  seatMarker.visible = false;
  interiorGroup.add(seatMarker);

  // Lighting for Lv.1 & Lv.2 rooms
  const lv1WarmLight = new THREE.PointLight(0xffd28a, 1.8, 9.5, 1.4);
  lv1WarmLight.position.set(1.55, 1.65, -1.43);
  lv1Group.add(lv1WarmLight);

  const lv1FillLight = new THREE.PointLight(0xfff4e0, 0.9, 12, 1.2);
  lv1FillLight.position.set(-0.3, 2.35, 0.2);
  lv1Group.add(lv1FillLight);

  const lv2LivingLight = new THREE.PointLight(0xffe1ad, 2.2, 16, 1.2);
  lv2LivingLight.position.set(-4.2, 3.2, -0.5);
  lv2Group.add(lv2LivingLight);

  const lv2DiningLight = new THREE.PointLight(0xfff2d6, 2.3, 16, 1.2);
  lv2DiningLight.position.set(3.5, 3.1, 0.6);
  lv2Group.add(lv2DiningLight);

  let activeLevel = 1;
  let activeConfig = LV1_CONFIG;

  const rooms = {
    1: {
      group: lv1Group,
      loaded: false,
      mixer: null,
      actions: [],
      isOpeningDoor: false,
      doorAnimTime: 0,
      cutaway: { ceiling: [], leftWall: [], rightWall: [], backWall: [], frontWalls: [] },
    },
    2: {
      group: lv2Group,
      loaded: false,
      mixer: null,
      actions: [],
      isOpeningDoor: false,
      doorAnimTime: 0,
      cutaway: { ceiling: [], leftWall: [], rightWall: [], backWall: [], frontWalls: [] },
    },
  };

  const loader = new GLTFLoader();

  // --- Load Lv.1 Room (cozy-interior.glb) ---
  loader.load(
    '/assets/cozy-interior.glb',
    (gltf) => {
      const model = gltf.scene;
      const cw = rooms[1].cutaway;
      model.traverse((obj) => {
        const name = obj.name || '';
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
        if (name === 'Ceiling' || name === 'Entry ceiling') cw.ceiling.push(obj);
        else if (name === 'Left wall' || name === 'Side skirting') cw.leftWall.push(obj);
        else if (name === 'Right wall' || name === 'Side skirting.001') cw.rightWall.push(obj);
        else if (name === 'Back wall' || name === 'Back skirting') cw.backWall.push(obj);
        else if (
          name.startsWith('Front plaster') ||
          name.startsWith('Window') ||
          name.startsWith('Linen curtain') ||
          name === 'Curtain rod' ||
          name.startsWith('Entry ') ||
          name.startsWith('Outer entry')
        ) {
          cw.frontWalls.push(obj);
        }

        if (
          name.includes('Exit') ||
          name.startsWith('Door panel') ||
          name.includes('handle')
        ) {
          obj.userData.isInteriorExitDoor = true;
        }
        if (name.startsWith('Seat cushion') || name.startsWith('Sofa')) {
          obj.userData.isInteriorSeat = true;
        }
      });

      lv1Group.add(model);

      if (gltf.animations && gltf.animations.length > 0) {
        const mixer = new THREE.AnimationMixer(model);
        const action = mixer.clipAction(gltf.animations[0]);
        action.clampWhenFinished = true;
        action.setLoop(THREE.LoopOnce);
        action.play();
        action.paused = true;
        action.time = 0;
        mixer.update(0);
        rooms[1].mixer = mixer;
        rooms[1].actions = [action];
      }
      rooms[1].loaded = true;
    },
    undefined,
    (err) => console.error('Failed to load Lv.1 interior:', err)
  );

  // --- Load Lv.2 Room (luxury-wood-villa.glb) ---
  loader.load(
    '/assets/luxury-wood-villa.glb',
    (gltf) => {
      const model = gltf.scene;
      const cw = rooms[2].cutaway;
      model.traverse((obj) => {
        const name = obj.name || '';
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }

        if (
          name.includes('Roof') ||
          name.includes('roof') ||
          name.startsWith('Pendant')
        ) {
          cw.ceiling.push(obj);
        } else if (name === 'Side wall') {
          cw.leftWall.push(obj);
        } else if (name === 'Side wall.001') {
          cw.rightWall.push(obj);
        } else if (name.startsWith('Side facade') || name.startsWith('Side panel') || name.startsWith('Corner timber')) {
          const x = obj.position ? obj.position.x : 0;
          if (x < 0) cw.leftWall.push(obj);
          else cw.rightWall.push(obj);
        } else if (name === 'Back wall') {
          cw.backWall.push(obj);
        } else if (
          name.startsWith('Facade') ||
          name.startsWith('Picture window') ||
          name.startsWith('Window') ||
          name.startsWith('Linen curtain') ||
          name === 'Curtain rod'
        ) {
          cw.frontWalls.push(obj);
        }

        if (
          name.includes('Entrance') ||
          name.startsWith('Door ')
        ) {
          obj.userData.isInteriorExitDoor = true;
        }
        if (
          name.startsWith('Sofa') ||
          name.startsWith('Chaise') ||
          name.startsWith('Dining chair') ||
          name.startsWith('Chair legs')
        ) {
          obj.userData.isInteriorSeat = true;
        }
      });

      lv2Group.add(model);

      if (gltf.animations && gltf.animations.length > 0) {
        const mixer = new THREE.AnimationMixer(model);
        const actions = [];
        for (const clip of gltf.animations) {
          const action = mixer.clipAction(clip);
          action.clampWhenFinished = true;
          action.setLoop(THREE.LoopOnce);
          action.play();
          action.paused = true;
          action.time = 0;
          actions.push(action);
        }
        mixer.update(0);
        rooms[2].mixer = mixer;
        rooms[2].actions = actions;
      }
      rooms[2].loaded = true;
    },
    undefined,
    (err) => console.error('Failed to load Lv.2 villa interior:', err)
  );

  function updateCutaway(camera) {
    const r = rooms[activeLevel];
    if (!r.loaded) return;
    if (activeLevel === 1) {
      setGroupListVisible(r.cutaway.ceiling, camera.position.y <= 2.15);
      setGroupListVisible(r.cutaway.leftWall, camera.position.x >= -2.15);
      setGroupListVisible(r.cutaway.rightWall, camera.position.x <= 2.15);
      setGroupListVisible(r.cutaway.backWall, camera.position.z >= -1.35);
      setGroupListVisible(r.cutaway.frontWalls, camera.position.z <= 1.5);
    } else {
      setGroupListVisible(r.cutaway.ceiling, camera.position.y <= 3.15);
      setGroupListVisible(r.cutaway.leftWall, camera.position.x >= -6.3);
      setGroupListVisible(r.cutaway.rightWall, camera.position.x <= 6.3);
      setGroupListVisible(r.cutaway.backWall, camera.position.z >= -3.8);
      setGroupListVisible(r.cutaway.frontWalls, camera.position.z <= 3.9);
    }
  }

  function resetExitDoor() {
    for (const lv of [1, 2]) {
      const r = rooms[lv];
      r.isOpeningDoor = false;
      r.doorAnimTime = 0;
      if (r.mixer && r.actions.length > 0) {
        for (const a of r.actions) {
          a.paused = false;
          a.time = 0;
        }
        r.mixer.update(0);
        for (const a of r.actions) {
          a.paused = true;
        }
      }
    }
  }

  function playExitDoorOpen() {
    const r = rooms[activeLevel];
    r.isOpeningDoor = true;
    r.doorAnimTime = 0;
    for (const a of r.actions) {
      a.reset();
      a.play();
      a.paused = false;
      a.time = 0;
    }
  }

  function show(level) {
    activeLevel = level >= 2 ? 2 : 1;
    activeConfig = activeLevel === 2 ? LV2_CONFIG : LV1_CONFIG;
    lv1Group.visible = activeLevel === 1;
    lv2Group.visible = activeLevel === 2;
    interiorGroup.visible = true;
    seatMarker.visible = false;
    resetExitDoor();
  }

  function hide() {
    interiorGroup.visible = false;
    lv1Group.visible = false;
    lv2Group.visible = false;
    seatMarker.visible = false;
    resetExitDoor();
  }

  function update(dt, elapsed, camera, nearestSeat = null, isSitting = false) {
    if (!interiorGroup.visible) return;

    const r = rooms[activeLevel];
    if (r.isOpeningDoor && r.mixer && r.actions.length > 0) {
      r.doorAnimTime = Math.min(2.0, r.doorAnimTime + dt * 2.0);
      for (const a of r.actions) {
        a.time = r.doorAnimTime;
      }
      r.mixer.update(0);
      if (r.doorAnimTime >= 2.0) {
        r.isOpeningDoor = false;
      }
    }

    if (nearestSeat && !isSitting) {
      seatMarker.visible = true;
      seatMarker.position.set(
        nearestSeat.x,
        nearestSeat.y + 0.02,
        nearestSeat.z
      );
      const pulse = 1 + Math.sin(elapsed * 4.0) * 0.08;
      seatMarker.scale.setScalar(pulse);
    } else {
      seatMarker.visible = false;
    }

    updateCutaway(camera);
  }

  function resolveCollision(nextX, nextZ, radius = 0.36) {
    const b = activeConfig.bounds;
    let x = THREE.MathUtils.clamp(nextX, b.minX + radius, b.maxX - radius);
    let z = THREE.MathUtils.clamp(nextZ, b.minZ + radius, b.maxZ - radius);

    for (let pass = 0; pass < 2; pass += 1) {
      for (const box of activeConfig.furnitureBoxes) {
        const cx = THREE.MathUtils.clamp(x, box.minX, box.maxX);
        const cz = THREE.MathUtils.clamp(z, box.minZ, box.maxZ);
        const dx = x - cx;
        const dz = z - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 < radius * radius) {
          if (d2 > 0.000001) {
            const d = Math.sqrt(d2);
            const push = radius - d;
            x += (dx / d) * push;
            z += (dz / d) * push;
          } else {
            const pL = Math.abs(x - box.minX);
            const pR = Math.abs(box.maxX - x);
            const pT = Math.abs(z - box.minZ);
            const pB = Math.abs(box.maxZ - z);
            const m = Math.min(pL, pR, pT, pB);
            if (m === pL) x = box.minX - radius;
            else if (m === pR) x = box.maxX + radius;
            else if (m === pT) z = box.minZ - radius;
            else z = box.maxZ + radius;
          }
        }
      }
    }

    return {
      x: THREE.MathUtils.clamp(x, b.minX + radius, b.maxX - radius),
      z: THREE.MathUtils.clamp(z, b.minZ + radius, b.maxZ - radius),
    };
  }

  /**
   * Selects the exact seat/chair corresponding to where the puppy is standing.
   */
  function getNearestSeat(x, z, maxDist = 1.45) {
    let best = null;
    let bestDist = maxDist;
    for (const spot of activeConfig.seats) {
      // Compare against the standing approach point in front of each chair/sofa cushion
      const approachX = spot.x + spot.standOffset.dx * 0.45;
      const approachZ = spot.z + spot.standOffset.dz * 0.45;
      const d = Math.hypot(x - approachX, z - approachZ);
      if (d < bestDist) {
        bestDist = d;
        best = spot;
      }
    }
    return best;
  }

  function getDistanceToExit(x, z) {
    return Math.hypot(x - activeConfig.exitPos.x, z - activeConfig.exitPos.z);
  }

  return {
    group: interiorGroup,
    show,
    hide,
    getActiveLevel: () => activeLevel,
    getFloorY: () => activeConfig.floorY,
    getSpawn: () => activeConfig.spawn,
    playExitDoorOpen,
    resetExitDoor,
    update,
    resolveCollision,
    getNearestSeat,
    getDistanceToExit,
  };
}
