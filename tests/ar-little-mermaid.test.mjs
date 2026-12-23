import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/little-mermaid/index.js';
import { createLittleMermaidAR, AR_FISH, AR_FLOAT_GAP, AR_MERMAID_HEIGHT } from '../stories/little-mermaid/ar-adapter.js';
import { disposeObjectTree } from '../core/scene-loader.js';

const place = content => { // as the AR placement does
  content.object.position.set(1, 2, -3);
  content.object.rotation.y = .8;
  content.object.updateWorldMatrix(true, true);
  return content;
};
const mermaid = object => object.getObjectByName('Little Mermaid');
const fishOf = object => AR_FISH.map((_, i) => object.getObjectByName(`AR fish ${i + 1}`));

test('only the last scene of The Little Mermaid (The Complete Story) opts in to AR, with its own wording', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.scenes.at(-1).id, 'full-story');
  assert.equal(story.scenes.length, 11);
  assert.equal(story.arModels['full-story'], createLittleMermaidAR);
  assert.match(story.arText.character, /Little Mermaid/);
});

test('the AR Little Mermaid is one meter tall and always floats above the surface', () => {
  const content = createLittleMermaidAR({ THREE }), { object } = content;
  object.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(mermaid(object), true);
  assert.ok(Math.abs(bounds.max.y - bounds.min.y - AR_MERMAID_HEIGHT) < .001);
  assert.ok(Math.abs(bounds.min.y - AR_FLOAT_GAP) < .001);
  assert.equal(object.getObjectByName('little-mermaid hit area'), undefined);
  for (let i = 0; i < 300; i++) {
    content.update(.1);
    if (i % 3) continue;
    object.updateMatrixWorld(true);
    assert.ok(bounds.setFromObject(mermaid(object), true).min.y > .05, `floating at ${i / 10} s`);
  }
  disposeObjectTree(object);
});

test('AR fish circle right beside her, facing forward, and never swim through her', () => {
  const content = place(createLittleMermaidAR({ THREE })), { object } = content;
  const fish = fishOf(object), turned = fish.map(() => 0), last = fish.map(f => Math.atan2(f.position.x, f.position.z));
  const v = new THREE.Vector3(), center = new THREE.Vector3(), ahead = new THREE.Vector3();
  let closest = Infinity, widest = 0;
  for (let i = 0; i < 400; i++) {
    const before = fish.map(f => f.position.clone());
    content.update(.05);
    object.updateMatrixWorld(true);
    fish.forEach((f, n) => {
      const a = Math.atan2(f.position.x, f.position.z), step = Math.atan2(Math.sin(a - last[n]), Math.cos(a - last[n]));
      turned[n] += step; last[n] = a;
      ahead.set(Math.sin(f.rotation.y), 0, Math.cos(f.rotation.y));
      assert.ok(v.copy(f.position).sub(before[n]).setY(0).dot(ahead) > 0, 'swims forward');
      widest = Math.max(widest, f.getWorldPosition(center).setY(0).distanceTo(v.set(1, 0, -3)));
    });
    if (i % 2) continue;
    const centers = fish.map(f => f.getWorldPosition(new THREE.Vector3()));
    mermaid(object).traverseVisible(node => {
      if (!node.isMesh) return;
      const points = node.geometry.attributes.position;
      for (let k = 0; k < points.count; k += Math.max(1, points.count >> 6)) {
        v.fromBufferAttribute(points, k).applyMatrix4(node.matrixWorld);
        for (const c of centers) closest = Math.min(closest, c.distanceTo(v));
      }
    });
  }
  assert.ok(turned.every(angle => Math.abs(angle) > Math.PI * 2), 'every fish goes all the way round');
  assert.ok(closest > .04, `clear of her (${closest.toFixed(3)} m)`);
  assert.ok(widest < .65, `close to her (${widest.toFixed(2)} m)`);
  disposeObjectTree(object);
});

test('AR bubbles rise close round her from the start, also when placed away from the origin', () => {
  const content = place(createLittleMermaidAR({ THREE })), { object } = content;
  const mesh = object.getObjectByName('Bubbles'), matrix = new THREE.Matrix4(), v = new THREE.Vector3();
  for (let i = 0; i < 200; i++) { // includes her own bubbles when she spins and cheers
    let visible = 0;
    object.updateMatrixWorld(true);
    for (let n = 0; n < mesh.count; n++) {
      mesh.getMatrixAt(n, matrix);
      if (!matrix.elements[0]) continue;
      visible++;
      v.setFromMatrixPosition(matrix).applyMatrix4(mesh.matrixWorld);
      assert.ok(Math.hypot(v.x - 1, v.z + 3) < .65 && v.y > 2 && v.y < 3.6, `near her: ${v.toArray()}`);
    }
    assert.ok(visible >= 12, `${visible} bubbles`);
    content.update(.1);
  }
  disposeObjectTree(object);
});

test('she acts by herself without leaving her place, within a phone budget', () => {
  const content = place(createLittleMermaidAR({ THREE })), { object } = content;
  const at = object.position.clone(), hero = mermaid(object);
  let spun = 0, meshes = 0;
  for (let i = 0; i < 400; i++) { content.update(.05); spun = Math.max(spun, hero.rotation.y); }
  assert.ok(spun > 5, 'automatic spin');
  assert.deepEqual(object.position.toArray(), at.toArray());
  assert.equal(content.onTap, undefined);
  object.traverseVisible(node => { if (node.isMesh) meshes++; });
  assert.ok(meshes <= 130, `${meshes} meshes`);
  disposeObjectTree(object);
});
