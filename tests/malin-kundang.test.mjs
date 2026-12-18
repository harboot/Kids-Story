import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { adaptStoryFraming } from '../core/story-framing.js';
import { STORY_SCENE } from '../core/story-scene.js';
import story from '../stories/malin-kundang/index.js';
import { PROMISE_INTRO, PROMISE_POSE, PROMISE_STEPS, GOODBYE_CINEMATIC, promiseGround } from '../stories/malin-kundang/promise-scene.js';
import { RANTAU_INTRO, RANTAU_POSE, RANTAU_STEPS, GREET_CINEMATIC, rantauGround } from '../stories/malin-kundang/rantau-scene.js';
import { WAITING_INTRO, WAITING_POSE, WAITING_STEPS, LOOK_CINEMATIC, waitingGround } from '../stories/malin-kundang/waiting-scene.js';
import { TEARS_INTRO, TEARS_POSE, TEARS_STEPS, PRAYER_CINEMATIC, tearsGround } from '../stories/malin-kundang/tears-scene.js';
import { FAREWELL_INTRO, FAREWELL_POSE, WAVE_CINEMATIC, farewellGround } from '../stories/malin-kundang/farewell-scene.js';
import { DENIAL_INTRO, DENIAL_POSE, denialGround } from '../stories/malin-kundang/denial-scene.js';
import { STONE_INTRO, STONE_POSE, stoneGround } from '../stories/malin-kundang/stone-scene.js';
import { RETURN_INTRO, RETURN_POSE, returnGround } from '../stories/malin-kundang/return-scene.js';
import { assertCameraClear, buildScene, checkMergeSafety, checkScaleAndTempo, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

const at = id => story.load().sceneFactories.findIndex(entry => entry.id === id);

for (const scale of [1, PORTRAIT_SCALE]) test(`farewell camera clears the village at scale ${scale}`, () => {
  assertCameraClear(FAREWELL_INTRO, farewellGround, 30, scale, FAREWELL_POSE);
});
checkScaleAndTempo(story, { scenery: /^(fish-basket|juggling-coconuts|singing-shells|dancing-sandals|puffer-barrel|gull-hat|hiccup-bell|sailboat|cargo-pulley|rope-basket|trading-ship|jetty-lantern|octopus-jar|runaway-broom|sleepy-buoy|hermit-teapot|starfish-wheel|sneezing-chest|tide-pool|yard-hen|fish-line|banana-plant|spice-crates|lantern-string|cloth-stall|sea-gulls|rock-crab|passing-boat|storm-clouds|far-ship|storm-palm)$/ });
checkMergeSafety(story);

test('Malin boards and sails away, and replay returns him to shore', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, at('farewell'));
  const boat = scene.scene.getObjectByName('Malin’s wooden sailing boat');
  const malin = scene.scene.getObjectByName('Malin');
  assert.equal(malin.parent, scene.scene);
  assert.equal(scene.scene.getObjectByName('Timber jetty').visible, false, 'the boat leaves from the beach, not the jetty');
  const start = boat.position.clone();
  for (let frame = 0; frame < 60 * 14; frame++) scene.update(1 / 60);
  assert.equal(malin.parent, boat);
  assert.ok(boat.position.distanceTo(start) > 4);
  scene.scene.updateMatrixWorld(true);
  const doors = scene.scene.getObjectsByProperty('name', 'House entrance');
  assert.equal(doors.length, 7);
  for (const door of doors) {
    assert.ok(new THREE.Box3().setFromObject(door).getSize(new THREE.Vector3()).y > 1.85);
  }
  scene.reset();
  assert.equal(malin.parent, scene.scene);
  loader.unload();
});

test('the beach stays clear of buildings and the waves run onto the sand before retreating', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, at('farewell'));
  scene.scene.updateMatrixWorld(true);
  for (const name of ['Rumah gadang', 'Rangkiang']) {
    for (const building of scene.scene.getObjectsByProperty('name', name)) {
      assert.ok(new THREE.Box3().setFromObject(building).max.z < -2.3, 'house and stairs are set back from the beach');
    }
  }
  const wave = scene.scene.getObjectByName('Breaking shore wave');
  const crestAtCenter = () => wave.geometry.attributes.position.getZ(88 * 4 + 1);
  const offshore = crestAtCenter();
  for (let frame = 0; frame < 156; frame++) scene.update(1 / 60);
  const onshore = crestAtCenter();
  for (let frame = 0; frame < 144; frame++) scene.update(1 / 60);
  assert.ok(offshore > 1.5 && onshore < 1.5);
  assert.ok(crestAtCenter() > onshore + 2);
  loader.unload();
});

