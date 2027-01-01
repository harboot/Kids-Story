import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/pinocchio/index.js';
import { mergeParts } from '../stories/pinocchio/merge-parts.js';
import { checkColorMerge, checkMergeSafety } from './helpers/story-checks.mjs';

// The draw-call merge (core/merge-parts.js, through stories/pinocchio/merge-parts.js) bakes plain parts that share
// a parent and a material. That is only safe if no such part ever moves, turns,
// scales, hides or reshapes by itself: built without the merge, every scene is run
// through its opening and every tap (twice), and no candidate may change.
const FACTORIES = story.load().sceneFactories;

checkMergeSafety(story); // tests/helpers/story-checks.mjs

test('the merge cuts the draw calls of every scene', () => {
  for (const [index, entry] of FACTORIES.entries()) {
    if (story.scenes[index].kind === 'reading') continue;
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

// These scenes with many characters merge parts of different colours too (mergeColoredParts).
for (const id of ['show', 'playtime']) checkColorMerge(story, id, { faces: true });
checkColorMerge(story, 'home'); // (Geppetto and Stella talk and smile here: their faces stay loose)

checkColorMerge(story, 'square');
