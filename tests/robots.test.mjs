import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/robots/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { AR_CRUMBS, AR_VACUUM_CYCLE, AR_VACUUM_SIZE, createVacuumAR } from '../stories/robots/ar-vacuum.js';
import { HOME_POSE } from '../stories/robots/camera.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { AR_ARM_CYCLE, AR_ARM_HEIGHT, AR_ARM_STEPS, createArmAR } from '../stories/robots/ar-arm.js';
import { FACTORY_POSE } from '../stories/robots/camera.js';
import { CAR } from '../stories/robots/car.js';
import { BELT, FENCE, HALL } from '../stories/robots/factory.js';
import { FACTORY_LAYOUT as F, FACTORY_STEPS as FS, PLAYS as ARM_PLAYS, PLAY_CINEMATICS as ARM_CINEMATICS, factoryGround } from '../stories/robots/factory-scene.js';
import { AR_CARRIER_CYCLE, createCarrierAR } from '../stories/robots/ar-carrier.js';
import { WAREHOUSE_POSE } from '../stories/robots/camera.js';
import { CARRIER, POD } from '../stories/robots/carrier.js';
import { LINE, STORE } from '../stories/robots/warehouse.js';
import { PLAYS as STORE_PLAYS, PLAY_CINEMATICS as STORE_CINEMATICS, STORED, WAREHOUSE_LAYOUT as W, WAREHOUSE_STEPS as WS, warehouseGround } from '../stories/robots/warehouse-scene.js';
import { CRUMBS, EDGE_STOP, HEAP, HOME_LAYOUT as L, HOME_STEPS as S, PLAYS, PLAY_CINEMATICS, homeGround } from '../stories/robots/home-scene.js';
import { RAKA_VIEW as HOME_RAKA } from '../stories/robots/home-scene.js';
import { RAKA_VIEW as FACTORY_RAKA } from '../stories/robots/factory-scene.js';
import { RAKA_VIEW as STORE_RAKA } from '../stories/robots/warehouse-scene.js';
import { AR_FARM_CYCLE, createFarmAR } from '../stories/robots/ar-farm.js';
import { FARM_POSE } from '../stories/robots/camera.js';
import { GLASSHOUSE } from '../stories/robots/farm.js';
import { BERRIES, BERRY_Z, FARM_LAYOUT as G, FARM_STEPS as GS, GIFT, PICKS, PLAYS as FARM_PLAYS, PLAY_CINEMATICS as FARM_CINEMATICS, RAKA_VIEW as FARM_RAKA, basketSpot, farmGround } from '../stories/robots/farm-scene.js';
import { BED, PICKER } from '../stories/robots/picker.js';
import { ERRANDS } from '../stories/robots/errands.js';
import { AR_DRONE_CYCLE, createDroneAR } from '../stories/robots/ar-drone.js';
import { DRONE_POSE } from '../stories/robots/camera.js';
import { CLOUDS, DRONE_LAYOUT as D, DRONE_STEPS as DS, PLAYS as DRONE_PLAYS, PLAY_CINEMATICS as DRONE_CINEMATICS, RAKA_VIEW as DRONE_RAKA, droneGround } from '../stories/robots/drone-scene.js';
import { PAD, VALLEY, valleyHeight } from '../stories/robots/valley.js';
import { AR_FOX_CYCLE, createFoxAR } from '../stories/robots/ar-fox.js';
import { CARE_POSE } from '../stories/robots/camera.js';
import { CARE_LAYOUT as C, CARE_STEPS as CS, CHILD_VIEW, PLAYS as CARE_PLAYS, PLAY_CINEMATICS as CARE_CINEMATICS, RAKA_VIEW as CARE_RAKA, careGround } from '../stories/robots/care-scene.js';
import { STOP } from '../stories/robots/busstop.js';
import { AR_ROV_CYCLE, createRovAR } from '../stories/robots/ar-rov.js';
import { OCEAN_POSE } from '../stories/robots/camera.js';
import { OCEAN_LAYOUT as O, OCEAN_STEPS as OS, PLAYS as SEA_PLAYS, PLAY_CINEMATICS as SEA_CINEMATICS, RAKA_VIEW as SEA_RAKA, oceanGround } from '../stories/robots/ocean-scene.js';
import { ROV } from '../stories/robots/rov.js';
import { SEA } from '../stories/robots/sea.js';
import { FISH, JELLIES } from '../stories/robots/sea-life.js';
import { AR_SNAKE_CYCLE, createSnakeAR } from '../stories/robots/ar-snake.js';
import { RESCUE_POSE } from '../stories/robots/camera.js';
import { PLAYS as YARD_PLAYS, PLAY_CINEMATICS as YARD_CINEMATICS, RAKA_VIEW as YARD_RAKA, RESCUE_LAYOUT as R, RESCUE_STEPS as RS, rescueGround } from '../stories/robots/rescue-scene.js';
import { GAP, PIPES, POLE, YARD } from '../stories/robots/ruins.js';
import { SNAKE } from '../stories/robots/snake.js';
import { AR_ROVER_CYCLE, createRoverAR } from '../stories/robots/ar-rover.js';
import { MARS_POSE } from '../stories/robots/camera.js';
import { MARS_LAYOUT as M, MARS_STEPS as MS, PLAYS as RED_PLAYS, PLAY_CINEMATICS as RED_CINEMATICS, RAKA_VIEW as RED_RAKA, marsGround } from '../stories/robots/mars-scene.js';
import { EARTH, MARS, PIT, marsHeight } from '../stories/robots/mars.js';
import { ROVER } from '../stories/robots/rover.js';
import { AR_WALKER_CYCLE, createWalkerAR } from '../stories/robots/ar-walker.js';
import { FESTIVAL_POSE } from '../stories/robots/camera.js';
import { FESTIVAL_LAYOUT as V, FESTIVAL_STEPS as VS, GUESTS, PLAYS as FUN_PLAYS, PLAY_CINEMATICS as FUN_CINEMATICS, RAKA_VIEW as FUN_RAKA, festivalGround } from '../stories/robots/festival-scene.js';
import { VISITORS } from '../stories/robots/crowd.js';
import { STAGE } from '../stories/robots/festival.js';
import { BANK, WATER, groundHeight, riverZ } from '../stories/robots/river.js';
import { RACK } from '../stories/robots/picker.js';
import { MUSIC } from '../stories/robots/music.js';
import { SPOTS } from '../stories/robots/friends.js';
import { DECK, ROOM } from '../stories/robots/room.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkColorMerge, checkMergeSafety, checkScaleAndTempo, measureScene } from './helpers/story-checks.mjs';

