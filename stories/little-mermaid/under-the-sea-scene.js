import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { metadata } from './metadata.js';
import { createSeaFloor, SEA } from './sea-floor.js';
import { CREATURE_LAYOUT } from './sea-creatures.js';
import { createSeaCreatures } from './sea-creatures.js';
import { createMermaids, MERMAIDS } from './mermaids.js';
import { createPathMover } from '../../core/path-mover.js';
import { createUnderTheSeaFilm } from './under-the-sea-watch.js';
import { createTapStage } from './under-the-sea-taps.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { playPose } from './camera.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'under-the-sea');
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const HERO = MERMAIDS.find(m => m.id === 'little-mermaid');
const home = look => [look.x, look.y, look.z];

// Every tap is a small cinematic (under-the-sea-taps.js; user, 2026-12-30).
// The story tap on the Little Mermaid (every other tap): "come and play!" She leads a
// big swim once round the coral garden and back, the fish darting along, and the
// camera swims beside her (from the current camera and back).
export const PLAY_SWIM = Object.freeze({ start: .6, end: 6.4 });
const LOOP = createPathMover([home(HERO), [3.2, 2.5, 2.6], [4.4, 3, -1.4], [.2, 3.3, -4.4], [-4.3, 3, -1.6], [-3.2, 2.5, 2.6], home(HERO)], { smoothing: 1.2 });
const swimAt = t => // where she is t seconds into the story tap
  LOOP.progress(smooth((t - PLAY_SWIM.start) / (PLAY_SWIM.end - PLAY_SWIM.start)));
export const PLAY_CINEMATIC = Object.freeze({
  duration: 7.4, fromPose: true, absolute: true,
  keys: Object.freeze([1.3, 2.4, 3.4, 4.4, 5.5].map(t => {
    const { position, yaw } = swimAt(t);
    return { t, look: [position[0] * .8, position[1] + .2, position[2] * .8], angle: Math.atan2(position[0], position[2]), distance: 4.6, height: 1.2 }; // outside her, as she circles
  })),
});

export const UNDER_THE_SEA_POSE = playPose();

// The light and the sea floor of this scene, also the stage of the coloring page (coloring.js).
export const lightSea = (THREE, scene) => setupSceneLighting(THREE, scene, {
  sky: SEA.water, fog: [14, 44], fogColor: SEA.water,
  hemisphere: [0xc7efff, 0x2f6d6a, 2.3],
  sun: { color: 0xfff3d6, intensity: 1.8, position: [4, 12, 6] },
});
export function createSceneSea(context) {
  const { a, r } = CREATURE_LAYOUT.clam; // keep rocks, kelp and coral clear of the clam, so it is seen whole up close
  return createSeaFloor(context, { clear: [{ x: Math.sin(a) * r, z: Math.cos(a) * r, r: 1.5 }] });
}

// Scene 1: the undersea diorama (sea-floor.js) and the creatures that live in it
// (sea-creatures.js), with the Little Mermaid and her two sisters in the middle
// (mermaids.js).
export function createUnderTheSeaScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, ...UNDER_THE_SEA_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });

  lightSea(THREE, scene);
  const sound = createStorySound(audio);
  const sea = createSceneSea({ THREE, scene, kit, sound, reducedMotion });
  const context = { THREE, scene, kit, sea, bubbles: sea.bubbles, sound, reducedMotion };
  const creatures = createSeaCreatures(context);
  const mermaids = createMermaids(context);
  const hero = mermaids.find(m => m.id === 'little-mermaid'), sisters = mermaids.filter(m => m !== hero);
  const stage = createTapStage({ hero, sisters, creatures: creatures.creatures, plants: sea.tapTargets, ground: sea.height, sound, reducedMotion,
    swim: { plan: PLAY_CINEMATIC, at: swimAt, end: PLAY_SWIM.end }, pose: UNDER_THE_SEA_POSE });
  let time = 0;
  const film = createUnderTheSeaFilm({ hero, sisters, sea, creatures: creatures.creatures, sound });

  return Object.assign(template.complete({
    tapTargets: [
      ...mermaids.map(({ id, object, hit }) => ({ id, object, pickObject: object, hitArea: hit })),
      ...creatures.tapTargets,
      ...sea.tapTargets,
    ].map(stage.target),
    music: MUSIC.underTheSea,
    update(dt) {
      stage.update(dt);
      sea.update(dt);
      creatures.update(dt);
      time += dt;
      for (const mermaid of mermaids) mermaid.update(dt, time);
    },
    reset() { time = 0; sea.reset(); creatures.reset(); for (const mermaid of mermaids) mermaid.reset(); stage.reset(); film.reset(); },
  }), { watch: film });
}
