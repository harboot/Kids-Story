import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/little-mermaid/index.js';
import { buildScene, checkScaleAndTempo } from './helpers/story-checks.mjs';

// Size and tempo rules for every scene (see AGENTS.md and tests/helpers/story-checks.mjs).
// The Little Mermaid is the main (largest) figure of every scene; a figure hidden as a whole measures nothing.
const SCENERY = /^(kelp-|coral-|shipwreck$|ship$|moon$|sky$|clouds$|waves$|bell$|orange-tree$|palace$|balcony$|whirlpool$|fountain$|lanterns$|sun$|foam$|rainbow$|cloud-|balloons-)/; // scenery, not figures
const FACTORIES = story.load().sceneFactories;
const eachScene = (name, fn) => FACTORIES.forEach((entry, index) => test(`${entry.id}: ${name}`, () => fn(index)));

checkScaleAndTempo(story, { main: 'little-mermaid', mainLabel: 'the Little Mermaid', scenery: SCENERY, wholeHidden: false });

eachScene('the mermaids float above the sea floor', index => {
  if (['birthday', 'storm', 'beach', 'palace', 'garden', 'party', 'air'].includes(FACTORIES[index].id)) return; // at the surface or behind the rock (tails under the water), or on her new legs
  const { loader, scene } = buildScene(FACTORIES, index);
  for (const id of ['little-mermaid', 'sister-1', 'sister-2']) {
    const target = scene.tapTargets.find(t => t.id === id);
    if (!target) continue;
    target.object.updateWorldMatrix(true, true);
    const box = new THREE.Box3();
    target.object.traverse(node => { if (node.isMesh && node.material.visible !== false) box.expandByObject(node); });
    assert.ok(box.min.y > .05, `${id} bottom at ${box.min.y.toFixed(2)}`);
  }
  loader.unload();
});
