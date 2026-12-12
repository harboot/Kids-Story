import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { metadata } from './metadata.js';
import { createSeaFloor, SEA } from './sea-floor.js';
import { createSeaCreatures } from './sea-creatures.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'under-the-sea');

// Scene 1: the undersea diorama (sea-floor.js) and the creatures that live in it
// (sea-creatures.js). Stage 5 adds the Little Mermaid and her two sisters.
export function createUnderTheSeaScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });

  setupSceneLighting(THREE, scene, {
    sky: SEA.water, fog: [14, 44], fogColor: SEA.water,
    hemisphere: [0xc7efff, 0x2f6d6a, 2.3],
    sun: { color: 0xfff3d6, intensity: 1.8, position: [4, 12, 6] },
  });
  const sea = createSeaFloor({ THREE, scene, kit, reducedMotion });
  const creatures = createSeaCreatures({ THREE, scene, kit, sea, bubbles: sea.bubbles, audio, reducedMotion });

  return template.complete({
    tapTargets: creatures.tapTargets,
    update(dt) {
      sea.update(dt);
      creatures.update(dt);
    },
    reset() { sea.reset(); creatures.reset(); },
  });
}
