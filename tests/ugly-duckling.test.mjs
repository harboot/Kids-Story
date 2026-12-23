import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/ugly-duckling/index.js';
import { SOUNDS } from '../stories/ugly-duckling/audio.js';
import { GREY_REPLAY, HATCH_INTRO, HATCH_LAYOUT, HATCH_POSE, HATCH_STEPS, hatchGround } from '../stories/ugly-duckling/hatch-scene.js';
import { COMFORT_REPLAY, YARD_INTRO, YARD_LAYOUT, YARD_POSE, YARD_STEPS, yardSceneGround } from '../stories/ugly-duckling/yard-scene.js';
import { LONELY_REPLAY, MARSH_INTRO, MARSH_LAYOUT, MARSH_POSE, MARSH_STEPS, marshSceneGround } from '../stories/ugly-duckling/marsh-scene.js';
import { COTTAGE_INTRO, COTTAGE_LAYOUT, COTTAGE_POSE, COTTAGE_STEPS, DREAM_REPLAY, cottageSceneGround } from '../stories/ugly-duckling/cottage-scene.js';
import { SWANS_INTRO, SWANS_LAYOUT, SWANS_POSE, SWANS_STEPS, WISH_REPLAY, swansGround } from '../stories/ugly-duckling/swans-scene.js';
import { WARM_REPLAY, WINTER_INTRO, WINTER_LAYOUT, WINTER_POSE, WINTER_STEPS, winterSceneGround } from '../stories/ugly-duckling/winter-scene.js';
import { LOOP_REPLAY, SPRING_INTRO, SPRING_LAYOUT, SPRING_POSE, SPRING_STEPS, springGround } from '../stories/ugly-duckling/spring-scene.js';
import { MIRROR_REPLAY, REFLECTION_INTRO, REFLECTION_LAYOUT, REFLECTION_POSE, REFLECTION_STEPS, reflectionGround } from '../stories/ugly-duckling/reflection-scene.js';
import { DIVE_REPLAY, SWIM_INTRO, SWIM_LAYOUT, SWIM_POSE, SWIM_STEPS, swimGround } from '../stories/ugly-duckling/swim-scene.js';
import { HOME_INTRO, HOME_LAYOUT, HOME_POSE, HOME_STEPS, homeGround, WINGS_REPLAY } from '../stories/ugly-duckling/home-scene.js';
import { createSceneKit } from '../core/scene-kit.js';
import { createBird } from '../stories/ugly-duckling/birds.js';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { adaptStoryFraming } from '../core/story-framing.js';
import { assertCameraClear, buildScene, CAMERA_CLEARANCE, checkMergeSafety, checkScaleAndTempo, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

const at = id => story.load().sceneFactories.findIndex(entry => entry.id === id);
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
// Runs a scene's opening on to `time` seconds from its start (`clock` keeps the time so far).
const runTo = (scene, clock, time) => { run(scene, time - clock.t); clock.t = Math.round(time * 60) / 60; };
const near = (object, [x, z], within = .05) => Math.hypot(object.position.x - x, object.position.z - z) < within;

// The grey duckling is not the largest figure (Mother Duck, swans and people are
// bigger): a documented exception the user approved (2026-12-20). Close-ups and a low
// camera keep him the centre of every scene instead.
checkScaleAndTempo(story, { scenery: /^(burdock|frog|dragonfly|water-lilies|bucket|reeds|snail|fireflies|fire|ball-of-wool|leaves|fish|otter|firewood|fox|sparrow|lamb|rabbit|butterfly|bird-nest|ripples|apple-tree|paper-boat)$/ });
checkMergeSafety(story);

for (const scale of [1, PORTRAIT_SCALE]) test(`Moat bank cameras clear the nest, burdock and willow at scale ${scale}`, () => {
  for (const plan of [HATCH_INTRO, GREY_REPLAY]) assertCameraClear(plan, hatchGround, 30, scale, HATCH_POSE);
});

test('Mother Duck stands up, the small eggs hatch one by one, and the big egg hatches a grey duckling', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('hatch'), { playCue: cue => cues.push(cue) });
  assert.equal(at('hatch'), 0);
  const mother = scene.scene.getObjectByName('Mother Duck');
  const grey = scene.scene.getObjectByName('Grey duckling');
  const chicks = scene.scene.getObjectsByProperty('name', 'Yellow duckling');
  const caps = scene.scene.getObjectsByProperty('name', 'Egg top');
  assert.equal(chicks.length, 4);
  assert.equal(caps.length, 5, 'four small eggs and the big one');
  assert.ok(near(mother, [0, 0]), 'she sits on the nest');
  assert.ok(caps.every(cap => cap.position.x === 0), 'every egg is whole');
  const clock = { t: 0 };
  runTo(scene, clock, HATCH_STEPS.walk[1] + .1);
  assert.ok(near(mother, [HATCH_LAYOUT.mother.side[0], HATCH_LAYOUT.mother.side[2]]), 'she has stepped aside');
  runTo(scene, clock, HATCH_STEPS.cracks[3] + 1.8);
  assert.equal(caps.filter(cap => cap.position.x > .1).length, 4, 'the small eggs have hatched');
  chicks.forEach((chick, i) => assert.ok(near(chick, HATCH_LAYOUT.chicks[i]), 'each duckling hops to its place'));
  assert.ok(cues.includes(SOUNDS.crack) && cues.includes(SOUNDS.peep));
  runTo(scene, clock, HATCH_STEPS.knock[1]);
  assert.ok(cues.includes(SOUNDS.knock), 'she knocks on the big egg');
  assert.ok(near(grey, HATCH_LAYOUT.bigEgg), 'he is still in his egg');
  runTo(scene, clock, HATCH_STEPS.blink[0]);
  assert.equal(caps.filter(cap => cap.position.x > .1).length, 5, 'the big egg has hatched');
  assert.ok(cues.includes(SOUNDS.hatch));
  run(scene, HATCH_STEPS.settle + 2 - clock.t);
  assert.ok(near(grey, [HATCH_LAYOUT.grey.out[0], HATCH_LAYOUT.grey.out[2]]), 'he has stepped out in front');
  assert.ok(cues.includes(SOUNDS.wonder) && cues.includes(SOUNDS.welcome));
  const target = scene.tapTargets.find(entry => entry.id === 'grey-duckling');
  assert.ok(target.cinematic(), 'his story tap has a close-up');
  target.onTap();
  assert.equal(target.cinematic(), null, 'every other tap is a plain reaction');
  scene.reset();
  assert.ok(near(mother, [0, 0]) && near(grey, HATCH_LAYOUT.bigEgg));
  assert.ok(caps.every(cap => cap.position.x === 0), 'reset puts the eggs back together');
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Moat cameras clear the reeds, willow and frog stone at scale ${scale}`, () => {
  for (const plan of [SWIM_INTRO, DIVE_REPLAY]) assertCameraClear(plan, swimGround, 30, scale, SWIM_POSE);
});

test('Mother Duck leads them into the water, the yellow ones plop in, and the grey one glides round them all', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('swim'), { playCue: cue => cues.push(cue) });
  assert.equal(at('swim'), 1);
  const mother = scene.scene.getObjectByName('Mother Duck');
  const grey = scene.scene.getObjectByName('Grey duckling');
  const chicks = scene.scene.getObjectsByProperty('name', 'Yellow duckling');
  assert.equal(chicks.length, 4);
  assert.ok([mother, grey, ...chicks].every(bird => bird.position.x > -3 && bird.position.y === 0), 'they all start on the bank');
  const clock = { t: 0 };
  runTo(scene, clock, SWIM_STEPS.lead[1] + .1);
  assert.ok(near(mother, [SWIM_LAYOUT.mother[0], SWIM_LAYOUT.mother[2]]), 'she has swum out');
  runTo(scene, clock, SWIM_STEPS.jump[0] - .05);
  assert.ok(grey.position.x > -3.2 && grey.position.y === 0, 'he still stands at the edge');
  runTo(scene, clock, (SWIM_STEPS.jump[0] + SWIM_STEPS.jump[1]) / 2);
  assert.ok(grey.position.y > .7, 'he jumps');
  runTo(scene, clock, SWIM_STEPS.glide[0]);
  assert.ok(cues.includes(SOUNDS.bigSplash) && cues.includes(SOUNDS.plop));
  chicks.forEach((chick, i) => assert.ok(near(chick, SWIM_LAYOUT.chicks[i]), 'the yellow ducklings are in their places'));
  let west = 0;
  while (clock.t < SWIM_STEPS.glide[1]) { runTo(scene, clock, clock.t + .1); west = Math.min(west, grey.position.x); }
  assert.ok(chicks.every(chick => west < chick.position.x - .5), 'he swims further than any of them');
  run(scene, SWIM_STEPS.settle + 2 - clock.t);
  const spot = SWIM_LAYOUT.glide.at(-1);
  assert.ok(near(grey, [spot[0], spot[2]]));
  assert.ok(cues.includes(SOUNDS.glide) && cues.includes(SOUNDS.welcome));
  const target = scene.tapTargets.find(entry => entry.id === 'grey-duckling');
  assert.ok(target.cinematic());
  target.onTap();
  run(scene, 1.75);
  assert.ok(grey.position.y < -1.5, 'he dives under');
  run(scene, 3.5);
  assert.ok(Math.abs(grey.position.y) < .1 && Math.abs(grey.rotation.x) < .01, 'and comes up again');
  scene.tapTargets.find(entry => entry.id === 'yellow-ducklings').onTap();
  run(scene, 2.2);
  assert.ok(chicks.some((chick, i) => !near(chick, SWIM_LAYOUT.chicks[i], 1)), 'they swim round Mother Duck in a line');
  run(scene, 3);
  chicks.forEach((chick, i) => assert.ok(near(chick, SWIM_LAYOUT.chicks[i]), 'and back to their places'));
  scene.reset();
  assert.ok(grey.position.x > 1 && mother.position.x > -3);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Farmyard cameras clear the barn, well, pond reeds and bales at scale ${scale}`, () => {
  for (const plan of [YARD_INTRO, COMFORT_REPLAY]) assertCameraClear(plan, yardSceneGround, 30, scale, YARD_POSE);
});

