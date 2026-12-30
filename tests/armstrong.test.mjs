import { FIRST_STEP_TIME } from '../stories/armstrong/first-step-watch.js';
import { FARM_TIME } from '../stories/armstrong/farm-watch.js';
import { LAUNCH_TIME } from '../stories/armstrong/launch-watch.js';
import { EAGLE_TIME } from '../stories/armstrong/eagle-watch.js';
import { GEMINI_TIME } from '../stories/armstrong/gemini-watch.js';
import { TRAINER_TIME } from '../stories/armstrong/trainer-watch.js';
import { WINGS_TIME } from '../stories/armstrong/wings-watch.js';
import { ROCKET_TIME } from '../stories/armstrong/rocket-watch.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/armstrong/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { MUSIC } from '../stories/armstrong/music.js';
import { STRIP, flightAt } from '../stories/armstrong/flight.js';
import { FIRST_FLIGHT_TIME } from '../stories/armstrong/first-flight-watch.js';
import { MODEL_PLANES_TIME } from '../stories/armstrong/model-planes-watch.js';
import { FLIGHT_LAYOUT, FLIGHT_POSE, FLIGHT_STEPS as S, TRICKS, TRICK_CINEMATICS, airfieldGround, openGround } from '../stories/armstrong/first-flight-scene.js';
import { FLEET } from '../stories/armstrong/bedroom-friends.js';
import { ROOM } from '../stories/armstrong/bedroom.js';
import { MODEL_POSE, MODEL_STEPS as MS, TRICKS as MODEL_TRICKS, TRICK_CINEMATICS as MODEL_CINEMATICS, roomGround } from '../stories/armstrong/model-planes-scene.js';
import { TRICKS as WING_TRICKS, TRICK_CINEMATICS as WING_CINEMATICS, WINGS_INTRO, WINGS_POSE, WINGS_STEPS as WS, champAt, openTownGround, townGround } from '../stories/armstrong/wings-scene.js';
import { ROCKET_INTRO, ROCKET_POSE, ROCKET_STEPS as RS, TRICKS as ROCKET_TRICKS, TRICK_CINEMATICS as ROCKET_CINEMATICS, dryGround, openDryGround, rocketAt } from '../stories/armstrong/rocket-scene.js';
import { GEMINI_INTRO, GEMINI_POSE, GEMINI_STEPS as GS, TRICKS as GEMINI_TRICKS, TRICK_CINEMATICS as GEMINI_CINEMATICS, spinAt } from '../stories/armstrong/gemini-scene.js';
import { TRAINER_INTRO, TRAINER_POSE, TRAINER_STEPS as TS, TRICKS as TRAINER_TRICKS, TRICK_CINEMATICS as TRAINER_CINEMATICS, houGround, neilAt, openHouGround, trainerAt } from '../stories/armstrong/trainer-scene.js';
import { LAUNCH_INTRO, LAUNCH_POSE, LAUNCH_STEPS as LS, TRICKS as LAUNCH_TRICKS, TRICK_CINEMATICS as LAUNCH_CINEMATICS, openCapeGround, rocketHeight } from '../stories/armstrong/launch-scene.js';
import { EAGLE_INTRO, EAGLE_POSE, EAGLE_STEPS as ES, TRICKS as EAGLE_TRICKS, TRICK_CINEMATICS as EAGLE_CINEMATICS, eagleAt, openEagleGround } from '../stories/armstrong/eagle-scene.js';
import { STEP_INTRO, STEP_POSE, STEP_STEPS as FS, TRICKS as STEP_TRICKS, TRICK_CINEMATICS as STEP_CINEMATICS, openStepGround, stepAt } from '../stories/armstrong/first-step-scene.js';
import { FARM_INTRO, FARM_POSE, FARM_STEPS as HS, TRICKS as FARM_TRICKS, TRICK_CINEMATICS as FARM_CINEMATICS, openFarmGround, planeAt } from '../stories/armstrong/farm-scene.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkColorMerge, checkMergeSafety, checkScaleAndTempo } from './helpers/story-checks.mjs';

