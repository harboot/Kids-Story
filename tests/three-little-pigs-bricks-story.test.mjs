import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/three-little-pigs/index.js';
import { BRICKS_LAYOUT as L, ONE_MORE_ROW, ROW_CINEMATIC } from '../stories/three-little-pigs/bricks-scene.js';
import { BRICKS_FILM, BRICKS_STEPS as S, BROTHERS_FROM } from '../stories/three-little-pigs/bricks-watch.js';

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

test('scene 4 film: the wall grows brick by brick, the brothers stroll up and laugh, all end on their spots', () => {
  const { loader, scene, cues } = build();
  const pip = scene.tapTargets.find(t => t.id === 'pip').object, pod = scene.tapTargets.find(t => t.id === 'pod').object;
  const all = bricksShown(scene);
  scene.watch.start();
  let time = 0;
  const until = when => { for (; time < when - 1e-9; time += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  until(.1);
  assert.ok(near(pip, BROTHERS_FROM.pip, .1) && near(pod, BROTHERS_FROM.pod, .1), 'the brothers are down the hill');
  const start = bricksShown(scene);
  assert.ok(start < all, 'the wall is not finished');
  until(BRICKS_FILM.brothers);
  assert.ok(bricksShown(scene) > start, 'bricks are being laid');
  until(BRICKS_FILM.end - .1);
  assert.equal(bricksShown(scene), all, 'the wall is laid');
  assert.ok(cues().length >= 8, 'each brick goes in with a click');
  for (const [brother, id] of [[pip, 'pip'], [pod, 'pod']]) assert.ok(near(brother, L[id], .02) && Math.cos(brother.rotation.y - L[id].yaw) > .999, `${id} ends on his own spot`);
  loader.unload();
});

test('scene 4 story tap: one more row with a camera moment, every other tap on Penny', () => {
  const { loader, scene } = build();
  const penny = scene.tapTargets.find(t => t.id === 'penny');
  run(scene, .3);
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
