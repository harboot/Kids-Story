import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { metadata } from './metadata.js';
import { createNightSea, DAWN } from './night-sea.js';
import { createShip } from './ship.js';
import { createDistantDolphins, createDolphin } from './dolphins.js';
import { createMermaid, MERMAIDS } from './mermaids.js';
import { cloudMaterial, createCloud, createCloudRing, createFoam, createGulls, createRainbow, createSkyMermaid, createSpiritPair, SPIRIT_LOOKS } from './sky-spirits.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { playPose } from './camera.js';
import { createAirFilm } from './air-watch.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'air');

// Where things are in scene 10, a diorama in two layers: below, the sea at sunrise
// (water line y = 0) with her sisters; above, the clouds where she floats as a
// daughter of the air. The foam's lights rise from the sea to her cloud.
export const AIR_LAYOUT = Object.freeze({
  hero: { x: 0, y: 3.35, z: -1.8, yaw: 0 },
  clouds: [
    { id: 'cloud-1', x: 0, y: 3.1, z: -1.8, size: 1.5, seed: 3 }, // her cloud
    { id: 'cloud-2', x: -4.4, y: 2.5, z: -2.6, size: 1.1, seed: 5 },
    { id: 'cloud-3', x: 4.2, y: 2.9, z: -2.2, size: 1.1, seed: 8 },
    { id: 'cloud-4', x: -6.2, y: 9.5, z: -12, size: 1.8, seed: 11 },
    { id: 'cloud-5', x: 6.6, y: 10.5, z: -12.5, size: 1.7, seed: 13 },
    { id: 'cloud-6', x: -14.6, y: 8, z: 8, size: 1.8, seed: 17 },
    { id: 'cloud-7', x: 14.2, y: 8.6, z: 9, size: 1.8, seed: 19 },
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


// The story tap on the foam: its lights rise again and the camera goes up with
// them to her cloud, where she twirls.
export const FOAM_MOMENT = Object.freeze({ spin: 5 });
export const FOAM_CINEMATIC = Object.freeze({
  duration: 8, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1, look: [L.foam.x, .6, L.foam.z], angle: .3, distance: 3.8, height: 1.3 },
    { t: 3, look: [(L.foam.x + top.x) / 2, 1.8, (L.foam.z + top.z) / 2], angle: .2, distance: 4.4, height: .6 },
    { t: 4.8, look: [top.x, top.y + .8, top.z], angle: .1, distance: 3.6, height: .4 },
    { t: 6.4, look: [L.hero.x, L.hero.y + 1.4, L.hero.z], angle: -.2, distance: 2.8, height: .2 },
  ]),
});

export const AIR_POSE = playPose({ position: [0, 4.8, 10.5], target: [0, 1.8, 0] });

// Scene 10: the end of the story. Reuses scene 3's sea (in its dawn colours, with
// the sun in place of the moon), the sisters, the ship and the dolphins.
export function createAirScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, ...AIR_POSE });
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

  // Watch mode's film (air-watch.js).
  const film = createAirFilm({ hero, sisters, pairs, rainbow, foam, splash: sea.splash, sparkles: sea.sparkles, sound, layout: L, top });

  // The story tap on the foam (FOAM_CINEMATIC).
  let moment = -1;
  const foamMoment = {
    update(dt) {
      if (moment < 0) return;
      const before = moment;
      moment += dt;
      if (before < FOAM_MOMENT.spin && moment >= FOAM_MOMENT.spin && !hero.busy) hero.onTap();
      if (moment > FOAM_CINEMATIC.duration) { moment = -1; if (!hero.busy) hero.reset(); }
    },
    reset() { moment = -1; },
  };
  const foamTarget = {
    ...foam,
    cinematic: () => (moment < 0 ? FOAM_CINEMATIC : null),
    onTap() { if (moment < 0) moment = 0; foam.onTap(); },
  };

  return Object.assign(template.complete({
    tapTargets: [hero, ...pairs, ...sisters, ...dolphins, foamTarget, rainbow, ...clouds, ship.ship]
      .map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) }))
      .concat(sea.tapTargets),
    music: MUSIC.air,
    update(dt) {
      time += dt;
      sea.update(dt);
      foamMoment.update(dt);
      ship.update(dt, time);
      for (const cloud of clouds) cloud.update(dt);
      for (const figure of figures) figure.update(dt, time);
      foam.update(dt);
      rainbow.update(dt);
      distant.update(dt);
      gulls.update(dt);
    },
    reset() { time = 0; sea.reset(); ship.reset(); foam.reset(); rainbow.reset(); for (const cloud of clouds) cloud.reset(); for (const figure of figures) figure.reset(); foamMoment.reset(); film.reset(); },
  }), { watch: film });
}
