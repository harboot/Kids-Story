import { WAX_TIME } from '../stories/bees-and-honey/wax-watch.js';
import { BREAKFAST_TIME } from '../stories/bees-and-honey/breakfast-watch.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/bees-and-honey/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { SHARING_TIME } from '../stories/bees-and-honey/sharing-watch.js';
import { FANNING_TIME } from '../stories/bees-and-honey/fanning-watch.js';
import { DANCE_TIME } from '../stories/bees-and-honey/dance-watch.js';
import { RAIN_TIME } from '../stories/bees-and-honey/rain-watch.js';
import { NECTAR_TIME } from '../stories/bees-and-honey/nectar-watch.js';
import { POLLEN_TIME } from '../stories/bees-and-honey/pollen-watch.js';
import { MORNING_TIME } from '../stories/bees-and-honey/morning-watch.js';
import { FLIGHT_TIME } from '../stories/bees-and-honey/flight-watch.js';
import { MUSIC } from '../stories/bees-and-honey/music.js';
import { BED, CARRIERS, CLEAR, COMBS, DAIS, DOOR, PLACES } from '../stories/bees-and-honey/hive.js';
import { MORNING_INTRO, MORNING_LAYOUT as L, MORNING_POSE, MORNING_STEPS as S, WONDERS, WONDER_CINEMATICS, hiveGround } from '../stories/bees-and-honey/morning-scene.js';
import { FLIGHT_INTRO, FLIGHT_LAYOUT as FL, FLIGHT_POSE, FLIGHT_STEPS as FS, WONDERS as FLIGHT_WONDERS, WONDER_CINEMATICS as FLIGHT_CINEMATICS, yardGround } from '../stories/bees-and-honey/flight-scene.js';
import { NECTAR_INTRO, NECTAR_LAYOUT as NL, NECTAR_POSE, NECTAR_STEPS as NS, WONDERS as NECTAR_WONDERS, WONDER_CINEMATICS as NECTAR_CINEMATICS, nectarGround } from '../stories/bees-and-honey/nectar-scene.js';
import { POLLEN_INTRO, POLLEN_LAYOUT as PL, POLLEN_POSE, POLLEN_STEPS as PS, WONDERS as POLLEN_WONDERS, WONDER_CINEMATICS as POLLEN_CINEMATICS, pollenGround } from '../stories/bees-and-honey/pollen-scene.js';
import { DANCE_INTRO, DANCE_LAYOUT as DL, DANCE_POSE, DANCE_STEPS as DS, WONDERS as DANCE_WONDERS, WONDER_CINEMATICS as DANCE_CINEMATICS, danceGround } from '../stories/bees-and-honey/dance-scene.js';
import { HOPS, RAIN_INTRO, RAIN_LAYOUT as RL, RAIN_POSE, RAIN_STEPS as RS, WONDERS as RAIN_WONDERS, WONDER_CINEMATICS as RAIN_CINEMATICS, rainGround } from '../stories/bees-and-honey/rain-scene.js';
import { SHARING_INTRO, SHARING_LAYOUT as SL, SHARING_POSE, SHARING_STEPS as SS, STOPS, WONDERS as SHARING_WONDERS, WONDER_CINEMATICS as SHARING_CINEMATICS, heartAt, passAt, sharingGround } from '../stories/bees-and-honey/sharing-scene.js';
import { FANNING_INTRO, FANNING_LAYOUT as WL, FANNING_POSE, FANNING_STEPS as WS, WONDERS as FANNING_WONDERS, WONDER_CINEMATICS as FANNING_CINEMATICS, loftGround } from '../stories/bees-and-honey/fanning-scene.js';
import { WAX_INTRO, WAX_LAYOUT as KL, WAX_POSE, WAX_STEPS as KS, WING, WONDERS as WAX_WONDERS, WONDER_CINEMATICS as WAX_CINEMATICS, stairAt, treasuryGround } from '../stories/bees-and-honey/wax-scene.js';
import { BOOP, BREAKFAST_INTRO, BREAKFAST_LAYOUT as BL, BREAKFAST_POSE, BREAKFAST_STEPS as BS, WONDERS as BREAKFAST_WONDERS, WONDER_CINEMATICS as BREAKFAST_CINEMATICS, tableGround } from '../stories/bees-and-honey/breakfast-scene.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { shotPose } from '../core/story-watch.js';
import { createStoryIntro } from '../core/story-intro.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkColorMerge, checkMergeSafety, checkScaleAndTempo } from './helpers/story-checks.mjs';

// The queen is longer than a worker bee, and groups of bees are wider than Bibi, so they do
// not count for "the main character is the largest".
checkScaleAndTempo(story, { retap: true, main: 'bibi', scenery: /^(queen|court|pool|babies|pollen|fanners|door-flower|builders|carriers|drip|hive|hanging-hives|ladybird|dragonfly|frog|sunflowers|lavender|balloon|cloud|cottage|birds|flower|butterfly|hummingbird|bumblebee|mouse|snail|bluebells|mushrooms|waterfall|deer|apple|buds|nest|squirrel|woodpecker|dormouse|caterpillar|swing|sheep|windmill|sisters|cricket|beetle|bells|map|bar|glowworms|lanterns|leaf|ducks|carp|lily|turtle|hedgehog|ants|bamboo|line|vat|guard|scales|jars|cart|nurse|laundry|sleeper|builder|lamp|fanners|pool|moon|telescope|bats|moonflower|pinwheels|harp|tea|chimes|glowworms|owl|builders|rooms|picture|press|queen|candles|painter|clock|dancer|mouse|snail|crystals|child|keeper|hives|jar|teapot|vase|berries|cat|egg|pancakes|robin)$/ });
checkMergeSafety(story);
checkColorMerge(story, 'morning');
checkColorMerge(story, 'flight');
checkColorMerge(story, 'nectar');
checkColorMerge(story, 'pollen');
checkColorMerge(story, 'dance');
checkColorMerge(story, 'rain');
checkColorMerge(story, 'sharing');
checkColorMerge(story, 'fanning');
checkColorMerge(story, 'wax');
checkColorMerge(story, 'breakfast');
for (const scale of [1, PORTRAIT_SCALE]) test(`morning: the cameras clear the hive (scale ${scale})`, () => {
  for (const plan of [MORNING_INTRO, ...Object.values(WONDER_CINEMATICS)]) assertCameraClear(plan, hiveGround, 11.4, scale, MORNING_POSE);
});
test('every scene has its own music for several instruments', () => checkBandMusic(story, MUSIC, { beatsPerBar: 4 }));

const FACTORIES = story.load().sceneFactories;
function open(index = 0) {
  const { loader, scene } = buildScene(FACTORIES, index), find = name => scene.scene.getObjectByName(name);
  return { loader, scene, find, target: id => scene.tapTargets.find(entry => entry.id === id), run(seconds) { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); },
    at(name) { scene.scene.updateMatrixWorld(true); return find(name).getWorldPosition(new THREE.Vector3()); } };
}

test('a Learning story: Bibi and Titi are in every scene', () => {
  assert.equal(storyMetadata['bees-and-honey'].category, 'learning');
  FACTORIES.forEach((entry, index) => {
    if (story.scenes[index].kind === 'reading') return;
    const b = open(index), ids = b.scene.tapTargets.map(target => target.id);
    for (const id of ['bibi', 'titi']) assert.ok(ids.includes(id), `${entry.id}: ${id}`);
    b.loader.unload();
  });
  assert.deepEqual(MORNING_POSE.target, [...L.stage]);
});

test('morning: the play camera keeps clear of everything, at every turn and tilt', () => {
  assert.ok(COMBS.distance > CLEAR + 3 && CARRIERS.radius > CLEAR);
  const b = open(); b.run(S.settle + 1); b.scene.scene.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(), solid = [];
  b.scene.scene.traverse(node => { if (node.isMesh && node.material.visible !== false && !/Ray of sun|Sparkles|Golden dust/.test(node.name)) { solid.push(node); node.material.side = THREE.DoubleSide; } });
  for (const scale of [1, PORTRAIT_SCALE]) for (const tilt of [-1, 0, 1]) for (let i = 0; i < 16; i++) {
    const orbit = createSceneOrbit(MORNING_POSE); orbit.setDistanceScale(scale); orbit.nudge(i / 16 * Math.PI * 2); orbit.drag(0, 100, tilt * 100, 100);
    const { position } = orbit.pose(), eye = new THREE.Vector3(...position);
    for (let n = 0; n < 6; n++) { ray.set(eye, new THREE.Vector3(Math.sin(n), [0, .6, -.6][n % 3], Math.cos(n)).normalize()); ray.far = .35; const [hit] = ray.intersectObjects(solid, false); assert.ok(!hit, `${hit?.object.name || hit?.object.parent.name} is at the lens (scale ${scale}, tilt ${tilt}, turn ${i})`); }
  }
  b.loader.unload();
});

test('morning: from the normal pose nothing stands between the camera and Bibi, Titi or the queen', () => {
  const b = open(); b.run(S.settle + 1); b.scene.scene.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(), solid = [];
  b.scene.scene.traverseVisible(node => { if (node.isMesh && node.material.visible !== false && !/Ray of sun|Sparkles|Golden dust/.test(node.name)) solid.push(node); });
  const orbit = createSceneOrbit(MORNING_POSE), eye = new THREE.Vector3(...orbit.pose().position);
  for (const name of ['Bibi', 'Titi', 'Queen Bee']) {
    const head = b.find(name).getObjectByName('Bee head').getWorldPosition(new THREE.Vector3()); ray.set(eye, head.clone().sub(eye).normalize()); ray.far = 60;
    let node = ray.intersectObjects(solid, false)[0]?.object; while (node && node.name !== name) node = node.parent;
    assert.ok(node, `${name} can be seen`);
  }
  // The door stays open: what the camera sees through its middle is outside.
  const door = new THREE.Vector3(...DOOR.center), dir = door.clone().sub(new THREE.Vector3(0, 7, 6)).normalize(); ray.set(new THREE.Vector3(0, 7, 6), dir); ray.far = 200;
  const seen = ray.intersectObjects(solid, false).filter(hit => hit.object.name !== 'Bee crowd' && hit.object.name !== 'Petals on the wind')[0]; assert.ok(seen && seen.distance > door.distanceTo(new THREE.Vector3(0, 7, 6)) + 3, `the door is open, not ${seen?.object.name}`);
  b.loader.unload();
});

test('morning: the floor and the lids face up and into the hall', () => {
  const b = open(), floor = b.find('Hive floor').geometry.attributes.normal; for (let i = 0; i < floor.count; i++) assert.ok(floor.getY(i) > .3, 'the floor faces up');
  b.loader.unload();
});

