import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { metadata } from './metadata.js';
import { createSeaFloor, SEA } from './sea-floor.js';
import { CREATURE_LAYOUT } from './sea-creatures.js';
import { createSeaCreatures } from './sea-creatures.js';
import { createMermaids } from './mermaids.js';
import { createStorySound, music } from './audio.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'under-the-sea');
const TAU = Math.PI * 2;
const HERO_FACE = [0, 2.7, .7]; // The Little Mermaid's head and shoulders.

/**
 * The 10-second opening cinematic follows the story text:
 * "Deep in the blue sea": high above, looking down on the Little Mermaid, then
 * spiralling down toward the sea floor; "lives the Little Mermaid": a close-up of
 * her; then a full turn that pulls back to show all the sea life around her.
 */
export const UNDER_THE_SEA_INTRO = Object.freeze({
  duration: 10,
  endAngle: -TAU,
  keys: Object.freeze([
    { t: 0, look: [0, 2, .7], angle: 2.2, distance: .9, height: 18 }, // straight down on her from near the surface
    { t: 2.4, look: [0, 1.3, .7], angle: .9, distance: 4.6, height: 3.4 }, // spiralling down: the deep sea floor
    { t: 3.8, look: HERO_FACE, angle: -.25, distance: 2.3, height: .25 }, // close-up of the Little Mermaid
    { t: 5, look: HERO_FACE, angle: -.45, distance: 2.1, height: .3 },
    { t: 7.4, look: [0, 1.3, 0], angle: -3.4, distance: 7.4, height: 4.2 }, // turning round the sea life
  ]),
});

// Scene 1: the undersea diorama (sea-floor.js) and the creatures that live in it
// (sea-creatures.js), with the Little Mermaid and her two sisters in the middle
// (mermaids.js).
export function createUnderTheSeaScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: UNDER_THE_SEA_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });

  setupSceneLighting(THREE, scene, {
    sky: SEA.water, fog: [14, 44], fogColor: SEA.water,
    hemisphere: [0xc7efff, 0x2f6d6a, 2.3],
    sun: { color: 0xfff3d6, intensity: 1.8, position: [4, 12, 6] },
  });
  const sound = createStorySound(audio);
  const clam = CREATURE_LAYOUT.clam; // keep rocks, kelp and coral clear of the clam, so it is seen whole up close
  const sea = createSeaFloor({ THREE, scene, kit, sound, reducedMotion }, { clear: [{ x: Math.sin(clam.a) * clam.r, z: Math.cos(clam.a) * clam.r, r: 1.5 }] });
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
