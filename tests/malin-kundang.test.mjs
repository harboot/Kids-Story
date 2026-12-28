import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { adaptStoryFraming } from '../core/story-framing.js';
import { STORY_SCENE } from '../core/story-scene.js';
import { PROMISE_FILM_MAP } from '../stories/malin-kundang/promise-watch.js';
import { FAREWELL_FILM_MAP } from '../stories/malin-kundang/farewell-watch.js';
import { WORK_FILM_MAP } from '../stories/malin-kundang/work-watch.js';
import { RANTAU_FILM_MAP } from '../stories/malin-kundang/rantau-watch.js';
import { WAITING_FILM_MAP } from '../stories/malin-kundang/waiting-watch.js';
import { RETURN_FILM_MAP } from '../stories/malin-kundang/return-watch.js';
import { GIFT_FILM_MAP } from '../stories/malin-kundang/gift-watch.js';
import { DENIAL_FILM_MAP } from '../stories/malin-kundang/denial-watch.js';
import { TEARS_FILM_MAP } from '../stories/malin-kundang/tears-watch.js';
import { STONE_FILM_MAP } from '../stories/malin-kundang/stone-watch.js';
import { createSceneKit } from '../core/scene-kit.js';
import { createVillager } from '../stories/malin-kundang/characters.js';
import { createHomeSet } from '../stories/malin-kundang/home.js';
import { createGadang } from '../stories/malin-kundang/village.js';
import story from '../stories/malin-kundang/index.js';
import { PROMISE_POSE, PROMISE_STEPS, GOODBYE_CINEMATIC, promiseGround } from '../stories/malin-kundang/promise-scene.js';
import { RANTAU_POSE, RANTAU_STEPS, GREET_CINEMATIC, rantauGround } from '../stories/malin-kundang/rantau-scene.js';
import { WAITING_POSE, WAITING_STEPS, LOOK_CINEMATIC, waitingGround } from '../stories/malin-kundang/waiting-scene.js';
import { TEARS_POSE, TEARS_STEPS, PRAYER_CINEMATIC, tearsGround } from '../stories/malin-kundang/tears-scene.js';
import { FAREWELL_POSE, WAVE_CINEMATIC, farewellGround } from '../stories/malin-kundang/farewell-scene.js';
import { DENIAL_POSE, denialGround } from '../stories/malin-kundang/denial-scene.js';
import { STONE_POSE, stoneGround } from '../stories/malin-kundang/stone-scene.js';
import { RETURN_POSE, returnGround } from '../stories/malin-kundang/return-scene.js';
import { WORK_POSE, WORK_STEPS, WORK_LAYOUT, CLIMB, CLIMB_CINEMATIC, workGround } from '../stories/malin-kundang/work-scene.js';
import { GIFT_POSE, GIFT_STEPS, HUG_CINEMATIC, giftGround } from '../stories/malin-kundang/gift-scene.js';
import { assertCameraClear, buildScene, checkMergeSafety, checkScaleAndTempo, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

// Plays a film on until its story reaches `time`.
const watchTo = (scene, clock, map, time) => {
  const i = Math.max(1, map.findIndex(([, story]) => story >= time)), [a, from] = map[i - 1], [b, to] = map[i];
  for (const end = a + (b - a) * (time - from) / (to - from) + .02; clock.t < end; clock.t += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); }
};
const at = id => story.load().sceneFactories.findIndex(entry => entry.id === id);

checkScaleAndTempo(story, { scenery: /^(fish-basket|juggling-coconuts|singing-shells|dancing-sandals|puffer-barrel|gull-hat|hiccup-bell|sailboat|cargo-pulley|rope-basket|trading-ship|jetty-lantern|octopus-jar|runaway-broom|sleepy-buoy|hermit-teapot|starfish-wheel|sneezing-chest|tide-pool|yard-hen|fish-line|banana-plant|spice-crates|lantern-string|cloth-stall|sea-gulls|rock-crab|passing-boat|storm-clouds|far-ship|storm-palm|dolphins|spice-crate|ship-sails|stove|kitchen-cat|food-parcel)$/ });
checkMergeSafety(story);

