import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/malin-kundang/index.js';
import { AR_MALIN_HEIGHT, AR_ROCKS, createStoneMalinAR } from '../stories/malin-kundang/ar-adapter.js';
import { mergeParts } from '../core/merge-parts.js';

test('only the closing page of Malin Kundang offers AR', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.load().sceneFactories.at(-1).id, 'full-story');
  assert.equal(story.arText.character, 'Malin Kundang');
});

test('Malin kneels in gray stone on the real surface with rocks round him, and nothing moves', () => {
  const content = createStoneMalinAR({ THREE }), { object } = content;
  object.updateMatrixWorld(true);
  const statue = object.getObjectByName('AR stone Malin'), box = new THREE.Box3().setFromObject(statue, true);
  assert.ok(Math.abs(box.min.y) < 1e-3 && Math.abs(box.max.y - AR_MALIN_HEIGHT) < 1e-3, `${box.min.y} to ${box.max.y} m`);
  assert.ok(object.getObjectByName('leftKnee').rotation.x > 1.2, 'he kneels');
  const slab = new THREE.Box3().setFromObject(object.getObjectByName('AR kneeling slab'), true);
  for (const side of ['left', 'right']) {
    const knee = new THREE.Box3().setFromObject(object.getObjectByName(`${side}Knee`), true);
    assert.ok(knee.min.y < slab.max.y && slab.min.y >= 0, 'his knees rest on the slab, not in the air');
  }
  let meshes = 0;
  object.traverse(node => {
    if (!node.isMesh) return;
    meshes++;
    assert.notEqual(node.material.visible, false, 'no story tap targets');
    if (node.material.isMeshLambertMaterial || node.material.isMeshStandardMaterial) assert.ok(node.material.color.getHSL({}).s < .08, `${node.name} is gray`);
  });
  assert.ok(meshes < 120, `${meshes} meshes`);
  const pose = () => { const list = []; object.updateMatrixWorld(true); object.traverse(node => list.push(...node.matrixWorld.elements)); return list; };
  const before = pose();
  for (let i = 0; i < 100; i++) content.update(.1);
  assert.deepEqual(pose(), before);
});

test('every rock stands on the surface, clear of Malin and of the other rocks', () => {
  mergeParts.enabled = false;
  try {
    const { object } = createStoneMalinAR({ THREE });
    object.updateMatrixWorld(true);
    const points = node => {
      const list = [];
      node.traverse(part => {
        if (!part.isMesh) return;
        const at = part.geometry.attributes.position;
        for (let i = 0; i < at.count; i++) list.push(new THREE.Vector3().fromBufferAttribute(at, i).applyMatrix4(part.matrixWorld));
      });
      return list;
    };
    const malin = points(object.getObjectByName('AR stone Malin'));
    const rocks = object.getObjectByName('AR shore rocks').children.map(rock => ({ rock, all: points(rock) }));
    assert.equal(rocks.length, AR_ROCKS.length);
    const clear = (a, b) => Math.min(...a.map(p => Math.min(...b.map(q => Math.hypot(p.x - q.x, p.z - q.z)))));
    rocks.forEach(({ all }, i) => {
      assert.ok(Math.abs(Math.min(...all.map(p => p.y))) < 1e-6, `rock ${i} stands on the surface`);
      const gap = clear(all, malin);
      assert.ok(gap > .02 && gap < .5, `rock ${i} is ${gap.toFixed(2)} m from Malin`);
      for (const other of rocks.slice(i + 1)) assert.ok(clear(all, other.all) > .01, `rock ${i} is clear of the next ones`);
    });
  } finally { mergeParts.enabled = true; }
});