test('The ducklings parade in, the farmyard laughs, the yellow ones swim off, and Mother Duck comes back to him', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('yard'), { playCue: cue => cues.push(cue) });
  assert.equal(at('yard'), 2);
  const mother = scene.scene.getObjectByName('Mother Duck');
  const grey = scene.scene.getObjectByName('Grey duckling');
  const chicks = scene.scene.getObjectsByProperty('name', 'Yellow duckling');
  assert.ok(scene.scene.getObjectByName('Red barn') && scene.scene.getObjectByName('Duck pond'));
  const clock = { t: 0 };
  runTo(scene, clock, YARD_STEPS.parade[1] + .1);
  assert.ok(near(grey, [YARD_LAYOUT.grey[0], YARD_LAYOUT.grey[2]]), 'he waddles last and stops');
  assert.ok(near(mother, [YARD_LAYOUT.mother.end[0], YARD_LAYOUT.mother.end[2]]), 'she leads them to the pond');
  assert.ok(cues.includes(SOUNDS.stumble));
  runTo(scene, clock, YARD_STEPS.leave[1] + .4);
  assert.ok(cues.includes(SOUNDS.laugh) && cues.includes(SOUNDS.giggle), 'they laugh at him');
  chicks.forEach((chick, i) => assert.ok(near(chick, YARD_LAYOUT.swim[i]), 'the yellow ducklings swim off'));
  run(scene, YARD_STEPS.settle + 2 - clock.t);
  const comfort = YARD_LAYOUT.mother.comfort;
  assert.ok(near(mother, [comfort[0], comfort[2]]), 'Mother Duck has come back to him');
  assert.ok(cues.includes(SOUNDS.sad) && cues.includes(SOUNDS.comfort));
  const target = scene.tapTargets.find(entry => entry.id === 'grey-duckling');
  assert.ok(target.cinematic());
  target.onTap();
  assert.equal(target.cinematic(), null);
  scene.reset();
  assert.ok(near(mother, [-7.6, 5.6]) && grey.position.x < -9, 'reset sends the family back to the gate');
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Marsh cameras clear the reeds, log and fence at scale ${scale}`, () => {
  for (const plan of [MARSH_INTRO, LONELY_REPLAY]) assertCameraClear(plan, marshSceneGround, 30, scale, MARSH_POSE);
});

test('He runs through the reeds, the wild ducks fly off without him, and he sits alone on the log', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('marsh'), { playCue: cue => cues.push(cue) });
  assert.equal(at('marsh'), 3);
  const grey = scene.scene.getObjectByName('Grey duckling');
  const ducks = scene.scene.getObjectsByProperty('name', 'Wild duck');
  assert.equal(ducks.length, 3);
  assert.ok(scene.scene.getObjectByName('Fallen log'));
  const clock = { t: 0 };
  runTo(scene, clock, MARSH_STEPS.run[1]);
  const stop = MARSH_LAYOUT.run.at(-1);
  assert.ok(near(grey, [stop[0], stop[2]]), 'he has run to the water');
  runTo(scene, clock, MARSH_STEPS.takeoff[0] + 1.4);
  assert.ok(ducks.every(duck => duck.position.y > 1), 'the wild ducks are in the air');
  assert.ok(cues.includes(SOUNDS.flutter));
  run(scene, MARSH_STEPS.settle + 2 - clock.t);
  assert.ok(ducks.every(duck => duck.position.x < -7), 'they have flown to the far pool');
  assert.ok(near(grey, [MARSH_LAYOUT.seat[0], MARSH_LAYOUT.seat[2]]) && grey.position.y > .4, 'he sits on the log');
  assert.ok(cues.includes(SOUNDS.sad) && cues.includes(SOUNDS.longing));
  const target = scene.tapTargets.find(entry => entry.id === 'grey-duckling');
  assert.ok(target.cinematic());
  target.onTap();
  scene.reset();
  assert.ok(near(grey, [MARSH_LAYOUT.run[0][0], MARSH_LAYOUT.run[0][2]]) && grey.position.y === 0);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Cottage cameras stay inside the walls and clear the furniture at scale ${scale}`, () => {
  for (const plan of [COTTAGE_INTRO, DREAM_REPLAY]) assertCameraClear(plan, cottageSceneGround, 30, scale, COTTAGE_POSE);
});

