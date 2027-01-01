import { COLON_TIME } from '../stories/apple-journey/colon-watch.js';
import { PLAY_TIME } from '../stories/apple-journey/play-watch.js';
import { HEART_TIME } from '../stories/apple-journey/heart-watch.js';
import { BRAIN_TIME } from '../stories/apple-journey/brain-watch.js';
import { INTESTINE_TIME } from '../stories/apple-journey/intestine-watch.js';
import { BLOOD_TIME } from '../stories/apple-journey/blood-watch.js';
import { SLIDE_TIME } from '../stories/apple-journey/slide-watch.js';
import { STOMACH_TIME } from '../stories/apple-journey/stomach-watch.js';
import { BITE_TIME } from '../stories/apple-journey/bite-watch.js';
import { MOUTH_TIME } from '../stories/apple-journey/mouth-watch.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/apple-journey/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { MUSIC } from '../stories/apple-journey/music.js';
import { ORCHARD_PLACES, RIPE, TUB_WATER } from '../stories/apple-journey/orchard-friends.js';
import { STUMP } from '../stories/apple-journey/orchard.js';
import { BITE_INTRO, BITE_LAYOUT as L, BITE_POSE, BITE_STEPS as S, TRICKS, TRICK_CINEMATICS, biteGround } from '../stories/apple-journey/bite-scene.js';
import { MOUTH_INTRO, MOUTH_POSE, MOUTH_STEPS as MS, TRICKS as MOUTH_TRICKS, TRICK_CINEMATICS as MOUTH_CINEMATICS } from '../stories/apple-journey/mouth-scene.js';
import { mouthGround } from '../stories/apple-journey/mouth-friends.js';
import { SLIDE_INTRO, SLIDE_POSE, SLIDE_STEPS as SS, TRICKS as SLIDE_TRICKS, TRICK_CINEMATICS as SLIDE_CINEMATICS } from '../stories/apple-journey/slide-scene.js';
import { slideGround } from '../stories/apple-journey/slide-friends.js';
import { STOMACH_INTRO, STOMACH_LAYOUT, STOMACH_POSE, STOMACH_STEPS as TS, TRICKS as STOMACH_TRICKS, TRICK_CINEMATICS as STOMACH_CINEMATICS } from '../stories/apple-journey/stomach-scene.js';
import { stomachGround } from '../stories/apple-journey/stomach-friends.js';
import { INTESTINE_INTRO, INTESTINE_POSE, INTESTINE_STEPS as IS, TRICKS as INTESTINE_TRICKS, TRICK_CINEMATICS as INTESTINE_CINEMATICS } from '../stories/apple-journey/intestine-scene.js';
import { INTESTINE_PLACES, intestineGround } from '../stories/apple-journey/intestine-friends.js';
import { BLOOD_INTRO, BLOOD_LAYOUT, BLOOD_POSE, BLOOD_STEPS as RS, TRICKS as BLOOD_TRICKS, TRICK_CINEMATICS as BLOOD_CINEMATICS } from '../stories/apple-journey/blood-scene.js';
import { bloodGround } from '../stories/apple-journey/blood-friends.js';
import { HEART_INTRO, HEART_LAYOUT, HEART_POSE, HEART_STEPS as HS, TRICKS as HEART_TRICKS, TRICK_CINEMATICS as HEART_CINEMATICS } from '../stories/apple-journey/heart-scene.js';
import { heartGround } from '../stories/apple-journey/heart-friends.js';
import { BRAIN_INTRO, BRAIN_POSE, BRAIN_STEPS as BS, TRICKS as BRAIN_TRICKS, TRICK_CINEMATICS as BRAIN_CINEMATICS } from '../stories/apple-journey/brain-scene.js';
import { brainGround } from '../stories/apple-journey/brain-friends.js';
import { COLON_INTRO, COLON_POSE, COLON_STEPS as LS, TRICKS as COLON_TRICKS, TRICK_CINEMATICS as COLON_CINEMATICS } from '../stories/apple-journey/colon-scene.js';
import { colonGround } from '../stories/apple-journey/colon-friends.js';
import { PLAY_INTRO, PLAY_LAYOUT, PLAY_POSE, PLAY_STEPS as YS, TRICKS as PLAY_TRICKS, TRICK_CINEMATICS as PLAY_CINEMATICS, playGround } from '../stories/apple-journey/play-scene.js';
import { TEETH, tongueRest } from '../stories/apple-journey/mouth.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkMergeSafety, checkScaleAndTempo } from './helpers/story-checks.mjs';

