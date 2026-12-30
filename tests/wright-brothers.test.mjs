import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/wright-brothers/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { FLIGHT, TOY_HEIGHT, flightAt } from '../stories/wright-brothers/flying-toy.js';
import { MUSIC } from '../stories/wright-brothers/music.js';
import { PARLOUR } from '../stories/wright-brothers/parlour.js';
import { FRANCE_TIME } from '../stories/wright-brothers/france-watch.js';
import { HIGHER_TIME } from '../stories/wright-brothers/higher-watch.js';
import { FLIGHT_TIME } from '../stories/wright-brothers/flight-watch.js';
import { CIRCLE_TIME } from '../stories/wright-brothers/circle-watch.js';
import { CAMP_TIME } from '../stories/wright-brothers/camp-watch.js';
import { WIND_TIME } from '../stories/wright-brothers/wind-watch.js';
import { BICYCLES_TIME } from '../stories/wright-brothers/bicycles-watch.js';
import { BOX_TIME } from '../stories/wright-brothers/box-watch.js';
import { TOY_TIME } from '../stories/wright-brothers/toy-watch.js';
import { KITES_TIME } from '../stories/wright-brothers/kites-watch.js';
import { FLIGHT_CINEMATIC, FLIGHT_STORY, TOY_LAYOUT as L, TOY_POSE, TOY_STEPS as S, toyGround } from '../stories/wright-brothers/toy-scene.js';
import { KITES, KITES_LAYOUT as KL, KITES_POSE, KITES_STEPS as KS, LOOPS, LOOPS_CINEMATIC, kitesGround } from '../stories/wright-brothers/kites-scene.js';
import { BIKE } from '../stories/wright-brothers/bicycle.js';
import { BICYCLES_LAYOUT as BL, BICYCLES_POSE, BICYCLES_STEPS as BS, RIDE, RIDE_CINEMATIC, RIDE_STORY, bicyclesGround } from '../stories/wright-brothers/bicycles-scene.js';
import { BOX_LAYOUT as XL, BOX_POSE, BOX_STEPS as XS, KITE_LOW, KITE_SKY, SWOOP, SWOOP_CINEMATIC, boxGround } from '../stories/wright-brothers/box-scene.js';
import { CAMP_LAYOUT as CL, CAMP_POSE, CAMP_STEPS as CS, GLIDER_SPOTS, GUST, GUST_CINEMATIC, campGround } from '../stories/wright-brothers/camp-scene.js';
import { AGAIN, AGAIN_CINEMATIC, FLIGHT_POSE, FLIGHT_STEPS as FS, LANDING, flightGround } from '../stories/wright-brothers/flight-scene.js';
import { FLYER } from '../stories/wright-brothers/flyer.js';
import { RAIL, railSpot } from '../stories/wright-brothers/flats.js';
import { CIRCLE_POSE, CIRCLE_STEPS as RS, COWS, LAP, LAP_CINEMATIC, circleGround } from '../stories/wright-brothers/circle-scene.js';
import { CIRCLE } from '../stories/wright-brothers/prairie.js';
import { HEIGHTS, HIGHER, HIGHER_CINEMATIC, HIGHER_POSE, HIGHER_STEPS as GS, higherGround } from '../stories/wright-brothers/higher-scene.js';
import { CIRCUIT, DOG, ENCORE, ENCORE_CINEMATIC, FRANCE_POSE, FRANCE_STEPS as FR, franceGround } from '../stories/wright-brothers/france-scene.js';
import { AR_FLIGHT, AR_SCALE, AR_STAGES, createWrightAR } from '../stories/wright-brothers/ar-adapter.js';
import { BEST, WINGS } from '../stories/wright-brothers/tunnel.js';
import { TRIAL, TRIAL_CINEMATIC, WIND_POSE, WIND_STEPS as WS, windGround } from '../stories/wright-brothers/wind-scene.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkColorMerge, checkMergeSafety, checkScaleAndTempo, measureScene } from './helpers/story-checks.mjs';

// "The Wright Brothers Learn to Fly" (stories/wright-brothers/SCENES.md). The brothers are
// children in scene 1, so no main character is named for the size check.
checkScaleAndTempo(story, { retap: true, scenery: /^(toy|dot|fire|lamp|clock|organ|books|globe|horse|train|cat|kite.*|steam-train|coins|stuck-kite|laundry|cow.*|dog|cloud|bicycle.*|mended-bicycle|high-wheeler|press|tools|trolley|box|bird|hay|ducks|rabbit|butterflies|sunflowers|wagon|windpump|scarecrow|tent|stove|sewing|castle|crab|gulls|boat|pony|tunnel|engine|board|rack|notebook|hat|stove|pumpkins|flyer|camera|signal|gauge|barrel|crates|tools|cow.*|derrick|nest|hives|stump|can|glider|cloud.*|balloon|stall|signpost|hamper|dog|church|boat|train)$/ });
checkMergeSafety(story);
for (const id of ['kites', 'bicycles', 'box', 'camp', 'wind', 'first-flight', 'circle', 'france', 'higher']) checkColorMerge(story, id);
test('every scene has its own music for several instruments, with changing sections', () => checkBandMusic(story, MUSIC, { beatsPerBar: [3, 4] }));
test('a true life, in its own category', () => assert.equal(storyMetadata['wright-brothers'].category, 'people'));