test('He comes in from the rain, the hen and the cat ask what he can do, he dreams of the water and goes back out', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('cottage'), { playCue: cue => cues.push(cue) });
  assert.equal(at('cottage'), 4);
  const grey = scene.scene.getObjectByName('Grey duckling');
  const egg = scene.scene.getObjectByName('New egg');
  const dream = scene.scene.getObjectByName('Dream pond');
  assert.ok(scene.scene.getObjectByName('Old woman') && scene.scene.getObjectByName('Hen') && scene.scene.getObjectByName('Cat'));
  assert.equal(egg.visible, false);
  assert.equal(dream.visible, false);
  const clock = { t: 0 };
  runTo(scene, clock, COTTAGE_STEPS.enter[1]);
  const stop = COTTAGE_LAYOUT.enter.at(-1);
  assert.ok(near(grey, [stop[0], stop[2]]), 'he has come in');
  runTo(scene, clock, COTTAGE_STEPS.cat[0]);
  assert.ok(egg.visible, 'the hen has laid an egg');
  assert.ok(cues.includes(SOUNDS.cluck) && cues.includes(SOUNDS.hello));
  runTo(scene, clock, (COTTAGE_STEPS.dream[0] + COTTAGE_STEPS.dream[1]) / 2);
  assert.ok(near(grey, [COTTAGE_LAYOUT.window[0], COTTAGE_LAYOUT.window[2]]), 'he is at the window');
  assert.ok(dream.visible, 'he dreams of the pond');
  assert.ok(cues.includes(SOUNDS.purr) && cues.includes(SOUNDS.longing));
  run(scene, COTTAGE_STEPS.settle + 2 - clock.t);
  assert.ok(near(grey, [COTTAGE_LAYOUT.door[0], COTTAGE_LAYOUT.door[2]]), 'he goes back to the door');
  const target = scene.tapTargets.find(entry => entry.id === 'grey-duckling');
  assert.ok(target.cinematic());
  target.onTap();
  scene.reset();
  assert.equal(egg.visible, false);
  assert.ok(grey.position.x < -6);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Lake cameras clear the trees, reeds and driftwood at scale ${scale}`, () => {
  for (const plan of [SWANS_INTRO, WISH_REPLAY]) assertCameraClear(plan, swansGround, 30, scale, SWANS_POSE);
});

test('He swims alone, the swans fly over him into the sunset, and he stretches after them', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('swans'), { playCue: cue => cues.push(cue) });
  assert.equal(at('swans'), 5);
  const grey = scene.scene.getObjectByName('Grey duckling');
  const swans = scene.scene.getObjectsByProperty('name', 'Swan');
  assert.equal(swans.length, 5);
  assert.ok(scene.scene.getObjectByName('Lake') && scene.scene.getObjectByName('Deer'));
  const clock = { t: 0 };
  runTo(scene, clock, SWANS_STEPS.swim[1]);
  const spot = SWANS_LAYOUT.swim.at(-1);
  assert.ok(near(grey, [spot[0], spot[2]]), 'he has swum out on the lake');
  runTo(scene, clock, SWANS_STEPS.flight[0] + 2.4);
  const leader = swans[0];
  assert.ok(Math.abs(leader.position.x - spot[0]) < 4 && leader.position.y > 3, 'the swans fly low over him');
  assert.ok(cues.includes(SOUNDS.trumpet) && cues.includes(SOUNDS.flutter));
  run(scene, SWANS_STEPS.settle + 2 - clock.t);
  assert.ok(swans.every(swan => swan.position.x < -20), 'they have flown on into the sunset');
  assert.ok(cues.includes(SOUNDS.longing));
  const target = scene.tapTargets.find(entry => entry.id === 'grey-duckling');
  assert.ok(target.cinematic());
  target.onTap();
  scene.reset();
  assert.ok(near(grey, [SWANS_LAYOUT.swim[0][0], SWANS_LAYOUT.swim[0][2]]));
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Winter cameras clear the cottage, snowman and trees at scale ${scale}`, () => {
  for (const plan of [WINTER_INTRO, WARM_REPLAY]) assertCameraClear(plan, winterSceneGround, 30, scale, WINTER_POSE);
});

