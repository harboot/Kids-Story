import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/good-habits/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { ROOM } from '../stories/good-habits/bedroom.js';
import { MUSIC } from '../stories/good-habits/music.js';
import { MORNING_INTRO, MORNING_LAYOUT as ML, MORNING_POSE, MORNING_STEPS as S, TRICKS, TRICK_CINEMATICS, morningGround } from '../stories/good-habits/morning-scene.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkColorMerge, checkMergeSafety, checkScaleAndTempo } from './helpers/story-checks.mjs';

// "Kirana and Momo: One Good Day" (stories/good-habits/SCENES.md).
checkScaleAndTempo(story, { retap: true, main: 'momo', scenery: /^(sun|rooster|bed|clock|fish|cat|elephant|slippers|plant|horse|xylophone|books|cranes)$/ });
checkMergeSafety(story);
for (const { id } of story.scenes) checkColorMerge(story, id);
test('every scene has its own music for several instruments, with changing sections', () => checkBandMusic(story, MUSIC, { beatsPerBar: 4 }));

function open(index = 0) {
  const { loader, scene } = buildScene(story.load().sceneFactories, index), find = name => scene.scene.getObjectByName(name);
  return { loader, scene, find, target: id => scene.tapTargets.find(entry => entry.id === id), run(seconds) { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); } };
}

for (const scale of [1, PORTRAIT_SCALE]) test(`good-morning: the cameras stay inside the room (scale ${scale})`, () => {
  for (const plan of [MORNING_INTRO, ...Object.values(TRICK_CINEMATICS)]) assertCameraClear(plan, morningGround, ROOM.front + 5, scale, MORNING_POSE);
});

test('good-morning: no part is invisible because it has no scale', () => {
  const b = open(); b.scene.scene.updateMatrixWorld(true);
  b.scene.scene.traverse(node => { if (node.isMesh) assert.ok(node.matrixWorld.elements.every(Number.isFinite), `${node.parent?.name} › ${node.name}`); });
  b.loader.unload();
});

test('good-morning: Momo tumbles out rolled up, the blanket is folded, his first flower opens; twice', () => {
  assert.equal(storyMetadata['good-habits'].category, 'learning');
  const b = open(), momo = b.find('Momo'), kirana = b.find('Kirana'), roll = b.find('Momo blanket'), quilt = b.find('Quilt'), flower = b.find('Momo flower 1');
  for (let play = 0; play < 2; play++) {
    b.run(2.6); assert.ok(!momo.visible && b.find('Blanket lump').visible && quilt.visible, 'under the blanket');
    b.run(2.6); assert.ok(momo.visible && roll.visible && !quilt.visible && !b.find('Blanket lump').visible, 'rolled up');
    b.run(3.2); assert.ok(!roll.visible && quilt.visible && !flower.visible && Math.abs(b.find('Quilt right fold').rotation.z) < .01, 'free, and the blanket lies flat');
    b.run(S.folds[1] - 8.4 + .1); for (const name of ['left', 'middle', 'right']) assert.ok(Math.abs(Math.abs(b.find(`Quilt ${name} fold`).rotation.z) - Math.PI) < .01, `${name} is folded`);
    b.run(S.settle - S.folds[1] + .1); assert.ok(flower.visible && !b.find('Momo flower 2').visible);
    assert.ok(Math.hypot(momo.position.x, momo.position.z) < .02 && Math.hypot(kirana.position.x - ML.kirana.x, kirana.position.z - ML.kirana.z) < .02);
    b.scene.reset();
  }
  b.loader.unload();
});

test('good-morning: nobody leaps or walks through another in the opening', () => {
  const b = open(), momo = b.find('Momo'), kirana = b.find('Kirana'); let last = null, before = null;
  for (let i = 0; i < 60 * (S.settle + 1); i++) {
    b.scene.update(1 / 60);
    if (last && momo.visible) assert.ok(momo.position.distanceTo(last) < .32, `Momo at ${(i / 60).toFixed(2)}`);
    if (before) assert.ok(kirana.position.distanceTo(before) < .12, `Kirana at ${(i / 60).toFixed(2)}`);
    if (momo.visible) assert.ok(Math.hypot(momo.position.x - kirana.position.x, momo.position.z - kirana.position.z) > 1.3, `apart at ${(i / 60).toFixed(2)}`);
    last = momo.visible ? momo.position.clone() : null; before = kirana.position.clone();
  }
  b.loader.unload();
});

test('good-morning: the roll, the jumping pillow and the stretch take turns, and all is tidy again', () => {
  const b = open(), hero = b.target('momo'), momo = b.find('Momo'), body = b.find('Momo body'), quilt = b.find('Quilt'), home = [];
  assert.equal(hero.cinematic(), null, 'not during the opening');
  b.run(S.settle + 1); home.push(quilt.position.clone());
  for (const name of [...TRICKS.order, TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), TRICK_CINEMATICS[name]); hero.onTap({});
    let rolled = false, high = 0, tall = 0; for (let i = 0; i < TRICKS[name].end * 10 - 5; i++) { b.run(.1); rolled ||= b.find('Momo blanket').visible; high = Math.max(high, momo.position.y); tall = Math.max(tall, body.scale.y); if (i === 40) assert.equal(hero.cinematic(), null); }
    assert.equal(rolled, name === 'roll'); assert.equal(high > 1.4, name === 'pillow'); assert.equal(tall > 1.5, name === 'stretch');
    b.run(1.2); assert.ok(momo.position.length() < .01 && quilt.visible && quilt.position.distanceTo(home[0]) < .01 && b.find('Pillow').visible && !b.find('Big pillow').visible && b.find('Momo flower 1').visible);
  }
  b.loader.unload();
});