for (const scale of [1, PORTRAIT_SCALE]) test(`toy: the cameras clear the walls, the family and the furniture (scale ${scale})`, () => {
  for (const plan of [FLIGHT_CINEMATIC]) assertCameraClear(plan, toyGround, 14, scale, TOY_POSE);
});

test('toy: a flight is smooth, starts in his hands, touches the ceiling and ends on the table', () => {
  const at = n => flightAt(n, L.hands, L.ceiling, L.rest), gap = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
  assert.ok(gap(at(0), L.hands) < 1e-9 && gap(at(FLIGHT.end), L.rest) < 1e-6);
  let top = 0;
  for (let n = 0; n < FLIGHT.end; n += 1 / 60) { top = Math.max(top, at(n)[1] + TOY_HEIGHT); assert.ok(gap(at(n), at(n + 1 / 60)) < .08, `a jump at ${n.toFixed(2)} s`); }
  assert.ok(top > PARLOUR.height - .15 && top < PARLOUR.height, `it reaches ${top.toFixed(2)}`);
});

test('toy: Father hides it, lets it fly to the ceiling, and it lands between the brothers; then taps take turns', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 0), find = name => scene.scene.getObjectByName(name);
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const film = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  const toy = find('Flying toy'), father = find('Father'), resting = () => Math.hypot(toy.position.x - L.rest[0], toy.position.y - L.rest[1], toy.position.z - L.rest[2]) < .01;
  for (let play = 0; play < 2; play++) {
    scene.watch.start();
    let t = 0; const to = time => { film(TOY_TIME(time) - TOY_TIME(t)); t = time; };
    to(.5); assert.ok(!toy.visible && father.position.z < PARLOUR.back, 'he is still in the hall');
    to(S.walk[1] + .1); assert.ok(!toy.visible && Math.abs(father.position.z - L.father.z) < .05, 'he hides it');
    to(S.launch - .1); assert.ok(toy.visible && toy.scale.x > .99);
    // His open hands really hold it.
    const hand = new THREE.Vector3(), hands = ['left', 'right'].map(side => { const joint = []; father.traverse(node => { if (new RegExp(`${side}.?(hand|wrist)`, 'i').test(node.name)) joint.push(node); }); return joint[0]; }).filter(Boolean);
    assert.equal(hands.length, 2); scene.scene.updateMatrixWorld(true);
    for (const joint of hands) { joint.getWorldPosition(hand); const far = hand.distanceTo(toy.position); assert.ok(far < .32, `a hand is ${far.toFixed(2)} away (${hand.toArray().map(n => n.toFixed(2))})`); }
    to(S.launch + 2.8); assert.ok(toy.position.y > 3.5, 'under the ceiling');
    to(S.settle + .5); assert.ok(resting());
    scene.reset();
  }
  run(S.settle + .5);
  const target = scene.tapTargets.find(entry => entry.id === 'toy');
  assert.equal(target.cinematic(), FLIGHT_CINEMATIC);
  target.onTap({}); run(3.2); assert.ok(toy.position.y > 3.5);
  run(FLIGHT_STORY.end); assert.ok(resting());
  assert.equal(target.cinematic(), null, 'the next tap only makes it whirl');
  target.onTap({}); run(1); assert.ok(resting() && find('Toy blur').visible);
  loader.unload();
});

test('toy: the family fits the room: feet on the floor, seated ones on their seats, nobody inside the table', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 0);
  for (let i = 0; i < 60 * 15; i++) scene.update(1 / 60);
  scene.scene.updateMatrixWorld(true);
  const size = {};
  for (const name of ['Wilbur', 'Orville', 'Father', 'Mother', 'Katharine']) {
    const box = new THREE.Box3();
    scene.scene.getObjectByName(`${name} body`).traverse(node => { if (node.isMesh && node.material.visible !== false) box.expandByObject(node, true); });
    size[name] = box.max.y;
    assert.ok(box.min.y > -.12 && box.min.y < .2, `${name}'s feet are at ${box.min.y.toFixed(2)}`);
  }
  assert.ok(size.Father > size.Wilbur && size.Wilbur > size.Orville + .1, JSON.stringify(size));
  const { meshes, triangles } = measureScene(scene.scene);
  assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`kites: the cameras clear the hill, the stall and the people (scale ${scale})`, () => {
  for (const plan of [LOOPS_CINEMATIC]) assertCameraClear(plan, kitesGround, 16, scale, KITES_POSE);
});

