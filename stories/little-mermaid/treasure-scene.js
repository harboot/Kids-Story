import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { composeWatchPlan, createCues, restKey } from '../../core/story-watch.js';
import { metadata } from './metadata.js';
import { createSeaFloor, SEA } from './sea-floor.js';
import { createFishSchool } from './swimmers.js';
import { createCrab, createStarfish } from './seabed-creatures.js';
import { createMermaid, MERMAIDS } from './mermaids.js';
import { createChest, createMirror, createMusicBox, createShipwreck, createSpoon } from './treasures.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { playPose } from './camera.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'treasures');
const polar = (r, a) => ({ x: Math.sin(a) * r, z: Math.cos(a) * r });
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));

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

export const TREASURE_POSE = playPose();

/**
 * The 10-second opening cinematic follows the story text: down from the world
 * above onto the little shipwreck, then past each treasure in the order the text
 * names them (spoon, mirror, music box), and finally the Little Mermaid's
 * wondering face ("Who made these?") before settling on the normal view.
 */
export const TREASURE_INTRO = Object.freeze({
  duration: 10,
  keys: Object.freeze([
    { t: 0, look: [L.wreck.x, .8, L.wreck.z], angle: 3, distance: 2.5, height: 9 },
    { t: 2, look: [L.wreck.x, 1.2, L.wreck.z], angle: 2.7, distance: 4.4, height: 1.8 },
    { t: 3.6, look: lookAt('spoon', .4), angle: L.spoon.a, distance: 2.4, height: 1.1 },
    { t: 5.1, look: lookAt('mirror', 1.1), angle: L.mirror.a, distance: 2.6, height: .7 },
    { t: 6.6, look: lookAt('musicBox', .7), angle: L.musicBox.a + .1, distance: 2.6, height: 1 },
    { t: 8, look: [L.hero.x, 2.7, L.hero.z], angle: 0, distance: 2.4, height: .3 },
  ]),
});

// Where she hovers to look at a treasure: just in front of it (toward the middle).
const beside = name => { const { x, z } = at(name), r = Math.hypot(x, z), k = (r - .95) / r; return [x * k, 1.75, z * k]; };
const HOME = [L.hero.x, L.hero.y, L.hero.z];
// The opening's story actions, in step with the camera: she swims out of the wreck,
// stops at the spoon (it floats up glittering), the mirror (it flashes her own light
// back) and the music box (it opens and plays), then swims back and wonders "Who
// made these?". Each stop: [arrive, leave, treasure, when it reacts].
export const TREASURE_STEPS = Object.freeze({
  from: [L.wreck.x, 2.4, L.wreck.z + 1.6],
  stops: Object.freeze([[3.1, 4.3, 'spoon', 3.4], [4.7, 5.8, 'mirror', 4.9], [6.2, 7.3, 'musicBox', 6.4]]),
  home: 7.9, wonder: 8.1, settle: 10.6,
});
// The story tap on the music box: she swims to it, it opens and plays, she twirls
// slowly beside it to the tune, then swims home (MUSIC_CINEMATIC circles the box).
export const MUSIC_DANCE = Object.freeze({ arrive: 1.4, open: 1.6, twirl: [2.1, 5.3], leave: 5.6, home: 6.8 });
const BOX = at('musicBox');
export const MUSIC_CINEMATIC = Object.freeze({
  duration: 7.6, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1.4, look: [BOX.x * .8, 1.4, BOX.z * .8], angle: L.musicBox.a + .5, distance: 3.6, height: 1 },
    { t: 3, look: [BOX.x * .8, 1.5, BOX.z * .8], angle: L.musicBox.a + 1.8, distance: 3.4, height: .9 },
    { t: 4.6, look: [BOX.x * .8, 1.5, BOX.z * .8], angle: L.musicBox.a + 3.1, distance: 3.4, height: 1.1 },
    { t: 6, look: [BOX.x * .8, 1.6, BOX.z * .8], angle: L.musicBox.a + 4.4, distance: 3.8, height: 1.2 },
  ]),
});

// Watch mode: the opening, then she dances to the music box (the story tap's), finds
// the old chest and wonders about it all.
const CHEST = at('chest');
export const TREASURE_WATCH = composeWatchPlan(27, [
  { keys: TREASURE_INTRO.keys },
  { keys: [restKey(TREASURE_POSE, 10.8)] },
  { at: 11.5, keys: MUSIC_CINEMATIC.keys, absolute: true },
  { keys: [
    { t: 20.4, look: [CHEST.x * .9, .8, CHEST.z * .9], angle: L.chest.a, distance: 3.6, height: 1.6 },
    { t: 24, look: [L.hero.x, 2.6, L.hero.z], angle: 0, distance: 2.8, height: .4 },
  ], absolute: true },
]);

