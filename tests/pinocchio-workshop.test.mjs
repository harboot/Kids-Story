import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneKit } from '../core/scene-kit.js';
import { storyMetadata } from '../stories/catalog.js';
import { createWorkshopRoom } from '../stories/pinocchio/rooms.js';
import { createWorkshopScene, WORKSHOP_LAYOUT } from '../stories/pinocchio/workshop-scene.js';

const room = (options = {}) => {
  const scene = new THREE.Scene(), kit = createSceneKit(THREE, scene, { flatShading: true });
  return { scene, built: createWorkshopRoom({ THREE, scene, kit }, options) };
};

test('Pinocchio is listed in Choose Story with an illustrated thumbnail', () => {
  const meta = storyMetadata.pinocchio;
  assert.equal(meta.title, 'Pinocchio');
  assert.equal(meta.scenes[0].id, 'workshop');
  assert.ok(existsSync(new URL('../stories/pinocchio/thumbnail.webp', import.meta.url)));
  assert.ok(existsSync(new URL('../stories/pinocchio/SCENES.md', import.meta.url)), 'the story folder documents its scenes');
});

test('the workshop is a doll\'s house: no solid front wall, only lines for it, its door and window', () => {
  const { scene, built } = room(WORKSHOP_LAYOUT.room);
  scene.updateMatrixWorld(true);
  const front = built.size.front;
  const ray = new THREE.Raycaster();
  for (const x of [-3, -2, -1, 0, 1, 1.6, 2.5, 3]) for (const y of [.4, 1, 1.6, 2.2, 2.7]) {
    ray.set(new THREE.Vector3(x, y, 12), new THREE.Vector3(0, 0, -1));
    const hit = ray.intersectObjects(scene.children, true).find(h => h.object.isMesh);
    assert.ok(hit, `looks into the room at ${x}, ${y}`);
    assert.ok(hit.point.z < front - .3, `nothing solid in the front plane at ${x}, ${y} (hit ${hit.object.name} at z ${hit.point.z.toFixed(2)})`);
  }
  assert.ok(built.outline.isLineSegments && built.outline.geometry.attributes.position.count >= 30, 'outline, gable, door and window');
  assert.ok(built.doorLines.isLineSegments);
  assert.equal(built.outline.raycast.length, 0, 'the lines never catch a tap');
});

test('the other walls stay solid and never fade', () => {
  const { built } = room();
  assert.deepEqual(built.walls.map(w => w.name).sort(), ['Back wall', 'Left wall', 'Right wall']);
  const scene = new THREE.Scene();
  const story = createWorkshopScene({ THREE, scene });
  for (let i = 0; i < 120; i++) story.update(1 / 60);
  const workshop = scene.getObjectByName('Geppetto workshop');
  let meshes = 0;
  workshop.traverse(o => {
    if (!o.isMesh || o.material.visible === false) return;
    meshes++;
    for (const m of [o.material].flat()) { assert.equal(m.transparent, false, `${o.name} is opaque`); assert.equal(m.opacity, 1); }
  });
  assert.ok(meshes > 3, 'walls, floor and roof are there');
});

test('the round window is in the back wall, so the stars can be seen through the open front', () => {
  const { scene, built } = room(WORKSHOP_LAYOUT.room);
  scene.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(new THREE.Vector3(built.roundWindow.x, built.roundWindow.y, 12), new THREE.Vector3(0, 0, -1));
  const hits = ray.intersectObjects(scene.children, true).filter(h => h.object.isMesh && /wall/i.test(h.object.name));
  assert.equal(hits.length, 0, 'the ray passes through the round window');
});

test('scene 1 tap targets are large enough to tap', () => {
  const scene = new THREE.Scene();
  const story = createWorkshopScene({ THREE, scene });
  scene.updateMatrixWorld(true);
  const box = new THREE.Box3(), size = new THREE.Vector3();
  for (const target of story.tapTargets) {
    if (target.id === 'pinocchio-nose') { assert.ok(target.hitArea.geometry.parameters.radius >= .3, 'the nose has a big hit area'); continue; }
    box.setFromObject(target.object).getSize(size);
    assert.ok(Math.max(size.x, size.y, size.z) >= 1.4, `${target.id} is ${Math.max(size.x, size.y, size.z).toFixed(2)}`);
  }
});

