import { FREED_TIME as freedTime } from '../stories/monkey-king/freed-watch.js';
import { WEST_TIME as westTime } from '../stories/monkey-king/west-watch.js';
import { HEAVEN_TIME as heavenTime } from '../stories/monkey-king/heaven-watch.js';
import { MOUNTAIN_TIME as mountainTime } from '../stories/monkey-king/mountain-watch.js';
import { TEMPLE_TIME as templeTime } from '../stories/monkey-king/temple-watch.js';
import { PALACE_TIME as palaceTime } from '../stories/monkey-king/palace-watch.js';
import { STONE_TIME as stoneTime } from '../stories/monkey-king/stone-watch.js';
import { CAVE_TIME as caveTime } from '../stories/monkey-king/cave-watch.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneKit } from '../core/scene-kit.js';
import { renderStoryList } from '../core/story-picker.js';
import story from '../stories/monkey-king/index.js';
import { SOUNDS } from '../stories/monkey-king/audio.js';
import { CAST, POSE_CHANNELS, createHero } from '../stories/monkey-king/characters.js';
import { SHINE, SHINE_CINEMATIC, STONE_LAYOUT, STONE_STEPS, stoneGround, STONE_POSE } from '../stories/monkey-king/stone-scene.js';
import { CAVE_SCENE_LAYOUT, CAVE_STEPS, CROWN, CROWN_CINEMATIC, caveSceneGround, CAVE_POSE } from '../stories/monkey-king/cave-scene.js';
import { RIDE, RIDE_CINEMATIC, SHAPE_ORDER, TEMPLE_SCENE_LAYOUT, TEMPLE_STEPS, templeSceneGround, TEMPLE_POSE } from '../stories/monkey-king/temple-scene.js';
import { GROW, GROW_CINEMATIC, PALACE_SCENE_LAYOUT, PALACE_STEPS, palaceSceneGround, PALACE_POSE } from '../stories/monkey-king/palace-scene.js';
import { CATCH, CLONE, CLONE_CINEMATIC, HEAVEN_SCENE_LAYOUT, HEAVEN_STEPS, heavenSceneGround, HEAVEN_POSE } from '../stories/monkey-king/heaven-scene.js';
import { MOUNTAIN_SCENE_LAYOUT, MOUNTAIN_STEPS, PINNED_DEPTH, SEASONS, SEASONS_CINEMATIC, mountainSceneGround, MOUNTAIN_POSE } from '../stories/monkey-king/mountain-scene.js';
import { FREED_LAYOUT, FREED_STEPS, RING, RING_CINEMATIC, freedGround, FREED_POSE } from '../stories/monkey-king/freed-scene.js';
import { NAP, NAP_CINEMATIC, WEST_LAYOUT, WEST_STEPS, westGround, WEST_POSE } from '../stories/monkey-king/west-scene.js';
import { TRICKSTER_TIME } from '../stories/monkey-king/trickster-watch.js';
import { SCROLLS_TIME } from '../stories/monkey-king/scrolls-watch.js';
import { SEE, SEE_CINEMATIC, TRICKSTER_LAYOUT, TRICKSTER_POSE, TRICKSTER_STEPS, tricksterGround } from '../stories/monkey-king/trickster-scene.js';
import { FLIGHT, FLIGHT_CINEMATIC, SCROLLS_LAYOUT, SCROLLS_POSE, SCROLLS_STEPS, ferryLoop, scrollsGround } from '../stories/monkey-king/scrolls-scene.js';
import { SADDLE_HEIGHT, createWhiteHorse, seatRider } from '../stories/monkey-king/horse.js';
import { SHAPES, createGoldenStaff, createMagicCloud, createMagicPuff, createMirrorClones, createShapeShift, leapArc } from '../stories/monkey-king/magic.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { shotPose } from '../core/story-watch.js';
import { CAMERA_CLEARANCE, MAX_JOINT_STEP, PORTRAIT_SCALE, assertCameraClear, buildScene, checkColorMerge, checkMergeSafety, checkScaleAndTempo, visibleSize } from './helpers/story-checks.mjs';

