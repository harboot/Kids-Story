import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { metadata } from './metadata.js';
import { createSeaFloor, SEA } from './sea-floor.js';
import { createSeaCreatures } from './sea-creatures.js';
import { createMermaids } from './mermaids.js';
import { createStorySound, music } from './audio.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'under-the-sea');

// Scene 1: the undersea diorama (sea-floor.js) and the creatures that live in it
// (sea-creatures.js), with the Little Mermaid and her two sisters in the middle
// (mermaids.js).
export function createUnderTheSeaScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });

  setupSceneLighting(THREE, scene, {
    sky: SEA.water, fog: [14, 44], fogColor: SEA.water,
    hemisphere: [0xc7efff, 0x2f6d6a, 2.3],
    sun: { color: 0xfff3d6, intensity: 1.8, position: [4, 12, 6] },
  });
  const sound = createStorySound(audio);
  const sea = createSeaFloor({ THREE, scene, kit, sound, reducedMotion });
  const context = { THREE, scene, kit, sea, bubbles: sea.bubbles, sound, reducedMotion };
  const creatures = createSeaCreatures(context);
  const mermaids = createMermaids(context);
  let time = 0;

  return template.complete({
    tapTargets: [
      ...mermaids.map(({ id, object, hit, onTap }) => ({ id, object, pickObject: object, hitArea: hit, onTap })),
      ...creatures.tapTargets,
      ...sea.tapTargets,
    ],
    music,
    update(dt) {
      sea.update(dt);
      creatures.update(dt);
      time += dt;
      for (const mermaid of mermaids) mermaid.update(dt, time);
    },
    reset() { time = 0; sea.reset(); creatures.reset(); for (const mermaid of mermaids) mermaid.reset(); },
  });
}
