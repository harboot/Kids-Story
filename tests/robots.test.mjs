import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/robots/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { AR_CRUMBS, AR_VACUUM_CYCLE, AR_VACUUM_SIZE, createVacuumAR } from '../stories/robots/ar-vacuum.js';
import { HOME_POSE } from '../stories/robots/camera.js';
import { CRUMBS, EDGE_STOP, HOME_INTRO, HOME_LAYOUT as L, HOME_STEPS as S, PLAYS, PLAY_CINEMATICS, homeGround } from '../stories/robots/home-scene.js';
import { MUSIC } from '../stories/robots/music.js';
import { DECK, ROOM } from '../stories/robots/room.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkColorMerge, checkMergeSafety, checkScaleAndTempo, measureScene } from './helpers/story-checks.mjs';

// "Meet the Robots" (stories/robots/SCENES.md).
checkScaleAndTempo(story, { retap: true, scenery: /^(jar|lamp|plant|clock|chair|blocks|ball)$/ });
checkMergeSafety(story);
checkColorMerge(story, 'home');
test('every scene has its own music for several instruments, with changing sections', () => checkBandMusic(story, MUSIC, { beatsPerBar: 4 }));
test('a learning story with AR in every scene', () => {
  assert.equal(storyMetadata.robots.category, 'learning');
  for (const { id } of story.scenes) assert.ok(story.arModels[id] && story.arText[id].place && story.translations.id.ar[id].place, id);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`home: the cameras stay inside the room (scale ${scale})`, () => {
  for (const plan of [HOME_INTRO, ...Object.values(PLAY_CINEMATICS)]) assertCameraClear(plan, homeGround, ROOM.front + 5, scale, HOME_POSE);
});

function open() {
  const { loader, scene } = buildScene(story.load().sceneFactories, 0), find = name => scene.scene.getObjectByName(name);
  const matrix = new THREE.Matrix4();
  const crumbs = () => CRUMBS.filter((_, i) => { find('Crumbs').getMatrixAt(i, matrix); return Math.abs(matrix.elements[0]) + Math.abs(matrix.elements[1]) + Math.abs(matrix.elements[2]) > .01; }).length;
  return { loader, scene, find, crumbs, target: id => scene.tapTargets.find(entry => entry.id === id), run(seconds) { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); } };
}

test('home: Tobo wakes, the crumbs fly, the robot eats every one and docks; twice', () => {
  const b = open(), robot = b.find('Vacuum robot');
  for (let play = 0; play < 2; play++) {
    b.run(1); assert.equal(b.crumbs(), 0);
    b.run(S.fly[1] - 1 + .1); assert.equal(b.crumbs(), CRUMBS.length, 'all over the floor');
    b.run(S.settle - .2 - S.fly[1] - .1); assert.equal(b.crumbs(), 0, 'all eaten');
    assert.ok(Math.hypot(robot.position.x - L.rest.x, robot.position.z - L.rest.z) < .05, 'home again');
    b.run(.5); b.scene.reset();
  }
  const { meshes, triangles } = measureScene(b.scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  b.loader.unload();
});

test('home: trail, chair and edge take turns; the robot never leaves the deck and nothing leaps', () => {
  const b = open(), hero = b.target('robot'), robot = b.find('Vacuum robot');
  assert.equal(hero.cinematic(), null, 'not during the opening');
  b.run(S.settle + 1);
  for (const name of [...PLAYS.order, PLAYS.order[0]]) {
    assert.equal(hero.cinematic(), PLAY_CINEMATICS[name]); hero.onTap({});
    let high = 0, far = 0, last = robot.position.clone(), edge = false;
    for (let i = 0; i < (PLAYS[name].end + 1) * 60; i++) {
      b.scene.update(1 / 60);
      assert.ok(robot.position.distanceTo(last) < .2, `${name}: a leap at ${(i / 60).toFixed(2)}`);
      last = robot.position.clone(); high = Math.max(high, last.y); far = Math.max(far, Math.hypot(last.x - L.rest.x, last.z - L.rest.z));
      edge ||= Math.hypot(last.x - EDGE_STOP[0], last.z - EDGE_STOP[1]) < .05;
      if (last.y > .1) assert.ok(last.x < DECK.right - .6, 'its body stays on the deck');
    }
    assert.ok(far > 2, name); assert.equal(high > DECK.height - .02, name === 'edge'); assert.equal(edge, name === 'edge');
    assert.ok(Math.hypot(robot.position.x - L.rest.x, robot.position.z - L.rest.z) < .05);
  }
  b.loader.unload();
});

test('home: Miko hops on the robot for a ride and both come back', () => {
  const b = open(), cat = b.find('Miko'), robot = b.find('Vacuum robot');
  b.run(S.settle + 1); b.target('cat').onTap({});
  let high = 0, carried = 0, last = robot.position.clone();
  for (let i = 0; i < 11 * 60; i++) { b.scene.update(1 / 60); assert.ok(robot.position.distanceTo(last) < .2); last = robot.position.clone(); high = Math.max(high, cat.position.y); if (cat.position.y > .5 && Math.hypot(cat.position.x - last.x, cat.position.z - last.z) < .05) carried++; }
  assert.ok(high > .6 && carried > 120);
  assert.ok(Math.hypot(cat.position.x - L.cat.x, cat.position.z - L.cat.z) < .01 && cat.position.y < .01);
  b.loader.unload();
});

test('home AR: a robot 35 cm across drives a round, eats the crumbs and docks', () => {
  const { object, update } = createVacuumAR({ THREE }), robot = object.getObjectByName('Vacuum robot');
  object.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object.getObjectByName('Vacuum robot body'), true), size = box.getSize(new THREE.Vector3());
  assert.ok(Math.abs(size.x - AR_VACUUM_SIZE) < .03, `${size.x} m`);
  object.traverse(node => assert.ok(!/hit area/.test(node.name), node.name));
  const start = robot.position.clone(), crumbs = object.getObjectByName('AR crumbs'), matrix = new THREE.Matrix4();
  const shown = () => AR_CRUMBS.filter((_, i) => { crumbs.getMatrixAt(i, matrix); return Math.hypot(...matrix.elements.slice(0, 3)) > .01; }).length;
  let last = start.clone(), far = 0;
  for (let i = 0; i < 19 * 30; i++) { update(1 / 30); assert.ok(robot.position.distanceTo(last) < .25); last = robot.position.clone(); far = Math.max(far, last.distanceTo(start)); }
  assert.ok(far > 2 && last.distanceTo(start) < .05);
  assert.equal(shown(), 0);
  for (let i = 0; i < (AR_VACUUM_CYCLE - 19) * 30 + 2; i++) update(1 / 30);
  assert.equal(shown(), AR_CRUMBS.length, 'fresh crumbs for the next round');
});