// "The Monkey King" (stories/monkey-king/SCENES.md): the shared cast and magic (Phase 1)
// and scenes 1–2 (Phase 2). Wukong is as tall as the other heroes (user, 2026-12-20),
// so no scene asks him to be the largest figure.
checkScaleAndTempo(story, { retap: true, scenery: /^(waterfall|water-curtain|peach-tree-\d|magic-stone|fruit-heap|drum|stone-tablet|crystals|swinging-monkey|magic-cloud|bell|incense-burner|training-dummy-\d|golden-staff|treasure-chest|giant-pearl|fish-school|river|five-elements-mountain|golden-seal|rolling-rock|lanterns|ducks|fruit-basket|old-maple|sacred-scrolls|golden-bell|lotus-pond)$/ });
checkMergeSafety(story);
for (const id of ['heaven', 'west']) checkColorMerge(story, id); // many characters: also merged across colours
for (const scale of [1, PORTRAIT_SCALE]) test(`Monkey King cameras clear the mountain, the stone, the cave, the temple, the sea palace, heaven, the five peaks, Wukong set free, the road west, the autumn pass and the golden temple (scale ${scale})`, () => {
  for (const plan of [SHINE_CINEMATIC]) assertCameraClear(plan, stoneGround, 30, scale, STONE_POSE);
  for (const plan of [CROWN_CINEMATIC]) assertCameraClear(plan, caveSceneGround, 30, scale, CAVE_POSE);
  for (const plan of [RIDE_CINEMATIC]) assertCameraClear(plan, templeSceneGround, 30, scale, TEMPLE_POSE);
  for (const plan of [GROW_CINEMATIC]) assertCameraClear(plan, palaceSceneGround, 30, scale, PALACE_POSE);
  for (const plan of [CLONE_CINEMATIC]) assertCameraClear(plan, heavenSceneGround, 30, scale, HEAVEN_POSE);
  for (const plan of [SEASONS_CINEMATIC]) assertCameraClear(plan, mountainSceneGround, 30, scale, MOUNTAIN_POSE);
  for (const plan of [RING_CINEMATIC]) assertCameraClear(plan, freedGround, 30, scale, FREED_POSE);
  for (const plan of [NAP_CINEMATIC]) assertCameraClear(plan, westGround, 30, scale, WEST_POSE);
  for (const plan of [SEE_CINEMATIC]) assertCameraClear(plan, tricksterGround, 30, scale, TRICKSTER_POSE);
  for (const plan of [FLIGHT_CINEMATIC]) assertCameraClear(plan, scrollsGround, 30, scale, SCROLLS_POSE);
  for (const [id, ground] of [['trickster', tricksterGround], ['scrolls', scrollsGround]]) {
    const factories = story.load().sceneFactories;
    const { loader, scene } = buildScene(factories, factories.findIndex(entry => entry.id === id));
    assert.equal(scene.config.intro, undefined, 'Watch scenes have no automatic opening');
    const { shots, duration } = scene.watch;
    for (let time = 0; time <= duration; time += 1 / 30) {
      const [x, y, z] = shotPose(shots, time, duration, scale).position;
      assert.ok(y > ground(x, z) + CAMERA_CLEARANCE, `${id} Watch clears the ground at ${time.toFixed(2)} s (scale ${scale})`);
    }
    loader.unload();
  }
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
  assert.ok(Math.abs(CAST.wukong.height - tang.height) < .1, 'Wukong is as tall as the monk');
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


const at = id => story.load().sceneFactories.findIndex(entry => entry.id === id);
function watchTo(scene, filmTime) {
  assert.equal(scene.watch.playing, false);
  scene.watch.start();
  scene.update(0);
  let frame = 0;
  return beat => {
    const end = Math.ceil(filmTime(beat) * 60);
    for (; frame < end; frame++) {
      scene.watch.update(1 / 60);
      scene.update(1 / 60);
    }
  };
}

test('Born from a Stone: the stone glows, cracks and opens, Wukong is born, flashes gold and leaps down, and the monkeys come', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('stone'), { playCue: cue => { cues.push(cue); return true; } });
  assert.equal(at('stone'), 0);
  const hero = scene.scene.getObjectByName('Sun Wukong'), cap = scene.scene.getObjectByName('Stone cap');
  const to = watchTo(scene, stoneTime);
  assert.equal(hero.visible, false, 'he is still inside the stone');
  assert.equal(hero.getObjectByName('Golden headband'), undefined, 'no headband before he learns magic');
  to((STONE_STEPS.crack[0] + STONE_STEPS.crack[1]) / 2);
  assert.equal(scene.scene.getObjectByName('Golden cracks').visible, true);
  assert.ok(cues.includes(SOUNDS.crack));
  to(STONE_STEPS.rise[1]);
  assert.equal(hero.visible, true, 'out he comes');
  assert.ok(cap.position.x > 1, 'the cap has popped off');
  assert.ok(Math.abs(hero.position.y - STONE_LAYOUT.ledge) < .05, 'he stands on the ledge');
  to((STONE_STEPS.shine[0] + STONE_STEPS.shine[1]) / 2);
  assert.equal(scene.scene.getObjectByName('Golden eye beams').visible, true, 'golden light from his eyes');
  to(STONE_STEPS.settle);
  assert.ok(Math.hypot(hero.position.x - STONE_LAYOUT.wukong[0], hero.position.z - STONE_LAYOUT.wukong[1]) < 1e-6 && Math.abs(hero.position.y) < 1e-6, 'down on the meadow');
  for (const name of ['pop', 'shine', 'chatter']) assert.ok(cues.includes(SOUNDS[name]), name);
  const group = scene.scene.getObjectsByProperty('name', 'Monkeys')[0];
  assert.ok(Math.hypot(group.position.x - STONE_LAYOUT.monkeys[0].x, group.position.z - STONE_LAYOUT.monkeys[0].z) < 1e-6, 'the monkeys have come to meet him');
  scene.reset();
  const wukong = scene.tapTargets.find(target => target.id === 'wukong');
  assert.equal(wukong.cinematic(), SHINE_CINEMATIC);
  wukong.onTap({});
  run(scene, (SHINE.shine[0] + SHINE.shine[1]) / 2);
  assert.equal(scene.scene.getObjectByName('Golden eye beams').visible, true, 'his story tap flashes the golden light again');
  run(scene, SHINE.end);
  assert.equal(scene.scene.getObjectByName('Golden eye beams').visible, false);
  scene.reset();
  assert.equal(hero.visible, true);
  assert.ok(cap.position.x > 1);
  watchTo(scene, stoneTime)(0);
  assert.equal(hero.visible, false);
  assert.ok(Math.abs(cap.position.x) < 1e-6);
  loader.unload();
});