test('kites: friends pay and take their kites, all five fly on strings from their hands; then taps take turns', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 1), find = name => scene.scene.getObjectByName(name);
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const film = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  const kites = KITES.map((entry, i) => find(i ? `Kite of ${entry.who}` : 'Kite')), rose = find('Rose'), sam = find('Sam');
  const strings = []; scene.scene.traverse(node => { if (node.name === 'Kite string') strings.push(node); });
  const up = () => kites.every((kite, i) => Math.hypot(...['x', 'y', 'z'].map((axis, k) => kite.position[axis] - KITES[i].sky[k])) < .5);
  for (let play = 0; play < 2; play++) {
    scene.watch.start();
    let t = 0; const to = time => { film(KITES_TIME(time) - KITES_TIME(t)); t = time; };
    to(1); assert.ok(kites[0].position.y < 1.5 && kites[1].position.y < 1.5 && kites[3].position.y > 5, 'two friends already fly theirs');
    assert.deepEqual(strings.map(string => string.visible), [false, false, false, true, true]);
    to(KS.pay[0][0] + .3); assert.ok(find('Paid penny').visible && Math.hypot(rose.position.x + 2.75, rose.position.z - 2.15) < .1);
    to(KS.launch[1][0] - .1); assert.ok(Math.hypot(kites[1].position.x - rose.position.x, kites[1].position.z - rose.position.z) < .6 && Math.hypot(kites[2].position.x - sam.position.x, kites[2].position.z - sam.position.z) < .7, 'they carry them');
    to(10.6); assert.ok(up() && strings.every(string => string.visible));
    to(KS.settle + .5); assert.ok(up() && Math.hypot(rose.position.x - KL.rose.x, rose.position.z - KL.rose.z) < .05);
    scene.reset();
  }
  run(KS.settle + .5);
  const target = scene.tapTargets.find(entry => entry.id === 'orville');
  assert.equal(target.cinematic(), LOOPS_CINEMATIC);
  target.onTap({}); run(LOOPS.first + LOOPS.turn / 2); assert.ok(kites[0].position.y > KITES[0].sky[1] + 1, 'over the top of the loop');
  run(LOOPS.end); assert.ok(up());
  assert.equal(target.cinematic(), null);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`bicycles: the cameras clear the shop, the street and the people (scale ${scale})`, () => {
  for (const plan of [RIDE_CINEMATIC]) assertCameraClear(plan, bicyclesGround, 14, scale, BICYCLES_POSE);
});

test('bicycles: the way round keeps clear of the people and the shop', () => {
  for (const id of ['wilbur', 'postman', 'katharine', 'girl', 'newsboy']) for (const [i, [ax, , az]] of RIDE.entries()) {
    const [bx, , bz] = RIDE[(i + 1) % RIDE.length];
    for (let u = 0; u <= 1; u += .1) assert.ok(Math.hypot(ax + (bx - ax) * u - BL[id].x, az + (bz - az) * u - BL[id].z) > .75, `${id} stands in the way after point ${i}`);
  }
});

