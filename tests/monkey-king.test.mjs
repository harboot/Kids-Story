import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneKit } from '../core/scene-kit.js';
import { renderStoryList } from '../core/story-picker.js';
import story from '../stories/monkey-king/index.js';
import { SOUNDS } from '../stories/monkey-king/audio.js';
import { CAST, POSE_CHANNELS, createHero } from '../stories/monkey-king/characters.js';
import { HEROES_INTRO, HEROES_LAYOUT, HEROES_STEPS, RIDE, SHOW, SHOW_CINEMATIC, heroesGround } from '../stories/monkey-king/heroes-scene.js';
import { SADDLE_HEIGHT, createWhiteHorse, seatRider } from '../stories/monkey-king/horse.js';
import { SHAPES, createGoldenStaff, createMagicCloud, createMagicPuff, createMirrorClones, createShapeShift, leapArc } from '../stories/monkey-king/magic.js';
import { MAX_JOINT_STEP, PORTRAIT_SCALE, assertCameraClear, buildScene, checkMergeSafety, checkScaleAndTempo, visibleSize } from './helpers/story-checks.mjs';

// Phase 1 of "The Monkey King" (stories/monkey-king/PLAN.md): the shared cast, the
// shared magic, and the temporary "Meet the Heroes" preview scene.
checkScaleAndTempo(story, { retap: true, scenery: /^(gong|peach-tree-\d|magic-cloud)$/ });
checkMergeSafety(story);
for (const scale of [1, PORTRAIT_SCALE]) test(`Meet the Heroes: cameras clear the courtyard and the pavilion (scale ${scale})`, () => {
  for (const plan of [HEROES_INTRO, SHOW_CINEMATIC]) assertCameraClear(plan, heroesGround, 30, scale);
});

const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
const bench = () => {
  const scene = new THREE.Scene();
  return { scene, kit: createSceneKit(THREE, scene, { flatShading: true }) };
};
const worldY = object => object.getWorldPosition(new THREE.Vector3()).y;

test('the four heroes are built from one cast list and look the same every time they are built', () => {
  assert.deepEqual(Object.keys(CAST), ['wukong', 'tang', 'bajie', 'sha']);
  for (const id of Object.keys(CAST)) {
    const a = bench(), b = bench();
    const first = createHero(THREE, a.scene, a.kit, id), second = createHero(THREE, b.scene, b.kit, id);
    const count = root => { let n = 0; root.traverse(node => { if (node.isMesh) n++; }); return n; };
    assert.equal(count(first.object), count(second.object), `${id}: same parts`);
    assert.ok(Math.abs(visibleSize(first.object) - visibleSize(second.object)) < 1e-9, `${id}: same size`);
    assert.ok(visibleSize(first.object) >= 1.4, `${id} is big enough to tap`);
    for (const channel of POSE_CHANNELS) assert.equal(first.travel[channel], 0, `${id}: ${channel} starts at rest`);
  }
});

test('Wukong wears his tunic, golden headband and staff; his wild look (scenes 1–2) has none of them', () => {
  const a = bench(), b = bench();
  const hero = createHero(THREE, a.scene, a.kit, 'wukong');
  assert.ok(hero.object.getObjectByName('Golden headband'));
  assert.ok(hero.props.staff && hero.object.getObjectByName('Golden staff'));
  assert.ok(hero.object.getObjectByName('Monkey head') && hero.tail.length >= 6);
  const wild = createHero(THREE, b.scene, b.kit, 'wukong', { look: 'wild' });
  assert.equal(wild.object.getObjectByName('Golden headband'), undefined);
  assert.equal(wild.props.staff, undefined);
  assert.ok(wild.object.getObjectByName('Monkey head'));
});

test('each hero carries their own things: ringed staff and crown, rake and belly, spade staff and luggage', () => {
  const { scene, kit } = bench();
  const tang = createHero(THREE, scene, kit, 'tang'), bajie = createHero(THREE, scene, kit, 'bajie'), sha = createHero(THREE, scene, kit, 'sha');
  assert.ok(tang.object.getObjectByName('Ringed staff') && tang.object.getObjectByName('Monk’s crown'));
  assert.ok(bajie.object.getObjectByName('Nine-toothed rake') && bajie.object.getObjectByName('Belly') && bajie.object.getObjectByName('Pig head'));
  assert.ok(sha.object.getObjectByName('Crescent staff') && sha.object.getObjectByName('Luggage'));
  assert.ok(sha.height > tang.height && tang.height > bajie.height && bajie.height > CAST.wukong.height);
});

