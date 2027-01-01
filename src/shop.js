import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';

export const HOUSE_UPGRADE_TIERS = [
  {
    level: 1,
    label: 'Lv.1 아늑한 나무 집',
    modelUrl: '/assets/cozy-wood-house.glb',
    targetSize: 3.15,
    colliderHalfW: 1.48,
    colliderHalfD: 0.96,
    localDoorPos: { x: -0.5, z: 1.15 },
    upgradeCost: 5,
  },
  {
    level: 2,
    label: 'Lv.2 럭셔리 우드 빌라',
    modelUrl: '/assets/luxury-wood-villa.glb',
    targetSize: 3.85,
    colliderHalfW: 1.72,
    colliderHalfD: 1.24,
    localDoorPos: { x: 0, z: 1.42 },
    upgradeCost: null,
  },
];

export const SHOP_CATALOG = [
  {
    id: 'cozy-house',
    name: '아늑한 나무 집',
    description: '들어가서 쉬고 Lv.2 빌라로 업그레이드 가능',
    modelUrl: '/assets/cozy-wood-house.glb',
    price: 4,
    targetSize: 3.15,
    margin: 1.6,
    isHouse: true,
    colliderHalfW: 1.48,
    colliderHalfD: 0.96,
    localDoorPos: { x: -0.5, z: 1.15 },
  },
  {
    id: 'stone-pond',
    name: '돌 연못',
    description: '돌과 물로 꾸며진 연못',
    modelUrl: '/assets/stone-pond.glb',
    price: 3,
    targetSize: 2.35,
    margin: 0.95,
  },
  {
    id: 'puppy-tree',
    name: '강아지 나무',
    description: '포근한 구름 잎의 나무',
    modelUrl: '/assets/puppy-tree.glb',
    price: 2,
    targetSize: 2.5,
    margin: 0.55,
  },
];

export function getHouseTier(level) {
  const idx = Math.max(0, Math.min(HOUSE_UPGRADE_TIERS.length - 1, level - 1));
  return HOUSE_UPGRADE_TIERS[idx];
}

/**
 * Manages the shop catalog, GLB preloading, purchase flow, floor placement,
 * house door animation mixers, and Lv.1 -> Lv.2 exterior model upgrades.
 */
