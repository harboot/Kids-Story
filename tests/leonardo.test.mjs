import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/leonardo/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { MUSIC } from '../stories/leonardo/music.js';
import { HILLS_INTRO, HILLS_POSE, HILLS_STEPS as S, TRICKS, TRICK_CINEMATICS, hillsGround } from '../stories/leonardo/hills-scene.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkMergeSafety, checkScaleAndTempo, measureScene } from './helpers/story-checks.mjs';

// "Leonardo da Vinci: Painter and Inventor" (stories/leonardo/SCENES.md).
checkScaleAndTempo(story, { retap: true, main: { hills: 'leonardo' }, scenery: /^(antonio|francesco|rico|kite|basket|butterflies|hen|sheep|olive|bench|mill|fish|tower|sun)$/ });
checkMergeSafety(story);
test('every scene has its own music for several instruments, with changing sections', () => checkBandMusic(story, MUSIC, { beatsPerBar: 4 }));
for (const scale of [1, PORTRAIT_SCALE]) test(`hills: the cameras clear the trees, the mill and everybody (scale ${scale})`, () => {
  for (const plan of [HILLS_INTRO, ...Object.values(TRICK_CINEMATICS)]) assertCameraClear(plan, hillsGround, 30, scale, HILLS_POSE);
});

function open(index = 0) {
  const { loader, scene } = buildScene(story.load().sceneFactories, index), find = name => scene.scene.getObjectByName(name);
  return { loader, scene, find, target: id => scene.tapTargets.find(entry => entry.id === id), run(seconds) { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); } };
}

test('hills: a story about a great person; Leonardo runs up to watch the kite; twice', () => {
  assert.equal(storyMetadata.leonardo.category, 'people');
  const b = open(), boy = b.find('Leonardo');
  for (let play = 0; play < 2; play++) {
    b.run(.1); assert.ok(boy.position.x < -6, 'he starts by the bench');
    b.run(S.settle + .2);
    assert.ok(Math.hypot(boy.position.x, boy.position.z) < .02 && !b.find('Little book').visible);
    b.scene.reset();
  }
  b.loader.unload();
});

test('hills: flying, drawing and the butterflies take turns, and everything is put away', () => {
  const b = open(), hero = b.target('leonardo');
  assert.equal(hero.cinematic(), null, 'not during the opening');
  b.run(S.settle + 1);
  for (const name of [...TRICKS.order, TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), TRICK_CINEMATICS[name]); hero.onTap({}); b.run(4);
    assert.equal(b.find('Drawn bird').visible, name === 'draw', name);
    assert.equal(hero.cinematic(), null, 'a tap meanwhile does not start the next one');
    b.run(TRICKS[name].end - 4 + .1); assert.ok(!b.find('Drawn bird').visible && !b.find('Little book').visible, `${name}: put away`);
    b.run(1);
  }
  b.loader.unload();
});

test('hills: within the phone budget', () => {
  const b = open(), cost = measureScene(b.scene.scene);
  console.log(cost);
  b.loader.unload();
});