test('a hero walks, waves and bows from its travel channels, and reset puts it back on its spot', () => {
  const { scene, kit } = bench();
  const hero = createHero(THREE, scene, kit, 'bajie', { x: 1, z: 2, yaw: .5 });
  const shoulder = hero.rig.joints.get('leftShoulder');
  Object.assign(hero.travel, { weight: 1, x: -3, z: 0, yaw: 0, walk: 1, wave: 1 });
  run(hero, 1);
  assert.ok(Math.abs(hero.object.position.x + 3) < 1e-6, 'it stands where the scene puts it');
  assert.ok(shoulder.rotation.x < -1.5, 'its arm is up, waving');
  hero.reset();
  assert.ok(Math.abs(hero.object.position.x - 1) < 1e-6 && Math.abs(hero.object.position.z - 2) < 1e-6);
  assert.ok(POSE_CHANNELS.every(channel => hero.travel[channel] === 0));
});

test('Wukong’s somersault turns him once round his middle and lands him where he stood', () => {
  const played = [];
  const { scene, kit } = bench();
  const hero = createHero(THREE, scene, kit, 'wukong', { sound: name => played.push(name) });
  hero.onTap();
  assert.deepEqual(played, ['flip']);
  run(hero, 1);
  assert.ok(hero.body.position.y > .3, 'he is up in the air');
  hero.onTap(); // a tap mid-flip waits for the flip to finish
  run(hero, 1.4);
  assert.deepEqual(played, ['flip', 'giggle'], 'then the next reaction follows');
  assert.ok(Math.abs(hero.body.rotation.x) < 1e-6 || Math.abs(Math.abs(hero.body.rotation.x) - 2 * Math.PI) < 1e-6);
  run(hero, 2.5);
  assert.equal(hero.busy, false);
  assert.ok(Math.abs(hero.body.position.y) < 1e-6 && Math.abs(hero.body.position.z) < 1e-6);
});

test('the golden staff grows as tall as a pillar, shrinks to a needle, twirls calmly and resets', () => {
  const scene = new THREE.Scene();
  const staff = createGoldenStaff(THREE, scene, { length: 1.7 });
  staff.grow(3.2);
  for (let i = 0; i < 180; i++) staff.update(1 / 60);
  assert.ok(staff.reach > 5, `grown to ${staff.reach.toFixed(2)}`);
  staff.grow(.08);
  for (let i = 0; i < 180; i++) staff.update(1 / 60);
  assert.ok(staff.reach < .2, `a needle of ${staff.reach.toFixed(2)}`);
  staff.twirl(1);
  const spinner = staff.object.getObjectByName('Staff twirl');
  let last = spinner.rotation.z, fastest = 0;
  for (let i = 0; i < 180; i++) { staff.update(1 / 60); fastest = Math.max(fastest, Math.abs(spinner.rotation.z - last)); last = spinner.rotation.z; }
  assert.ok(fastest > .01 && fastest < MAX_JOINT_STEP, `twirls ${fastest.toFixed(3)} rad a frame`);
  staff.twirl(0);
  for (let i = 0; i < 240; i++) staff.update(1 / 60);
  assert.ok(Math.abs(Math.sin(spinner.rotation.z)) < .02, 'it stops upright (on a half turn)');
  staff.reset();
  assert.equal(staff.size, 1);
  assert.equal(spinner.rotation.z, 0);
});

test('the magic cloud carries a rider, bobs, and spins once round when tapped', () => {
  const { scene, kit } = bench();
  const cloud = createMagicCloud(THREE, scene, kit, { y: 1 });
  assert.ok(cloud.rider.parent === cloud.object);
  cloud.spin();
  assert.equal(cloud.busy, true);
  for (let i = 0; i < 130; i++) cloud.update(1 / 60);
  assert.equal(cloud.busy, false);
  cloud.reset();
  assert.equal(cloud.swirl.rotation.y, 0);
  assert.equal(leapArc(.5, 2), 2);
  assert.equal(leapArc(0), 0);
  assert.equal(leapArc(1.2), 0);
});

