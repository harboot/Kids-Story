import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/when-i-grow-up/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { FIRE_LAYOUT, FIRE_POSE, FIRE_STEPS, HOSE, HOSE_CINEMATIC, fireGround } from '../stories/when-i-grow-up/firefighter-scene.js';
import { CHECKUP, EXAM, EXAM_CINEMATICS, DOCTOR_LAYOUT, DOCTOR_POSE, DOCTOR_STEPS, doctorGround } from '../stories/when-i-grow-up/doctor-scene.js';
import { CROSSING, CROSSING_CINEMATIC, POLICE_LAYOUT, POLICE_POSE, POLICE_STEPS, policeGround } from '../stories/when-i-grow-up/police-scene.js';
import { CROSSROADS, CROSS_HILLS, CROSS_HOUSES, CROSS_TREES } from '../stories/when-i-grow-up/crossroads.js';
import { TOWERS } from '../stories/when-i-grow-up/skyline.js';
import { FLIGHTS, FLIGHT_CINEMATICS, PILOT_POSE, PILOT_STEPS, pilotGround } from '../stories/when-i-grow-up/pilot-scene.js';
import { AIRPORT, AIRPORT_BUILDINGS, AIRPORT_TREES } from '../stories/when-i-grow-up/airport.js';
import { PLANE } from '../stories/when-i-grow-up/plane.js';
import { BUILDER_LAYOUT, BUILDER_POSE, BUILDER_STEPS, JOBS, JOB_CINEMATICS, builderGround } from '../stories/when-i-grow-up/builder-scene.js';
import { SITE, SITE_TREES, VILLAGE_HOUSES, bridgeHeight } from '../stories/when-i-grow-up/building-site.js';
import { IDEAS, IDEA_CINEMATICS, IT_LAYOUT, IT_POSE, IT_STEPS, itGround } from '../stories/when-i-grow-up/it-scene.js';
import { LAB, PICTURES } from '../stories/when-i-grow-up/lab.js';
import { CHEF_LAYOUT, CHEF_POSE, CHEF_STEPS, TRICKS, TRICK_CINEMATICS, chefGround } from '../stories/when-i-grow-up/chef-scene.js';
import { KITCHEN } from '../stories/when-i-grow-up/kitchen.js';
import { TOPPINGS } from '../stories/when-i-grow-up/pizza.js';
import { CHORES, CHORE_CINEMATICS, FARMER_LAYOUT, FARMER_POSE, FARMER_STEPS, farmerGround } from '../stories/when-i-grow-up/farmer-scene.js';
import { FARM, FARM_HOUSES, FARM_TREES } from '../stories/when-i-grow-up/farm.js';
import { LESSONS, LESSON_CINEMATICS, TEACHER_LAYOUT, TEACHER_POSE, TEACHER_STEPS, teacherGround } from '../stories/when-i-grow-up/teacher-scene.js';
import { CLASSROOM } from '../stories/when-i-grow-up/classroom.js';
import { DRAWINGS, chalkPoints } from '../stories/when-i-grow-up/chalk.js';
import { ASTRONAUT_LAYOUT, ASTRONAUT_POSE, ASTRONAUT_STEPS, EARTH_CINEMATIC, WALKS, WALK_CINEMATICS, astronautGround } from '../stories/when-i-grow-up/astronaut-scene.js';
import { STATION } from '../stories/when-i-grow-up/space-station.js';
import { TOY_HATS } from '../stories/when-i-grow-up/cast.js';
import { TRAFFIC } from '../stories/when-i-grow-up/street-life.js';
import { STOWED } from '../stories/when-i-grow-up/fire-truck.js';
import { HOUSES, TOWN, TOWN_HILLS, TOWN_TREES } from '../stories/when-i-grow-up/town.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkMergeSafety, checkScaleAndTempo, visibleSize } from './helpers/story-checks.mjs';

// "When I Grow Up" (stories/when-i-grow-up/SCENES.md): the shared people and the scenes built so far.
// The pilot sits in the plane in play, so the pilot is compared standing, in a test of its own.
checkScaleAndTempo(story, { retap: true, main: { firefighter: 'firefighter', doctor: 'doctor', police: 'police-officer', builder: 'builder', 'it-engineer': 'it-engineer', chef: 'chef', farmer: 'farmer', teacher: 'teacher', astronaut: 'astronaut' }, scenery: /^(giraffe|aquarium|skeleton|scale|fire-truck|ladder|alarm-bell|plane-tree|litter-bin|hydrant|car|van|balloon|pigeons|taxi|lorry|bus|police|traffic-lights|fountain|helicopter|ducks|ambulance|eye-chart|rocking-horse|toy-friends|balloons|mobile|propeller|geese|paper-plane|crane|digger|mixer|plan|boat|windmill|bug|screen|servers|ideas|lamp|printer|drone|vacuum|oven|pots|pans|basket|mill|bell|tractor|hens|rooster|scarecrow|giant-pumpkin|wind-pump|volcano|book|globe|planets|hamster|blocks|earth|sun|moon|mars|jupiter|saturn|neptune|station|satellite|helper-bot|solar-wing|robot-arm|space-plant|cloud-[a-z]+)$/ });
checkMergeSafety(story);
for (const scale of [1, PORTRAIT_SCALE]) test(`When I Grow Up cameras clear the town and the truck (scale ${scale})`, () => {
  for (const plan of [HOSE_CINEMATIC]) assertCameraClear(plan, fireGround, 30, scale, FIRE_POSE);
  for (const plan of [...Object.values(EXAM_CINEMATICS)]) assertCameraClear(plan, doctorGround, 30, scale, DOCTOR_POSE);
  for (const plan of [CROSSING_CINEMATIC]) assertCameraClear(plan, policeGround, 30, scale, POLICE_POSE);
  for (const plan of [...Object.values(FLIGHT_CINEMATICS)]) assertCameraClear(plan, pilotGround, 30, scale, PILOT_POSE);
  for (const plan of [...Object.values(JOB_CINEMATICS)]) assertCameraClear(plan, builderGround, 30, scale, BUILDER_POSE);
  for (const plan of [...Object.values(IDEA_CINEMATICS)]) assertCameraClear(plan, itGround, 30, scale, IT_POSE);
  for (const plan of [...Object.values(TRICK_CINEMATICS)]) assertCameraClear(plan, chefGround, 30, scale, CHEF_POSE);
  for (const plan of [...Object.values(CHORE_CINEMATICS)]) assertCameraClear(plan, farmerGround, 30, scale, FARMER_POSE);
  for (const plan of [...Object.values(LESSON_CINEMATICS)]) assertCameraClear(plan, teacherGround, 30, scale, TEACHER_POSE);
  for (const plan of [EARTH_CINEMATIC, ...Object.values(WALK_CINEMATICS)]) assertCameraClear(plan, astronautGround, 30, scale, ASTRONAUT_POSE);
});