// "Meet the Robots" (stories/robots/SCENES.md).
/** Scenes open ready to play; their story is told by the film. One frame of a scene, and of its film while that plays. */
const frame = (scene, dt = 1 / 60) => { if (scene.watch.playing) scene.watch.update(dt); scene.update(dt); };
/** Plays the film up to a second of the scene's own story (its `*_STEPS`). */
const storyTo = (scene, second) => { if (!scene.watch.playing) scene.watch.start(); while (scene.watch.storyTime < second) frame(scene); };
/** `check` runs on every frame of the whole film; then the scene is ready to play. */
const wholeFilm = (scene, watch) => { scene.watch.start(); watch(scene.watch.duration); scene.reset(); };
checkScaleAndTempo(story, { retap: true, scenery: /^(jar|lamp|plant|clock|chair|blocks|ball|button|toolbox|crate|beacon|gears|scanner|cart|parcels|fan|screen|can|hive|barrow|sprinkler|scarecrow|windmill|boat|sheep|flag|kite|lamp|blocks|horse|easel|ball|chest|anchor|coral|clam|turtle|tree|barrel|truck|pond|lantern|spire|crater|devil|globe|console|speaker|balloons|drum|cake|trophy)$/ });
checkMergeSafety(story);
checkColorMerge(story, 'home');
checkColorMerge(story, 'factory');
checkColorMerge(story, 'warehouse');
checkColorMerge(story, 'farm');
checkColorMerge(story, 'drone');
checkColorMerge(story, 'friend');
checkColorMerge(story, 'ocean');
checkColorMerge(story, 'rescue');
checkColorMerge(story, 'mars');
checkColorMerge(story, 'humanoid');
test('every scene has its own music for several instruments, with changing sections', () => checkBandMusic(story, MUSIC, { beatsPerBar: 4 }));
test('a learning story with AR in every scene', () => {
  assert.equal(storyMetadata.robots.category, 'learning');
  for (const { id } of story.scenes) assert.ok(story.arModels[id] && story.arText[id].place && story.translations.id.ar[id].place, id);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`home: the cameras stay inside the room (scale ${scale})`, () => {
  for (const plan of [...Object.values(PLAY_CINEMATICS)]) assertCameraClear(plan, homeGround, ROOM.front + 5, scale, HOME_POSE);
});

function open() {
  const { loader, scene } = buildScene(story.load().sceneFactories, 0), find = name => scene.scene.getObjectByName(name);
  const matrix = new THREE.Matrix4();
  const crumbs = () => CRUMBS.filter((_, i) => { find('Crumbs').getMatrixAt(i, matrix); return Math.abs(matrix.elements[0]) + Math.abs(matrix.elements[1]) + Math.abs(matrix.elements[2]) > .01; }).length;
  return { loader, scene, find, crumbs, target: id => scene.tapTargets.find(entry => entry.id === id), run(seconds) { for (let i = 0; i < Math.round(seconds * 60); i++) frame(scene); } };
}

test('home: Tobo wakes, the crumbs fly, the robot eats every one and docks; twice', () => {
  const b = open(), robot = b.find('Vacuum robot');
  for (let play = 0; play < 2; play++) {
    storyTo(b.scene, 1); assert.equal(b.crumbs(), 0);
    storyTo(b.scene, S.fly[1] + .1); assert.equal(b.crumbs(), CRUMBS.length, 'all over the floor');
    storyTo(b.scene, S.settle - .2); assert.equal(b.crumbs(), 0, 'all eaten');
    assert.ok(Math.hypot(robot.position.x - L.rest.x, robot.position.z - L.rest.z) < .05, 'home again');
    b.run(.5); b.scene.reset();
  }
  const { meshes, triangles } = measureScene(b.scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  b.loader.unload();
});

test('home: trail, chair and edge take turns; the robot never leaves the deck and nothing leaps', () => {
  const b = open(), hero = b.target('robot'), robot = b.find('Vacuum robot');
  b.scene.watch.start(); b.run(1);
  assert.equal(hero.cinematic(), null, 'not during the film');
  b.scene.reset(); b.run(1);
  for (const name of [...PLAYS.order, PLAYS.order[0]]) {
    assert.equal(hero.cinematic(), PLAY_CINEMATICS[name]); hero.onTap({});
    let high = 0, far = 0, last = robot.position.clone(), edge = false;
    for (let i = 0; i < (PLAY_CINEMATICS[name].duration + 1) * 60; i++) {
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
  b.run(1); b.target('cat').onTap({});
  let high = 0, carried = 0, last = robot.position.clone();
  for (let i = 0; i < 11 * 60; i++) { b.scene.update(1 / 60); assert.ok(robot.position.distanceTo(last) < .2); last = robot.position.clone(); high = Math.max(high, cat.position.y); if (cat.position.y > .5 && Math.hypot(cat.position.x - last.x, cat.position.z - last.z) < .05) carried++; }
  assert.ok(high > .6 && carried > 120);
  assert.ok(Math.hypot(cat.position.x - L.cat.x, cat.position.z - L.cat.z) < .01 && Math.abs(cat.position.y - L.cat.y) < .01);
  b.loader.unload();
});

// What stands on the floor, as [name, [x, z], radius]; the robot is 1.2 across the middle.
const BODY = 1.2;
const THINGS = [['Tobo', [L.tobo.x, L.tobo.z], .8], ['Raka', [L.raka.x, L.raka.z], .55], ['jar', SPOTS.jar, .75], ['lamp', SPOTS.lamp, .6],
  ['plant', SPOTS.plant, .65], ['blocks', SPOTS.blocks, .65], ['ball', SPOTS.ball, .5],
  ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([x, z]) => ['chair leg', [SPOTS.chair[0] + x * .65, SPOTS.chair[1] + z * .6], .08])];
function assertClear({ x, y, z }, when) {
  for (const [name, [px, pz], radius] of THINGS) assert.ok(Math.hypot(x - px, z - pz) > BODY + radius - .03, `${when}: through the ${name} at ${x.toFixed(2)}, ${z.toFixed(2)}`);
  assert.ok(z - BODY > ROOM.back - .05 && x - BODY > -ROOM.half, `${when}: through a wall at ${x.toFixed(2)}, ${z.toFixed(2)}`);
  assert.ok(!(x + BODY > 5.5 && z - BODY < .4 && z + BODY > -3.6), `${when}: through the sofa at ${x.toFixed(2)}, ${z.toFixed(2)}`);
  // Beside the deck, or wholly on it or its ramp.
  if (x - BODY < DECK.right - .05 && z - BODY < DECK.ramp && z + BODY > DECK.back) assert.ok(x > -6.1 && x < -5.4, `${when}: through the deck's side at ${x.toFixed(2)}, ${z.toFixed(2)}`);
}

test('home: the robot goes through nothing, in the film, its games and Miko\'s ride', () => {
  const b = open(), robot = b.find('Vacuum robot');
  const watch = (seconds, when) => { for (let i = 0; i < seconds * 60; i++) { frame(b.scene); assertClear(robot.position, `${when} ${(i / 60).toFixed(1)}`); } };
  wholeFilm(b.scene, seconds => watch(seconds, 'film'));
  for (const name of PLAYS.order) { b.target('robot').onTap({}); watch(PLAY_CINEMATICS[name].duration + 1, name); }
  b.target('cat').onTap({}); watch(13, 'ride');
  b.loader.unload();
});

test('home: the crumbs fall in front of Tobo, where his broom is', () => {
  const b = open();
  storyTo(b.scene, S.sweep[0] + .5); b.scene.scene.updateMatrixWorld(true);
  const tip = b.find('Tobo').getObjectByName('Tobo left arm').getObjectByName('Tobo hand').localToWorld(new THREE.Vector3(0, -.24, .14));
  assert.ok(Math.hypot(tip.x - HEAP[0], tip.z - HEAP[1]) < .7, `broom at ${tip.x.toFixed(2)}, ${tip.z.toFixed(2)}`);
  assert.ok(Math.hypot(L.tobo.x - L.raka.x, L.tobo.z - L.raka.z) < 1.8, 'Tobo beside Raka');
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

for (const scale of [1, PORTRAIT_SCALE]) test(`factory: the cameras stay in the hall, clear of the arm and the car (scale ${scale})`, () => {
  for (const plan of [...Object.values(ARM_CINEMATICS)]) assertCameraClear(plan, factoryGround, HALL.front + 6, scale, FACTORY_POSE);
});

/** Points along the arm's links, wrist and tool, and across the door, in the world. */
function armPoints(find) {
  const at = node => node.getWorldPosition(new THREE.Vector3()), [a, b, c] = ['shoulder', 'elbow', 'wrist'].map(n => at(find(`Robot arm ${n}`)));
  const links = []; for (let i = 0; i <= 10; i++) links.push(a.clone().lerp(b, i / 10), b.clone().lerp(c, i / 10));
  const door = []; for (const x of [-.55, 0, .55]) for (const y of [0, -.55, -1.13]) door.push(find('Car door').localToWorld(new THREE.Vector3(x, y, -.04)));
  return { links, door };
}

function openFactory() {
  const { loader, scene } = buildScene(story.load().sceneFactories, 1), find = name => scene.scene.getObjectByName(name);
  return { loader, scene, find, target: id => scene.tapTargets.find(entry => entry.id === id), run(seconds) { for (let i = 0; i < Math.round(seconds * 60); i++) frame(scene); } };
}

test('factory: nothing goes through the car, and visitors stay behind the fence', () => {
  const b = openFactory(), car = b.find('Car');
  const check = when => {
    b.scene.scene.updateMatrixWorld(true);
    const { links, door } = armPoints(b.find), inside = (p, grow) => Math.abs(p.x - car.position.x) < CAR.length / 2 + grow && Math.abs(p.z - car.position.z) < CAR.half + grow && p.y < BELT.top + CAR.top + grow && p.y > BELT.top;
    for (const p of links) assert.ok(!inside(p, .2), `${when}: the arm in the car at ${p.toArray().map(v => v.toFixed(2))}`);
    for (const p of door) assert.ok(!inside(p, -.02), `${when}: the door in the car at ${p.toArray().map(v => v.toFixed(2))}`);
    for (const name of ['Raka', 'Tobo']) assert.ok(b.find(name).position.z > FENCE + .8, name);
    assert.ok(new THREE.Box3().setFromObject(b.find('Tobo body'), true).min.y > -.03, `${when}: Tobo in the floor`);
  };
  const watch = (seconds, name) => { for (let i = 0; i < seconds * 30; i++) { b.run(1 / 30); check(`${name} ${(i / 30).toFixed(2)}`); } };
  wholeFilm(b.scene, seconds => watch(seconds, 'film'));
  for (const name of ARM_PLAYS.order) { assert.equal(b.target('robot').cinematic(), ARM_CINEMATICS[name]); b.target('robot').onTap({}); watch(ARM_CINEMATICS[name].duration + .5, name); }
  b.loader.unload();
});

test('factory: the car rolls in, Tobo tips over, the arm puts the door on; twice', () => {
  const b = openFactory(), car = b.find('Car'), door = b.find('Car door'), tobo = b.find('Tobo');
  const fitted = () => Math.hypot(door.position.x - F.car.x - .1, door.position.z - F.car.z - .94) < .02;
  for (let play = 0; play < 2; play++) {
    storyTo(b.scene, .2); assert.ok(car.position.x < -5 && !fitted());
    storyTo(b.scene, FS.tip[1] + .2); assert.ok(Math.abs(car.position.x) < .01 && tobo.rotation.x < -.7, 'over he goes');
    storyTo(b.scene, FS.settle); assert.ok(fitted() && Math.abs(tobo.rotation.x) < .01);
    b.scene.reset();
  }
  const { meshes, triangles } = measureScene(b.scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  b.loader.unload();
});

test('factory AR: the arm, about 60 cm tall, lifts its door and puts it back', () => {
  const { object, update } = createArmAR({ THREE }), door = object.getObjectByName('AR door');
  object.updateMatrixWorld(true);
  const height = new THREE.Box3().setFromObject(object.getObjectByName('Robot arm'), true).max.y;
  assert.ok(height > AR_ARM_HEIGHT * .7 && height < AR_ARM_HEIGHT * 1.3, `${height} m`);
  object.traverse(node => assert.ok(!/hit area/.test(node.name), node.name));
  const home = door.position.clone(); let last = home.clone(), high = 0;
  for (let i = 0; i < AR_ARM_CYCLE * 30 + 3; i++) { update(1 / 30); assert.ok(door.position.distanceTo(last) < .3); last = door.position.clone(); high = Math.max(high, last.y); }
  assert.ok(high > home.y + 1.5 && last.distanceTo(home) < .01);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`warehouse: the cameras stay in the hall, above the shelves (scale ${scale})`, () => {
  for (const plan of [...Object.values(STORE_CINEMATICS)]) assertCameraClear(plan, warehouseGround, STORE.front + 8, scale, WAREHOUSE_POSE);
});

function openStore() {
  const { loader, scene } = buildScene(story.load().sceneFactories, 2), find = name => scene.scene.getObjectByName(name);
  return { loader, scene, find, target: id => scene.tapTargets.find(entry => entry.id === id), run(seconds) { for (let i = 0; i < Math.round(seconds * 60); i++) frame(scene); } };
}
/** Nothing through anything: robots with robots, shelves' legs and visitors; shelves with shelves. */
function assertStoreClear(find, when) {
  const robots = ['Hero carrier', 'Robot 1', 'Robot 2', 'Robot 3', 'Robot 4'].map(name => find(name).position), half = CARRIER.size / 2;
  robots.forEach((a, i) => robots.slice(i + 1).forEach((b, j) => assert.ok(Math.max(Math.abs(a.x - b.x), Math.abs(a.z - b.z)) > CARRIER.size - .02, `${when}: robot ${i} in robot ${i + j + 1}`)));
  const moving = find('Gift pod').position, pods = [...STORED, [moving.x, moving.z]];
  for (const [px, pz] of STORED) assert.ok(Math.max(Math.abs(px - moving.x), Math.abs(pz - moving.z)) > POD.size + .05 || Math.hypot(px - moving.x, pz - moving.z) < .01, `${when}: the shelf in a shelf`);
  robots.forEach((r, i) => {
    for (const [px, pz] of pods) for (const lx of [-1, 1]) for (const lz of [-1, 1]) assert.ok(Math.max(Math.abs(r.x - px - lx * POD.leg), Math.abs(r.z - pz - lz * POD.leg)) > half + .02, `${when}: robot ${i} at ${r.x.toFixed(2)}, ${r.z.toFixed(2)} through a shelf leg`);
    assert.ok(r.z + half < LINE + .5, `${when}: robot ${i} at the visitors`);
    for (const p of [W.raka, W.tobo]) assert.ok(Math.hypot(r.x - p.x, r.z - p.z) > half + .65, `${when}: robot ${i} at a visitor`);
  });
}

test('warehouse: no robot or shelf goes through anything, in the film and the games', () => {
  const b = openStore();
  const watch = (seconds, name) => { for (let i = 0; i < seconds * 60; i++) { frame(b.scene); assertStoreClear(b.find, `${name} ${(i / 60).toFixed(2)}`); } };
  wholeFilm(b.scene, seconds => watch(seconds, 'film'));
  for (const name of STORE_PLAYS.order) { assert.equal(b.target('robot').cinematic(), STORE_CINEMATICS[name]); b.target('robot').onTap({}); watch(STORE_CINEMATICS[name].duration + .5, name); }
  b.loader.unload();
});

test('warehouse: the robot fetches the shelf and the present comes to Raka; twice', () => {
  const b = openStore(), pod = b.find('Gift pod'), gift = b.find('Gift');
  for (let play = 0; play < 2; play++) {
    storyTo(b.scene, 1); assert.ok(Math.hypot(pod.position.x - W.shelf[0], pod.position.z - W.shelf[1]) < .01);
    storyTo(b.scene, WS.settle); assert.ok(Math.hypot(pod.position.x - W.stage[0], pod.position.z - W.stage[1]) < .01 && pod.position.y < .01);
    assert.ok(Math.hypot(gift.position.x - W.gift[0], gift.position.z - W.gift[1]) < .01 && gift.position.y < .01);
    b.scene.reset();
  }
  const { meshes, triangles } = measureScene(b.scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  b.loader.unload();
});

test('warehouse AR: a 40 cm shelf is carried round and set down again', () => {
  const { object, update } = createCarrierAR({ THREE }), pod = object.getObjectByName('AR pod'), robot = object.getObjectByName('AR carrier');
  object.traverse(node => assert.ok(!/hit area/.test(node.name), node.name));
  const home = pod.position.clone(); let far = 0, high = 0, last = robot.position.clone();
  for (let i = 0; i < AR_CARRIER_CYCLE * 30 - 1; i++) {
    update(1 / 30); assert.ok(robot.position.distanceTo(last) < .3); last = robot.position.clone();
    far = Math.max(far, pod.position.distanceTo(home)); high = Math.max(high, pod.position.y);
    for (const lx of [-1, 1]) for (const lz of [-1, 1]) if (pod.position.y < .001) assert.ok(Math.max(Math.abs(robot.position.x - pod.position.x - lx * POD.leg), Math.abs(robot.position.z - pod.position.z - lz * POD.leg)) > CARRIER.size / 2, 'through a leg');
  }
  assert.ok(far > 2 && high > .1 && pod.position.distanceTo(home) < .01);
});

test('a tap on Raka brings the camera to him, but not during the film', () => {
  for (const [index, view, ground, pose, far] of [[0, HOME_RAKA, homeGround, HOME_POSE, ROOM.front + 8], [1, FACTORY_RAKA, factoryGround, FACTORY_POSE, HALL.front + 8], [2, STORE_RAKA, warehouseGround, WAREHOUSE_POSE, STORE.front + 8], [3, FARM_RAKA, farmGround, FARM_POSE, GLASSHOUSE.front + 8], [4, DRONE_RAKA, droneGround, DRONE_POSE, VALLEY.front + 14], [5, CARE_RAKA, careGround, CARE_POSE, STOP.front + 8], [6, SEA_RAKA, oceanGround, OCEAN_POSE, SEA.front + 20], [7, YARD_RAKA, rescueGround, RESCUE_POSE, YARD.front + 13], [8, RED_RAKA, marsGround, MARS_POSE, MARS.front + 12], [9, FUN_RAKA, festivalGround, FESTIVAL_POSE, STAGE.front + 16]]) {
    for (const scale of [1, PORTRAIT_SCALE]) assertCameraClear(view, ground, far, scale, pose);
    const { loader, scene } = buildScene(story.load().sceneFactories, index), raka = scene.tapTargets.find(entry => entry.id === 'raka'), at = scene.scene.getObjectByName('Raka').position;
    scene.watch.start(); frame(scene); assert.equal(raka.cinematic(), null);
    scene.reset(); for (let i = 0; i < 60; i++) frame(scene);
    assert.equal(raka.cinematic(), view);
    assert.ok(Math.hypot(view.keys[0].look[0] - at.x, view.keys[0].look[2] - at.z) < .01);
    loader.unload();
  }
});

for (const scale of [1, PORTRAIT_SCALE]) test(`farm: the cameras stay in the greenhouse (scale ${scale})`, () => {
  for (const plan of [...Object.values(FARM_CINEMATICS)]) assertCameraClear(plan, farmGround, GLASSHOUSE.front + 8, scale, FARM_POSE);
});

test('farm: only ripe berries are picked, the robot goes through nothing, and Raka gets one', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 3), find = name => scene.scene.getObjectByName(name);
  const robot = find('Farm robot'), target = id => scene.tapTargets.find(entry => entry.id === id), back = G.bed[1] - .15, end = 4.7;
  for (const i of [...PICKS, GIFT]) assert.equal(BERRIES[i][1], 1, `berry ${i} is ripe`);
  const watch = (seconds, when) => { for (let i = 0; i < seconds * 60; i++) {
    frame(scene);
    const { x, z } = robot.position, yaw = robot.rotation.y;
    for (const [lx, lz] of [[-PICKER.half, -PICKER.back], [PICKER.half, -PICKER.back], [-PICKER.half, PICKER.front], [PICKER.half, PICKER.front]]) {
      const px = x + lx * Math.cos(yaw) + lz * Math.sin(yaw), pz = z - lx * Math.sin(yaw) + lz * Math.cos(yaw);
      assert.ok(pz < back || Math.abs(px) > end || pz > G.bed[1] + BED.depth / 2, `${when} ${(i / 60).toFixed(2)}: into the rack or the fruit at ${px.toFixed(2)}, ${pz.toFixed(2)}`);
      for (const p of [G.raka, G.tobo]) assert.ok(Math.hypot(px - p.x, pz - p.z) > .5, `${when} ${(i / 60).toFixed(2)}: into a visitor`);
    }
  } };
  const inBasket = () => PICKS.forEach((i, slot) => { const [bx, , bz] = basketSpot(slot, robot.position.x, robot.position.z, robot.rotation.y), at = find(`Berry ${i + 1}`).position; assert.ok(Math.hypot(at.x - bx, at.z - bz) < .01, `berry ${i + 1} in the basket`); });
  wholeFilm(scene, seconds => watch(seconds, 'film')); inBasket();
  for (let round = 0; round < 2; round++) for (const name of FARM_PLAYS.order) {
    assert.equal(target('robot').cinematic(), FARM_CINEMATICS[name]); target('robot').onTap({}); watch(FARM_CINEMATICS[name].duration + .5, name); inBasket();
    BERRIES.forEach(([x], i) => { const at = find(`Berry ${i + 1}`).position; if (!PICKS.includes(i)) assert.ok(Math.hypot(at.x - x, at.z - BERRY_Z) < .01, `${name}: berry ${i + 1} on its plant`); });
  }
  loader.unload();
});

test('farm AR: the robot picks three berries and they grow again', () => {
  const { object, update } = createFarmAR({ THREE }), berry = object.getObjectByName('AR berry 2'), robot = object.getObjectByName('AR picker');
  object.traverse(node => assert.ok(!/hit area/.test(node.name), node.name));
  const home = berry.position.clone(); let far = 0, last = robot.position.clone();
  for (let i = 0; i < AR_FARM_CYCLE * 30 - 1; i++) { update(1 / 30); assert.ok(robot.position.distanceTo(last) < .2); last = robot.position.clone(); far = Math.max(far, berry.position.distanceTo(home)); }
  assert.ok(far > .5 && berry.position.distanceTo(home) < .01);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`drone: the cameras stay above the valley (scale ${scale})`, () => {
  for (const plan of [...Object.values(DRONE_CINEMATICS)]) assertCameraClear(plan, droneGround, VALLEY.front + 14, scale, DRONE_POSE);
});

test('friend: the camera stays near the fox and turns all the way round under the roof', () => {
  assert.equal(CARE_POSE.turnLimit, undefined);
  for (const scale of [1, 1.25]) {
    const orbit = createSceneOrbit({ ...CARE_POSE, orbitGround: careGround });
    orbit.setDistanceScale(scale);
    for (const tilt of [-1, 0, 1]) {
      orbit.reset(); orbit.drag(0, 1000, tilt * 500, 800); orbit.release();
      for (let i = 0; i < 72; i++) {
        orbit.nudge(Math.PI / 36);
        const [x, y, z] = orbit.pose().position;
        // Where the line of sight comes through the roof's height, it must be outside the roof.
        const [tx, ty, tz] = CARE_POSE.target, k = y > 3.8 ? (3.8 - ty) / (y - ty) : null, px = tx + (x - tx) * k, pz = tz + (z - tz) * k;
        assert.ok(y > 1.5 && (k === null || Math.abs(px) > 4.85 || pz > 1.9 || pz < -2.35) && Math.hypot(x - tx, z - tz) < 6.5, `turn ${i * 5}, tilt ${tilt}, scale ${scale}: ${x.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)}`);
      }
    }
  }
});

test('warehouse: the idle robots carry parcels without bumping, and the logo box sparkles', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 2), find = name => scene.scene.getObjectByName(name);
  const robots = ['Hero carrier', 'Robot 1', 'Robot 2', 'Robot 3', 'Robot 4'].map(find), parcels = [1, 2, 3].map(i => find(`Errand parcel ${i}`));
  const pallets = ERRANDS.flatMap(errand => errand.pallets), moved = new Set();
  const logo = scene.tapTargets.find(entry => entry.id === 'logo-box'), first = parcels.map(box => box.position.clone());
  for (let i = 0; i < 60 * 45; i++) {
    scene.update(1 / 30);
    if (i === 60 * 20) { scene.tapTargets.find(entry => entry.id === 'robot').onTap({}); logo.onTap({}); }
    robots.forEach((a, j) => {
      for (const b of robots.slice(j + 1)) if (a.position.y < .3 && b.position.y < .3) assert.ok(Math.max(Math.abs(a.position.x - b.position.x), Math.abs(a.position.z - b.position.z)) > 1.5, `${a.name} and ${b.name} at ${i}`);
      if (j) for (const [x, z] of pallets) assert.ok(Math.max(Math.abs(a.position.x - x), Math.abs(a.position.z - z)) > .9, `${a.name} on a pallet at ${i}`);
    });
    parcels.forEach((box, j) => { if (box.position.distanceTo(first[j]) > 1) moved.add(j); });
  }
  assert.equal(moved.size, 3);
  loader.unload();
});

test('ocean: the camera stays under the water near the robot and turns all the way round', () => {
  assert.equal(OCEAN_POSE.turnLimit, undefined);
  for (const scale of [1, 1.25]) {
    const orbit = createSceneOrbit({ ...OCEAN_POSE, orbitGround: oceanGround });
    orbit.setDistanceScale(scale);
    for (let i = 0; i < 72; i++) {
      orbit.nudge(Math.PI / 36);
      const [x, y, z] = orbit.pose().position;
      assert.ok(y > 1.5 && y < SEA.surface - .1 && Math.hypot(x, z) < 9, `turn ${i * 5}, scale ${scale}: ${x.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)}`);
    }
  }
});

test('rescue: a person stands at the picked point, turns in place, and everybody faces them', () => {
  assert.deepEqual([...RESCUE_POSE.position], [-.19, 1.84, 5.46]);
  assert.equal(RESCUE_POSE.rotateInPlace, true);
  const orbit = createSceneOrbit(RESCUE_POSE);
  for (let i = 0; i < 12; i++) { orbit.nudge(Math.PI / 6); orbit.pose().position.forEach((value, k) => assert.ok(Math.abs(value - RESCUE_POSE.position[k]) < 1e-9)); }
  for (const who of [R.raka, R.tobo, R.rescuer]) assert.ok(Math.abs(who.yaw - Math.atan2(-.19 - who.x, 5.46 - who.z)) < 1e-9);
});

test('mars: the camera turns all the way round, Raka and Tobo are holograms, and the great crater is hollow', () => {
  assert.equal(MARS_POSE.turnLimit, undefined);
  for (const scale of [1, 1.25]) {
    const orbit = createSceneOrbit({ ...MARS_POSE, orbitGround: marsGround });
    orbit.setDistanceScale(scale);
    for (let i = 0; i < 72; i++) {
      orbit.nudge(Math.PI / 36);
      const [x, y, z] = orbit.pose().position;
      assert.ok(y > 2.4 && Math.hypot(x - MARS_POSE.target[0], z - MARS_POSE.target[2]) < 8, `turn ${i * 5}, scale ${scale}: ${x.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)}`);
    }
  }
  assert.ok(marsHeight(PIT.x, PIT.z) < -2.5 && marsHeight(PIT.x + PIT.radius * 1.05, PIT.z) > .3 && marsHeight(0, 0) === 0 && marsHeight(PIT.x, MARS.back) === 0);
  const { loader, scene } = buildScene(story.load().sceneFactories, 8);
  for (const name of ['Raka', 'Tobo']) scene.scene.getObjectByName(name).traverse(node => { if (node.isMesh && !/hit area/.test(node.name) && node.material.visible !== false) assert.ok(node.material.transparent && node.material.opacity < .8, `${name}: ${node.name}`); });
  loader.unload();
});

test('humanoid: the camera stays near the walking robot and turns all the way round; no curtain, many neon tubes', () => {
  assert.equal(FESTIVAL_POSE.turnLimit, undefined);
  for (const scale of [1, 1.25]) {
    const orbit = createSceneOrbit({ ...FESTIVAL_POSE, orbitGround: festivalGround });
    orbit.setDistanceScale(scale);
    for (let i = 0; i < 72; i++) {
      orbit.nudge(Math.PI / 36);
      const [x, y, z] = orbit.pose().position;
      assert.ok(y > 2.5 && Math.abs(x) < STAGE.half && Math.hypot(x - FESTIVAL_POSE.target[0], z - FESTIVAL_POSE.target[2]) < 8.5, `turn ${i * 5}, scale ${scale}: ${x.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)}`);
    }
  }
  const { loader, scene } = buildScene(story.load().sceneFactories, 9);
  let tubes = 0; scene.scene.getObjectByName('Neon').traverse(node => { if (node.isMesh) tubes += 1; });
  assert.ok(tubes > 20);
  loader.unload();
});

test('humanoid: visitors stand in front of the stage, off it, and wave', () => {
  assert.ok(VISITORS.filter(one => one.z > STAGE.front + .6 && Math.abs(one.x) < STAGE.half + 1).length > 30);
  assert.ok(VISITORS.every(one => one.z > STAGE.front + .6 || Math.abs(one.x) > STAGE.half + .6));
  const { loader, scene } = buildScene(story.load().sceneFactories, 9), hands = scene.scene.getObjectByName('Crowd hands');
  const before = [...hands.instanceMatrix.array];
  for (let i = 0; i < 30; i++) scene.update(1 / 60);
  assert.ok(hands.instanceMatrix.array.some((value, i) => Math.abs(value - before[i]) > .05));
  loader.unload();
});

test('drone: the camera stays near the drone and turns all the way round above the meadow', () => {
  assert.equal(DRONE_POSE.turnLimit, undefined);
  for (const scale of [1, PORTRAIT_SCALE]) {
    const orbit = createSceneOrbit({ ...DRONE_POSE, orbitGround: droneGround });
    orbit.setDistanceScale(scale);
    for (const tilt of [-1, 0, 1]) {
      orbit.reset(); orbit.drag(0, 1000, tilt * 500, 800); orbit.release();
      for (let i = 0; i < 72; i++) {
        orbit.nudge(Math.PI / 36);
        const [x, y, z] = orbit.pose().position;
        assert.ok(y > 1.8 && Math.hypot(x - PAD[0], z - PAD[1]) < 9, `turn ${i * 5}, tilt ${tilt}, scale ${scale}: ${x.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)}`);
      }
    }
  }
});

test('drone: it flies over the hills without touching anything and the box reaches the doctor', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 4), find = name => scene.scene.getObjectByName(name);
  const drone = find('Drone'), box = find('Parcel'), target = id => scene.tapTargets.find(entry => entry.id === id);
  const watch = (seconds, when) => { let last = null; for (let i = 0; i < seconds * 60; i++) {
    frame(scene);
    const p = drone.position, label = `${when} ${(i / 60).toFixed(2)}: ${p.x.toFixed(2)}, ${p.y.toFixed(2)}, ${p.z.toFixed(2)}`;
    if (last) assert.ok(p.distanceTo(last) < .25, `${label} jumps`); last = p.clone();
    assert.ok(p.y >= 0 && p.y >= valleyHeight(p.x, p.z), `${label} in a hill`);
    CLOUDS.forEach((_, c) => { const cloud = find(`Cloud ${c + 1}`).position; assert.ok(Math.hypot(cloud.x - p.x, cloud.y - p.y - .4, cloud.z - p.z) > 1.5, `${label} in cloud ${c + 1}`); });
  } };
  const atClinic = () => assert.ok(Math.hypot(box.position.x - D.drop[0], box.position.z - D.drop[1]) < .01 && box.position.y < .1 && box.visible);
  const atHome = () => assert.ok(Math.hypot(drone.position.x - PAD[0], drone.position.z - PAD[1]) < .01 && drone.position.y < .1);
  wholeFilm(scene, seconds => watch(seconds, 'film')); atClinic(); atHome();
  for (const name of DRONE_PLAYS.order) { assert.equal(target('robot').cinematic(), DRONE_CINEMATICS[name]); target('robot').onTap({}); watch(DRONE_CINEMATICS[name].duration + .5, name); atClinic(); atHome(); }
  loader.unload();
});

test('drone AR: the drone alone takes off and lands', () => {
  const { object, update } = createDroneAR({ THREE }), drone = object.getObjectByName('AR flyer');
  object.traverse(node => assert.ok(!/hit area|parcel|parachute/.test(node.name), node.name));
  let high = 0, last = drone.position.clone();
  for (let i = 0; i < AR_DRONE_CYCLE * 30 - 1; i++) { update(1 / 30); assert.ok(drone.position.distanceTo(last) < .2); last = drone.position.clone(); high = Math.max(high, drone.position.y); }
  assert.ok(high > 2 && drone.position.y < .1);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`friend: the cameras stay at the bus stop (scale ${scale})`, () => {
  for (const plan of [CHILD_VIEW, ...Object.values(CARE_CINEMATICS)]) assertCameraClear(plan, careGround, STOP.front + 9, scale, CARE_POSE);
});

test('friend: Tobo goes through nothing, the fox hops into the lap and back, and a tap on the child comes close', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 5), find = name => scene.scene.getObjectByName(name);
  const tobo = find('Tobo'), fox = find('Fox'), target = id => scene.tapTargets.find(entry => entry.id === id);
  const watch = (seconds, when) => { let lap = false; for (let i = 0; i < seconds * 60; i++) {
    frame(scene);
    const { x, z } = tobo.position, label = `${when} ${(i / 60).toFixed(2)}: Tobo at ${x.toFixed(2)}, ${z.toFixed(2)}`;
    assert.ok(Math.hypot(x - C.child.x, z - C.child.z) > 1.05, `${label} in the child`);
    assert.ok(Math.hypot(x - C.cushion[0], z - C.cushion[1]) > 1.1, `${label} in the cushion`);
    assert.ok(Math.hypot(x - C.raka.x, z - C.raka.z) > 1, `${label} in Raka`);
    lap ||= Math.hypot(fox.position.x - C.lap[0], fox.position.z - C.lap[2]) < .01;
  } return lap; };
  scene.watch.start(); frame(scene); assert.equal(target('child').cinematic(), null);
  wholeFilm(scene, seconds => watch(seconds, 'film'));
  assert.equal(target('child').cinematic(), CHILD_VIEW);
  for (const name of CARE_PLAYS.order) { assert.equal(target('robot').cinematic(), CARE_CINEMATICS[name]); target('robot').onTap({}); assert.equal(watch(CARE_CINEMATICS[name].duration + .5, name), name === 'sleep'); assert.ok(Math.hypot(fox.position.x - C.cushion[0], fox.position.z - C.cushion[1]) < .01); }
  loader.unload();
});

test('friend AR: the fox wakes and dozes again', () => {
  const { object, update } = createFoxAR({ THREE }), head = object.getObjectByName('AR cuddle head');
  object.traverse(node => assert.ok(!/hit area/.test(node.name), node.name));
  const low = head.position.y; let high = low;
  for (let i = 0; i < AR_FOX_CYCLE * 30 - 1; i++) { update(1 / 30); high = Math.max(high, head.position.y); }
  assert.ok(high - low > .1 && Math.abs(head.position.y - low) < .01);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`ocean: the cameras stay clear of the boat and the seabed (scale ${scale})`, () => {
  for (const plan of [...Object.values(SEA_CINEMATICS)]) assertCameraClear(plan, oceanGround, SEA.front + 18, scale, OCEAN_POSE);
});

test('ocean: only the robot dives, it touches nothing, and the shell goes back to its place', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 6), find = name => scene.scene.getObjectByName(name);
  const rov = find('Diver'), shell = find('Shell'), target = id => scene.tapTargets.find(entry => entry.id === id);
  const creatures = [...JELLIES.map((_, i) => `Jellyfish ${i + 1}`), ...FISH.map((_, i) => `Fish ${i + 1}`)];
  const watch = (seconds, when) => { let last = null, lifted = 0; for (let i = 0; i < seconds * 60; i++) {
    frame(scene);
    const p = rov.position, label = `${when} ${(i / 60).toFixed(2)}`;
    if (last) assert.ok(p.distanceTo(last) < .12, `${label} jumps`); last = p.clone();
    assert.ok(p.y - ROV.under > .3 && p.y + ROV.top < SEA.surface, `${label}: robot at ${p.y.toFixed(2)}`);
    assert.ok(Math.hypot(p.x - O.octopus[0], p.z - O.octopus[1]) > 1.9, `${label}: into the octopus at ${p.x.toFixed(2)}, ${p.z.toFixed(2)}`);
    for (const name of creatures) assert.ok(find(name).position.distanceTo(p) > 1.3, `${label}: into ${name}`);
    for (const who of ['Raka', 'Tobo', 'Captain']) assert.ok(Math.abs(find(who).position.y - SEA.deck) < .01, `${who} stays on the boat`);
    lifted = Math.max(lifted, shell.position.y);
  } return lifted; };
  const home = () => { assert.ok(Math.hypot(rov.position.x - O.home[0], rov.position.y - O.home[1], rov.position.z - O.home[2]) < .01); assert.ok(Math.hypot(shell.position.x - O.shell[0], shell.position.z - O.shell[1]) < .01 && shell.position.y < .2); };
  wholeFilm(scene, seconds => watch(seconds, 'film')); home();
  for (const name of SEA_PLAYS.order) { assert.equal(target('robot').cinematic(), SEA_CINEMATICS[name]); target('robot').onTap({}); const lifted = watch(SEA_CINEMATICS[name].duration + .5, name); if (name === 'shell') assert.ok(lifted > .5, 'the shell is lifted'); home(); }
  loader.unload();
});

test('ocean AR: the robot picks the shell up and puts it back', () => {
  const { object, update } = createRovAR({ THREE }), shell = object.getObjectByName('AR shell');
  object.traverse(node => assert.ok(!/hit area/.test(node.name), node.name));
  let high = 0, last = shell.position.y;
  for (let i = 0; i < AR_ROV_CYCLE * 30 - 1; i++) { update(1 / 30); assert.ok(Math.abs(shell.position.y - last) < .2, `jump at ${i / 30}`); last = shell.position.y; high = Math.max(high, last); }
  assert.ok(high > .5 && last < .2);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`rescue: the cameras stay above the yard (scale ${scale})`, () => {
  for (const plan of [...Object.values(YARD_CINEMATICS)]) assertCameraClear(plan, rescueGround, YARD.front + 12, scale, RESCUE_POSE);
});

test('rescue: the snake and the others go through nothing, and the kitten comes out', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 7), find = name => scene.scene.getObjectByName(name);
  const parts = Array.from({ length: SNAKE.parts }, (_, i) => find(`Snake part ${i + 1}`)), kitten = find('Kitten'), tobo = find('Tobo'), beam = find('Gap beam');
  const target = id => scene.tapTargets.find(entry => entry.id === id), side = SNAKE.radius;
  const watch = (seconds, when) => { for (let i = 0; i < seconds * 60; i++) {
    frame(scene);
    const label = `${when} ${(i / 60).toFixed(2)}`;
    parts.forEach((part, k) => {
      const { x, y, z } = part.position, here = `${label}: ring ${k + 1} at ${x.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)}`;
      assert.ok(y > side * .7, `${here} in the ground`);
      if (y < 2.8) assert.ok(Math.hypot(x - POLE[0], z - POLE[1]) > .1 + side * .8, `${here} in the pole`);
      for (const [px, pz] of PIPES) assert.ok(y > .7 || Math.hypot(x - px, z - pz) > .1 + side * .8, `${here} in a pipe`);
      if (Math.abs(z - GAP.z) < .2) assert.ok(Math.abs(x) < GAP.half - side * .8 && y + side < beam.position.y, `${here} in the shed wall`);
      for (const p of [R.raka, R.tobo, R.rescuer]) assert.ok(Math.hypot(x - p.x, z - p.z) > .6, `${here} in a visitor`);
    });
    const k = kitten.position;
    if (Math.abs(k.z - GAP.z) < .25) assert.ok(Math.abs(k.x) < .35 && beam.position.y > .8, `${label}: the kitten in the wall`);
    if (when === 'film' && Math.abs(tobo.position.x) < 1.4) assert.ok(tobo.position.z > GAP.z + .5, `${label}: Tobo in the shed`);
  } };
  wholeFilm(scene, seconds => watch(seconds, 'film'));
  assert.ok(Math.hypot(kitten.position.x - R.safe[0], kitten.position.z - R.safe[1]) < .01);
  for (const name of YARD_PLAYS.order) { assert.equal(target('robot').cinematic(), YARD_CINEMATICS[name]); target('robot').onTap({}); watch(YARD_CINEMATICS[name].duration + .5, name); }
  loader.unload();
});

