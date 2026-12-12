import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { metadata } from './metadata.js';
import { createNightSea, NIGHT } from './night-sea.js';
import { createShip } from './ship.js';
import { createDistantDolphins, createDolphin } from './dolphins.js';
import { createMermaid, MERMAIDS } from './mermaids.js';
import { createStorySound, music } from './audio.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'birthday');

// Where things are in scene 3 (the sea surface at night). The water line is y = 0.
export const BIRTHDAY_LAYOUT = Object.freeze({
  hero: { x: 2.2, y: .25, z: 1.8, yaw: -1.9 }, // she looks toward the ship
  ship: { x: -1, z: -6.5, yaw: 0 },
  sisters: [{ x: -5.6, y: .2, z: -1.2, yaw: .9 }, { x: 5.9, y: .2, z: -2.8, yaw: -.8 }],
  dolphins: [
    { id: 'dolphin-1', radius: 5.2, speed: .5, phase: 0 },
    { id: 'dolphin-2', radius: 2, speed: -.5, phase: 2.6, color: 0x6f93b5, center: { x: 4.6, z: 3.6 } },
    { id: 'dolphin-3', radius: 2, speed: .55, phase: 1, color: 0x7a9cc0, center: { x: -4.2, z: 3.6 } },
    { id: 'dolphin-4', radius: 1.6, speed: -.6, phase: 4, color: 0x58789a, center: { x: 3.6, z: -4.8 } },
  ],
  // Far out beyond the camera, leaping on their own.
  distantDolphins: [
    { x: -12, z: -20, heading: .6, delay: 0 }, { x: -10, z: -21.5, heading: .6, delay: .5 },
    { x: 16, z: -14, heading: -1.9, delay: 1.8 }, { x: 18, z: 12, heading: 2.6, delay: 3 }, { x: -18, z: 10, heading: -.4, delay: 2.4 },
  ],
});
const L = BIRTHDAY_LAYOUT;

/**
 * The 10-second opening cinematic follows the story text: from high in the starry
 * sky down to the water as the Little Mermaid surfaces for the first time, a
 * close look at her face, then the big ship full of lanterns, and the young prince
 * laughing on the deck, before settling on the normal view.
 */
export const BIRTHDAY_INTRO = Object.freeze({
  duration: 10,
  keys: Object.freeze([
    { t: 0, look: [0, 0, 0], angle: .6, distance: 3, height: 20 },
    { t: 2.6, look: [L.hero.x, .9, L.hero.z], angle: 1, distance: 3.4, height: 1.4 },
    { t: 4.4, look: [L.hero.x, 1.3, L.hero.z], angle: -1.6, distance: 2.3, height: .5 },
    { t: 6.6, look: [L.ship.x, 2.6, L.ship.z], angle: .25, distance: 8.5, height: 3.5 },
    { t: 8.2, look: [L.ship.x + .2, 3.1, L.ship.z + .6], angle: .2, distance: 2.8, height: .3 },
  ]),
});

// Scene 3: the Little Mermaid's fifteenth birthday, at the surface for the first
// time. Reuses the mermaids (new surface and dive reactions) and core effects.
export function createBirthdayScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: BIRTHDAY_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: NIGHT.sky, fog: [22, 70], fogColor: NIGHT.fog,
    hemisphere: [0x8fa8e0, 0x0c1a33, 1.5],
    sun: { color: 0xd6e4ff, intensity: 1.1, position: [-10, 14, -12] },
  });
  const sound = createStorySound(audio);
  const sea = createNightSea({ THREE, scene, kit, sound, reducedMotion });
  const context = { THREE, scene, kit, sea, bubbles: sea.bubbles, splash: sea.splash, sparkles: sea.sparkles, burst: sea.burst, sound, reducedMotion };
  const hero = createMermaid(context, { ...MERMAIDS[0], ...L.hero }, { reaction: 'surface', water: 0 });
  const sisters = L.sisters.map((spot, i) => createMermaid(context, { ...MERMAIDS[i + 1], ...spot }, { reaction: 'waveDive', water: 0 }));
  const ship = createShip(context, L.ship);
  const dolphins = L.dolphins.map(d => createDolphin(context, d));
  const distant = createDistantDolphins(context, L.distantDolphins);
  const figures = [hero, ...sisters, ...dolphins];
  let time = 0;

  return template.complete({
    tapTargets: [hero, ship.prince, ...sisters, ...dolphins, ship.ship]
      .map(({ id, object, hit, onTap }) => ({ id, object, pickObject: object, hitArea: hit, onTap }))
      .concat(sea.tapTargets),
    music,
    update(dt) {
      time += dt;
      sea.update(dt);
      ship.update(dt, time);
      for (const figure of figures) figure.update(dt, time);
      distant.update(dt);
    },
    reset() { time = 0; sea.reset(); ship.reset(); for (const figure of figures) figure.reset(); },
  });
}
