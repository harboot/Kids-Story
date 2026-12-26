import assert from 'node:assert/strict';
import { test } from 'node:test';
import { storyMetadata } from '../stories/catalog.js';
import { AROUND, buildScene, measurePlace } from './helpers/story-checks.mjs';

// Every scene is a piece of a big world, not a small patch of map (AGENTS.md, "Wide and rich
// places"; user, 2026-12-26). The Three Little Pigs has 10,000 to 12,000 square units of ground
// and 16,000 to 58,000 triangles of scenery round each scene.
export const WIDE = Object.freeze({ ground: 8000, around: 10000 });

// Stories made before this rule. Only their WIDENED scenes are checked. Never add a new story.
const BEFORE = new Set(['little-mermaid', 'three-little-pigs', 'pinocchio', 'jack-and-the-beanstalk', 'rapunzel', 'ugly-duckling', 'aladdin', 'cinderella', 'malin-kundang', 'prambanan', 'danau-toba', 'abc-land', 'dinosaur-world', 'monkey-king', 'nezha', 'thor', 'when-i-grow-up', 'seed-to-rice', 'egg-to-butterfly', 'water-drop', 'bees-and-honey', 'apple-journey', 'newton', 'columbus', 'leonardo', 'wright-brothers', 'armstrong', 'good-habits', 'nusantara', 'edison', 'robots']);
const WIDENED = new Set(['robots/home', 'robots/factory', 'robots/warehouse', 'robots/farm', 'robots/friend', 'robots/ocean', 'robots/rescue', 'robots/mars', 'robots/humanoid', 'leonardo/great-bird',
  'edison/menlo', 'edison/phonograph', 'edison/bulb', 'edison/jubilee', 'edison/cellar', 'leonardo/shield', 'leonardo/angel', 'leonardo/supper', 'leonardo/notebooks', 'good-habits/good-morning', 'good-habits/breakfast', 'good-habits/brush', 'good-habits/tidy', 'good-habits/good-night',
  'leonardo/ball', 'leonardo/horse', 'leonardo/smile', 'leonardo/lion', 'edison/eggs', 'edison/train', 'edison/rescue', 'edison/city', 'robots/drone', 'good-habits/magic-words', 'good-habits/my-turn', 'good-habits/river', 'good-habits/wash', 'good-habits/share']);
// Truly closed places in newer stories, as 'story/scene': 'why nothing can be seen outside'.
const CLOSED = Object.freeze({});

for (const meta of Object.values(storyMetadata)) {
  const checked = meta.scenes.map((scene, index) => ({ ...scene, index, key: `${meta.id}/${scene.id}` }))
    .filter(({ kind, key }) => kind !== 'reading' && !CLOSED[key] && (!BEFORE.has(meta.id) || WIDENED.has(key)));
  if (checked.length) test(`${meta.id}: the places are wide and rich`, async () => {
    const { sceneFactories } = (await import(`../stories/${meta.id}/index.js`)).default.load();
    for (const { index, key } of checked) {
      const { loader, scene } = buildScene(sceneFactories, index);
      scene.update(1 / 60);
      const { ground, around } = measurePlace(scene.scene);
      assert.ok(ground >= WIDE.ground, `${key}: ${ground} square units of ground, at least ${WIDE.ground}`);
      assert.ok(around >= WIDE.around, `${key}: ${around} triangles of scenery beyond ${AROUND} units, at least ${WIDE.around}`);
      loader.unload();
    }
  });
}

test('the lists of places name real scenes', () => {
  for (const key of [...WIDENED, ...Object.keys(CLOSED)]) { const [id, scene] = key.split('/'); assert.ok(storyMetadata[id]?.scenes.some(entry => entry.id === scene), key); }
  for (const id of BEFORE) assert.ok(storyMetadata[id], id);
});