// "Neil Armstrong and the Friendly Moon" (stories/armstrong/SCENES.md).
checkScaleAndTempo(story, { retap: true, main: Object.fromEntries(['first-flight', 'model-planes', 'airfield', 'rocket-plane', 'gemini', 'moon-trainer', 'first-step', 'farm'].map(id => [id, 'neil'])), scenery: /^(dad|plane|dog|picnic|hen|windsock|cow|biplane|car|lemonade|booth|kite|moon|pilot|mechanic|loader|seller|waitress|ticketman|lady|reader|balloons|farmer|flyer|runner|chaser|girl|plane-\d+|bench|lamp|fan|bed|cat|radio|chest|box|globe|mother|sister|brother|bicycle|champ|teacher|druggist|baker|shopper|jar|pump|tractor|stand|icecream|scarecrow|crows|ducks|engine|parked-\d+|sky-\d+|rocketplane|carrier|crew-\d+|engineer-\d+|kid-\d+|lizard|rabbit|weed|joshua|cactus|truck|tanker|radar|jet-\d+|heli|scott|capsule|agena|earth|snack|pencil|photocam|checklist|satellite|weather|glove|sun|comet|trainer|chute|chief|mechanic-\d+|medic|engineer-[ab]|cameraman|waiter|kid-a|ambulance|balloon|sock|longhorn|armadillo|cap|desk|sky-[abc]|buzz|michael|rocket|spotter|mum|dad-watch|girl-flag|grandpa|photographer|cooler|kid-run|kid-chase|sitter|wagon|van|radio|crab|pelican|boat-\d|gulls|scope|eagle|houston|keepsake|columbia|earth|old-lander|dust|meteor|footprint|flag|rockbox|mirror|tvcam|seismometer|student-[a-f]|cocoa|farmer|runner-[ab]|neighbour|paper-plane|telescope|cow|tractor|campfire|lantern|dog|owl|jar)$/ });
checkMergeSafety(story);
for (const id of ['first-flight', 'model-planes', 'airfield', 'rocket-plane', 'gemini', 'moon-trainer', 'launch', 'eagle', 'first-step', 'farm']) checkColorMerge(story, id);
test('every scene has its own music for several instruments, with changing sections', () => checkBandMusic(story, MUSIC, { beatsPerBar: 4 }));
for (const scale of [1, PORTRAIT_SCALE]) test(`first-flight: the cameras clear the plane, the hangar and everybody else (scale ${scale})`, () => {
  for (const plan of Object.values(TRICK_CINEMATICS)) assertCameraClear(plan, airfieldGround, 30, scale, FLIGHT_POSE);
});

function open(index = 0) {
  const { loader, scene } = buildScene(story.load().sceneFactories, index), find = name => scene.scene.getObjectByName(name);
  return { loader, scene, find, target: id => scene.tapTargets.find(entry => entry.id === id), run(seconds) { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); }, film(seconds) { for (let i = 0; i < Math.round(seconds * 60); i++) { scene.watch.update(1 / 60); scene.update(1 / 60); } } };
}

test('first-flight: the plane leaves the strip, makes one round and lands where it began, smoothly', () => {
  assert.equal(storyMetadata.armstrong.category, 'people');
  let last = flightAt(0), highest = 0;
  for (let i = 1; i <= 1000; i++) {
    const at = flightAt(i / 1000);
    assert.ok(Math.hypot(at.x - last.x, at.y - last.y, at.z - last.z) < .2 && Math.abs(at.yaw - last.yaw) < .03, `no jump at ${i}`);
    highest = Math.max(highest, at.y); last = at;
  }
  assert.ok(highest > 6 && flightAt(0).y === 0 && last.y === 0);
  assert.ok(Math.hypot(last.x - STRIP.x, last.z - STRIP.z) < .01 && Math.abs(last.yaw - Math.PI * 2.5) < .01);
});

test('first-flight: Neil and Dad ride at the windows, then come out to us; twice', () => {
  const b = open(), neil = b.find('Neil'), dad = b.find('Dad'), rider = b.find('Neil at the window'), plane = b.find('Tin Goose');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.film(FIRST_FLIGHT_TIME(5)); assert.ok(rider.visible && !neil.visible && !dad.visible && plane.position.y > 5, 'both are up in the air');
    b.film(70 - FIRST_FLIGHT_TIME(5)); b.scene.reset();
    assert.ok(!rider.visible && neil.visible && dad.visible && plane.position.y === 0);
    assert.ok(Math.hypot(neil.position.x, neil.position.z) < .02 && Math.hypot(dad.position.x - FLIGHT_LAYOUT.dad.x, dad.position.z - FLIGHT_LAYOUT.dad.z) < .02);
    b.scene.reset();
  }
  b.loader.unload();
});

