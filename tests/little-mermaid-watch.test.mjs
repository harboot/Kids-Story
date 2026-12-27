import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/little-mermaid/index.js';
import { captionSchedule } from '../core/story-watch.js';
import { seaFloorHeight } from '../stories/little-mermaid/sea-floor.js';
import { UNDER_THE_SEA_POSE, UNDER_THE_SEA_WATCH } from '../stories/little-mermaid/under-the-sea-scene.js';
import { TREASURE_POSE, TREASURE_WATCH } from '../stories/little-mermaid/treasure-scene.js';
import { BIRTHDAY_POSE, BIRTHDAY_WATCH } from '../stories/little-mermaid/birthday-scene.js';
import { buildScene, checkCameraClearance } from './helpers/story-checks.mjs';

// Watch mode (core/story-watch.js): the camera of the long plans and the timelines.
checkCameraClearance('little-mermaid watch', [
  { name: 'under the sea', plan: UNDER_THE_SEA_WATCH, pose: UNDER_THE_SEA_POSE, ground: seaFloorHeight, reach: 21 },
  { name: 'treasures', plan: TREASURE_WATCH, pose: TREASURE_POSE, ground: seaFloorHeight, reach: 21 },
  { name: 'birthday', plan: BIRTHDAY_WATCH, pose: BIRTHDAY_POSE, ground: () => .25 },
]);

test('little-mermaid watch: three scenes, about 60 to 90 seconds, each plays through', () => {
  const factories = story.load().sceneFactories;
  let total = 0;
  for (const id of story.watchScenes) {
    const index = factories.findIndex(entry => entry.id === id);
    const { loader, scene } = buildScene(factories, index);
    const hero = scene.scene.getObjectByName('Little Mermaid');
    total += scene.watch.plan.duration;
    for (let round = 0; round < 2; round++) { // a second watch plays the same way
      scene.reset();
      scene.watch.start();
      const last = hero.position.clone();
      let travelled = 0;
      for (let frame = 0; frame < scene.watch.plan.duration * 60; frame++) {
        scene.watch.update(1 / 60);
        scene.update(1 / 60);
        if (frame > 60 * 11) travelled += hero.position.distanceTo(last);
        last.copy(hero.position);
      }
      assert.ok(travelled > .5, `${id}: she keeps acting after the opening`);
    }
    loader.unload();
  }
  assert.ok(total >= 60 && total <= 90, `${total} seconds`);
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
