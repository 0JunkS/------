import * as THREE from 'three';

const BONE_NAMES = [
  'Root',
  'Body',
  'Head',
  'Ear.L',
  'Ear.R',
  'Tail',
  'Tail tip',
  'Arm.L',
  'Forearm.L',
  'Arm.R',
  'Forearm.R',
  'Leg.L',
  'Foot.L',
  'Leg.R',
  'Foot.R',
];

const BODY_X = new THREE.Vector3(1, 0, 0);
const BODY_Y = new THREE.Vector3(0, 1, 0);
const BODY_Z = new THREE.Vector3(0, 0, 1);

const _tmpQ = new THREE.Quaternion();
const _invWorldQ = new THREE.Quaternion();

function computeLocalAxis(bone, bodyRoot, bodyAxis) {
  const boneWorld = new THREE.Quaternion();
  const bodyWorld = new THREE.Quaternion();
  bone.getWorldQuaternion(boneWorld);
  bodyRoot.getWorldQuaternion(bodyWorld);
  _invWorldQ.copy(boneWorld).invert().multiply(bodyWorld);
  return bodyAxis.clone().applyQuaternion(_invWorldQ).normalize();
}

function rotateBoneBodyAxes(bone, r, rx, ry, rz) {
  bone.quaternion.copy(r.quat);
  if (rx !== 0) {
    _tmpQ.setFromAxisAngle(r.axX, rx);
    bone.quaternion.multiply(_tmpQ);
  }
  if (ry !== 0) {
    _tmpQ.setFromAxisAngle(r.axY, ry);
    bone.quaternion.multiply(_tmpQ);
  }
  if (rz !== 0) {
    _tmpQ.setFromAxisAngle(r.axZ, rz);
    bone.quaternion.multiply(_tmpQ);
  }
}

/**
 * Creates a natural procedural walk/idle/jump/sit animator for floating-puppy.glb.
 */
