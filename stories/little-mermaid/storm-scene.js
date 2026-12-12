import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox } from '../../core/story-scene.js';
import { metadata } from './metadata.js';
import { createNightSea, STORM } from './night-sea.js';
import { createShip } from './ship.js';
import { createMermaid, MERMAIDS } from './mermaids.js';
import { createDebris, createFloatingPrince, createPlank } from './storm-props.js';
import { createStorySound, music } from './audio.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'storm');
const polar = (r, a) => ({ x: Math.sin(a) * r, z: Math.cos(a) * r });

// Where things are in scene 4 (the stormy sea). The water line is y = 0.
export const STORM_LAYOUT = Object.freeze({
  hero: { x: 1.2, y: .3, z: 1.6, yaw: -.5 },
  ship: { x: -3, z: -8.5, yaw: .6 },
  planks: [
    { id: 'plank-1', ...polar(4.3, 1.9), yaw: .4 }, { id: 'plank-2', ...polar(5.2, -2.4), yaw: 1.2, length: 1.6 },
    { id: 'plank-3', ...polar(4.6, -.9), yaw: 2.1, length: 1.7 }, { id: 'plank-4', ...polar(6, 2.6), yaw: -.7, length: 2.1 },
  ],
});
const L = STORM_LAYOUT;

/**
 * The 10-second opening cinematic follows the story text: among the storm clouds
 * above the heeling ship ("Suddenly a storm came"), low over the tall waves, back
 * to the ship the prince fell from, then the Little Mermaid holding him tight, and
 * alongside them as she swims on through the night.
 */
export const STORM_INTRO = Object.freeze({
  duration: 10,
  keys: Object.freeze([
    { t: 0, look: [L.ship.x, 3, L.ship.z], angle: .5, distance: 7, height: 11 },
    { t: 2.4, look: [0, .8, 0], angle: -.7, distance: 7.5, height: 2.2 },
    { t: 4.6, look: [L.ship.x, 2.5, L.ship.z], angle: .35, distance: 6.5, height: 1.2 },
    { t: 6.8, look: [L.hero.x, 1.1, L.hero.z], angle: -.3, distance: 3.2, height: 1.3 },
    { t: 8.4, look: [L.hero.x, 1, L.hero.z], angle: -1.3, distance: 4.6, height: 1.6 },
  ]),
});

// Scene 4: the storm. Reuses scene 3's sea (storm mode), ship (heeling, empty
// deck), prince and Little Mermaid (who now carries him).
export function createStormScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: STORM_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: STORM.zenith, fog: [16, 55], fogColor: STORM.fog,
    hemisphere: [0x8c9bb8, 0x0d1424, 1.35],
    sun: { color: 0xc7d3ea, intensity: .9, position: [8, 14, -6] },
  });
  const sound = createStorySound(audio);
  const sea = createNightSea({ THREE, scene, kit, sound, reducedMotion }, { storm: true });
  const context = { THREE, scene, kit, sea, bubbles: sea.bubbles, splash: sea.splash, sparkles: sea.sparkles, sound, reducedMotion };
  const prince = createFloatingPrince(context);
  const hero = createMermaid(context, { ...MERMAIDS[0], ...L.hero }, { reaction: 'hug', water: 0, carry: prince.root });
  const princeHit = createHitBox(THREE, prince.root, { radius: .8, y: .9, name: 'prince hit area' });
  const ship = createShip(context, { ...L.ship, storm: true, prince: false });
  const planks = L.planks.map(plank => createPlank(context, plank));
  // Smaller wreckage all around, kept clear of the Little Mermaid, the ship and the planks.
  const debris = createDebris(context, { keepOut: [{ ...L.hero, r: 2.2 }, { ...L.ship, r: 4 }, ...L.planks.map(p => ({ ...p, r: 1.4 }))] });
  let time = 0;

  return template.complete({
    tapTargets: [
      { id: hero.id, object: hero.object, pickObject: hero.object, hitArea: hero.hit, onTap: hero.onTap },
      // Tapping the prince plays the same moment: she holds him tighter.
      { id: 'prince', object: prince.root, pickObject: prince.root, hitArea: princeHit, onTap: hero.onTap },
      ...[ship.ship, ...planks].map(({ id, object, hit, onTap }) => ({ id, object, pickObject: object, hitArea: hit, onTap })),
      ...sea.tapTargets,
    ],
    music,
    update(dt) {
      time += dt;
      sea.update(dt);
      ship.update(dt, time);
      hero.update(dt, time);
      prince.update(time);
      for (const plank of planks) plank.update(dt, time);
      debris.update(dt);
    },
    reset() { time = 0; sea.reset(); ship.reset(); hero.reset(); for (const plank of planks) plank.reset(); },
  });
}
