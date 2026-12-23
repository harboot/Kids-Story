import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/when-i-grow-up/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { FIRE_INTRO, FIRE_LAYOUT, FIRE_POSE, FIRE_STEPS, HOSE, HOSE_CINEMATIC, fireGround } from '../stories/when-i-grow-up/firefighter-scene.js';
import { CHECKUP, CHECKUP_CINEMATIC, DOCTOR_INTRO, DOCTOR_LAYOUT, DOCTOR_POSE, DOCTOR_STEPS, doctorGround } from '../stories/when-i-grow-up/doctor-scene.js';
import { TRAFFIC } from '../stories/when-i-grow-up/street-life.js';
import { STOWED } from '../stories/when-i-grow-up/fire-truck.js';
import { HOUSES, TOWN, TOWN_HILLS, TOWN_TREES } from '../stories/when-i-grow-up/town.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkMergeSafety, checkScaleAndTempo } from './helpers/story-checks.mjs';

// "When I Grow Up" (stories/when-i-grow-up/PLAN.md): the shared people and the scenes built so far.
checkScaleAndTempo(story, { retap: true, main: { firefighter: 'firefighter', doctor: 'doctor' }, scenery: /^(giraffe|aquarium|skeleton|scale|fire-truck|ladder|alarm-bell|plane-tree|litter-bin|hydrant|car|van|balloon|pigeons)$/ });
checkMergeSafety(story);
for (const scale of [1, PORTRAIT_SCALE]) test(`When I Grow Up cameras clear the town and the truck (scale ${scale})`, () => {
  for (const plan of [FIRE_INTRO, HOSE_CINEMATIC]) assertCameraClear(plan, fireGround, 30, scale, FIRE_POSE);
  for (const plan of [DOCTOR_INTRO, CHECKUP_CINEMATIC]) assertCameraClear(plan, doctorGround, 30, scale, DOCTOR_POSE);
});

const FACTORIES = story.load().sceneFactories;
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
const at = (scene, id) => { const object = scene.tapTargets.find(target => target.id === id).object; scene.scene.updateMatrixWorld(true); return object.getWorldPosition(new THREE.Vector3()); };
const near = (point, x, z, slack, message) => assert.ok(Math.hypot(point.x - x, point.z - z) < slack, `${message}: ${point.x.toFixed(2)}, ${point.z.toFixed(2)}`);
const named = (scene, name) => { let found = null; scene.scene.traverse(node => { if (node.name === name) found = node; }); return found; };

test('the story is a Learning story with one short description per scene and no pages', () => {
  assert.equal(storyMetadata['when-i-grow-up'].category, 'learning');
  for (const scene of story.scenes) assert.equal(scene.descriptionPages, undefined);
});

test('firefighter: she slides down, rides the truck, puts out the fire and brings the cat down', () => {
  const { loader, scene } = buildScene(FACTORIES, 0), S = FIRE_STEPS;
  let t = 0;
  const to = time => { run(scene, time - t); t = time; };
  to(.3);
  assert.ok(at(scene, 'firefighter').y > 2.5, 'upstairs in the tower');
  to(S.run[0]);
  assert.ok(at(scene, 'firefighter').y < .1, 'down the pole');
  to((S.drive[0] + S.drive[1]) / 2);
  const truck = at(scene, 'fire-truck');
  near(at(scene, 'firefighter'), truck.x, truck.z, 1.9, 'she rides in the cab');
  to(7.5);
  assert.ok(named(scene, 'Flames').visible && named(scene, 'Water jet').visible, 'water on the fire');
  to(S.toBasket[0]);
  assert.ok(!named(scene, 'Flames').visible, 'the fire is out');
  assert.ok(at(scene, 'cat').y > 4, 'the cat waits in the tree');
  to(S.down[0]);
  const hero = at(scene, 'firefighter'), basket = named(scene, 'Rescue basket').getWorldPosition(new THREE.Vector3());
  near(hero, basket.x, basket.z, .35, 'she stands in the basket');
  near(basket, FIRE_LAYOUT.rescue[0], FIRE_LAYOUT.rescue[2], .2, 'the ladder reaches the branch');
  near(at(scene, 'cat'), hero.x, hero.z, .8, 'the cat is in her arms');
  to(S.settle + .1);
  near(at(scene, 'firefighter'), FIRE_LAYOUT.hero.x, FIRE_LAYOUT.hero.z, .05, 'back on her spot');
  const cat = at(scene, 'cat');
  near(cat, FIRE_LAYOUT.cat.x, FIRE_LAYOUT.cat.z, .05, 'the cat on the pavement');
  assert.ok(cat.y < .05);
  run(scene, 3);
  assert.ok(Math.abs(named(scene, 'Ladder turntable').rotation.y - STOWED.yaw) < .01, 'the ladder is folded away');
  loader.unload();
});