test('Wukong changes into a bird, a rabbit and a little pine in a puff of smoke, and back', () => {
  const played = [];
  const { scene, kit } = bench();
  const hero = createHero(THREE, scene, kit, 'wukong');
  const puff = createMagicPuff(THREE, scene);
  const shapes = createShapeShift(THREE, kit, hero, puff, { sound: name => played.push(name) });
  assert.deepEqual(SHAPES, ['bird', 'rabbit', 'pine']);
  for (const shape of SHAPES) {
    shapes.shift(shape);
    assert.equal(hero.rig.root.visible, false, `${shape}: Wukong himself is hidden`);
    assert.equal(shapes.forms[shape].object.visible, true);
    assert.ok(puff.alive > 0, 'a puff of smoke');
    shapes.update(.5);
  }
  shapes.shift(null);
  assert.equal(hero.rig.root.visible, true);
  assert.ok(SHAPES.every(shape => !shapes.forms[shape].object.visible));
  assert.ok(played.every(name => name === 'puff') && played.length === 4);
  assert.throws(() => shapes.shift('dragon'), TypeError);
  shapes.shift('bird');
  shapes.reset();
  assert.equal(hero.rig.root.visible, true);
  assert.equal(shapes.current, null);
});

test('mirror clones share Wukong’s models and copy his pose; they come and go in a puff', () => {
  const { scene, kit } = bench();
  const hero = createHero(THREE, scene, kit, 'wukong');
  const puff = createMagicPuff(THREE, scene);
  const clones = createMirrorClones(THREE, scene, hero, { puff, spots: [[-1, 1, 0], [1, 1, 0]] });
  assert.ok(clones.copies.every(copy => !copy.object.visible));
  const sourceMesh = hero.object.getObjectByName('Monkey smile');
  const copyMesh = clones.copies[0].object.getObjectByName('Monkey smile');
  assert.equal(copyMesh.geometry, sourceMesh.geometry, 'shared geometry');
  assert.equal(copyMesh.material, sourceMesh.material, 'shared material');
  clones.show(true);
  hero.travel.cheer = 1;
  hero.update(1 / 60);
  clones.update(1 / 60);
  const pick = root => { const list = []; root.traverse(node => { if (node.name === 'leftShoulder') list.push(node); }); return list[0]; };
  assert.ok(clones.copies.every(copy => copy.object.visible));
  assert.ok(pick(clones.copies[1].object).quaternion.angleTo(pick(hero.object).quaternion) < 1e-9, 'the copy raises its arm with him');
  assert.ok(puff.alive > 0);
  clones.reset();
  assert.ok(clones.copies.every(copy => !copy.object.visible));
  assert.throws(() => createMirrorClones(THREE, scene, hero, { spots: [] }), TypeError);
});

test('the white horse seats Tang Sanzang in its saddle in the ride pose', () => {
  const { scene, kit } = bench();
  const horse = createWhiteHorse(THREE, scene, kit);
  const tang = createHero(THREE, scene, kit, 'tang');
  seatRider(THREE, horse, tang);
  assert.equal(tang.object.parent, horse.saddle);
  assert.equal(tang.travel.ride, 1);
  tang.update(1 / 60);
  scene.updateMatrixWorld(true);
  assert.ok(Math.abs(worldY(tang.rig.joints.get('hips')) - SADDLE_HEIGHT) < .2, 'his hips sit on the saddle');
  horse.onTap();
  assert.equal(horse.busy, true);
  for (let i = 0; i < 160; i++) horse.pose(1 / 60, { walk: 1 });
  assert.equal(horse.busy, false);
});

test('Meet the Heroes: each hero greets in turn in the opening, and play starts after it', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, 0, { playCue: cue => { cues.push(cue); return true; } });
  assert.equal(scene.config.intro.duration, HEROES_STEPS.settle);
  const order = [SOUNDS.gong, SOUNDS.hello, SOUNDS.bow, SOUNDS.oink, SOUNDS.heave];
  run(scene, HEROES_STEPS.settle + .5);
  assert.deepEqual(order.map(cue => cues.indexOf(cue)).every((at, i, all) => at >= 0 && (i === 0 || at > all[i - 1])), true, 'gong, then Wukong, Tang, Bajie and Sha');
  const tang = scene.scene.getObjectByName('Tang Sanzang');
  assert.equal(tang.parent.name, 'Saddle', 'Tang rides the white horse');
  loader.unload();
});