test('Malin boards and sails away, and replay returns him to shore', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, at('farewell'));
  const boat = scene.scene.getObjectByName('Malin’s wooden sailing boat');
  const malin = scene.scene.getObjectByName('Malin');
  scene.watch.start();
  scene.update(1 / 60);
  assert.equal(malin.parent, scene.scene);
  assert.equal(scene.scene.getObjectByName('Timber jetty').visible, false, 'the boat leaves from the beach, not the jetty');
  const start = boat.position.clone();
  watchTo(scene, { t: 0 }, FAREWELL_FILM_MAP, 11.2);
  assert.equal(malin.parent, boat);
  assert.ok(boat.position.distanceTo(start) > 4);
  scene.scene.updateMatrixWorld(true);
  const doors = scene.scene.getObjectsByProperty('name', 'House entrance');
  assert.equal(doors.length, 7);
  for (const door of doors) {
    assert.ok(new THREE.Box3().setFromObject(door).getSize(new THREE.Vector3()).y > 1.85);
  }
  scene.reset();
  scene.watch.start();
  scene.update(1 / 60);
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

test('the trading ship moors, the passengers reach shore, and the fisher heads inland', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, at('return'));
  const ship = scene.scene.getObjectByName('Wooden trading ship');
  const ramp = scene.scene.getObjectByName('Ship gangplank');
  const malin = scene.scene.getObjectByName('Malin');
  const wife = scene.scene.getObjectByName('Malin’s wife');
  const fisher = scene.scene.getObjectByName('Fisher');
  scene.watch.start();
  scene.update(1 / 60);
  const start = ship.position.clone();
  assert.equal(ramp.visible, false);
  watchTo(scene, { t: 0 }, RETURN_FILM_MAP, 13);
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
  assert.equal(crate.position.y, rest);
  scene.watch.start();
  scene.update(1 / 60);
  assert.equal(ramp.visible, false);
  loader.unload();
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
  scene.watch.start();
  scene.update(1 / 60);
  const clock = { t: 0 };
  watchTo(scene, clock, DENIAL_FILM_MAP, 4.75);
  assert.ok(mother.position.z > -.65);
  assert.equal(malin.position.y, 0);
  watchTo(scene, clock, DENIAL_FILM_MAP, 12.4);
  assert.ok(malin.position.y > 1, 'Malin is back on deck');
  assert.ok(mother.position.z < 0);
  assert.ok(ramp.visible);
  assert.deepEqual(ship.position.toArray(), start.toArray(), 'the ship sails in the next scene');
  scene.reset();
  lamp.onTap();
  advance(1);
  assert.ok(glass.material.emissiveIntensity > 1);
  lamp.onTap();
  advance(1);
  assert.equal(glass.material.emissiveIntensity, 0);
  scene.reset();
  scene.watch.start();
  scene.update(1 / 60);
  assert.ok(mother.position.z <= -5);
  assert.equal(malin.position.y, 0);
  loader.unload();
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
  scene.watch.start();
  scene.update(1 / 60);
  const colors = [...materials].map(material => material.color.getHex());
  const advance = frames => { for (let frame = 0; frame < frames; frame++) scene.update(1 / 60); };
  const clock = { t: 0 };

  assert.ok(rain.visible);
  watchTo(scene, clock, STONE_FILM_MAP, 8);
  assert.ok(knee.rotation.x > 1.2);
  const changing = [...materials].map(material => material.color.getHex());
  assert.ok(changing.some((color, i) => color !== colors[i]));
  assert.ok(changing.some((color, i) => color === colors[i]));
  watchTo(scene, clock, STONE_FILM_MAP, 13.85);
  assert.equal(rain.visible, false);
  assert.ok([...materials].every(material => material.color.getHSL({}).s < .08));
  assert.equal(foam.visible, false);
  scene.reset();
  scene.tapTargets.find(target => target.id === 'adult').onTap();
  scene.tapTargets.find(target => target.id === 'tide-pool').onTap();
  advance(40);
  assert.equal(foam.visible, true);
  assert.equal(crab.visible, false);
  scene.reset();
  scene.watch.start();
  scene.update(1 / 60);
  assert.equal(foam.visible, false);
  assert.equal(rain.visible, true);
  assert.deepEqual([...materials].map(material => material.color.getHex()), colors);
  loader.unload();
});