test('King of the Monkeys: Wukong leaps in through the water curtain, calls the monkeys, and is crowned on the stone throne', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('cave'), { playCue: cue => { cues.push(cue); return true; } });
  const hero = scene.scene.getObjectByName('Sun Wukong'), crown = scene.scene.getObjectByName('Flower crown');
  const L = CAVE_SCENE_LAYOUT;
  const to = watchTo(scene, caveTime);
  assert.equal(hero.visible, false, 'he is still outside, behind the falling water');
  assert.equal(crown.visible, false);
  to(CAVE_STEPS.leap[1] + .1);
  assert.ok(Math.hypot(hero.position.x - L.bridge[0], hero.position.z - L.bridge[1]) < 1e-6, 'on the stone bridge');
  assert.ok(cues.includes(SOUNDS.leap));
  to((CAVE_STEPS.call[0] + CAVE_STEPS.call[1]) / 2);
  assert.ok(Math.cos(hero.rotation.y) < -.5, 'he turns back to call the others');
  assert.ok(cues.includes(SOUNDS.echo));
  to(CAVE_STEPS.settle);
  assert.ok(Math.hypot(hero.position.x - L.seat[0], hero.position.z - L.seat[1]) < 1e-6 && Math.abs(hero.position.y - L.seatHeight) < 1e-6, 'up on the throne');
  assert.ok(Math.cos(hero.rotation.y) > .9, 'facing his people');
  assert.equal(crown.visible, true, 'crowned with flowers');
  assert.ok(cues.includes(SOUNDS.crown) && cues.includes(SOUNDS.cheer));
  const groups = scene.scene.getObjectsByProperty('name', 'Monkeys');
  assert.equal(groups.length, L.monkeys.length);
  groups.forEach((group, i) => assert.ok(Math.hypot(group.position.x - L.monkeys[i].x, group.position.z - L.monkeys[i].z) < 1e-6, 'every group in its place'));
  scene.reset();
  const wukong = scene.tapTargets.find(target => target.id === 'wukong');
  assert.equal(wukong.cinematic(), CROWN_CINEMATIC);
  wukong.onTap({});
  assert.equal(wukong.cinematic(), null, 'every other tap is his usual reaction');
  run(scene, CROWN.end + 3);
  assert.ok(Math.abs(crown.scale.x - 1) < 1e-6);
  scene.reset();
  assert.equal(hero.visible, true);
  assert.equal(crown.visible, true);
  watchTo(scene, caveTime)(0);
  assert.equal(hero.visible, false);
  assert.equal(crown.visible, false);
  loader.unload();
});
test('Learning Magic: Wukong climbs to the temple, bows, practises, turns into a bird, leaps and flies on his cloud', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('temple'), { playCue: cue => { cues.push(cue); return true; } });
  const hero = scene.scene.getObjectByName('Sun Wukong'), cloud = scene.scene.getObjectByName('Magic cloud');
  const L = TEMPLE_SCENE_LAYOUT, S = TEMPLE_STEPS;
  assert.ok(hero.getObjectByName('Golden headband'), 'from scene 3 on he wears the golden headband');
  assert.equal(hero.getObjectByName('Golden staff'), undefined, 'the staff comes in scene 4');
  const to = watchTo(scene, templeTime);
  assert.ok(hero.position.z > 18.5 && hero.position.y < -1, 'he starts down on the stairs');
  assert.equal(cloud.visible, false);
  to((S.bird[0] + S.bird[1]) / 2);
  assert.equal(scene.scene.getObjectByName('Sun Wukong shapes').children.find(form => form.visible)?.name, 'Bird form');
  assert.ok(Math.hypot(hero.position.x - L.wukong[0], hero.position.z - L.wukong[1]) < 1e-6, 'up in the courtyard by the master');
  to((S.leap[0] + S.leap[1]) / 2);
  assert.ok(hero.position.y > 2, 'a leap high into the air');
  to((S.fly[0] + S.fly[1]) / 2);
  assert.equal(cloud.visible, true);
  assert.ok(cloud.position.y > 1.5 && hero.position.y > cloud.position.y, 'riding his cloud');
  to(S.settle);
  assert.ok(Math.hypot(hero.position.x - L.wukong[0], hero.position.z - L.wukong[1]) < 1e-6 && Math.abs(hero.position.y) < 1e-6, 'back on his spot');
  for (const cue of ['bell', 'bow', 'hiya', 'puff', 'leap', 'whoosh']) assert.ok(cues.includes(SOUNDS[cue]), cue);
  scene.reset();
  // His tap: a new shape each time (bird, rabbit, little pine), then himself again.
  const wukong = scene.tapTargets.find(target => target.id === 'wukong'), forms = scene.scene.getObjectByName('Sun Wukong shapes');
  for (const shape of SHAPE_ORDER) {
    wukong.onTap({});
    run(scene, .5);
    assert.equal(forms.children.find(form => form.visible)?.name.toLowerCase(), `${shape} form`);
    run(scene, 2.4);
    assert.equal(forms.children.some(form => form.visible), false);
  }
  // The cloud's story tap: once round the temple and back.
  const cloudTarget = scene.tapTargets.find(target => target.id === 'magic-cloud');
  assert.equal(cloudTarget.cinematic(), RIDE_CINEMATIC);
  cloudTarget.onTap({});
  run(scene, (RIDE.fly[0] + RIDE.fly[1]) / 2);
  assert.ok(Math.abs(Math.hypot(cloud.position.x, cloud.position.z) - RIDE.radius) < .3 && cloud.position.y > 2.5, 'flying round the courtyard');
  run(scene, RIDE.end + 1 - (RIDE.fly[0] + RIDE.fly[1]) / 2);
  assert.ok(Math.hypot(cloud.position.x - L.cloud[0], cloud.position.z - L.cloud[2]) < 1e-6);
  for (const id of ['master-subodhi', 'bell', 'incense-burner', 'training-dummy-1', 'training-dummy-2', 'students-left', 'students-right', 'crane'])
    assert.ok(scene.tapTargets.some(target => target.id === id), id);
  scene.reset();
  assert.equal(hero.position.z, L.wukong[1]);
  assert.ok(cloud.visible);
  loader.unload();
});

