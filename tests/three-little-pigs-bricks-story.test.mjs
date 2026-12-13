import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/three-little-pigs/index.js';
import { BRICKS_INTRO, BRICKS_LAYOUT as L, BRICKS_STEPS as S, BROTHERS_FROM, ONE_MORE_ROW, ROW_CINEMATIC } from '../stories/three-little-pigs/bricks-scene.js';

// Scene 4 tells its story (cinematic plan v2): Penny lays brick after brick, her
// brothers stroll up and laugh, she lifts her shovel; a story tap on Penny lays one
// more row with a camera moment.
const FACTORIES = story.load().sceneFactories;
const build = () => {
  let cues = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { cues.push(cue); return true; } } } });
  const index = FACTORIES.findIndex(entry => entry.id === 'bricks');
  return { loader, scene: loader.load(FACTORIES[index], index), cues: () => cues, clear: () => { cues = []; } };
};
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
const near = (object, spot, limit) => Math.hypot(object.position.x - spot.x, object.position.z - spot.z) < limit;
// How many bricks of the house are drawn (not scaled to nothing).
const bricksShown = scene => {
  const mesh = scene.scene.getObjectByName('House bricks'), m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  let n = 0;
  for (let i = 0; i < mesh.count; i++) { mesh.getMatrixAt(i, m); m.decompose(p, q, s); if (s.x > 0) n++; }
  return n;
};

test('scene 4 opening: the wall grows brick by brick, the brothers stroll up and laugh, all end on their spots', () => {
  const { loader, scene, cues, clear } = build();
  const pip = scene.tapTargets.find(t => t.id === 'pip').object, pod = scene.tapTargets.find(t => t.id === 'pod').object;
  assert.ok(BRICKS_INTRO.duration <= 14 && S.settle <= 14);
  run(scene, .1);
  const start = bricksShown(scene);
  assert.ok(near(pip, BROTHERS_FROM.pip, .1) && near(pod, BROTHERS_FROM.pod, .1), 'the brothers are down the hill');
  run(scene, (S.lay[0] + S.lay[1]) / 2);
  const middle = bricksShown(scene);
  assert.ok(middle > start, `bricks are being laid (${start} -> ${middle})`);
  run(scene, S.lay[1] - (S.lay[0] + S.lay[1]) / 2 + .2);
  const all = bricksShown(scene);
  assert.ok(all > middle && all - start >= 8, `the wall is laid (${all - start} bricks)`);
  assert.ok(cues().length >= 8, 'each brick goes in with a click');
  run(scene, S.settle - S.lay[1]);
  for (const [brother, id] of [[pip, 'pip'], [pod, 'pod']]) assert.ok(near(brother, L[id], .02) && Math.cos(brother.rotation.y - L[id].yaw) > .999, `${id} ends on his own spot`);
  const first = new Set(cues());
  scene.reset();
  clear();
  run(scene, .1);
  assert.equal(bricksShown(scene), start, 'a reset (the replay button) plays the opening again');
  run(scene, S.settle + .5);
  for (const cue of first) assert.ok(cues().includes(cue), 'with the same sounds');
  loader.unload();
});

test('scene 4 opening is calm: no joint, and the brothers themselves, turn more than 0.13 rad a frame', () => {
  const { loader, scene } = build();
  const joints = [];
  for (const id of ['pip', 'pod', 'penny']) { const root = scene.tapTargets.find(t => t.id === id).object; joints.push(root); root.traverse(node => { if (/Shoulder|Elbow|Hip|Knee|spine|chest|head/.test(node.name)) joints.push(node); }); }
  scene.update(1 / 60);
  const last = joints.map(j => j.quaternion.clone());
  let worst = 0;
  for (let i = 0; i < (S.settle + .5) * 60; i++) { scene.update(1 / 60); joints.forEach((j, k) => { worst = Math.max(worst, j.quaternion.angleTo(last[k])); last[k].copy(j.quaternion); }); }
  assert.ok(worst < .13, `worst step ${worst.toFixed(3)}`);
  loader.unload();
});

test('scene 4 story tap: one more row with a camera moment, every other tap on Penny', () => {
  const { loader, scene } = build();
  const penny = scene.tapTargets.find(t => t.id === 'penny');
  assert.equal(penny.cinematic(), null, 'not during the opening');
  run(scene, S.settle + .3);
  const all = bricksShown(scene);
  assert.equal(penny.cinematic(), ROW_CINEMATIC);
  assert.ok(ROW_CINEMATIC.fromPose && ROW_CINEMATIC.keys.every(k => k.t > 0 && k.t < ROW_CINEMATIC.duration));
  penny.onTap({});
  assert.equal(penny.cinematic(), null, 'no new row while one goes in');
  run(scene, ONE_MORE_ROW.lay[0]);
  assert.ok(bricksShown(scene) < all, 'the top course comes off');
  run(scene, ONE_MORE_ROW.end);
  assert.equal(bricksShown(scene), all, 'and is laid again');
  assert.equal(penny.cinematic(), null, 'the next tap is her usual reaction');
  penny.onTap({});
  run(scene, 3);
  assert.equal(penny.cinematic(), ROW_CINEMATIC, 'then a row again');
  loader.unload();
});
