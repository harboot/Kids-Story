import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/prambanan/index.js';
import { AR_STATUE_HEIGHT, AR_TEMPLE_HEIGHT, createPrambananAR } from '../stories/prambanan/ar-adapter.js';

test('only the closing page of Prambanan offers AR', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.load().sceneFactories.at(-1).id, 'full-story');
  assert.equal(story.arText.character, 'Prambanan');
});

test('the temple and the statue stand on the real surface, side by side, and nothing moves', () => {
  const content = createPrambananAR({ THREE }), { object } = content;
  object.updateMatrixWorld(true);
  const box = name => new THREE.Box3().setFromObject(object.getObjectByName(name), true);
  const temple = box('AR main temple'), statue = box('AR statue of Rara');
  for (const [model, height] of [[temple, AR_TEMPLE_HEIGHT], [statue, AR_STATUE_HEIGHT]]) {
    assert.ok(Math.abs(model.min.y) < 1e-3 && Math.abs(model.max.y - height) < 1e-3, `${model.min.y} to ${model.max.y} m`);
  }
  assert.ok(!temple.intersectsBox(statue), 'the statue is clear of the temple');
  assert.ok(statue.min.x - temple.max.x < .15, 'and close beside it');
  let meshes = 0;
  object.traverse(node => {
    if (!node.isMesh) return;
    meshes++;
    assert.notEqual(node.material.visible, false, 'no story tap targets');
  });
  assert.ok(meshes < 200, `${meshes} meshes`);
  const pose = () => { const list = []; object.updateMatrixWorld(true); object.traverse(node => list.push(...node.matrixWorld.elements)); return list; };
  const before = pose();
  for (let i = 0; i < 100; i++) content.update(.1);
  assert.deepEqual(pose(), before);
});