test('scene 1 is close to the workshop and only turns round its open front, never behind a wall', async () => {
  const { createSceneOrbit } = await import('../core/scene-orbit.js');
  const scene = new THREE.Scene();
  const story = createWorkshopScene({ THREE, scene });
  const { turnLimit } = story.config;
  assert.ok(turnLimit > 0 && turnLimit < Math.PI / 2, 'a limited turn, not 360°');
  const [px, , pz] = story.position, [tx, , tz] = story.target;
  assert.ok(Math.hypot(px - tx, pz - tz) < 8, 'closer than the usual 10.5');
  const room = WORKSHOP_LAYOUT.room, front = room.z + room.depth / 2;
  for (const scale of [1, 1.45]) for (const drag of [-4000, 4000]) for (const tiltDrag of [-500, 500]) {
    const orbit = createSceneOrbit({ position: story.position, target: story.target, turnLimit });
    orbit.setDistanceScale(scale);
    for (let i = 0; i < 30; i++) { orbit.drag(drag / 30, 800, tiltDrag / 30, 600); orbit.update(1 / 60); }
    orbit.release();
    for (let i = 0; i < 120; i++) orbit.update(1 / 60);
    const [x, y, z] = orbit.pose().position;
    assert.ok(Math.abs(orbit.angle) <= turnLimit + 1e-9);
    assert.ok(z > front + 1, `the camera stays in front of the open wall (z ${z.toFixed(2)}, x ${x.toFixed(2)}, y ${y.toFixed(2)})`);
  }
});

// v2 storytelling opening and story tap (stories/pinocchio/SCENES.md, scene 1).
test('scene 1 opening tells the story: the puppet sits in a heap, Geppetto stands him up, walks to the window and wishes on the star, then carves again', async () => {
  const { createSceneLoader } = await import('../core/scene-loader.js');
  const { default: story } = await import('../stories/pinocchio/index.js');
  const { SOUNDS } = await import('../stories/pinocchio/audio.js');
  const { WORKSHOP_STEPS: S, WISH_SPOT, WISH_WALK, WISH_CINEMATIC, WORKSHOP_INTRO } = await import('../stories/pinocchio/workshop-scene.js');
  const played = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { played.push(cue); return true; } } } });
  const factories = story.load().sceneFactories;
  const scene = loader.load(factories[0], 0);
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  let now = 0;
  const until = t => { run(t - now); now = t; };
  const find = name => { let found; scene.scene.traverse(n => { if (!found && n.name === name) found = n; }); return found; };
  const geppetto = find('Geppetto'), puppet = find('Pinocchio');
  const target = scene.tapTargets.find(t => t.id === 'geppetto');
  const L = WORKSHOP_LAYOUT.geppetto, near = (spot, limit = .1) => Math.hypot(geppetto.position.x - spot.x, geppetto.position.z - spot.z) < limit;
  const sets = S.walk + .6; // he puts his carving down, then sets off
  assert.ok(WORKSHOP_INTRO.duration >= 12 && WORKSHOP_INTRO.duration <= 14);
  until(1);
  assert.ok(Math.abs(puppet.children[0].rotation.z) > .1, 'the puppet sits in a heap at first');
  assert.equal(target.cinematic(), null, 'no story tap while the opening plays');
  until(S.stand + 1.5);
  assert.ok(Math.abs(puppet.children[0].rotation.z) < .02, 'Geppetto stands him up');
  assert.ok(played.includes(SOUNDS.cuckoo), 'the cuckoo clock calls');
  until(sets + WISH_WALK.wish[0] + .3);
  assert.ok(near(WISH_SPOT), `at the window (${geppetto.position.x.toFixed(2)}, ${geppetto.position.z.toFixed(2)})`);
  played.length = 0;
  until(sets + WISH_WALK.star + .1);
  assert.ok(played.includes(SOUNDS.fairy), 'the star twinkles for his wish');
  until(S.settle + .2);
  assert.ok(near(L, 1e-6) && Math.abs(geppetto.rotation.y - L.yaw) < 1e-6, 'back at his bench when play starts');
  // Every other tap: the wish again, with its camera moment.
  assert.equal(target.cinematic(), WISH_CINEMATIC);
  target.onTap({});
  run(.4 + WISH_WALK.wish[0] + .3);
  assert.ok(near(WISH_SPOT), 'the story tap takes him to the window again');
  assert.equal(target.cinematic(), null, 'not twice at once');
  run(WISH_WALK.end - WISH_WALK.wish[0]);
  assert.ok(near(L, 1e-6), 'and back to his bench');
  assert.equal(target.cinematic(), null, 'the next tap is his usual whistle or scratch');
  played.length = 0; target.onTap({});
  assert.ok(played.includes(SOUNDS.whistle) || played.includes(SOUNDS.scratch));
  run(3);
  assert.equal(target.cinematic(), WISH_CINEMATIC, 'and the one after that the wish again');
  loader.unload();
});
