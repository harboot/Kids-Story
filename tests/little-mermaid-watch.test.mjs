import { DECK, SEA_LEVEL } from '../stories/little-mermaid/party.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/little-mermaid/index.js';
import { captionSchedule } from '../core/story-watch.js';
import { beachHeight } from '../stories/little-mermaid/beach.js';
import { PALACE_LAYOUT } from '../stories/little-mermaid/palace-scene.js';
import { seaFloorHeight } from '../stories/little-mermaid/sea-floor.js';
import { buildScene } from './helpers/story-checks.mjs';
import { checkFilms } from './helpers/watch-checks.mjs';

// Watch mode (core/story-watch.js): the films that replace the opening cinematics.
const factories = story.load().sceneFactories;
const build = id => buildScene(factories, factories.findIndex(entry => entry.id === id));

checkFilms(story, {
  'under-the-sea': { ground: seaFloorHeight },
  treasures: { ground: seaFloorHeight },
  birthday: { ground: () => .25 },
  storm: { ground: () => 0 },
  beach: { ground: (x, z) => Math.max(beachHeight(x, z), .3) },
  palace: { ground: (x, z) => Math.max(beachHeight(x, z, PALACE_LAYOUT.shore, 1), .3) },
  cave: { ground: seaFloorHeight },
  garden: { ground: () => 0, hero: 'Little Mermaid dancing' },
  party: { ground: (x, z) => (Math.abs(x) < 9.5 && Math.abs(z) < 3.3 ? DECK : SEA_LEVEL), hero: 'Little Mermaid at the rail' },
  air: { ground: () => 0, hero: 'Little Mermaid, daughter of the air' },
}, {
  hero: 'Little Mermaid',
  characters: ['Little Mermaid', 'Big sister Coral', 'Big sister Pearl', 'Sea witch', 'Prince in the waves', 'Prince on the sand', 'Kind girl', 'Little Mermaid dancing', 'Prince in the garden', 'Little Mermaid at the rail', 'Girl dancing', 'Prince dancing', 'Little Mermaid, daughter of the air'],
  splashes: { storm: { name: 'Prince in the waves', at: 21 } }, // he hits the water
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

test('a question inside a quote stays in its line', () => {
  assert.equal(captionSchedule("'Who made these?' she wondered. Then she left.", 10).length, 2);
});
