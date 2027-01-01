import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/little-mermaid/index.js';
import { buildScene, measureScene } from './helpers/story-checks.mjs';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneKit } from '../core/scene-kit.js';
import { createSpoon, createMirror, createMusicBox, createChest, createShipwreck } from '../stories/little-mermaid/treasures.js';
import { createSpoonBowl } from '../stories/little-mermaid/treasure-finish.js';

test('scene 2 uses the refined underwater setting and shared scene-owned treasure finishes', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 1);
  try {
    const floor = scene.scene.getObjectByName('Sea floor');
    const bowl = scene.scene.getObjectByName('Concave silver spoon bowl');
    const frame = scene.scene.getObjectByName('Oval brass mirror frame');
    assert.ok(floor.material.map?.isDataTexture && floor.receiveShadow);
    assert.ok(bowl?.material.isMeshStandardMaterial && frame?.material.isMeshStandardMaterial);
    assert.equal(scene.scene.getObjectByName('Mermaid tail scales').material.flatShading, false);
    const woods = new Set(), maps = new Set();
    for (const name of ['Music box', 'Treasure chest', 'Shipwreck']) {
      const set = new Set();
      scene.scene.getObjectByName(name).traverse(node => {
        if (node.material?.map) { set.add(node.material.map); woods.add(node.material); }
      });
      assert.equal(set.size, 1, name);
      for (const map of set) maps.add(map);
    }
    assert.equal(maps.size, 1, 'one shared grain texture across all wooden props');
    assert.ok(woods.size >= 3);
    const map = [...maps][0];
    assert.equal(map.image.width, 128);
    assert.equal(map.colorSpace, THREE.SRGBColorSpace);
    let disposed = 0;
    map.addEventListener('dispose', () => disposed++);
    const counts = measureScene(scene.scene);
    assert.ok(counts.meshes <= 230 && counts.triangles <= 80000, JSON.stringify(counts));
    assert.equal(scene.tapTargets.length, 32);
    scene.update(1 / 60);
    assert.ok(scene.scene.children.find(n => n.isDirectionalLight).castShadow);
    loader.unload();
    assert.equal(disposed, 1);
  } finally { loader.unload(); }
});

test('spoon bowl has a recessed center, and legacy treasure factories do not opt in', () => {
  const geometry = createSpoonBowl(THREE);
  const pos = geometry.attributes.position;
  let center = -Infinity, rim = -Infinity;
  for (let i = 0; i < pos.count; i++) {
    const r = Math.hypot(pos.getX(i), pos.getZ(i));
    if (r < .01) center = Math.max(center, pos.getY(i));
    if (r > .94) rim = Math.max(rim, pos.getY(i));
  }
  assert.ok(rim - center > .09);
  assert.ok(geometry.attributes.normal.array.every(Number.isFinite));
  geometry.dispose();
  const scene = new THREE.Scene(), kit = createSceneKit(THREE, scene);
  const ctx = { THREE, scene, kit, sea: { height: () => 0 } };
  for (const build of [createSpoon, createMirror, createMusicBox, createChest, createShipwreck]) {
    const item = build(ctx, { x: 0, z: 0 });
    item.root.traverse(node => assert.ok(!node.material?.map, 'legacy prop has no grain texture'));
  }
  assert.ok(!scene.getObjectByName('Concave silver spoon bowl'));
  assert.ok(!scene.getObjectByName('Oval brass mirror frame'));
});