test('first-flight: playing airplane, greeting the Moon and asking Dad take turns, and Neil ends in the middle', () => {
  const b = open(), hero = b.target('neil'), neil = b.find('Neil'), dad = b.find('Dad');
  b.scene.watch.start(); assert.equal(hero.cinematic(), null, 'not during the film');
  b.scene.reset();
  for (const name of [...TRICKS.order, TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), TRICK_CINEMATICS[name]); hero.onTap({});
    let far = 0; for (let i = 0; i < 40; i++) { b.run(.1); far = Math.max(far, Math.hypot(neil.position.x, neil.position.z)); assert.ok(Math.hypot(neil.position.x - dad.position.x, neil.position.z - dad.position.z) > .9, `${name}: beside Dad, not inside him`); }
    assert.equal(far > 1, name !== 'moon', `${name}: moves ${far.toFixed(2)}`);
    assert.equal(hero.cinematic(), null, 'a tap meanwhile does not start the next one');
    b.run(TRICKS[name].end - 4 + .5); assert.ok(Math.hypot(neil.position.x, neil.position.z) < .02);
  }
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`model-planes: the cameras stay inside the room (scale ${scale})`, () => {
  for (const plan of Object.values(MODEL_CINEMATICS)) assertCameraClear(plan, roomGround, ROOM.front + 5, scale, MODEL_POSE);
});

test('model-planes: Neil works at his bench, then the room fills with planes one after another; twice', () => {
  const b = open(1), neil = b.find('Neil'), hanging = () => b.scene.tapTargets.filter(entry => /^plane-/.test(entry.id) && entry.object.visible).length;
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.film(MODEL_PLANES_TIME(2.6)); const part = name => b.find(`Model part ${name}`).visible;
    assert.ok(b.find('Newest plane').visible && part('body') && !part('propeller'), 'half of it is glued'); assert.ok(neil.position.x < -4, 'at the bench');
    b.film(MODEL_PLANES_TIME(MS.show[0]) - MODEL_PLANES_TIME(2.6)); assert.ok(part('propeller')); assert.equal(hanging(), 0, 'nothing hangs before his plane is ready');
    b.film(MODEL_PLANES_TIME(9) - MODEL_PLANES_TIME(MS.show[0])); assert.ok(hanging() > 3 && hanging() < FLEET.length);
    b.film(70 - MODEL_PLANES_TIME(9)); b.scene.reset(); assert.equal(hanging(), FLEET.length); assert.ok(Math.hypot(neil.position.x, neil.position.z) < .02 && !b.find('Newest plane').visible);
    b.scene.reset();
  }
  b.loader.unload();
});

test('model-planes: the flight round the room, the fan and the Moon take turns, and the plane is put away', () => {
  const b = open(1), hero = b.target('neil'), toy = b.find('Newest plane');
  b.scene.watch.start(); assert.equal(hero.cinematic(), null, 'not during the film');
  b.scene.reset();
  for (const name of [...MODEL_TRICKS.order, MODEL_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), MODEL_CINEMATICS[name]); hero.onTap({});
    let far = 0, step = 0, last = null; for (let i = 0; i < 240; i++) { b.scene.update(1 / 60); if (last && toy.visible && i > 72) step = Math.max(step, toy.position.distanceTo(last)); last = toy.position.clone(); if (toy.visible) far = Math.max(far, Math.hypot(toy.position.x, toy.position.z)); }
    assert.ok(toy.visible && step < .3, `${name}: moves ${step.toFixed(2)} a frame`); assert.equal(far > 1.5, name === 'glider');
    assert.equal(hero.cinematic(), null, 'a tap meanwhile does not start the next one');
    b.run(MODEL_TRICKS[name].end - 4 + .5); assert.ok(!toy.visible);
  }
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`airfield: the cameras clear the shops, the corn, the plane and everybody else (scale ${scale})`, () => {
  assertCameraClear(WINGS_INTRO, openTownGround, 40, scale, WINGS_POSE);
  for (const [name, plan] of Object.entries(WING_CINEMATICS)) assertCameraClear(plan, name === 'fly' ? openTownGround : townGround, 30, scale, WINGS_POSE);
});