test('The Golden Staff: Wukong dives to the sea palace, refuses the guards\u2019 weapons, and the iron pillar shrinks into his staff', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('palace'), { playCue: cue => { cues.push(cue); return true; } });
  const hero = scene.scene.getObjectByName('Sun Wukong'), pillar = scene.scene.getObjectByName('Iron pillar'), staff = hero.getObjectByName('Golden staff');
  const L = PALACE_SCENE_LAYOUT, S = PALACE_STEPS;
  const to = watchTo(scene, palaceTime);
  assert.ok(hero.position.y > 5, 'he starts high in the water');
  assert.ok(pillar.visible && pillar.getObjectByName('Staff shaft').scale.y > 5, 'the iron pillar stands tall in the hall');
  assert.equal(staff.visible, false);
  to((S.offer1[0] + S.offer1[1]) / 2);
  assert.ok(Math.abs(hero.position.y) < 1e-6, 'down on the palace floor');
  to(S.shrink[1] + .2);
  assert.equal(pillar.visible, false);
  assert.equal(staff.visible, true, 'the pillar is now the staff in his hand');
  to(S.back - .3);
  assert.ok(staff.getObjectByName('Staff shaft').scale.y < .3, 'as tiny as a needle');
  to(S.settle);
  assert.ok(Math.abs(staff.getObjectByName('Staff shaft').scale.y - 1) < .05);
  assert.ok(Math.hypot(hero.position.x - L.wukong[0], hero.position.z - L.wukong[1]) < 1e-6);
  for (const cue of ['bubble', 'splash', 'bow', 'shine', 'shrink', 'twirl', 'laugh']) assert.ok(cues.includes(SOUNDS[cue]), cue);
  scene.reset();
  const target = scene.tapTargets.find(entry => entry.id === 'golden-staff');
  assert.equal(target.cinematic(), GROW_CINEMATIC);
  target.onTap({});
  run(scene, (GROW.up + GROW.needle) / 2 + .6);
  assert.ok(staff.getObjectByName('Staff shaft').scale.y > 4, 'tall as a tower');
  run(scene, GROW.end + 1.5 - (GROW.up + GROW.needle) / 2 - .6);
  assert.ok(Math.abs(staff.getObjectByName('Staff shaft').scale.y - 1) < .05);
  for (const id of ['dragon-king', 'shrimp-guard-1', 'shrimp-guard-2', 'crab-guard-1', 'crab-guard-2', 'treasure-chest', 'giant-pearl', 'sea-turtle', 'fish-school'])
    assert.ok(scene.tapTargets.some(entry => entry.id === id), id);
  scene.reset();
  assert.ok(!pillar.visible && staff.visible && hero.position.y === 0);
  loader.unload();
});