const FACTORIES = story.load().sceneFactories;
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
// The film tells the scene's story (`*_STEPS`); `tell` plays it up to a second of that story.
const frame = scene => { scene.watch.update(1 / 60); scene.update(1 / 60); };
const tell = (scene, time, each = () => {}, settle = Infinity) => {
  if (!scene.watch.playing) scene.watch.start();
  while (scene.watch.storyTime < Math.min(time, settle)) { frame(scene); each(); }
  for (let i = 0; i < (time - settle) * 60; i++) { frame(scene); each(); }
};
const at = (scene, id) => { const object = scene.tapTargets.find(target => target.id === id).object; scene.scene.updateMatrixWorld(true); return object.getWorldPosition(new THREE.Vector3()); };
const near = (point, x, z, slack, message) => assert.ok(Math.hypot(point.x - x, point.z - z) < slack, `${message}: ${point.x.toFixed(2)}, ${point.z.toFixed(2)}`);
const named = (scene, name) => { let found = null; scene.scene.traverse(node => { if (node.name === name) found = node; }); return found; };

test('the story is a Learning story with one short description per scene and no pages', () => {
  assert.equal(storyMetadata['when-i-grow-up'].category, 'learning');
  for (const scene of story.scenes) assert.equal(scene.descriptionPages, undefined);
});

test('firefighter: she slides down, rides the truck, puts out the fire and brings the cat down', () => {
  const { loader, scene } = buildScene(FACTORIES, 0), S = FIRE_STEPS;
  const to = time => tell(scene, time, undefined, S.settle);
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
  for (let i = 0; i < 60 * 3; i++) frame(scene);
  assert.ok(Math.abs(named(scene, 'Ladder turntable').rotation.y - STOWED.yaw) < .01, 'the ladder is folded away');
  loader.unload();
});

test('firefighter: the cat stands on its branch, and the fire is out for good before she goes up to it', () => {
  const { loader, scene } = buildScene(FACTORIES, 0), cat = scene.tapTargets.find(target => target.id === 'cat').object;
  tell(scene, 1); scene.scene.updateMatrixWorld(true);
  const legs = [], solid = [];
  cat.traverse(node => { if (node.name === 'Cat leg') legs.push(new THREE.Box3().setFromObject(node)); });
  scene.scene.traverse(node => { if (node.isMesh && !node.isInstancedMesh && node.material.visible !== false) solid.push(node); });
  const others = solid.filter(node => { for (let n = node; n; n = n.parent) if (n === cat) return false; return true; });
  assert.equal(legs.length, 4);
  for (const { min, max } of legs) {
    const hit = new THREE.Raycaster(new THREE.Vector3((min.x + max.x) / 2, min.y + .3, (min.z + max.z) / 2), new THREE.Vector3(0, -1, 0)).intersectObjects(others, false)[0];
    assert.ok(hit && Math.abs(min.y - hit.point.y) < .04, `a paw at ${min.y.toFixed(2)} stands on ${hit?.point.y.toFixed(2)}`);
  }
  tell(scene, FIRE_STEPS.toBasket[0]);
  tell(scene, FIRE_STEPS.down[0] + .5); scene.scene.updateMatrixWorld(true);
  const body = new THREE.Box3().setFromObject(named(scene, 'Cat body')), hero = scene.tapTargets.find(target => target.id === 'firefighter').object;
  hero.traverse(node => { if (/^(left|right)Hand$/.test(node.name)) assert.ok(body.distanceToPoint(node.getWorldPosition(new THREE.Vector3())) < .1, `the cat lies on her ${node.name}`); });
  scene.reset(); tell(scene, FIRE_STEPS.toBasket[0]);
  for (let i = 0; i < 60 * 32; i++) { frame(scene); assert.ok(!named(scene, 'Flames').visible, 'no fire after the rescue begins'); }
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
  tell(scene, 10);
  assert.ok(Math.abs(at(scene, 'car').x - TRAFFIC.wait[0]) < .01, 'the traffic waits for the fire truck');
  scene.reset();
  run(scene, 10);
  assert.ok(at(scene, 'car').x > TRAFFIC.wait[0] + 10, 'and then drives on');
  loader.unload();
});

test('firefighter: nobody jumps from one frame to the next, also while the story hands over to the action after it', () => {
  const { loader, scene } = buildScene(FACTORIES, 0);
  const ids = ['firefighter', 'cat', 'fire-truck', 'girl', 'boy'], last = Object.fromEntries(ids.map(id => [id, at(scene, id)]));
  scene.watch.start();
  for (const id of ids) last[id] = at(scene, id);
  for (let i = 0; i < 60 * scene.watch.duration; i++) {
    frame(scene);
    for (const id of ids) { const now = at(scene, id); assert.ok(now.distanceTo(last[id]) < .22, `${id} moves ${now.distanceTo(last[id]).toFixed(2)} at ${(i / 60).toFixed(2)} s`); last[id] = now; }
  }
  loader.unload();
});

