import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { metadata } from './metadata.js';
import { BEACH, beachHeight, createBeach, createChapel, createOrangeTree, createPelican, createShoreScenery } from './beach.js';
import { createMermaid, MERMAIDS } from './mermaids.js';
import { createGirl, createLyingPrince } from './shore-people.js';
import { createClam, createCrab } from './seabed-creatures.js';
import { createShipwreck } from './treasures.js';
import { createStorySound, music } from './audio.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'beach');

// Where things are in scene 5 (the morning beach). The sea is toward +X, the
// waterline is about x = 3.6; the sand rises inland toward −X.
export const BEACH_LAYOUT = Object.freeze({
  // In the water behind the rock, looking toward the prince on the sand.
  hero: { x: 6, y: .6, z: 2.4, yaw: -Math.PI / 2 },
  rock: { x: 4.4, z: 2.2 },
  prince: { x: 1.4, z: .6 }, // his feet; his head lies toward −X
  girl: { x: -.9, z: 1.5, yaw: 2.3, toward: 2.3 }, // facing the prince (his chest is toward +X, −Z of her)
  chapel: { x: -18.5, z: -6.5, yaw: 1.4 }, // far inland, with the village
  // Big rocks along the shore and boulders on the sand (scenery).
  rocks: [{ x: 2.6, z: -3.4, s: 1.3 }, { x: 4.6, z: -5.6, s: 1.6 }, { x: 4.6, z: 6.6, s: 1.4 }, { x: 5.4, z: -.6, s: .9 },
    { x: -3.6, z: -3, s: .8 }, { x: -6.2, z: 3.6, s: .9 }, { x: .2, z: 7.2, s: .8 }, { x: -2.6, z: 6.2, s: .6 }],
  pelican: { x: 2.6, z: -3.4, yaw: -1.2 }, // standing on the first big rock
  crabs: [{ id: 'crab-1', x: -2.6, z: 3.4, yaw: .6 }, { id: 'crab-2', x: 1.6, z: -1.8, yaw: -2.2, color: 0xf06a3a }],
  wreck: { x: 6.8, z: -2.6, yaw: -1.2 }, // half sunk in the sea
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
  const shell = createClam({ ...context, sea: { height: beachHeight } }, { id: 'shell', ...L.shell, scale: 1.85 });
  createShoreScenery(context, { rocks: L.rocks });
  const pelican = createPelican(context, { ...L.pelican, y: beachHeight(L.pelican.x, L.pelican.z) + 1.65 });
  const crabs = L.crabs.map(crab => createCrab({ ...context, sea: { height: beachHeight } }, crab));
  const wreck = createShipwreck({ ...context, sea: { height: beachHeight } }, L.wreck);
  const props = [chapel, tree, shell, pelican, ...crabs, wreck];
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
      pelican.update(dt);
      for (const crab of crabs) crab.update(dt, time);
      wreck.update(dt, time);
    },
    reset() { time = 0; beach.reset(); hero.reset(); prince.reset(); girl.reset(); for (const prop of props) prop.reset(); },
  });
}