test('rescue AR: the snake slithers round its post', () => {
  const { object, update } = createSnakeAR({ THREE }), head = object.getObjectByName('AR slider part 1');
  object.traverse(node => assert.ok(!/hit area/.test(node.name), node.name));
  let last = head.position.clone();
  for (let i = 0; i < AR_SNAKE_CYCLE * 30 * 2; i++) { update(1 / 30); assert.ok(head.position.distanceTo(last) < .2, `jump at ${i / 30}`); last = head.position.clone(); }
});

for (const scale of [1, PORTRAIT_SCALE]) test(`mars: the cameras stay above the sand and the control room (scale ${scale})`, () => {
  for (const plan of [...Object.values(RED_CINEMATICS)]) assertCameraClear(plan, marsGround, MARS.front + 16, scale, MARS_POSE);
});

test('mars: Raka and Tobo face the working robot, with their screen behind them', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 8), find = name => scene.scene.getObjectByName(name);
  scene.scene.updateMatrixWorld(true);
  const room = find('Hologram room parts'), screen = new THREE.Box3().setFromObject(room).getCenter(new THREE.Vector3()).setY(0), robot = new THREE.Vector3(M.home[0], 0, M.home[1]);
  for (const name of ['Raka', 'Tobo']) {
    const who = find(name), yaw = Math.atan2(robot.x - who.position.x, robot.z - who.position.z);
    assert.ok(Math.abs(who.rotation.y - yaw) < .15, `${name} turned ${who.rotation.y} of ${yaw}`);
    assert.ok(screen.distanceTo(robot) > who.position.distanceTo(robot) + .8, `${name}: the screen is in front`);
  }
  loader.unload();
});