test('Trouble in Heaven: Wukong eats the peaches, turns into five monkeys, and two soldiers bump together', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('heaven'), { playCue: cue => { cues.push(cue); return true; } });
  const hero = scene.scene.getObjectByName('Sun Wukong'), mess = scene.scene.getObjectByName('Peach mess');
  const copies = () => scene.scene.children.filter(node => /^Wukong copy \d$/.test(node.name) && node.visible).length;
  const L = HEAVEN_SCENE_LAYOUT, S = HEAVEN_STEPS;
  const to = watchTo(scene, heavenTime);
  assert.ok(hero.position.y > 2, 'he rides in high on his cloud');
  assert.equal(mess.visible, false);
  to((S.munch[0] + S.munch[1]) / 2);
  assert.ok(Math.hypot(hero.position.x - L.wukong[0], hero.position.z - L.wukong[1]) < .05, 'down in the peach garden');
  assert.ok(hero.getObjectByName('Held peach').visible, 'munching a peach');
  to(S.clone + .3);
  assert.ok(mess.visible, 'a big mess');
  assert.equal(copies(), 4, 'five Wukongs');
  to((S.sit[0] + S.sit[1]) / 2);
  const soldier = scene.scene.getObjectByName('Heavenly soldier');
  assert.ok(soldier.getObjectByName('Soldier body').position.y < -.3, 'bumped down onto the floor');
  to(S.settle);
  assert.equal(copies(), 0);
  assert.ok(Math.hypot(hero.position.x - L.wukong[0], hero.position.z - L.wukong[1]) < 1e-6);
  for (const cue of ['whoosh', 'leap', 'peach', 'munch', 'pop', 'gong', 'clones', 'boing', 'gasp']) assert.ok(cues.includes(SOUNDS[cue]), cue);
  scene.reset();
  const target = scene.tapTargets.find(entry => entry.id === 'wukong');
  assert.equal(target.cinematic(), CLONE_CINEMATIC);
  target.onTap({});
  run(scene, CLONE.show + .4);
  assert.equal(copies(), 4);
  run(scene, CLONE.end + 1 - CLONE.show - .4);
  assert.equal(copies(), 0);
  scene.tapTargets.find(entry => entry.id === 'peach-tree').onTap({});
  run(scene, (CATCH.munch[0] + CATCH.munch[1]) / 2);
  assert.ok(hero.getObjectByName('Held peach').visible, 'caught the falling peach');
  for (const id of ['jade-emperor', 'soldier-1', 'soldier-2', 'soldier-3', 'peach-fairies', 'crane', 'magic-cloud', 'sky-dragon', 'heaven-gong'])
    assert.ok(scene.tapTargets.some(entry => entry.id === id), id);
  scene.reset();
  assert.ok(hero.position.y === 0 && mess.visible && copies() === 0);
  watchTo(scene, heavenTime)(0);
  assert.ok(hero.position.y > 2 && !mess.visible && copies() === 0);
  loader.unload();
});

test('Under the Mountain: a golden hand of light becomes five peaks over Wukong, and the seasons go by', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('mountain'), { playCue: cue => { cues.push(cue); return true; } });
  const hero = scene.scene.getObjectByName('Sun Wukong'), hand = scene.scene.getObjectByName('Golden hand');
  const rise = scene.scene.getObjectByName('Mountain rise'), ground = scene.scene.getObjectByName('Valley ground');
  const S = MOUNTAIN_STEPS, L = MOUNTAIN_SCENE_LAYOUT;
  const to = watchTo(scene, mountainTime);
  assert.equal(rise.visible, false, 'no mountain before the hand comes');
  assert.ok(Math.abs(hero.position.y) < 1e-6, 'Wukong standing');
  to((S.hand[0] + S.hand[1]) / 2);
  assert.ok(hand.visible, 'the golden hand comes down from the clouds');
  to(S.seal + .2);
  assert.ok(rise.visible && rise.scale.y > .99, 'five peaks stand');
  assert.equal(hand.visible, false, 'the hand has become the mountain');
  assert.ok(Math.abs(hero.position.y + PINNED_DEPTH) < 1e-6, 'pinned: only his head and arm stick out');
  const spring = ground.geometry.attributes.color.array.slice(0, 600);
  to(S.seasons[0] + .75 * (S.seasons[1] - S.seasons[0]) + .1);
  const winter = ground.geometry.attributes.color.array;
  assert.ok(spring.some((c, i) => Math.abs(c - winter[i]) > .2), 'the ground changes colour with the seasons');
  assert.ok(scene.scene.getObjectByName('Snow cap').visible, 'snow in winter');
  to(S.settle);
  assert.ok(scene.scene.getObjectByName('Gift peach').visible, 'the pheasant brought a peach');
  assert.ok(Math.hypot(hero.position.x - L.wukong[0], hero.position.z - L.wukong[1]) < 1e-6);
  for (const cue of ['hiya', 'shine', 'stone', 'sparkle', 'morning', 'crane', 'peach']) assert.ok(cues.includes(SOUNDS[cue]), cue);
  scene.reset();
  const target = scene.tapTargets.find(entry => entry.id === 'five-elements-mountain');
  assert.equal(target.cinematic(), SEASONS_CINEMATIC);
  target.onTap({});
  run(scene, SEASONS.turn[0] + .76 * (SEASONS.turn[1] - SEASONS.turn[0]));
  assert.ok(scene.scene.getObjectByName('Snow cap').visible, 'winter again');
  run(scene, SEASONS.end + 1);
  assert.equal(scene.scene.getObjectByName('Snow cap').visible, false, 'back to spring');
  for (const id of ['wukong', 'fruit-bird', 'deer', 'rabbits', 'river', 'old-pine']) assert.ok(scene.tapTargets.some(entry => entry.id === id), id);
  scene.reset();
  assert.equal(rise.visible, true);
  assert.ok(Math.abs(hero.position.y + PINNED_DEPTH) < 1e-6);
  watchTo(scene, mountainTime)(0);
  assert.equal(rise.visible, false);
  assert.ok(Math.abs(hero.position.y) < 1e-6);
  loader.unload();
});