test('bicycles: a flat tyre is mended and Orville rides round, hands on the grips and feet on the pedals; then taps take turns', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 2), find = name => scene.scene.getObjectByName(name);
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const film = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  const bike = find('Postman’s bicycle'), orville = find('Orville'), postman = find('Postman'), joint = name => { let found; orville.traverse(node => { if (node.name === name && !node.isMesh) found ??= node; }); return found; };
  const near = (node, x, z, far = .06) => Math.hypot(node.position.x - x, node.position.z - z) < far, wheel = () => bike.getObjectsByProperty('name', 'Bicycle wheel')[1];
  const holds = () => {
    scene.scene.updateMatrixWorld(true);
    const local = name => bike.worldToLocal(joint(name).getWorldPosition(new THREE.Vector3())), pedals = find('Postman’s bicycle').getObjectByName('Pedals').rotation.x;
    for (const [side, sign] of [['left', 1], ['right', -1]]) {
      const hand = local(`${side}Wrist`), foot = local(`${side}Ankle`), grip = Math.hypot(hand.y - BIKE.grip[0], hand.z - BIKE.grip[1]), pedal = Math.hypot(foot.y - (BIKE.crank[0] + sign * BIKE.pedal * Math.cos(pedals)), foot.z - (BIKE.crank[1] + sign * BIKE.pedal * Math.sin(pedals)));
      assert.ok(grip < .16, `${side} hand ${grip.toFixed(2)} from the grip`); assert.ok(pedal < .24, `${side} foot ${pedal.toFixed(2)} from the pedal`);
    }
  };
  for (let play = 0; play < 2; play++) {
    scene.watch.start();
    let t = 0; const to = time => { film(BICYCLES_TIME(time) - BICYCLES_TIME(t)); t = time; };
    to(1.5); assert.ok(bike.position.x < -2 && Math.hypot(postman.position.x - bike.position.x, postman.position.z - bike.position.z) < .8, 'pushed in');
    to(BS.work[0] + .2); assert.ok(near(bike, BL.bike.x, BL.bike.z) && wheel().scale.x < .95, 'flat');
    to(BS.work[1]); assert.ok(wheel().scale.x > .99 && near(postman, BL.postman.x, BL.postman.z));
    for (const at of [8.6, 9.4, 10.2, 11, 11.8]) { to(at); assert.ok(near(orville, bike.position.x, bike.position.z, .05)); holds(); }
    to(BS.settle + .6); assert.ok(near(bike, BL.bike.x, BL.bike.z) && near(orville, BL.orville.x, BL.orville.z) && Math.abs(Math.sin(bike.rotation.y - BL.bike.yaw)) < .02);
    scene.reset();
  }
  run(BS.settle + .6);
  const target = scene.tapTargets.find(entry => entry.id === 'orville');
  assert.equal(target.cinematic(), RIDE_CINEMATIC);
  target.onTap({}); run(3.2); assert.ok(bike.position.x > 2 && near(orville, bike.position.x, bike.position.z)); holds();
  run(RIDE_STORY.end); assert.ok(near(bike, BL.bike.x, BL.bike.z) && near(orville, BL.orville.x, BL.orville.z));
  assert.equal(target.cinematic(), null);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`box: the cameras clear the field and the people (scale ${scale})`, () => {
  for (const plan of [SWOOP_CINEMATIC]) assertCameraClear(plan, boxGround, 15, scale, BOX_POSE);
});

test('box: he twists it in his hands, the kite flies on four cords, and the boys lie down when it swoops; then taps take turns', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 3), find = name => scene.scene.getObjectByName(name);
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const film = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  const box = find('Twisty box'), kite = find('Two-wing kite'), wilbur = find('Wilbur'), boys = ['Ben', 'Joe', 'Newspaper boy'].map(name => find(`${name} body`)), cords = [];
  scene.scene.traverse(node => { if (node.name === 'Kite cord') cords.push(node); });
  const gap = (node, spot) => Math.hypot(...['x', 'y', 'z'].map((axis, i) => node.position[axis] - spot[i])), rest = box.children[0].geometry.attributes.position, ends = () => { let most = 0; for (let i = 0; i < rest.count; i++) most = Math.max(most, Math.abs(rest.getY(i))); return most; };
  for (let play = 0; play < 2; play++) {
    scene.watch.start();
    let t = 0; const to = time => { film(BOX_TIME(time) - BOX_TIME(t)); t = time; };
    to(1); assert.ok(Math.abs(ends() - .106) < .002, 'a straight box'); assert.ok(cords.every(cord => !cord.visible));
    to(XS.twist[0] + 1.4); assert.ok(ends() > .13, 'twisted'); assert.ok(Math.hypot(box.position.x - wilbur.position.x, box.position.z - wilbur.position.z) < .75 && box.position.y > 1.2, 'in his hands');
    to(XS.launch[1] + .1); assert.ok(gap(kite, KITE_SKY) < .6 && cords.every(cord => cord.visible) && gap(box, [box.position.x, .72, box.position.z]) < .02);
    to((XS.swoop[0] + XS.swoop[1]) / 2 + .3); assert.ok(gap(kite, KITE_LOW) < .5 && boys.every(boy => boy.rotation.x > 1.3), 'down, everyone');
    to(XS.settle + .5); assert.ok(gap(kite, KITE_SKY) < .3 && boys.every(boy => Math.abs(boy.rotation.x) < .01) && Math.abs(wilbur.rotation.y - XL.wilbur.yaw) < .02);
    scene.reset();
  }
  run(XS.settle + .5);
  const target = scene.tapTargets.find(entry => entry.id === 'wilbur');
  assert.equal(target.cinematic(), SWOOP_CINEMATIC);
  target.onTap({}); run(SWOOP.left[1]); const banked = kite.rotation.z; run(SWOOP.right[1] - SWOOP.left[1]); assert.ok(banked < -.4 && kite.rotation.z > .4, 'banks to both sides');
  run(SWOOP.end); assert.ok(gap(kite, KITE_SKY) < .3);
  assert.equal(target.cinematic(), null);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`camp: the cameras clear the sand, the tent and the people (scale ${scale})`, () => {
  for (const plan of [GUST_CINEMATIC]) assertCameraClear(plan, campGround, 15, scale, CAMP_POSE);
});

