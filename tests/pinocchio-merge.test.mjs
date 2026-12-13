import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/pinocchio/index.js';
import { mergeCandidates, mergeParts } from '../stories/pinocchio/merge-parts.js';

// The draw-call merge (stories/pinocchio/merge-parts.js) bakes plain parts that share
// a parent and a material. That is only safe if no such part ever moves, turns,
// scales, hides or reshapes by itself: built without the merge, every scene is run
// through its opening and every tap (twice), and no candidate may change.
const FACTORIES = story.load().sceneFactories;
const snapshot = mesh => [...mesh.matrix.elements.map(n => n.toFixed(5)), mesh.visible, mesh.parent?.uuid, mesh.material.uuid, mesh.geometry.uuid, mesh.geometry.attributes.position.version].join('|');

for (const [index, entry] of FACTORIES.entries()) test(`${entry.id}: merged parts never change by themselves`, () => {
  mergeParts.enabled = false;
  try {
    const loader = createSceneLoader(THREE, { services: { audio: { playCue() { return true; } } } });
    const scene = loader.load(entry, index);
    const candidates = mergeCandidates(scene.scene).filter(mesh => mesh.visible);
    const start = candidates.map(mesh => { mesh.updateMatrix(); return snapshot(mesh); });
    const check = when => candidates.forEach((mesh, i) => { mesh.updateMatrix(); assert.equal(snapshot(mesh), start[i], `${mesh.parent?.name} › a part changes ${when}`); });
    for (let frame = 0; frame < 60 * 14; frame++) { scene.update(1 / 60); if (frame % 10 === 0) check(`in the opening (frame ${frame})`); }
    for (const round of [0, 1]) for (const target of scene.tapTargets) {
      target.onTap({});
      for (let frame = 0; frame < 60 * (round ? 1 : 4.5); frame++) { scene.update(1 / 60); if (frame % 6 === 0) check(`after a tap on ${target.id}`); }
    }
    loader.unload();
  } finally { mergeParts.enabled = true; }
});

test('the merge cuts the draw calls of every scene', () => {
  for (const [index, entry] of FACTORIES.entries()) {
    const count = enabled => {
      mergeParts.enabled = enabled;
      const loader = createSceneLoader(THREE, { services: { audio: { playCue() { return true; } } } });
      const scene = loader.load(entry, index);
      let meshes = 0;
      scene.scene.traverse(node => { if (node.isMesh) meshes++; });
      loader.unload();
      return meshes;
    };
    const before = count(false), after = count(true);
    mergeParts.enabled = true;
    assert.ok(after < before * .9, `${entry.id}: ${before} -> ${after}`);
  }
});