test('the play camera turns round Malin from close by, with nothing between them', () => {
  const heroes = { waiting: 'Ibu', gift: 'Ibu', tears: 'Ibu' }; // Malin is away from home in these
  for (const [index, { id }] of story.load().sceneFactories.entries()) {
    if (['stone', 'full-story'].includes(id)) continue; // the stone finale has its own test below
    const { loader, scene } = buildScene(story.load().sceneFactories, index);
    for (let frame = 0; frame < 60 * 16; frame++) scene.update(1 / 60);
    scene.scene.updateMatrixWorld(true);
    const hero = scene.scene.getObjectByName(heroes[id] ?? 'Malin'), feet = hero.getWorldPosition(new THREE.Vector3());
    const [x, y, z] = scene.config.target;
    assert.ok(Math.hypot(x - feet.x, z - feet.z) < .15, `${id} looks at the hero`);
    assert.ok(y > feet.y + .6 && y < feet.y + 1.4, `${id} looks at the hero's chest`);
    assert.equal(scene.config.rotateInPlace, false);
    for (const aspect of [16 / 9, 9 / 16, 9 / 20]) assert.equal(adaptStoryFraming(scene.config.framing, aspect).distanceScale, 1);
    const orbit = createSceneOrbit(scene.config);
    assert.equal(orbit.turnLimit, null);
    const isHero = node => { for (let n = node; n; n = n.parent) if (n === hero) return true; return false; };
    const shown = node => { for (let n = node; n; n = n.parent) if (!n.visible) return false; return node.material.visible !== false; };
    for (let step = 0; step < 24; step++) {
      const { position, target } = orbit.pose(), eye = new THREE.Vector3(...position), chest = new THREE.Vector3(...target);
      assert.ok(eye.distanceTo(chest) < 3.6, `${id} stays close at ${step * 15} degrees`);
      if (step === 0) {
        assert.ok(eye.distanceTo(new THREE.Vector3(...scene.config.position)) < 1e-8, `${id} opens on its own pose`);
        const ray = new THREE.Raycaster(eye, chest.clone().sub(eye).normalize(), 0, eye.distanceTo(chest));
        const blocked = ray.intersectObject(scene.scene, true).filter(hit => shown(hit.object) && !isHero(hit.object) && hit.object.name !== 'Storm rain');
        assert.equal(blocked.length, 0, `${id}: ${blocked[0]?.object.name} hides the hero`);
      }
      orbit.nudge(Math.PI / 12);
    }
    loader.unload();
  }
});

test('everyone waves with the right hand, also with a load or while pointing', () => {
  const scene = new THREE.Scene(), kit = createSceneKit(THREE, scene, { flatShading: true });
  for (const id of ['malin', 'adult', 'wife', 'mother', 'fisher', 'vendor', 'captain', 'sailor']) {
    const person = createVillager(THREE, scene, kit, id, 0, 0, 0, () => {});
    const height = name => person.object.getObjectByName(name).getWorldPosition(new THREE.Vector3()).y;
    for (const pose of [{}, { carry: 1 }, { reach: 1 }, { shade: 1 }, { farewell: .7 }]) {
      person.pose(0, { wave: 1, ...pose });
      scene.updateMatrixWorld(true);
      assert.ok(height('rightWrist') > height('rightShoulder'), `${id} raises the right hand (${Object.keys(pose)})`);
      assert.ok(height('leftWrist') < height('leftShoulder'), `${id} keeps the left hand down (${Object.keys(pose)})`);
    }
    // A tap greets with the same hand.
    person.reset();
    person.onTap();
    let left = -9, right = -9;
    for (let frame = 0; frame < 130; frame++) {
      person.pose(1 / 60);
      scene.updateMatrixWorld(true);
      left = Math.max(left, height('leftWrist'));
      right = Math.max(right, height('rightWrist'));
    }
    assert.ok(right > left + .4, `${id} greets with the right hand`);
  }
});