// Scene 2: the same sea floor (another layout, kept clear around the wreck and the
// treasures), the Little Mermaid wondering at the things from above, and a few of
// scene 1's creatures for life.
export function createTreasureScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: TREASURE_INTRO, ...TREASURE_POSE });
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
    createFishSchool(context, { id: 'blue-tang', kind: 'tang', count: 3, radius: 5.6, height: 2.6, speed: -.7, phase: 2, scale: 1.3 }),
  ];
  const thing = id => things.find(t => t.id === id);
  const treasure = { spoon: thing('spoon'), mirror: thing('mirror'), musicBox: thing('music-box') };
  let time = 0;
  const tv = hero.travel, point = new THREE.Vector3();
  // Moves her from a to b over [t0, t1] (smoothly), facing where she goes, or `face` when still.
  const glide = (t, t0, t1, a, b, face) => {
    const u = smooth((t - t0) / (t1 - t0));
    tv.position.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u);
    const moving = u > 0 && u < 1, dx = b[0] - a[0], dz = b[2] - a[2];
    tv.yaw = moving && Math.hypot(dx, dz) > .1 ? Math.atan2(dx, dz) : face;
    tv.swim = Math.sin(Math.PI * u) * .9;
  };
  const faceOf = (spot, name) => { const { x, z } = at(name); return Math.atan2(x - spot[0], z - spot[2]); };

  // The opening: she visits the treasures in the order of the text.
  const T = TREASURE_STEPS;
  let story = 0;
  const opening = {
    update(dt) {
      if (reducedMotion() && story < T.home) story = T.home;
      const before = story;
      story += dt;
      const passed = when => before < when && story >= when;
      if (story < T.home + .6) {
        let from = T.from, leaveAt = 0, done = false;
        for (const [arrive, leave, name] of T.stops) {
          const spot = beside(name);
          if (story < arrive) { glide(story, leaveAt, arrive, from, spot, faceOf(spot, name)); done = true; break; }
          if (story < leave) { glide(1, 0, 1, spot, spot, faceOf(spot, name)); tv.swim = 0; done = true; break; }
          from = spot; leaveAt = leave;
        }
        if (!done) glide(story, leaveAt, T.home, from, HOME, L.hero.yaw);
        tv.weight = 1 - smooth((story - T.home) / .6);
      }
      for (const [, , name, when] of T.stops) if (passed(when)) treasure[name].onTap();
      if (passed(T.wonder)) hero.onTap();
      if (passed(T.settle)) { hero.reset(); for (const t of Object.values(treasure)) t.reset(); } // their next taps start from the first reaction
    },
    reset() { story = 0; tv.weight = tv.swim = 0; },
  };

  // The story tap on the music box (MUSIC_CINEMATIC).
  const M = MUSIC_DANCE, spot = beside('musicBox');
  let dance = -1, twirl = 0;
  const dancing = {
    update(dt) {
      if (dance < 0) return;
      const before = dance;
      dance += dt;
      if (dance < M.leave) glide(dance, 0, M.arrive, HOME, spot, faceOf(spot, 'musicBox'));
      else glide(dance, M.leave, M.home, spot, HOME, L.hero.yaw);
      // A slow twirl to the tune (eased in and out, so she never snaps round).
      const k = hold(dance, M.twirl[0], M.twirl[1], .5);
      twirl += dt * 1.6 * k;
      if (dance >= M.arrive && dance < M.leave) tv.yaw = faceOf(spot, 'musicBox') + twirl;
      tv.weight = hold(dance, 0, M.home, .45);
      if (before < M.open && dance >= M.open) treasure.musicBox.onTap();
      if (before < M.twirl[0] && dance >= M.twirl[0]) sparkles.emit(hero.root.getWorldPosition(point), { amount: 10, spread: .8, tint: 0xffe08a });
      if (dance > M.home + .5) { dance = -1; tv.weight = tv.swim = 0; twirl = 0; }
    },
    reset() { dance = -1; twirl = 0; },
  };
  const boxTarget = {
    ...treasure.musicBox,
    cinematic: () => (dance < 0 && story > T.settle ? MUSIC_CINEMATIC : null),
    onTap() {
      if (dance < 0 && story > T.settle) { dance = 0; sound('swimOn'); return; }
      treasure.musicBox.onTap(); // during the opening or her dance: it plays again
    },
  };
  const targets = [hero, ...things.map(t => (t === treasure.musicBox ? boxTarget : t))];
  const cues = createCues([
    [11.5, () => boxTarget.onTap()], // the dance beside the music box
    [20.2, () => thing('chest').onTap()],
    [23.6, () => hero.onTap()],
  ]);

  return Object.assign(template.complete({
    tapTargets: targets.map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) }))
      .concat(sea.tapTargets),
    music: MUSIC.treasures,
    update(dt) {
      time += dt;
      opening.update(dt);
      dancing.update(dt);
      sea.update(dt);
      sparkles.update(dt);
      hero.update(dt, time);
      for (const thing of things) thing.update(dt, time);
    },
    reset() {
      time = 0; sea.reset(); sparkles.clear(); hero.reset(); opening.reset(); dancing.reset();
      for (const thing of things) thing.reset();
    },
  }), { watch: { plan: TREASURE_WATCH, ...cues } });
}