test('mars: only the robot is on Mars; Raka and Tobo stay on Earth', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 8), find = name => scene.scene.getObjectByName(name);
  const rover = find('Rover'), drill = find('Rover drill'), target = id => scene.tapTargets.find(entry => entry.id === id);
  const watch = (seconds, when) => { let far = 0; for (let i = 0; i < seconds * 60; i++) {
    frame(scene);
    const label = `${when} ${(i / 60).toFixed(2)}`;
    assert.ok(rover.position.x >= M.home[0] - .01 && rover.position.x < MARS.half - ROVER.back, `${label}: the robot at ${rover.position.x}`);
    assert.ok(drill.position.y >= ROVER.down - .001, `${label}: the drill through the rock`);
    for (const who of ['Raka', 'Tobo']) { const p = find(who).position; assert.ok(Math.abs(p.x - EARTH.x) < EARTH.halfX && Math.abs(p.z - EARTH.z) < EARTH.halfZ, `${who} stays on Earth`); }
    far = Math.max(far, rover.position.x);
  } return far; };
  wholeFilm(scene, seconds => watch(seconds, 'film'));
  assert.ok(Math.abs(rover.position.x - M.home[0]) < .01 && find('Screen photo').visible && !find('Dream Tobo').visible);
  for (const name of RED_PLAYS.order) { assert.equal(target('robot').cinematic(), RED_CINEMATICS[name]); target('robot').onTap({}); const far = watch(RED_CINEMATICS[name].duration + .5, name); if (name === 'tracks') assert.ok(far > 6); }
  loader.unload();
});