test('airfield: work, a bicycle, a flight alone, and the licence; twice', () => {
  const b = open(2), neil = b.find('Neil'), pilot = b.find('Pilot Neil at the window'), plane = b.find('Yellow plane'), bike = b.find('Bicycle'), card = b.find('Pilot licence');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.film(WINGS_TIME(1)); assert.ok(b.find('Broom').visible && neil.position.x < -14, 'sweeping before the shop');
    b.film(WINGS_TIME(3.5) - WINGS_TIME(1)); assert.ok(neil.position.distanceTo(bike.position) < .05 && !b.find('Broom').visible, 'on the bicycle');
    b.film(WINGS_TIME(7.8) - WINGS_TIME(3.5)); assert.ok(pilot.visible && !neil.visible && plane.position.y > 4, 'up in the air');
    b.film(WINGS_TIME(WS.licence[1]) - WINGS_TIME(7.8)); assert.ok(card.visible && neil.visible && !pilot.visible);
    b.scene.reset(); assert.ok(!card.visible && plane.position.y === 0 && Math.hypot(neil.position.x, neil.position.z) < .02);
    b.scene.reset();
  }
  const from = champAt(0), to = champAt(1); assert.ok(Math.hypot(from.x - to.x, from.z - to.z) < .01);
  b.loader.unload();
});

test('airfield: the bicycle, the plane and the car take turns; nothing leaps, and all is parked again', () => {
  const b = open(2), hero = b.target('neil'), neil = b.find('Neil'), bike = b.find('Bicycle'), plane = b.find('Yellow plane');
  b.scene.watch.start(); assert.equal(hero.cinematic(), null, 'not during the film'); b.scene.reset();
  b.run(WS.settle + 1); const parked = bike.position.clone(), home = plane.position.clone();
  for (const name of [...WING_TRICKS.order, WING_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), WING_CINEMATICS[name]); hero.onTap({});
    let high = 0, rode = 0, step = 0, last = neil.position.clone(); const frames = Math.round(WING_TRICKS[name].end * 60) - 30;
    for (let i = 0; i < frames; i++) { b.scene.update(1 / 60); if (neil.visible) step = Math.max(step, neil.position.distanceTo(last)); last = neil.position.clone(); high = Math.max(high, plane.position.y); rode = Math.max(rode, bike.position.distanceTo(parked)); if (i === 200) assert.equal(hero.cinematic(), null); }
    assert.ok(step < .2, `${name}: ${step.toFixed(2)} a frame`); assert.equal(high > 4, name === 'fly'); assert.equal(rode > 4, name === 'bike');
    b.run(1.2); assert.ok(Math.hypot(neil.position.x, neil.position.z) < .02 && bike.position.distanceTo(parked) < .01 && plane.position.distanceTo(home) < .01);
  }
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`rocket-plane: the cameras clear the hangar, the parked plane and everybody else (scale ${scale})`, () => {
  assertCameraClear(ROCKET_INTRO, openDryGround, 80, scale, ROCKET_POSE);
  for (const plan of Object.values(ROCKET_CINEMATICS)) assertCameraClear(plan, dryGround, 30, scale, ROCKET_POSE);
});

test('rocket-plane: carried up, let go, so high that it gets dark, and home to the lake; twice', () => {
  const b = open(3), neil = b.find('Neil'), pilot = b.find('Rocket Neil at the window'), plane = b.find('Rocket plane'), mother = b.find('Carrier plane'), night = b.find('Night sky');
  let last = rocketAt(0), high = 0;
  for (let t = .05; t <= RS.fly[1]; t += .05) { const at = rocketAt(t); assert.ok(Math.hypot(at.x - last.x, at.y - last.y, at.z - last.z) < 2, `no jump at ${t}`); high = Math.max(high, at.y); last = at; }
  assert.ok(high > 22 && last.y === 0);
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.film(ROCKET_TIME(1.5)); assert.ok(mother.visible && pilot.visible && !neil.visible && mother.position.y - plane.position.y > 1.5, 'under the wing');
    b.film(ROCKET_TIME(6.5) - ROCKET_TIME(1.5)); assert.ok(plane.position.y > 22 && night.material.opacity > .9, 'the sky is dark');
    b.scene.reset(); assert.ok(plane.position.y === 0 && neil.visible && !pilot.visible && !mother.visible && !night.visible);
    assert.ok(Math.hypot(neil.position.x, neil.position.z) < .02);
    b.scene.reset();
  }
  b.loader.unload();
});