test('morning: Bibi sleeps in her room, flies up on the comb and greets the queen; twice', () => {
  const b = open(), eyes = b.find('Bibi').getObjectByName('Bee eyes');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let t = 0, elapsed = 0; const to = time => { const end = MORNING_TIME(time); while (elapsed < end) { const dt = Math.min(1/60, end - elapsed); b.scene.watch.update(dt); b.scene.update(dt); elapsed += dt; } t = time; };
    to(1); assert.ok(eyes.scale.y < .2, 'asleep'); assert.ok(b.at('Bibi').distanceTo(new THREE.Vector3(...L.bed)) < .05); assert.ok(b.at('Queen Bee').x > 7);
    to(S.yawn[0] + .6); assert.ok(eyes.scale.y > .8, 'awake'); assert.ok(b.find('Bibi').getObjectByName('Bee mouth').visible, 'a yawn');
    to((S.fly[0] + S.fly[1]) / 2); assert.ok(b.at('Bibi').y > BED.top + .5, 'in the air');
    to(S.bow[0]); assert.ok(b.at('Bibi').distanceTo(new THREE.Vector3(...L.stage)) < .02); const queen = b.at('Queen Bee'); assert.ok(Math.hypot(queen.x - DAIS.x, queen.z - DAIS.z) < .02);
    to(S.settle + .2); assert.ok(b.at('Bibi').distanceTo(new THREE.Vector3(...L.stage)) < .02); for (const z of b.scene.scene.getObjectsByProperty('name', 'Sleepy z')) assert.ok(!z.visible);
    b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('morning: Bibi clears the Watch camera, and fits in her room', () => {
  for (const scale of [1, PORTRAIT_SCALE]) {
    const b = open(), bibi = b.find('Bibi'), { shots, duration } = b.scene.watch;
    b.scene.watch.start();
    for (let frame = 0; frame < duration * 60; frame++) {
      b.scene.watch.update(1 / 60); b.scene.update(1 / 60);
      const near = bibi.position.distanceTo(new THREE.Vector3(...shotPose(shots, (frame + 1) / 60, duration, scale).position));
      assert.ok(near > 1.9, `${near.toFixed(2)} from the camera at ${(frame / 60).toFixed(2)} s (scale ${scale})`);
    }
    b.loader.unload();
  }
  const b = open(); b.scene.watch.start(); b.scene.watch.update(MORNING_TIME(1)); b.scene.update(0); b.scene.scene.updateMatrixWorld(true); const box = new THREE.Box3();
  b.find('Bibi').traverse(node => { if (node.isMesh && !node.isInstancedMesh && node.visible && node.material.visible !== false) { node.geometry.computeBoundingBox(); box.union(node.geometry.boundingBox.clone().applyMatrix4(node.matrixWorld)); } });
  assert.ok(box.min.y > BED.floor && box.max.y < BED.top + .05 && box.min.z > -BED.front, `${box.min.toArray()} ${box.max.toArray()}`);
  b.loader.unload();
});

test('morning: nothing jumps between frames, from the opening through the three wonders', () => {
  const b = open(), nodes = []; b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const figures = ['Bibi', 'Titi', 'Queen Bee', 'Helper bee'].map(b.find), from = figures.map(one => one.position.clone()), turns = nodes.map(node => node.quaternion.clone());
  const watch = (seconds, label) => { for (let frame = 0; frame < seconds * 60; frame++) {
    b.scene.update(1 / 60); const when = `${label} ${(frame / 60).toFixed(2)} s`;
    figures.forEach((one, i) => { const step = one.position.distanceTo(from[i]); assert.ok(step < .14, `${one.name} moves ${step.toFixed(2)} at ${when}`); from[i].copy(one.position); });
    nodes.forEach((node, i) => { const turn = node.quaternion.angleTo(turns[i]); assert.ok(turn < .15, `${node.name} (${node.parent?.name}) turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); });
  } };
  watch(S.settle + 2, 'opening');
  for (const name of WONDERS.order) { b.target('bibi').onTap({}); watch(WONDERS[name].end + 1, name); }
  for (const id of ['titi', 'queen', 'court']) { b.target(id).onTap({}); watch(4, id); }
  b.loader.unload();
});

test('morning: the organ, the sneeze and the whirl take turns', () => {
  const b = open(), bibi = b.target('bibi');
  assert.ok(bibi.cinematic(), 'Play is ready immediately');
  b.run(S.settle + 1);
  for (const name of [...WONDERS.order, WONDERS.order[0]]) {
    assert.equal(bibi.cinematic(), WONDER_CINEMATICS[name]); bibi.onTap({}); b.run(3);
    assert.equal(b.find('Pollen cloud').visible, name === 'sneeze'); assert.equal(b.find('Pollen dots').visible, name === 'sneeze'); assert.equal(b.find('Honey ribbon').visible, name === 'whirl');
    assert.equal(bibi.cinematic(), null); bibi.onTap({}); // a tap in the middle only makes her wiggle
    b.run(WONDERS[name].end - 2);
    for (const hidden of ['Pollen cloud', 'Pollen dots', 'Honey ribbon']) assert.equal(b.find(hidden).visible, false, hidden);
    assert.ok(b.at('Bibi').distanceTo(new THREE.Vector3(...L.stage)) < .01, `${name}: back on the comb`);
  }
  b.loader.unload();
});

test('morning: low things in the camera ring stay low, and nobody stands in a wall', () => {
  for (const [name, [x, y, z]] of Object.entries(PLACES)) { const r = Math.hypot(x, z); assert.ok(r > 3.4 && r < 14 && y < 1.5, `${name} at ${r.toFixed(1)}`); }
});

test('morning: with reduced motion the scene opens on its settled pose', () => {
  const scene = FACTORIES[0].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60);
  assert.ok(scene.scene.getObjectByName('Bibi').position.distanceTo(new THREE.Vector3(...L.stage)) < 1e-6);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`flight: the cameras clear the garden and the hive (scale ${scale})`, () => {
  for (const plan of [FLIGHT_INTRO, ...Object.values(FLIGHT_CINEMATICS)]) assertCameraClear(plan, yardGround, 9.4, scale, FLIGHT_POSE);
});

test('flight: the Play and Watch cameras touch nothing', () => {
  const b = open(1), ray = new THREE.Raycaster(), solid = [], skip = /Sky|Sun$|Cloud puffs|Sparkles|Drifting/;
  b.scene.scene.traverse(node => { if (node.isMesh && node.material.visible !== false && !skip.test(node.name)) { solid.push(node); node.material.side = THREE.DoubleSide; } });
  const clear = (position, when) => { const eye = new THREE.Vector3(...position); for (let n = 0; n < 6; n++) { ray.set(eye, new THREE.Vector3(Math.sin(n), [0, .6, -.6][n % 3], Math.cos(n)).normalize()); ray.far = .5; const [hit] = ray.intersectObjects(solid, false); assert.ok(!hit, `${hit?.object.name || hit?.object.parent.name} is at the lens, ${when}`); } };
  for (const scale of [1, PORTRAIT_SCALE]) {
    b.scene.reset(); const bibi = b.find('Bibi'), { shots, duration } = b.scene.watch; b.scene.watch.start();
    for (let frame = 0; frame < duration * 60; frame++) {
      b.scene.watch.update(1 / 60); b.scene.update(1 / 60); const { position } = shotPose(shots, (frame + 1) / 60, duration, scale), near = bibi.position.distanceTo(new THREE.Vector3(...position)), when = `${(frame / 60).toFixed(2)} s (scale ${scale})`;
      assert.ok(near > 2.4, `Bibi is ${near.toFixed(2)} from the camera at ${when}`); if (frame % 15 === 0) { b.scene.scene.updateMatrixWorld(true); clear(position, when); }
    }
    for (const tilt of [-1, 0, 1]) for (let i = 0; i < 12; i++) { const turned = createSceneOrbit(FLIGHT_POSE); turned.setDistanceScale(scale); turned.nudge(i / 12 * Math.PI * 2); turned.drag(0, 100, tilt * 100, 100); clear(turned.pose().position, `scale ${scale}, tilt ${tilt}, turn ${i}`); }
  }
  b.loader.unload();
});

test('flight: Bibi walks out of the door, jumps after three hops and flies to the middle; twice', () => {
  const b = open(1), lawn = b.find('Lawn').geometry.attributes.normal, board = new THREE.Vector3(...FL.edge);
  for (let i = 0; i < lawn.count; i++) assert.ok(lawn.getY(i) > .2, 'the lawn faces up');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let t = 0, elapsed = 0; const to = time => { const end = FLIGHT_TIME(time); while (elapsed < end) { const dt = Math.min(1/60, end - elapsed); b.scene.watch.update(dt); b.scene.update(dt); elapsed += dt; } t = time; };
    to(.5); assert.ok(b.at('Bibi').distanceTo(new THREE.Vector3(...FL.inside)) < .05, 'inside'); to(FS.walk[1] + .1); assert.ok(b.at('Bibi').distanceTo(board) < .05, 'on the board');
    to(FS.hops[1] + .21); assert.ok(b.at('Bibi').y > board.y + .3, 'a hop'); to(9); assert.ok(Math.hypot(b.at('Bibi').x, b.at('Bibi').z) > 3.5, 'round the garden');
    to(FS.settle + .2); assert.ok(b.at('Bibi').distanceTo(new THREE.Vector3(...FL.middle)) < .16); assert.ok(b.at('Titi').distanceTo(new THREE.Vector3(...FL.titi)) < .7); b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('flight: Bibi and Titi keep apart, and nothing jumps between frames', () => {
  const b = open(1), nodes = []; b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const pair = ['Bibi', 'Titi'].map(b.find), from = pair.map(one => one.position.clone()), turns = nodes.map(node => node.quaternion.clone());
  const watch = (seconds, label) => { for (let frame = 0; frame < seconds * 60; frame++) {
    b.scene.update(1 / 60); const when = `${label} ${(frame / 60).toFixed(2)} s`;
    pair.forEach((one, i) => { const step = one.position.distanceTo(from[i]); assert.ok(step < .16, `${one.name} moves ${step.toFixed(2)} at ${when}`); from[i].copy(one.position); });
    assert.ok(pair[0].position.distanceTo(pair[1].position) > 1.5, `they meet at ${when}`);
    nodes.forEach((node, i) => { const turn = node.quaternion.angleTo(turns[i]); assert.ok(turn < .15, `${node.name} (${node.parent?.name}) turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); });
  } };
  watch(FS.settle + 2, 'opening');
  for (const name of FLIGHT_WONDERS.order) { b.target('bibi').onTap({}); watch(FLIGHT_WONDERS[name].end + 1, name); }
  b.target('titi').onTap({}); watch(4, 'titi');
  b.loader.unload();
});

test('flight: the loops, the cloud and the sisters take turns', () => {
  const b = open(1), bibi = b.target('bibi'), shown = { loops: 'Rainbow trail', bounce: 'Bouncy cloud', friends: 'Sister bees' };
  assert.ok(bibi.cinematic(), 'Play is ready immediately'); b.run(FS.settle + 1);
  for (const name of [...FLIGHT_WONDERS.order, 'loops']) {
    assert.equal(bibi.cinematic(), FLIGHT_CINEMATICS[name]); bibi.onTap({}); b.run(3);
    for (const [key, node] of Object.entries(shown)) assert.equal(b.find(node).visible, key === name, `${name}: ${node}`);
    assert.equal(bibi.cinematic(), null); b.run(FLIGHT_WONDERS[name].end - 2);
    for (const node of Object.values(shown)) assert.ok(!b.find(node).visible, `${name}: ${node} is gone`);
    assert.ok(b.at('Bibi').distanceTo(new THREE.Vector3(...FL.middle)) < .16, `${name}: back in the middle`);
  }
  b.loader.unload();
});

test('flight: with reduced motion the scene opens in the middle of the sky', () => {
  const scene = FACTORIES[1].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.ok(scene.scene.getObjectByName('Bibi').position.distanceTo(new THREE.Vector3(...FL.middle)) < .2);
});

test('flight: the hives hang in the tree, nothing hides Bibi, and mountains stand all round', () => {
  const b = open(1), ray = new THREE.Raycaster(), solid = []; b.scene.scene.traverseVisible(node => { if (node.isMesh && node.material.visible !== false && !/Sky|Cloud puffs|Sparkles|Drifting/.test(node.name)) solid.push(node); });
  const first = (from, to) => { ray.set(from, to.clone().sub(from).normalize()); ray.far = 200; return ray.intersectObjects(solid, false)[0]; }, under = (node, name) => { while (node && node.name !== name) node = node.parent; return Boolean(node); };
  assert.equal(b.scene.scene.getObjectsByProperty('name', 'Hanging hive').length, 5);
  for (const scale of [1, PORTRAIT_SCALE]) {
    b.scene.reset(); const orbit = createSceneOrbit(FLIGHT_POSE), intro = createStoryIntro(FLIGHT_INTRO); orbit.setDistanceScale(scale); intro.play();
    for (let frame = 0; frame < FS.settle * 60; frame++) {
      b.scene.update(1 / 60); intro.update(1 / 60); const t = frame / 60; if (frame % 30 || t < FS.walk[1]) continue;
      b.scene.scene.updateMatrixWorld(true); const eye = new THREE.Vector3(...intro.apply(orbit.pose(), scale).position), hit = first(eye, b.find('Bibi').getObjectByName('Bee head').getWorldPosition(new THREE.Vector3()));
      assert.ok(under(hit?.object, 'Bibi'), `${hit?.object.name || hit?.object.parent?.name} hides Bibi at ${t} s (scale ${scale})`);
    }
  }
  const peaks = b.find('Mountains'), normals = peaks.geometry.attributes.normal; for (let i = 0; i < normals.count; i++) assert.ok(normals.getY(i) > 0, 'the slopes face up');
  const high = new THREE.Raycaster(); let seen = 0; for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; high.set(new THREE.Vector3(0, 8, 0), new THREE.Vector3(Math.sin(a), .13, Math.cos(a)).normalize()); if (high.intersectObject(peaks).length) seen++; }
  assert.ok(seen > 30, `mountains on ${seen} of 36 sides`);
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`nectar: the cameras clear the flower and the meadow (scale ${scale})`, () => {
  for (const plan of [NECTAR_INTRO, ...Object.values(NECTAR_CINEMATICS)]) assertCameraClear(plan, nectarGround, 9.4, scale, NECTAR_POSE);
});

test('nectar: the cameras touch nothing, and nothing hides Bibi once she has landed', () => {
  const b = open(2), ray = new THREE.Raycaster(), solid = [], skip = /Sky|Sun$|Cloud puffs|Sparkles|Floating seeds|Working bees|Nectar fountain|Honey hiccups/;
  b.scene.scene.traverse(node => { if (node.isMesh && node.material.visible !== false && !skip.test(node.name)) { solid.push(node); node.material.side = THREE.DoubleSide; } });
  const clear = (eye, when) => { for (let n = 0; n < 6; n++) { ray.set(eye, new THREE.Vector3(Math.sin(n), [0, .6, -.6][n % 3], Math.cos(n)).normalize()); ray.far = .4; const [hit] = ray.intersectObjects(solid, false); assert.ok(!hit, `${hit?.object.name || hit?.object.parent.name} is at the lens at ${when}`); } };
  const seen = (eye, when) => { const head = b.find('Bibi').getObjectByName('Bee head').getWorldPosition(new THREE.Vector3()); ray.set(eye, head.sub(eye).normalize()); ray.far = 60; const hit = ray.intersectObjects(solid.filter(node => { for (let one = node; one; one = one.parent) if (!one.visible) return false; return true; }), false)[0]; let node = hit?.object; while (node && node.name !== 'Bibi') node = node.parent; assert.ok(node, `${hit?.object.name || hit?.object.parent?.name} hides Bibi at ${when}`); };
  for (const scale of [1, PORTRAIT_SCALE]) {
    b.scene.reset(); const orbit = createSceneOrbit(NECTAR_POSE), intro = createStoryIntro(NECTAR_INTRO), bibi = b.find('Bibi'); orbit.setDistanceScale(scale); intro.play();
    for (let frame = 0; frame < NS.settle * 60; frame++) {
      b.scene.update(1 / 60); intro.update(1 / 60); const eye = new THREE.Vector3(...intro.apply(orbit.pose(), scale).position), when = `${(frame / 60).toFixed(2)} s (scale ${scale})`, near = bibi.position.distanceTo(eye);
      assert.ok(near > 1.9, `Bibi is ${near.toFixed(2)} from the camera at ${when}`); if (frame % 15 === 0) { b.scene.scene.updateMatrixWorld(true); clear(eye, when); if (frame / 60 > NS.fly[1]) seen(eye, when); }
    }
    for (const tilt of [-1, 0, 1]) for (let i = 0; i < 12; i++) { const turned = createSceneOrbit(NECTAR_POSE); turned.setDistanceScale(scale); turned.nudge(i / 12 * Math.PI * 2); turned.drag(0, 100, tilt * 100, 100); clear(new THREE.Vector3(...turned.pose().position), `scale ${scale}, tilt ${tilt}, turn ${i}`); }
  }
  b.loader.unload();
});

test('nectar: the bud opens, she lands, and her tongue reaches the nectar; twice', () => {
  const b = open(2), stand = new THREE.Vector3(...NL.stand), box = new THREE.Box3(), ground = b.find('Meadow ground').geometry.attributes.normal;
  for (let i = 0; i < ground.count; i++) assert.ok(ground.getY(i) > .1, 'the meadow faces up');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let t = 0, elapsed = 0; const to = time => { const end = NECTAR_TIME(time); while (elapsed < end) { const dt = Math.min(1/60, end - elapsed); b.scene.watch.update(dt); b.scene.update(dt); elapsed += dt; } t = time; }, petal = b.find('Giant petal');
    to(.5); assert.ok(petal.rotation.x < -1.1, 'a bud'); to(NS.open[1] + .1); assert.ok(petal.rotation.x > -.2, 'open');
    to(NS.fly[1] + .1); assert.ok(b.at('Bibi').distanceTo(stand) < .05, 'landed');
    to(8.5); b.scene.scene.updateMatrixWorld(true); const tongue = b.find('Bibi').getObjectByName('Bee tongue'), tip = tongue.localToWorld(new THREE.Vector3(0, -1, 0)); box.setFromObject(b.find('Nectar'));
    assert.ok(tongue.visible && tip.x > box.min.x && tip.x < box.max.x && tip.z > box.min.z && tip.z < box.max.z, `the tongue is over the well: ${tip.toArray()}`); assert.ok(tip.y < box.max.y + .06 && tip.y > box.max.y - .4, `the tip is at ${tip.y.toFixed(2)}, the nectar at ${box.max.y.toFixed(2)}`);
    to(NS.settle + .2); assert.ok(!tongue.visible && b.find('Bibi').getObjectByName('Honey tummy').visible, 'a honey tummy'); assert.ok(b.at('Bibi').distanceTo(stand) < .02); assert.ok(b.at('Titi').distanceTo(new THREE.Vector3(...NL.titi)) < .05); b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('nectar: Bibi and Titi keep apart, and nothing jumps between frames', () => {
  const b = open(2), nodes = []; b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const pair = ['Bibi', 'Titi'].map(b.find), from = pair.map(one => one.position.clone()), turns = nodes.map(node => node.quaternion.clone());
  const watch = (seconds, label) => { for (let frame = 0; frame < seconds * 60; frame++) {
    b.scene.update(1 / 60); const when = `${label} ${(frame / 60).toFixed(2)} s`;
    pair.forEach((one, i) => { const step = one.position.distanceTo(from[i]); assert.ok(step < .16, `${one.name} moves ${step.toFixed(2)} at ${when}`); from[i].copy(one.position); });
    assert.ok(pair[0].position.distanceTo(pair[1].position) > 1.5, `they meet at ${when}`);
    nodes.forEach((node, i) => { const turn = node.quaternion.angleTo(turns[i]); assert.ok(turn < .15, `${node.name} (${node.parent?.name}) turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); });
  } };
  watch(NS.settle + 2, 'opening');
  for (const name of NECTAR_WONDERS.order) { b.target('bibi').onTap({}); watch(NECTAR_WONDERS[name].end + 1, name); }
  for (const id of ['titi', 'flower']) { b.target(id).onTap({}); watch(4, id); }
  b.loader.unload();
});

test('nectar: the big drink, the petal ride and the fountain take turns', () => {
  const b = open(2), bibi = b.target('bibi'), stand = new THREE.Vector3(...NL.stand);
  assert.ok(bibi.cinematic(), 'Play is ready immediately'); b.run(NS.settle + 1);
  for (const name of [...NECTAR_WONDERS.order, 'drink']) {
    assert.equal(bibi.cinematic(), NECTAR_CINEMATICS[name]); bibi.onTap({}); b.run(3);
    assert.equal(b.find('Bibi').getObjectByName('Bee tongue').visible, name === 'drink'); assert.equal(b.find('Nectar fountain').visible, name === 'fountain');
    if (name === 'ride') assert.ok(Math.hypot(b.at('Bibi').x, b.at('Bibi').z) > 2.4, 'out on the petals'); if (name === 'fountain') assert.ok(b.at('Bibi').y > stand.y + 1.3, 'lifted up');
    assert.equal(bibi.cinematic(), null); b.run(2); assert.equal(b.find('Honey hiccups').visible, name === 'drink'); b.run(NECTAR_WONDERS[name].end - 4);
    for (const node of ['Nectar fountain', 'Honey hiccups', 'Bee tongue']) assert.ok(!b.find(node).visible, `${name}: ${node} is gone`);
    assert.ok(b.at('Bibi').distanceTo(stand) < .01, `${name}: back on the heart`);
  }
  b.loader.unload();
});

test('nectar: with reduced motion the flower is open and Bibi stands on it', () => {
  const scene = FACTORIES[2].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.ok(scene.scene.getObjectByName('Bibi').position.distanceTo(new THREE.Vector3(...NL.stand)) < .01); assert.ok(scene.scene.getObjectByName('Giant petal').rotation.x > -.2);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`pollen: the cameras clear the flowers and the tree (scale ${scale})`, () => {
  for (const plan of [POLLEN_INTRO, ...Object.values(POLLEN_CINEMATICS)]) assertCameraClear(plan, pollenGround, 9.4, scale, POLLEN_POSE);
});

test('pollen: the cameras touch nothing, and nothing hides Bibi in her flowers', () => {
  const b = open(3), ray = new THREE.Raycaster(), solid = [], skip = /Sky|Sun$|Cloud puffs|Sparkles|Drifting petals|Golden grains|Whirling petals/;
  b.scene.scene.traverse(node => { if (node.isMesh && node.material.visible !== false && !skip.test(node.name)) { solid.push(node); node.material.side = THREE.DoubleSide; } });
  const clear = (eye, when) => { for (let n = 0; n < 6; n++) { ray.set(eye, new THREE.Vector3(Math.sin(n), [0, .6, -.6][n % 3], Math.cos(n)).normalize()); ray.far = .4; const [hit] = ray.intersectObjects(solid, false); assert.ok(!hit, `${hit?.object.name || hit?.object.parent.name} is at the lens at ${when}`); } };
  const seen = (eye, when) => { const head = b.find('Bibi').getObjectByName('Bee head').getWorldPosition(new THREE.Vector3()); ray.set(eye, head.sub(eye).normalize()); ray.far = 60; const hit = ray.intersectObjects(solid.filter(node => { for (let one = node; one; one = one.parent) if (!one.visible) return false; return true; }), false)[0]; let node = hit?.object; while (node && node.name !== 'Bibi') node = node.parent; assert.ok(node, `${hit?.object.name || hit?.object.parent?.name} hides Bibi at ${when}`); };
  for (const scale of [1, PORTRAIT_SCALE]) {
    b.scene.reset(); const orbit = createSceneOrbit(POLLEN_POSE), intro = createStoryIntro(POLLEN_INTRO), bibi = b.find('Bibi'); orbit.setDistanceScale(scale); intro.play();
    for (let frame = 0; frame < PS.settle * 60; frame++) {
      b.scene.update(1 / 60); intro.update(1 / 60); const eye = new THREE.Vector3(...intro.apply(orbit.pose(), scale).position), when = `${(frame / 60).toFixed(2)} s (scale ${scale})`, near = bibi.position.distanceTo(eye);
      assert.ok(near > 1.9, `Bibi is ${near.toFixed(2)} from the camera at ${when}`); if (frame % 15 === 0) { b.scene.scene.updateMatrixWorld(true); clear(eye, when); if (frame / 60 > PS.fly[1] && (frame / 60 < PS.carry[0] || frame / 60 > PS.home[1])) seen(eye, when); }
    }
    for (const tilt of [-1, 0, 1]) for (let i = 0; i < 12; i++) { const turned = createSceneOrbit(POLLEN_POSE); turned.setDistanceScale(scale); turned.nudge(i / 12 * Math.PI * 2); turned.drag(0, 100, tilt * 100, 100); clear(new THREE.Vector3(...turned.pose().position), `scale ${scale}, tilt ${tilt}, turn ${i}`); }
  }
  b.loader.unload();
});

test('pollen: Bibi and Titi keep apart, and nothing jumps between frames', () => {
  const b = open(3), nodes = []; b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const pair = ['Bibi', 'Titi'].map(b.find), from = pair.map(one => one.position.clone()), turns = nodes.map(node => node.quaternion.clone());
  const watch = (seconds, label) => { for (let frame = 0; frame < seconds * 60; frame++) {
    b.scene.update(1 / 60); const when = `${label} ${(frame / 60).toFixed(2)} s`;
    pair.forEach((one, i) => { const step = one.position.distanceTo(from[i]); assert.ok(step < .16, `${one.name} moves ${step.toFixed(2)} at ${when}`); from[i].copy(one.position); });
    assert.ok(pair[0].position.distanceTo(pair[1].position) > 1.5, `they meet at ${when}`);
    nodes.forEach((node, i) => { for (let one = node; one; one = one.parent) if (!one.visible) { turns[i].copy(node.quaternion); return; } const turn = node.quaternion.angleTo(turns[i]); assert.ok(turn < .15, `${node.name} (${node.parent?.name}) turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); });
  } };
  watch(PS.settle + 2, 'opening');
  for (const name of POLLEN_WONDERS.order) { b.target('bibi').onTap({}); watch(POLLEN_WONDERS[name].end + 1, name); }
  for (const id of ['titi', 'buds', 'apple']) { b.target(id).onTap({}); watch(4, id); }
  b.loader.unload();
});

test('pollen: from flower to flower: dust on her legs, petals fall and an apple grows; twice', () => {
  const b = open(3), near = (name, spot) => b.at(name).distanceTo(new THREE.Vector3(...spot)), grains = () => b.find('Bibi').getObjectByName('Pollen'), petal = () => b.find('Apple blossom').getObjectByName('Blossom petal');
  const ground = b.find('Orchard ground').geometry.attributes.normal; for (let i = 0; i < ground.count; i++) assert.ok(ground.getY(i) > .1, 'the orchard faces up');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let t = 0, elapsed = 0; const to = time => { const end = POLLEN_TIME(time); while (elapsed < end) { const dt = Math.min(1/60, end - elapsed); b.scene.watch.update(dt); b.scene.update(dt); elapsed += dt; } t = time; };
    to(PS.fly[1] + .1); assert.ok(near('Bibi', PL.first) < .05, 'in the first flower'); assert.ok(!grains().visible, 'still clean'); assert.ok(!b.find('Apple').visible, 'no apple yet');
    to(PS.roll[1] + .05); assert.ok(grains().visible && b.find('Golden grains').visible, 'full of pollen'); to(PS.sprinkle[0] + .5); assert.ok(near('Bibi', PL.hover) < .2, 'over the next flower'); assert.ok(petal().visible, 'in blossom');
    to(PS.settle + .2); assert.ok(near('Bibi', PL.stand) < .02 && near('Titi', PL.titi) < .05); assert.ok(b.find('Apple').visible && !petal().visible, 'an apple in place of the flower'); assert.ok(b.find('Apple skin').material.color.r > .7 && b.find('Apple skin').material.color.g < .2, 'a red apple'); b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('pollen: the ring of buds, the new apple and the whirl of petals take turns', () => {
  const b = open(3), bibi = b.target('bibi'), stand = new THREE.Vector3(...PL.stand);
  assert.ok(bibi.cinematic(), 'Play is ready immediately'); b.run(PS.settle + 1);
  for (const name of [...POLLEN_WONDERS.order, 'wreath']) {
    assert.equal(bibi.cinematic(), POLLEN_CINEMATICS[name]); bibi.onTap({}); b.run(2.6);
    assert.equal(b.find('Whirling petals').visible, name === 'whirl'); assert.equal(b.find('Apple').visible, name !== 'apple', `${name}: the apple`); assert.equal(bibi.cinematic(), null);
    if (name === 'apple') { b.run(3.4); assert.ok(b.at('Bibi').distanceTo(new THREE.Vector3(...PL.seat)) < .05, 'she sits on the apple'); b.run(-6 + POLLEN_WONDERS.apple.end + .6); } else b.run(POLLEN_WONDERS[name].end - 2);
    for (const node of ['Whirling petals', 'Golden grains']) assert.ok(!b.find(node).visible, `${name}: ${node} is gone`);
    assert.ok(b.find('Apple').visible && b.at('Apple').distanceTo(new THREE.Vector3(...PL.apple)) < .01, `${name}: the apple hangs there`); assert.ok(b.at('Bibi').distanceTo(stand) < .01, `${name}: back in her flower`);
  }
  b.loader.unload();
});

test('pollen: with reduced motion Bibi stands in her flower beside the apple', () => {
  const scene = FACTORIES[3].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.ok(scene.scene.getObjectByName('Bibi').position.distanceTo(new THREE.Vector3(...PL.stand)) < .01); assert.ok(scene.scene.getObjectByName('Apple').visible);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`dance: the cameras clear the stage (scale ${scale})`, () => {
  for (const plan of [DANCE_INTRO, ...Object.values(DANCE_CINEMATICS)]) assertCameraClear(plan, danceGround, 9.4, scale, DANCE_POSE);
});

test('dance: the cameras touch nothing, and nothing hides Bibi on the stage', () => {
  const b = open(4), ray = new THREE.Raycaster(), solid = [], skip = /Sky|Sun$|Cloud puffs|Sparkles|Flying guests|Scouts|Way of dots/;
  b.scene.scene.traverse(node => { if (node.isMesh && node.material.visible !== false && !skip.test(node.name)) { solid.push(node); node.material.side = THREE.DoubleSide; } });
  const clear = (eye, when) => { for (let n = 0; n < 6; n++) { ray.set(eye, new THREE.Vector3(Math.sin(n), [0, .6, -.6][n % 3], Math.cos(n)).normalize()); ray.far = .4; const [hit] = ray.intersectObjects(solid, false); assert.ok(!hit, `${hit?.object.name || hit?.object.parent.name} is at the lens at ${when}`); } };
  const seen = (eye, when) => { const head = b.find('Bibi').getObjectByName('Bee head').getWorldPosition(new THREE.Vector3()); ray.set(eye, head.sub(eye).normalize()); ray.far = 60; const hit = ray.intersectObjects(solid.filter(node => { for (let one = node; one; one = one.parent) if (!one.visible) return false; return true; }), false)[0]; let node = hit?.object; while (node && node.name !== 'Bibi') node = node.parent; assert.ok(node, `${hit?.object.name || hit?.object.parent?.name} hides Bibi at ${when}`); };
  for (const scale of [1, PORTRAIT_SCALE]) {
    b.scene.reset(); const orbit = createSceneOrbit(DANCE_POSE), intro = createStoryIntro(DANCE_INTRO), bibi = b.find('Bibi'); orbit.setDistanceScale(scale); intro.play();
    for (let frame = 0; frame < DS.settle * 60; frame++) {
      b.scene.update(1 / 60); intro.update(1 / 60); const eye = new THREE.Vector3(...intro.apply(orbit.pose(), scale).position), when = `${(frame / 60).toFixed(2)} s (scale ${scale})`, near = bibi.position.distanceTo(eye);
      assert.ok(near > 1.9, `Bibi is ${near.toFixed(2)} from the camera at ${when}`); if (frame % 15 === 0) { b.scene.scene.updateMatrixWorld(true); clear(eye, when); if (frame / 60 > DS.fly[1] ) seen(eye, when); }
    }
    for (const tilt of [-1, 0, 1]) for (let i = 0; i < 12; i++) { const turned = createSceneOrbit(DANCE_POSE); turned.setDistanceScale(scale); turned.nudge(i / 12 * Math.PI * 2); turned.drag(0, 100, tilt * 100, 100); clear(new THREE.Vector3(...turned.pose().position), `scale ${scale}, tilt ${tilt}, turn ${i}`); }
  }
  b.loader.unload();
});

test('dance: Bibi and Titi keep apart, and nothing jumps between frames', () => {
  const b = open(4), nodes = []; b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const pair = ['Bibi', 'Titi'].map(b.find), from = pair.map(one => one.position.clone()), turns = nodes.map(node => node.quaternion.clone());
  const watch = (seconds, label) => { for (let frame = 0; frame < seconds * 60; frame++) {
    b.scene.update(1 / 60); const when = `${label} ${(frame / 60).toFixed(2)} s`;
    pair.forEach((one, i) => { const step = one.position.distanceTo(from[i]); assert.ok(step < .16, `${one.name} moves ${step.toFixed(2)} at ${when}`); from[i].copy(one.position); });
    assert.ok(pair[0].position.distanceTo(pair[1].position) > 1.5, `they meet at ${when}`);
    b.find('Sisters').children.forEach(sister => { for (const other of [...pair, ...b.find('Sisters').children]) assert.ok(other === sister || other.position.distanceTo(sister.position) > 1.4, `${other.name} and a sister meet at ${when}`); });
    nodes.forEach((node, i) => { for (let one = node; one; one = one.parent) if (!one.visible) { turns[i].copy(node.quaternion); return; } const turn = node.quaternion.angleTo(turns[i]); assert.ok(turn < .15, `${node.name} (${node.parent?.name}) turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); });
  } };
  watch(DS.settle + 2, 'opening');
  for (const name of DANCE_WONDERS.order) { b.target('bibi').onTap({}); watch(DANCE_WONDERS[name].end + 1, name); }
  for (const id of ['titi', 'sisters', 'queen', 'bar']) { b.target(id).onTap({}); watch(4, id); }
  b.loader.unload();
});

test('dance: she comes home, waggles a figure eight, tells the way and the scouts fly off; twice', () => {
  const b = open(4), bibi = b.find('Bibi'), stand = new THREE.Vector3(...DL.stand);
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let t = 0, elapsed = 0; const to = time => { const end = DANCE_TIME(time); while (elapsed < end) { const dt = Math.min(1/60, end - elapsed); b.scene.watch.update(dt); b.scene.update(dt); elapsed += dt; } t = time; };
    to(1); assert.ok(b.at('Bibi').y > 4, 'in the air'); to(DS.fly[1] + .05); assert.ok(b.at('Bibi').distanceTo(stand) < .05, 'on the stage');
    let left = 0, right = 0; while (t < DS.dance[1]) { to(t + .1); left = Math.min(left, bibi.position.x); right = Math.max(right, bibi.position.x); if (t > 8.5 && t < 8.61) { assert.ok(b.find('Dance message').visible && b.find('Far flower').scale.x > .8, 'the way to the flower'); } }
    assert.ok(left < -1.2 && right > 1.2, `both loops: ${left.toFixed(2)} ${right.toFixed(2)}`); to(11.4); assert.ok(b.find('Scouts').visible, 'scouts on their way');
    to(DS.settle + .2); assert.ok(b.at('Bibi').distanceTo(stand) < .02 && b.at('Titi').distanceTo(new THREE.Vector3(...DL.titi)) < .35); for (const node of ['Dance message', 'Scouts']) assert.ok(!b.find(node).visible, node); b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('dance: the ring, the meadow and the honey ball take turns', () => {
  const b = open(4), bibi = b.target('bibi'), stand = new THREE.Vector3(...DL.stand), shown = { meadow: 'Stage meadow', ball: 'Honey ball' };
  assert.ok(bibi.cinematic(), 'Play is ready immediately'); b.run(DS.settle + 1);
  for (const name of [...DANCE_WONDERS.order, 'ring']) {
    assert.equal(bibi.cinematic(), DANCE_CINEMATICS[name]); bibi.onTap({}); b.run(3); assert.equal(bibi.cinematic(), null);
    for (const [key, node] of Object.entries(shown)) assert.equal(b.find(node).visible, key === name, `${name}: ${node}`);
    const near = b.find('Sisters').children.filter(sister => Math.hypot(sister.position.x, sister.position.z) < 3.3).length; assert.equal(near, name === 'ring' ? 4 : 0, `${name}: sisters on the stage`);
    b.run(DANCE_WONDERS[name].end - 2); for (const node of Object.values(shown)) assert.ok(!b.find(node).visible, `${name}: ${node} is gone`);
    assert.ok(b.at('Bibi').distanceTo(stand) < .01, `${name}: back in the middle`);
  }
  b.loader.unload();
});

test('dance: the window shows the evening, and nothing stands in front of it', () => {
  const b = open(4); b.run(DS.settle + 1); b.scene.scene.updateMatrixWorld(true); const solid = []; b.scene.scene.traverseVisible(node => { if (node.isMesh && node.material.visible !== false && node.name !== 'Flying guests') solid.push(node); });
  const middle = b.at('Sunset window'), eye = new THREE.Vector3(0, 6.5, 6), ray = new THREE.Raycaster(eye, middle.clone().sub(eye).normalize()), [hit] = ray.intersectObjects(solid, false); assert.ok(hit && hit.distance > eye.distanceTo(middle) + 3, `${hit?.object.name || hit?.object.parent?.name} is in front of the evening`);
  b.loader.unload();
});

test('dance: with reduced motion Bibi stands on the stage', () => {
  const scene = FACTORIES[4].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.ok(scene.scene.getObjectByName('Bibi').position.distanceTo(new THREE.Vector3(...DL.stand)) < .01);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`rain: the cameras clear the rock and the banks (scale ${scale})`, () => {
  for (const plan of [RAIN_INTRO, ...Object.values(RAIN_CINEMATICS)]) assertCameraClear(plan, rainGround, 9.4, scale, RAIN_POSE);
});

test('rain: the cameras touch nothing, and nothing hides Bibi under the leaf', () => {
  const b = open(5), ray = new THREE.Raycaster(), solid = [], skip = /Sky|Sun$|Cloud puffs|Sparkles|Raindrops|Leaf drips|Water spray|Rings on the pond/;
  b.scene.scene.traverse(node => { if (node.isMesh && node.material.visible !== false && !skip.test(node.name)) { solid.push(node); node.material.side = THREE.DoubleSide; } });
  const clear = (eye, when) => { for (let n = 0; n < 6; n++) { ray.set(eye, new THREE.Vector3(Math.sin(n), [0, .6, -.6][n % 3], Math.cos(n)).normalize()); ray.far = .4; const [hit] = ray.intersectObjects(solid, false); assert.ok(!hit, `${hit?.object.name || hit?.object.parent.name} is at the lens at ${when}`); } };
  const seen = (eye, when) => { const head = b.find('Bibi').getObjectByName('Bee head').getWorldPosition(new THREE.Vector3()); ray.set(eye, head.sub(eye).normalize()); ray.far = 60; const hit = ray.intersectObjects(solid.filter(node => { for (let one = node; one; one = one.parent) if (!one.visible) return false; return true; }), false)[0]; let node = hit?.object; while (node && node.name !== 'Bibi') node = node.parent; assert.ok(node, `${hit?.object.name || hit?.object.parent?.name} hides Bibi at ${when}`); };
  for (const scale of [1, PORTRAIT_SCALE]) {
    b.scene.reset(); const orbit = createSceneOrbit(RAIN_POSE), intro = createStoryIntro(RAIN_INTRO), bibi = b.find('Bibi'); orbit.setDistanceScale(scale); intro.play();
    for (let frame = 0; frame < RS.settle * 60; frame++) {
      b.scene.update(1 / 60); intro.update(1 / 60); const eye = new THREE.Vector3(...intro.apply(orbit.pose(), scale).position), when = `${(frame / 60).toFixed(2)} s (scale ${scale})`, near = bibi.position.distanceTo(eye);
      assert.ok(near > 1.9, `Bibi is ${near.toFixed(2)} from the camera at ${when}`); if (frame % 15 === 0) { b.scene.scene.updateMatrixWorld(true); clear(eye, when); if (frame / 60 > RS.fly[1] ) seen(eye, when); }
    }
    for (const tilt of [-1, 0, 1]) for (let i = 0; i < 12; i++) { const turned = createSceneOrbit(RAIN_POSE); turned.setDistanceScale(scale); turned.nudge(i / 12 * Math.PI * 2); turned.drag(0, 100, tilt * 100, 100); clear(new THREE.Vector3(...turned.pose().position), `scale ${scale}, tilt ${tilt}, turn ${i}`); }
  }
  b.loader.unload();
});

test('rain: Bibi and Titi keep apart, and nothing jumps between frames', () => {
  const b = open(5), nodes = []; b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const pair = ['Bibi', 'Titi'].map(b.find), from = pair.map(one => one.position.clone()), turns = nodes.map(node => node.quaternion.clone());
  const watch = (seconds, label) => { for (let frame = 0; frame < seconds * 60; frame++) {
    b.scene.update(1 / 60); const when = `${label} ${(frame / 60).toFixed(2)} s`;
    pair.forEach((one, i) => { const step = one.position.distanceTo(from[i]); assert.ok(step < .16, `${one.name} moves ${step.toFixed(2)} at ${when}`); from[i].copy(one.position); });
    assert.ok(pair[0].position.distanceTo(pair[1].position) > 1.5, `they meet at ${when}`);
    nodes.forEach((node, i) => { for (let one = node; one; one = one.parent) if (!one.visible) { turns[i].copy(node.quaternion); return; } const turn = node.quaternion.angleTo(turns[i]); assert.ok(turn < .15, `${node.name} (${node.parent?.name}) turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); });
  } };
  watch(RS.settle + 2, 'opening');
  for (const name of RAIN_WONDERS.order) { b.target('bibi').onTap({}); watch(RAIN_WONDERS[name].end + 1, name); }
  for (const id of ['titi', 'leaf', 'ducks']) { b.target(id).onTap({}); watch(4, id); }
  b.loader.unload();
});

test('rain: the drop hits her, she gets under the leaf, and Titi hops over the pads; twice', () => {
  const b = open(5), near = (name, spot) => b.at(name).distanceTo(new THREE.Vector3(...spot)), ground = b.find('Garden ground').geometry.attributes.normal; for (let i = 0; i < ground.count; i++) assert.ok(ground.getY(i) > .1, 'the garden faces up');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let t = 0, elapsed = 0; const to = time => { const end = RAIN_TIME(time); while (elapsed < end) { const dt = Math.min(1/60, end - elapsed); b.scene.watch.update(dt); b.scene.update(dt); elapsed += dt; } t = time; };
    to(RS.hit[0] - .1); assert.ok(b.find('Fat drop').visible && b.at('Fat drop').distanceTo(b.at('Bibi')) < 2.4, 'the drop is over her'); to(RS.hit[0] + .3); assert.ok(!b.find('Fat drop').visible && b.find('Water spray').visible, 'splash');
    to(RS.fly[1] + .1); assert.ok(near('Bibi', RL.stand) < .05, 'under the leaf'); assert.ok(near('Titi', HOPS[0]) < .05, 'Titi waits on the first pad');
    to(RS.settle + .2); assert.ok(near('Bibi', RL.stand) < .02 && near('Titi', RL.titi) < .05); assert.ok(!b.find('Rainbow').visible, 'it still rains');
    const leaf = new THREE.Raycaster(b.at('Bibi'), new THREE.Vector3(0, 1, 0)); assert.ok(leaf.intersectObject(b.find('Leaf blade')).length, 'the leaf is over her'); b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('rain: the bubble, the tune and the rainbow take turns', () => {
  const b = open(5), bibi = b.target('bibi'), stand = new THREE.Vector3(...RL.stand), shown = { bubble: 'Big bubble', tune: 'Playing drops', rainbow: 'Rainbow' };
  assert.ok(bibi.cinematic(), 'Play is ready immediately'); b.run(RS.settle + 1); const dark = b.scene.scene.fog.color.getHex();
  for (const name of [...RAIN_WONDERS.order, 'bubble']) {
    assert.equal(bibi.cinematic(), RAIN_CINEMATICS[name]); bibi.onTap({}); b.run(3.5); assert.equal(bibi.cinematic(), null);
    for (const [key, node] of Object.entries(shown)) assert.equal(b.find(node).visible, key === name, `${name}: ${node}`);
    if (name === 'rainbow') assert.ok(b.at('Bibi').y > stand.y + 2, 'up to the rainbow'); b.run(RAIN_WONDERS[name].end - 2.5);
    for (const node of Object.values(shown)) assert.ok(!b.find(node).visible, `${name}: ${node} is gone`);
    assert.ok(b.at('Bibi').distanceTo(stand) < .01, `${name}: back under the leaf`); assert.equal(b.scene.scene.fog.color.getHex(), dark, 'the clouds are back');
  }
  b.loader.unload();
});

test('rain: with reduced motion Bibi sits under the leaf in the rain', () => {
  const scene = FACTORIES[5].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.ok(scene.scene.getObjectByName('Bibi').position.distanceTo(new THREE.Vector3(...RL.stand)) < .01);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`sharing: the cameras clear the line and the combs (scale ${scale})`, () => {
  for (const plan of [SHARING_INTRO, ...Object.values(SHARING_CINEMATICS)]) assertCameraClear(plan, sharingGround, 9.4, scale, SHARING_POSE);
});

test('sharing: the cameras touch nothing, and nothing hides Bibi on her podium', () => {
  const b = open(6), ray = new THREE.Raycaster(), solid = [], skip = /Sky|Sun$|Cloud puffs|Sparkles|Nectar drops|Small lights/;
  b.scene.scene.traverse(node => { if (node.isMesh && node.material.visible !== false && !skip.test(node.name)) { solid.push(node); node.material.side = THREE.DoubleSide; } });
  const clear = (eye, when) => { for (let n = 0; n < 6; n++) { ray.set(eye, new THREE.Vector3(Math.sin(n), [0, .6, -.6][n % 3], Math.cos(n)).normalize()); ray.far = .4; const [hit] = ray.intersectObjects(solid, false); assert.ok(!hit, `${hit?.object.name || hit?.object.parent.name} is at the lens at ${when}`); } };
  const seen = (eye, when) => { const head = b.find('Bibi').getObjectByName('Bee head').getWorldPosition(new THREE.Vector3()); ray.set(eye, head.sub(eye).normalize()); ray.far = 60; const hit = ray.intersectObjects(solid.filter(node => { for (let one = node; one; one = one.parent) if (!one.visible) return false; return true; }), false)[0]; let node = hit?.object; while (node && node.name !== 'Bibi') node = node.parent; assert.ok(node, `${hit?.object.name || hit?.object.parent?.name} hides Bibi at ${when}`); };
  for (const scale of [1, PORTRAIT_SCALE]) {
    b.scene.reset(); const orbit = createSceneOrbit(SHARING_POSE), intro = createStoryIntro(SHARING_INTRO), bibi = b.find('Bibi'); orbit.setDistanceScale(scale); intro.play();
    for (let frame = 0; frame < SS.settle * 60; frame++) {
      b.scene.update(1 / 60); intro.update(1 / 60); const eye = new THREE.Vector3(...intro.apply(orbit.pose(), scale).position), when = `${(frame / 60).toFixed(2)} s (scale ${scale})`, near = bibi.position.distanceTo(eye);
      assert.ok(near > 1.9, `Bibi is ${near.toFixed(2)} from the camera at ${when}`); if (frame % 15 === 0) { b.scene.scene.updateMatrixWorld(true); clear(eye, when); if (frame / 60 > SS.fly[1] ) seen(eye, when); }
    }
    for (const tilt of [-1, 0, 1]) for (let i = 0; i < 12; i++) { const turned = createSceneOrbit(SHARING_POSE); turned.setDistanceScale(scale); turned.nudge(i / 12 * Math.PI * 2); turned.drag(0, 100, tilt * 100, 100); clear(new THREE.Vector3(...turned.pose().position), `scale ${scale}, tilt ${tilt}, turn ${i}`); }
  }
  b.loader.unload();
});

test('sharing: Bibi and Titi keep apart, and nothing jumps between frames', () => {
  const b = open(6), nodes = []; b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const pair = ['Bibi', 'Titi'].map(b.find), from = pair.map(one => one.position.clone()), turns = nodes.map(node => node.quaternion.clone());
  const watch = (seconds, label) => { for (let frame = 0; frame < seconds * 60; frame++) {
    b.scene.update(1 / 60); const when = `${label} ${(frame / 60).toFixed(2)} s`;
    pair.forEach((one, i) => { const step = one.position.distanceTo(from[i]); assert.ok(step < .16, `${one.name} moves ${step.toFixed(2)} at ${when}`); from[i].copy(one.position); });
    assert.ok(pair[0].position.distanceTo(pair[1].position) > 1.5, `they meet at ${when}`);
    nodes.forEach((node, i) => { for (let one = node; one; one = one.parent) if (!one.visible) { turns[i].copy(node.quaternion); return; } const turn = node.quaternion.angleTo(turns[i]); assert.ok(turn < .15, `${node.name} (${node.parent?.name}) turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); });
  } };
  watch(SS.settle + 2, 'opening');
  for (const name of SHARING_WONDERS.order) { b.target('bibi').onTap({}); watch(SHARING_WONDERS[name].end + 1, name); }
  for (const id of ['titi', 'line', 'vat', 'nurse']) { b.target(id).onTap({}); watch(4, id); }
  b.loader.unload();
});

test('sharing: Bibi comes home full, the drops go from bee to bee, and the great room fills; twice', () => {
  const b = open(6), stand = new THREE.Vector3(...SL.stand), honey = b.find('Honey in the room'), tummy = b.find('Bibi').getObjectByName('Honey tummy'), matrix = new THREE.Matrix4(), spot = new THREE.Vector3();
  STOPS.forEach((stop, i) => { if (i < STOPS.length - 1) assert.ok(new THREE.Vector3(...passAt(i + .05)).distanceTo(spot.set(...stop)) < .01, `a drop rests at stop ${i}`); });
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = Math.min(69.99, SHARING_TIME(Math.min(time, SS.settle))); while (t < end) { const step = Math.min(1 / 60, end - t); b.scene.watch.update(step); b.scene.update(step); t += step; } };
    to(SS.fly[1] + .1); assert.ok(b.at('Bibi').distanceTo(stand) < .05, 'home'); to(SS.give[0] - .6); const full = tummy.scale.x, low = honey.scale.y;
    to(SS.give[0] + 2.05 * SS.pace); b.find('Nectar drops').getMatrixAt(0, matrix); spot.setFromMatrixPosition(matrix); assert.ok(spot.distanceTo(new THREE.Vector3(...STOPS[2])) < .2, 'over the second sister');
    to(SS.settle + .2); assert.ok(tummy.scale.x < full - .08, 'she gave her nectar away'); assert.ok(honey.scale.y > low + .8, 'more honey in the room'); assert.ok(b.at('Bibi').distanceTo(stand) < .02); b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('sharing: juggling, the tower and the honey heart take turns', () => {
  const b = open(6), bibi = b.target('bibi'), stand = new THREE.Vector3(...SL.stand), sisters = b.find('Line of sisters').children;
  assert.ok(bibi.cinematic(), 'Play is ready immediately'); b.run(SS.settle + 1); const homes = sisters.map(sister => sister.position.clone());
  for (const name of [...SHARING_WONDERS.order, 'juggle']) {
    assert.equal(bibi.cinematic(), SHARING_CINEMATICS[name]); bibi.onTap({}); b.run(4.4); assert.equal(bibi.cinematic(), null);
    assert.equal(b.find('Rainbow drops').visible, name === 'juggle'); assert.equal(b.find('Honey heart').visible, name === 'heart');
    if (name === 'tower') { const [low, high] = sisters.map(sister => sister.position), top = b.at('Bibi'); assert.ok(top.y > high.y + 1 && high.y > low.y + 1, 'one on top of the other'); for (const at of [low, high, top]) assert.ok(Math.hypot(at.x, at.z) < .5, 'in one tower'); }
    b.run(SHARING_WONDERS[name].end - 3.4); for (const node of ['Rainbow drops', 'Honey heart']) assert.ok(!b.find(node).visible, `${name}: ${node} is gone`);
    assert.ok(b.at('Bibi').distanceTo(stand) < .01, `${name}: back on the podium`); sisters.forEach((sister, i) => assert.ok(Math.hypot(sister.position.x - homes[i].x, sister.position.z - homes[i].z) < .01, `${name}: sister ${i} is back in the line`));
  }
  const heart = Array.from({ length: 40 }, (_, i) => heartAt(i / 40)); assert.ok(Math.max(...heart.map(([x]) => x)) > 1.6 && Math.min(...heart.map(([, y]) => y)) < -1.4, 'a big heart');
  b.loader.unload();
});

test('sharing: the gate is open to the garden', () => {
  const b = open(6); b.run(SS.settle + 1); b.scene.scene.updateMatrixWorld(true); const solid = []; b.scene.scene.traverseVisible(node => { if (node.isMesh && node.material.visible !== false && node.name !== 'Small lights') solid.push(node); });
  const gate = b.at('Garden view').setY(8), eye = new THREE.Vector3(0, 6, 0), [hit] = new THREE.Raycaster(eye, gate.clone().sub(eye).normalize()).intersectObjects(solid, false); assert.ok(hit && hit.distance > eye.distanceTo(gate) + 5, `${hit?.object.name || hit?.object.parent?.name} stands in the gate`);
  b.loader.unload();
});

test('sharing: with reduced motion Bibi stands on her podium', () => {
  const scene = FACTORIES[6].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.ok(scene.scene.getObjectByName('Bibi').position.distanceTo(new THREE.Vector3(...SL.stand)) < .01);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`fanning: the cameras clear the pool and the arches (scale ${scale})`, () => {
  for (const plan of [FANNING_INTRO, ...Object.values(FANNING_CINEMATICS)]) assertCameraClear(plan, loftGround, 9.4, scale, FANNING_POSE);
});

test('fanning: the cameras touch nothing, and nothing hides Bibi on her island', () => {
  const b = open(7), ray = new THREE.Raycaster(), solid = [], skip = /Sky|Sun$|Cloud puffs|Sparkles|Steam puffs/;
  b.scene.scene.traverse(node => { if (node.isMesh && node.material.visible !== false && !skip.test(node.name)) { solid.push(node); node.material.side = THREE.DoubleSide; } });
  const clear = (eye, when) => { for (let n = 0; n < 6; n++) { ray.set(eye, new THREE.Vector3(Math.sin(n), [0, .6, -.6][n % 3], Math.cos(n)).normalize()); ray.far = .4; const [hit] = ray.intersectObjects(solid, false); assert.ok(!hit, `${hit?.object.name || hit?.object.parent.name} is at the lens at ${when}`); } };
  const seen = (eye, when) => { const head = b.find('Bibi').getObjectByName('Bee head').getWorldPosition(new THREE.Vector3()); ray.set(eye, head.sub(eye).normalize()); ray.far = 60; const hit = ray.intersectObjects(solid.filter(node => { for (let one = node; one; one = one.parent) if (!one.visible) return false; return true; }), false)[0]; let node = hit?.object; while (node && node.name !== 'Bibi') node = node.parent; assert.ok(node, `${hit?.object.name || hit?.object.parent?.name} hides Bibi at ${when}`); };
  for (const scale of [1, PORTRAIT_SCALE]) {
    b.scene.reset(); const orbit = createSceneOrbit(FANNING_POSE), intro = createStoryIntro(FANNING_INTRO), bibi = b.find('Bibi'); orbit.setDistanceScale(scale); intro.play();
    for (let frame = 0; frame < WS.settle * 60; frame++) {
      b.scene.update(1 / 60); intro.update(1 / 60); const eye = new THREE.Vector3(...intro.apply(orbit.pose(), scale).position), when = `${(frame / 60).toFixed(2)} s (scale ${scale})`, near = bibi.position.distanceTo(eye);
      assert.ok(near > 1.9, `Bibi is ${near.toFixed(2)} from the camera at ${when}`); if (frame % 15 === 0) { b.scene.scene.updateMatrixWorld(true); clear(eye, when); if (frame / 60 > 2.6) seen(eye, when); }
    }
    for (const tilt of [-1, 0, 1]) for (let i = 0; i < 12; i++) { const turned = createSceneOrbit(FANNING_POSE); turned.setDistanceScale(scale); turned.nudge(i / 12 * Math.PI * 2); turned.drag(0, 100, tilt * 100, 100); clear(new THREE.Vector3(...turned.pose().position), `scale ${scale}, tilt ${tilt}, turn ${i}`); }
  }
  b.loader.unload();
});

test('fanning: Bibi and Titi keep apart, and nothing jumps between frames', () => {
  const b = open(7), nodes = []; b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const pair = ['Bibi', 'Titi'].map(b.find), from = pair.map(one => one.position.clone()), turns = nodes.map(node => node.quaternion.clone());
  const watch = (seconds, label) => { for (let frame = 0; frame < seconds * 60; frame++) {
    b.scene.update(1 / 60); const when = `${label} ${(frame / 60).toFixed(2)} s`;
    pair.forEach((one, i) => { const step = one.position.distanceTo(from[i]); assert.ok(step < .16, `${one.name} moves ${step.toFixed(2)} at ${when}`); from[i].copy(one.position); });
    assert.ok(pair[0].position.distanceTo(pair[1].position) > 1.5, `they meet at ${when}`);
    nodes.forEach((node, i) => { for (let one = node; one; one = one.parent) if (!one.visible) { turns[i].copy(node.quaternion); return; } const turn = node.quaternion.angleTo(turns[i]); assert.ok(turn < .15, `${node.name} (${node.parent?.name}) turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); });
  } };
  watch(WS.settle + 2, 'opening');
  for (const name of FANNING_WONDERS.order) { b.target('bibi').onTap({}); watch(FANNING_WONDERS[name].end + 1, name); }
  for (const id of ['titi', 'fanners', 'pool', 'bats', 'owl', 'harp', 'moon']) { b.target(id).onTap({}); watch(4, id); }
  b.loader.unload();
});

test('fanning: the nectar is watery, the bees fan, and it turns thick and golden; twice', () => {
  const b = open(7), stand = new THREE.Vector3(...WL.stand), pool = b.find('Pool surface').material, thread = b.find('Honey thread'), dipper = b.find('Honey dipper'), wing = b.find('Bibi').getObjectByName('Bee wing'), sisters = b.find('Fanning sisters').children;
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = Math.min(69.99, FANNING_TIME(Math.min(time, WS.settle))); while (t < end) { const step = Math.min(1 / 60, end - t); b.scene.watch.update(step); b.scene.update(step); t += step; } };
    to(4); const pale = pool.color.b, thin = thread.scale.x; assert.ok(dipper.position.y > 1.6, 'the dipper is up'); assert.ok(pale > .4, 'watery nectar'); assert.ok(b.find('Bibi').position.distanceTo(stand) < .01);
    to(8); assert.ok(Math.abs(wing.rotation.y) < .5, 'her wings are open and beat'); assert.equal(sisters.length, 6);
    to(11.6); assert.ok(dipper.position.y > 1.6, 'the dipper is up again'); assert.ok(thread.scale.x > thin * 3, 'thick honey'); assert.ok(pool.color.b < .05 && pool.color.r > .8, 'golden');
    to(WS.settle + .2); assert.ok(b.at('Bibi').distanceTo(stand) < .02); b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('fanning: the steam cloud, the galaxy and the honey crown take turns', () => {
  const b = open(7), bibi = b.target('bibi'), stand = new THREE.Vector3(...WL.stand), things = { cloud: ['Steam cloud'], galaxy: ['Firefly lights'], crown: ['Honey columns', 'Honey beads'] };
  assert.ok(bibi.cinematic(), 'Play is ready immediately'); b.run(WS.settle + 1);
  for (const name of [...FANNING_WONDERS.order, 'cloud']) {
    assert.equal(bibi.cinematic(), FANNING_CINEMATICS[name]); bibi.onTap({}); b.run(4); assert.equal(bibi.cinematic(), null);
    for (const [key, nodes] of Object.entries(things)) for (const node of nodes) assert.equal(b.find(node).visible, key === name, `${name}: ${node}`);
    if (name === 'cloud') assert.ok(b.at('Bibi').y > stand.y + 1.4, 'high on her cloud');
    b.run(FANNING_WONDERS[name].end - 3); for (const node of Object.values(things).flat()) assert.ok(!b.find(node).visible, `${name}: ${node} is gone`);
    assert.ok(b.at('Bibi').distanceTo(stand) < .01, `${name}: back on the island`);
  }
  b.loader.unload();
});

test('fanning: an open arch frames the moon', () => {
  const b = open(7); b.run(WS.settle + 1); b.scene.scene.updateMatrixWorld(true); const solid = []; b.scene.scene.traverseVisible(node => { if (node.isMesh && node.material.visible !== false && node.name !== 'Steam puffs') solid.push(node); });
  const moon = b.at('Sleepy moon'), eye = new THREE.Vector3(0, 3.4, 0), [hit] = new THREE.Raycaster(eye, moon.clone().sub(eye).normalize()).intersectObjects(solid, false); let node = hit?.object; while (node && node.name !== 'Sleepy moon') node = node.parent;
  assert.ok(node, `${hit?.object.name || hit?.object.parent?.name} hides the moon`); b.loader.unload();
});

test('fanning: with reduced motion Bibi stands on her island', () => {
  const scene = FACTORIES[7].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.ok(scene.scene.getObjectByName('Bibi').position.distanceTo(new THREE.Vector3(...WL.stand)) < .01);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`wax: the cameras clear the big rooms and the walls (scale ${scale})`, () => {
  for (const plan of [WAX_INTRO, ...Object.values(WAX_CINEMATICS)]) assertCameraClear(plan, treasuryGround, 9.4, scale, WAX_POSE);
});

test('wax: the cameras touch nothing, and nothing hides Bibi at work', () => {
  const b = open(8), ray = new THREE.Raycaster(), solid = [], skip = /Sky|Sun$|Cloud puffs|Sparkles|Coloured light/;
  b.scene.scene.traverse(node => { if (node.isMesh && node.material.visible !== false && !skip.test(node.name)) { solid.push(node); node.material.side = THREE.DoubleSide; } });
  const clear = (eye, when) => { for (let n = 0; n < 6; n++) { ray.set(eye, new THREE.Vector3(Math.sin(n), [0, .6, -.6][n % 3], Math.cos(n)).normalize()); ray.far = .4; const [hit] = ray.intersectObjects(solid, false); assert.ok(!hit, `${hit?.object.name || hit?.object.parent.name} is at the lens at ${when}`); } };
  const seen = (eye, when) => { const head = b.find('Bibi').getObjectByName('Bee head').getWorldPosition(new THREE.Vector3()); ray.set(eye, head.sub(eye).normalize()); ray.far = 60; const hit = ray.intersectObjects(solid.filter(node => { for (let one = node; one; one = one.parent) if (!one.visible) return false; return true; }), false)[0]; let node = hit?.object; while (node && node.name !== 'Bibi') node = node.parent; assert.ok(node, `${hit?.object.name || hit?.object.parent?.name} hides Bibi at ${when}`); };
  for (const scale of [1, PORTRAIT_SCALE]) {
    b.scene.reset(); const orbit = createSceneOrbit(WAX_POSE), intro = createStoryIntro(WAX_INTRO), bibi = b.find('Bibi'); orbit.setDistanceScale(scale); intro.play();
    for (let frame = 0; frame < KS.settle * 60; frame++) {
      b.scene.update(1 / 60); intro.update(1 / 60); const eye = new THREE.Vector3(...intro.apply(orbit.pose(), scale).position), when = `${(frame / 60).toFixed(2)} s (scale ${scale})`, near = bibi.position.distanceTo(eye);
      assert.ok(near > 1.9, `Bibi is ${near.toFixed(2)} from the camera at ${when}`); if (frame % 15 === 0) { b.scene.scene.updateMatrixWorld(true); clear(eye, when); if (frame / 60 > 2.6) seen(eye, when); }
    }
    for (const tilt of [-1, 0, 1]) for (let i = 0; i < 12; i++) { const turned = createSceneOrbit(WAX_POSE); turned.setDistanceScale(scale); turned.nudge(i / 12 * Math.PI * 2); turned.drag(0, 100, tilt * 100, 100); clear(new THREE.Vector3(...turned.pose().position), `scale ${scale}, tilt ${tilt}, turn ${i}`); }
  }
  b.loader.unload();
});

test('wax: Bibi and Titi keep apart, and nothing jumps between frames', () => {
  const b = open(8), nodes = []; b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const pair = ['Bibi', 'Titi'].map(b.find), from = pair.map(one => one.position.clone()), turns = nodes.map(node => node.quaternion.clone());
  const watch = (seconds, label) => { for (let frame = 0; frame < seconds * 60; frame++) {
    b.scene.update(1 / 60); const when = `${label} ${(frame / 60).toFixed(2)} s`;
    pair.forEach((one, i) => { const step = one.position.distanceTo(from[i]); assert.ok(step < .16, `${one.name} moves ${step.toFixed(2)} at ${when}`); from[i].copy(one.position); });
    assert.ok(pair[0].position.distanceTo(pair[1].position) > 1.5, `they meet at ${when}`);
    nodes.forEach((node, i) => { for (let one = node; one; one = one.parent) if (!one.visible) { turns[i].copy(node.quaternion); return; } const turn = node.quaternion.angleTo(turns[i]); assert.ok(turn < .15, `${node.name} (${node.parent?.name}) turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); });
  } };
  watch(KS.settle + 2, 'opening');
  for (const name of WAX_WONDERS.order) { b.target('bibi').onTap({}); watch(WAX_WONDERS[name].end + 1, name); }
  for (const { id } of b.scene.tapTargets.filter(target => target.id !== 'bibi')) { b.target(id).onTap({}); watch(3, id); }
  b.loader.unload();
});

test('wax: the lid grows while Bibi walks round the room, and her hop seals it; twice', () => {
  const b = open(8), stand = new THREE.Vector3(...KL.stand), [room] = b.find('Big rooms').children, honey = room.getObjectByName('Open honey'), seal = room.getObjectByName('Flower seal'), at = room.getWorldPosition(new THREE.Vector3());
  const far = () => { const spot = b.at('Bibi'); return Math.hypot(spot.x - at.x, spot.z - at.z); };
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = Math.min(69.99, WAX_TIME(Math.min(time, KS.settle))); while (t < end) { const step = Math.min(1 / 60, end - t); b.scene.watch.update(step); b.scene.update(step); t += step; } };
    to(KS.round[0]); assert.ok(honey.scale.x > .99 && !seal.visible, 'an open room full of honey'); assert.ok(Math.abs(far() - 1.12) < .03, 'on the edge'); const before = b.at('Bibi').clone();
    to((KS.round[0] + KS.round[1]) / 2); assert.ok(honey.scale.x > .3 && honey.scale.x < .7, 'half closed'); assert.ok(b.at('Bibi').distanceTo(before) > 2, 'on the other side');
    to(KS.hop[1] + .5); assert.ok(!honey.visible && seal.scale.x > .99, 'closed and sealed'); assert.ok(far() < .02, 'on the seal');
    to(KS.settle + .2); assert.ok(b.at('Bibi').distanceTo(stand) < .02); b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('wax: the carousel, the stairs and the glass wings take turns', () => {
  const b = open(8), bibi = b.target('bibi'), stand = new THREE.Vector3(...KL.stand), things = { carousel: ['Flying lids', 'Flying seals'], stairs: ['Wax stairs'], wings: ['Glass wings'] };
  assert.ok(bibi.cinematic(), 'Play is ready immediately'); b.run(KS.settle + 1);
  for (const name of [...WAX_WONDERS.order, 'carousel']) {
    assert.equal(bibi.cinematic(), WAX_CINEMATICS[name]); bibi.onTap({}); b.run(4.6); assert.equal(bibi.cinematic(), null);
    for (const [key, nodes] of Object.entries(things)) for (const node of nodes) assert.equal(b.find(node).visible, key === name, `${name}: ${node}`);
    if (name === 'stairs') { const [x, y, z] = stairAt(5), top = b.at('Bibi'); assert.ok(Math.hypot(top.x - x, top.z - z) < .05 && top.y > y + .8, 'on the highest step'); }
    b.run(WAX_WONDERS[name].end - 3.6); for (const node of Object.values(things).flat()) assert.ok(!b.find(node).visible, `${name}: ${node} is gone`);
    assert.ok(b.at('Bibi').distanceTo(stand) < .01, `${name}: back on her stand`);
  }
  assert.ok(WING.length > 30 && Math.max(...WING.map(([x]) => x)) > 2.8, 'big wings'); b.loader.unload();
});

test('wax: the open window shows the mountains', () => {
  const b = open(8); b.run(KS.settle + 1); b.scene.scene.updateMatrixWorld(true); const solid = []; b.scene.scene.traverseVisible(node => { if (node.isMesh && node.material.visible !== false) solid.push(node); });
  const eye = new THREE.Vector3(0, 4.5, 0), ahead = new THREE.Vector3(Math.sin(2.9), .1, Math.cos(2.9)).normalize(), [hit] = new THREE.Raycaster(eye, ahead).intersectObjects(solid, false);
  assert.ok(hit && hit.distance > 30, `${hit?.object.name || hit?.object.parent?.name} stands in the window`); b.loader.unload();
});

test('wax: with reduced motion Bibi is on her stand and the rooms are closed', () => {
  const scene = FACTORIES[8].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); scene.update(1 / 60); assert.ok(scene.scene.getObjectByName('Bibi').position.distanceTo(new THREE.Vector3(...KL.stand)) < .01); assert.ok(!scene.scene.getObjectByName('Open honey').visible);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`breakfast: the cameras clear the table and the people (scale ${scale})`, () => {
  for (const plan of [BREAKFAST_INTRO, ...Object.values(BREAKFAST_CINEMATICS)]) assertCameraClear(plan, tableGround, 9.4, scale, BREAKFAST_POSE);
});

test('breakfast: the cameras touch nothing, and nothing hides Bibi at breakfast', () => {
  const b = open(9), ray = new THREE.Raycaster(), solid = [], skip = /Sky|Sun$|Cloud puffs|Sparkles|Tea steam/;
  b.scene.scene.traverse(node => { if (node.isMesh && node.material.visible !== false && !skip.test(node.name)) { solid.push(node); node.material.side = THREE.DoubleSide; } });
  const clear = (eye, when) => { for (let n = 0; n < 6; n++) { ray.set(eye, new THREE.Vector3(Math.sin(n), [0, .6, -.6][n % 3], Math.cos(n)).normalize()); ray.far = .4; const [hit] = ray.intersectObjects(solid, false); assert.ok(!hit, `${hit?.object.name || hit?.object.parent.name} is at the lens at ${when}`); } };
  const seen = (eye, when) => { const head = b.find('Bibi').getObjectByName('Bee head').getWorldPosition(new THREE.Vector3()); ray.set(eye, head.sub(eye).normalize()); ray.far = 60; const hit = ray.intersectObjects(solid.filter(node => { for (let one = node; one; one = one.parent) if (!one.visible) return false; return true; }), false)[0]; let node = hit?.object; while (node && node.name !== 'Bibi') node = node.parent; assert.ok(node, `${hit?.object.name || hit?.object.parent?.name} hides Bibi at ${when}`); };
  for (const scale of [1, PORTRAIT_SCALE]) {
    b.scene.reset(); const orbit = createSceneOrbit(BREAKFAST_POSE), intro = createStoryIntro(BREAKFAST_INTRO), bibi = b.find('Bibi'); orbit.setDistanceScale(scale); intro.play();
    for (let frame = 0; frame < BS.settle * 60; frame++) {
      b.scene.update(1 / 60); intro.update(1 / 60); const eye = new THREE.Vector3(...intro.apply(orbit.pose(), scale).position), when = `${(frame / 60).toFixed(2)} s (scale ${scale})`, near = bibi.position.distanceTo(eye);
      assert.ok(near > 1.9, `Bibi is ${near.toFixed(2)} from the camera at ${when}`); if (frame % 15 === 0) { b.scene.scene.updateMatrixWorld(true); clear(eye, when); if (frame / 60 > BS.fly[1]) seen(eye, when); }
    }
    for (const tilt of [-1, 0, 1]) for (let i = 0; i < 12; i++) { const turned = createSceneOrbit(BREAKFAST_POSE); turned.setDistanceScale(scale); turned.nudge(i / 12 * Math.PI * 2); turned.drag(0, 100, tilt * 100, 100); clear(new THREE.Vector3(...turned.pose().position), `scale ${scale}, tilt ${tilt}, turn ${i}`); }
  }
  b.loader.unload();
});

test('breakfast: Bibi and Titi keep apart, and nothing jumps between frames', () => {
  const b = open(9), nodes = []; b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const pair = ['Bibi', 'Titi'].map(b.find), from = pair.map(one => one.position.clone()), turns = nodes.map(node => node.quaternion.clone());
  const watch = (seconds, label) => { for (let frame = 0; frame < seconds * 60; frame++) {
    b.scene.update(1 / 60); const when = `${label} ${(frame / 60).toFixed(2)} s`;
    pair.forEach((one, i) => { const step = one.position.distanceTo(from[i]); assert.ok(step < .16, `${one.name} moves ${step.toFixed(2)} at ${when}`); from[i].copy(one.position); });
    assert.ok(pair[0].position.distanceTo(pair[1].position) > 1.5, `they meet at ${when}`);
    nodes.forEach((node, i) => { for (let one = node; one; one = one.parent) if (!one.visible) { turns[i].copy(node.quaternion); return; } const turn = node.quaternion.angleTo(turns[i]); assert.ok(turn < .15, `${node.name} (${node.parent?.name}) turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); });
  } };
  watch(BS.settle + 2, 'opening');
  for (const name of BREAKFAST_WONDERS.order) { b.target('bibi').onTap({}); watch(BREAKFAST_WONDERS[name].end + 1, name); }
  for (const { id } of b.scene.tapTargets.filter(target => target.id !== 'bibi')) { b.target(id).onTap({}); watch(3, id); }
  b.loader.unload();
});

test('breakfast: honey runs on the bread, the child takes a bite, and everybody says thank you; twice', () => {
  const b = open(9), stand = new THREE.Vector3(...BL.stand), honey = b.find('Honey on the bread'), piece = b.find('Bite of bread'), thread = b.find('Running honey'), bread = b.find('Honey bread'), mouth = b.find('Child head').getObjectByName('Open mouth');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = Math.min(69.99, BREAKFAST_TIME(Math.min(time, BS.settle))); while (t < end) { const step = Math.min(1 / 60, end - t); b.scene.watch.update(step); b.scene.update(step); t += step; } };
    to(BS.fly[1] + .1); assert.ok(b.at('Bibi').distanceTo(stand) < .05, 'landed on the cup'); assert.ok(honey.scale.x < .01 && piece.visible, 'plain bread');
    to((BS.run[0] + BS.run[1]) / 2); assert.ok(thread.visible, 'honey runs'); const dipper = b.at('Big honey dipper'), plate = b.at('Bread plate'); assert.ok(Math.hypot(dipper.x - plate.x, dipper.z - plate.z) < .6, 'over the bread');
    to(BS.bite - .15); assert.ok(honey.scale.x > .99 && piece.visible && mouth.visible, 'the mouth is open'); const at = piece.children[0].getWorldPosition(new THREE.Vector3()); assert.ok(mouth.getWorldPosition(new THREE.Vector3()).distanceTo(at) < 1.3, 'the bread is at the mouth');
    to(BS.bite + .2); assert.ok(!piece.visible, 'a piece is gone'); to(BS.settle + .2); assert.ok(bread.position.y > 1.5); assert.ok(b.at('Bibi').distanceTo(stand) < .02); b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('breakfast: the hands hold the bread and the dipper', () => {
  const b = open(9); const hands = name => b.find(name).children.filter(node => node.name === 'Person hand').map(node => node.getWorldPosition(new THREE.Vector3()));
  for (const time of [4, 5.6, 8.4, 9.4, 13]) { b.scene.reset(); b.scene.watch.start(); b.scene.watch.update(BREAKFAST_TIME(time)); b.scene.update(0); b.scene.scene.updateMatrixWorld(true); const [, right] = hands('Beekeeper'), dipper = b.at('Big honey dipper'); assert.ok(Math.hypot(right.x - dipper.x, right.z - dipper.z) < .1 && right.y - dipper.y < 2.9, `the dipper at ${time}`); if (time > BS.grab[1]) for (const hand of hands('Child')) assert.ok(hand.distanceTo(b.at('Honey bread')) < 1.4, `the bread at ${time}`); }
  b.loader.unload();
});

test('breakfast: the nose, the memories and the spiral take turns', () => {
  const b = open(9), bibi = b.target('bibi'), stand = new THREE.Vector3(...BL.stand), bubbles = []; b.scene.scene.traverse(node => { if (node.name === 'Memory bubble') bubbles.push(node); }); assert.equal(bubbles.length, 7);
  assert.ok(bibi.cinematic(), 'Play is ready immediately'); b.run(BS.settle + 1);
  for (const name of [...BREAKFAST_WONDERS.order, 'nose']) {
    assert.equal(bibi.cinematic(), BREAKFAST_CINEMATICS[name]); bibi.onTap({}); b.run(4.5); assert.equal(bibi.cinematic(), null);
    assert.equal(bubbles.filter(bubble => bubble.visible).length, name === 'memories' ? 7 : 0); for (const node of ['Dancing swarm', 'Petal rain']) assert.equal(b.find(node).visible, name === 'spiral', `${name}: ${node}`);
    if (name === 'nose') assert.ok(b.at('Bibi').distanceTo(new THREE.Vector3(...BOOP)) < .3, 'at the nose');
    b.run(BREAKFAST_WONDERS[name].end - 3.5); assert.ok(!bubbles.some(bubble => bubble.visible) && !b.find('Dancing swarm').visible, `${name}: all gone`);
    assert.ok(b.at('Bibi').distanceTo(stand) < .01, `${name}: back on the cup`);
  }
  b.loader.unload();
});

test('breakfast: with reduced motion Bibi is on her cup and the bread has a bite', () => {
  const scene = FACTORIES[9].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); scene.update(1 / 60); assert.ok(scene.scene.getObjectByName('Bibi').position.distanceTo(new THREE.Vector3(...BL.stand)) < .01); assert.ok(!scene.scene.getObjectByName('Bite of bread').visible);
});

test('Bees morning and flight Watch integration', () => {
  for (const index of [0, 1]) {
    const b = open(index), film = b.scene.watch, bibi = b.target('bibi');
    assert.equal(b.scene.intro, undefined);
    assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(bibi.cinematic(), 'Play is ready');
    film.start(); assert.equal(bibi.cinematic(), null);
    b.scene.update(0); film.update(1); b.scene.update(1);
    b.scene.reset(); assert.equal(film.playing, false); assert.ok(bibi.cinematic(), 'Play returns');
    b.loader.unload();
  }
});

test('Bees nectar and pollen Watch integration', () => {
  for (const index of [2, 3]) {
    const b = open(index), film = b.scene.watch, bibi = b.target('bibi');
    assert.equal(b.scene.intro, undefined);
    assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(bibi.cinematic(), 'Play is ready');
    film.start(); assert.equal(bibi.cinematic(), null);
    b.scene.update(0); film.update(1); b.scene.update(1);
    b.scene.reset(); assert.equal(film.playing, false); assert.ok(bibi.cinematic(), 'Play returns');
    b.loader.unload();
  }
});

test('Bees dance and rain Watch integration', () => {
  for (const index of [4, 5]) {
    const b = open(index), film = b.scene.watch, bibi = b.target('bibi');
    assert.equal(b.scene.intro, undefined);
    assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(bibi.cinematic(), 'Play is ready');
    film.start(); assert.equal(bibi.cinematic(), null);
    b.scene.update(0); film.update(1); b.scene.update(1);
    b.scene.reset(); assert.equal(film.playing, false); assert.ok(bibi.cinematic(), 'Play returns');
    b.loader.unload();
  }
});

test('Bees sharing and fanning Watch integration', () => {
  for (const index of [6, 7]) {
    const b = open(index), film = b.scene.watch, bibi = b.target('bibi');
    assert.equal(b.scene.intro, undefined); assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(bibi.cinematic(), 'Play is ready');
    film.start(); assert.equal(bibi.cinematic(), null);
    b.scene.update(0); film.update(1); b.scene.update(1);
    b.scene.reset(); assert.equal(film.playing, false); assert.ok(bibi.cinematic(), 'Play returns');
    b.loader.unload();
  }
});

test('Bees wax and breakfast Watch integration', () => {
  for (const index of [8, 9]) {
    const b = open(index), film = b.scene.watch, bibi = b.target('bibi');
    assert.equal(b.scene.intro, undefined); assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(bibi.cinematic(), 'Play is ready');
    film.start(); assert.equal(bibi.cinematic(), null);
    b.scene.update(0); film.update(1); b.scene.update(1);
    b.scene.reset(); assert.equal(film.playing, false); assert.ok(bibi.cinematic(), 'Play returns');
    b.loader.unload();
  }
});
