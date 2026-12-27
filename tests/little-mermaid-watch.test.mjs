import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/little-mermaid/index.js';
import { captionSchedule, cutShade, shotPose } from '../core/story-watch.js';
import { seaFloorHeight } from '../stories/little-mermaid/sea-floor.js';
import { beachHeight } from '../stories/little-mermaid/beach.js';
import { PALACE_LAYOUT } from '../stories/little-mermaid/palace-scene.js';
import { buildScene } from './helpers/story-checks.mjs';

// Watch mode (core/story-watch.js): the films that replace the opening cinematics.
const factories = story.load().sceneFactories;
const FILMS = ['under-the-sea', 'treasures', 'birthday', 'storm', 'beach', 'palace', 'cave'];
const GROUND = { 'under-the-sea': seaFloorHeight, treasures: seaFloorHeight, birthday: () => .25, storm: () => 0, beach: (x, z) => Math.max(beachHeight(x, z), .3),
  palace: (x, z) => Math.max(beachHeight(x, z, PALACE_LAYOUT.shore, 1), .3), cave: seaFloorHeight };
const build = id => buildScene(factories, factories.findIndex(entry => entry.id === id));

for (const id of FILMS) test(`${id}: no opening cinematic; the film is calm, clear of the ground and plays twice the same`, () => {
  const { loader, scene } = build(id);
  assert.equal(scene.config.intro, undefined);
  const { shots, duration } = scene.watch;
  const hero = scene.scene.getObjectByName('Little Mermaid');
  for (let i = 0; i < 60; i++) scene.update(1 / 60);
  const still = hero.position.clone();
  for (let round = 0; round < 2; round++) {
    scene.reset();
    scene.watch.start();
    scene.update(1 / 60);
    const at = hero.position.clone();
    let last = null, travelled = 0;
    for (let frame = 1; frame < duration * 60; frame++) {
      const time = frame / 60;
      scene.watch.update(1 / 60);
      scene.update(1 / 60);
      const cut = cutShade(shots, time) > 0;
      const step = hero.position.distanceTo(at);
      if (!cut) { travelled += step; assert.ok(step < .15, `she never jumps (${time.toFixed(2)} s: ${step.toFixed(2)})`); }
      at.copy(hero.position);
      for (const scale of [1, 1.45]) {
        const [x, y, z] = shotPose(shots, time, duration, scale).position;
        assert.ok(y > GROUND[id](x, z) + 1.2, `the camera is above the ground at ${time.toFixed(2)} s`);
      }
      const eye = shotPose(shots, time, duration).position;
      if (!cut && last) assert.ok(Math.hypot(...eye.map((n, i) => n - last[i])) < .03, `the camera barely moves (${time.toFixed(2)} s)`);
      last = cut ? null : eye;
    }
    assert.ok(travelled > 2, 'she acts');
  }
  scene.reset();
  for (let i = 0; i < 60; i++) scene.update(1 / 60);
  assert.ok(hero.position.distanceTo(still) < .5, 'back where the scene opened');
  for (const { at: cutAt } of shots.slice(1)) assert.equal(cutShade(shots, cutAt), 1);
  loader.unload();
});

// A jerk is a sudden change of speed in one frame: a pose or place snapping.
for (const id of FILMS) test(`${id}: the characters move smoothly, with no jerks outside the cuts`, () => {
  const { loader, scene } = build(id);
  scene.watch.start();
  const { shots, duration } = scene.watch;
  const parts = [];
  for (const name of ['Little Mermaid', 'Big sister Coral', 'Big sister Pearl', 'Sea witch', 'Prince in the waves', 'Prince on the sand', 'Kind girl'])
    scene.scene.getObjectByName(name)?.traverse(part => { if (part.name === name || /Shoulder|Elbow|head|spine|tail/i.test(part.name)) parts.push({ name, part }); });
  const jerks = [];
  for (let frame = 1; frame < duration * 60; frame++) {
    const time = frame / 60;
    scene.watch.update(1 / 60);
    scene.update(1 / 60);
    for (const entry of parts) {
      const at = entry.part.position.clone(), turn = entry.part.quaternion.clone();
      if (entry.at) {
        const speed = [at.distanceTo(entry.at), turn.angleTo(entry.turn)];
        // The first half second settles in the dark of the first shot.
        const splash = entry.name === 'Prince in the waves' && Math.abs(time - 21 / scene.watch.tempo) < .1; // he hits the water
        // (an arm raised briskly in a tap reaction starts at under .12 rad a frame)
        if (entry.speed && time > .5 && !splash && cutShade(shots, time) < .8 && (Math.abs(speed[0] - entry.speed[0]) > .02 || Math.abs(speed[1] - entry.speed[1]) > .12))
          jerks.push(`${entry.name} ${entry.part.name} at ${time.toFixed(2)} s`);
        entry.speed = speed;
      }
      entry.at = at; entry.turn = turn;
    }
  }
  assert.deepEqual(jerks.slice(0, 6), []);
  loader.unload();
});

test('the film of scene 2 lifts the spoon and puts it back', () => {
  const { loader, scene } = build('treasures');
  const spoon = scene.scene.getObjectByName('Silver spoon'), home = spoon.position.clone();
  scene.reset();
  scene.watch.start();
  let lifted = 0;
  for (let frame = 0; frame < scene.watch.duration * 60; frame++) {
    scene.watch.update(1 / 60);
    scene.update(1 / 60);
    lifted = Math.max(lifted, spoon.position.y - home.y);
  }
  assert.ok(lifted > .8, 'she lifts the spoon');
  scene.reset();
  assert.ok(spoon.position.distanceTo(home) < 1e-9, 'the spoon is back');
  loader.unload();
});

test('watch captions: whole sentences in order, a question inside a quote stays in its line', () => {
  for (const words of [story, story.translations.id]) for (const id of FILMS) {
    const text = words === story ? story.scenes.find(scene => scene.id === id).text : words.scenes[id].text;
    const schedule = captionSchedule(text, 60);
    assert.equal(schedule.map(entry => entry.text).join(' '), text);
    assert.equal(schedule[0].at, 0);
    const { loader, scene } = build(id);
    assert.equal(scene.watch.captionTimes.length, schedule.length, `${id}: a time for each sentence`);
    loader.unload();
  }
  assert.equal(captionSchedule("'Who made these?' she wondered. Then she left.", 10).length, 2);
});