test('mars AR: the robot drills, stows a tube and rolls back', () => {
  const { object, update } = createRoverAR({ THREE }), rover = object.getObjectByName('AR roller'), drill = object.getObjectByName('AR roller drill');
  object.traverse(node => assert.ok(!/hit area/.test(node.name), node.name));
  let low = drill.position.y, far = 0, last = rover.position.z;
  for (let i = 0; i < AR_ROVER_CYCLE * 30 - 1; i++) { update(1 / 30); assert.ok(Math.abs(rover.position.z - last) < .1); last = rover.position.z; low = Math.min(low, drill.position.y); far = Math.min(far, last); }
  assert.ok(low < .4 && far < -1 && Math.abs(last) < .01);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`humanoid: the cameras stay above the stage (scale ${scale})`, () => {
  for (const plan of [...Object.values(FUN_CINEMATICS)]) assertCameraClear(plan, festivalGround, STAGE.front + 16, scale, FESTIVAL_POSE);
});

test('humanoid: nine friends arrive, feet stay on the floor, and Raka hugs Tobo', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 9), find = name => scene.scene.getObjectByName(name);
  const raka = find('Raka'), tobo = find('Tobo'), walker = find('Walker'), target = id => scene.tapTargets.find(entry => entry.id === id);
  const feet = ['Walker left hip', 'Walker right hip'].map(name => find(name).getObjectByName('Walker ankle')), at = new THREE.Vector3();
  assert.equal(GUESTS.length, 9);
  let near = 99;
  const watch = (seconds, when) => { for (let i = 0; i < seconds * 60; i++) {
    frame(scene);
    scene.scene.updateMatrixWorld(true);
    const low = Math.min(...feet.map(foot => foot.getWorldPosition(at).y));
    assert.ok(low > .08 && low < .2, `${when} ${(i / 60).toFixed(2)}: lowest ankle at ${low.toFixed(2)}`);
    const gap = raka.position.distanceTo(tobo.position); near = Math.min(near, gap);
    assert.ok(gap > .8 && Math.hypot(raka.position.x - walker.position.x, raka.position.z - walker.position.z) > 1.1, `${when}: Raka too close`);
  } };
  wholeFilm(scene, seconds => watch(seconds, 'film'));
  assert.ok(near < 1.5, 'a hug');
  for (const { id } of GUESTS) assert.ok(find(`Guest ${id}`).visible, id);
  for (const name of FUN_PLAYS.order) { assert.equal(target('robot').cinematic(), FUN_CINEMATICS[name]); target('robot').onTap({}); watch(FUN_CINEMATICS[name].duration + .5, name); }
  loader.unload();
});