test('firefighter: every other tap on her sprays the bin and makes a rainbow', () => {
  const { loader, scene } = buildScene(FACTORIES, 0);
  const hero = scene.tapTargets.find(target => target.id === 'firefighter');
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

test('firefighter: the scene opens on its settled pose, also with reduced motion', () => {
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
  scene.watch.start(); for (const id of ids) last[id] = at(scene, id);
  const to = time => tell(scene, time, () => { for (const id of ids) { const now = at(scene, id); assert.ok(now.distanceTo(last[id]) < .22, `${id} jumps at ${scene.watch.storyTime.toFixed(2)} s`); last[id] = now; } }, S.settle);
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
  to(S.settle + .8);
  assert.ok(named(scene, 'Star bandage').visible && !named(scene, 'Beating heart').visible);
  near(at(scene, 'doctor'), DOCTOR_LAYOUT.hero.x, DOCTOR_LAYOUT.hero.z, .02, 'beside the bed');
  const target = scene.tapTargets.find(entry => entry.id === 'doctor');
  scene.reset();
  // Four check-ups take turns; each tool really meets its spot on Teddy.
  const tip = new THREE.Vector3(), spot = new THREE.Vector3();
  for (const [tool, label, node, reach] of [['torch', 'Torch', 'Teddy mouth', .4], ['hammer', 'Reflex hammer', 'Teddy knee', .42], ['syringe', 'Toy syringe', 'Arm bandage', .15]]) {
    assert.equal(target.cinematic(), EXAM_CINEMATICS[tool]);
    target.onTap({});
    run(scene, tool === 'hammer' ? 2.1 : 2.8);
    assert.ok(named(scene, label).visible, `${label} in his hand`);
    scene.scene.updateMatrixWorld(true);
    const gap = named(scene, `${label} tip`).getWorldPosition(tip).distanceTo(named(scene, node).getWorldPosition(spot));
    assert.ok(gap < reach, `${label} is ${gap.toFixed(2)} m from ${node}`);
    if (tool === 'torch') assert.ok(named(scene, 'Teddy mouth').visible);
    run(scene, EXAM.end);
    assert.ok(!named(scene, label).visible && !named(scene, 'Teddy mouth').visible);
    near(at(scene, 'doctor'), DOCTOR_LAYOUT.hero.x, DOCTOR_LAYOUT.hero.z, .02, 'back beside the bed');
  }
  assert.ok(named(scene, 'Arm bandage').visible);
  assert.equal(target.cinematic(), EXAM_CINEMATICS.listen);
  target.onTap({});
  run(scene, 2);
  assert.ok(named(scene, 'Beating heart').visible);
  run(scene, CHECKUP.end);
  assert.ok(!named(scene, 'Beating heart').visible);
  loader.unload();
});

test('police: both streets are clear of houses, trees and hills all the way', () => {
  const clear = (x, z, r, what) => assert.ok(Math.min(Math.abs(x), Math.abs(z)) - r > CROSSROADS.half, `${what} at ${x.toFixed(1)}, ${z.toFixed(1)} stands in a street`);
  for (const [x, z, , w, d] of CROSS_HOUSES) clear(x, z, Math.hypot(w + .5, d + 1.4) / 2, 'a house');
  for (const [x, z, w, d] of [CROSSROADS.school, CROSSROADS.station]) { assert.ok(Math.abs(x) - w / 2 > CROSSROADS.half + 1 && Math.abs(z) - d / 2 > CROSSROADS.half + 1); }
  for (const [x, z] of CROSS_TREES) clear(x, z, 1.4, 'a tree');
  for (const [x, , z, r] of CROSS_HILLS) clear(x, z, r, 'a hill');
  assert.equal(TOWERS.length, 36);
  for (const [x, z, w] of TOWERS) { clear(x, z, w / 2 + .4, 'a tower'); for (const [hx, hz, , hw, hd] of CROSS_HOUSES) assert.ok(Math.hypot(x - hx, z - hz) > Math.hypot(hw, hd) / 2 + w * .72, 'a tower stands in a house'); }
});

test('police: nobody crosses in front of a moving car, in the opening and at every story tap', () => {
  const { loader, scene } = buildScene(FACTORIES, 2), S = POLICE_STEPS, half = CROSSROADS.half;
  const walkers = ['girl', 'boy', 'mum'], cars = ['taxi', 'van', 'car', 'lorry'], ids = ['police-officer', 'girl', 'boy', 'mum', 'little-girl'];
  const last = Object.fromEntries(ids.map(id => [id, at(scene, id)]));
  const parts = [];
  scene.scene.traverse(node => { if (/^(Mother duck|Duckling)$/.test(node.name)) parts.push(node); });
  assert.equal(parts.length, 5);
  const point = new THREE.Vector3(); let watched = 0;
  const step = (next = () => scene.update(1 / 60)) => {
    next();
    for (const id of ids) { const now = at(scene, id); assert.ok(now.distanceTo(last[id]) < .2, `${id} jumps`); last[id] = now; }
    const onRoad = [...walkers.map(id => last[id]), ...parts.map(part => part.getWorldPosition(point).clone())].filter(p => Math.abs(p.z) < half);
    for (const p of onRoad) for (const id of cars) { const car = at(scene, id); assert.ok(Math.abs(car.x - p.x) > 2.1 || Math.abs(car.z - p.z) > 1.1, `${id} at ${car.x.toFixed(1)} is too close to somebody at ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`); }
  };
  // The film: the story, and the ducks' way back after it.
  scene.watch.start(); for (const id of ids) last[id] = at(scene, id);
  while (scene.watch.storyTime < S.settle) step(() => frame(scene));
  near(at(scene, 'mum'), POLICE_LAYOUT.mum.x, POLICE_LAYOUT.mum.z, .02, 'Mum is with her little girl');
  while (scene.watch.playing && watched++ < 60 * 17) step(() => frame(scene));
  scene.reset(); for (const id of ids) last[id] = at(scene, id);
  const target = scene.tapTargets.find(entry => entry.id === 'police-officer');
  for (const wait of [.5, 1.7, 2.6, 3.9]) { // whatever the traffic is doing
    for (let i = 0; i < 60 * wait; i++) step();
    if (!target.cinematic()) { target.onTap({}); for (let i = 0; i < 60 * 3; i++) step(); }
    assert.equal(target.cinematic(), CROSSING_CINEMATIC);
    const before = parts[0].getWorldPosition(new THREE.Vector3()).z;
    target.onTap({});
    for (let i = 0; i < 60 * (CROSSING.end + .1); i++) step();
    assert.ok(parts[0].getWorldPosition(point).z * before < 0, 'the ducks are on the other side');
  }
  loader.unload();
});

test('firefighter: the dog faces the burning bin and barks, in the opening and at the story tap', () => {
  const { loader, scene } = buildScene(FACTORIES, 0), S = FIRE_STEPS;
  const dog = scene.tapTargets.find(entry => entry.id === 'dog').object, bin = at(scene, 'litter-bin');
  const facing = () => { const p = at(scene, 'dog'), d = Math.atan2(bin.x - p.x, bin.z - p.z) - dog.rotation.y; return Math.cos(d); };
  const jaw = named(scene, 'Station dog jaw');
  const wide = seconds => { let most = 0; for (let i = 0; i < seconds * 60; i++) { scene.update(1 / 60); most = Math.max(most, jaw.rotation.x); } return most; };
  let barked = 0; tell(scene, S.out[0], () => { barked = Math.max(barked, jaw.rotation.x); });
  assert.ok(barked > .4 && facing() > .98, 'he barks at the fire');
  scene.reset(); run(scene, 2);
  assert.ok(wide(2) < .01 && facing() < .5, 'the fire is out: quiet, looking round again');
  scene.tapTargets.find(entry => entry.id === 'firefighter').onTap({});
  assert.ok(wide(1.6) > .4 && facing() > .9, 'he barks when it smoulders again');
  loader.unload();
});

test('either child opens the same view through the children\'s eyes', () => {
  FACTORIES.forEach((entry, index) => {
    const { loader, scene } = buildScene(FACTORIES, index), view = scene.humanView;
    run(scene, 16);
    assert.deepEqual(view.targetIds, ['girl', 'boy']);
    assert.deepEqual(view.objects, view.targetIds.map(id => scene.tapTargets.find(target => target.id === id).object));
    const seat = { pilot: PLANE.seats[0].y, astronaut: STATION.roof }[entry.id] ?? 0; // in the plane they sit, in space they stand on their roof
    assert.ok(view.position[1] - seat > 1.2 && view.position[1] - seat < 1.5, 'at a child\'s eye height');
    // Nothing solid right in front of the eyes, and the main character is in plain sight.
    for (const object of view.objects) object.visible = false;
    scene.scene.updateMatrixWorld(true);
    const eye = new THREE.Vector3(...view.position), direction = new THREE.Vector3(...view.target).sub(eye), reach = direction.length();
    const solid = []; scene.scene.traverseVisible(node => { if (node.isMesh && node.material.visible !== false && !node.isInstancedMesh) solid.push(node); });
    const first = new THREE.Raycaster(eye, direction.normalize(), .05, reach + 1).intersectObjects(solid, false)[0];
    assert.ok(!first || first.distance > reach * .6, `${entry.id}: ${first?.object.name || first?.object.parent?.name} blocks the view at ${first?.distance.toFixed(2)} m`);
    loader.unload();
  });
});

test('pilot: standing, the pilot is larger than everyone else', () => {
  const { loader, scene } = buildScene(FACTORIES, 3), size = id => visibleSize(scene.tapTargets.find(target => target.id === id).object);
  tell(scene, .1); const pilot = size('pilot');
  for (const id of ['marshaller', 'baker', 'grandma', 'girl', 'boy']) assert.ok(pilot > size(id) * 1.1, `the pilot (${pilot.toFixed(2)}) is larger than ${id} (${size(id).toFixed(2)})`);
  loader.unload();
});

test('pilot: the runway is clear all the way, wider than the wings', () => {
  assert.ok(AIRPORT.clear > PLANE.span + .5);
  for (const [x, z, , d] of Object.values(AIRPORT_BUILDINGS)) assert.ok(Math.abs(z) - d / 2 > AIRPORT.clear, `a building at ${x}, ${z}`);
  for (const [x, z] of AIRPORT_TREES) assert.ok(Math.abs(z) - 1.7 > AIRPORT.clear, `a tree at ${x}, ${z}`);
});

test('pilot: she checks the plane, boards, takes off and comes out above the clouds; three flights take turns', () => {
  const { loader, scene } = buildScene(FACTORIES, 3), S = PILOT_STEPS, airport = named(scene, 'Airport'), clouds = named(scene, 'Above the clouds');
  scene.watch.start(); let last = at(scene, 'pilot');
  const to = time => tell(scene, time, () => { const now = at(scene, 'pilot'); assert.ok(now.distanceTo(last) < .22, `the pilot jumps at ${scene.watch.storyTime.toFixed(2)} s`); last = now; }, S.settle);
  assert.ok(airport.visible && !clouds.visible);
  to(2); assert.ok(at(scene, 'pilot').y < .01 && Math.abs(at(scene, 'pilot').z) > 1.5, 'on the ground beside the plane');
  to(S.board[1] + .1); near(at(scene, 'pilot'), PLANE.pilot.z, 0, .05, 'in her seat');
  to(S.headset + .1); assert.ok(named(scene, 'Headset').visible);
  to(S.climb[0]); assert.ok(airport.position.x < -10 && airport.position.y > -.1, 'rolling along the runway');
  to(S.settle + .5);
  assert.ok(!airport.visible && clouds.visible && Math.abs(clouds.position.y) < .01, 'above the clouds');
  scene.reset();
  const target = scene.tapTargets.find(entry => entry.id === 'pilot');
  const spin = [], ring = [], heart = [];
  for (const flight of [...FLIGHTS.order, FLIGHTS.order[0]]) {
    assert.equal(target.cinematic(), FLIGHT_CINEMATICS[flight]);
    target.onTap({});
    let turned = 0, rings = false, hearts = false;
    for (let i = 0; i < 60 * (FLIGHTS[flight].end + .2); i++) { scene.update(1 / 60); turned = Math.min(turned, clouds.rotation.y); rings ||= named(scene, 'Sky ring').visible; hearts ||= named(scene, 'Smoke heart').visible; }
    spin.push(turned < -6); ring.push(rings); heart.push(hearts);
    assert.ok(Math.abs(clouds.position.y) < .01 && Math.abs(clouds.rotation.y) < .01, `level again after ${flight}`);
  }
  assert.deepEqual([spin, ring, heart], [[true, false, false, true], [false, true, false, false], [false, false, true, false]]);
  loader.unload();
});

test('builder: the river and the road over the bridge are clear of houses and trees', () => {
  const clear = (x, z, r, what) => { assert.ok(Math.abs(x) - r > SITE.river, `${what} at ${x}, ${z} stands in the river`); assert.ok(Math.abs(z) - r > SITE.road, `${what} at ${x}, ${z} stands in the road`); };
  for (const [x, z, , w, d] of VILLAGE_HOUSES) clear(x, z, Math.hypot(w + .5, d + 1.4) / 2, 'a house');
  for (const [x, z] of SITE_TREES) clear(x, z, 1.7, 'a tree');
});

test('builder: the crane closes the gap, the neighbours meet on the bridge, and three jobs take turns', () => {
  const { loader, scene } = buildScene(FACTORIES, 4); scene.watch.start(); const S = BUILDER_STEPS, L = BUILDER_LAYOUT, middle = named(scene, 'Middle piece'), gate = named(scene, 'Flag gate');
  const ids = ['baker', 'grandma', 'builder'], last = new Map([...ids.map(id => [id, at(scene, id)]), [middle, middle.position.clone()]]);
  const to = time => tell(scene, time, () => { for (const [key, before] of last) { const now = typeof key === 'string' ? at(scene, key) : key.position.clone(); assert.ok(now.distanceTo(before) < .22, `${key.name ?? key} jumps at ${scene.watch.storyTime.toFixed(2)} s`); last.set(key, now); } }, S.settle);
  to(S.lift[0] + 1.6); assert.ok(middle.position.y > 3 && named(scene, 'Crane sling').visible, 'the piece hangs on the crane');
  const hook = named(scene, 'Crane hook').getWorldPosition(new THREE.Vector3()); near(hook, middle.position.x, middle.position.z, .05, 'the hook is over the piece');
  assert.ok(Math.abs(at(scene, 'baker').x) > SITE.bridge.end, 'nobody walks on before it is whole');
  to(S.click + .1); assert.ok(middle.position.distanceTo(new THREE.Vector3(0, bridgeHeight(0), 0)) < .01, 'click');
  to(S.settle + .5); near(at(scene, 'baker'), L.baker.x, 0, .02, 'the baker in the middle'); near(at(scene, 'grandma'), L.grandma.x, 0, .02, 'grandma in the middle'); assert.ok(Math.abs(at(scene, 'baker').y - bridgeHeight(0)) < .02);
  scene.reset();
  const target = scene.tapTargets.find(entry => entry.id === 'builder'), bricks = named(scene, 'Bridge bricks'), matrix = new THREE.Matrix4();
  const lastBrick = () => { bricks.getMatrixAt(bricks.count - 1, matrix); return matrix.elements[0]; };
  for (const job of [...JOBS.order, JOBS.order[0]]) {
    const before = gate.position.x;
    assert.equal(target.cinematic(), JOB_CINEMATICS[job]);
    target.onTap({});
    if (job === 'birdhouse') { run(scene, JOBS.birdhouse.hits[2]); scene.scene.updateMatrixWorld(true); assert.ok(named(scene, 'Hammer').visible); const roof = new THREE.Vector3(L.birdhouse[0], L.birdhouse[1] + .44, L.birdhouse[2]), tip = named(scene, 'Hammer tip').getWorldPosition(new THREE.Vector3()); assert.ok(tip.distanceTo(roof) < .15, `the hammer is ${tip.distanceTo(roof).toFixed(2)} m from the roof`); run(scene, 2); assert.ok(named(scene, 'Little bird').visible); }
    if (job === 'bricks') { run(scene, JOBS.bricks.down[1] + .1); assert.ok(lastBrick() < .01, 'the walls are down'); }
    run(scene, JOBS[job].end + .2);
    assert.ok(!named(scene, 'Hammer').visible && !named(scene, 'Little bird').visible && lastBrick() > .99);
    if (job === 'gate') assert.ok(Math.abs(gate.position.x - before) > 9, 'the gate went to the other place'); else assert.equal(gate.position.x, before);
  }
  loader.unload();
});

test('it engineer: the bug leaves the code, the robot turns from muddled to happy, and three ideas take turns', () => {
  for (const [name, rows] of Object.entries(PICTURES)) assert.ok(rows.length === 9 && rows.every(row => row.length === 14), `${name} is 14 x 9 pixels`);
  const { loader, scene } = buildScene(FACTORIES, 5); scene.watch.start(); const S = IT_STEPS, L = IT_LAYOUT, bug = named(scene, 'Code bug'), lamp = named(scene, 'Robot lamp').material;
  const ids = ['it-engineer', 'robot', 'girl', 'boy'], last = Object.fromEntries(ids.map(id => [id, at(scene, id)]));
  const to = time => tell(scene, time, () => { for (const id of ids) { const now = at(scene, id); assert.ok(now.distanceTo(last[id]) < .22, `${id} jumps at ${scene.watch.storyTime.toFixed(2)} s`); last[id] = now; } }, S.settle);
  to(2); assert.ok(lamp.color.r > lamp.color.g && !bug.visible, 'the robot is red, nobody has seen the bug');
  to(S.bug[1] + .5); const hand = named(scene, 'IT engineer').getWorldPosition(new THREE.Vector3()); near(bug.position, hand.x, hand.z, 1.1, 'the bug sits on her hand'); assert.ok(bug.position.y > 1.6);
  to(S.settle + .5); assert.ok(lamp.color.g > lamp.color.r, 'the robot is green'); near(at(scene, 'robot'), L.robot.x, L.robot.z, .02, 'on its spot'); near(bug.position, LAB.plant[0], LAB.plant[1], .1, 'the bug lives on the plant');
  scene.reset();
  const target = scene.tapTargets.find(entry => entry.id === 'it-engineer'), rocket = named(scene, 'Hologram rocket'), toy = named(scene, 'Toy robot'), before = rocket.position.clone();
  assert.ok(!toy.visible);
  for (const idea of [...IDEAS.order, IDEAS.order[0]]) {
    assert.equal(target.cinematic(), IDEA_CINEMATICS[idea]);
    target.onTap({});
    let lowest = 9, turned = 0;
    for (let i = 0; i < IDEAS[idea].end * 60 + 12; i++) {
      scene.update(1 / 60); turned = Math.max(turned, Math.abs(at(scene, 'robot').y) + Math.abs(named(scene, 'Robot body').rotation.z));
      if (!rocket.visible) before.copy(rocket.position); else { assert.ok(rocket.position.distanceTo(before) < .22 || before.lengthSq() === 0); before.copy(rocket.position); lowest = Math.min(lowest, rocket.position.y); }
    }
    if (idea === 'dance') assert.ok(turned > .1, 'the robot dances');
    if (idea === 'rocket') assert.ok(lowest < 9 && lowest > 3.2, 'the rocket flies over everybody');
    if (idea === 'print') assert.ok(toy.visible && toy.scale.y > .99, 'the toy is printed');
    assert.ok(!rocket.visible);
  }
  loader.unload();
});

test('chef: the dough flies, the pizza bakes in the oven and comes back golden, and three tricks take turns', () => {
  for (const [name, list] of Object.entries(TOPPINGS)) { assert.equal(list.length, 24, name); for (const [x, z] of list) assert.ok(Math.hypot(x, z) < .57, `${name}: a topping falls off the pizza`); }
  const { loader, scene } = buildScene(FACTORIES, 6); scene.watch.start(); const S = CHEF_STEPS, L = CHEF_LAYOUT, pizza = named(scene, 'Pizza'), dough = named(scene, 'Dough'), base = named(scene, 'Pizza base').material.color;
  let last = [at(scene, 'chef'), dough.position.clone(), pizza.position.clone()];
  const watch = () => { const now = [at(scene, 'chef'), dough.position.clone(), pizza.position.clone()]; now.forEach((p, i) => { if (i === 1 && !dough.visible) return; assert.ok(p.distanceTo(last[i]) < .22, `${['chef', 'dough', 'pizza'][i]} jumps at ${scene.watch.storyTime.toFixed(2)} s`); }); last = now; };
  const to = time => tell(scene, time, watch, S.settle);
  to((S.toss[0] + S.toss[1]) / 2); assert.ok(dough.visible && dough.position.y > 4.3 && dough.position.y < KITCHEN.height - 1 && !pizza.visible, 'the dough is in the air');
  to(S.lift[0]); assert.ok(pizza.visible && !dough.visible && pizza.position.distanceTo(new THREE.Vector3(L.pizza.x, L.pizza.y, L.pizza.z)) < .01, 'on the table'); const pale = base.b;
  to((S.push[1] + S.pull[0]) / 2); assert.ok(pizza.position.z < KITCHEN.mouth[2] - .5 && Math.abs(pizza.position.x - KITCHEN.mouth[0]) < .1, `inside the oven: ${pizza.position.toArray().map(v => v.toFixed(2))}`);
  to(S.settle + .5); assert.ok(base.b < pale - .1, 'baked golden'); assert.ok(pizza.position.distanceTo(new THREE.Vector3(L.pizza.x, L.pizza.y, L.pizza.z)) < .01, 'back on the table'); near(at(scene, 'chef'), L.hero.x, L.hero.z, .02, 'the chef behind it');
  scene.reset();
  const target = scene.tapTargets.find(entry => entry.id === 'chef'), tomatoes = named(scene, 'Juggled tomatoes');
  for (const trick of [...TRICKS.order, TRICKS.order[0]]) {
    assert.equal(target.cinematic(), TRICK_CINEMATICS[trick]);
    target.onTap({});
    let highest = 0, juggled = false, gone = false;
    for (let i = 0; i < TRICKS[trick].end * 60 + 12; i++) { scene.update(1 / 60); if (dough.visible) highest = Math.max(highest, dough.position.y); juggled ||= tomatoes.visible; gone ||= !pizza.visible; }
    assert.deepEqual([highest > 4.8 && highest < KITCHEN.height - .6, juggled, gone], [trick === 'toss', trick === 'juggle', trick === 'picture'], trick);
    assert.ok(!dough.visible && !tomatoes.visible && pizza.visible && pizza.scale.x > .99);
  }
  loader.unload();
});

test('farmer: the farm track is clear of buildings and trees all the way', () => {
  const [z0, half] = FARM.track, clear = (z, r, what) => assert.ok(Math.abs(z - z0) - r > half, `${what} at z ${z} stands on the track`);
  for (const [, z, , w, d] of FARM_HOUSES) clear(z, Math.hypot(w + .5, d + 1.4) / 2, 'a house');
  for (const [, z] of FARM_TREES) clear(z, 1.7, 'a tree');
  clear(FARM.barn[1], 4.2, 'the barn'); clear(FARM.silo[1], 1.4, 'the silo'); clear(FARM.pump[1], 1.6, 'the wind pump'); clear(FARM.field[2], 0, 'the field'); clear(FARM.rooster[1], .8, 'the rooster');
});

test('farmer: seeds, water and sun make the field grow, the harvest comes home, and three chores take turns', () => {
  const { loader, scene } = buildScene(FACTORIES, 7); scene.watch.start(); const S = FARMER_STEPS, L = FARMER_LAYOUT, maize = named(scene, 'Maize stalks'), carrots = named(scene, 'Carrots'), matrix = new THREE.Matrix4(), place = new THREE.Vector3();
  const height = (mesh, i = 0) => { mesh.getMatrixAt(i, matrix); return matrix.elements[5]; }, spot = (mesh, i) => { mesh.getMatrixAt(i, matrix); return place.setFromMatrixPosition(matrix).clone(); };
  const ids = ['farmer', 'tractor', 'girl', 'boy'], last = Object.fromEntries(ids.map(id => [id, at(scene, id)])); let t = 0;
  const look = () => { t += 1 / 60; for (const id of ids) { const now = at(scene, id); assert.ok(now.distanceTo(last[id]) < .22, `${id} jumps at ${t.toFixed(2)} s`); last[id] = now; } }, watch = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) { scene.update(1 / 60); look(); } }, to = time => tell(scene, time, look, S.settle);
  to(3); assert.ok(named(scene, 'Seeds').visible && height(maize) < .05, 'she sows bare earth'); assert.ok(at(scene, 'farmer').z > FARM.field[3], 'and walks beside the field, not on it');
  to(6.4); assert.ok(named(scene, 'Watering can').visible && named(scene, 'Can water').visible && named(scene, 'Rain cloud').visible, 'water from the can and the cloud');
  to(S.grow[1] + .1); assert.ok(height(maize, 9) > .95 && height(carrots, 9) > .9, 'everything is ripe');
  to(S.bite[0] + .6); assert.ok(named(scene, 'Carrot in hand').visible, 'she eats a carrot');
  to(S.settle + .5); near(at(scene, 'farmer'), L.hero.x, L.hero.z, .02, 'in her yard'); near(at(scene, 'tractor'), L.tractor[1], FARM.track[0], .02, 'the tractor on the track'); assert.ok(!named(scene, 'Rain cloud').visible);
  scene.reset(); for (const id of ids) last[id] = at(scene, id);
  const target = scene.tapTargets.find(entry => entry.id === 'farmer');
  for (const chore of [...CHORES.order, CHORES.order[0]]) {
    assert.equal(target.cinematic(), CHORE_CINEMATICS[chore]);
    target.onTap({});
    if (chore === 'water') { watch(CHORES.water.grow[0]); assert.ok(height(maize) < .2, 'little shoots'); watch(CHORES.water.end - CHORES.water.grow[0] + .2); }
    if (chore === 'harvest') { watch(CHORES.harvest.pick[1]); near(spot(carrots, 0), FARM.crate[0], FARM.crate[1], .6, 'a carrot in the crate'); watch(CHORES.harvest.end - CHORES.harvest.pick[1] + .2); }
    if (chore === 'feed') { watch(3.4); scene.scene.updateMatrixWorld(true); near(named(scene, 'Hen').getWorldPosition(new THREE.Vector3()), L.food[0], L.food[1], 1.2, 'a hen at the grain'); watch(CHORES.feed.end - 3.4 + .2); }
    assert.ok(height(maize) > .95 && height(carrots) > .95 && Math.abs(spot(carrots, 0).z - FARM.rows[0]) < .05);
  }
  loader.unload();
});