test('rocket-plane: the fly-past, the dark sky and the Moon take turns, and all is as before', () => {
  const b = open(3), hero = b.target('neil'), plane = b.find('Rocket plane'), mother = b.find('Carrier plane'), night = b.find('Night sky');
  b.scene.watch.start(); assert.equal(hero.cinematic(), null, 'not during the film'); b.scene.reset();
  b.run(RS.settle + 1); const home = plane.position.clone();
  for (const name of [...ROCKET_TRICKS.order, ROCKET_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), ROCKET_CINEMATICS[name]); hero.onTap({});
    let flew = false, dark = 0; for (let i = 0; i < Math.round(ROCKET_TRICKS[name].end * 10) - 5; i++) { b.run(.1); flew ||= mother.visible; dark = Math.max(dark, night.material.opacity); if (i === 40) assert.equal(hero.cinematic(), null); }
    assert.equal(flew, name === 'carrier'); assert.equal(dark > .9, name === 'sky');
    b.run(1.2); assert.ok(!mother.visible && plane.position.distanceTo(home) < .01 && !night.visible);
  }
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`gemini: the camera glides round the spaceship (scale ${scale})`, () => {
  for (const plan of [GEMINI_INTRO, ...Object.values(GEMINI_CINEMATICS)]) assertCameraClear(plan, () => -20, 40, scale, GEMINI_POSE);
});

test('gemini: the two ships join, spin, and Neil stops them; twice', () => {
  const b = open(4), pair = b.find('Spinning pair'), agena = b.find('Agena');
  for (let t = 0, last = 0; t < GS.settle; t += 1 / 60) { const turn = spinAt(t); assert.ok(turn - last < .09 && turn >= last - 1e-9, `calm at ${t}`); last = turn; }
  assert.ok(Math.abs(spinAt(GS.settle) - Math.PI * 6) < 1e-6);
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.film(GEMINI_TIME(1)); assert.ok(agena.position.x > 5 && pair.rotation.z === 0, 'the stage is still coming');
    b.film(GEMINI_TIME(3.2) - GEMINI_TIME(1)); assert.ok(Math.abs(agena.position.x - 3.1) < .1, 'docked');
    let turned = 0; for (let i = 0; i < 40; i++) { b.film(.1); turned = Math.max(turned, Math.abs(pair.rotation.z)); } assert.ok(turned > 0, 'spinning');
    b.scene.reset(); assert.ok(Math.abs(pair.rotation.z) < 1e-6 && Math.abs(pair.rotation.x) < 1e-6);
    b.scene.reset();
  }
  b.loader.unload();
});

test('gemini: floating, a twirl and the Moon take turns, and everything settles again', () => {
  const b = open(4), hero = b.target('neil'), neil = b.find('Neil'), pair = b.find('Spinning pair');
  b.scene.watch.start(); assert.equal(hero.cinematic(), null, 'not during the film'); b.scene.reset();
  b.run(GS.settle + 1);
  for (const name of [...GEMINI_TRICKS.order, GEMINI_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), GEMINI_CINEMATICS[name]); hero.onTap({});
    let up = 0, turned = 0; for (let i = 0; i < GEMINI_TRICKS[name].end * 10 - 5; i++) { b.run(.1); up = Math.max(up, neil.position.y); turned = Math.max(turned, Math.abs(pair.rotation.z)); if (i === 40) assert.equal(hero.cinematic(), null); }
    assert.equal(up > .3, name === 'float'); assert.equal(turned > 2, name === 'twirl');
    b.run(1.2); assert.ok(Math.abs(neil.position.y) < .01 && Math.abs(pair.rotation.z) < 1e-6);
  }
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`moon-trainer: the cameras clear the hangars, the truck and everybody else (scale ${scale})`, () => {
  assertCameraClear(TRAINER_INTRO, openHouGround, 40, scale, TRAINER_POSE);
  for (const plan of Object.values(TRAINER_CINEMATICS)) assertCameraClear(plan, houGround, 30, scale, TRAINER_POSE);
});