test('the houses have no two faces in one plane (no flicker)', () => {
  for (const kind of ['gadang', 'granary', 'home']) {
    const scene = new THREE.Scene(), kit = createSceneKit(THREE, scene, { flatShading: true });
    const house = kind === 'home' ? createHomeSet(THREE, scene, kit).house : createGadang(THREE, scene, kit, 0, 0, 1, kind === 'granary'), sides = [];
    house.updateMatrixWorld(true);
    // Every upright or level box face, as [axis, sign, height of its plane, the rectangle in it].
    for (const mesh of house.children) {
      if (mesh.geometry !== kit.box) continue;
      const turned = [1, 2, 4, 5, 6, 8].some(i => { const n = mesh.matrix.elements[i] / mesh.scale.getComponent(i >> 2); return Math.abs(n) > .001 && Math.abs(n) < .999; });
      if (turned) continue;
      const { min, max } = new THREE.Box3().setFromObject(mesh);
      ['x', 'y', 'z'].forEach((axis, k) => {
        const [a, b] = ['x', 'y', 'z'].filter(other => other !== axis);
        for (const end of [min, max]) sides.push({ mesh, key: `${k}${end === max}`, at: end[axis], a: [min[a], max[a]], b: [min[b], max[b]] });
      });
    }
    const shared = (p, q) => Math.min(p[1], q[1]) - Math.max(p[0], q[0]);
    for (let i = 0; i < sides.length; i++) for (let j = i + 1; j < sides.length; j++) {
      const p = sides[i], q = sides[j];
      if (p.key !== q.key || p.mesh.material === q.mesh.material || Math.abs(p.at - q.at) > .004) continue;
      if (p.key === '1false') continue; // faces that look down
      assert.ok(shared(p.a, q.a) < .01 || shared(p.b, q.b) < .01, `${kind}: ${p.mesh.material.color.getHexString()} and ${q.mesh.material.color.getHexString()} share a plane at ${p.key} ${p.at.toFixed(3)}, ${p.a.concat(p.b).map(n => n.toFixed(2))} / ${q.a.concat(q.b).map(n => n.toFixed(2))}`);
    }
  }
});

test('Ibu has white hair in every scene she is in', () => {
  for (const [index] of story.load().sceneFactories.entries()) {
    if (story.scenes[index].kind === 'reading') continue;
    if (['work', 'rantau', 'return'].includes(story.scenes[index].id)) continue; // Ibu is not there while Malin is away or when he lands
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
  const clock = { t: 0 };
  const to = time => watchTo(scene, clock, PROMISE_FILM_MAP, time);
  scene.watch.start();
  scene.update(1 / 60);
  const gap = () => Math.hypot(malin.position.x - mother.position.x, malin.position.z - mother.position.z);
  assert.ok(malin.position.y > 1, 'starts in the house');
  assert.equal(door.rotation.y, 0, 'the door starts closed');
  assert.ok(parcel.position.distanceTo(mother.position) < 1.4, 'Ibu holds the parcel');
  to(PROMISE_STEPS.door[1]);
  assert.ok(door.rotation.y > 1.4, 'the door opens');
  to(PROMISE_STEPS.stairs[1] + .1);
  assert.equal(malin.position.y, 0);
  assert.ok(gap() < 1.2);
  const facing = new THREE.Vector3(Math.sin(mother.rotation.y), 0, Math.cos(mother.rotation.y));
  assert.ok(facing.dot(malin.position.clone().sub(mother.position).setY(0).normalize()) > .9, 'Ibu looks at Malin');
  to(PROMISE_STEPS.settle);
  scene.scene.updateMatrixWorld(true);
  const hand = new THREE.Vector3();
  malin.getObjectByName('leftWrist').getWorldPosition(hand);
  assert.ok(parcel.position.distanceTo(hand) < .15, 'Malin keeps the parcel in his left hand');
  assert.ok(gap() > 2.2, 'Malin has set off down the path');
  assert.ok(malin.position.z > 3, 'toward the sea');
  const ibu = scene.tapTargets.find(target => target.id === 'mother');
  scene.reset();
  assert.ok(ibu.cinematic());
  assert.equal(ibu.onTap(), 'story');
  assert.equal(ibu.onTap(), 'reaction');
  scene.reset();
  assert.equal(malin.position.y, 0, 'at rest he has already set off');
  scene.watch.start();
  scene.update(1 / 60);
  assert.ok(malin.position.y > 1);
  assert.equal(door.rotation.y, 0);
  loader.unload();
});

test('Malin walks upright through the door: nothing of the house touches his head or shoulders', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, at('promise'));
  const malin = scene.scene.getObjectByName('Malin'), house = scene.scene.getObjectByName('Ibu’s stilt house');
  const ray = new THREE.Raycaster(), up = new THREE.Vector3(0, 1, 0), clock = { t: 0 };
  scene.watch.start();
  scene.update(1 / 60);
  for (let time = 0; time < PROMISE_STEPS.stairs[1]; time += .1) {
    watchTo(scene, clock, PROMISE_FILM_MAP, time);
    scene.scene.updateMatrixWorld(true);
    const { x, y, z } = malin.position;
    for (const [dx, dz] of [[0, 0], [.3, 0], [-.3, 0], [0, .2], [0, -.2]]) {
      ray.set(new THREE.Vector3(x + dx, y + .6, z + dz), up);
      ray.far = 1.3; // to 1.9 above his feet; he is about 1.7 tall
      const [hit] = ray.intersectObject(house, true);
      assert.equal(hit, undefined, `clear at ${time.toFixed(1)} s (${hit?.object.parent.name}, ${hit?.point.y.toFixed(2)})`);
    }
  }
  loader.unload();
});

