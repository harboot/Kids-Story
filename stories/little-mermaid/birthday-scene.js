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
import { composeWatchPlan, createCues, restKey } from '../../core/story-watch.js';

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
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
// The prince on deck (ship space -0.6, 1.67, 0.55), his head about 1.4 higher.
const PRINCE = [L.ship.x - .6, 1.67 + 1.4, L.ship.z + .55];

// The opening's story actions, in step with the camera: she rises up through the
// water and breaks the surface with a flick of her tail, her sisters wave and dive,
// the first fireworks burst, the ship sails in full of lanterns, and the prince
// laughs and waves up at the sky.
export const BIRTHDAY_STEPS = Object.freeze({ rise: [.4, 2.8], flick: 2.9, sisters: 3.6, fireworks: [5, 5.8, 8.7], sail: [3.6, 7.4], sailFrom: -13, prince: 8, settle: 11 });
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

// Watch mode: the opening, then the prince and the fireworks (the story tap's), then
// her sisters and the dolphins join the birthday.
export const BIRTHDAY_WATCH = composeWatchPlan(27, [
  { keys: BIRTHDAY_INTRO.keys },
  { keys: [restKey(BIRTHDAY_POSE, 11.2)] },
  { at: 11.8, keys: PRINCE_CINEMATIC.keys, absolute: true },
  { keys: [
    { t: 21.4, look: [0, .6, 0], angle: .5, distance: 10, height: 3.6 },
    { t: 24.2, look: [L.hero.x, 1.1, L.hero.z], angle: L.hero.yaw, distance: 2.4, height: .6 },
  ], absolute: true },
]);

// Scene 3: the Little Mermaid's fifteenth birthday, at the surface for the first
// time. Reuses the mermaids (new surface and dive reactions) and core effects.
export function createBirthdayScene({ THREE, scene, audio, reducedMotion = () => false }) {
  // The camera stays in front of the ship as it turns.
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: BIRTHDAY_INTRO, ...BIRTHDAY_POSE, orbitGround: stayBefore(Math.PI, 4.4) });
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
  const shipRoot = ship.ship.root, sky = (dx, dy) => shipRoot.localToWorld(new THREE.Vector3(dx, dy, 0));

  // The opening: what the story text says happens, as the camera flies in.
  const B = BIRTHDAY_STEPS;
  let story = 0;
  const opening = {
    update(dt) {
      if (reducedMotion() && story < B.prince) story = B.prince;
      const before = story;
      story += dt;
      const passed = when => before < when && story >= when;
      // Up from under the water to the surface (the water hides her until then).
      const up = smooth((story - B.rise[0]) / (B.rise[1] - B.rise[0]));
      hero.travel.position.set(L.hero.x, -2.6 + (L.hero.y + 2.6) * up, L.hero.z);
      hero.travel.yaw = L.hero.yaw;
      hero.travel.weight = 1 - smooth((story - B.rise[1]) / .4);
      hero.travel.swim = (1 - up) * hero.travel.weight;
      // The ship sails in from the west.
      const u = smooth((story - B.sail[0]) / (B.sail[1] - B.sail[0]));
      shipRoot.position.x = B.sailFrom + (L.ship.x - B.sailFrom) * u;
      if (passed(B.flick)) hero.onTap(); // "surface": the tail flicks up in a splash
      if (passed(B.sisters)) for (const sister of sisters) sister.onTap();
      for (const [i, when] of B.fireworks.entries()) if (passed(when)) sea.burst(sky(i - 1, 9 + i));
      if (passed(B.prince)) ship.prince.onTap(); // he laughs and waves at the sky
      if (passed(B.settle)) { hero.reset(); for (const sister of sisters) sister.reset(); ship.reset(); } // taps start from the first reaction
    },
    reset() { story = 0; hero.travel.weight = hero.travel.swim = 0; shipRoot.position.x = L.ship.x; },
  };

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
    cinematic: () => (moment < 0 && story > B.settle ? PRINCE_CINEMATIC : null),
    onTap() { if (moment < 0 && story > B.settle) { moment = 0; return; } ship.prince.onTap(); },
  };

  const cues = createCues([
    [11.8, () => princeTarget.onTap()], // he waves up at the fireworks
    [20.3, () => { for (const figure of [...sisters, ...dolphins]) figure.onTap(); }],
    [24, () => hero.onTap()],
  ]);

  return Object.assign(template.complete({
    tapTargets: [hero, princeTarget, ...sisters, ...dolphins, ship.ship]
      .map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) }))
      .concat(sea.tapTargets),
    music: MUSIC.birthday,
    update(dt) {
      time += dt;
      opening.update(dt);
      princeMoment.update(dt);
      sea.update(dt);
      ship.update(dt, time);
      for (const figure of figures) figure.update(dt, time);
      distant.update(dt);
    },
    reset() { time = 0; sea.reset(); ship.reset(); for (const figure of figures) figure.reset(); opening.reset(); princeMoment.reset(); },
  }), { watch: { plan: BIRTHDAY_WATCH, ...cues } });
}