test('The farmer wraps him in a red scarf and carries him toward the cottage', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('winter'), { playCue: cue => cues.push(cue) });
  assert.equal(at('winter'), 6);
  const grey = scene.scene.getObjectByName('Grey duckling');
  const farmer = scene.scene.getObjectByName('Farmer');
  const scarf = scene.scene.getObjectByName('Red scarf');
  assert.ok(scene.scene.getObjectByName('Frozen lake') && scene.scene.getObjectByName('Farmhouse') && scene.scene.getObjectByName('Snowman'));
  const start = WINTER_LAYOUT.duckling;
  assert.ok(near(grey, [start[0], start[2]]) && scarf.scale.x < .01, 'he huddles on the ice, no scarf yet');
  const clock = { t: 0 };
  runTo(scene, clock, WINTER_STEPS.wrap[1]);
  const kneel = WINTER_LAYOUT.farmerIn.at(-1);
  assert.ok(near(farmer, [kneel[0], kneel[2]]), 'the farmer kneels by him');
  assert.ok(scarf.scale.x > .99, 'he is wrapped in the red scarf');
  assert.ok(cues.includes(SOUNDS.hello) && cues.includes(SOUNDS.comfort));
  runTo(scene, clock, WINTER_STEPS.lift[1]);
  assert.ok(grey.position.y > .6, 'the farmer has lifted him up');
  run(scene, WINTER_STEPS.settle + 2 - clock.t);
  const home = WINTER_LAYOUT.farmerHome.at(-1);
  assert.ok(near(farmer, [home[0], home[2]]) && Math.hypot(grey.position.x - home[0], grey.position.z - home[2]) < 1, 'he is carried toward the cottage');
  assert.ok(cues.includes(SOUNDS.crunch) && cues.includes(SOUNDS.welcome));
  const target = scene.tapTargets.find(entry => entry.id === 'grey-duckling');
  assert.ok(target.cinematic());
  target.onTap();
  scene.reset();
  assert.ok(near(grey, [start[0], start[2]]) && scarf.scale.x < .01);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Orchard cameras clear the barn, apple trees and knoll at scale ${scale}`, () => {
  for (const plan of [SPRING_INTRO, LOOP_REPLAY]) assertCameraClear(plan, springGround, 30, scale, SPRING_POSE);
});

test('He walks out of the barn, flies over the apple trees and lands on the knoll by the lake', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('spring'), { playCue: cue => cues.push(cue) });
  assert.equal(at('spring'), 7);
  const grey = scene.scene.getObjectByName('Grey duckling');
  assert.ok(scene.scene.getObjectByName('Barn') && scene.scene.getObjectByName('Park lake'));
  assert.equal(scene.scene.getObjectsByProperty('name', 'Swan').length, 3);
  const clock = { t: 0 };
  runTo(scene, clock, SPRING_STEPS.out[1]);
  const out = SPRING_LAYOUT.out.at(-1);
  assert.ok(near(grey, [out[0], out[2]]) && grey.position.y === 0, 'he has walked out of the barn');
  runTo(scene, clock, (SPRING_STEPS.fly[0] + SPRING_STEPS.fly[1]) / 2);
  assert.ok(grey.position.y > 4.4, 'he flies high over the apple trees');
  assert.ok(cues.includes(SOUNDS.flutter) && cues.includes(SOUNDS.wonder));
  run(scene, SPRING_STEPS.settle + 2 - clock.t);
  const land = SPRING_LAYOUT.flight.at(-1);
  assert.ok(near(grey, [land[0], land[2]]) && Math.abs(grey.position.y - land[1]) < .01, 'he has landed on the knoll');
  const target = scene.tapTargets.find(entry => entry.id === 'grey-duckling');
  assert.ok(target.cinematic());
  target.onTap();
  run(scene, 3);
  assert.ok(grey.position.y > 2.5, 'he flies a loop');
  scene.reset();
  assert.ok(near(grey, [SPRING_LAYOUT.out[0][0], SPRING_LAYOUT.out[0][2]]));
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Park lake cameras clear the willows, bridge and bench at scale ${scale}`, () => {
  for (const plan of [REFLECTION_INTRO, MIRROR_REPLAY]) assertCameraClear(plan, reflectionGround, 30, scale, REFLECTION_POSE);
});