export function createShopController({
  scene,
  camera,
  tilesGroup,
  parentGroup,
  getCoins,
  spendCoins,
  refundCoins,
  isPointInsideUnlockedFloor,
  onHouseUpgraded,
  elements,
}) {
  const {
    shopToggleBtn,
    shopPanel,
    shopCloseBtn,
    shopItemsList,
    placementBar,
    placementNameEl,
    placementRotateBtn,
    placementCancelBtn,
  } = elements;

  const loader = new GLTFLoader();
  const templates = new Map();
  const houseTemplates = new Map(); // level -> { wrapper, animations }
  const placedGroup = new THREE.Group();
  (parentGroup || scene).add(placedGroup);

  const placedObjects = [];
  const placedHouses = [];
  let isShopOpen = false;
  let pendingPlacement = null;
  let nextHouseId = 1;

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hitPoint = new THREE.Vector3();

  function normalizeModel(gltf, targetSize) {
    const model = gltf.scene;
    model.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });

    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = targetSize / maxDim;
    model.scale.setScalar(scale);

    model.updateMatrixWorld(true);
    const scaledBox = new THREE.Box3().setFromObject(model);
    const center = new THREE.Vector3();
    scaledBox.getCenter(center);

    model.position.x -= center.x;
    model.position.z -= center.z;
    model.position.y -= scaledBox.min.y;

    const wrapper = new THREE.Group();
    wrapper.add(model);
    return {
      wrapper,
      animations: gltf.animations || [],
    };
  }

  for (const item of SHOP_CATALOG) {
    loader.load(
      item.modelUrl,
      (gltf) => {
        const normalized = normalizeModel(gltf, item.targetSize);
        templates.set(item.id, normalized);
        if (item.isHouse) {
          houseTemplates.set(1, normalized);
        }
        renderShopItems();
      },
      undefined,
      (err) => {
        console.error(`Failed to load shop GLB (${item.modelUrl}):`, err);
      }
    );
  }

  // Preload Lv.2 Luxury Wood Villa exterior template
  const lv2Tier = getHouseTier(2);
  loader.load(
    lv2Tier.modelUrl,
    (gltf) => {
      houseTemplates.set(2, normalizeModel(gltf, lv2Tier.targetSize));
    },
    undefined,
    (err) => {
      console.error(`Failed to load Lv.2 house GLB (${lv2Tier.modelUrl}):`, err);
    }
  );

  function createGhostFromTemplate(template) {
    const ghost = template.wrapper.clone(true);
    ghost.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = false;
        obj.receiveShadow = false;
        const mat = obj.material
          ? obj.material.clone()
          : new THREE.MeshStandardMaterial();
        mat.transparent = true;
        mat.opacity = 0.65;
        obj.material = mat;
      }
    });
    return ghost;
  }

  function setGhostTint(ghost, valid) {
    ghost.traverse((obj) => {
      if (obj.isMesh && obj.material && obj.material.emissive) {
        obj.material.emissive.setHex(valid ? 0x22c55e : 0xef4444);
        obj.material.emissiveIntensity = 0.38;
      }
    });
  }

  function renderShopItems() {
    if (!shopItemsList) return;
    const coins = getCoins();
    shopItemsList.innerHTML = '';

    for (const item of SHOP_CATALOG) {
      const ready = templates.has(item.id);
      const canAfford = coins >= item.price;

      const card = document.createElement('div');
      card.className = 'shop-item-card';

      const info = document.createElement('div');
      info.className = 'shop-item-info';

      const title = document.createElement('div');
      title.className = 'shop-item-name';
      title.textContent = item.name;

      const desc = document.createElement('div');
      desc.className = 'shop-item-desc';
      desc.textContent = item.description;

      info.append(title, desc);

      const buyBtn = document.createElement('button');
      buyBtn.type = 'button';
      buyBtn.className = 'shop-buy-btn';
      buyBtn.disabled = !ready || !canAfford;

      const coinImg = document.createElement('img');
      coinImg.src = '/assets/coin.jpg';
      coinImg.alt = '';
      coinImg.className = 'shop-buy-coin';

      const label = document.createElement('span');
      label.textContent = ready ? `${item.price} 구매` : '로딩 중';

      buyBtn.append(coinImg, label);
      buyBtn.addEventListener('click', () => startPurchaseAndPlacement(item));

      card.append(info, buyBtn);
      shopItemsList.appendChild(card);
    }
  }

  function openShop() {
    if (pendingPlacement) return;
    isShopOpen = true;
    renderShopItems();
    if (shopPanel) shopPanel.hidden = false;
  }

  function closeShop() {
    isShopOpen = false;
    if (shopPanel) shopPanel.hidden = true;
  }

  function startPurchaseAndPlacement(item) {
    const template = templates.get(item.id);
    if (!template) return;
    if (!spendCoins(item.price)) return;

    closeShop();
    const ghost = createGhostFromTemplate(template);
    ghost.position.set(0, 0, 0);
    const valid = isPointInsideUnlockedFloor(0, 0, item.margin);
    setGhostTint(ghost, valid);
    (parentGroup || scene).add(ghost);

    pendingPlacement = {
      item,
      ghost,
      rotationY: 0,
      valid,
      x: 0,
      z: 0,
    };

    if (placementNameEl) {
      placementNameEl.textContent = `${item.name} 배치할 바닥을 탭하세요`;
    }
    if (placementBar) {
      placementBar.hidden = false;
    }
  }

  function cancelPlacement(refund = true) {
    if (!pendingPlacement) return;
    (parentGroup || scene).remove(pendingPlacement.ghost);
    if (refund) {
      refundCoins(pendingPlacement.item.price);
    }
    pendingPlacement = null;
    if (placementBar) placementBar.hidden = true;
    renderShopItems();
  }

  function updatePlacementPointer(clientX, clientY) {
    if (!pendingPlacement) return;
    ndc.x = (clientX / window.innerWidth) * 2 - 1;
    ndc.y = -(clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);

    const tileHits = raycaster.intersectObjects(tilesGroup.children, true);
    if (tileHits.length > 0) {
      hitPoint.copy(tileHits[0].point);
    } else if (!raycaster.ray.intersectPlane(floorPlane, hitPoint)) {
      return;
    }

    const valid = isPointInsideUnlockedFloor(
      hitPoint.x,
      hitPoint.z,
      pendingPlacement.item.margin
    );
    pendingPlacement.x = hitPoint.x;
    pendingPlacement.z = hitPoint.z;
    pendingPlacement.valid = valid;
    pendingPlacement.ghost.position.set(hitPoint.x, 0, hitPoint.z);
    pendingPlacement.ghost.rotation.y = pendingPlacement.rotationY;
    setGhostTint(pendingPlacement.ghost, valid);
  }

  function getHouseDoorWorldPos(houseRecord) {
    const cos = Math.cos(houseRecord.rotationY);
    const sin = Math.sin(houseRecord.rotationY);
    const lx = houseRecord.localDoorPos.x;
    const lz = houseRecord.localDoorPos.z;
    return {
      x: houseRecord.x + lx * cos + lz * sin,
      z: houseRecord.z - lx * sin + lz * cos,
    };
  }

  function getHouseFrontStandPos(houseRecord) {
    const cos = Math.cos(houseRecord.rotationY);
    const sin = Math.sin(houseRecord.rotationY);
    const lx = houseRecord.localDoorPos.x;
    const lz = houseRecord.localDoorPos.z + 0.58;
    return {
      x: houseRecord.x + lx * cos + lz * sin,
      z: houseRecord.z - lx * sin + lz * cos,
      yaw: houseRecord.rotationY,
    };
  }

  function bindHouseModelAndDoors(houseRecord, modelGroup, animations, tier) {
    houseRecord.mesh.clear();
    houseRecord.mesh.add(modelGroup);
    houseRecord.halfW = tier.colliderHalfW;
    houseRecord.halfD = tier.colliderHalfD;
    houseRecord.localDoorPos = { ...tier.localDoorPos };

    let mixer = null;
    const doorActions = [];
    if (animations && animations.length > 0) {
      mixer = new THREE.AnimationMixer(modelGroup.children[0] || modelGroup);
      for (const clip of animations) {
        const action = mixer.clipAction(clip);
        action.clampWhenFinished = true;
        action.setLoop(THREE.LoopOnce);
        action.play();
        action.paused = true;
        action.time = 0;
        doorActions.push(action);
      }
      mixer.update(0);
    }

    houseRecord.mixer = mixer;
    houseRecord.doorActions = doorActions;
    houseRecord.isOpeningDoor = false;
    houseRecord.doorAnimTime = 0;

    houseRecord.mesh.traverse((obj) => {
      if (obj.isMesh) {
        obj.userData.houseRecord = houseRecord;
      }
    });
  }

  function createHouseRecord(placed, template, item, x, z, rotationY) {
    const record = {
      houseId: nextHouseId++,
      item,
      mesh: placed,
      x,
      z,
      rotationY,
      level: 1,
      halfW: item.colliderHalfW,
      halfD: item.colliderHalfD,
      localDoorPos: { ...item.localDoorPos },
      mixer: null,
      doorActions: [],
      isOpeningDoor: false,
      doorAnimTime: 0,
    };

    const tier = getHouseTier(1);
    const clonedInner = cloneSkeleton(template.wrapper);
    bindHouseModelAndDoors(record, clonedInner, template.animations, tier);
    placedHouses.push(record);
    return record;
  }

  function confirmPlacementAt(clientX, clientY) {
    if (!pendingPlacement) return false;
    updatePlacementPointer(clientX, clientY);
    if (!pendingPlacement.valid) return false;

    const template = templates.get(pendingPlacement.item.id);
    if (!template) return false;

    const container = new THREE.Group();
    container.position.set(pendingPlacement.x, 0, pendingPlacement.z);
    container.rotation.y = pendingPlacement.rotationY;
    placedGroup.add(container);

    const record = {
      id: pendingPlacement.item.id,
      mesh: container,
      x: pendingPlacement.x,
      z: pendingPlacement.z,
      rotationY: pendingPlacement.rotationY,
    };

    if (pendingPlacement.item.isHouse) {
      record.house = createHouseRecord(
        container,
        template,
        pendingPlacement.item,
        pendingPlacement.x,
        pendingPlacement.z,
        pendingPlacement.rotationY
      );
    } else {
      container.add(template.wrapper.clone(true));
    }

    placedObjects.push(record);

    (parentGroup || scene).remove(pendingPlacement.ghost);
    pendingPlacement = null;
    if (placementBar) placementBar.hidden = true;
    renderShopItems();
    return true;
  }

  function playHouseDoorOpen(houseRecord) {
    if (!houseRecord) return;
    houseRecord.isOpeningDoor = true;
    houseRecord.doorAnimTime = 0;
    for (const action of houseRecord.doorActions || []) {
      action.reset();
      action.play();
      action.paused = false;
      action.time = 0;
    }
  }

  function resetHouseDoor(houseRecord) {
    if (!houseRecord) return;
    houseRecord.isOpeningDoor = false;
    houseRecord.doorAnimTime = 0;
    if (houseRecord.mixer && houseRecord.doorActions) {
      for (const action of houseRecord.doorActions) {
        action.paused = false;
        action.time = 0;
      }
      houseRecord.mixer.update(0);
      for (const action of houseRecord.doorActions) {
        action.paused = true;
      }
    }
  }

  function upgradeHouse(houseRecord) {
    if (!houseRecord) return false;
    const currentTier = getHouseTier(houseRecord.level);
    if (currentTier.upgradeCost === null) return false;

    const nextLevel = houseRecord.level + 1;
    const nextTemplate = houseTemplates.get(nextLevel);
    if (!nextTemplate) return false;

    if (!spendCoins(currentTier.upgradeCost)) return false;

    houseRecord.level = nextLevel;
    const nextTier = getHouseTier(nextLevel);
    const clonedModel = cloneSkeleton(nextTemplate.wrapper);
    bindHouseModelAndDoors(
      houseRecord,
      clonedModel,
      nextTemplate.animations,
      nextTier
    );

    if (typeof onHouseUpgraded === 'function') {
      onHouseUpgraded(houseRecord, nextTier);
    }
    return true;
  }

  function update(dt) {
    for (const house of placedHouses) {
      if (house.isOpeningDoor && house.mixer && house.doorActions.length > 0) {
        house.doorAnimTime = Math.min(2.0, house.doorAnimTime + dt * 2.0);
        for (const action of house.doorActions) {
          action.time = house.doorAnimTime;
        }
        house.mixer.update(0);
        if (house.doorAnimTime >= 2.0) {
          house.isOpeningDoor = false;
        }
      }
    }
  }

  function resolveHouseCollisions(x, z, puppyRadius) {
    let px = x;
    let pz = z;

    for (const h of placedHouses) {
      const cos = Math.cos(h.rotationY);
      const sin = Math.sin(h.rotationY);
      const dx = px - h.x;
      const dz = pz - h.z;

      const lx = dx * cos - dz * sin;
      const lz = dx * sin + dz * cos;

      const cx = THREE.MathUtils.clamp(lx, -h.halfW, h.halfW);
      const cz = THREE.MathUtils.clamp(lz, -h.halfD, h.halfD);
      const dlx = lx - cx;
      const dlz = lz - cz;
      const d2 = dlx * dlx + dlz * dlz;

      if (d2 < puppyRadius * puppyRadius) {
        let newLx = lx;
        let newLz = lz;
        if (d2 > 0.000001) {
          const d = Math.sqrt(d2);
          const push = puppyRadius - d;
          newLx += (dlx / d) * push;
          newLz += (dlz / d) * push;
        } else {
          const pL = Math.abs(lx + h.halfW);
          const pR = Math.abs(h.halfW - lx);
          const pT = Math.abs(lz + h.halfD);
          const pB = Math.abs(h.halfD - lz);
          const m = Math.min(pL, pR, pT, pB);
          if (m === pL) newLx = -h.halfW - puppyRadius;
          else if (m === pR) newLx = h.halfW + puppyRadius;
          else if (m === pT) newLz = -h.halfD - puppyRadius;
          else newLz = h.halfD + puppyRadius;
        }
        px = h.x + newLx * cos + newLz * sin;
        pz = h.z - newLx * sin + newLz * cos;
      }
    }

    return { x: px, z: pz };
  }

  function getNearestHouseInteraction(x, z, maxDist = 1.65) {
    let bestHouse = null;
    let bestDist = maxDist;
    for (const h of placedHouses) {
      const door = getHouseDoorWorldPos(h);
      const d = Math.hypot(x - door.x, z - door.z);
      if (d < bestDist) {
        bestDist = d;
        bestHouse = h;
      }
    }
    return bestHouse;
  }

  if (shopToggleBtn) {
    shopToggleBtn.addEventListener('click', () => {
      if (isShopOpen) closeShop();
      else openShop();
    });
  }
  if (shopCloseBtn) {
    shopCloseBtn.addEventListener('click', closeShop);
  }
  if (placementRotateBtn) {
    placementRotateBtn.addEventListener('click', () => {
      if (!pendingPlacement) return;
      pendingPlacement.rotationY += Math.PI / 4;
      pendingPlacement.ghost.rotation.y = pendingPlacement.rotationY;
    });
  }
  if (placementCancelBtn) {
    placementCancelBtn.addEventListener('click', () => cancelPlacement(true));
  }

  return {
    isShopOpen: () => isShopOpen,
    isPlacing: () => pendingPlacement !== null,
    closeShop,
    refresh: renderShopItems,
    updatePlacementPointer,
    confirmPlacementAt,
    cancelPlacement,
    update,
    resolveHouseCollisions,
    getNearestHouseInteraction,
    getHouseFrontStandPos,
    playHouseDoorOpen,
    resetHouseDoor,
    upgradeHouse,
    getPlacedHouses: () => placedHouses,
    getPlacedObjects: () => placedObjects,
  };
}
