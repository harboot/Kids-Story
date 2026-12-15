import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/prambanan/index.js';
import { SOUNDS } from '../stories/prambanan/audio.js';
import { MIDNIGHT_INTRO, MIDNIGHT_POSE, midnightGround } from '../stories/prambanan/midnight-scene.js';
import { CONDITION_INTRO, CONDITION_POSE, conditionGround } from '../stories/prambanan/condition-scene.js';
import { assertCameraClear, buildScene, checkMergeSafety, checkScaleAndTempo, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

for (const scale of [1, PORTRAIT_SCALE]) test(`Prambanan cameras clear the courtyard at scale ${scale}`, () => {
  assertCameraClear(CONDITION_INTRO, conditionGround, 36, scale, CONDITION_POSE);
});

checkScaleAndTempo(story, { scenery: /^(palace-gong|bamboo-music|rice-mouse|proud-rooster|stone-pile)$/ });
checkMergeSafety(story);

test('Bandung approaches Rara, the scene reaches dusk, and the gong and cinematic can replay', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, 0, { playCue: cue => cues.push(cue) });
  const bandung = scene.scene.getObjectByName('Bandung Bondowoso');
  const gong = scene.scene.getObjectByName('Hanging bronze gong');
  assert.equal(scene.scene.getObjectByName('Prambanan-inspired temple'), undefined);
  assert.equal(scene.scene.getObjectsByProperty('name', 'Wooden village house').length, 15);
  assert.ok(scene.scene.getObjectByName('Forest around the village'));
  assert.ok(scene.scene.getObjectByName('Village shrubs and wildflowers'));
  for (const id of ['weaver', 'farmer', 'seller', 'porter']) {
    assert.ok(scene.tapTargets.some(target => target.id === id));
  }
  const sky = scene.scene.background.getHex();
  const start = bandung.position.clone();
  const advance = frames => { for (let frame = 0; frame < frames; frame++) scene.update(1 / 60); };
  advance(840);
  assert.ok(bandung.position.distanceTo(start) > 4);
  assert.notEqual(scene.scene.background.getHex(), sky);
  assert.ok(cues.includes(SOUNDS.condition));
  scene.tapTargets.find(target => target.id === 'palace-gong').onTap();
  advance(20);
  assert.ok(Math.abs(gong.rotation.x) > .005);
  scene.reset();
  assert.deepEqual(bandung.position.toArray(), start.toArray());
  assert.equal(scene.scene.background.getHex(), sky);
  assert.equal(gong.rotation.x, 0);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Midnight cameras clear the rising temples at scale ${scale}`, () => {
  assertCameraClear(MIDNIGHT_INTRO, midnightGround, 36, scale, MIDNIGHT_POSE);
});

test('the temples rise and the builder and stack can repeat after the cinematic', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 1);
  const towers = scene.scene.getObjectsByProperty('name', 'Prambanan-inspired temple');
  const reversed = scene.scene.getObjectByName('Oops stone');
  const blocks = scene.scene.getObjectsByProperty('name', 'Stackable block');
  const advance = n => { for (let i=0;i<n;i++) scene.update(1/60); };
  assert.ok(towers.every(tower => !tower.visible));
  advance(840);
  assert.ok(towers.every(tower => tower.visible && tower.scale.y > .68));
  scene.tapTargets.find(target => target.id === 'night-builder').onTap();
  scene.tapTargets.find(target => target.id === 'stone-pile').onTap();
  advance(90);
  assert.ok(reversed.visible && reversed.rotation.x > 1);
  assert.ok(blocks.at(-1).position.y > .85);
  scene.reset();
  assert.ok(towers.every(tower => !tower.visible));
  assert.equal(reversed.visible, false);
  assert.equal(blocks.at(-1).position.y, .145);
  loader.unload();
});
