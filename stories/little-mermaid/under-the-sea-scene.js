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
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { playPose } from './camera.js';
import { createShadowClock } from '../../core/shadow-clock.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'under-the-sea');
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const HERO = MERMAIDS.find(m => m.id === 'little-mermaid');
const home = look => [look.x, look.y, look.z];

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
export function createSceneSea(context, { pilot = false } = {}) {
  const { a, r } = CREATURE_LAYOUT.clam; // keep rocks, kelp and coral clear of the clam, so it is seen whole up close
  return createSeaFloor(context, { pilot, clear: [{ x: Math.sin(a) * r, z: Math.cos(a) * r, r: 1.5 }] });
}

// Scene 1: the undersea diorama (sea-floor.js) and the creatures that live in it
// (sea-creatures.js), with the Little Mermaid and her two sisters in the middle
// (mermaids.js).
export function createUnderTheSeaScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, ...UNDER_THE_SEA_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });

  // Pilot lighting only: keep the familiar blue water while adding a focused
  // shaft-like key and softer ambient fill. Coloring still calls lightSea().
  const { sun, hemisphere } = lightSea(THREE, scene);
  hemisphere.intensity = 2.05;
  sun.color.setHex(0xfff0db);
  sun.intensity = 2.05;
  const sound = createStorySound(audio);
  const sea = createSceneSea({ THREE, scene, kit, sound, reducedMotion }, { pilot: true });
  const context = { THREE, scene, kit, sea, bubbles: sea.bubbles, sound, reducedMotion };
  const creatures = createSeaCreatures(context);
  const mermaids = createMermaids(context, { pilot: true });
  const hero = mermaids.find(m => m.id === 'little-mermaid'), sisters = mermaids.filter(m => m !== hero);
  const creature = id => creatures.tapTargets.find(t => t.id === id);
  const fish = creatures.tapTargets.filter(t => /fish$|tang$/.test(t.id));
  // Only the three characters cast on the sand. One fitted 512 PCF map,
  // refreshing through CORE shadow-clock instead of every rendered frame.
  const floor = scene.getObjectByName('Sea floor');
  floor.receiveShadow = true;
  const mermaidRoots = new Set(mermaids.map(m => m.root));
  scene.traverse(node => {
    if (!node.isMesh || !node.castShadow) return;
    let parent = node;
    while (parent && !mermaidRoots.has(parent)) parent = parent.parent;
    if (!parent) node.castShadow = false;
  });
  sun.castShadow = true;
  sun.shadow.mapSize.set(512, 512);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: .5, far: 28 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -.0003;
  sun.shadow.normalBias = .035;
  sun.shadow.intensity = .42;
  const shadows = createShadowClock(scene, sun);
  let time = 0;

  // The story tap on the Little Mermaid: every other tap she leads a swim round the
  // coral garden (PLAY_CINEMATIC); the taps in between play her usual reactions.
  let play = -1, swimNext = true;
  const playing = {
    update(dt) {
      if (play < 0) return;
      play += dt;
      const { position, yaw } = swimAt(play);
      hero.travel.position.set(...position); hero.travel.yaw = yaw;
      hero.travel.weight = hold(play, PLAY_SWIM.start - .5, PLAY_SWIM.end, .5);
      hero.travel.swim = hold(play, PLAY_SWIM.start - .3, PLAY_SWIM.end - .3, .6);
      if (play > PLAY_SWIM.end + .6) { play = -1; hero.travel.weight = hero.travel.swim = 0; }
    },
    reset() { play = -1; swimNext = true; },
  };
  const heroTarget = {
    ...hero,
    cinematic: () => (swimNext && play < 0 ? PLAY_CINEMATIC : null),
    onTap() {
      if (play >= 0) { swimNext = true; hero.onTap(); return; } // mid-swim: her usual spin or cheer
      if (swimNext) { play = 0; swimNext = false; sound('swimOn'); for (const school of fish) school.onTap({}); return; }
      swimNext = true; hero.onTap();
    },
  };
  const mermaidTargets = [heroTarget, ...sisters];
  const film = createUnderTheSeaFilm({ hero, sisters, sea, creatures: creatures.creatures, sound });

  return Object.assign(template.complete({
    tapTargets: [
      ...mermaidTargets.map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
      ...creatures.tapTargets,
      ...sea.tapTargets,
    ],
    music: MUSIC.underTheSea,
    update(dt) {
      playing.update(dt);
      sea.update(dt);
      creatures.update(dt);
      time += dt;
      for (const mermaid of mermaids) mermaid.update(dt, time);
      shadows.update(dt);
    },
    reset() { time = 0; shadows.reset(); sea.reset(); creatures.reset(); for (const mermaid of mermaids) mermaid.reset(); playing.reset(); film.reset(); },
  }), { watch: film });
}