for (const aspect of [16 / 9, 9 / 16]) test(`rantau camera clears the port and the ship at aspect ratio ${aspect}`, () => {
  const { distanceScale } = adaptStoryFraming({ ...STORY_SCENE.framing, ...RANTAU_POSE.framing }, aspect);
  assertCameraClear(GREET_CINEMATIC, rantauGround, 30, distanceScale, RANTAU_POSE);
});

test('Malin walks down from his ship and meets his wife on the quay', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, at('rantau'));
  const malin = scene.scene.getObjectByName('Malin');
  const wife = scene.scene.getObjectByName('Malin’s wife');
  assert.equal(scene.scene.getObjectByName('Ibu'), undefined);
  scene.watch.start();
  scene.update(1 / 60);
  assert.ok(malin.position.y > 1, 'starts on the deck');
  watchTo(scene, { t: 0 }, RANTAU_FILM_MAP, RANTAU_STEPS.settle);
  scene.reset();
  assert.equal(malin.position.y, 0);
  assert.ok(Math.hypot(malin.position.x - wife.position.x, malin.position.z - wife.position.z) < 1.2);
  const lady = scene.tapTargets.find(target => target.id === 'wife');
  assert.ok(lady.cinematic());
  assert.equal(lady.onTap(), 'story');
  scene.reset();
  scene.watch.start();
  scene.update(1 / 60);
  assert.ok(malin.position.y > 1);
  loader.unload();
});

for (const aspect of [16 / 9, 9 / 16]) test(`waiting camera clears the headland at aspect ratio ${aspect}`, () => {
  const { distanceScale } = adaptStoryFraming({ ...STORY_SCENE.framing, ...WAITING_POSE.framing }, aspect);
  assertCameraClear(LOOK_CINEMATIC, waitingGround, 30, distanceScale, WAITING_POSE);
});

test('Ibu walks out to the headland and watches a sail that is not Malin’s', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, at('waiting'));
  const mother = scene.scene.getObjectByName('Ibu');
  const boat = scene.scene.getObjectByName('Passing fishing boat');
  const sun = scene.scene.getObjectByName('Evening sun');
  scene.watch.start();
  scene.update(1 / 60);
  const start = mother.position.clone(), sunStart = sun.position.y, boatStart = boat.position.x;
  watchTo(scene, { t: 0 }, WAITING_FILM_MAP, WAITING_STEPS.settle);
  assert.ok(mother.position.z > 3, 'she reaches the edge of the headland');
  assert.ok(mother.position.distanceTo(start) > 6);
  assert.ok(boat.position.x < boatStart - 15, 'the sail goes by');
  assert.ok(sun.position.y < sunStart - 1, 'the sun sets');
  scene.reset();
  const ibu = scene.tapTargets.find(target => target.id === 'mother');
  assert.ok(ibu.cinematic());
  assert.equal(ibu.onTap(), 'story');
  scene.reset();
  scene.watch.start();
  scene.update(1 / 60);
  assert.ok(mother.position.distanceTo(start) < .01);
  loader.unload();
});

