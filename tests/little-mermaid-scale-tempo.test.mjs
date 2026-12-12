import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/little-mermaid/index.js';

// Size and tempo rules for every scene (see AGENTS.md): no tappable object smaller
// than MIN_SIZE, the main character is the largest, and reactions never shake.
const MIN_SIZE = 1.4;
const SCENERY = /^(kelp|coral)-/;

function build() {
  const loader = createSceneLoader(THREE, { services: { audio: { playCue() { return true; } } } });
  return { loader, scene: loader.load(story.load().sceneFactories[0], 0) };
}

function visibleSize(object) {
  object.updateWorldMatrix(true, true);
  const box = new THREE.Box3();
  object.traverse(node => {
    if (!node.isMesh || node.isInstancedMesh || node.material.visible === false) return;
    node.geometry.computeBoundingBox();
    box.union(node.geometry.boundingBox.clone().applyMatrix4(node.matrixWorld));
  });
  const size = box.getSize(new THREE.Vector3());
  return Math.max(size.x, size.y, size.z);
}

test('no tappable character or animal is too small, and the Little Mermaid is the largest', () => {
  const { loader, scene } = build();
  const sizes = Object.fromEntries(scene.tapTargets.filter(t => !SCENERY.test(t.id)).map(t => [t.id, visibleSize(t.object)]));
  for (const [id, size] of Object.entries(sizes)) assert.ok(size >= MIN_SIZE, `${id} is ${size.toFixed(2)}, below ${MIN_SIZE}`);
  const { 'little-mermaid': hero, ...others } = sizes;
  for (const [id, size] of Object.entries(others)) assert.ok(hero > size * 1.1, `the Little Mermaid (${hero.toFixed(2)}) is larger than ${id} (${size.toFixed(2)})`);
  loader.unload();
});

test('the mermaids float above the sea floor', () => {
  const { loader, scene } = build();
  for (const id of ['little-mermaid', 'sister-1', 'sister-2']) {
    const target = scene.tapTargets.find(t => t.id === id);
    target.object.updateWorldMatrix(true, true);
    const box = new THREE.Box3();
    target.object.traverse(node => { if (node.isMesh && node.material.visible !== false) box.expandByObject(node); });
    assert.ok(box.min.y > .05, `${id} bottom at ${box.min.y.toFixed(2)}`);
  }
  loader.unload();
});

test('tap reactions are smooth: no joint jumps between frames, even late in a long session', () => {
  const { loader, scene } = build();
  for (let i = 0; i < 60 * 120; i++) scene.update(1 / 60); // two minutes in: large clock values
  const nodes = [];
  scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const previous = nodes.map(node => node.rotation.toArray().slice(0, 3));
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  let worst = 0, worstName = '';
  for (const target of scene.tapTargets) target.onTap({});
  for (let frame = 0; frame < 60 * 3; frame++) {
    scene.update(1 / 60);
    nodes.forEach((node, i) => {
      const now = node.rotation.toArray().slice(0, 3);
      now.forEach((value, k) => {
        const step = Math.abs(wrap(value - previous[i][k]));
        if (step > worst) { worst = step; worstName = node.name; }
      });
      previous[i] = now;
    });
  }
  assert.ok(worst < .13, `${worstName} turns ${worst.toFixed(3)} rad in one frame`);
  loader.unload();
});