test('camp: the glider goes up with Tom on it, on ropes from the hands of both brothers, and climbs in the gust; then taps take turns', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 4), find = name => scene.scene.getObjectByName(name);
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const film = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  const glider = find('Glider'), tom = find('Tom Tate'), ropes = [], people = [find('Wilbur'), find('Orville')];
  scene.scene.traverse(node => { if (node.name === 'Kite cord') ropes.push(node); });
  const near = (spot, far) => Math.hypot(...['x', 'y', 'z'].map((axis, i) => glider.position[axis] - spot[i])) < far;
  const held = () => { // the low end of each rope is between the hands of its holder
    scene.scene.updateMatrixWorld(true);
    ropes.forEach((rope, i) => {
      const end = rope.localToWorld(new THREE.Vector3(0, -.5, 0)), joint = name => { let found; people[i < 2 ? 0 : 1].traverse(node => { if (node.name === name && !node.isMesh) found ??= node; }); return found.getWorldPosition(new THREE.Vector3()); };
      assert.ok(end.distanceTo(joint('leftWrist').add(joint('rightWrist')).multiplyScalar(.5)) < .08, `rope ${i}`);
    });
    const head = tom.localToWorld(new THREE.Vector3(0, 0, 0)); assert.ok(Math.abs(head.y - glider.position.y) < .9 && Math.abs(head.x - glider.position.x) < .4, 'Tom is on it');
  };
  for (let play = 0; play < 2; play++) {
    scene.watch.start();
    let t = 0; const to = time => { film(CAMP_TIME(time) - CAMP_TIME(t)); t = time; };
    to(2); assert.ok(near(GLIDER_SPOTS.sand, .05)); held();
    to(CS.launch[1] + .3); assert.ok(near(GLIDER_SPOTS.air, .4)); held();
    to(CS.gust[1]); assert.ok(near(GLIDER_SPOTS.gust, .7) && Math.abs(people[0].position.x) < Math.abs(CL.wilbur.x) - .3, 'the wind pulls'); held();
    to(CS.settle + .5); assert.ok(near(GLIDER_SPOTS.air, .4) && Math.abs(people[0].position.x - CL.wilbur.x) < .02);
    scene.reset();
  }
  run(CS.settle + .5);
  const target = scene.tapTargets.find(entry => entry.id === 'wilbur');
  assert.equal(target.cinematic(), GUST_CINEMATIC);
  target.onTap({}); run(GUST.blow[1] - .5); assert.ok(near(GLIDER_SPOTS.gust, .7)); held();
  run(GUST.end); assert.ok(near(GLIDER_SPOTS.air, .4));
  assert.equal(target.cinematic(), null);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`wind: the cameras clear the walls, the tunnel and the people (scale ${scale})`, () => {
  for (const plan of [TRIAL_CINEMATIC]) assertCameraClear(plan, windGround, 14, scale, WIND_POSE);
});

test('wind: three wings are tried in turn and the long one lifts best; then every other tap tries the next wing', () => {
  assert.equal(WINGS[BEST].id, 'long'); assert.equal(Math.max(...WINGS.map(wing => wing.lift)), WINGS[BEST].lift);
  const { loader, scene } = buildScene(story.load().sceneFactories, 5), wings = scene.scene.getObjectByName('Wind tunnel').children.filter(node => node.name === 'Tiny wing'), needle = scene.scene.getObjectByName('Dial needle');
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const film = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  const up = () => wings.map((wing, i) => (Math.abs(wing.position.z) < .01 ? i : -1)).filter(i => i >= 0), angle = () => 1.5 - needle.rotation.z;
  assert.equal(wings.length, WINGS.length);
  for (let play = 0; play < 2; play++) {
    scene.watch.start();
    let t = 0; const read = [], to = time => { film(WIND_TIME(time) - WIND_TIME(t)); t = time; };
    WS.tests.forEach(([, end], i) => { to(end - .1); assert.deepEqual(up(), [i], `wing ${i} is on the balance`); read.push(angle()); });
    assert.ok(read[0] + .4 < read[1] && read[1] + .4 < read[2], `the needle climbs ${read.map(n => n.toFixed(2))}`);
    to(WS.settle + .5); assert.deepEqual(up(), [BEST]);
    scene.reset();
  }
  run(WS.settle + .5);
  const target = scene.tapTargets.find(entry => entry.id === 'tunnel');
  for (let i = 1; i <= 3; i++) {
    assert.equal(target.cinematic(), TRIAL_CINEMATIC); target.onTap({}); run(TRIAL.end + .3); assert.deepEqual(up(), [(BEST + i) % WINGS.length]);
    assert.equal(target.cinematic(), null); target.onTap({}); run(3);
  }
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`first-flight: the cameras clear the sheds, the men and the camera (scale ${scale})`, () => {
  for (const plan of [AGAIN_CINEMATIC]) assertCameraClear(plan, flightGround, 15, scale, FLIGHT_POSE);
});

test('first-flight: the Flyer leaves the rail, flies and lands; every other tap carries it back to fly again', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 6), flyer = scene.scene.getObjectByName('Flyer'), truck = scene.scene.getObjectByName('Rail truck');
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const stands = (s, y) => Math.hypot(flyer.position.x - railSpot(s)[0], flyer.position.z - railSpot(s)[1]) < .05 && Math.abs(flyer.position.y - y) < .08;
  for (let play = 0; play < 2; play++) {
    scene.watch.start();
    let t = 0, high = 0; const to = time => { for (let i = Math.round(FLIGHT_TIME(t) * 60); i < Math.round(FLIGHT_TIME(time) * 60); i++) { scene.watch.update(1 / 60); scene.update(1 / 60); high = Math.max(high, flyer.position.y); } t = time; };
    to(FS.run[0] - .2); assert.ok(stands(0, FLYER.onDolly), 'waits on the rail');
    to(FS.settle + .5); assert.ok(high > FLYER.onDolly + .9, 'it flew'); assert.ok(stands(LANDING, FLYER.onSand));
    assert.ok(Math.hypot(truck.position.x - railSpot(RAIL.length)[0], truck.position.z - railSpot(RAIL.length)[1]) < .05, 'the truck stays at the end of the rail');
    scene.reset();
  }
  run(FS.settle + .5);
  const target = scene.tapTargets.find(entry => entry.id === 'flyer');
  assert.equal(target.cinematic(), AGAIN_CINEMATIC); target.onTap({});
  run(AGAIN.run[0] - .1); assert.ok(stands(0, FLYER.onDolly), 'carried back');
  run(AGAIN.end); assert.ok(stands(LANDING, FLYER.onSand));
  assert.equal(target.cinematic(), null);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`circle: the cameras clear the tower, the people and the cows (scale ${scale})`, () => {
  for (const plan of [LAP_CINEMATIC]) assertCameraClear(plan, circleGround, 22, scale, CIRCLE_POSE);
});

