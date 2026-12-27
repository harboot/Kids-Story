// Checks every Watch mode film (docs/WATCH.md), one test file per story:
// checkFilms(story, { '<scene id>': { ground } }, { hero, characters }).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { captionSchedule, cutShade, shotPose } from '../../core/story-watch.js';
import { buildScene } from './story-checks.mjs';

/**
 * `films` lists the scenes with a film; `ground(x, z)` is what its camera must stay
 * 1.2 above. `hero` is the object name of the main character, `characters` the object
 * names of everyone the films move. `splashes` are script seconds where a sudden stop
 * is right (someone hits the water), as { '<scene id>': { name, at } }.
 */
export function checkFilms(story, films, { hero: heroName, characters, splashes = {} }) {
  const factories = story.load().sceneFactories;
  const build = id => buildScene(factories, factories.findIndex(entry => entry.id === id));

  for (const [id, { ground, hero: own = heroName }] of Object.entries(films)) {
    test(`${id}: no opening cinematic; the film is calm, clear of the ground and plays twice the same`, () => {
      const { loader, scene } = build(id);
      assert.equal(scene.config.intro, undefined);
      const { shots, duration } = scene.watch;
      const hero = scene.scene.getObjectByName(own);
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
          if (!cut) { travelled += step; assert.ok(step < .15, `no jump (${time.toFixed(2)} s: ${step.toFixed(2)})`); }
          at.copy(hero.position);
          for (const scale of [1, 1.45]) {
            const [x, y, z] = shotPose(shots, time, duration, scale).position;
            assert.ok(y > ground(x, z) + 1.2, `the camera is above the ground at ${time.toFixed(2)} s`);
          }
          const eye = shotPose(shots, time, duration).position;
          if (!cut && last) assert.ok(Math.hypot(...eye.map((n, i) => n - last[i])) < .03, `the camera moves slowly (${time.toFixed(2)} s)`);
          last = cut ? null : eye;
        }
        assert.ok(travelled > 2, 'the main character acts');
      }
      scene.reset();
      for (let i = 0; i < 60; i++) scene.update(1 / 60);
      assert.ok(hero.position.distanceTo(still) < .5, 'back where the scene opened');
      for (const { at: cutAt } of shots.slice(1)) assert.equal(cutShade(shots, cutAt), 1);
      loader.unload();
    });

    // A jerk is a sudden change of speed in one frame: a pose or place snapping.
    test(`${id}: the characters move smoothly, with no jerks outside the cuts`, () => {
      const { loader, scene } = build(id);
      scene.watch.start();
      const { shots, duration, tempo } = scene.watch;
      const parts = [];
      for (const name of characters)
        scene.scene.getObjectByName(name)?.traverse(part => { if (part.name === name || /Shoulder|Elbow|Hip|Knee|head|spine|tail/i.test(part.name)) parts.push({ name, part }); });
      const splash = splashes[id];
      const jerks = [];
      for (let frame = 1; frame < duration * 60; frame++) {
        const time = frame / 60;
        scene.watch.update(1 / 60);
        scene.update(1 / 60);
        for (const entry of parts) {
          const at = entry.part.position.clone(), turn = entry.part.quaternion.clone();
          if (entry.at) {
            const speed = [at.distanceTo(entry.at), turn.angleTo(entry.turn)];
            const hit = splash && entry.name === splash.name && Math.abs(time - splash.at / tempo) < .1;
            // The first half second settles in the dark of the first shot; an arm raised
            // briskly in a tap reaction starts at under .12 rad a frame.
            if (entry.speed && time > .5 && !hit && cutShade(shots, time) < .8 && (Math.abs(speed[0] - entry.speed[0]) > .02 || Math.abs(speed[1] - entry.speed[1]) > .12))
              jerks.push(`${entry.name} ${entry.part.name} at ${time.toFixed(2)} s`);
            entry.speed = speed;
          }
          entry.at = at; entry.turn = turn;
        }
      }
      assert.deepEqual(jerks.slice(0, 6), []);
      loader.unload();
    });
  }

  test('captions: whole sentences in order, and a time in the film for each, in every language', () => {
    for (const words of [story, ...Object.values(story.translations ?? {})]) for (const id of Object.keys(films)) {
      const text = words === story ? story.scenes.find(scene => scene.id === id).text : words.scenes[id].text;
      const schedule = captionSchedule(text, 60);
      assert.equal(schedule.map(entry => entry.text).join(' '), text);
      assert.equal(schedule[0].at, 0);
      const { loader, scene } = build(id);
      assert.equal(scene.watch.captionTimes.length, schedule.length, `${id}: a time for each sentence`);
      loader.unload();
    }
  });
}