for (const aspect of [16 / 9, 9 / 16]) test(`return camera clears the ship at aspect ratio ${aspect}`, () => {
  const { distanceScale } = adaptStoryFraming({ ...STORY_SCENE.framing, ...RETURN_POSE.framing }, aspect);
  assertCameraClear(RETURN_INTRO, returnGround, 43, distanceScale, RETURN_POSE);
});

test('the trading ship moors, the passengers reach shore, and the fisher heads inland', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, at('return'));
  const ship = scene.scene.getObjectByName('Wooden trading ship');
  const ramp = scene.scene.getObjectByName('Ship gangplank');
  const malin = scene.scene.getObjectByName('Malin');
  const wife = scene.scene.getObjectByName('Malin’s wife');
  const fisher = scene.scene.getObjectByName('Fisher');
  const start = ship.position.clone();
  assert.equal(ramp.visible, false);
  for (let frame = 0; frame < 840; frame++) scene.update(1 / 60);
  assert.ok(ship.position.distanceTo(start) > 5);
  assert.ok(ramp.visible);
  assert.equal(malin.position.y, 0);
  assert.equal(wife.position.y, 0);
  assert.ok(fisher.position.z < -4.9);
  const crate = scene.scene.getObjectByName('Suspended cargo crate');
  const rest = crate.position.y;
  scene.tapTargets.find(t => t.id === 'cargo-pulley').onTap();
  for (let frame = 0; frame < 72; frame++) scene.update(1 / 60);
  assert.ok(crate.position.y < rest - .65);
  scene.reset();
  assert.equal(ramp.visible, false);
  assert.equal(crate.position.y, rest);
  loader.unload();
});

for (const aspect of [16 / 9, 9 / 16]) test(`denial camera clears the village and jetty at aspect ratio ${aspect}`, () => {
  const { distanceScale } = adaptStoryFraming({ ...STORY_SCENE.framing, ...DENIAL_POSE.framing }, aspect);
  assertCameraClear(DENIAL_INTRO, denialGround, 37, distanceScale, DENIAL_POSE);
});

test('Mother reaches Malin, he walks back up to his ship, and the lantern can be toggled and reset', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, at('denial'));
  const ship = scene.scene.getObjectByName('Wooden trading ship');
  const mother = scene.scene.getObjectByName('Ibu');
  const malin = scene.scene.getObjectByName('Malin');
  const ramp = scene.scene.getObjectByName('Ship gangplank');
  const lamp = scene.tapTargets.find(target => target.id === 'jetty-lantern');
  const glass = scene.scene.getObjectByName('Lantern glass');
  const start = ship.position.clone();
  const advance = frames => { for (let frame = 0; frame < frames; frame++) scene.update(1 / 60); };
  advance(285);
  assert.ok(mother.position.z > -.65);
  assert.equal(malin.position.y, 0);
  advance(555);
  assert.ok(malin.position.y > 1, 'Malin is back on deck');
  assert.ok(mother.position.z < 0);
  assert.ok(ramp.visible);
  assert.deepEqual(ship.position.toArray(), start.toArray(), 'the ship sails in the next scene');
  lamp.onTap();
  advance(1);
  assert.ok(glass.material.emissiveIntensity > 1);
  lamp.onTap();
  advance(1);
  assert.equal(glass.material.emissiveIntensity, 0);
  scene.reset();
  assert.ok(mother.position.z <= -5);
  assert.equal(malin.position.y, 0);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`stone finale camera clears the wreck at scale ${scale}`, () => {
  assertCameraClear(STONE_INTRO, stoneGround, 44, scale, STONE_POSE);
});

test('the storm ends with Malin kneeling in stone and the finale can replay', () => {
  const factories = story.load().sceneFactories;
  assert.equal(factories.at(-1).id, 'full-story');
  const { loader, scene } = buildScene(factories, at('stone'));
  const rain = scene.scene.getObjectByName('Storm rain');
  const malin = scene.scene.getObjectByName('Malin');
  const foam = scene.scene.getObjectByName('Wave around the statue');
  const crab = scene.scene.getObjectByName('Tide pool crab');
  const knee = malin.getObjectByName('leftKnee');
  const materials = new Set();
  malin.traverse(part => {
    if (part.isMesh && part.material.visible && part.material.color) materials.add(part.material);
  });
  const colors = [...materials].map(material => material.color.getHex());
  const advance = frames => { for (let frame = 0; frame < frames; frame++) scene.update(1 / 60); };

  assert.ok(rain.visible);
  advance(8 * 60);
  assert.ok(knee.rotation.x > 1.2);
  const changing = [...materials].map(material => material.color.getHex());
  assert.ok(changing.some((color, i) => color !== colors[i]));
  assert.ok(changing.some((color, i) => color === colors[i]));
  advance(6 * 60);
  assert.equal(rain.visible, false);
  assert.ok([...materials].every(material => material.color.getHSL({}).s < .08));
  assert.equal(foam.visible, false);
  scene.tapTargets.find(target => target.id === 'adult').onTap();
  scene.tapTargets.find(target => target.id === 'tide-pool').onTap();
  advance(40);
  assert.equal(foam.visible, true);
  assert.equal(crab.visible, false);
  scene.reset();
  assert.equal(foam.visible, false);
  assert.equal(rain.visible, true);
  assert.deepEqual([...materials].map(material => material.color.getHex()), colors);
  loader.unload();
});

