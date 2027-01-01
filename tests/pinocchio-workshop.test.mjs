import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneKit } from '../core/scene-kit.js';
import { storyMetadata } from '../stories/catalog.js';
import { createWorkshopRoom } from '../stories/pinocchio/rooms.js';
import { createWorkshopScene, WORKSHOP_CLOSE_UPS, WORKSHOP_LAYOUT } from '../stories/pinocchio/workshop-scene.js';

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
test('scene 1 film: the puppet sits in a heap, Geppetto stands him up, walks to the window and wishes on the star, then comes back', async () => {
  const { createSceneLoader } = await import('../core/scene-loader.js');
  const { default: story } = await import('../stories/pinocchio/index.js');
  const { SOUNDS } = await import('../stories/pinocchio/audio.js');
  const { WISH_SPOT, WISH_WALK, WISH_CINEMATIC } = await import('../stories/pinocchio/workshop-scene.js');
  const { PUPPET_SPOT, WORKSHOP_STEPS: S } = await import('../stories/pinocchio/workshop-watch.js');
  const played = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { played.push(cue); return true; } } } });
  const factories = story.load().sceneFactories;
  const scene = loader.load(factories[0], 0);
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const find = name => { let found; scene.scene.traverse(n => { if (!found && n.name === name) found = n; }); return found; };
  const geppetto = find('Geppetto'), puppet = find('Pinocchio');
  const target = scene.tapTargets.find(t => t.id === 'geppetto');
  const L = WORKSHOP_LAYOUT.geppetto, near = (spot, limit = .1) => Math.hypot(geppetto.position.x - spot.x, geppetto.position.z - spot.z) < limit;
  scene.watch.start();
  let now = 0;
  const until = t => { for (; now < t - 1e-9; now += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  until(1);
  assert.ok(Math.abs(puppet.children[0].rotation.z) > .1, 'the puppet sits in a heap at first');
  assert.equal(target.cinematic(), null, 'no story tap while the film plays');
  until(S.lift[0] + .3);
  const hand = (side, out = new THREE.Vector3()) => geppetto.getObjectByName(`${side}Wrist`).localToWorld(out.set(0, -.1, 0));
  const body = new THREE.Vector3();
  for (const part of [.4, 1.4, 2.4]) {
    until(S.lift[0] + part);
    scene.scene.updateMatrixWorld(true);
    puppet.getObjectByName('chest').getWorldPosition(body);
    for (const side of ['left', 'right']) assert.ok(hand(side).distanceTo(body) < .36, `his ${side} hand holds the puppet while he rises (${hand(side).distanceTo(body).toFixed(2)})`);
  }
  until(S.lift[1] + .6);
  assert.ok(Math.abs(puppet.children[0].rotation.z) < .02, 'Geppetto stands him up');
  until(S.cuckoo + .5);
  assert.ok(played.includes(SOUNDS.cuckoo), 'the cuckoo clock calls');
  until(S.wish[0] + 2);
  assert.ok(near(WISH_SPOT), `at the window (${geppetto.position.x.toFixed(2)}, ${geppetto.position.z.toFixed(2)})`);
  until(S.pat[0] + 2);
  assert.ok(near(PUPPET_SPOT), 'back beside his puppet');
  scene.reset();
  assert.ok(near(L, 1e-6) && Math.abs(geppetto.rotation.y - L.yaw) < 1e-6, 'back at his bench for play');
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

test('scene 1: his chisel meets the wood in his other hand while he carves', () => {
  const scene = new THREE.Scene(), story = createWorkshopScene({ THREE, scene });
  for (let i = 0; i < 90; i++) { story.update(1 / 60); if (i % 15) continue; scene.updateMatrixWorld(true); }
  scene.updateMatrixWorld(true);
  const tip = scene.getObjectByName('Chisel').localToWorld(new THREE.Vector3(0, 0, .15)), wood = scene.getObjectByName('Carved piece');
  assert.ok(wood.visible);
  assert.ok(tip.distanceTo(wood.getWorldPosition(new THREE.Vector3())) < .12, tip.distanceTo(wood.getWorldPosition(new THREE.Vector3())).toFixed(2));
});

test('scene 1: the small things on the walls get a close-up with a clear view, and react once the camera is there', () => {
  const scene = new THREE.Scene(), story = createWorkshopScene({ THREE, scene });
  for (let i = 0; i < 30; i++) story.update(1 / 60);
  scene.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(), eye = new THREE.Vector3(), at = new THREE.Vector3();
  const shown = node => { for (let n = node; n; n = n.parent) if (!n.visible) return false; return true; };
  for (const [id, spec] of Object.entries(WORKSHOP_CLOSE_UPS)) {
    const target = story.tapTargets.find(entry => entry.id === id), plan = target.cinematic();
    assert.ok(plan.fromPose && plan.duration < 6, id);
    for (const scale of [1, 1.45]) for (const key of plan.keys) {
      at.set(...key.look);
      eye.set(at.x + Math.sin(key.angle) * key.distance * scale, at.y + key.height * scale, at.z + Math.cos(key.angle) * key.distance * scale);
      ray.set(eye, at.clone().sub(eye).normalize()); ray.far = eye.distanceTo(at) - .45;
      const hit = ray.intersectObjects(scene.children, true).find(h => h.object.isMesh && shown(h.object) && h.object.material.visible !== false && !h.object.material.transparent);
      assert.equal(hit, undefined, `${id}: ${hit?.object.name || hit?.object.parent?.name} is in the way (${scale})`);
    }
    target.onTap({});
    assert.equal(story.tapTargets.find(entry => entry.id === 'cuckoo-clock').cinematic(), null, 'one moment at a time');
    for (let i = 0; i < plan.duration * 60 + 2; i++) story.update(1 / 60);
  }
  const clock = story.tapTargets.find(entry => entry.id === 'cuckoo-clock'), bird = scene.getObjectByName('Cuckoo bird');
  clock.cinematic(); clock.onTap({});
  for (let i = 0; i < 20; i++) story.update(1 / 60);
  assert.equal(bird.visible, false, 'waits for the camera');
  for (let i = 0; i < 60; i++) story.update(1 / 60);
  assert.ok(bird.visible, 'then the bird pops out');
});

test('scene 1: one fitted shadow light, for the room only', () => {
  const scene = new THREE.Scene(); createWorkshopScene({ THREE, scene });
  const lights = []; scene.traverse(node => { if (node.castShadow && node.isLight) lights.push(node); });
  assert.equal(lights.length, 1);
  assert.equal(scene.getObjectByName('Back wall').castShadow, false);
  assert.ok(scene.getObjectByName('Floor boards').receiveShadow && scene.getObjectByName('Workbench wood').castShadow);
});