test('He lands on the park lake, sees he is a swan, and the swans and children welcome him', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('reflection'), { playCue: cue => cues.push(cue) });
  assert.equal(at('reflection'), 8);
  const hero = scene.scene.getObjectByName('New swan');
  const mirror = scene.scene.getObjectByName('Reflection');
  const swans = scene.scene.getObjectsByProperty('name', 'Swan');
  assert.equal(swans.length, 3);
  assert.ok(scene.scene.getObjectByName('Girl') && scene.scene.getObjectByName('Boy') && scene.scene.getObjectByName('Wooden bridge'));
  assert.ok(hero.position.y > 3, 'he starts in the air');
  const clock = { t: 0 };
  runTo(scene, clock, REFLECTION_STEPS.land[1]);
  assert.ok(hero.position.y < .05, 'he has landed on the water');
  assert.ok(cues.includes(SOUNDS.splash));
  runTo(scene, clock, REFLECTION_STEPS.wow[0] + .5);
  const spot = REFLECTION_LAYOUT.swim.at(-1);
  assert.ok(near(hero, [spot[0], spot[2]]) && near(mirror, [spot[0], spot[2]]), 'his reflection is under him');
  assert.ok(mirror.scale.y < 0 && mirror.position.y <= hero.position.y, 'the reflection is mirrored at the water line');
  run(scene, REFLECTION_STEPS.settle + 2 - clock.t);
  swans.forEach((swan, i) => assert.ok(near(swan, REFLECTION_LAYOUT.swans.to[i]), 'the swans have come to welcome him'));
  assert.ok(cues.includes(SOUNDS.clap) && cues.includes(SOUNDS.welcome));
  const target = scene.tapTargets.find(entry => entry.id === 'new-swan');
  assert.ok(target.cinematic());
  target.onTap();
  scene.reset();
  assert.ok(hero.position.y > 3);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Evening lake cameras clear the willows and apple trees at scale ${scale}`, () => {
  for (const plan of [HOME_INTRO, WINGS_REPLAY]) assertCameraClear(plan, homeGround, 30, scale, HOME_POSE);
});

test('The swans swim round him, they fly one loop together and land side by side', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('home'), { playCue: cue => cues.push(cue) });
  assert.equal(at('home'), 9);
  assert.equal(story.scenes.length, 11, 'ten scenes and the reading page');
  const hero = scene.scene.getObjectByName('New swan'), swans = scene.scene.getObjectsByProperty('name', 'Swan');
  const [hx, , hz] = HOME_LAYOUT.home, distance = swan => Math.hypot(swan.position.x - hx, swan.position.z - hz);
  assert.equal(swans.length, 3);
  assert.ok(scene.scene.getObjectByName('Girl') && scene.scene.getObjectByName('Boy') && scene.scene.getObjectByName('Paper boat'));
  const places = swans.map(swan => [swan.position.x, swan.position.z]), clock = { t: 0 };
  runTo(scene, clock, (HOME_STEPS.circle[0] + HOME_STEPS.circle[1]) / 2);
  swans.forEach((swan, i) => {
    assert.ok(Math.abs(distance(swan) - HOME_LAYOUT.radius) < .05, 'they swim in a circle round him');
    assert.ok(!near(swan, places[i], 3), 'half way round');
  });
  runTo(scene, clock, (HOME_STEPS.fly[0] + HOME_STEPS.fly[1]) / 2);
  for (const bird of [hero, ...swans]) assert.ok(bird.position.y > 3, 'they fly together');
  for (const swan of swans) assert.ok(swan.position.distanceTo(hero.position) < 4, 'close beside him');
  run(scene, HOME_STEPS.settle + 2 - clock.t);
  assert.ok(near(hero, [hx, hz]) && hero.position.y < .05, 'he is back on the lake');
  swans.forEach((swan, i) => assert.ok(near(swan, places[i]) && swan.position.y < .05, 'the swans round him'));
  for (const cue of ['trumpet', 'takeoff', 'clap', 'splash', 'welcome']) assert.ok(cues.includes(SOUNDS[cue]), cue);
  const target = scene.tapTargets.find(entry => entry.id === 'new-swan');
  assert.ok(target.cinematic());
  target.onTap();
  run(scene, 2);
  assert.ok(swans.every(swan => distance(swan) > HOME_LAYOUT.radius + 1), 'they make room for his wings');
  scene.reset();
  assert.ok(near(hero, [hx, hz]));
  loader.unload();
});

// The birds' models (user, 2026-12-23: better before and after he becomes a swan).
test('Every bird is solid, folds its wings along its body and opens them wide', () => {
  const root = new THREE.Scene(), kit = createSceneKit(THREE, root, { flatShading: true });
  for (const [kind, growth, reach] of [['chick', 0, .4], ['ugly', 0, .8], ['ugly', .55, 1.3], ['ugly', 1, 1.6], ['swan', 0, 1.6], ['mother', 0, 1], ['wild', 0, 1], ['farm', 0, 1]]) {
    const bird = createBird(THREE, root, kit, kind, 0, 0, 0, () => {}, { growth });
    const width = pose => { bird.reset(); bird.pose(0, pose); bird.object.updateWorldMatrix(true, true); return new THREE.Box3().setFromObject(bird.wings[1].wing, true); };
    const folded = width({}), open = width({ spread: 1 });
    assert.ok(folded.max.x < .62 && folded.min.x > -.02, `${kind}: a folded wing lies on its own side`);
    assert.ok(open.max.x > reach, `${kind}: an open wing reaches out (${open.max.x.toFixed(2)})`);
    // The head stays level however the neck bends, and looks down when he bows.
    const gaze = pose => { bird.reset(); bird.pose(0, pose); bird.object.updateWorldMatrix(true, true); return new THREE.Vector3(0, 0, 1).applyQuaternion(bird.head.getWorldQuaternion(new THREE.Quaternion())).y; };
    for (const pose of [{}, { swim: 1 }, { fly: 1 }, { proud: 1 }, { stretch: 1 }]) assert.ok(Math.abs(gaze(pose)) < .2, `${kind}: a level gaze`);
    assert.ok(gaze({ bow: 1 }) < -.5, `${kind}: a bow looks down`);
    bird.object.traverse(node => {
      if (!node.isMesh || node.name === 'Hit area') return;
      const values = node.geometry.attributes.position.array;
      assert.ok(values.every(Number.isFinite), `${kind}: ${node.name || node.parent.name} is a sound shape`);
    });
  }
});

// The duckling is the centre of the camera (user, 2026-12-21): after the opening the camera
// orbits round where he ends up instead of turning in place, and over its whole turn it
// clears the ground and props, lowered or not, in landscape and in portrait.
const HERO_POSES = [
  ['hatch', HATCH_POSE, hatchGround], ['swim', SWIM_POSE, swimGround], ['yard', YARD_POSE, yardSceneGround], ['marsh', MARSH_POSE, marshSceneGround],
  ['cottage', COTTAGE_POSE, cottageSceneGround], ['swans', SWANS_POSE, swansGround], ['winter', WINTER_POSE, winterSceneGround],
  ['spring', SPRING_POSE, springGround], ['reflection', REFLECTION_POSE, reflectionGround], ['home', HOME_POSE, homeGround],
];
for (const [id, pose, ground] of HERO_POSES) test(`${id}: the camera orbits round the duckling and clears the set all the way`, () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, at(id));
  assert.ok(!scene.config.rotateInPlace, 'the camera orbits instead of turning in place');
  assert.deepEqual(scene.target, pose.target);
  run(scene, scene.config.intro.duration + 1);
  const hero = scene.scene.getObjectByName(id === 'reflection' || id === 'home' ? 'New swan' : 'Grey duckling');
  scene.scene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(hero), middle = box.getCenter(new THREE.Vector3());
  assert.ok(Math.hypot(middle.x - pose.target[0], middle.z - pose.target[2]) < .3, `he is at the centre (${middle.x.toFixed(2)}, ${middle.z.toFixed(2)})`);
  assert.ok(pose.target[1] > box.min.y && pose.target[1] < box.max.y, 'the camera looks at his height');
  const portrait = adaptStoryFraming(scene.config.framing, 9 / 19.5).distanceScale;
  loader.unload();
  assert.equal(scene.config.turnRange, undefined, 'no horizontal limits');
  assert.equal(scene.config.turnLimit, undefined, 'no horizontal limits');
  assert.equal(scene.config.lookUpLimit, 55);
  assert.equal(scene.config.orbitGround, ground);
  const [from, to] = [-Math.PI, Math.PI];
  for (const scale of new Set([1, portrait])) for (const lower of [false, true]) {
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