test('A New Friend: Tang rides up, the seal floats away, and Wukong leaps out from under the mountain', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('freed'), { playCue: cue => { cues.push(cue); return true; } });
  const hero = scene.scene.getObjectByName('Sun Wukong'), horse = scene.scene.getObjectByName('White horse'), seal = scene.scene.getObjectByName('Golden seal');
  const S = FREED_STEPS, L = FREED_LAYOUT;
  const to = watchTo(scene, freedTime);
  assert.ok(Math.abs(hero.position.y + PINNED_DEPTH) < 1e-6, 'still pinned at first');
  assert.ok(horse.position.z > 10, 'Tang starts far down the path');
  assert.ok(horse.getObjectByName('Tang Sanzang'), 'Tang rides the white horse');
  to((S.seal[0] + S.vanish) / 2);
  assert.ok(seal.position.y < 10, 'the seal floats down');
  to((S.leap[0] + S.leap[1]) / 2);
  assert.ok(hero.position.y > .2, 'Wukong leaps out');
  to(S.settle);
  assert.ok(Math.hypot(hero.position.x - L.wukongEnd[0], hero.position.z - L.wukongEnd[1]) < 1e-6, 'free, beside his master');
  assert.ok(Math.abs(hero.position.y) < 1e-6);
  assert.ok(Math.hypot(horse.position.x - L.horseEnd[0], horse.position.z - L.horseEnd[1]) < 1e-6);
  assert.ok(hero.getObjectByName('Golden staff').visible);
  for (const cue of ['hooves', 'giggle', 'bow', 'shine', 'sparkle', 'stone', 'leap', 'flip', 'cheer']) assert.ok(cues.includes(SOUNDS[cue]), cue);
  scene.reset();
  const target = scene.tapTargets.find(entry => entry.id === 'tang');
  assert.equal(target.cinematic(), RING_CINEMATIC);
  target.onTap({});
  run(scene, (RING.bow[0] + RING.bow[1]) / 2);
  const tangHero = scene.tapTargets.find(entry => entry.id === 'tang');
  assert.ok(tangHero);
  run(scene, RING.end + 1);
  for (const id of ['wukong', 'white-horse', 'fruit-bird', 'deer', 'rabbits', 'golden-seal', 'rolling-rock']) assert.ok(scene.tapTargets.some(entry => entry.id === id), id);
  scene.reset();
  assert.ok(hero.position.y === 0 && Math.abs(horse.position.z - L.horseEnd[1]) < 1e-6);
  assert.equal(seal.parent, scene.scene);
  watchTo(scene, freedTime)(0);
  assert.ok(Math.abs(hero.position.y + PINNED_DEPTH) < 1e-6 && horse.position.z > 10);
  loader.unload();
});

test('Journey to the West: Bajie eats the buns and joins, Sha wades out of the river, and the four set off', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('west'), { playCue: cue => { cues.push(cue); return true; } });
  const get = name => scene.scene.getObjectByName(name);
  const wukong = get('Sun Wukong'), bajie = get('Zhu Bajie'), sha = get('Sha Wujing'), horse = get('White horse');
  const buns = () => scene.scene.children.find(n => n.name === 'Bun stall').children.filter(n => n.name === 'Bun' && n.visible).length;
  const S = WEST_STEPS, L = WEST_LAYOUT;
  const to = watchTo(scene, westTime);
  assert.ok(buns() > 5, 'a pile of buns');
  assert.equal(sha.visible, false, 'Sha is still in the river');
  to(S.yawn[0]);
  assert.ok(buns() < 2, 'Bajie ate them');
  let highest = 0;
  for (let t = S.yawn[0]; t <= S.walk[1]; t += 1 / 30) { to(t); highest = Math.max(highest, horse.position.y); }
  assert.ok(highest > .5, 'Tang rides over the stone bridge');
  to(S.heave + .5);
  assert.ok(sha.visible && Math.abs(sha.position.y) < 1e-6, 'Sha out of the river');
  to(S.settle);
  const end = legs => legs[legs.length - 1][legs[legs.length - 1].length - 1];
  for (const [obj, at] of [[horse, end(L.horse)], [bajie, end(L.bajie)], [sha, end(L.sha)], [wukong, L.cloud[L.cloud.length - 1]]])
    assert.ok(Math.hypot(obj.position.x - at[0], obj.position.z - at[1]) < 1e-6, `${obj.name} on the road north`);
  assert.ok(wukong.position.y > 1, 'Wukong rides his magic cloud');
  for (const cue of ['munch', 'yawn', 'hooves', 'splash', 'heave', 'whoosh', 'cheer']) assert.ok(cues.includes(SOUNDS[cue]), cue);
  scene.reset();
  const target = scene.tapTargets.find(entry => entry.id === 'bajie');
  assert.equal(target.cinematic(), NAP_CINEMATIC);
  target.onTap({});
  run(scene, (NAP.nap[0] + NAP.nap[1]) / 2);
  assert.ok(get('Bajie bun').visible === false);
  run(scene, NAP.end + 1 - (NAP.nap[0] + NAP.nap[1]) / 2);
  for (const id of ['wukong', 'tang', 'sha', 'white-horse', 'bun-seller', 'farmer', 'water-buffalo', 'kite-children', 'magic-cloud', 'ducks', 'lanterns'])
    assert.ok(scene.tapTargets.some(entry => entry.id === id), id);
  scene.reset();
  assert.ok(buns() === 0 && sha.visible);
  watchTo(scene, westTime)(0);
  assert.ok(buns() > 5 && !sha.visible);
  loader.unload();
});

