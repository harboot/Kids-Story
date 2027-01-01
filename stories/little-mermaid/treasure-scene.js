import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createTreasureFilm } from './treasure-watch.js';
import { metadata } from './metadata.js';
import { createSeaFloor, SEA } from './sea-floor.js';
import { createFishSchool } from './swimmers.js';
import { createCrab, createStarfish } from './seabed-creatures.js';
import { createMermaid, MERMAIDS } from './mermaids.js';
import { createChest, createMirror, createMusicBox, createShipwreck, createSpoon } from './treasures.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { playPose } from './camera.js';
import { createTreasureFinish } from './treasure-finish.js';
import { createShadowClock } from '../../core/shadow-clock.js';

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

// Where she hovers to look at a treasure: just in front of it (toward the middle).
const beside = name => { const { x, z } = at(name), r = Math.hypot(x, z), k = (r - .95) / r; return [x * k, 1.75, z * k]; };
const HOME = [L.hero.x, L.hero.y, L.hero.z];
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

// Scene 2: the same sea floor (another layout, kept clear around the wreck and the
// treasures), the Little Mermaid wondering at the things from above, and a few of
// scene 1's creatures for life.
export function createTreasureScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, ...TREASURE_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { sun } = setupSceneLighting(THREE, scene, {
    sky: SEA.water, fog: [14, 44], fogColor: SEA.water,
    hemisphere: [0xc7efff, 0x2f6d6a, 2.05],
    sun: { color: 0xfff0db, intensity: 2.05, position: [-5, 12, 5] },
  });
  const sound = createStorySound(audio);
  const clear = [
    { x: L.wreck.x, z: L.wreck.z, r: 3.4 },
    ...['spoon', 'mirror', 'musicBox', 'chest', 'crab', 'starfish'].map(name => ({ ...at(name), r: 1.2 })),
  ];
  const sea = createSeaFloor({ THREE, scene, kit, sound, reducedMotion }, { seed: 21, clear, pilot: true });
  const sparkles = createSparkles(THREE, scene, { count: 64 });
  const context = { THREE, scene, kit, sea, bubbles: sea.bubbles, sparkles, sound, reducedMotion, finish: createTreasureFinish(THREE) };
  const hero = createMermaid(context, { ...MERMAIDS[0], ...L.hero }, { reaction: 'wonder', pilot: true });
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
  // The same bounded moving-shadow approach as Scene 1, with the key objects
  // also casting on the sand. Skip tiny decorative parts and translucent effects.
  scene.getObjectByName('Sea floor').receiveShadow = true;
  const casters = new Set([hero.root, ...things.slice(0, 5).map(item => item.root)]);
  scene.traverse(node => {
    if (!node.isMesh) return;
    let owner = node;
    while (owner && !casters.has(owner)) owner = owner.parent;
    node.castShadow = Boolean(owner && node.material?.visible !== false && !node.material?.transparent);
  });
  sun.castShadow = true;
  sun.shadow.mapSize.set(512, 512);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: .5, far: 28 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -.0003;
  sun.shadow.normalBias = .035;
  sun.shadow.intensity = .42;
  const shadows = createShadowClock(scene, sun);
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
    cinematic: () => (dance < 0 ? MUSIC_CINEMATIC : null),
    onTap() {
      if (dance < 0) { dance = 0; sound('swimOn'); return; }
      treasure.musicBox.onTap(); // during her dance: it plays again
    },
  };
  const targets = [hero, ...things.map(t => (t === treasure.musicBox ? boxTarget : t))];
  const film = createTreasureFilm({ THREE, hero, spoon: treasure.spoon, mirror: treasure.mirror, musicBox: treasure.musicBox,
    sparkles, sea, sound, passersby: [thing('clownfish').root, thing('blue-tang').root], spots: { spoon: at('spoon'), mirror: at('mirror'), musicBox: at('musicBox') } });

  return Object.assign(template.complete({
    tapTargets: targets.map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) }))
      .concat(sea.tapTargets),
    music: MUSIC.treasures,
    update(dt) {
      time += dt;
      dancing.update(dt);
      sea.update(dt);
      sparkles.update(dt);
      hero.update(dt, time);
      for (const thing of things) thing.update(dt, time);
      shadows.update(dt);
    },
    reset() {
      time = 0; shadows.reset(); sea.reset(); sparkles.clear(); hero.reset(); dancing.reset();
      for (const thing of things) thing.reset();
      film.reset();
    },
  }), { watch: film, puzzlePieces: Object.fromEntries([['hero', hero.root], ...things.map(item => [item.id, item.id === 'clownfish' || item.id === 'blue-tang' ? item.object : item.root])]) });
}
