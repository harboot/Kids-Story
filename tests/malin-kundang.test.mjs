import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { adaptStoryFraming } from '../core/story-framing.js';
import story from '../stories/malin-kundang/index.js';
import { FAREWELL_INTRO, FAREWELL_POSE, farewellGround } from '../stories/malin-kundang/farewell-scene.js';
import { DENIAL_INTRO, DENIAL_POSE, denialGround } from '../stories/malin-kundang/denial-scene.js';
import { STONE_INTRO, STONE_POSE, stoneGround } from '../stories/malin-kundang/stone-scene.js';
import { RETURN_INTRO, RETURN_POSE, returnGround } from '../stories/malin-kundang/return-scene.js';
import { assertCameraClear, buildScene, checkMergeSafety, checkScaleAndTempo, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

for (const scale of [1, PORTRAIT_SCALE]) test(`farewell camera clears the village at scale ${scale}`, () => {
  assertCameraClear(FAREWELL_INTRO, farewellGround, 30, scale, FAREWELL_POSE);
});
checkScaleAndTempo(story, { scenery: /^(fish-basket|juggling-coconuts|singing-shells|dancing-sandals|puffer-barrel|gull-hat|hiccup-bell|sailboat|cargo-pulley|rope-basket|trading-ship|jetty-lantern|octopus-jar|runaway-broom|sleepy-buoy|hermit-teapot|starfish-wheel|sneezing-chest|tide-pool)$/ });
checkMergeSafety(story);

test('Malin boards and sails away, and replay returns him to shore', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 0);
  const boat = scene.scene.getObjectByName('Malin’s wooden sailing boat');
  const malin = scene.scene.getObjectByName('Malin');
  assert.equal(malin.parent, scene.scene);
  const start = boat.position.clone();
  for (let frame = 0; frame < 60 * 14; frame++) scene.update(1 / 60);
  assert.equal(malin.parent, boat);
  assert.ok(boat.position.distanceTo(start) > 4);
  for (const aspect of [16 / 9, 9 / 16]) {
    const { framing, distanceScale } = adaptStoryFraming(scene.config.framing, aspect);
    const orbit = createSceneOrbit(scene.config);
    orbit.setDistanceScale(distanceScale);
    const { position, target } = orbit.pose();
    const camera = new THREE.PerspectiveCamera(framing.verticalFov, aspect, .1, 90);
    camera.position.fromArray(position);
    camera.lookAt(...target);
    camera.updateMatrixWorld(true);
    for (const point of [[-1.53, 1.1, 0], [-2.74, .45, 0], [.53, 2.88, 0]]) {
      const { x, y } = boat.localToWorld(new THREE.Vector3(...point)).project(camera);
      assert.ok(Math.abs(x) < 1 && Math.abs(y) < 1, 'Malin, stern and sail remain on screen after departure');
    }
  }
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
  const { loader, scene } = buildScene(story.load().sceneFactories, 0);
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

for (const scale of [1, PORTRAIT_SCALE]) test(`return camera clears the ship at scale ${scale}`, () => {
  assertCameraClear(RETURN_INTRO, returnGround, 43, scale, RETURN_POSE);
});

test('the trading ship moors, the passengers reach shore, and the fisher heads inland', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 1);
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

for (const scale of [1, PORTRAIT_SCALE]) test(`denial camera clears the village and jetty at scale ${scale}`, () => {
  assertCameraClear(DENIAL_INTRO, denialGround, 37, scale, DENIAL_POSE);
});

test('Mother reaches the shore, the ship leaves, and the lantern can be toggled and reset', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 2);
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
  assert.ok(ramp.visible);
  advance(555);
  assert.ok(ship.position.distanceTo(start) > 4.8);
  assert.ok(malin.position.y > 1);
  assert.ok(mother.position.z < 0);
  assert.equal(ramp.visible, false);
  lamp.onTap();
  advance(1);
  assert.ok(glass.material.emissiveIntensity > 1);
  lamp.onTap();
  advance(1);
  assert.equal(glass.material.emissiveIntensity, 0);
  scene.reset();
  assert.deepEqual(ship.position.toArray(), start.toArray());
  assert.ok(mother.position.z <= -5);
  assert.ok(ramp.visible);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`stone finale camera clears the wreck at scale ${scale}`, () => {
  assertCameraClear(STONE_INTRO, stoneGround, 44, scale, STONE_POSE);
});

test('the storm ends with Malin kneeling in stone and the finale can replay', () => {
  const factories = story.load().sceneFactories;
  assert.equal(factories.length, 4);
  assert.equal(factories.at(-1).id, 'stone');
  const { loader, scene } = buildScene(factories, 3);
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

test('Scene 1 uses a low seaward camera that clamps at 50 degrees on each side', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 0);
  const orbit = createSceneOrbit(scene.config);
  const limit = 50 * Math.PI / 180;
  const { position, target } = orbit.pose();
  assert.deepEqual([target[0], target[2]], [.68, 2.68]);
  assert.ok(Math.abs(Math.hypot(position[0] - target[0], position[2] - target[2]) - 12.8 * .8) < 1e-8);

  assert.equal(orbit.turnLimit, limit);
  for (const scale of [1, PORTRAIT_SCALE]) {
    orbit.setDistanceScale(scale);
    for (const side of [0, -1, 1]) {
      orbit.reset();
      orbit.nudge(side * Math.PI);
      assert.equal(orbit.angle, side === 0 ? 0 : side * limit);
      const { position, target } = orbit.pose();
      assert.ok(position[2] > target[2], 'always looks in from the sea');
      assert.ok((position[1] - target[1]) / Math.hypot(position[0] - target[0], position[2] - target[2]) < .18);
    }
  }
  loader.unload();
});

for (const index of [1, 2]) test(`Scene ${index + 1} pans from a low fixed spot in front of the bow`, () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, index);
  const orbit = createSceneOrbit(scene.config);
  const left = (index === 1 ? 35 : 50) * Math.PI / 180;
  const right = (index === 1 ? 65 : 50) * Math.PI / 180;
  for (const scale of [1, PORTRAIT_SCALE]) {
    orbit.setDistanceScale(scale);
    orbit.reset();
    const start = orbit.pose();
    assert.ok(start.position[0] > 12);
    assert.ok((start.position[1] - start.target[1]) / Math.hypot(start.position[0] - start.target[0], start.position[2] - start.target[2]) < .11);
    for (const side of [-1, 1]) {
      orbit.reset();
      orbit.drag(-side * 1000, 100, -10, 100);
      orbit.update(1 / 60);
      const pose = orbit.pose();
      assert.equal(orbit.angle, side < 0 ? -right : left);
      assert.deepEqual(pose.position, start.position);
      assert.notDeepEqual(pose.target, start.target);
    }
  }
  loader.unload();
});

test('Scene 4 orbits the statue from a low position on the stern side', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 3);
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
