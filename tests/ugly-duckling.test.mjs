import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/ugly-duckling/index.js';
import { SOUNDS } from '../stories/ugly-duckling/audio.js';
import { GREY_REPLAY, HATCH_INTRO, HATCH_LAYOUT, HATCH_POSE, HATCH_STEPS, hatchGround } from '../stories/ugly-duckling/hatch-scene.js';
import { assertCameraClear, buildScene, checkMergeSafety, checkScaleAndTempo, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

const at = id => story.load().sceneFactories.findIndex(entry => entry.id === id);
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
// Runs a scene's opening on to `time` seconds from its start (`clock` keeps the time so far).
const runTo = (scene, clock, time) => { run(scene, time - clock.t); clock.t = Math.round(time * 60) / 60; };
const near = (object, [x, z], within = .05) => Math.hypot(object.position.x - x, object.position.z - z) < within;

// The grey duckling is not the largest figure (Mother Duck, swans and people are
// bigger): a documented exception the user approved (2026-12-20). Close-ups and a low
// camera keep him the centre of every scene instead.
checkScaleAndTempo(story, { scenery: /^(burdock|frog|dragonfly|water-lilies)$/ });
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
