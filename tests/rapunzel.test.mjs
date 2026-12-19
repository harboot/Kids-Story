import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/rapunzel/index.js';
import { SOUNDS } from '../stories/rapunzel/audio.js';
import { GARDEN_INTRO, GARDEN_LAYOUT, GARDEN_POSE, GARDEN_STEPS, STERN_REPLAY, gardenSceneGround } from '../stories/rapunzel/garden-scene.js';
import { assertCameraClear, buildScene, checkMergeSafety, checkScaleAndTempo, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

const at = id => story.load().sceneFactories.findIndex(entry => entry.id === id);
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
// Runs a scene's opening on to `time` seconds from its start (`clock` keeps the time so far).
const runTo = (scene, clock, time) => { run(scene, time - clock.t); clock.t = Math.round(time * 60) / 60; };

checkScaleAndTempo(story, { scenery: /^(rapunzel-bed|scarecrow|wall-cat|well|garden-gate)$/ });
checkMergeSafety(story);

for (const scale of [1, PORTRAIT_SCALE]) test(`Garden cameras clear the walls, cottage and hedge at scale ${scale}`, () => {
  for (const plan of [GARDEN_INTRO, STERN_REPLAY]) assertCameraClear(plan, gardenSceneGround, 30, scale, GARDEN_POSE);
});

test('Father climbs the wall and picks the leaves, Dame Gothel steps out and folds her arms, and he bows', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('garden'), { playCue: cue => cues.push(cue) });
  assert.equal(at('garden'), 0);
  const father = scene.scene.getObjectByName('Father');
  const gothel = scene.scene.getObjectByName('Dame Gothel');
  const bundle = scene.scene.getObjectByName('Bundle of rapunzel leaves');
  assert.ok(scene.scene.getObjectByName('Thatched cottage') && scene.scene.getObjectByName('Witch’s stone house'));
  assert.equal(gothel.visible, false, 'the witch waits out of sight behind the hedge');
  assert.equal(bundle.visible, false);
  const clock = { t: 0 };
  runTo(scene, clock, (GARDEN_STEPS.climb[0] + GARDEN_STEPS.climb[1]) / 2);
  assert.ok(father.position.y > .9, 'Father is up on the wall');
  assert.ok(cues.includes(SOUNDS.longing) && cues.includes(SOUNDS.climb));
  runTo(scene, clock, GARDEN_STEPS.pick[1]);
  assert.ok(Math.abs(father.position.y) < 1e-6);
  assert.ok(father.position.z < -2, 'he is inside the garden');
  assert.ok(bundle.visible, 'he holds the leaves');
  runTo(scene, clock, GARDEN_STEPS.stern[0] + .5);
  assert.ok(gothel.visible);
  const spot = GARDEN_LAYOUT.gothel.path.at(-1);
  assert.ok(Math.hypot(gothel.position.x - spot[0], gothel.position.z - spot[2]) < .3, 'she stands before him');
  assert.ok(cues.includes(SOUNDS.caught));
  run(scene, GARDEN_STEPS.settle + 3);
  assert.ok(cues.includes(SOUNDS.sorry));
  const target = scene.tapTargets.find(entry => entry.id === 'gothel');
  assert.ok(target.cinematic(), 'her story tap has a close-up');
  target.onTap();
  assert.equal(target.cinematic(), null, 'every other tap is a plain reaction');
  scene.reset();
  assert.equal(gothel.visible, false);
  assert.ok(Math.abs(father.position.y) < 1e-6);
  loader.unload();
});