test('Meet the Heroes: Wukong’s story tap is a magic show that leaves everything as it was', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, 0, { playCue: cue => { cues.push(cue); return true; } });
  run(scene, HEROES_STEPS.settle + 1);
  const wukong = scene.tapTargets.find(target => target.id === 'wukong');
  assert.equal(wukong.cinematic(), SHOW_CINEMATIC);
  wukong.onTap({});
  assert.equal(wukong.cinematic(), null, 'every other tap is his usual reaction');
  const shaft = scene.scene.getObjectByName('Sun Wukong').getObjectByName('Staff shaft');
  run(scene, SHOW.needle - .1);
  assert.ok(shaft.scale.y > 2.5, 'the staff has grown tall');
  run(scene, SHOW.back - SHOW.needle);
  assert.ok(shaft.scale.y < .3, 'then shrank to a needle');
  run(scene, (SHOW.bird[0] + SHOW.bird[1]) / 2 - SHOW.back + .1);
  assert.equal(scene.scene.getObjectByName('Bird form').visible, true, 'he is a bird');
  run(scene, (SHOW.clones[0] + SHOW.clones[1]) / 2 - (SHOW.bird[0] + SHOW.bird[1]) / 2);
  assert.equal(scene.scene.getObjectByName('Wukong copy 1').visible, true, 'there are five of him');
  run(scene, SHOW.end - (SHOW.clones[0] + SHOW.clones[1]) / 2 + 2);
  assert.equal(scene.scene.getObjectByName('Wukong copy 1').visible, false);
  assert.equal(scene.scene.getObjectByName('Bird form').visible, false);
  assert.ok(Math.abs(shaft.scale.y - 1) < .05, 'the staff is its own size again');
  for (const name of ['twirl', 'grow', 'shrink', 'puff', 'clones']) assert.ok(cues.includes(SOUNDS[name]), name);
  loader.unload();
});

test('Meet the Heroes: tapping the cloud gives Wukong a ride round the courtyard and back', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 0);
  run(scene, HEROES_STEPS.settle + 1);
  const cloud = scene.tapTargets.find(target => target.id === 'magic-cloud');
  const hero = scene.scene.getObjectByName('Sun Wukong'), cloudObject = scene.scene.getObjectByName('Magic cloud');
  cloud.onTap({});
  run(scene, (RIDE.fly[0] + RIDE.fly[1]) / 2);
  assert.ok(Math.hypot(cloudObject.position.x, cloudObject.position.z) > RIDE.radius - .3, 'out round the courtyard');
  assert.ok(Math.abs(hero.position.y - (cloudObject.position.y + .26)) < .05, 'Wukong stands on the cloud');
  assert.ok(Math.hypot(hero.position.x - cloudObject.position.x, hero.position.z - cloudObject.position.z) < .05);
  run(scene, RIDE.end);
  assert.ok(Math.abs(hero.position.y) < 1e-6);
  assert.ok(Math.hypot(hero.position.x - HEROES_LAYOUT.wukong[0], hero.position.z - HEROES_LAYOUT.wukong[1]) < 1e-6, 'back on his spot');
  scene.reset();
  assert.ok(Math.hypot(cloudObject.position.x - HEROES_LAYOUT.cloud[0], cloudObject.position.z - HEROES_LAYOUT.cloud[2]) < 1e-6);
  loader.unload();
});

test('Choose Story leaves out a hidden story (still being built); a link can still open it', () => {
  const entry = readFileSync(new URL('../story.js', import.meta.url), 'utf8');
  assert.match(entry, /'monkey-king': \{[^}]*hidden: true/);
  const make = tag => ({ tag, children: [], dataset: {}, attributes: {}, append(...nodes) { this.children.push(...nodes); },
    setAttribute(key, value) { this.attributes[key] = value; }, addEventListener() {} });
  const list = { ownerDocument: { createElement: make }, children: [], replaceChildren(...nodes) { this.children = nodes; } };
  renderStoryList(list, { current: 'a', select() {}, stories: {
    a: { title: 'A' }, b: { title: 'B', hidden: true }, c: { title: 'C' } } });
  assert.deepEqual(list.children.map(card => card.dataset.story), ['a', 'c']);
});