export function createPuppyRigController(model) {
  model.updateMatrixWorld(true);

  const bones = {};
  for (const name of BONE_NAMES) {
    const found = model.getObjectByName(name);
    if (found) bones[name] = found;
  }

  const bodyRoot = bones.Body || model;

  if (bones['Arm.L']) {
    const axZ = computeLocalAxis(bones['Arm.L'], bodyRoot, BODY_Z);
    const axX = computeLocalAxis(bones['Arm.L'], bodyRoot, BODY_X);
    bones['Arm.L'].quaternion.multiply(_tmpQ.setFromAxisAngle(axZ, 0.34));
    bones['Arm.L'].quaternion.multiply(_tmpQ.setFromAxisAngle(axX, -0.06));
  }
  if (bones['Arm.R']) {
    const axZ = computeLocalAxis(bones['Arm.R'], bodyRoot, BODY_Z);
    const axX = computeLocalAxis(bones['Arm.R'], bodyRoot, BODY_X);
    bones['Arm.R'].quaternion.multiply(_tmpQ.setFromAxisAngle(axZ, -0.34));
    bones['Arm.R'].quaternion.multiply(_tmpQ.setFromAxisAngle(axX, -0.06));
  }
  if (bones['Forearm.L']) {
    const axX = computeLocalAxis(bones['Forearm.L'], bodyRoot, BODY_X);
    bones['Forearm.L'].quaternion.multiply(_tmpQ.setFromAxisAngle(axX, -0.18));
  }
  if (bones['Forearm.R']) {
    const axX = computeLocalAxis(bones['Forearm.R'], bodyRoot, BODY_X);
    bones['Forearm.R'].quaternion.multiply(_tmpQ.setFromAxisAngle(axX, -0.18));
  }

  model.updateMatrixWorld(true);

  const rest = {};
  for (const [name, bone] of Object.entries(bones)) {
    rest[name] = {
      pos: bone.position.clone(),
      quat: bone.quaternion.clone(),
      axX: computeLocalAxis(bone, bodyRoot, BODY_X),
      axY: computeLocalAxis(bone, bodyRoot, BODY_Y),
      axZ: computeLocalAxis(bone, bodyRoot, BODY_Z),
    };
  }

  let walkPhase = 0;
  let walkWeight = 0;
  let sitWeight = 0;
  let landBounce = 0;
  let wasGrounded = true;

  function evaluateLegStep(phase, w) {
    const s = Math.sin(phase);
    const c = Math.cos(phase);

    let legPitch;
    let legLift;
    let footPitch;

    if (s >= 0) {
      legPitch = -s * 0.42 * w;
      legLift = Math.pow(s, 0.85) * 0.055 * w;
      footPitch = (-0.22 * s + 0.1 * Math.max(0, -c)) * w;
    } else {
      legPitch = -s * 0.34 * w;
      legLift = 0;
      const pushOff = c < 0 ? Math.max(0, -s - 0.55) * 0.35 : 0;
      footPitch = -legPitch * 0.82 + pushOff * w;
    }

    return { legPitch, legLift, footPitch };
  }

  function update(dt, elapsed, { speed, maxSpeed, isGrounded, vy, isSitting = false }) {
    const speedNorm = THREE.MathUtils.clamp(speed / Math.max(0.01, maxSpeed), 0, 1);
    const targetSit = isSitting ? 1 : 0;
    sitWeight += (targetSit - sitWeight) * (1 - Math.exp(-12 * dt));

    const targetWeight = !isSitting && isGrounded && speedNorm > 0.04 ? speedNorm : 0;
    walkWeight += (targetWeight - walkWeight) * (1 - Math.exp(-11 * dt));

    if (!isSitting && speedNorm > 0.03 && isGrounded) {
      walkPhase += speed * dt * 2.95;
    } else if (walkWeight > 0.02) {
      const nearestHalf = Math.round(walkPhase / Math.PI) * Math.PI;
      walkPhase += (nearestHalf - walkPhase) * (1 - Math.exp(-10 * dt));
    }

    if (!wasGrounded && isGrounded) {
      landBounce = 1.0;
    }
    wasGrounded = isGrounded;
    landBounce = Math.max(0, landBounce - dt * 6.5);

    const w = walkWeight * (1 - sitWeight);
    const s = sitWeight;
    const airFactor = isGrounded || isSitting ? 0 : 1;

    // --- 1. Root & Body ---
    if (bones.Root) {
      const r = rest.Root;
      const strideBounce = Math.abs(Math.sin(walkPhase)) * 0.032 * w;
      const idleBreath = (Math.sin(elapsed * 2.2) * 0.5 + 0.5) * 0.012 * (1 - w);
      const landDip = Math.sin(landBounce * Math.PI) * 0.045;
      const sitDrop = -0.32 * s;
      bones.Root.position.set(
        r.pos.x,
        r.pos.y + strideBounce + idleBreath - landDip + sitDrop,
        r.pos.z
      );
      bones.Root.quaternion.copy(r.quat);
    }

    if (bones.Body) {
      const r = rest.Body;
      const forwardLean =
        0.075 * w -
        0.08 * s +
        (isGrounded ? 0 : THREE.MathUtils.clamp(-vy * 0.022, -0.14, 0.14));
      const hipYaw = Math.cos(walkPhase) * 0.055 * w;
      const hipRoll = Math.sin(walkPhase) * 0.042 * w;
      rotateBoneBodyAxes(bones.Body, r, forwardLean, hipYaw, hipRoll);
    }

    // --- 2. Legs & Feet (Walk / Jump / Sit forward) ---
    const leftStep = evaluateLegStep(walkPhase, w);
    const rightStep = evaluateLegStep(walkPhase + Math.PI, w);

    const airLegPitch = airFactor * (vy > 0 ? 0.34 : -0.2);
    const airFootPitch = airFactor * (vy > 0 ? 0.4 : -0.22);

    const sitLegPitch = -1.32 * s;
    const sitFootPitch = 0.45 * s;

    if (bones['Leg.L']) {
      const r = rest['Leg.L'];
      bones['Leg.L'].position.set(
        r.pos.x,
        r.pos.y + leftStep.legLift + 0.05 * s,
        r.pos.z + 0.08 * s
      );
      rotateBoneBodyAxes(
        bones['Leg.L'],
        r,
        leftStep.legPitch + airLegPitch + sitLegPitch,
        0.12 * s,
        0.015 * w + 0.08 * s
      );
    }
    if (bones['Foot.L']) {
      rotateBoneBodyAxes(
        bones['Foot.L'],
        rest['Foot.L'],
        leftStep.footPitch + airFootPitch + sitFootPitch,
        0,
        0
      );
    }

    if (bones['Leg.R']) {
      const r = rest['Leg.R'];
      bones['Leg.R'].position.set(
        r.pos.x,
        r.pos.y + rightStep.legLift + 0.05 * s,
        r.pos.z + 0.08 * s
      );
      rotateBoneBodyAxes(
        bones['Leg.R'],
        r,
        rightStep.legPitch + airLegPitch + sitLegPitch,
        -0.12 * s,
        -0.015 * w - 0.08 * s
      );
    }
    if (bones['Foot.R']) {
      rotateBoneBodyAxes(
        bones['Foot.R'],
        rest['Foot.R'],
        rightStep.footPitch + airFootPitch + sitFootPitch,
        0,
        0
      );
    }

    // --- 3. Arms & Forearms ---
    const leftArmSwing = Math.sin(walkPhase + Math.PI);
    const rightArmSwing = Math.sin(walkPhase);
    const armAmp = 0.34 * w;

    const armPitchL =
      -leftArmSwing * armAmp +
      airFactor * (vy > 0 ? -0.5 : -0.22) -
      0.28 * s;
    const armPitchR =
      -rightArmSwing * armAmp +
      airFactor * (vy > 0 ? -0.5 : -0.22) -
      0.28 * s;

    if (bones['Arm.L']) {
      const idleSway = Math.sin(elapsed * 2.2) * 0.02 * (1 - w);
      rotateBoneBodyAxes(
        bones['Arm.L'],
        rest['Arm.L'],
        armPitchL,
        0,
        0.04 * w + idleSway + airFactor * -0.18 + 0.1 * s
      );
    }
    if (bones['Forearm.L']) {
      const elbowBend = -Math.max(0, leftArmSwing) * 0.34 * w - 0.06 * w - 0.25 * s;
      rotateBoneBodyAxes(bones['Forearm.L'], rest['Forearm.L'], elbowBend, 0, 0);
    }

    if (bones['Arm.R']) {
      const idleSway = -Math.sin(elapsed * 2.2) * 0.02 * (1 - w);
      rotateBoneBodyAxes(
        bones['Arm.R'],
        rest['Arm.R'],
        armPitchR,
        0,
        -0.04 * w + idleSway + airFactor * 0.18 - 0.1 * s
      );
    }
    if (bones['Forearm.R']) {
      const elbowBend = -Math.max(0, rightArmSwing) * 0.34 * w - 0.06 * w - 0.25 * s;
      rotateBoneBodyAxes(bones['Forearm.R'], rest['Forearm.R'], elbowBend, 0, 0);
    }

    // --- 4. Head, Ears & Tail ---
    if (bones.Head) {
      const headBob =
        Math.sin(walkPhase * 2) * 0.032 * w +
        Math.sin(elapsed * 1.9) * 0.022 * (1 - w);
      const headCounterRoll = -Math.sin(walkPhase) * 0.028 * w;
      const headCounterYaw =
        -Math.cos(walkPhase) * 0.03 * w + Math.sin(elapsed * 0.9) * 0.08 * s;
      rotateBoneBodyAxes(
        bones.Head,
        rest.Head,
        headBob,
        headCounterYaw,
        headCounterRoll
      );
    }

    if (bones['Ear.L']) {
      const earBounce =
        Math.sin(walkPhase * 2 - 0.55) * 0.085 * w + airFactor * -0.22;
      rotateBoneBodyAxes(
        bones['Ear.L'],
        rest['Ear.L'],
        earBounce * 0.35,
        0,
        -earBounce * 0.55
      );
    }
    if (bones['Ear.R']) {
      const earBounce =
        Math.sin(walkPhase * 2 - 0.55) * 0.085 * w + airFactor * -0.22;
      rotateBoneBodyAxes(
        bones['Ear.R'],
        rest['Ear.R'],
        earBounce * 0.35,
        0,
        earBounce * 0.55
      );
    }

    if (bones.Tail) {
      const wagSpeed = 4.0 + w * 4.0 + s * 2.0;
      const wagAngle = Math.sin(elapsed * wagSpeed) * (0.16 + 0.16 * w + 0.12 * s);
      rotateBoneBodyAxes(
        bones.Tail,
        rest.Tail,
        0.1 * w + 0.15 * s,
        wagAngle,
        wagAngle * 0.3
      );
    }
    if (bones['Tail tip']) {
      const tipWag =
        Math.sin(elapsed * (4.0 + w * 4.0 + s * 2.0) - 0.7) *
        (0.18 + 0.16 * w + 0.1 * s);
      rotateBoneBodyAxes(bones['Tail tip'], rest['Tail tip'], 0, tipWag, 0);
    }
  }

  return { update };
}
