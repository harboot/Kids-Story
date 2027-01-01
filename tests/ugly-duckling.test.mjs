import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/ugly-duckling/index.js';
import { SOUNDS } from '../stories/ugly-duckling/audio.js';
import { GREY_REPLAY, HATCH_POSE, hatchGround } from '../stories/ugly-duckling/hatch-scene.js';
import { COMFORT_REPLAY, YARD_POSE, yardSceneGround } from '../stories/ugly-duckling/yard-scene.js';
import { LONELY_REPLAY, MARSH_POSE, marshSceneGround } from '../stories/ugly-duckling/marsh-scene.js';
import { COTTAGE_POSE, DREAM_REPLAY, cottageSceneGround } from '../stories/ugly-duckling/cottage-scene.js';
import { SWANS_POSE, WISH_REPLAY, swansGround } from '../stories/ugly-duckling/swans-scene.js';
import { WARM_REPLAY, WINTER_POSE, winterSceneGround } from '../stories/ugly-duckling/winter-scene.js';
import { LOOP_REPLAY, SPRING_POSE, springGround } from '../stories/ugly-duckling/spring-scene.js';
import { MIRROR_REPLAY, REFLECTION_POSE, reflectionGround } from '../stories/ugly-duckling/reflection-scene.js';
import { DIVE_REPLAY, SWIM_POSE, swimGround } from '../stories/ugly-duckling/swim-scene.js';
import { HOME_POSE, homeGround, WINGS_REPLAY } from '../stories/ugly-duckling/home-scene.js';
import { createSceneKit } from '../core/scene-kit.js';
import { createBird } from '../stories/ugly-duckling/birds.js';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { adaptStoryFraming } from '../core/story-framing.js';
import { assertCameraClear, buildScene, CAMERA_CLEARANCE, checkMergeSafety, checkScaleAndTempo, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

const at = id => story.load().sceneFactories.findIndex(entry => entry.id === id);
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
// Runs a scene's opening on to `time` seconds from its start (`clock` keeps the time so far).
const runTo = (scene, clock, time) => { run(scene, time - clock.t); clock.t = Math.round(time * 60) / 60; };
const near = (object, [x, z], within = .05) => Math.hypot(object.position.x - x, object.position.z - z) < within;

// The grey duckling is not the largest figure (Mother Duck, swans and people are
// bigger): a documented exception the user approved (2026-12-20). Close-ups and a low
// camera keep him the centre of every scene instead.
checkScaleAndTempo(story, { scenery: /^(burdock|frog|dragonfly|water-lilies|bucket|reeds|snail|fireflies|fire|ball-of-wool|leaves|fish|otter|firewood|fox|sparrow|lamb|rabbit|butterfly|bird-nest|ripples|feather|bird-feeder|apple-tree|paper-boat)$/ });
checkMergeSafety(story);

for (const scale of [1, PORTRAIT_SCALE]) test(`Moat bank cameras clear the nest, burdock and willow at scale ${scale}`, () => {
  assertCameraClear(GREY_REPLAY, hatchGround, 30, scale, HATCH_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Moat cameras clear the reeds, willow and frog stone at scale ${scale}`, () => {
  assertCameraClear(DIVE_REPLAY, swimGround, 30, scale, SWIM_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Farmyard cameras clear the barn, well, pond reeds and bales at scale ${scale}`, () => {
  assertCameraClear(COMFORT_REPLAY, yardSceneGround, 30, scale, YARD_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Marsh cameras clear the reeds, log and fence at scale ${scale}`, () => {
  assertCameraClear(LONELY_REPLAY, marshSceneGround, 30, scale, MARSH_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Cottage cameras stay inside the walls and clear the furniture at scale ${scale}`, () => {
  for (const plan of [DREAM_REPLAY]) assertCameraClear(plan, cottageSceneGround, 30, scale, COTTAGE_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Lake cameras clear the trees, reeds and driftwood at scale ${scale}`, () => {
  for (const plan of [WISH_REPLAY]) assertCameraClear(plan, swansGround, 30, scale, SWANS_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Winter cameras clear the cottage, snowman and trees at scale ${scale}`, () => {
  for (const plan of [WARM_REPLAY]) assertCameraClear(plan, winterSceneGround, 30, scale, WINTER_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Orchard cameras clear the barn, apple trees and knoll at scale ${scale}`, () => {
  for (const plan of [LOOP_REPLAY]) assertCameraClear(plan, springGround, 30, scale, SPRING_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Park lake cameras clear the willows, bridge and bench at scale ${scale}`, () => {
  for (const plan of [MIRROR_REPLAY]) assertCameraClear(plan, reflectionGround, 30, scale, REFLECTION_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Evening lake cameras clear the willows and apple trees at scale ${scale}`, () => {
  for (const plan of [WINGS_REPLAY]) assertCameraClear(plan, homeGround, 30, scale, HOME_POSE);
});

// The birds' models (user, 2026-12-23: better before and after he becomes a swan).
test('Every bird is solid, folds its wings along its body and opens them wide', () => {
  const root = new THREE.Scene(), kit = createSceneKit(THREE, root, { flatShading: true });
  for (const [kind, growth, reach] of [['chick', 0, .4], ['ugly', 0, .8], ['ugly', .55, 1.3], ['ugly', 1, 1.6], ['swan', 0, 1.6], ['mother', 0, 1], ['wild', 0, 1], ['farm', 0, 1]]) {
    const bird = createBird(THREE, root, kit, kind, 0, 0, 0, () => {}, { growth });
    const width = pose => { bird.reset(); bird.pose(0, pose); bird.object.updateWorldMatrix(true, true); return new THREE.Box3().setFromObject(bird.wings[1].wing, true); };
    const folded = width({}), open = width({ spread: 1 });
    assert.ok(folded.max.x < .62 && folded.min.x > -.02, `${kind}: a folded wing lies on its own side`);
    assert.ok(open.max.x > reach, `${kind}: an open wing reaches out (${open.max.x.toFixed(2)})`);
    // The head stays level however the neck bends, and looks down when he bows.
    const gaze = pose => { bird.reset(); bird.pose(0, pose); bird.object.updateWorldMatrix(true, true); return new THREE.Vector3(0, 0, 1).applyQuaternion(bird.head.getWorldQuaternion(new THREE.Quaternion())).y; };
    for (const pose of [{}, { swim: 1 }, { fly: 1 }, { proud: 1 }, { stretch: 1 }]) assert.ok(Math.abs(gaze(pose)) < .2, `${kind}: a level gaze`);
    assert.ok(gaze({ bow: 1 }) < -.5, `${kind}: a bow looks down`);
    bird.object.traverse(node => {
      if (!node.isMesh || node.name === 'Hit area') return;
      const values = node.geometry.attributes.position.array;
      assert.ok(values.every(Number.isFinite), `${kind}: ${node.name || node.parent.name} is a sound shape`);
    });
  }
});

// The duckling is the centre of the camera (user, 2026-12-21): after the opening the camera
// orbits round where he ends up instead of turning in place, and over its whole turn it
// clears the ground and props, lowered or not, in landscape and in portrait.
const HERO_POSES = [
  ['hatch', HATCH_POSE, hatchGround], ['swim', SWIM_POSE, swimGround], ['yard', YARD_POSE, yardSceneGround], ['marsh', MARSH_POSE, marshSceneGround],
  ['cottage', COTTAGE_POSE, cottageSceneGround], ['swans', SWANS_POSE, swansGround], ['winter', WINTER_POSE, winterSceneGround],
  ['spring', SPRING_POSE, springGround], ['reflection', REFLECTION_POSE, reflectionGround], ['home', HOME_POSE, homeGround],
];
for (const [id, pose, ground] of HERO_POSES) test(`${id}: the camera orbits round the duckling and clears the set all the way`, () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, at(id));
  assert.ok(!scene.config.rotateInPlace, 'the camera orbits instead of turning in place');
  assert.deepEqual(scene.target, pose.target);
  run(scene, (scene.config.intro?.duration ?? 0) + 1);
  const hero = scene.scene.getObjectByName(id === 'reflection' || id === 'home' ? 'New swan' : 'Grey duckling');
  scene.scene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(hero), middle = box.getCenter(new THREE.Vector3());
  assert.ok(Math.hypot(middle.x - pose.target[0], middle.z - pose.target[2]) < .3, `he is at the centre (${middle.x.toFixed(2)}, ${middle.z.toFixed(2)})`);
  assert.ok(pose.target[1] > box.min.y && pose.target[1] < box.max.y, 'the camera looks at his height');
  const portrait = adaptStoryFraming(scene.config.framing, 9 / 19.5).distanceScale;
  loader.unload();
  assert.equal(scene.config.turnRange, undefined, 'no horizontal limits');
  assert.equal(scene.config.turnLimit, undefined, 'no horizontal limits');
  assert.equal(scene.config.lookUpLimit, 55);
  assert.equal(scene.config.orbitGround, ground);
  const [from, to] = [-Math.PI, Math.PI];
  for (const scale of new Set([1, portrait])) for (const lower of [false, true]) {
    const orbit = createSceneOrbit(pose);
    orbit.setDistanceScale(scale);
    if (lower) { orbit.drag(0, 1, -1e6, 1); orbit.update(1e-3); orbit.release(); }
    for (let turn = from; turn <= to; turn += Math.PI / 90) {
      orbit.nudge(turn - orbit.angle);
      const { position: [x, y, z], target: [tx, ty, tz] } = orbit.pose();
      if (lower) assert.ok(Math.abs(Math.atan2(ty - y, Math.hypot(tx - x, tz - z)) * 180 / Math.PI - 55) < 1e-6);
      assert.ok(y > ground(x, z) + CAMERA_CLEARANCE, `${id} at ${(turn * 180 / Math.PI).toFixed(0)}° (scale ${scale}, lower ${lower})`);
    }
  }
});