test('The White Bone Trickster: Wukong sees through the granny, her peaches are frogs, and she whirls away behind the rock', () => {
  assert.equal(at('trickster'), 8);
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('trickster'), { playCue: cue => { cues.push(cue); return true; } });
  const get = name => scene.scene.getObjectByName(name);
  const wukong = get('Sun Wukong'), trickster = get('White Bone Trickster'), beams = get('Golden eye beams');
  const look = () => trickster.children.filter(node => / look$/.test(node.name) && node.visible).map(node => node.name).join();
  const S = TRICKSTER_STEPS, L = TRICKSTER_LAYOUT;
  const to = watchTo(scene, TRICKSTER_TIME);
  assert.equal(look(), 'Granny look');
  assert.ok(wukong.position.x < -5, 'the friends start down the road');
  to(S.leap[0]);
  assert.ok(get('Basket peaches').visible && !get('Frog').visible, 'peaches in the basket');
  to(S.eyes[0] + .6);
  assert.ok(Math.hypot(wukong.position.x - L.wukong[0], wukong.position.z - L.wukong[1]) < 1e-6 && Math.abs(wukong.position.y) < 1e-6, 'Wukong stands between her and his friends');
  assert.equal(beams.visible, true, 'his golden eyes shine');
  assert.equal(look(), 'Granny look');
  to(S.reveal + .2);
  assert.equal(look(), 'Spirit look', 'the disguise is gone');
  assert.ok(!get('Basket peaches').visible && get('Frog').visible, 'and the peaches are frogs');
  to(S.settle - .15);
  assert.ok(Math.hypot(trickster.position.x - L.hiding[0], trickster.position.z - L.hiding[1]) < 1e-6 && Math.abs(trickster.position.y) < 1e-6, 'she hides behind the rock');
  assert.equal(beams.visible, false);
  for (const cue of ['hooves', 'oink', 'leap', 'shine', 'puff', 'croak', 'twirl', 'whoosh', 'cheer']) assert.ok(cues.includes(SOUNDS[cue]), cue);
  scene.reset();
  const target = id => scene.tapTargets.find(entry => entry.id === id);
  for (const expected of ['Pumpkin look', 'Granny look']) {
    target('white-bone-trickster').onTap({});
    run(scene, .5);
    assert.equal(look(), expected);
    run(scene, 2.5);
    assert.equal(look(), 'Spirit look');
  }
  assert.equal(target('wukong').cinematic(), SEE_CINEMATIC);
  target('wukong').onTap({});
  run(scene, (SEE.eyes[0] + SEE.reveal) / 2);
  assert.ok(look() === 'Granny look' && beams.visible, 'she tries once more, and he looks');
  run(scene, SEE.end + .5 - (SEE.eyes[0] + SEE.reveal) / 2);
  assert.ok(look() === 'Spirit look' && !beams.visible);
  for (const id of ['tang', 'bajie', 'sha', 'white-horse', 'fruit-basket', 'old-maple', 'deer']) assert.ok(target(id), id);
  scene.reset();
  assert.equal(look(), 'Spirit look');
  assert.ok(get('Frog').visible);
  loader.unload();
});

test('The Sacred Scrolls: the friends bow, the scrolls float out of the chest, and they fly home on a golden cloud', () => {
  assert.equal(at('scrolls'), 9);
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('scrolls'), { playCue: cue => { cues.push(cue); return true; } });
  const get = name => scene.scene.getObjectByName(name);
  const ferry = get('Ferry'), wukong = get('Sun Wukong'), scrolls = get('Sacred scrolls'), cloud = get('Golden ferry cloud');
  const S = SCROLLS_STEPS, L = SCROLLS_LAYOUT;
  const to = watchTo(scene, SCROLLS_TIME);
  assert.ok(wukong.position.z > 5 && !cloud.visible && !scrolls.visible, 'they walk up to the temple');
  to((S.bow[0] + S.bow[1]) / 2);
  assert.ok(['Sun Wukong', 'Tang Sanzang', 'Zhu Bajie', 'Sha Wujing'].every(name => get(name).position.z < 2.1), 'all four before the keeper');
  to(S.scrolls[1] + .1);
  assert.ok(scrolls.visible && scrolls.children.every(scroll => scroll.position.y > 2.8), 'three scrolls float over them');
  assert.ok(ferry.position.y < 1e-6, 'still on the ground');
  to((S.loop[0] + S.loop[1]) / 2);
  assert.ok(cloud.visible && ferry.position.y > 2, 'up in the air');
  to(S.settle - .1);
  assert.ok(Math.abs(ferry.position.y - L.hover) < .1 && Math.hypot(ferry.position.x - L.centre[0], ferry.position.z - L.centre[1]) < 1e-6);
  for (const cue of ['hooves', 'bow', 'treasure', 'shine', 'cheer', 'puff', 'whoosh', 'crown']) assert.ok(cues.includes(SOUNDS[cue]), cue);
  scene.reset();
  const target = id => scene.tapTargets.find(entry => entry.id === id);
  const sheet = get('Scroll sheet');
  target('sacred-scrolls').onTap({});
  run(scene, 1.2);
  assert.ok(sheet.scale.x > .95, 'the scrolls unroll');
  run(scene, 2);
  assert.ok(sheet.scale.x < .15);
  assert.equal(target('wukong').cinematic(), FLIGHT_CINEMATIC);
  target('wukong').onTap({});
  run(scene, (FLIGHT.loop[0] + FLIGHT.loop[1]) / 2);
  const half = ferryLoop(.5, FLIGHT);
  assert.ok(Math.hypot(ferry.position.x - half.x, ferry.position.z - half.z) < .1 && ferry.position.y > 2.5, 'another flight over the plaza');
  run(scene, FLIGHT.end);
  assert.ok(Math.hypot(ferry.position.x - L.centre[0], ferry.position.z - L.centre[1]) < 1e-6);
  for (const id of ['tang', 'bajie', 'sha', 'white-horse', 'scroll-keeper', 'golden-bell', 'lotus-pond', 'crane']) assert.ok(target(id), id);
  scene.reset();
  assert.ok(wukong.position.z < 1 && cloud.visible);
  loader.unload();
});