test('firefighter: the street is clear of houses, trees and hills all the way, and traffic keeps off the fire truck', () => {
  const [far, near] = TOWN.road, clear = (z, r, what) => assert.ok(z + r < far || z - r > near, `${what} at z ${z} stands in the street`);
  for (const [x, z, yaw, w, d] of HOUSES) clear(z, (Math.abs(Math.sin(yaw)) * (w + .5) + Math.abs(Math.cos(yaw)) * (d + 1.8)) / 2, `the house at x ${x}`);
  for (const [x, z] of TOWN_TREES) clear(z, 1.6, `the tree at x ${x}`);
  for (const [x, , z, r] of TOWN_HILLS) clear(z, r, `the hill at x ${x.toFixed(0)}`);
  clear(TOWN.tree[1], 2.2, 'the plane tree');
  assert.ok(TRAFFIC.lane + TRAFFIC.half < FIRE_LAYOUT.truck[3][1] - 1.03 && TRAFFIC.lane - TRAFFIC.half > far, 'the far lane fits a car beside the parked truck');
  const { loader, scene } = buildScene(FACTORIES, 0);
  run(scene, 10);
  assert.ok(Math.abs(at(scene, 'car').x - TRAFFIC.wait[0]) < .01, 'the traffic waits for the fire truck');
  run(scene, 10);
  assert.ok(at(scene, 'car').x > TRAFFIC.wait[0] + 10, 'and then drives on');
  loader.unload();
});

test('firefighter: nobody jumps from one frame to the next, also while the opening hands over to play', () => {
  const { loader, scene } = buildScene(FACTORIES, 0);
  const ids = ['firefighter', 'cat', 'fire-truck', 'girl', 'boy'], last = Object.fromEntries(ids.map(id => [id, at(scene, id)]));
  for (let frame = 0; frame < 60 * 17; frame++) {
    scene.update(1 / 60);
    for (const id of ids) { const now = at(scene, id); assert.ok(now.distanceTo(last[id]) < .22, `${id} moves ${now.distanceTo(last[id]).toFixed(2)} at ${(frame / 60).toFixed(2)} s`); last[id] = now; }
  }
  loader.unload();
});

test('firefighter: every other tap on her sprays the bin and makes a rainbow', () => {
  const { loader, scene } = buildScene(FACTORIES, 0);
  const hero = scene.tapTargets.find(target => target.id === 'firefighter');
  assert.equal(hero.cinematic(), null, 'not during the opening');
  run(scene, 16);
  assert.equal(hero.cinematic(), HOSE_CINEMATIC);
  hero.onTap({});
  run(scene, 3.4);
  assert.ok(named(scene, 'Rainbow').visible && named(scene, 'Water jet').visible);
  run(scene, HOSE.end - 3.4 + 2);
  assert.ok(!named(scene, 'Rainbow').visible && !named(scene, 'Flames').visible && !named(scene, 'Water jet').visible);
  assert.equal(hero.cinematic(), null, 'next comes her usual reaction');
  hero.onTap({});
  run(scene, 3);
  assert.equal(hero.cinematic(), HOSE_CINEMATIC);
  loader.unload();
});

test('firefighter: with reduced motion the scene opens on its settled pose', () => {
  const scene3 = new THREE.Scene();
  const scene = FACTORIES[0].build({ THREE, scene: scene3, audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60);
  near(at(scene, 'firefighter'), FIRE_LAYOUT.hero.x, FIRE_LAYOUT.hero.z, .05, 'on her spot');
  assert.ok(at(scene, 'cat').y < .05 && !named(scene, 'Flames').visible);
  assert.ok(TOWN.branch[1] > 4);
});

test('doctor: Teddy comes in on the wagon, is carried to the bed, listened to and gets his star', () => {
  const { loader, scene } = buildScene(FACTORIES, 1), S = DOCTOR_STEPS, bed = DOCTOR_LAYOUT.teddy;
  const ids = ['doctor', 'teddy', 'girl', 'boy'], last = Object.fromEntries(ids.map(id => [id, at(scene, id)]));
  let t = 0;
  const to = time => { for (; t < time; t += 1 / 60) { scene.update(1 / 60); for (const id of ids) { const now = at(scene, id); assert.ok(now.distanceTo(last[id]) < .22, `${id} jumps at ${t.toFixed(2)} s`); last[id] = now; } } };
  to(2);
  const wagon = named(scene, 'Red wagon').getWorldPosition(new THREE.Vector3());
  near(at(scene, 'teddy'), wagon.x, wagon.z, .1, 'Teddy rides in the wagon');
  assert.ok(!named(scene, 'Star bandage').visible);
  to((S.carry[0] + S.carry[1]) / 2);
  const doctor = at(scene, 'doctor');
  near(at(scene, 'teddy'), doctor.x, doctor.z, .7, 'Teddy is in his arms');
  to(8.6);
  near(at(scene, 'teddy'), bed.x, bed.z, .02, 'on the bed');
  assert.ok(named(scene, 'Beating heart').visible);
  const drum = named(scene, 'Stethoscope drum').getWorldPosition(new THREE.Vector3());
  assert.ok(drum.distanceTo(new THREE.Vector3(bed.x, bed.y + .5, bed.z)) < .62, `the stethoscope is at Teddy's side: ${drum.toArray().map(n => n.toFixed(2))}`);
  to(S.settle + 2);
  assert.ok(named(scene, 'Star bandage').visible && !named(scene, 'Beating heart').visible);
  near(at(scene, 'doctor'), DOCTOR_LAYOUT.hero.x, DOCTOR_LAYOUT.hero.z, .02, 'beside the bed');
  const target = scene.tapTargets.find(entry => entry.id === 'doctor');
  assert.equal(target.cinematic(), CHECKUP_CINEMATIC);
  target.onTap({});
  run(scene, 2);
  assert.ok(named(scene, 'Beating heart').visible);
  run(scene, CHECKUP.end);
  assert.ok(!named(scene, 'Beating heart').visible);
  loader.unload();
});
