import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/little-mermaid/index.js';
import { captionSchedule, cutShade, shotPose } from '../core/story-watch.js';
import { seaFloorHeight } from '../stories/little-mermaid/sea-floor.js';
import { UNDER_THE_SEA_POSE, UNDER_THE_SEA_WATCH } from '../stories/little-mermaid/under-the-sea-scene.js';
import { BIRTHDAY_POSE, BIRTHDAY_WATCH } from '../stories/little-mermaid/birthday-scene.js';
import { buildScene, checkCameraClearance } from './helpers/story-checks.mjs';

// Watch mode (core/story-watch.js): the camera of the long plans and the timelines.
checkCameraClearance('little-mermaid watch', [
  { name: 'under the sea', plan: UNDER_THE_SEA_WATCH, pose: UNDER_THE_SEA_POSE, ground: seaFloorHeight, reach: 21 },
  { name: 'birthday', plan: BIRTHDAY_WATCH, pose: BIRTHDAY_POSE, ground: () => .25 },
]);

test('little-mermaid watch: three scenes play through, twice the same way', () => {
  const factories = story.load().sceneFactories;
  for (const id of story.watchScenes) {
    const index = factories.findIndex(entry => entry.id === id);
    const { loader, scene } = buildScene(factories, index);
    const hero = scene.scene.getObjectByName('Little Mermaid');
    const length = scene.watch.duration ?? scene.watch.plan.duration;
    for (let round = 0; round < 2; round++) {
      scene.reset();
      scene.watch.start();
      const last = hero.position.clone();
      let travelled = 0;
      for (let frame = 0; frame < length * 60; frame++) {
        scene.watch.update(1 / 60);
        scene.update(1 / 60);
        if (frame > 60 * 11) travelled += hero.position.distanceTo(last);
        last.copy(hero.position);
      }
      assert.ok(travelled > .5, `${id}: she keeps acting after the start`);
    }
    loader.unload();
  }
});

test('little-mermaid watch: the film of scene 2 is calm, clear of the floor and cuts in the dark', () => {
  const factories = story.load().sceneFactories;
  const { loader, scene } = buildScene(factories, factories.findIndex(entry => entry.id === 'treasures'));
  const { shots, duration } = scene.watch;
  const spoon = scene.scene.getObjectByName('Silver spoon'), home = spoon.position.clone();
  const hero = scene.scene.getObjectByName('Little Mermaid');
  scene.reset();
  scene.watch.start();
  let lifted = 0, last = null;
  const at = hero.position.clone();
  for (let frame = 1; frame < duration * 60; frame++) {
    const time = frame / 60;
    scene.watch.update(1 / 60);
    scene.update(1 / 60);
    lifted = Math.max(lifted, spoon.position.y - home.y);
    const cut = cutShade(shots, time) > 0;
    if (!cut && frame > 1) assert.ok(hero.position.distanceTo(at) < .08, `she never jumps (${time.toFixed(2)} s)`);
    at.copy(hero.position);
    for (const scale of [1, 1.45]) {
      const [x, y, z] = shotPose(shots, time, duration, scale).position;
      assert.ok(y > seaFloorHeight(x, z) + 1.2, `the camera is above the floor at ${time.toFixed(2)} s`);
    }
    const eye = shotPose(shots, time, duration).position;
    if (!cut && last) assert.ok(Math.hypot(...eye.map((n, i) => n - last[i])) < .03, `the camera barely moves (${time.toFixed(2)} s)`);
    last = cut ? null : eye;
  }
  assert.ok(lifted > .8, 'she lifts the spoon');
  scene.reset();
  assert.ok(spoon.position.distanceTo(home) < 1e-9, 'the spoon is back');
  for (const { at: cutAt } of shots.slice(1)) assert.equal(cutShade(shots, cutAt), 1);
  loader.unload();
});

test('watch captions: whole sentences in order, a question inside a quote stays in its line', () => {
  for (const words of [story, story.translations.id]) for (const id of story.watchScenes) {
    const text = words === story ? story.scenes.find(scene => scene.id === id).text : words.scenes[id].text;
    const schedule = captionSchedule(text, 26);
    assert.equal(schedule.map(entry => entry.text).join(' '), text);
    assert.equal(schedule[0].at, 0);
    assert.ok(schedule.every((entry, i) => !i || entry.at - schedule[i - 1].at > 2), `${id}: each line can be read`);
  }
  assert.equal(captionSchedule("'Who made these?' she wondered. Then she left.", 10).length, 2);
});