test('Choose Story leaves out a hidden story (still being built); a link can still open it', () => {
  const entry = readFileSync(new URL('../story.js', import.meta.url), 'utf8');
  assert.doesNotMatch(entry, /'monkey-king': \{[^}]*hidden: true/, 'The Monkey King is in Choose Story (user, 2026-12-20)');
  const make = tag => ({ tag, children: [], dataset: {}, attributes: {}, append(...nodes) { this.children.push(...nodes); },
    setAttribute(key, value) { this.attributes[key] = value; }, addEventListener() {} });
  const list = { ownerDocument: { createElement: make }, children: [], replaceChildren(...nodes) { this.children = nodes; } };
  renderStoryList(list, { current: 'a', select() {}, stories: {
    a: { title: 'A' }, b: { title: 'B', hidden: true }, c: { title: 'C' } } });
  assert.deepEqual(list.children.map(card => card.dataset.story), ['a', 'c']);
});

// Wukong is the centre of the camera (user, 2026-12-21): after the opening the camera orbits
// round where he is instead of round the middle of the set, and over its whole turn it clears
// the ground, lowered or not, in landscape and in portrait.
const WUKONG_POSES = [
  ['stone', STONE_POSE, stoneGround], ['cave', CAVE_POSE, caveSceneGround], ['temple', TEMPLE_POSE, templeSceneGround],
  ['palace', PALACE_POSE, palaceSceneGround], ['heaven', HEAVEN_POSE, heavenSceneGround], ['mountain', MOUNTAIN_POSE, mountainSceneGround],
  ['freed', FREED_POSE, freedGround], ['west', WEST_POSE, westGround],
  ['trickster', TRICKSTER_POSE, tricksterGround], ['scrolls', SCROLLS_POSE, scrollsGround],
];
for (const [id, pose, ground] of WUKONG_POSES) test(`${id}: the camera orbits round Wukong and clears the set all the way`, () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, story.load().sceneFactories.findIndex(entry => entry.id === id));
  assert.ok(!scene.config.rotateInPlace, 'the camera orbits instead of turning in place');
  assert.deepEqual(scene.target, pose.target);
  assert.equal(scene.config.intro, undefined, 'Watch scenes have no automatic opening');
  scene.watch.start();
  for (let i = 0; i < Math.ceil(scene.watch.duration * 60); i++) {
    scene.watch.update(1 / 60);
    scene.update(1 / 60);
  }
  scene.reset(); // the shell returns to Play at the end of Watch
  for (let i = 0; i < 60; i++) scene.update(1 / 60);
  scene.scene.updateMatrixWorld(true);
  const at = scene.scene.getObjectByName('Sun Wukong').getWorldPosition(new THREE.Vector3());
  assert.ok(Math.hypot(at.x - pose.target[0], at.z - pose.target[2]) < .3, `he is at the centre (${at.x.toFixed(2)}, ${at.z.toFixed(2)})`);
  assert.ok(pose.target[1] > at.y && pose.target[1] < at.y + CAST.wukong.height, 'the camera looks at his height');
  loader.unload();
  assert.equal(scene.config.turnRange, undefined, 'no horizontal limits');
  assert.equal(scene.config.turnLimit, undefined, 'no horizontal limits');
  assert.equal(scene.config.lookUpLimit, 55);
  assert.equal(scene.config.orbitGround, ground);
  const [from, to] = [-Math.PI, Math.PI];
  for (const scale of [1, PORTRAIT_SCALE]) for (const lower of [false, true]) {
    const orbit = createSceneOrbit(pose);
    orbit.setDistanceScale(scale);
    if (lower) { orbit.drag(0, 1, -1e6, 1); orbit.update(1e-3); orbit.release(); }
    for (let turn = from; turn <= to; turn += Math.PI / 90) {
      orbit.nudge(turn - orbit.angle);
      const { position: [x, y, z], target: [tx, ty, tz] } = orbit.pose();
      if (lower) assert.ok(Math.abs(Math.atan2(ty - y, Math.hypot(tx - x, tz - z)) * 180 / Math.PI - 55) < 1e-6);
      assert.ok(y > ground(x, z) + CAMERA_CLEARANCE, `${id} at ${(turn * 180 / Math.PI).toFixed(0)}° (scale ${scale}, lower ${lower})`);
    }
  }
});