test('circle: the cows are led aside, the Flyer goes once round and lands where it began; every other tap flies again', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 7), flyer = scene.scene.getObjectByName('Flyer'), cow = scene.scene.getObjectByName('Cow');
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const film = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  const home = () => Math.hypot(flyer.position.x - CIRCLE.x, flyer.position.z - CIRCLE.z - CIRCLE.r) < .05 && flyer.position.y < 1.4;
  const at = spot => Math.hypot(cow.position.x - spot[0], cow.position.z - spot[1]) < .05;
  for (let play = 0; play < 2; play++) {
    scene.watch.start();
    let t = 0; const to = time => { film(CIRCLE_TIME(time) - CIRCLE_TIME(t)); t = time; };
    to(.5); assert.ok(home() && at(COWS[0].from));
    to(RS.cows[1] + .1); assert.ok(at(COWS[0].to), 'out of the way');
    to((RS.run[0] + RS.run[1]) / 2); assert.ok(flyer.position.z < CIRCLE.z - CIRCLE.r + .5 && flyer.position.y > 4, 'the far side');
    to(RS.settle + .5); assert.ok(home() && at(COWS[0].to));
    scene.reset();
  }
  run(RS.settle + .5);
  const target = scene.tapTargets.find(entry => entry.id === 'flyer');
  assert.equal(target.cinematic(), LAP_CINEMATIC); target.onTap({});
  run((LAP.run[0] + LAP.run[1]) / 2); assert.ok(flyer.position.y > 4);
  run(LAP.end); assert.ok(home());
  assert.equal(target.cinematic(), null);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`higher: the cameras clear the field and the people below (scale ${scale})`, () => {
  for (const plan of [HIGHER_CINEMATIC]) assertCameraClear(plan, higherGround, 20, scale, HIGHER_POSE);
});

test('higher: Father rides beside Orville, higher when he calls; every other tap goes higher still', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 9), flyer = scene.scene.getObjectByName('Flyer'), father = scene.scene.getObjectByName('Father');
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const film = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  const near = y => Math.abs(flyer.position.y - y) < .2;
  for (let play = 0; play < 2; play++) {
    scene.watch.start();
    let t = 0; const to = time => { film(HIGHER_TIME(time) - HIGHER_TIME(t)); t = time; };
    to(.5); assert.ok(near(HEIGHTS.low) && father.parent.parent === flyer);
    to(GS.climb[1]); assert.ok(near(HEIGHTS.up));
    to(GS.settle + .5); assert.ok(near(HEIGHTS.higher));
    scene.reset();
  }
  run(GS.settle + .5);
  const target = scene.tapTargets.find(entry => entry.id === 'father');
  assert.equal(target.cinematic(), HIGHER_CINEMATIC); target.onTap({});
  run(2.6); assert.ok(near(HEIGHTS.higher + HEIGHTS.boost));
  run(HIGHER.end); assert.ok(near(HEIGHTS.higher));
  assert.equal(target.cinematic(), null);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`france: the cameras clear the grandstand, the balloon and the people (scale ${scale})`, () => {
  for (const plan of [ENCORE_CINEMATIC]) assertCameraClear(plan, franceGround, 24, scale, FRANCE_POSE);
});