for (const aspect of [16 / 9, 9 / 16]) test(`tears camera clears the stormy headland at aspect ratio ${aspect}`, () => {
  const { distanceScale } = adaptStoryFraming({ ...STORY_SCENE.framing, ...TEARS_POSE.framing }, aspect);
  assertCameraClear(PRAYER_CINEMATIC, tearsGround, 30, distanceScale, TEARS_POSE);
});

test('Ibu kneels and prays while the storm gathers and catches the ship', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, at('tears'));
  const mother = scene.scene.getObjectByName('Ibu');
  const ship = scene.scene.getObjectByName('Malin’s ship far at sea');
  const rain = scene.scene.getObjectByName('Storm rain');
  const knee = mother.getObjectByName('leftKnee');
  scene.watch.start();
  scene.update(1 / 60);
  const shipStart = ship.position.clone(), sky = scene.scene.background.clone();
  assert.equal(rain.visible, false);
  watchTo(scene, { t: 0 }, TEARS_FILM_MAP, TEARS_STEPS.settle);
  assert.ok(knee.rotation.x > 1.2, 'she kneels');
  assert.ok(rain.visible);
  assert.ok(ship.position.distanceTo(shipStart) > 10, 'the ship sails away');
  assert.ok(scene.scene.background.getHSL({}).l < sky.getHSL({}).l, 'the sky darkens');
  scene.reset();
  const ibu = scene.tapTargets.find(target => target.id === 'mother');
  assert.ok(ibu.cinematic());
  assert.equal(ibu.onTap(), 'story');
  scene.reset();
  scene.watch.start();
  scene.update(1 / 60);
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
  assert.ok(ibu.cinematic(), 'there is no opening to wait for');
  assert.equal(ibu.onTap(), 'story');
  for (let frame = 0; frame < 5 * 60; frame++) scene.update(1 / 60);
  assert.equal(ibu.onTap(), 'reaction');
  assert.equal(ibu.onTap(), 'story');
  loader.unload();
});

test('the story has ten scenes and a reading page, with the two new ones in place', () => {
  assert.deepEqual(story.load().sceneFactories.map(entry => entry.id),
    ['promise', 'farewell', 'work', 'rantau', 'waiting', 'return', 'gift', 'denial', 'tears', 'stone', 'full-story']);
  assert.deepEqual(story.scenes.map(entry => entry.id).slice(0, 10), story.load().sceneFactories.map(entry => entry.id).slice(0, 10));
});

for (const aspect of [16 / 9, 9 / 16]) test(`work and gift cameras stay clear at aspect ratio ${aspect}`, () => {
  for (const [pose, ground, plans] of [[WORK_POSE, workGround, [CLIMB_CINEMATIC]], [GIFT_POSE, giftGround, [HUG_CINEMATIC]]]) {
    const { distanceScale } = adaptStoryFraming({ ...STORY_SCENE.framing, ...pose.framing }, aspect);
    for (const plan of plans) assertCameraClear(plan, ground, 30, distanceScale, pose);
  }
});