test('moon-trainer: up, tipping, out on the parachute and down safely; twice', () => {
  const b = open(5), neil = b.find('Neil'), pilot = b.find('Trainer Neil at the window'), trainer = b.find('Trainer'), chute = b.find('Parachute'), truck = b.find('Fire truck');
  let last = neilAt(TS.eject);
  for (let t = TS.eject; t <= TS.float[1]; t += .05) { const at = neilAt(t); assert.ok(Math.hypot(at.x - last.x, at.y - last.y, at.z - last.z) < .6, `no jump at ${t}`); last = at; }
  assert.ok(neilAt(TS.float[1]).y === 0 && Math.abs(trainerAt(TS.settle).y) < .3);
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.film(TRAINER_TIME(2.6)); assert.ok(pilot.visible && !neil.visible && trainer.position.y > 2, 'flying');
    b.film(TRAINER_TIME(4.5) - TRAINER_TIME(2.6)); assert.ok(Math.abs(trainer.rotation.z) > .25, 'it tips');
    b.film(TRAINER_TIME(6.5) - TRAINER_TIME(4.5)); assert.ok(neil.visible && !pilot.visible && chute.visible && neil.position.y > 5, 'on the parachute');
    b.scene.reset(); assert.ok(neil.position.y === 0 && Math.hypot(neil.position.x, neil.position.z) < .02 && trainer.position.y === 0);
    b.scene.reset(); assert.ok(truck.position.x > 10 && chute.visible);
  }
  b.loader.unload();
});

test('moon-trainer: Moon hops, the flying cap and the Moon take turns, and Neil ends in the middle', () => {
  const b = open(5), hero = b.target('neil'), neil = b.find('Neil'), cap = b.find('Officer cap');
  b.scene.watch.start(); assert.equal(hero.cinematic(), null, 'not during the film'); b.scene.reset();
  b.run(TS.settle + 1); const home = cap.position.clone();
  for (const name of [...TRAINER_TRICKS.order, TRAINER_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), TRAINER_CINEMATICS[name]); hero.onTap({});
    let up = 0, gone = 0; for (let i = 0; i < TRAINER_TRICKS[name].end * 10 - 5; i++) { b.run(.1); up = Math.max(up, neil.position.y); gone = Math.max(gone, cap.position.distanceTo(home)); if (i === 40) assert.equal(hero.cinematic(), null); }
    assert.equal(up > .6, name === 'hop'); assert.equal(gone > 1, name === 'cap');
    b.run(1.2); assert.ok(Math.abs(neil.position.y) < .01 && Math.hypot(neil.position.x, neil.position.z) < .02 && cap.position.distanceTo(home) < .01);
  }
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`launch: the cameras clear the cars and the watchers (scale ${scale})`, () => {
  for (const plan of [LAUNCH_INTRO, ...Object.values(LAUNCH_CINEMATICS)]) assertCameraClear(plan, openCapeGround, 45, scale, LAUNCH_POSE);
});

test('launch: the crew goes aboard and stays out of sight, the rocket lifts off and keeps flying; twice', () => {
  const b = open(6), neil = b.find('Neil'), rocket = b.find('Moon rocket');
  for (let last = 0, t = 0; t < LS.settle; t += 1 / 60) { const up = rocketHeight(t); assert.ok(up - last < .1 && up >= last); last = up; }
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.film(LAUNCH_TIME(1)); assert.ok(neil.visible && neil.position.x < -3 && rocket.position.y === 1.7, 'walking out, the rocket on its pad');
    b.film(LAUNCH_TIME(LS.board + .1) - LAUNCH_TIME(1)); assert.ok(!neil.visible && !b.find('Buzz').visible && !b.find('Michael').visible);
    b.film(70 - LAUNCH_TIME(LS.board + .1)); assert.ok(!neil.visible && rocket.visible && rocket.position.y > 9, 'still flying');
    b.scene.reset();
  }
});

