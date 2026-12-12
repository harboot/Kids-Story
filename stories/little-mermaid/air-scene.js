import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { metadata } from './metadata.js';
import { createNightSea, DAWN } from './night-sea.js';
import { createShip } from './ship.js';
import { createDistantDolphins, createDolphin } from './dolphins.js';
import { createMermaid, MERMAIDS } from './mermaids.js';
import { cloudMaterial, createCloud, createCloudRing, createFoam, createGulls, createRainbow, createSkyMermaid, createSpiritPair, SPIRIT_LOOKS } from './sky-spirits.js';
import { createStorySound, music } from './audio.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'air');

// Where things are in scene 10, a diorama in two layers: below, the sea at sunrise
// (water line y = 0) with her sisters; above, the clouds where she floats as a
// daughter of the air. The foam's lights rise from the sea to her cloud.
export const AIR_LAYOUT = Object.freeze({
  hero: { x: 0, y: 3.35, z: -1.8, yaw: 0 },
  clouds: [
    { id: 'cloud-1', x: 0, y: 3.1, z: -1.8, size: 1.5, seed: 3 }, // her cloud
    { id: 'cloud-2', x: -4.8, y: 2.5, z: -3, size: 1.2, seed: 5 },
    { id: 'cloud-3', x: 5, y: 2.9, z: -2.6, size: 1.2, seed: 8 },
    { id: 'cloud-4', x: -2.8, y: 5.8, z: -5.5, size: 1, seed: 11 },
    { id: 'cloud-5', x: 3.4, y: 6.3, z: -6.5, size: .9, seed: 13 },
    { id: 'cloud-6', x: -6.5, y: 4.6, z: 3.5, size: 1, seed: 17 },
    { id: 'cloud-7', x: 6.2, y: 5, z: 4, size: 1, seed: 19 },
  ],
  pairs: [{ id: 'air-spirits-1', cloud: 1, looks: [0, 1], phase: 0 }, { id: 'air-spirits-2', cloud: 2, looks: [2, 3], phase: 2 }],
  sisters: [{ x: -3.6, y: .2, z: 3.3, yaw: .5, height: 1.42 }, { x: 3.4, y: .2, z: 3.7, yaw: -.5, height: 1.45 }], // a little smaller: she is the largest
  foam: { x: 1.4, z: 1.6 },
  rainbow: { x: 9, z: -16, radius: 8.5 },
  ship: { x: 13, z: -9, yaw: -1.2 },
  dolphins: [
    { id: 'dolphin-1', radius: 1.8, speed: .45, phase: 0, center: { x: -5.6, z: 6 }, size: .62 },
    { id: 'dolphin-2', radius: 1.8, speed: -.5, phase: 2, color: 0x6f93b5, center: { x: 6, z: 6.4 }, size: .62 },
  ],
  distantDolphins: [{ x: -14, z: -18, heading: .5, delay: .5 }, { x: 17, z: 12, heading: 2.5, delay: 2.2 }, { x: -18, z: 9, heading: -.3, delay: 3.4 }],
});
const L = AIR_LAYOUT;
const top = { x: L.hero.x, y: L.hero.y - .3, z: L.hero.z + .2 };

/**
 * The 10-second opening cinematic follows the story text: the sun rising over the
 * sea, her sisters come up from the waves to say goodbye, the foam where she dived
 * in, then up with its sparkling lights to the clouds, where she is now a daughter
 * of the air.
 */
export const AIR_INTRO = Object.freeze({
  duration: 10,
  keys: Object.freeze([
    { t: 0, look: [-8, 1.6, -16], angle: .35, distance: 22, height: .3 }, // from the front, across the sea to the sunrise
    { t: 2.2, look: [L.sisters[0].x, 1, L.sisters[0].z], angle: .2, distance: 3.2, height: .9 },
    { t: 4.3, look: [L.foam.x, .5, L.foam.z], angle: .3, distance: 3.6, height: 1.5 },
    { t: 6.3, look: [(L.foam.x + top.x) / 2, 2, (L.foam.z + top.z) / 2], angle: .15, distance: 4.4, height: .6 },
    { t: 8.3, look: [L.hero.x, L.hero.y + 1.4, L.hero.z], angle: 0, distance: 2.7, height: .2 },
  ]),
});

// Scene 10: the end of the story. Reuses scene 3's sea (in its dawn colours, with
// the sun in place of the moon), the sisters, the ship and the dolphins.
export function createAirScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: AIR_INTRO, position: [0, 4.8, 10.5], target: [0, 1.8, 0] });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: DAWN.sky, fog: [28, 85], fogColor: DAWN.fog,
    hemisphere: [0xffe2cc, 0x3a3a5a, 1.7],
    sun: { color: 0xffd2a0, intensity: 1.3, position: [-6, 12, 10] },
  });
  const sound = createStorySound(audio);
  const sea = createNightSea({ THREE, scene, kit, sound, reducedMotion }, { dawn: true });
  const context = { THREE, scene, kit, sea, bubbles: sea.bubbles, splash: sea.splash, sparkles: sea.sparkles, sound, reducedMotion };
  const material = cloudMaterial(THREE);
  const clouds = L.clouds.map(c => createCloud(context, { ...c, material }));
  createCloudRing(context, { material });
  const hero = createSkyMermaid({ ...context, scene: clouds[0].root }, { ...L.hero, x: 0, y: L.hero.y - L.clouds[0].y, z: 0 });
  const pairs = L.pairs.map(({ id, cloud, looks, phase }) => createSpiritPair({ ...context, scene: clouds[cloud].root },
    { id, x: 0, y: .25, z: 0, looks: looks.map(i => SPIRIT_LOOKS[i]), phase }));
  const sisters = L.sisters.map((spot, i) => {
    const sister = createMermaid(context, { ...MERMAIDS[i + 1], ...spot }, { reaction: 'farewell', water: 0 });
    const tap = sister.onTap, head = new THREE.Vector3();
    sister.onTap = () => { // goodbye: little pink sparkles float up toward the sky
      tap();
      sister.character.joints.get('head').getWorldPosition(head);
      sea.sparkles.emit({ x: head.x, y: head.y + .3, z: head.z }, { amount: 8, spread: .5, speed: .7, size: .1, life: 1.6, tint: 0xff9ec4 });
    };
    return sister;
  });
  const foam = createFoam(context, { ...L.foam, top });
  const rainbow = createRainbow(context, L.rainbow);
  const ship = createShip(context, { ...L.ship, prince: false });
  const dolphins = L.dolphins.map(d => createDolphin(context, d));
  const distant = createDistantDolphins(context, L.distantDolphins);
  const gulls = createGulls(context);
  const figures = [hero, ...pairs, ...sisters, ...dolphins];
  let time = 0;

  return template.complete({
    tapTargets: [hero, ...pairs, ...sisters, ...dolphins, foam, rainbow, ...clouds, ship.ship]
      .map(({ id, object, hit, onTap }) => ({ id, object, pickObject: object, hitArea: hit, onTap }))
      .concat(sea.tapTargets),
    music,
    update(dt) {
      time += dt;
      sea.update(dt);
      ship.update(dt, time);
      for (const cloud of clouds) cloud.update(dt);
      for (const figure of figures) figure.update(dt, time);
      foam.update(dt);
      rainbow.update(dt);
      distant.update(dt);
      gulls.update(dt);
    },
    reset() { time = 0; sea.reset(); ship.reset(); foam.reset(); rainbow.reset(); for (const cloud of clouds) cloud.reset(); for (const figure of figures) figure.reset(); },
  });
}