test('humanoid AR: the walking robot dances and stands on one leg', () => {
  const { object, update } = createWalkerAR({ THREE }), knee = object.getObjectByName('AR walker right hip');
  object.traverse(node => assert.ok(!/hit area/.test(node.name), node.name));
  let bent = 0;
  for (let i = 0; i < AR_WALKER_CYCLE * 30 - 1; i++) { update(1 / 30); bent = Math.min(bent, knee.rotation.x); }
  assert.ok(bent < -.9);
});

test('humanoid: nothing goes through anything else on the stage', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 9), find = name => scene.scene.getObjectByName(name);
  const names = [...GUESTS.map(({ id }) => `Guest ${id}`), 'Walker', 'Tobo', 'Raka', 'Big speaker', 'Balloons', 'Festival drum', 'Festival cake', 'Golden cup'];
  const things = names.map(name => { const thing = find(name); assert.ok(thing, name); return thing; });
  const box = object => { const out = new THREE.Box3(), part = new THREE.Box3(); object.traverseVisible(node => { if (node.isMesh && !/hit area|shadow/i.test(node.name)) { node.geometry.computeBoundingBox(); out.union(part.copy(node.geometry.boundingBox).applyMatrix4(node.matrixWorld)); } }); return out; };
  const seen = new Set(), watch = (seconds, when) => { for (let i = 0; i < seconds * 60; i++) {
    frame(scene);
    if (i % 6) continue;
    scene.scene.updateMatrixWorld(true);
    const boxes = things.map(thing => (thing.visible ? box(thing) : null));
    for (let a = 0; a < boxes.length; a++) for (let b = a + 1; b < boxes.length; b++) {
      if (!boxes[a] || !boxes[b]) continue;
      const cut = boxes[a].clone().intersect(boxes[b]);
      if (cut.isEmpty()) continue;
      const size = cut.getSize(new THREE.Vector3());
      if (Math.min(size.x, size.y, size.z) > .06) seen.add(`${names[a]} / ${names[b]} (${when} ${(i / 60).toFixed(1)}: ${size.toArray().map(v => v.toFixed(2))} ${boxes[a].min.toArray().map(v => v.toFixed(2))} ${boxes[a].max.toArray().map(v => v.toFixed(2))} ${boxes[b].min.toArray().map(v => v.toFixed(2))} ${boxes[b].max.toArray().map(v => v.toFixed(2))})`);
    }
  } };
  wholeFilm(scene, seconds => watch(seconds, 'film'));
  const robot = scene.tapTargets.find(entry => entry.id === 'robot');
  for (const name of FUN_PLAYS.order) { robot.onTap({}); watch(FUN_CINEMATICS[name].duration + .5, name); }
  const first = new Map(); for (const line of seen) { const key = line.split(' (')[0]; if (!first.has(key)) first.set(key, line); }
  assert.deepEqual([...first.values()], []);
  loader.unload();
});

