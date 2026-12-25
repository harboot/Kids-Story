import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/newton/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { MUSIC } from '../stories/newton/music.js';
import { BABY_INTRO, BABY_POSE, BABY_STEPS as S, MUG_CINEMATIC, MUG_STORY, babyGround } from '../stories/newton/tiny-baby-scene.js';
import { WINDMILL_INTRO, WINDMILL_LAYOUT as W, WINDMILL_POSE, WINDMILL_STEPS as WS, WIND_CINEMATIC, WIND_STORY, windmillGround } from '../stories/newton/windmill-scene.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkMergeSafety, checkScaleAndTempo } from './helpers/story-checks.mjs';

// "Isaac Newton and the Falling Apple" (stories/newton/SCENES.md). The baby is smaller than
// the grown-ups, so no main character is named for the size check.
checkScaleAndTempo(story, { retap: true, main: { windmill: 'isaac' }, scenery: /^(window|hearth|mug|candle|spinner|windmill|chimney|sundial|weathercock|bench)$/ });
checkMergeSafety(story);
test('every scene has its own music for several instruments, with changing sections', () => checkBandMusic(story, MUSIC, { beatsPerBar: 4 }));
for (const scale of [1, PORTRAIT_SCALE]) test(`tiny-baby: the cameras clear the walls and furniture (scale ${scale})`, () => {
  for (const plan of [BABY_INTRO, MUG_CINEMATIC]) assertCameraClear(plan, babyGround, 14, scale, BABY_POSE);
});

test('a true life, in its own category', () => assert.equal(storyMetadata.newton.category, 'people'));

test('tiny-baby: the mug is carried in, set down, and shows how small he is; then taps take turns', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 0), find = name => scene.scene.getObjectByName(name);
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const isaac = scene.tapTargets.find(entry => entry.id === 'isaac'), dream = find('Dream mug'), carried = find('Carried mug'), mug = find('Quart mug');
  for (let play = 0; play < 2; play++) {
    let t = 0; const to = time => { run(time - t); t = time; };
    to(6); assert.ok(carried.visible && !mug.visible && !dream.visible);
    to(S.place + .2); assert.ok(!carried.visible && mug.visible);
    to(11); assert.ok(dream.visible && dream.scale.x > .9);
    to(S.settle + .5); assert.ok(!dream.visible && mug.visible);
    scene.reset();
  }
  run(S.settle + .5);
  assert.equal(isaac.cinematic(), MUG_CINEMATIC);
  isaac.onTap({}); run(2); assert.ok(dream.visible);
  run(MUG_STORY.end); assert.ok(!dream.visible);
  assert.equal(isaac.cinematic(), null, 'the next tap only makes him giggle');
  isaac.onTap({}); run(1); assert.ok(!dream.visible);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`windmill: the cameras clear the windmill, the wheel and the roof (scale ${scale})`, () => {
  for (const plan of [WINDMILL_INTRO, WIND_CINEMATIC]) assertCameraClear(plan, windmillGround, 14, scale, WINDMILL_POSE);
});

test('windmill: the wind drops, Miller runs and the sails turn again; the next tap tells it once more', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 1), find = name => scene.scene.getObjectByName(name);
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const miller = find('Miller'), sails = find('Model sails'), wheel = find('Treadwheel');
  const turns = (node, seconds) => { const before = node.rotation.z; run(seconds); return Math.abs(node.rotation.z - before); };
  for (let play = 0; play < 2; play++) {
    let t = 0; const to = time => { run(time - t); t = time; };
    to(2); assert.ok(Math.hypot(miller.position.x - W.waiting[0], miller.position.z - W.waiting[1]) < .05, 'Miller waits');
    to(WS.still + 1.4); assert.ok(turns(sails, .5) < .05, 'the sails stop'); t += .5;
    to(WS.run[0] + .9); assert.ok(Math.hypot(miller.position.x - W.wheel[0], miller.position.z - W.wheel[1]) < .1, 'Miller is in the wheel');
    assert.ok(turns(sails, 1) > 1.5 && turns(wheel, 1) > 1, 'the mouse turns the sails'); t += 2;
    to(WS.settle + 1); assert.ok(miller.position.y > .1 && turns(sails, 1) > .5, 'a breeze again');
    scene.reset();
  }
  run(WS.settle + 1);
  const isaac = scene.tapTargets.find(entry => entry.id === 'isaac');
  assert.equal(isaac.cinematic(), WIND_CINEMATIC);
  isaac.onTap({}); run(1.5); assert.ok(turns(sails, .4) < .2, 'the wind stops again');
  run(2); assert.ok(turns(sails, .5) > .6);
  run(WIND_STORY.end); assert.equal(isaac.cinematic(), null);
  loader.unload();
});