test('launch: climbing, the cheering shore and the Moon take turns, and the rocket is back in its place', () => {
  const b = open(6), hero = b.target('rocket'), rocket = b.find('Moon rocket');
  b.scene.watch.start(); assert.equal(hero.cinematic(), null, 'not during the film'); b.scene.reset();
  b.run(LS.settle + 1);
  for (const name of [...LAUNCH_TRICKS.order, LAUNCH_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), LAUNCH_CINEMATICS[name]); hero.onTap({});
    let up = 0; for (let i = 0; i < LAUNCH_TRICKS[name].end * 10 - 5; i++) { b.run(.1); up = Math.max(up, rocket.position.y); if (i === 40) assert.equal(hero.cinematic(), null); }
    assert.equal(up > 13, name === 'climb');
    b.run(1.2); assert.ok(Math.abs(rocket.position.y - 10.7) < .3 && !b.find('Neil').visible);
  }
});

for (const scale of [1, PORTRAIT_SCALE]) test(`eagle: the cameras clear the boulders (scale ${scale})`, () => {
  for (const plan of [EAGLE_INTRO, ...Object.values(EAGLE_CINEMATICS)]) assertCameraClear(plan, openEagleGround, 30, scale, EAGLE_POSE);
});

test('eagle: the lander glides over the boulders and comes down on the smooth place; twice', () => {
  const b = open(7), eagle = b.find('Eagle');
  for (let last = eagleAt(0), t = 0; t < ES.settle; t += 1 / 60) { const at = eagleAt(t); assert.ok(Math.hypot(at.x - last.x, at.y - last.y, at.z - last.z) < .15 && at.y >= -.001); assert.ok(at.y > openEagleGround(at.x, at.z)  - .01 || Math.hypot(at.x, at.z) < 1); last = at; }
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.film(EAGLE_TIME(1)); assert.ok(eagle.position.x < -8 && eagle.position.y > 6);
    b.film(70 - EAGLE_TIME(1)); assert.ok(Math.hypot(eagle.position.x, eagle.position.z) < .02 && Math.abs(eagle.position.y) < .02);
    b.scene.reset();
  }
  b.loader.unload();
});

test('eagle: a puff, Columbia and the Earth take turns', () => {
  const b = open(7), hero = b.target('eagle');
  b.scene.watch.start(); assert.equal(hero.cinematic(), null, 'not during the film'); b.scene.reset();
  b.run(ES.settle + 1);
  for (const name of [...EAGLE_TRICKS.order, EAGLE_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), EAGLE_CINEMATICS[name]); hero.onTap({});
    b.run(1); assert.equal(hero.cinematic(), null);
    b.run(EAGLE_TRICKS[name].end);
  }
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`first-step: the cameras clear the gear on the Moon (scale ${scale})`, () => {
  for (const plan of [STEP_INTRO, ...Object.values(STEP_CINEMATICS)]) assertCameraClear(plan, openStepGround, 30, scale, STEP_POSE);
});

test('first-step: Neil climbs down, steps into the dust and walks out; twice', () => {
  const b = open(8), neil = b.find('Neil');
  for (let last = stepAt(0), t = 0; t < FS.settle; t += 1 / 60) { const at = stepAt(t); assert.ok(Math.hypot(at.x - last.x, at.y - last.y, at.z - last.z) < .1 && at.y >= -.001, `at ${t}`); last = at; }
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.film(FIRST_STEP_TIME(1)); assert.ok(neil.position.y > 1.9);
    b.film(70 - FIRST_STEP_TIME(1)); assert.ok(Math.hypot(neil.position.x, neil.position.z) < .02 && Math.abs(neil.position.y) < .02);
    b.scene.reset();
  }
  b.loader.unload();
});

test('first-step: the hops, the flag and the Earth take turns', () => {
  const b = open(8), hero = b.target('neil'), neil = b.find('Neil');
  b.scene.watch.start(); assert.equal(hero.cinematic(), null, 'not during the film'); b.scene.reset();
  b.run(FS.settle + 1);
  for (const name of [...STEP_TRICKS.order, STEP_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), STEP_CINEMATICS[name]); hero.onTap({});
    b.run(STEP_TRICKS[name].end + 1); assert.ok(Math.hypot(neil.position.x, neil.position.z) < .02 && Math.abs(neil.position.y) < .02);
  }
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`farm: the cameras clear the yard (scale ${scale})`, () => {
  for (const plan of [FARM_INTRO, ...Object.values(FARM_CINEMATICS)]) assertCameraClear(plan, openFarmGround, 30, scale, FARM_POSE);
});

