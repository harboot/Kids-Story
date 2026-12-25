import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/columbus/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { MUSIC } from '../stories/columbus/music.js';
import { HARBOUR_INTRO, HARBOUR_POSE, HARBOUR_STEPS as S, TRICKS, TRICK_CINEMATICS, harbourGround } from '../stories/columbus/harbour-scene.js';
import { HARBOUR_PLACES } from '../stories/columbus/harbour-friends.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkMergeSafety, checkScaleAndTempo } from './helpers/story-checks.mjs';

// "Christopher Columbus: Across the Ocean" (stories/columbus/SCENES.md).
checkScaleAndTempo(story, { retap: true, main: 'christopher', scenery: /^(susanna|domenico|loom|wool|cat|gull|donkey|barrels|stall|ship|rowboat|lighthouse|sun)$/ });
checkMergeSafety(story);
test('every scene has its own music for several instruments, with changing sections', () => checkBandMusic(story, MUSIC, { beatsPerBar: 4 }));
for (const scale of [1, PORTRAIT_SCALE]) test(`harbour: the cameras clear the houses, the ship and everybody else (scale ${scale})`, () => {
  for (const plan of [HARBOUR_INTRO, ...Object.values(TRICK_CINEMATICS)]) assertCameraClear(plan, harbourGround, 30, scale, HARBOUR_POSE);
});

function open() {
  const { loader, scene } = buildScene(story.load().sceneFactories, 0), find = name => scene.scene.getObjectByName(name);
  return { loader, scene, find, target: id => scene.tapTargets.find(entry => entry.id === id), run(seconds) { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); } };
}

test('harbour: a story about a great person; the ship sails in and Christopher runs to see it; twice', () => {
  assert.equal(storyMetadata.columbus.category, 'people');
  const b = open(), boy = b.find('Christopher'), ship = b.find('Sailing ship');
  for (let play = 0; play < 2; play++) {
    b.run(.1); assert.ok(ship.position.x < -14 && boy.position.x < -6, 'the ship is far off and he is at home');
    b.run(S.settle + .2);
    assert.ok(Math.abs(ship.position.x - HARBOUR_PLACES.ship[0]) < .01 && Math.hypot(boy.position.x, boy.position.z) < .02);
    b.scene.reset();
  }
  b.loader.unload();
});

test('harbour: the toy boat, the gulls and the call to the ship take turns, and all are put away', () => {
  const b = open(), hero = b.target('christopher'), shown = { boat: 'Toy boat', gulls: 'Hungry gull 1' };
  assert.equal(hero.cinematic(), null, 'not during the opening');
  b.run(S.settle + 1);
  for (const name of [...TRICKS.order, TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), TRICK_CINEMATICS[name]); hero.onTap({}); b.run(3.5);
    for (const [other, thing] of Object.entries(shown)) assert.equal(b.find(thing).visible, other === name, `${name}: ${thing}`);
    assert.equal(hero.cinematic(), null, 'a tap meanwhile does not start the next one');
    b.run(TRICKS[name].end - 3.5 + .1); for (const thing of Object.values(shown)) assert.ok(!b.find(thing).visible, `${name}: ${thing} is put away`);
    b.run(1);
  }
  b.loader.unload();
});