test('france: Wilbur circles before the grandstand and lands, the stray dog comes to him; every other tap flies again', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 8), flyer = scene.scene.getObjectByName('Flyer'), dog = scene.scene.getObjectByName('Stray dog');
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const film = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  const home = () => Math.hypot(flyer.position.x - CIRCUIT.x, flyer.position.z - CIRCUIT.z - CIRCUIT.r) < .05 && flyer.position.y < 1.4;
  const at = spot => Math.hypot(dog.position.x - spot[0], dog.position.z - spot[1]) < .05;
  for (let play = 0; play < 2; play++) {
    scene.watch.start();
    let t = 0; const to = time => { film(FRANCE_TIME(time) - FRANCE_TIME(t)); t = time; };
    to(.5); assert.ok(home() && at(DOG.from));
    to((FR.run[0] + FR.run[1]) / 2); assert.ok(flyer.position.z < CIRCUIT.z - CIRCUIT.r + .5 && flyer.position.y > 4);
    to(FR.settle + .5); assert.ok(home() && at(DOG.to), 'a new friend');
    scene.reset();
  }
  run(FR.settle + .5);
  const target = scene.tapTargets.find(entry => entry.id === 'flyer');
  assert.equal(target.cinematic(), ENCORE_CINEMATIC); target.onTap({});
  run((ENCORE.run[0] + ENCORE.run[1]) / 2); assert.ok(flyer.position.y > 4);
  run(ENCORE.end); assert.ok(home() && at(DOG.to));
  assert.equal(target.cinematic(), null);
  loader.unload();
});

test('AR: the toy, the kite, the glider and the Flyer take turns on a small circle', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.arModels['full-story'], createWrightAR);
  assert.equal(story.load().sceneFactories.at(-1).id, 'full-story');
  const { object, update } = createWrightAR({ THREE }), slot = name => object.getObjectByName(`AR ${name}`);
  const shown = () => AR_STAGES.filter(name => slot(name).visible && slot(name).scale.x > .2);
  let t = 0; const to = time => { for (; t < time - 1e-9; t += 1 / 30) update(1 / 30); };
  AR_STAGES.forEach((name, i) => { to(i * AR_FLIGHT.stage + AR_FLIGHT.stage / 2); assert.deepEqual(shown(), [name]); });
  to(AR_STAGES.length * AR_FLIGHT.stage + 3); assert.deepEqual(shown(), ['toy'], 'round again');
  let widest = 0, lowest = Infinity;
  for (let i = 0; i < AR_STAGES.length * AR_FLIGHT.stage * 10; i++) {
    update(.1); object.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(object.getObjectByName('AR world'), true);
    widest = Math.max(widest, box.max.x, -box.min.x, box.max.z, -box.min.z); lowest = Math.min(lowest, box.min.y);
  }
  assert.ok(widest < .6, `stays within ${widest.toFixed(2)} m of its spot`);
  assert.ok(lowest > -.01, 'nothing under the floor');
  assert.ok(Math.abs(object.scale.x - AR_SCALE) < 1e-9);
});

test('AR: no grass; the brothers face the camera and only their heads follow what flies in front', () => {
  const { object, update } = createWrightAR({ THREE });
  assert.equal(object.getObjectByName('AR grass'), undefined);
  assert.ok(object.getObjectByName('Dot').scale.x <= .2, 'a tiny sparrow');
  const watch = object.getObjectByName('AR brothers'), flying = object.getObjectByName('AR toy');
  const people = ['Wilbur', 'Orville'].map(name => watch.getObjectByName(name));
  update(0);
  const heads = people.map(person => { let head; person.traverse(node => { if (node.name === 'head' && node.rotation.order === 'YXZ') head = node; }); return head; });
  let left = 0, right = 0, previous = heads.map(head => head.rotation.y);
  for (let i = 0; i < 30 * 30; i++) {
    update(1 / 30);
    assert.equal(watch.rotation.y, 0); for (const person of people) assert.equal(person.rotation.y, 0);
    heads.forEach((head, n) => {
      assert.ok(Math.abs(head.rotation.y - previous[n]) < .13, 'no jump of the head'); previous[n] = head.rotation.y;
    });
    if (flying.position.z > 2 && flying.position.x > 2) { assert.ok(heads[0].rotation.y > .4 && heads[0].rotation.x < -.3, 'looking up to the right'); right++; }
    if (flying.position.z > 2 && flying.position.x < -2) { assert.ok(heads[0].rotation.y < -.3); left++; }
    if (flying.position.z < -3) assert.ok(Math.abs(heads[0].rotation.y) < .25, 'ahead again while it is behind');
  }
  assert.ok(left && right);
});

