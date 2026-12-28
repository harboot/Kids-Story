import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createHumanoidCharacter } from '../core/humanoid/character-builder.js';
import { createRigRotator } from '../core/humanoid/idle-variations.js';
import { carryPose, createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../core/story-travel.js';
import { hold } from '../core/story-timeline.js';

const fakeRoot = (x = 0, z = 0, yaw = 0) => ({ position: { x, y: 0, z }, rotation: { y: yaw } });

test('travel: the contract starts at home with every channel at 0, and a reset puts it back', () => {
  const travel = createTravel({ x: 1, z: 2, yaw: .5 }, ['walk', 'carry', 'wave']);
  assert.deepEqual(travel, { weight: 0, x: 1, z: 2, yaw: .5, walk: 0, carry: 0, wave: 0 });
  // Out along a path and back home (a scene ends a trip at the figure's own spot), then the weight eases off.
    Object.assign(travel, { weight: 1, x: 5, walk: .7, carry: 1 });
  resetTravel(travel);
  assert.deepEqual(travel, { weight: 0, x: 5, z: 2, yaw: .5, walk: 0, carry: 0, wave: 0 });
});

test('travel mover: blends from home to the travel spot, turns the short way, and leaves a scene-placed figure alone', () => {
  const root = fakeRoot(0, 0, 3);
  const mover = createTravelMover(root);
  const travel = createTravel({ x: 0, z: 0, yaw: 3 });
  // Weight 0: the scene may place the figure itself, the mover does not touch it.
  root.position.x = 9;
  assert.equal(mover.update(travel), 0);
  assert.equal(root.position.x, 9);
  root.position.x = 0;
  Object.assign(travel, { weight: .5, x: 4, z: -2, yaw: -3 });
  mover.update(travel);
  assert.equal(root.position.x, 2);
  assert.equal(root.position.z, -1);
  assert.ok(root.rotation.y > 3, 'from 3 to -3 the short way, across π');
  assert.equal(mover.travelling, true);
  travel.weight = 0;
  mover.update(travel); // the frame it comes back: home again
  assert.deepEqual([root.position.x, root.position.z, root.rotation.y], [0, 0, 3]);
  assert.equal(mover.travelling, false);
  travel.weight = 1; mover.update(travel); mover.reset();
  assert.deepEqual([root.position.x, root.position.z, root.rotation.y], [0, 0, 3], 'reset sends it home');
  mover.setHome({ x: 1 });
  assert.equal(mover.home.x, 1);
});

test('walk cycle: the phase advances only while walking', () => {
  const walk = createWalkCycle({ rate: 6 });
  walk.update(1, 0);
  assert.equal(walk.phase, 0);
  walk.update(.5, 1);
  assert.equal(walk.phase, 3);
  walk.update(.5, 1, 2);
  assert.equal(walk.phase, 7);
  walk.reset();
  assert.equal(walk.phase, 0);
});

test('poses: nothing moves at amount 0; the walk returns a bob; carry and wave raise the arms', () => {
  const calls = [];
  const turn = (id, x = 0, y = 0, z = 0) => calls.push([id, x, y, z]);
  assert.equal(walkPose(turn, 1, 0), 0);
  carryPose(turn, 0); wavePose(turn, 0, 1);
  assert.equal(calls.length, 0);
  assert.ok(walkPose(turn, Math.PI / 2, 1) > 0);
  assert.ok(calls.some(([id, x]) => id === 'leftHip' && x < 0));
  calls.length = 0;
  carryPose(turn, 1);
  assert.deepEqual(calls.map(c => c[0]).sort(), ['leftElbow', 'leftShoulder', 'rightElbow', 'rightShoulder']);
  calls.length = 0;
  wavePose(turn, 1, 0);
  assert.ok(calls.every(([id]) => id.startsWith('right')), 'the right hand waves by default');
  assert.ok(calls.find(([id]) => id === 'rightShoulder')[1] < -2, 'the arm goes up');
});

test('on a real humanoid rig a whole story trip (walk, carry, wave) never makes a joint jump', () => {
  const rig = createHumanoidCharacter({});
  const turn = createRigRotator(rig);
  const rest = new Map([...rig.joints].map(([id, joint]) => [id, joint.rotation.clone()]));
  const travel = createTravel({ x: 0, z: 0, yaw: 0 }, ['walk', 'carry', 'wave']);
  const root = new THREE.Group(), mover = createTravelMover(root, { x: 0, z: 0, yaw: 0 }), walk = createWalkCycle();
  const previous = new Map([...rig.joints].map(([id, joint]) => [id, joint.quaternion.clone()]));
  let worst = 0, worstName = '', clock = 0, lastRoot = root.position.clone(), fastest = 0;
  for (let frame = 0; frame < 60 * 10; frame++) {
    const t = frame / 60;
    clock += 1 / 60 * 5; // the wave's own phase clock
    for (const [id, joint] of rig.joints) joint.rotation.copy(rest.get(id)); // each frame starts from the idle pose
    Object.assign(travel, { weight: hold(t, [.5, 9], .6), x: Math.max(0, Math.min(4, (t - 1) * .8, (8.4 - t) * 1.6)), walk: hold(t, [1, 8.4], .4), carry: hold(t, [2, 5], .5), wave: hold(t, [6.5, 8.5], .7) });
    const tw = mover.update(travel);
    walkPose(turn, walk.update(1 / 60, travel.walk * tw), travel.walk * tw, { armFree: 1 - travel.carry });
    carryPose(turn, travel.carry);
    wavePose(turn, travel.wave, clock);
    rig.root.updateMatrixWorld(true);
    for (const [id, joint] of rig.joints) {
      const step = joint.quaternion.angleTo(previous.get(id));
      if (step > worst) { worst = step; worstName = id; }
      previous.get(id).copy(joint.quaternion);
    }
    fastest = Math.max(fastest, root.position.distanceTo(lastRoot));
    lastRoot.copy(root.position);
  }
  assert.ok(worst < .13, `${worstName} turns ${worst.toFixed(3)} rad in one frame`);
  assert.ok(fastest < .1, `the figure moves ${fastest.toFixed(3)} per frame`);
  assert.deepEqual(root.position.toArray(), [0, 0, 0], 'back home at the end');
});