test('arm AR: the hand and the car door turn the same way', () => {
  const { object, update } = createArmAR({ THREE }), gripper = object.getObjectByName('Robot arm gripper'), door = object.getObjectByName('AR door');
  const q = new THREE.Quaternion(), across = node => { node.getWorldQuaternion(q); const v = new THREE.Vector3(1, 0, 0).applyQuaternion(q); return Math.atan2(v.z, v.x); };
  let held = 0;
  for (let i = 0; i < AR_ARM_CYCLE * 30; i++) {
    update(1 / 30);
    const t = ((i + 1) / 30) % AR_ARM_CYCLE;
    if (t < AR_ARM_STEPS.fetch[1] + .02 || t > AR_ARM_STEPS.back[1] - .05) continue;
    object.updateMatrixWorld(true);
    const d = across(gripper) - across(door);
    assert.ok(Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) < .02, `at ${t.toFixed(2)} s the hand and the door are ${d.toFixed(2)} apart`);
    held++;
  }
  assert.ok(held > 200);
});

test('farm: the strawberries hang under a high rack, and the robot stands behind it facing the camera', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 3), find = name => scene.scene.getObjectByName(name);
  const robot = find('Farm robot'), berry = find('Berry 1'), eye = new THREE.Vector3();
  scene.scene.updateMatrixWorld(true);
  find('Farm robot eye').getWorldPosition(eye);
  assert.ok(berry.position.y > 1.3 && berry.position.y < RACK.top - .8, 'the berry hangs well below the rack');
  assert.ok(eye.y < RACK.top - .24 && robot.position.z < G.bed[1] && Math.abs(Math.sin(robot.rotation.y)) < .01 && Math.cos(robot.rotation.y) > .99);
  loader.unload();
});

