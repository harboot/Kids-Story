import assert from 'node:assert/strict';
import { test } from 'node:test';
import { storyMetadata } from '../stories/catalog.js';
import { buildScene, measureScene } from './helpers/story-checks.mjs';

// A guard rail for phones (docs/CORE-REVIEW.md): what one scene may ask of the GPU, at
// its worst moment during the opening and play. Quality comes first (user, 2026-12-14):
// the triangle limit is loose (the heaviest scene had 158k) and only catches an extreme
// jump, such as a model accidentally built with far too many segments. Measured
// headless; the frame rate itself is checked by hand on a phone with ?fps.
export const BUDGET = Object.freeze({ meshes: 700, triangles: 500000, lights: 5 });

// Scenes already over the budget when it was set (2026-12-14). Each may not grow past
// its ceiling; lower it (or remove the entry) when the scene is slimmed down.
export const OVER_BUDGET = Object.freeze({
  'little-mermaid/garden': { meshes: 1150 },
  'little-mermaid/party': { meshes: 1100 },
  'three-little-pigs/bricks': { lights: 7 },
  'pinocchio/show': { meshes: 900 },
  'pinocchio/playtime': { meshes: 1300 },
  'pinocchio/home': { meshes: 1100 },
  // Five Wukongs for a few seconds (four mirror clones, about 70 meshes each) beside the
  // Emperor, three soldiers and two fairies (all Universal Humanoids): about 830 at rest.
  'monkey-king/heaven': { meshes: 1100 },
  // The four heroes, the bun seller, the farmer and two kite children are all Universal
  // Humanoids (about 70 meshes each) in a busy village: about 740.
  'monkey-king/west': { meshes: 800 },
});

for (const meta of Object.values(storyMetadata)) test(`${meta.id}: every scene stays within the performance budget`, async () => {
  const story = (await import(`../stories/${meta.id}/index.js`)).default;
  const factories = story.load().sceneFactories;
  factories.forEach((entry, index) => {
    if (meta.scenes[index]?.kind === 'reading') return;
    const { loader, scene } = buildScene(factories, index);
    const worst = measureScene(scene.scene);
    for (let frame = 1; frame <= 60 * 16; frame++) { // the opening (up to 14 s) and the first moments of play
      scene.update(1 / 60);
      if (frame % 30 === 0) { const now = measureScene(scene.scene); for (const key in now) worst[key] = Math.max(worst[key], now[key]); }
    }
    const limit = { ...BUDGET, ...OVER_BUDGET[`${meta.id}/${entry.id}`] };
    for (const key of Object.keys(BUDGET)) assert.ok(worst[key] <= limit[key], `${meta.id}/${entry.id}: ${worst[key]} ${key}, the limit is ${limit[key]}`);
    loader.unload();
  });
});

test('every over-budget entry names a real scene and is still needed', async () => {
  for (const [key, ceiling] of Object.entries(OVER_BUDGET)) {
    const [id, sceneId] = key.split('/');
    assert.ok(storyMetadata[id]?.scenes.some(scene => scene.id === sceneId), `${key} is a scene`);
    for (const [name, value] of Object.entries(ceiling)) assert.ok(value > BUDGET[name], `${key}: ${name} ${value} is above the budget`);
  }
});