test('Malin washes the deck, stows the crate, opens the sail and earns his coins', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, at('work'));
  const find = name => scene.scene.getObjectByName(name);
  const malin = find('Malin'), mop = find('Deck mop'), crate = find('Carried spice crate'), pouch = find('Bag of coins');
  const [, mainSail] = scene.scene.getObjectsByProperty('name', 'Gaff sail');
  const ship = find('Wooden trading ship');
  const clock = { t: 0 };
  const until = seconds => watchTo(scene, clock, WORK_FILM_MAP, seconds);
  const hand = (figure, side) => ship.worldToLocal(figure.getObjectByName(`${side}Wrist`).getWorldPosition(new THREE.Vector3()));
  scene.watch.start();
  scene.update(1 / 60);
  const crateStart = crate.position.clone();
  until(1.5);
  const tip = new THREE.Vector3(0, 1, 0).applyQuaternion(mop.quaternion).multiplyScalar(hand(malin, 'right').distanceTo(mop.position)).add(mop.position);
  assert.ok(tip.distanceTo(hand(malin, 'right')) < .3, 'the mop is in his hands');
  until(WORK_STEPS.carry[0] + .5);
  assert.ok(crate.position.distanceTo(hand(malin, 'right')) < .5, 'he carries the crate');
  assert.ok(mainSail.scale.y < .3, 'the big sail is still furled');
  until(WORK_STEPS.haul[1] + .1);
  assert.ok(crate.position.distanceTo(crateStart) > 2, 'the crate is stowed');
  assert.ok(mainSail.scale.y > .99, 'the big sail is open');
  assert.ok(pouch.position.distanceTo(hand(find('Captain'), 'right')) < .2, 'the captain brings the coins');
  until(WORK_STEPS.settle);
  assert.ok(pouch.position.distanceTo(hand(malin, 'left')) < .2, 'Malin has the coins');
  assert.ok(Math.hypot(malin.position.x - WORK_LAYOUT.rest[0], malin.position.z - WORK_LAYOUT.rest[2]) < .01);
  scene.reset();
  let now = 0;
  const play = seconds => { for (; now < seconds - 1e-6; now += 1 / 60) scene.update(1 / 60); };
  const deck = malin.position.y, target = scene.tapTargets.find(each => each.id === 'malin');
  assert.ok(target.cinematic());
  assert.equal(target.onTap(), 'story');
  play(now + CLIMB.wave[0] + .5);
  assert.ok(malin.position.y > deck + 1.6, 'he climbs the mast');
  play(now + CLIMB.end);
  assert.ok(Math.abs(malin.position.y - deck) < 1e-6, 'and comes down again');
  assert.equal(target.onTap(), 'reaction');
  scene.watch.start();
  scene.update(1 / 60);
  assert.ok(crate.position.distanceTo(crateStart) < 1e-6);
  loader.unload();
});

test('Ibu hears the news, cooks, wraps the food in a leaf and hurries toward the shore', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, at('gift'));
  const find = name => scene.scene.getObjectByName(name);
  const mother = find('Ibu'), fisher = find('Fisher'), parcel = find('Rice parcel in a banana leaf'), leaf = find('Open banana leaf');
  const spoon = find('Stirring spoon');
  const clock = { t: 0 };
  const until = seconds => watchTo(scene, clock, GIFT_FILM_MAP, seconds);
  scene.watch.start();
  scene.update(1 / 60);
  const hand = side => mother.getObjectByName(`${side}Wrist`).getWorldPosition(new THREE.Vector3());
  assert.ok(fisher.position.z > 10, 'the fisherman is still on the path');
  assert.equal(parcel.visible, false);
  until(GIFT_STEPS.stir[0] + .9);
  assert.ok(fisher.position.z < 3.1, 'he has brought the news');
  const reach = new THREE.Vector3(0, 1, 0).applyQuaternion(spoon.quaternion).multiplyScalar(hand('right').distanceTo(spoon.position)).add(spoon.position);
  assert.ok(reach.distanceTo(hand('right')) < .05 && hand('right').distanceTo(spoon.position) < .85, 'she stirs the pot');
  until(GIFT_STEPS.fold[1] + .05);
  assert.ok(parcel.visible && !leaf.visible, 'the food is wrapped');
  until(GIFT_STEPS.settle);
  assert.ok(mother.position.z > 3, 'she is on her way to the shore');
  assert.ok(parcel.position.distanceTo(hand('right')) < .35, 'with the parcel in her hands');
  scene.reset();
  const ibu = scene.tapTargets.find(target => target.id === 'mother');
  assert.ok(ibu.cinematic());
  assert.equal(ibu.onTap(), 'story');
  scene.reset();
  scene.watch.start();
  scene.update(1 / 60);
  assert.equal(parcel.visible, false);
  assert.ok(fisher.position.z > 10);
  loader.unload();
});
