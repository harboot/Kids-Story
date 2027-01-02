import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, existsSync } from 'node:fs';
import * as THREE from '../vendor/three.module.min.js';
import { createSoftShadow } from '../core/ar/ar-shadow.js';
import { disposeObjectTree } from '../core/scene-loader.js';

const stories = new URL('../stories/', import.meta.url);
const ids = readdirSync(stories).filter(id => existsSync(new URL(`${id}/index.js`, stories)));

test('every AR model of every story has a soft shadow flat on the real surface, under it', async () => {
  let models = 0;
  for (const id of ids) {
    const story = (await import(new URL(`${id}/index.js`, stories))).default;
    for (const [scene, create] of Object.entries(story.arModels ?? {})) {
      const content = create({ THREE }), { object } = content, name = `${id}/${scene}`;
      const shadows = [], isShadow = node => /^AR .*shadow$/.test(node.name);
      // Rings on the floor and a sheet that only fills the depth buffer are not the model.
      const isFloor = node => isShadow(node) || node.name === 'AR ripple' || node.material.colorWrite === false;
      object.traverse(node => { if (isShadow(node)) shadows.push(node); });
      assert.ok(shadows.length, `${name}: use createSoftShadow (core/ar/ar-shadow.js)`);
      for (let i = 0; i < 100; i++) {
        content.update(.1);
        if (i % 10) continue;
        object.updateMatrixWorld(true);
        const model = new THREE.Box3(), shade = new THREE.Box3();
        object.traverseVisible(node => { if (node.isMesh && !node.isInstancedMesh && !isFloor(node)) model.expandByObject(node, true); });
        for (const shadow of shadows) {
          const box = new THREE.Box3().setFromObject(shadow, true);
          assert.ok(box.min.y > .001 && box.max.y < .01, `${name}: on the surface`);
          assert.ok(shadow.visible && shadow.material.opacity > .15, `${name}: can be seen`);
          shade.union(box);
        }
        const middle = model.getCenter(new THREE.Vector3()).setY(shade.min.y);
        assert.ok(shade.distanceToPoint(middle) < .01, `${name}: under the model`);
      }
      disposeObjectTree(object);
      models++;
    }
  }
  assert.ok(models >= 12, `${models} models`);
});

test('a shadow may be round or oval, and keeps its shape as it shrinks', () => {
  const parent = new THREE.Group();
  const round = createSoftShadow(THREE, parent, { radius: .3 }), oval = createSoftShadow(THREE, parent, { radius: [.2, .5] });
  assert.deepEqual([round.mesh.scale.x, round.mesh.scale.z, oval.mesh.scale.x, oval.mesh.scale.z], [.3, .3, .2, .5]);
  const compact = createSoftShadow(THREE, parent, { radius: [.2, .5], rings: 10 });
  assert.equal(compact.mesh.geometry.index.count / 3, 800);
  assert.equal(oval.mesh.geometry.index.count / 3, 960);
  assert.equal(compact.mesh.material.opacity, oval.mesh.material.opacity);
  assert.deepEqual(compact.mesh.scale.toArray(), oval.mesh.scale.toArray());
  const alpha = compact.mesh.geometry.attributes.color;
  assert.equal(alpha.getW(0), 1);
  assert.ok(Math.abs(alpha.getW(alpha.count - 1)) < 1e-7, 'soft edge still fades to transparent');
  oval.setHeight(1);
  assert.ok(oval.mesh.scale.x < .15 && Math.abs(oval.mesh.scale.z / oval.mesh.scale.x - 2.5) < 1e-9);
  oval.setHeight(0);
  assert.deepEqual([oval.mesh.scale.x, oval.mesh.scale.z], [.2, .5]);
  disposeObjectTree(parent);
});
