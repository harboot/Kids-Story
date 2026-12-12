import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/three-little-pigs/index.js';

// Scene 5 (user): only Wolfie's huff blows the straw house down; a tap on the standing
// house only makes it wobble; Pip is hidden inside until it falls, then seen panicking
// in the heap; a tap on the heap rebuilds the house and Pip is hidden again.
test('huff: only Wolfie blows the house down, and Pip shows only in the fallen heap', () => {
  const factories = story.load().sceneFactories;
  const index = factories.findIndex(entry => entry.id === 'huff');
  const loader = createSceneLoader(THREE, { services: { audio: { playCue() { return true; } } } });
  const scene = loader.load(factories[index], index);
  const target = id => scene.tapTargets.find(t => t.id === id);
  const run = seconds => { for (let t = 0; t < seconds; t += 1 / 60) scene.update(1 / 60); };
  const house = target('straw-house'), pip = target('pip'), heap = () => house.object.getObjectByName('Straw heap');
  assert.equal(pip.object.visible, false, 'Pip is hidden inside the standing house');
  house.onTap();
  run(3);
  assert.equal(heap().visible, false, 'a tap only wobbles the standing house');
  assert.equal(pip.object.visible, false);
  target('wolfie').onTap(); // first variation: huff and puff
  run(5);
  assert.equal(heap().visible, true, "Wolfie's huff blows the house down");
  assert.equal(pip.object.visible, true, 'Pip is seen in the heap');
  house.onTap();
  run(4);
  assert.equal(heap().visible, false, 'a tap on the heap rebuilds the house');
  assert.equal(pip.object.visible, false, 'Pip is hidden inside again');
  loader.unload();
});