const fixedCameraPositions = [['farewell', [-3.5, 1.57, 2.89]], ['return', [3.19, 1.7, -3.21]], ['denial', [3.98, 1.7, -6.57]]];
for (const [index, [id, position]] of fixedCameraPositions.entries()) test(`${id} turns fully and looks up from the selected spot`, () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, at(id));
  const orbit = createSceneOrbit(scene.config);
  assert.equal(orbit.turnLimit, null);
  for (const aspect of [16 / 9, 9 / 16, 9 / 20]) {
    const { distanceScale } = adaptStoryFraming(scene.config.framing, aspect);
    assert.equal(distanceScale, 1);
    orbit.setDistanceScale(distanceScale);
    orbit.reset();
    const start = orbit.pose();
    assert.ok(new THREE.Vector3(...start.position).distanceTo(new THREE.Vector3(...position)) < 1e-8);
    if (index === 0) assert.ok(start.target[2] < start.position[2], 'starts facing the beach');
    for (let i = 0; i < 4; i++) {
      orbit.nudge(Math.PI / 2);
      assert.deepEqual(orbit.pose().position, start.position);
    }
    assert.deepEqual(orbit.pose().target, start.target);
    orbit.drag(0, 100, 25, 100);
    const raised = orbit.pose();
    assert.deepEqual(raised.position, start.position);
    const direction = new THREE.Vector3(...raised.target).sub(new THREE.Vector3(...raised.position)).normalize();
    assert.ok(direction.y > .95, 'looks up at 75 degrees');
  }
  loader.unload();
});

test('Ibu has white hair in every scene she is in', () => {
  for (const [index] of story.load().sceneFactories.entries()) {
    if (story.scenes[index].kind === 'reading') continue;
    if (['rantau', 'return'].includes(story.scenes[index].id)) continue; // Ibu is not there when Malin lands
    const { loader, scene } = buildScene(story.load().sceneFactories, index);
    const mother = scene.scene.getObjectByName('Ibu');
    assert.ok(mother, `Ibu is present in Scene ${index + 1}`);
    let hasWhiteHair = false;
    mother.traverse(object => { if (object.material?.color?.getHex() === 0xf2f0e8) hasWhiteHair = true; });
    assert.ok(hasWhiteHair, `Ibu has white hair in Scene ${index + 1}`);
    loader.unload();
  }
});

test('the stone finale orbits the statue from a low position on the stern side', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, at('stone'));
  for (let frame = 0; frame < 840; frame++) scene.update(1 / 60);
  const malin = scene.scene.getObjectByName('Malin');
  const ship = scene.scene.getObjectByName('Wooden trading ship');
  scene.scene.updateMatrixWorld(true);
  const orbit = createSceneOrbit(scene.config);
  assert.equal(orbit.turnLimit, null);
  for (const scale of [1, PORTRAIT_SCALE]) {
    orbit.setDistanceScale(scale);
    orbit.reset();
    const start = orbit.pose();
    const startPosition = new THREE.Vector3(...start.position);
    assert.ok(ship.worldToLocal(startPosition.clone()).x < -3);
    assert.ok(Math.hypot(start.position[0] - start.target[0], start.position[2] - start.target[2]) < 7);
    assert.ok(start.position[1] < 2.6);
    for (let degrees = 10; degrees <= 360; degrees += 10) {
      orbit.reset();
      orbit.nudge(degrees * Math.PI / 180);
      const pose = orbit.pose();
      const eye = new THREE.Vector3(...pose.position);
      const target = new THREE.Vector3(...pose.target);
      assert.ok(Math.abs(orbit.angle - degrees % 360 * Math.PI / 180) < 1e-8);
      assert.equal(target.x, malin.position.x);
      assert.equal(target.z, malin.position.z);
      assert.equal(eye.distanceTo(startPosition) < 1e-8, degrees === 360);
      const ray = new THREE.Raycaster(eye, target.clone().sub(eye).normalize(), 0, eye.distanceTo(target));
      assert.equal(ray.intersectObject(ship, true).length, 0, `ship never blocks the statue (${degrees}°, scale ${scale})`);
    }
  }
  loader.unload();
});