test('drone: a wide winding river below the meadow, with a current, and everyone on dry land', () => {
  assert.ok(BANK.half * 2 > 5.5 && WATER < -.4);
  assert.ok(Math.max(...[-8, -4, 0, 4, 8].map(riverZ)) - Math.min(...[-8, -4, 0, 4, 8].map(riverZ)) > 1, 'it winds');
  for (const [name, x, z, r] of [['Raka', D.raka.x, D.raka.z, .4], ['Tobo', D.tobo.x, D.tobo.z, .6], ['bush', D.bush[0], D.bush[1], .7], ['doctor', D.doctor.x, D.doctor.z, .35], ['box', D.drop[0], D.drop[1], .35], ['pad', PAD[0], PAD[1], 1.2]]) {
    for (let a = 0; a < 16; a++) assert.equal(groundHeight(x + Math.sin(a * Math.PI / 8) * r, z + Math.cos(a * Math.PI / 8) * r), 0, `${name} is at the river`);
  }
  const { loader, scene } = buildScene(story.load().sceneFactories, 4), foam = scene.scene.getObjectByName('River foam').geometry.attributes.position;
  const before = foam.getX(0);
  for (let i = 0; i < 30; i++) scene.update(1 / 60);
  assert.ok(foam.getX(0) > before, 'the current carries the foam downstream');
  loader.unload();
});

for (const [name, pose, ground, room] of [['home', HOME_POSE, homeGround, ROOM], ['factory', FACTORY_POSE, factoryGround, HALL], ['warehouse', WAREHOUSE_POSE, warehouseGround, STORE], ['farm', FARM_POSE, farmGround, GLASSHOUSE]]) test(`${name}: the camera turns all the way round and never leaves the room`, () => {
  assert.equal(pose.turnLimit, undefined);
  for (const scale of [1, 1.25]) {
    const orbit = createSceneOrbit({ ...pose, orbitGround: ground });
    orbit.setDistanceScale(scale);
    for (const tilt of [-1, 0, 1]) {
      orbit.reset(); orbit.drag(0, 1000, tilt * 500, 800); orbit.release();
      for (let i = 0; i < 72; i++) {
        orbit.nudge(Math.PI / 36);
        const [x, y, z] = orbit.pose().position, label = `turn ${i * 5}, tilt ${tilt}, scale ${scale}: ${x.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)}`;
        assert.ok(Math.abs(x) < room.half - .3 && z > room.back + .3 && z < room.front - .3 && y < room.height - .5 && y > 1, label);
      }
    }
  }
});
