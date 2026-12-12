import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { metadata } from './metadata.js';
import { createSeaFloor, SEA } from './sea-floor.js';
import { createFishSchool } from './swimmers.js';
import { createCrab, createStarfish } from './seabed-creatures.js';
import { createMermaid, MERMAIDS } from './mermaids.js';
import { createChest, createMirror, createMusicBox, createShipwreck, createSpoon } from './treasures.js';
import { createStorySound, music } from './audio.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'treasures');
const polar = (r, a) => ({ x: Math.sin(a) * r, z: Math.cos(a) * r });

// Where things lie in scene 2. Angles are measured from +Z (the starting camera).
// The opening cinematic tours them in story order, so their angles fall from the
// wreck at the back (π) to the music box in front.
export const TREASURE_LAYOUT = Object.freeze({
  hero: { x: 0, y: 2, z: .2, yaw: 0 },
  wreck: { x: 0, z: -5.4, yaw: 0 },
  spoon: { r: 2.7, a: 2 },
  mirror: { r: 2.9, a: 1.05 },
  musicBox: { r: 2.4, a: .15 },
  chest: { r: 3.2, a: -1.5 },
  crab: { r: 3.5, a: -2.6 },
  starfish: { r: 2.7, a: -.75 },
});
const L = TREASURE_LAYOUT;
const at = name => polar(L[name].r, L[name].a);
const lookAt = (name, y) => { const { x, z } = at(name); return [x, y, z]; };

/**
 * The 7-second opening cinematic follows the story text: down from the world
 * above onto the little shipwreck, then past each treasure in the order the text
 * names them (spoon, mirror, music box), and finally the Little Mermaid's
 * wondering face ("Who made these?") before settling on the normal view.
 */
export const TREASURE_INTRO = Object.freeze({
  duration: 7,
  keys: Object.freeze([
    { t: 0, look: [L.wreck.x, .8, L.wreck.z], angle: 3, distance: 2.5, height: 9 },
    { t: 1.4, look: [L.wreck.x, 1.2, L.wreck.z], angle: 2.7, distance: 4.4, height: 1.8 },
    { t: 2.5, look: lookAt('spoon', .4), angle: L.spoon.a, distance: 2.4, height: 1.1 },
    { t: 3.6, look: lookAt('mirror', 1.1), angle: L.mirror.a, distance: 2.6, height: .7 },
    { t: 4.7, look: lookAt('musicBox', .7), angle: L.musicBox.a + .1, distance: 2.6, height: 1 },
    { t: 5.6, look: [L.hero.x, 2.7, L.hero.z], angle: 0, distance: 2.4, height: .3 },
  ]),
});

// Scene 2: the same sea floor (another layout, kept clear around the wreck and the
// treasures), the Little Mermaid wondering at the things from above, and a few of
// scene 1's creatures for life.
export function createTreasureScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: TREASURE_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: SEA.water, fog: [14, 44], fogColor: SEA.water,
    hemisphere: [0xc7efff, 0x2f6d6a, 2.3],
    sun: { color: 0xfff3d6, intensity: 1.8, position: [-5, 12, 5] },
  });
  const sound = createStorySound(audio);
  const clear = [
    { x: L.wreck.x, z: L.wreck.z, r: 3.4 },
    ...['spoon', 'mirror', 'musicBox', 'chest', 'crab', 'starfish'].map(name => ({ ...at(name), r: 1.2 })),
  ];
  const sea = createSeaFloor({ THREE, scene, kit, sound, reducedMotion }, { seed: 21, clear });
  const sparkles = createSparkles(THREE, scene, { count: 64 });
  const context = { THREE, scene, kit, sea, bubbles: sea.bubbles, sparkles, sound, reducedMotion };
  const hero = createMermaid(context, { ...MERMAIDS[0], ...L.hero }, { reaction: 'wonder' });
  const things = [
    createShipwreck(context, L.wreck),
    createSpoon(context, { ...at('spoon'), yaw: .6 }),
    createMirror(context, { ...at('mirror'), yaw: L.mirror.a }),
    createMusicBox(context, { ...at('musicBox'), yaw: L.musicBox.a + .3 }),
    createChest(context, { ...at('chest'), yaw: L.chest.a }),
    createCrab(context, { id: 'crab-1', ...at('crab'), yaw: L.crab.a }),
    createStarfish(context, { id: 'starfish-1', ...at('starfish'), color: 0xff4f6b }),
    createFishSchool(context, { id: 'clownfish', kind: 'clown', count: 3, radius: 4, height: 1.8, speed: .8, phase: 1, scale: 1.35 }),
    createFishSchool(context, { id: 'blue-tang', kind: 'tang', count: 3, radius: 6.6, height: 2.6, speed: -.7, phase: 2, scale: 1.3 }),
  ];
  let time = 0;

  return template.complete({
    tapTargets: [hero, ...things].map(({ id, object, hit, onTap }) => ({ id, object, pickObject: object, hitArea: hit, onTap }))
      .concat(sea.tapTargets),
    music,
    update(dt) {
      time += dt;
      sea.update(dt);
      sparkles.update(dt);
      hero.update(dt, time);
      for (const thing of things) thing.update(dt, time);
    },
    reset() {
      time = 0; sea.reset(); sparkles.clear(); hero.reset();
      for (const thing of things) thing.reset();
    },
  });
}