for (const aspect of [16 / 9, 9 / 16]) test(`promise camera clears the stilt house at aspect ratio ${aspect}`, () => {
  const { distanceScale } = adaptStoryFraming({ ...STORY_SCENE.framing, ...PROMISE_POSE.framing }, aspect);
  assertCameraClear(PROMISE_INTRO, promiseGround, 30, distanceScale, PROMISE_POSE);
  assertCameraClear(GOODBYE_CINEMATIC, promiseGround, 30, distanceScale, PROMISE_POSE);
});

test('Malin comes out of the door, kisses Ibu’s hand, takes the parcel and walks off toward the sea', () => {
  const factories = story.load().sceneFactories;
  assert.equal(factories[0].id, 'promise');
  const { loader, scene } = buildScene(factories, 0);
  const malin = scene.scene.getObjectByName('Malin');
  const mother = scene.scene.getObjectByName('Ibu');
  const door = scene.scene.getObjectByName('House door');
  const parcel = scene.scene.getObjectByName('Rice parcel in a banana leaf');
  const advance = seconds => { for (let frame = 0; frame < Math.round(seconds * 60); frame++) scene.update(1 / 60); };
  const gap = () => Math.hypot(malin.position.x - mother.position.x, malin.position.z - mother.position.z);
  assert.ok(malin.position.y > 1, 'starts in the house');
  assert.equal(door.rotation.y, 0, 'the door starts closed');
  assert.ok(parcel.position.distanceTo(mother.position) < 1.4, 'Ibu holds the parcel');
  advance(PROMISE_STEPS.door[1]);
  assert.ok(door.rotation.y > 1.4, 'the door opens');
  advance(PROMISE_STEPS.stairs[1] - PROMISE_STEPS.door[1] + .1);
  assert.equal(malin.position.y, 0);
  assert.ok(gap() < 1.2);
  const facing = new THREE.Vector3(Math.sin(mother.rotation.y), 0, Math.cos(mother.rotation.y));
  assert.ok(facing.dot(malin.position.clone().sub(mother.position).setY(0).normalize()) > .9, 'Ibu looks at Malin');
  advance(PROMISE_STEPS.settle - PROMISE_STEPS.stairs[1]);
  scene.scene.updateMatrixWorld(true);
  const hand = new THREE.Vector3();
  malin.getObjectByName('rightWrist').getWorldPosition(hand);
  assert.ok(parcel.position.distanceTo(hand) < .15, 'Malin keeps the parcel');
  assert.ok(gap() > 2.2, 'Malin has set off down the path');
  assert.ok(malin.position.z > 3, 'toward the sea');
  const ibu = scene.tapTargets.find(target => target.id === 'mother');
  assert.ok(ibu.cinematic());
  assert.equal(ibu.onTap(), 'story');
  assert.equal(ibu.onTap(), 'reaction');
  scene.reset();
  assert.ok(malin.position.y > 1);
  assert.equal(door.rotation.y, 0);
  loader.unload();
});

for (const aspect of [16 / 9, 9 / 16]) test(`rantau camera clears the port and the ship at aspect ratio ${aspect}`, () => {
  const { distanceScale } = adaptStoryFraming({ ...STORY_SCENE.framing, ...RANTAU_POSE.framing }, aspect);
  assertCameraClear(RANTAU_INTRO, rantauGround, 30, distanceScale, RANTAU_POSE);
  assertCameraClear(GREET_CINEMATIC, rantauGround, 30, distanceScale, RANTAU_POSE);
});

test('Malin walks down from his ship and meets his wife on the quay', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, at('rantau'));
  const malin = scene.scene.getObjectByName('Malin');
  const wife = scene.scene.getObjectByName('Malin’s wife');
  assert.equal(scene.scene.getObjectByName('Ibu'), undefined);
  assert.ok(malin.position.y > 1, 'starts on the deck');
  const advance = seconds => { for (let frame = 0; frame < Math.round(seconds * 60); frame++) scene.update(1 / 60); };
  advance(RANTAU_STEPS.settle + .2);
  assert.equal(malin.position.y, 0);
  assert.ok(Math.hypot(malin.position.x - wife.position.x, malin.position.z - wife.position.z) < 1.2);
  const lady = scene.tapTargets.find(target => target.id === 'wife');
  assert.ok(lady.cinematic());
  assert.equal(lady.onTap(), 'story');
  scene.reset();
  assert.ok(malin.position.y > 1);
  loader.unload();
});