test('farm: Neil walks to his students and the paper plane flies a loop back to him; twice', () => {
  const b = open(9), neil = b.find('Neil'), plane = b.find('Paper plane');
  for (let last = planeAt(0), u = 0; u <= 1; u += 1 / 240) { const at = planeAt(u); assert.ok(Math.hypot(at.x - last.x, at.y - last.y, at.z - last.z) < .2); last = at; }
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.film(FARM_TIME(1)); assert.ok(neil.position.z < -5);
    b.film(FARM_TIME(7) - FARM_TIME(1)); assert.ok(plane.position.y > 2.5);
    b.film(70 - FARM_TIME(7)); assert.ok(Math.hypot(neil.position.x, neil.position.z) < .02 && Math.abs(plane.position.x - planeAt(0).x) < .02);
    b.scene.reset();
  }
  b.loader.unload();
});

test('farm: the plane, the story and the fireflies take turns', () => {
  const b = open(9), hero = b.target('neil');
  b.scene.watch.start(); assert.equal(hero.cinematic(), null, 'not during the film'); b.scene.reset();
  b.run(HS.settle + 1);
  for (const name of [...FARM_TRICKS.order, FARM_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), FARM_CINEMATICS[name]); hero.onTap({});
    b.run(1); assert.equal(hero.cinematic(), null);
    b.run(FARM_TRICKS[name].end);
  }
  b.loader.unload();
});


test('Armstrong first flight and model planes Watch integration', () => {
  for (const index of [0, 1]) {
    const b = open(index), film = b.scene.watch, hero = b.target('neil');
    assert.equal(film.duration, 70);
    assert.equal(film.playing, false);
    assert.equal(film.shots.length, 7);
    assert.equal(film.captionTimes.length, 7);
    assert.ok(hero.cinematic());
    film.start();
    assert.equal(film.playing, true);
    assert.equal(hero.cinematic(), null);
    b.scene.reset();
    assert.equal(film.playing, false);
    assert.ok(hero.cinematic());
    b.loader.unload();
  }
});

 test('Armstrong wings and rocket Watch integration', () => {
  for (const index of [2, 3]) {
    const b = open(index), hero = b.target('neil');
    assert.equal(b.scene.intro, undefined); assert.equal(b.scene.watch.duration, 70);
    assert.equal(b.scene.watch.shots.length, 7); assert.ok(hero.cinematic());
    b.scene.watch.start(); assert.equal(hero.cinematic(), null);
    b.scene.reset(); assert.ok(hero.cinematic());
    b.loader.unload();
  }
});

 test('Armstrong Gemini and trainer Watch integration', () => {
  for (const index of [4, 5]) {
    const b = open(index), hero = b.target('neil');
    assert.equal(b.scene.intro, undefined); assert.equal(b.scene.watch.duration, 70);
    assert.equal(b.scene.watch.shots.length, 7); assert.ok(hero.cinematic());
    b.scene.watch.start(); assert.equal(hero.cinematic(), null);
    b.scene.reset(); assert.ok(hero.cinematic());
    b.loader.unload();
  }
});

 test('Armstrong launch and Eagle Watch integration', () => {
  for (const [index, id] of [[6, 'rocket'], [7, 'eagle']]) {
    const b = open(index), hero = b.target(id);
    assert.equal(b.scene.intro, undefined); assert.equal(b.scene.watch.duration, 70);
    assert.equal(b.scene.watch.shots.length, 7); assert.ok(hero.cinematic());
    b.scene.watch.start(); assert.equal(hero.cinematic(), null);
    b.scene.reset(); assert.ok(hero.cinematic());
    b.loader.unload();
  }
});

 test('Armstrong first step and farm Watch integration', () => {
  for (const index of [8, 9]) {
    const b = open(index), hero = b.target('neil');
    assert.equal(b.scene.intro, undefined); assert.equal(b.scene.watch.duration, 70);
    assert.equal(b.scene.watch.shots.length, 7); assert.ok(hero.cinematic());
    b.scene.watch.start(); assert.equal(hero.cinematic(), null);
    b.scene.reset(); assert.ok(hero.cinematic());
    b.loader.unload();
  }
});
