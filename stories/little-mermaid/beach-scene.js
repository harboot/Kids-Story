import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { metadata } from './metadata.js';
import { BEACH, beachHeight, createBeach, createChapel, createOrangeTree } from './beach.js';
import { createMermaid, MERMAIDS } from './mermaids.js';
import { createGirl, createLyingPrince } from './shore-people.js';
import { createClam } from './seabed-creatures.js';
import { createStorySound, music } from './audio.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'beach');

// Where things are in scene 5 (the morning beach). The sea is toward +X, the
// waterline is about x = 3.6; the sand rises inland toward −X.
export const BEACH_LAYOUT = Object.freeze({
  // In the water behind the rock, looking toward the prince on the sand.
  hero: { x: 6, y: .6, z: 2.4, yaw: -Math.PI / 2 },
  rock: { x: 4.4, z: 2.2 },
  prince: { x: 1.4, z: .6 }, // his feet; his head lies toward −X
  girl: { x: -.9, z: 1.5, yaw: -2.4, toward: -2.4 },
  chapel: { x: -3.2, z: -4.6, yaw: .35 },
  orangeTree: { x: -5, z: -.8 },
  shell: { x: 2.2, z: 3.6, yaw: .6 },
});
const L = BEACH_LAYOUT;

/**
 * The 10-second opening cinematic follows the story text: high over the morning
 * sea, down to the shore and the big rock, the prince lying on the sand ("she laid
 * the prince on a sandy beach"), the kind girl who finds him, and last the Little
 * Mermaid watching from behind the rock, before settling on the normal view.
 */
export const BEACH_INTRO = Object.freeze({
  duration: 10,
  keys: Object.freeze([
    { t: 0, look: [2, 1, 0], angle: 1.4, distance: 6, height: 12 },
    { t: 2.4, look: [L.rock.x, 1.2, L.rock.z], angle: 1.5, distance: 5.5, height: 2.4 },
    { t: 4.3, look: [.6, .6, .6], angle: .45, distance: 3.4, height: 2.2 },
    { t: 6.2, look: [L.girl.x, 1.2, L.girl.z], angle: .1, distance: 3.4, height: 1.4 },
    { t: 8, look: [L.hero.x - .5, 1.1, L.hero.z], angle: -1.2, distance: 4.4, height: 1.6 },
  ]),
});

// Scene 5: saved on the shore. Reuses the Little Mermaid (who now peeks from
// behind a rock), the prince and the clam; adds the beach, chapel and girl.
export function createBeachScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: BEACH_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: BEACH.sky, fog: [20, 60], fogColor: BEACH.fog,
    hemisphere: [0xd8ecff, 0xe8cfa0, 1.6],
    sun: { color: 0xffe2b8, intensity: 1.9, position: [14, 10, -6] },
  });
  const sound = createStorySound(audio);
  const base = { THREE, scene, kit, sound, reducedMotion };
  const beach = createBeach(base);
  // On the beach there are no bubbles: taps that would blow bubbles sparkle instead.
  const glints = { emit(at, { amount = 4 } = {}) { beach.sparkles.emit(at, { amount, spread: .35, tint: 0xfff1c4 }); } };
  const context = { ...base, sea: { height: beach.seaHeight }, bubbles: glints, splash: beach.splash, sparkles: beach.sparkles };
  const hero = createMermaid(context, { ...MERMAIDS[0], ...L.hero }, { reaction: 'peek', water: 0 });
  const prince = createLyingPrince(context, L.prince);
  const girl = createGirl(context, L.girl);
  const chapel = createChapel(context, L.chapel);
  const tree = createOrangeTree(context, L.orangeTree);
  const shell = createClam({ ...context, sea: { height: beachHeight } }, { id: 'shell', ...L.shell, scale: 1.7 });
  const props = [chapel, tree, shell];
  let time = 0;

  return template.complete({
    tapTargets: [hero, prince, girl, ...props].map(({ id, object, hit, onTap }) => ({ id, object, pickObject: object, hitArea: hit, onTap })),
    music,
    update(dt) {
      time += dt;
      beach.update(dt);
      hero.update(dt, time);
      prince.update(dt);
      girl.update(dt);
      chapel.update(dt);
      tree.update(dt, time);
      shell.update(dt, time);
    },
    reset() { time = 0; beach.reset(); hero.reset(); prince.reset(); girl.reset(); for (const prop of props) prop.reset(); },
  });
}