for (const aspect of [16 / 9, 9 / 16]) test(`waiting camera clears the headland at aspect ratio ${aspect}`, () => {
  const { distanceScale } = adaptStoryFraming({ ...STORY_SCENE.framing, ...WAITING_POSE.framing }, aspect);
  assertCameraClear(WAITING_INTRO, waitingGround, 30, distanceScale, WAITING_POSE);
  assertCameraClear(LOOK_CINEMATIC, waitingGround, 30, distanceScale, WAITING_POSE);
});

test('Ibu walks out to the headland and watches a sail that is not Malin’s', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, at('waiting'));
  const mother = scene.scene.getObjectByName('Ibu');
  const boat = scene.scene.getObjectByName('Passing fishing boat');
  const sun = scene.scene.getObjectByName('Evening sun');
  const start = mother.position.clone(), sunStart = sun.position.y, boatStart = boat.position.x;
  const advance = seconds => { for (let frame = 0; frame < Math.round(seconds * 60); frame++) scene.update(1 / 60); };
  advance(WAITING_STEPS.settle + .2);
  assert.ok(mother.position.z > 3, 'she reaches the edge of the headland');
  assert.ok(mother.position.distanceTo(start) > 6);
  assert.ok(boat.position.x < boatStart - 15, 'the sail goes by');
  assert.ok(sun.position.y < sunStart - 1, 'the sun sets');
  const ibu = scene.tapTargets.find(target => target.id === 'mother');
  assert.ok(ibu.cinematic());
  assert.equal(ibu.onTap(), 'story');
  scene.reset();
  assert.deepEqual(mother.position.toArray(), start.toArray());
  loader.unload();
});

for (const aspect of [16 / 9, 9 / 16]) test(`tears camera clears the stormy headland at aspect ratio ${aspect}`, () => {
  const { distanceScale } = adaptStoryFraming({ ...STORY_SCENE.framing, ...TEARS_POSE.framing }, aspect);
  assertCameraClear(TEARS_INTRO, tearsGround, 30, distanceScale, TEARS_POSE);
  assertCameraClear(PRAYER_CINEMATIC, tearsGround, 30, distanceScale, TEARS_POSE);
});

test('Ibu kneels and prays while the storm gathers and catches the ship', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, at('tears'));
  const mother = scene.scene.getObjectByName('Ibu');
  const ship = scene.scene.getObjectByName('Malin’s ship far at sea');
  const rain = scene.scene.getObjectByName('Storm rain');
  const knee = mother.getObjectByName('leftKnee');
  const shipStart = ship.position.clone(), sky = scene.scene.background.clone();
  const advance = seconds => { for (let frame = 0; frame < Math.round(seconds * 60); frame++) scene.update(1 / 60); };
  assert.equal(rain.visible, false);
  advance(TEARS_STEPS.settle + .2);
  assert.ok(knee.rotation.x > 1.2, 'she kneels');
  assert.ok(rain.visible);
  assert.ok(ship.position.distanceTo(shipStart) > 10, 'the ship sails away');
  assert.ok(scene.scene.background.getHSL({}).l < sky.getHSL({}).l, 'the sky darkens');
  const ibu = scene.tapTargets.find(target => target.id === 'mother');
  assert.ok(ibu.cinematic());
  assert.equal(ibu.onTap(), 'story');
  scene.reset();
  assert.equal(rain.visible, false);
  loader.unload();
});

for (const aspect of [16 / 9, 9 / 16]) test(`farewell wave-again moment clears the beach at aspect ratio ${aspect}`, () => {
  const { distanceScale } = adaptStoryFraming({ ...STORY_SCENE.framing, ...FAREWELL_POSE.framing }, aspect);
  assertCameraClear(WAVE_CINEMATIC, farewellGround, 30, distanceScale, FAREWELL_POSE);
});

test('tapping Ibu on the beach replays the wave with a close-up, every other tap', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, at('farewell'));
  const ibu = scene.tapTargets.find(target => target.id === 'mother');
  assert.equal(ibu.cinematic(), null, 'not during the opening');
  for (let frame = 0; frame < 12 * 60; frame++) scene.update(1 / 60);
  assert.ok(ibu.cinematic());
  assert.equal(ibu.onTap(), 'story');
  for (let frame = 0; frame < 5 * 60; frame++) scene.update(1 / 60);
  assert.equal(ibu.onTap(), 'reaction');
  assert.equal(ibu.onTap(), 'story');
  loader.unload();
});
