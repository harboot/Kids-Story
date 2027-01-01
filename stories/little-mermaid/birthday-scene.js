import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { metadata } from './metadata.js';
import { createNightSea, NIGHT } from './night-sea.js';
import { createShip } from './ship.js';
import { createDistantDolphins, createDolphin } from './dolphins.js';
import { createMermaid, MERMAIDS } from './mermaids.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { playPose, stayBefore } from './camera.js';
import { createBirthdayFilm } from './birthday-watch.js';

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
    { id: 'dolphin-4', radius: 1.6, speed: -.6, phase: 4, color: 0x58789a, center: { x: 3.6, z: -2.4 } },
  ],
  // Far out beyond the camera, leaping on their own.
  distantDolphins: [
    { x: -12, z: -20, heading: .6, delay: 0 }, { x: -10, z: -21.5, heading: .6, delay: .5 },
    { x: 16, z: -14, heading: -1.9, delay: 1.8 }, { x: 18, z: 12, heading: 2.6, delay: 3 }, { x: -18, z: 10, heading: -.4, delay: 2.4 },
  ],
});
const L = BIRTHDAY_LAYOUT;
// The prince on deck (ship space -0.6, 1.67, 0.55), his head about 1.4 higher.
const PRINCE = [L.ship.x - .6, 1.67 + 1.4, L.ship.z + .55];

// The story tap on the prince: seen from where she is, low in the water, he waves up
// at the fireworks; then a close look at her face, full of wonder.
const toHero = Math.atan2(L.hero.x - PRINCE[0], L.hero.z - PRINCE[2]), heroDistance = Math.hypot(L.hero.x - PRINCE[0], L.hero.z - PRINCE[2]);
export const PRINCE_CINEMATIC = Object.freeze({
  duration: 8, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1.2, look: PRINCE, angle: toHero, distance: heroDistance + .6, height: -.7 },
    { t: 3.2, look: [PRINCE[0], PRINCE[1] + 1.5, PRINCE[2]], angle: toHero + .12, distance: heroDistance + .4, height: -1.7 },
    { t: 5.3, look: [L.hero.x, 1, L.hero.z], angle: L.hero.yaw + .25, distance: 1.9, height: .5 },
    { t: 6.7, look: [L.hero.x, 1.05, L.hero.z], angle: L.hero.yaw - .1, distance: 2, height: .5 },
  ]),
});
export const PRINCE_MOMENT = Object.freeze({ wave: .9, fireworks: [1.6, 2.5, 3.4], wonder: 5 });

export const BIRTHDAY_POSE = playPose();

// Scene 3: the Little Mermaid's fifteenth birthday, at the surface for the first
// time. Reuses the mermaids (new surface and dive reactions) and core effects.
export function createBirthdayScene({ THREE, scene, audio, reducedMotion = () => false }) {
  // The camera stays in front of the ship as it turns.
  const template = createStoryScene({ ...SCENE, renderScene: scene, ...BIRTHDAY_POSE, orbitGround: stayBefore(Math.PI, 4.4) });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: NIGHT.sky, fog: [22, 70], fogColor: NIGHT.fog,
    hemisphere: [0x8fa8e0, 0x0c1a33, 1.5],
    sun: { color: 0xd6e4ff, intensity: 1.1, position: [-10, 14, -12] },
  });
  const sound = createStorySound(audio);
  const sea = createNightSea({ THREE, scene, kit, sound, reducedMotion }, { pilot: true });
  const context = { THREE, scene, kit, sea, bubbles: sea.bubbles, splash: sea.splash, sparkles: sea.sparkles, burst: sea.burst, sound, reducedMotion };
  const hero = createMermaid(context, { ...MERMAIDS[0], ...L.hero }, { reaction: 'surface', water: 0, pilot: true });
  const sisters = L.sisters.map((spot, i) => createMermaid(context, { ...MERMAIDS[i + 1], ...spot }, { reaction: 'waveDive', water: 0, pilot: true }));
  const ship = createShip(context, { ...L.ship, pilot: true });
  const dolphins = L.dolphins.map(d => createDolphin(context, d));
  const distant = createDistantDolphins(context, L.distantDolphins);
  const figures = [hero, ...sisters, ...dolphins];
  let time = 0;
  const shipRoot = ship.ship.root, sky = (dx, dy) => shipRoot.localToWorld(new THREE.Vector3(dx, dy, 0));

  // The story tap on the prince (PRINCE_CINEMATIC).
  const PM = PRINCE_MOMENT;
  let moment = -1;
  const princeMoment = {
    update(dt) {
      if (moment < 0) return;
      const before = moment;
      moment += dt;
      const passed = when => before < when && moment >= when;
      if (passed(PM.wave)) ship.prince.onTap();
      for (const [i, when] of PM.fireworks.entries()) if (passed(when)) sea.burst(sky(i - 1, 9 + (i % 2) * 2));
      if (passed(PM.wonder)) hero.onTap();
      if (moment > PRINCE_CINEMATIC.duration) moment = -1;
    },
    reset() { moment = -1; },
  };
  const princeTarget = {
    ...ship.prince,
    cinematic: () => (moment < 0 ? PRINCE_CINEMATIC : null),
    onTap() { if (moment < 0) { moment = 0; return; } ship.prince.onTap(); },
  };

  const film = createBirthdayFilm({ hero, sisters, dolphins, ship, sea, sound, layout: L, prince: PRINCE });

  return Object.assign(template.complete({
    tapTargets: [hero, princeTarget, ...sisters, ...dolphins, ship.ship]
      .map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) }))
      .concat(sea.tapTargets),
    music: MUSIC.birthday,
    update(dt) {
      time += dt;
      princeMoment.update(dt);
      sea.update(dt);
      ship.update(dt, time);
      for (const figure of figures) figure.update(dt, time);
      distant.update(dt);
    },
    reset() { time = 0; sea.reset(); ship.reset(); for (const figure of figures) figure.reset(); princeMoment.reset(); film.reset(); },
  }), { watch: film });
}