test('teacher: the drawing leaves the board and comes back, the volcano foams, and three lessons take turns', () => {
  const [, , , width, height] = CLASSROOM.board, L = TEACHER_LAYOUT, S = TEACHER_STEPS;
  for (const [name, lines] of Object.entries(DRAWINGS)) for (const [x, y] of chalkPoints(lines)) assert.ok(Math.abs(x + L.drawing.x - CLASSROOM.board[0]) < width / 2 - .1 && Math.abs(y + L.drawing.y - CLASSROOM.board[1]) < height / 2 - .1, `${name} stays on the board`);
  const { loader, scene } = buildScene(FACTORIES, 8); scene.watch.start(); const beads = named(scene, 'Chalk drawing'), foam = named(scene, 'Volcano foam'), matrix = new THREE.Matrix4(), size = (mesh, i) => { mesh.getMatrixAt(i, matrix); return matrix.elements[0]; };
  const ids = ['teacher', 'girl', 'boy'], creatures = ['bird', 'butterfly', 'fish'].map(name => named(scene, `Chalk ${name}`)), last = Object.fromEntries(ids.map(id => [id, at(scene, id)])), flown = new Set(); let t = 0, before = null;
  const look = () => { t += 1 / 60; for (const id of ids) { const now = at(scene, id); assert.ok(now.distanceTo(last[id]) < .22, `${id} jumps at ${t.toFixed(2)} s`); last[id] = now; }
    const out = creatures.find(one => one.visible); if (out) { flown.add(out.name); if (before) assert.ok(out.position.distanceTo(before) < .22, `${out.name} jumps`); before = out.position.clone(); } else before = null; }, watch = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) { scene.update(1 / 60); look(); } }, to = time => tell(scene, time, look, S.settle);
  to(1); assert.ok(at(scene, 'girl').x < -CLASSROOM.half, 'the children are still outside');
  to(S.draw[1] - .1); assert.ok(named(scene, 'Chalk').visible && size(beads, 20) > .9, 'he draws');
  scene.scene.updateMatrixWorld(true); const tip = named(scene, 'Chalk').getWorldPosition(new THREE.Vector3()); assert.ok(Math.abs(tip.z - L.drawing.z) < .3 && Math.abs(tip.x - L.drawing.x) < 1.6, `the chalk is at the board: ${tip.toArray().map(v => v.toFixed(2))}`);
  to((S.fly[0] + S.fly[1]) / 2); assert.ok(creatures[0].visible && size(beads, 20) < .01, 'the bird is out of the board');
  to(S.foam[1] + .3); assert.ok(size(foam, 50) > .05, 'whoosh');
  to(S.settle + .5); assert.ok(size(beads, 20) > .9 && !creatures[0].visible && size(foam, 50) < .01); near(at(scene, 'teacher'), L.hero.x, L.hero.z, .02, 'the teacher'); near(at(scene, 'girl'), L.girl.x, L.girl.z, .02, 'the girl');
  scene.reset(); for (const id of ids) last[id] = at(scene, id);
  const target = scene.tapTargets.find(entry => entry.id === 'teacher');
  for (const lesson of [...LESSONS.order, ...LESSONS.order]) {
    assert.equal(target.cinematic(), LESSON_CINEMATICS[lesson]);
    target.onTap({}); watch(3.6);
    assert.deepEqual([creatures.some(one => one.visible), size(foam, 50) > .05, named(scene, 'Pop-up castle').visible], [lesson === 'draw', lesson === 'volcano', lesson === 'read'], lesson);
    watch(LESSONS[lesson].end - 3.4); assert.ok(size(beads, 20) > .9 && size(foam, 50) < .01 && !named(scene, 'Pop-up castle').visible && !named(scene, 'Story book').visible);
  }
  assert.deepEqual([...flown].sort(), ['Chalk bird', 'Chalk butterfly', 'Chalk fish']);
  loader.unload();
});