test('first-flight: the camera’s squeeze bulb is small, not a ball in front of Wilbur', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 6);
  for (let i = 0; i < 60 * 14; i++) scene.update(1 / 60);
  scene.scene.updateMatrixWorld(true);
  const size = new THREE.Box3().setFromObject(scene.scene.getObjectByName('Camera bulb'), true).getSize(new THREE.Vector3());
  assert.ok(Math.max(size.x, size.y, size.z) < .3, size.toArray().join());
  loader.unload();
});

test('higher: the Flyer is high over a village, a river and a railway with a train', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 9), train = scene.scene.getObjectByName('Steam train'), from = train.position.x;
  for (let i = 0; i < 120; i++) scene.update(1 / 60);
  assert.ok(train.position.x > from + 3, 'the train runs');
  for (const id of ['train', 'church', 'boat']) assert.ok(scene.tapTargets.some(entry => entry.id === id), id);
  assert.ok(HEIGHTS.higher > 9);
  loader.unload();
});


test('Wright brothers toy and kites Watch integration', () => {
  for (const [index, id] of [[0, 'toy'], [1, 'orville']]) {
    const { loader, scene } = buildScene(story.load().sceneFactories, index), film = scene.watch, hero = scene.tapTargets.find(item => item.id === id);
    assert.equal(film.duration, 70);
    assert.equal(film.playing, false);
    assert.equal(film.shots.length, 7);
    assert.equal(film.captionTimes.length, 7);
    assert.ok(hero.cinematic());
    film.start();
    assert.equal(film.playing, true);
    assert.equal(hero.cinematic(), null);
    scene.reset();
    assert.equal(film.playing, false);
    assert.ok(hero.cinematic());
    loader.unload();
  }
});


test('Wright brothers bicycles and box Watch integration', () => {
  for (const [index, id] of [[2, 'orville'], [3, 'wilbur']]) {
    const { loader, scene } = buildScene(story.load().sceneFactories, index), film = scene.watch, hero = scene.tapTargets.find(item => item.id === id);
    assert.equal(film.duration, 70);
    assert.equal(film.playing, false);
    assert.equal(film.shots.length, 7);
    assert.equal(film.captionTimes.length, 7);
    assert.ok(hero.cinematic());
    film.start();
    assert.equal(film.playing, true);
    assert.equal(hero.cinematic(), null);
    scene.reset();
    assert.equal(film.playing, false);
    assert.ok(hero.cinematic());
    loader.unload();
  }
});


test('Wright brothers camp and wind Watch integration', () => {
  for (const [index, id] of [[4, 'wilbur'], [5, 'tunnel']]) {
    const { loader, scene } = buildScene(story.load().sceneFactories, index), film = scene.watch, hero = scene.tapTargets.find(item => item.id === id);
    assert.equal(film.duration, 70);
    assert.equal(film.playing, false);
    assert.equal(film.shots.length, 7);
    assert.equal(film.captionTimes.length, 7);
    assert.ok(hero.cinematic());
    film.start();
    assert.equal(film.playing, true);
    assert.equal(hero.cinematic(), null);
    scene.reset();
    assert.equal(film.playing, false);
    assert.ok(hero.cinematic());
    loader.unload();
  }
});


test('Wright brothers flight and circle Watch integration', () => {
  for (const index of [6, 7]) {
    const { loader, scene } = buildScene(story.load().sceneFactories, index), film = scene.watch, hero = scene.tapTargets.find(item => item.id === 'flyer');
    assert.equal(film.duration, 70);
    assert.equal(film.playing, false);
    assert.equal(film.shots.length, 7);
    assert.equal(film.captionTimes.length, 7);
    assert.ok(hero.cinematic());
    film.start();
    assert.equal(film.playing, true);
    assert.equal(hero.cinematic(), null);
    scene.reset();
    assert.equal(film.playing, false);
    assert.ok(hero.cinematic());
    loader.unload();
  }
});


test('Wright brothers france and higher Watch integration', () => {
  for (const [index, id] of [[8, 'flyer'], [9, 'father']]) {
    const { loader, scene } = buildScene(story.load().sceneFactories, index), film = scene.watch, hero = scene.tapTargets.find(item => item.id === id);
    assert.equal(film.duration, 70);
    assert.equal(film.playing, false);
    assert.equal(film.shots.length, 7);
    assert.equal(film.captionTimes.length, 7);
    assert.ok(hero.cinematic());
    film.start();
    assert.equal(film.playing, true);
    assert.equal(hero.cinematic(), null);
    scene.reset();
    assert.equal(film.playing, false);
    assert.ok(hero.cinematic());
    loader.unload();
  }
});