// "An Apple's Journey Through the Body" (stories/apple-journey/SCENES.md).
checkScaleAndTempo(story, { retap: true, main: 'pipo', scenery: /^(raka|apple-tree|tub|basket|pony|bird|cat|wheelbarrow|windmill|sun|molar|front-tooth|milk-tooth|sugar-bug|uvula|gland|toothbrush|apple|flap|squeezy|heart|lungs|lamps|drop|bubble|crumbs|gate|inlet|bread|carrot|rice|choppers|blanket|bubbles|peel|finger|vitamin|sugar|blood|bile|water|door|guard|oxygen|platelets|germ|liver|parcels|window|door-in|door-lungs|door-back|door-out|drummer|muscle|moon|stethoscope|think|dream|remember|see|hear|move|learn|sleep|exit|gardener|digger|sponge|flower|pals|pouch|entry)$/ });
checkMergeSafety(story);
test('every scene has its own music for several instruments, with changing sections', () => checkBandMusic(story, MUSIC, { beatsPerBar: 4 }));
for (const scale of [1, PORTRAIT_SCALE]) test(`bite: the cameras clear the tree, the tub and everybody else (scale ${scale})`, () => {
  for (const plan of [BITE_INTRO, ...Object.values(TRICK_CINEMATICS)]) assertCameraClear(plan, biteGround, 30, scale, BITE_POSE);
});
for (const scale of [1, PORTRAIT_SCALE]) test(`mouth: the cameras clear the tongue and the teeth (scale ${scale})`, () => {
  for (const plan of [MOUTH_INTRO, ...Object.values(MOUTH_CINEMATICS)]) assertCameraClear(plan, mouthGround, 9.2, scale, MOUTH_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`slide: the cameras stay inside the food pipe (scale ${scale})`, () => {
  for (const plan of [SLIDE_INTRO, ...Object.values(SLIDE_CINEMATICS)]) assertCameraClear(plan, slideGround, 9.2, scale, SLIDE_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`stomach: the cameras stay over the pool (scale ${scale})`, () => {
  for (const plan of [STOMACH_INTRO, ...Object.values(STOMACH_CINEMATICS)]) assertCameraClear(plan, stomachGround, 9.2, scale, STOMACH_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`small-intestine: the cameras stay in the clearing (scale ${scale})`, () => {
  for (const plan of [INTESTINE_INTRO, ...Object.values(INTESTINE_CINEMATICS)]) assertCameraClear(plan, intestineGround, 9.2, scale, INTESTINE_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`blood: the cameras stay inside the vessel (scale ${scale})`, () => {
  for (const plan of [BLOOD_INTRO, ...Object.values(BLOOD_CINEMATICS)]) assertCameraClear(plan, bloodGround, 9.2, scale, BLOOD_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`heart: the cameras stay inside the room (scale ${scale})`, () => {
  for (const plan of [HEART_INTRO, ...Object.values(HEART_CINEMATICS)]) assertCameraClear(plan, heartGround, 9.2, scale, HEART_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`brain: the cameras stay among the lights (scale ${scale})`, () => {
  for (const plan of [BRAIN_INTRO, ...Object.values(BRAIN_CINEMATICS)]) assertCameraClear(plan, brainGround, 9.2, scale, BRAIN_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`large-intestine: the cameras stay in the garden (scale ${scale})`, () => {
  for (const plan of [COLON_INTRO, ...Object.values(COLON_CINEMATICS)]) assertCameraClear(plan, colonGround, 9.2, scale, COLON_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`play: the cameras clear Raka and the orchard (scale ${scale})`, () => {
  for (const plan of [PLAY_INTRO, ...Object.values(PLAY_CINEMATICS)]) assertCameraClear(plan, playGround, 30, scale, PLAY_POSE);
});

const FACTORIES = story.load().sceneFactories;
function open(index = 0) {
  const { loader, scene } = buildScene(FACTORIES, index), find = name => scene.scene.getObjectByName(name);
  return { loader, scene, find, target: id => scene.tapTargets.find(entry => entry.id === id), run(seconds) { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); },
    at(node) { scene.scene.updateMatrixWorld(true); return node.getWorldPosition(new THREE.Vector3()); } };
}

test('a Learning story: Pipo is in every scene, and the camera turns round him', () => {
  assert.equal(storyMetadata['apple-journey'].category, 'learning');
  FACTORIES.forEach((entry, index) => {
    if (story.scenes[index].kind === 'reading') return;
    const b = open(index); b.run(16);
    const { x, z } = b.target('pipo').object.position;
    assert.ok(Math.hypot(x - b.scene.target[0], z - b.scene.target[2]) < .1, entry.id);
    b.loader.unload();
  });
});

test('bite: Raka picks the ripe apple, washes it and bites; Pipo pops out onto the stump; twice', () => {
  const b = open(), pipo = b.find('Pipo'), raka = b.find('Raka'), held = b.find('Held apple');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = Math.min(69.99, BITE_TIME(Math.min(time, S.settle))); while (t < end) { const step = Math.min(1 / 60, end - t); b.scene.watch.update(step); b.scene.update(step); t += step; } };
    to(1); assert.ok(b.find('Ripe apple').visible && !held.visible && !pipo.visible);
    to(S.snap + .05); assert.ok(!b.find('Ripe apple').visible && held.visible);
    assert.ok(b.at(held).distanceTo(new THREE.Vector3(...RIPE)) < .15, `the hand is at the ripe apple: ${b.at(held).toArray()}`);
    to(5.5); const tub = b.at(held); assert.ok(Math.hypot(tub.x - ORCHARD_PLACES.tub[0], tub.z - ORCHARD_PLACES.tub[1]) < .5 && Math.abs(tub.y - TUB_WATER) < .25, `the apple is in the tub: ${tub.toArray()}`);
    to(S.crunch - .05); assert.ok(b.find('Whole apple').visible); assert.ok(b.at(held).distanceTo(new THREE.Vector3(...L.mouth)) < .15, `the apple is at his mouth: ${b.at(held).toArray()}`);
    to(S.crunch + .1); assert.ok(b.find('Bitten apple').visible && !b.find('Whole apple').visible);
    to(S.settle + .2); assert.ok(pipo.visible && pipo.scale.x > .99 && Math.abs(pipo.position.y - STUMP.height) < .02 && Math.hypot(pipo.position.x, pipo.position.z) < .02);
    assert.ok(Math.hypot(raka.position.x - L.raka.x, raka.position.z - L.raka.z) < .02 && b.find('Bitten apple').visible);
    b.scene.reset();
  }
  b.loader.unload();
});

test('bite: juggling, the blossom and the energy take turns, and all are put away', () => {
  const b = open(), hero = b.target('pipo'), shown = { juggle: 'Flying apples', blossom: 'Blossom petals', energy: 'Energy drops' };
  assert.ok(hero.cinematic(), 'Play is ready immediately');
  b.run(S.settle + 1);
  for (const name of [...TRICKS.order, TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), TRICK_CINEMATICS[name]); hero.onTap({}); b.run(3);
    for (const [other, thing] of Object.entries(shown)) assert.equal(b.find(thing).visible, other === name, `${name}: ${thing}`);
    assert.equal(hero.cinematic(), null, 'a tap meanwhile does not start the next one');
    b.run(TRICKS[name].end - 3 + .1); for (const thing of Object.values(shown)) assert.ok(!b.find(thing).visible, `${name}: ${thing} is put away`);
    b.run(1);
  }
  b.loader.unload();
});

for (const [index, id, settle, tricks] of [[0, 'bite', S.settle, TRICKS], [1, 'mouth', MS.settle, MOUTH_TRICKS], [2, 'slide', SS.settle, SLIDE_TRICKS], [3, 'stomach', TS.settle, STOMACH_TRICKS], [4, 'small-intestine', IS.settle, INTESTINE_TRICKS], [5, 'blood', RS.settle, BLOOD_TRICKS], [6, 'heart', HS.settle, HEART_TRICKS], [7, 'brain', BS.settle, BRAIN_TRICKS], [8, 'large-intestine', LS.settle, COLON_TRICKS], [9, 'play', YS.settle, PLAY_TRICKS]]) test(`${id}: nothing jumps between frames, from the opening through the three tricks`, () => {
  const b = open(index), things = ['Pipo', 'Raka'].map(b.find).filter(Boolean), nodes = []; b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const shown = node => { for (let n = node; n; n = n.parent) if (!n.visible) return false; return true; };
  const last = things.map(node => node.position.clone()), turns = nodes.map(node => node.quaternion.clone()), seen = nodes.map(shown), thingSeen = things.map(shown);
  const watch = (seconds, label) => { for (let frame = 0; frame < seconds * 60; frame++) {
    b.scene.update(1 / 60); const when = `${label} ${(frame / 60).toFixed(2)} s`;
    things.forEach((node, i) => { const step = node.position.distanceTo(last[i]), is = shown(node); if (is && thingSeen[i]) assert.ok(step < .14, `${node.name} moves ${step.toFixed(2)} at ${when}`); last[i].copy(node.position); thingSeen[i] = is; });
    nodes.forEach((node, i) => { const turn = node.quaternion.angleTo(turns[i]), is = shown(node); if (is && seen[i]) assert.ok(turn < .16, `${node.name} turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); seen[i] = is; });
  } };
  watch(settle + 2, 'opening');
  for (const name of tricks.order) { b.target('pipo').onTap({}); watch(tricks[name].end + 1, name); }
  b.loader.unload();
});

test('bite: the lawn faces up, and nobody stands in anything', () => {
  const b = open(), normal = b.find('Lawn').geometry.attributes.normal;
  for (let i = 0; i < normal.count; i++) assert.ok(normal.getY(i) > .2, `lawn corner ${i}`);
  const spots = [[0, 0], [L.raka.x, L.raka.z], ...Object.values(ORCHARD_PLACES)];
  for (const [i, p] of spots.entries()) for (const q of spots.slice(i + 1)) assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) > 1.8, `${p} and ${q}`);
  b.loader.unload();
});

test('bite: with reduced motion the scene opens on the settled pose', () => {
  const scene = new THREE.Scene(), built = FACTORIES[0].build({ THREE, scene, audio: { playCue: () => true }, reducedMotion: () => true });
  built.update(1 / 60);
  const pipo = scene.getObjectByName('Pipo'), raka = scene.getObjectByName('Raka');
  assert.ok(pipo.visible && Math.abs(pipo.position.y - STUMP.height) < .02);
  assert.ok(Math.hypot(raka.position.x - L.raka.x, raka.position.z - L.raka.z) < .02 && scene.getObjectByName('Bitten apple').visible && !scene.getObjectByName('Ripe apple').visible);
});

test('mouth: the lips open, Pipo slides in, three crunches make crumbs, saliva rains, and he ends up soft; twice', () => {
  const b = open(1), pipo = b.find('Pipo'), jaw = b.find('Upper jaw');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = Math.min(69.99, MOUTH_TIME(Math.min(time, MS.settle))); while (t < end) { const step = Math.min(1 / 60, end - t); b.scene.watch.update(step); b.scene.update(step); t += step; } };
    to(.1); assert.ok(jaw.position.y < -TEETH.gap * .95 && !pipo.visible, 'the mouth is shut');
    to(1.9); assert.ok(jaw.position.y > -.1 && pipo.visible && pipo.position.z > 4, 'Pipo comes in from the lips');
    for (const at of MS.chomps) { to(at + .05); assert.ok(jaw.position.y < -TEETH.gap * .9, 'the teeth meet'); to(at + .3); assert.ok(b.find('Apple crumbs').visible); }
    to(9); assert.ok(b.find('Saliva drops').visible && !b.find('Apple crumbs').visible);
    to(MS.settle + .2); assert.ok(!b.find('Saliva drops').visible && jaw.position.y === 0);
    assert.ok(Math.abs(pipo.position.y - tongueRest(0, 0)) < .06 && Math.hypot(pipo.position.x, pipo.position.z) < .02);
    b.scene.reset();
  }
  b.loader.unload();
});

test('mouth: Pipo stays clear of the teeth on his way in, and stands on the tongue', () => {
  const b = open(1), pipo = b.find('Pipo'), jaw = b.find('Upper jaw');
  b.scene.watch.start();
  for (let frame = 0; frame < 70 * 60; frame++) {
    b.scene.watch.update(1 / 60); b.scene.update(1 / 60); if (!pipo.visible) continue;
    const { x, y, z } = pipo.position;
    if (Math.abs(z - TEETH.z) < 1.2) assert.ok(y > TEETH.top - .1 && y + 1.9 < 5.75 + jaw.position.y, `over the front teeth at frame ${frame}: ${y.toFixed(2)}`);
    assert.ok(y > tongueRest(x, z) - .1, `above the tongue at frame ${frame}`);
  }
  b.loader.unload();
});

test('mouth: the tongue faces up, and the three tricks take turns', () => {
  const b = open(1), at = b.find('Tongue').geometry.attributes.position, p = [0, 1, 2].map(() => new THREE.Vector3());
  for (let i = 0; i < at.count; i += 3) { p.forEach((v, n) => v.fromBufferAttribute(at, i + n)); assert.ok(p[1].sub(p[0]).cross(p[2].sub(p[0])).y > 0, `tongue face ${i / 3}`); }
  b.run(MS.settle + 1); const hero = b.target('pipo');
  for (const name of MOUTH_TRICKS.order) { assert.equal(hero.cinematic(), MOUTH_CINEMATICS[name]); hero.onTap({}); b.run(MOUTH_TRICKS[name].end + .5); assert.ok(!b.find('Saliva drops').visible && !b.find('Apple crumbs').visible && b.find('Upper jaw').position.y === 0, name); }
  b.loader.unload();
});

test('mouth: no sky shows through the corners of the throat or of the lips', () => {
  const b = open(1); b.run(16); b.scene.scene.updateMatrixWorld(true);
  const solid = []; b.scene.scene.traverse(o => { if (o.isMesh && !/Sky|hills|Cloud|apple/i.test(o.name + o.parent.name)) solid.push(o); });
  const ray = new THREE.Raycaster(), from = new THREE.Vector3(.7, 3, 5.4);
  for (const s of [-1, 1]) for (const corner of [[4.3, 7.1, -14], [4.5, 6.6, -14], [7.65, 6.8, 11.2], [8, 6.3, 11.3], [8.4, .5, 13]]) {
    ray.set(from, new THREE.Vector3(s * corner[0], corner[1], corner[2]).sub(from).normalize());
    assert.ok(ray.intersectObjects(solid, false).length, `a hole towards ${s * corner[0]}, ${corner[1]}, ${corner[2]}`);
  }
});

test('slide: the flap shuts, Pipo slides in, the gate opens, and the three tricks take turns; twice', () => {
  const b = open(2), pipo = b.find('Pipo'), flap = b.find('Flap hinge'), petal = b.find('Gate petal');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = Math.min(69.99, SLIDE_TIME(Math.min(time, SS.settle))); while (t < end) { const step = Math.min(1 / 60, end - t); b.scene.watch.update(step); b.scene.update(step); t += step; } };
    to(.3); assert.ok(flap.rotation.x < -1 && !pipo.visible, 'the windpipe is open');
    to(SS.slide[0] + .3); assert.ok(flap.rotation.x > -.1 && pipo.visible && pipo.position.z > 12, 'shut, and Pipo comes');
    to(SS.gate[1]); assert.ok(petal.position.x > 2, 'the gate is open');
    to(SS.settle + .3); assert.ok(Math.hypot(pipo.position.x, pipo.position.z) < .02 && Math.abs(pipo.position.y) < .02 && petal.position.x > 1, 'Pipo settles while the gate remains open at the end of Watch');
    b.scene.reset();
    assert.ok(Math.hypot(pipo.position.x, pipo.position.z) < .02 && Math.abs(pipo.position.y) < .02 && petal.position.x < .5, 'Play reset closes the gate and keeps Pipo settled');
    const hero = b.target('pipo');
    for (const name of SLIDE_TRICKS.order) { assert.equal(hero.cinematic(), SLIDE_CINEMATICS[name]); hero.onTap({}); b.run(2); assert.equal(b.find('Saliva wave').visible, name === 'surf'); b.run(SLIDE_TRICKS[name].end - 1.5); assert.ok(!b.find('Saliva wave').visible, name); }
    b.scene.reset();
  }
  b.loader.unload();
});

test('slide: nothing shows through the walls of the food pipe', () => {
  const b = open(2); b.run(16); b.scene.scene.updateMatrixWorld(true);
  const walls = ['Pipe wall', 'Pipe floor', 'Mouth end', 'Tummy end'].map(b.find), ray = new THREE.Raycaster();
  for (let az = 1; az < 360; az += 7) for (let el = -4; el < 80; el += 7) {
    const a = az * Math.PI / 180, e = el * Math.PI / 180;
    ray.set(new THREE.Vector3(.7, 2, 5.4), new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)));
    assert.ok(ray.intersectObjects(walls, false).length, `a hole at ${az}, ${el}`);
  }
});

test('stomach: Pipo drops into the pool, the tummy churns, and the three tricks take turns; twice', () => {
  const b = open(3), pipo = b.find('Pipo'), petal = b.find('Way out petal');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = Math.min(69.99, STOMACH_TIME(Math.min(time, TS.settle))); while (t < end) { const step = Math.min(1 / 60, end - t); b.scene.watch.update(step); b.scene.update(step); t += step; } };
    to(1); assert.ok(!pipo.visible);
    to(TS.drop[0] + .3); assert.ok(pipo.visible && pipo.position.z > 8 && pipo.position.y > 4, 'he comes out of the food pipe');
    to(TS.drop[1] + .2); assert.ok(b.find('Splash').visible && Math.hypot(pipo.position.x, pipo.position.z) < .1);
    to(TS.settle + .3); assert.ok(!b.find('Splash').visible && Math.hypot(pipo.position.x, pipo.position.z) < .02 && Math.abs(pipo.position.y + STOMACH_LAYOUT.sink) < .1 && petal.position.x > 1, 'the splash ends and the gate remains open at the end of Watch');
    b.scene.reset();
    assert.ok(!b.find('Splash').visible && Math.hypot(pipo.position.x, pipo.position.z) < .02 && Math.abs(pipo.position.y + STOMACH_LAYOUT.sink) < .1 && petal.position.x < .5, 'Play reset closes the gate with Pipo settled');
    const hero = b.target('pipo');
    for (const name of STOMACH_TRICKS.order) { assert.equal(hero.cinematic(), STOMACH_CINEMATICS[name]); hero.onTap({}); b.run(3); assert.equal(b.find('Big bubble').visible, name === 'bubble'); b.run(STOMACH_TRICKS[name].end - 2.5); assert.ok(!b.find('Splash').visible && !b.find('Big bubble').visible, name); }
    b.scene.reset();
  }
  b.loader.unload();
});

test('stomach: nothing shows through the wall of the tummy', () => {
  const b = open(3); b.run(16); b.scene.scene.updateMatrixWorld(true);
  const walls = ['Tummy wall', 'Juice', 'Tummy floor'].map(b.find), ray = new THREE.Raycaster();
  for (let az = 1; az < 360; az += 7) for (let el = -20; el < 88; el += 6) {
    const a = az * Math.PI / 180, e = el * Math.PI / 180;
    ray.set(new THREE.Vector3(.7, 2, 5.4), new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)));
    assert.ok(ray.intersectObjects(walls, false).length, `a hole at ${az}, ${el}`);
  }
});

test('small-intestine: Pipo walks in, parts into golden Pipo and the peel, and the three tricks take turns; twice', () => {
  const b = open(4), pipo = b.find('Pipo'), peel = b.find('Apple peel'), flesh = b.find('Pipo flesh').material;
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = Math.min(69.99, INTESTINE_TIME(Math.min(time, IS.settle))); while (t < end) { const step = Math.min(1 / 60, end - t); b.scene.watch.update(step); b.scene.update(step); t += step; } };
    to(1); assert.ok(!pipo.visible && !peel.visible);
    to(IS.walk[0] + .5); assert.ok(pipo.visible && pipo.position.z > 8 && !peel.visible && flesh.color.b > .4, 'not golden yet');
    to(IS.split + .6); assert.ok(peel.visible && flesh.color.b < .3, 'golden, and the peel comes away');
    to(IS.settle + .3); assert.ok(Math.hypot(peel.position.x - INTESTINE_PLACES.peel[0], peel.position.z - INTESTINE_PLACES.peel[1]) < .02 && !b.find('Vitamin beads').visible);
    b.scene.reset(); const hero = b.target('pipo');
    for (const name of INTESTINE_TRICKS.order) { assert.equal(hero.cinematic(), INTESTINE_CINEMATICS[name]); hero.onTap({}); b.run(3); assert.equal(b.find('Vitamin beads').visible, name !== 'tickle', name); b.run(INTESTINE_TRICKS[name].end - 2.5); assert.ok(!b.find('Vitamin beads').visible, name); }
    b.scene.reset();
  }
  b.loader.unload();
});

test('small-intestine: nothing shows through the wall of the maze', () => {
  const b = open(4); b.run(16); b.scene.scene.updateMatrixWorld(true);
  const walls = ['Maze wall', 'Maze floor'].map(b.find), ray = new THREE.Raycaster();
  for (let az = 1; az < 360; az += 7) for (let el = -18; el < 88; el += 6) {
    const a = az * Math.PI / 180, e = el * Math.PI / 180;
    ray.set(new THREE.Vector3(.7, 2, 5.4), new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)));
    assert.ok(ray.intersectObjects(walls, false).length, `a hole at ${az}, ${el}`);
  }
});

test('blood: golden Pipo hops into the red boat and sails, and the three tricks take turns; twice', () => {
  const b = open(5), pipo = b.find('Pipo'), boat = b.find('Red boat');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = Math.min(69.99, BLOOD_TIME(Math.min(time, RS.settle))); while (t < end) { const step = Math.min(1 / 60, end - t); b.scene.watch.update(step); b.scene.update(step); t += step; } };
    to(1); assert.ok(!pipo.visible && boat.visible);
    to(RS.hop[0] + .3); assert.ok(pipo.visible && pipo.position.x < -8, 'he comes from the side');
    to(RS.settle + .3); assert.ok(Math.hypot(pipo.position.x, pipo.position.z) < .02 && Math.abs(pipo.position.y - boat.position.y - BLOOD_LAYOUT.deck) < .02, 'aboard');
    b.scene.reset(); const hero = b.target('pipo');
    for (const name of BLOOD_TRICKS.order) { assert.equal(hero.cinematic(), BLOOD_CINEMATICS[name]); hero.onTap({}); b.run(3); assert.ok(Math.abs(pipo.position.y - boat.position.y - BLOOD_LAYOUT.deck) < .02 && Math.abs(pipo.position.x - boat.position.x) < .02, name); b.run(BLOOD_TRICKS[name].end - 2.5); assert.ok(!b.find('Spray').visible, name); }
    b.scene.reset();
  }
  b.loader.unload();
});

test('blood: nothing shows through the vessel', () => {
  const b = open(5); b.run(16); b.scene.scene.updateMatrixWorld(true);
  const walls = ['Vessel wall', 'River', 'Near end', 'Far end'].map(b.find), ray = new THREE.Raycaster();
  for (let az = 1; az < 360; az += 7) for (let el = -18; el < 88; el += 6) {
    const a = az * Math.PI / 180, e = el * Math.PI / 180;
    ray.set(new THREE.Vector3(.7, 2.3, 5.4), new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)));
    assert.ok(ray.intersectObjects(walls, false).length, `a hole at ${az}, ${el}`);
  }
});

test('heart: the boat sails in, the valves beat, and the three tricks take turns; twice', () => {
  const b = open(6), pipo = b.find('Pipo'), boat = b.find('Red boat'), flap = b.find('Valve flap'), wall = b.find('Heart wall');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = Math.min(69.99, HEART_TIME(Math.min(time, HS.settle))); while (t < end) { const step = Math.min(1 / 60, end - t); b.scene.watch.update(step); b.scene.update(step); t += step; } };
    to(1); assert.ok(pipo.visible && pipo.position.x > 6 && flap.scale.x > .99, 'still outside, the valves shut');
    let narrow = 1, small = 1; for (let i = 0; i < (HS.settle - 1) * 60; i++) { to(1 + (i + 1) / 60); narrow = Math.min(narrow, flap.scale.x); small = Math.min(small, wall.scale.x); }
    assert.ok(narrow < .4 && small < .98, 'the valves open and the wall beats');
    to(HS.settle + .3); assert.ok(Math.hypot(pipo.position.x, pipo.position.z) < .02 && Math.abs(pipo.position.y - boat.position.y - HEART_LAYOUT.deck) < .02);
    b.scene.reset(); const hero = b.target('pipo');
    for (const name of HEART_TRICKS.order) { assert.equal(hero.cinematic(), HEART_CINEMATICS[name]); hero.onTap({}); b.run(3); assert.ok(Math.abs(pipo.position.y - boat.position.y - HEART_LAYOUT.deck) < .02 && Math.abs(pipo.position.x - boat.position.x) < .02, name); b.run(HEART_TRICKS[name].end - 2.5); assert.ok(!b.find('Spray').visible, name); }
    b.scene.reset();
  }
  b.loader.unload();
});

test('heart: nothing shows through the wall, also while it beats', () => {
  const b = open(6); b.run(16); const walls = ['Heart wall', 'Heart river', 'Heart floor'].map(b.find), ray = new THREE.Raycaster();
  for (let beat = 0; beat < 3; beat++) { b.run(.2); b.scene.scene.updateMatrixWorld(true);
    for (let az = 1; az < 360; az += 11) for (let el = -18; el < 88; el += 7) {
      const a = az * Math.PI / 180, e = el * Math.PI / 180;
      ray.set(new THREE.Vector3(.7, 2.3, 5.4), new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)));
      assert.ok(ray.intersectObjects(walls, false).length, `a hole at ${az}, ${el}`);
    } }
});

test('brain: golden Pipo floats in, the lights wake, and the three tricks take turns; twice', () => {
  const b = open(7), pipo = b.find('Pipo'), shown = { idea: 'Bright idea', dream: 'Dream cloud' };
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = Math.min(69.99, BRAIN_TIME(Math.min(time, BS.settle))); while (t < end) { const step = Math.min(1 / 60, end - t); b.scene.watch.update(step); b.scene.update(step); t += step; } };
    to(1); assert.ok(!pipo.visible);
    to(BS.float[0] + .3); assert.ok(pipo.visible && pipo.position.x < -6 && pipo.position.y > 4);
    to(BS.settle + .3); assert.ok(Math.hypot(pipo.position.x, pipo.position.z) < .02 && Math.abs(pipo.position.y) < .02);
    b.scene.reset(); const hero = b.target('pipo');
    for (const name of BRAIN_TRICKS.order) { assert.equal(hero.cinematic(), BRAIN_CINEMATICS[name]); hero.onTap({}); b.run(4); for (const [other, thing] of Object.entries(shown)) assert.equal(b.find(thing).visible, other === name, `${name}: ${thing}`); b.run(BRAIN_TRICKS[name].end - 3.5); for (const thing of Object.values(shown)) assert.ok(!b.find(thing).visible, name); }
    b.scene.reset();
  }
  b.loader.unload();
});

test('brain: nothing shows through the night dome', () => {
  const b = open(7); b.run(16); b.scene.scene.updateMatrixWorld(true);
  const walls = ['Night dome', 'Brain floor'].map(b.find), ray = new THREE.Raycaster();
  for (let az = 1; az < 360; az += 7) for (let el = -18; el < 88; el += 6) {
    const a = az * Math.PI / 180, e = el * Math.PI / 180;
    ray.set(new THREE.Vector3(.7, 2, 5.4), new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)));
    assert.ok(ray.intersectObjects(walls, false).length, `a hole at ${az}, ${el}`);
  }
});

test('large-intestine: golden Pipo hops in, turns flat and brown, waves goodbye as the way opens, and the three tricks take turns; twice', () => {
  const b = open(8), peel = b.find('Pipo'), petal = b.find('Exit petal'), body = b.find('Pipo body');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = Math.min(69.99, COLON_TIME(Math.min(time, LS.settle))); while (t < end) { const step = Math.min(1 / 60, end - t); b.scene.watch.update(step); b.scene.update(step); t += step; } };
    to(1); assert.ok(!peel.visible);
    to(LS.hop[0] + .4); assert.ok(peel.visible && peel.position.z > 8 && body.scale.y > .9, 'round, as before');
    to(LS.water[0] + 2); assert.ok(b.find('Water going in').visible);
    to(LS.flush); assert.ok(body.scale.y < .65 && body.scale.x > 1.15, 'flat'); assert.ok(petal.position.x > 1.5, 'the way out is open');
    to(LS.settle + .3); assert.ok(Math.hypot(peel.position.x, peel.position.z) < .02 && petal.position.x < .5 && !b.find('Water going in').visible);
    b.scene.reset(); const hero = b.target('pipo');
    for (const name of COLON_TRICKS.order) { assert.equal(hero.cinematic(), COLON_CINEMATICS[name]); hero.onTap({}); b.run(COLON_TRICKS[name].end + .5); assert.ok(Math.hypot(peel.position.x, peel.position.z) < .02 && Math.abs(Math.sin(body.rotation.z / 2)) < .05 && peel.position.y < .02, name); }
    b.scene.reset();
  }
  b.loader.unload();
});

test('large-intestine: nothing shows through the wall', () => {
  const b = open(8); b.run(16); b.scene.scene.updateMatrixWorld(true);
  const walls = ['Colon wall', 'Colon floor'].map(b.find), ray = new THREE.Raycaster();
  for (let az = 1; az < 360; az += 7) for (let el = -18; el < 88; el += 6) {
    const a = az * Math.PI / 180, e = el * Math.PI / 180;
    ray.set(new THREE.Vector3(.7, 2, 5.4), new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)));
    assert.ok(ray.intersectObjects(walls, false).length, `a hole at ${az}, ${el}`);
  }
});

test('play: Raka runs in and jumps, golden Pipo shines out of him, and the three games take turns; twice', () => {
  const b = open(9), pipo = b.find('Pipo'), raka = b.find('Raka'), home = () => Math.hypot(raka.position.x - PLAY_LAYOUT.raka.x, raka.position.z - PLAY_LAYOUT.raka.z) < .03 && Math.abs(raka.position.y) < .02;
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = Math.min(69.99, PLAY_TIME(Math.min(time, YS.settle))); while (t < end) { const step = Math.min(1 / 60, end - t); b.scene.watch.update(step); b.scene.update(step); t += step; } };
    to(.4); assert.ok(!pipo.visible && raka.position.z < -5);
    to(YS.jumps[0] + .4); assert.ok(raka.position.y > .4, 'he jumps');
    to(YS.settle + .3); assert.ok(pipo.visible && Math.hypot(pipo.position.x, pipo.position.z) < .02 && home() && !b.find('Held apple').visible);
    b.scene.reset(); const hero = b.target('pipo');
    for (const name of PLAY_TRICKS.order) { assert.equal(hero.cinematic(), PLAY_CINEMATICS[name]); hero.onTap({}); b.run(PLAY_TRICKS[name].end + .8); assert.ok(home() && Math.hypot(pipo.position.x, pipo.position.z) < .02, name); }
    b.scene.reset();
  }
  b.loader.unload();
});

test('Apple journey bite and mouth Watch integration', () => {
  for (const index of [0, 1]) {
    const b = open(index), film = b.scene.watch, hero = b.target('pipo');
    assert.equal(b.scene.intro, undefined); assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(hero.cinematic(), 'Play is ready');
    film.start(); assert.equal(hero.cinematic(), null);
    b.scene.update(0); film.update(1); b.scene.update(1);
    b.scene.reset(); assert.equal(film.playing, false); assert.ok(hero.cinematic(), 'Play returns');
    b.loader.unload();
  }
});

test('Apple journey slide and stomach Watch integration', () => {
  for (const index of [2, 3]) {
    const b = open(index), film = b.scene.watch, hero = b.target('pipo');
    assert.equal(b.scene.intro, undefined); assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(hero.cinematic(), 'Play is ready');
    film.start(); assert.equal(hero.cinematic(), null);
    b.scene.update(0); film.update(1); b.scene.update(1);
    b.scene.reset(); assert.equal(film.playing, false); assert.ok(hero.cinematic(), 'Play returns');
    b.loader.unload();
  }
});

test('Apple journey intestine and blood Watch integration', () => {
  for (const index of [4, 5]) {
    const b = open(index), film = b.scene.watch, hero = b.target('pipo');
    assert.equal(b.scene.intro, undefined); assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(hero.cinematic(), 'Play is ready');
    film.start(); assert.equal(hero.cinematic(), null);
    b.scene.update(0); film.update(1); b.scene.update(1);
    b.scene.reset(); assert.equal(film.playing, false); assert.ok(hero.cinematic(), 'Play returns');
    b.loader.unload();
  }
});

test('Apple journey heart and brain Watch integration', () => {
  for (const index of [6, 7]) {
    const b = open(index), film = b.scene.watch, hero = b.target('pipo');
    assert.equal(b.scene.intro, undefined); assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(hero.cinematic(), 'Play is ready');
    film.start(); assert.equal(hero.cinematic(), null);
    b.scene.update(0); film.update(1); b.scene.update(1);
    b.scene.reset(); assert.equal(film.playing, false); assert.ok(hero.cinematic(), 'Play returns');
    b.loader.unload();
  }
});

test('Apple journey colon and play Watch integration', () => {
  for (const index of [8, 9]) {
    const b = open(index), film = b.scene.watch, hero = b.target('pipo');
    assert.equal(b.scene.intro, undefined); assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(hero.cinematic(), 'Play is ready');
    film.start(); assert.equal(hero.cinematic(), null);
    b.scene.update(0); film.update(1); b.scene.update(1);
    b.scene.reset(); assert.equal(film.playing, false); assert.ok(hero.cinematic(), 'Play returns');
    b.loader.unload();
  }
});