test('astronaut: out of the hatch on the cord, the wing unfolds, and the children try on all ten hats', () => {
  assert.equal(TOY_HATS.length, 10); assert.equal(story.scenes.length, 10);
  const { loader, scene } = buildScene(FACTORIES, 9); scene.watch.start(); const S = ASTRONAUT_STEPS, float = named(scene, 'Floating astronaut'), wing = named(scene, 'Solar wing'), hats = TOY_HATS.map(name => named(scene, `Toy hat ${name}`)), worn = new Set(); let t = 0, last = float.position.clone();
  const leaves = []; wing.traverse(node => { if (node.name === 'Wing leaf') leaves.push(node); }); const spread = () => { scene.scene.updateMatrixWorld(true); return leaves.at(-1).localToWorld(new THREE.Vector3(STATION.wing.width, 0, 0)).x - STATION.wing.x; };
  const look = () => { t += 1 / 60; assert.ok(float.position.distanceTo(last) < .22, `jumps at ${t.toFixed(2)} s`); last.copy(float.position); const on = hats.filter(hat => hat.visible); assert.equal(on.length, 1, 'one hat at a time'); worn.add(on[0].name); }, watch = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) { scene.update(1 / 60); look(); } }, to = time => tell(scene, time, look, S.settle);
  to(.3); assert.ok(float.position.z < STATION.hatch[2] - 1 && Math.abs(named(scene, 'Hatch door').rotation.y) < .1 && spread() < 1, 'inside, the hatch shut, the wing folded');
  to(S.mend[1]); const tip = new THREE.Vector3(0, -.3, 0); scene.scene.updateMatrixWorld(true); named(scene, 'Spanner').localToWorld(tip);
  assert.ok(named(scene, 'Spanner').visible && tip.distanceTo(new THREE.Vector3(...STATION.box)) < .5, `the spanner is at the box: ${tip.toArray().map(v => v.toFixed(2))}`);
  to(S.unfold[1] + .2); assert.ok(spread() > 4.7, 'the wing is spread');
  worn.clear(); to(S.hats[1] + .1); assert.equal(worn.size, 10, 'every job once');
  to(S.settle + .5); assert.ok(float.position.distanceTo(new THREE.Vector3(...ASTRONAUT_LAYOUT.hero)) < .2 && hats[9].visible);
  scene.reset(); last.copy(float.position);
  const target = scene.tapTargets.find(entry => entry.id === 'astronaut');
  for (const walk of [...WALKS.order, ...WALKS.order]) {
    assert.equal(target.cinematic(), WALK_CINEMATICS[walk]); worn.clear(); target.onTap({}); watch(2.8);
    assert.deepEqual([Math.abs(float.rotation.x) > .5, spread() < 1], [walk === 'flip', walk === 'mend'], walk);
    watch(WALKS[walk].end - 2.6); assert.equal(worn.size, walk === 'call' ? 10 : 1); assert.ok(spread() > 4.7 && hats[9].visible);
  }
  loader.unload();
});

test('astronaut: the children look out from inside their box, at head height, straight at the astronaut', () => {
  const { eye, look } = ASTRONAUT_LAYOUT.eyes, [x, y, front, width, height] = STATION.screen, { girl, boy, hero } = ASTRONAUT_LAYOUT;
  assert.ok(eye[0] > girl.x && eye[0] < boy.x && Math.abs(eye[2] - girl.z) < .3, 'between the two children');
  assert.ok(eye[1] > STATION.roof + 1.2 && eye[1] < STATION.roof + 1.7, 'at the height of their eyes');
  assert.ok(eye[2] < front - .3, 'behind the front of the box');
  const k = (front - eye[2]) / (hero[2] - eye[2]), through = eye.map((n, i) => n + (hero[i] - n) * k);
  assert.ok(Math.abs(through[0] - x) < width / 2 - .3 && Math.abs(through[1] - y) < height / 2 - .3, 'the astronaut is seen through the opening');
  assert.ok(Math.hypot(look[0] - hero[0], look[2] - hero[2]) < .1);
});
