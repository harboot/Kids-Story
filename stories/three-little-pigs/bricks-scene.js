import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createGroundMesh } from '../../core/terrain.js';
import { seededRandom } from '../../core/random.js';
import { smooth } from '../../core/math.js';
import { createPathMover } from '../../core/path-mover.js';
import { metadata } from './metadata.js';
import { createMusicNotes, createPig } from './characters.js';
import { createClouds, createHills, createMountains, createSkyDome } from './farm.js';
import { createGrassTufts, createRocks } from './meadow.js';
import { createFireflies, createLongShadows, createSunDisc } from './forest.js';
import { createBrickHouse, createBrickPile, createBuilderProps, createNightWoods, createOwl, createSheep, createStars, createTorch } from './bricks.js';
import { createStorySound, music } from './audio.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'bricks');
// Night on the hill: moonlight, stars, and warm torches round the building site.
export const NIGHT = Object.freeze({ sky: 0x23345e, horizon: 0x4a5e94, top: 0x121c44, fog: 0x2e3e68, grass: 0x5a7a4e, dark: 0x46663e, path: 0x8a7a62, moon: [10, 12, -14] });

// Where things are in scene 4. The brick house's door faces +Z; Penny works at
// the low, unfinished front-left wall; her brothers laugh in front.
export const BRICKS_LAYOUT = Object.freeze({
  house: { x: -.4, z: -5.2, torches: [{ x: -1.9, z: 3.9 }, { x: 1.9, z: 3.9 }, { x: 5, z: 1.4 }, { x: -5.4, z: -1.6 }] },
  penny: { x: -2.9, z: -1.6, yaw: 2.6, scale: 1.15, pedestal: .52 }, // the same size as her brothers, up on a stack of bricks
  pip: { x: 1.3, z: 1.9, yaw: -.45, scale: 1.15 },
  pod: { x: 2.5, z: 2.5, yaw: -.8, scale: 1.15 },
  pile: { x: 3.4, z: -.9, yaw: -.3 },
  props: { barrow: { x: -4.6, z: .3, yaw: .7 }, tub: { x: -1.2, z: .3, yaw: .3 }, sand: { x: 4.4, z: 1.6 } },
  torches: [{ x: -4.8, z: 2.8 }, { x: 5.6, z: -.4 }],
  owl: { x: -7.2, z: -1.4, yaw: .8 },
  sheep: { x: 5, z: 3.4, yaw: -.7 },
});
const L = BRICKS_LAYOUT;
/** The centre of the path up the hill to the door, at a given z. */
export const hillPathX = z => L.house.x + Math.sin(z * .4) * .5;
const onPath = (x, z) => z > L.house.z + 3 && Math.abs(x - hillPathX(z)) < .55;

const hold = (t, a, b, edge) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const WORK = [L.house.x - 2.3, 2.2, L.house.z + 2.8]; // where Penny lays her bricks (the low front wall at her end)

// The opening's story actions, in step with the camera (seconds): Penny lays brick
// after brick, the top courses of her wall growing one by one; her brothers stroll
// up the hill and stop to laugh ("You work too hard!"); she lifts her shovel high and
// smiles, and the owl hoots.
export const BRICKS_STEPS = Object.freeze({ lay: [2, 7.2], stroll: [4.4, 6.8], stagger: .3, laugh: 7.1, proud: 9.2, hoot: 9.8, settle: 12.4 });
export const BROTHERS_FROM = Object.freeze({ pip: { x: 3.2, z: 7.2 }, pod: { x: 4.4, z: 6.8 } });
const STROLLS = { pip: createPathMover([[BROTHERS_FROM.pip.x, 0, BROTHERS_FROM.pip.z], [L.pip.x, 0, L.pip.z]]), pod: createPathMover([[BROTHERS_FROM.pod.x, 0, BROTHERS_FROM.pod.z], [L.pod.x, 0, L.pod.z]]) };

// The story tap on Penny (every other tap): "one more row!" The top course comes off
// and she lays it again, brick by brick, the camera close along the wall.
export const ONE_MORE_ROW = Object.freeze({ off: [.1, .6], lay: [1, 4.8], end: 5.4 });
export const ROW_CINEMATIC = Object.freeze({
  duration: 6.2, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1.1, look: WORK, angle: .5, distance: 3.6, height: .8 },
    { t: 3.2, look: [WORK[0] - .4, WORK[1], WORK[2]], angle: -.4, distance: 3.4, height: .6 },
    { t: 4.9, look: [L.penny.x, 2.4, L.penny.z], angle: .3, distance: 3, height: .2 },
  ]),
});

/**
 * The 12-second opening cinematic follows the story text: down from the stars to
 * Penny laying her bricks in the torchlight, along the half-built walls and up the
 * tall chimney, round to her brothers laughing, then to Penny smiling with her
 * shovel held high.
 */
export const BRICKS_INTRO = Object.freeze({
  duration: 12,
  keys: Object.freeze([
    { t: 0, look: [0, 5, -5], angle: .2, distance: 11, height: 13 },
    { t: 2.6, look: WORK, angle: .45, distance: 4.2, height: 1 },
    { t: 5, look: [L.house.x + 4, 5.5, L.house.z - 1.3], angle: .7, distance: 7, height: 3 },
    { t: 7.4, look: [1.9, 1.1, 2.2], angle: -.3, distance: 4.2, height: 1.2 },
    { t: 9.6, look: [L.penny.x, 2.3, L.penny.z], angle: .5, distance: 4, height: .6 },
  ]),
});

/** The night colours of the hill (scene 4); scene 8 passes its own (a windy dusk). */
export const NIGHT_LAND = Object.freeze({
  palette: NIGHT, name: 'Night', stars: true, moon: NIGHT.moon,
  hills: [0x46664e, 0x52705a, 0x405e48], mountains: [0x46527a, 0x525e88, 0x404c72], snow: 0xdce4f6,
  clouds: { count: 10, seed: 37, color: 0x8a9ac8, emissive: 0x2a3458 }, tufts: [0x587a4a, 0x4a6a3e, 0x6a8a52],
});

/**
 * Penny's hill (scene 4, shared with scenes 7 and 8): ground with the path to the door and
 * trodden earth round the site (`land.keepOut(x, z)` keeps trees, tufts and rocks away), sky (stars and the moon at night), hills, mountains,
 * clouds, birch and poplar woods, grass tufts and rocks.
 */
export function buildBrickHill(ctx, land) {
  const { THREE, scene } = ctx, P = land.palette;
  const random = seededRandom(41);
  const grass = new THREE.Color(P.grass), dark = new THREE.Color(P.dark), dirt = new THREE.Color(P.path), site = new THREE.Color(land.site ?? 0x6a604e);
  scene.add(createGroundMesh(THREE, {
    size: [90, 90], segments: [100, 100], name: `${land.name} ground`,
    tint(x, z, color) {
      if (onPath(x, z)) return color.copy(dirt);
      if (Math.hypot((x - L.house.x) * .8, z - L.house.z) < 4.6) return color.copy(site).lerp(dark, .4); // trodden earth round the house
      return color.copy(grass).lerp(dark, .5 + .5 * Math.sin(x * .5) * Math.sin(z * .6));
    },
  }));
  createSkyDome(ctx, { horizon: P.horizon, sky: P.top, name: `${land.name} sky` });
  const stars = land.stars ? createStars(ctx, {}) : null;
  if (land.moon) createSunDisc(ctx, { direction: land.moon, size: 5, color: 0xfffbe8, halo: 0xb0c4f0 });
  createHills(ctx, { seed: 15, colors: land.hills });
  createMountains(ctx, { seed: 47, colors: land.mountains, snowColor: land.snow });
  const clouds = createClouds(ctx, land.clouds);
  const woods = createNightWoods(ctx, { count: 70, keepOut: land.keepOut });
  const busy = [{ x: L.house.x, z: L.house.z, r: 5.6 }, { ...L.pile, r: 1.6 }, { ...L.props.barrow, r: 1 }, { ...L.props.tub, r: .9 }, { ...L.props.sand, r: 1 }, ...(land.keepClear ?? [])];
  const blocked = (x, z) => onPath(x, z) || land.keepOut?.(x, z) || busy.some(c => Math.hypot(x - c.x, z - c.z) < c.r);
  createGrassTufts(ctx, { count: 800, size: 40, seed: 61, keepOut: blocked, colors: land.tufts });
  const rocks = [];
  for (let i = 0; i < 60; i++) { const x = (random() - .5) * 34, z = (random() - .5) * 34; if (!blocked(x, z) && Math.hypot(x, z) > 3) rocks.push({ x, z, s: .12 + random() * .32 }); }
  createRocks(ctx, { spots: rocks, seed: 71 });
  return { stars, clouds, woods, blocked };
}

// Scene 4: Penny is still building her brick house late at night, while her brothers laugh.
export function createBricksScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: BRICKS_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: NIGHT.sky, fog: [30, 105], fogColor: NIGHT.fog,
    hemisphere: [0x9aaae0, 0x3a3a50, 1.6], // a bright moonlit night: everything stays easy to see
    sun: { color: 0xd0dcff, intensity: 1.5, position: NIGHT.moon },
  });
  const sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 48 });
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const { stars, clouds, woods } = buildBrickHill(ctx, NIGHT_LAND);
  createBuilderProps(ctx, L.props);

  // Penny and her house, her brothers, the brick pile, torches and the night animals.
  const notes = createMusicNotes(THREE, scene);
  const house = createBrickHouse(ctx, L.house);
  const penny = createPig({ ...ctx, notes }, 'penny', { ...L.penny, build: true });
  const pip = createPig({ ...ctx, notes }, 'pip', { ...L.pip, laugh: true });
  const pod = createPig({ ...ctx, notes }, 'pod', { ...L.pod, laugh: true });
  const pile = createBrickPile(ctx, L.pile);
  const torches = L.torches.map(spot => createTorch(THREE, scene, spot));
  const owl = createOwl(ctx, L.owl);
  const sheep = createSheep(ctx, L.sheep);
  const fireflies = createFireflies(ctx, { count: 60, seed: 9, area: [[-12, 12], [-9, 9]] });
  createLongShadows(ctx, { sun: NIGHT.moon, opacity: .16, maxLength: 6, spots: [...woods.spots, { x: L.house.x, z: L.house.z, h: 3.6, w: 7 }] });
  const things = [penny, pip, pod, house, pile, owl, sheep];

  // A brick going in: a click, and a puff of mortar dust where it lands.
  const at = new THREE.Vector3();
  const laidSome = count => { if (count > 0) { sound('brickLay'); sparkles.emit(at.set(...WORK), { amount: 5, spread: .5, speed: .5, size: .06, life: .8, tint: 0xe8dcc8 }); } };

  // The opening: what the story text says happens, played as the camera flies in.
  const S = BRICKS_STEPS;
  let story = 0;
  const opening = {
    update(dt) {
      if (reducedMotion() && story < S.settle) story = S.settle; // straight to the end: the wall laid, the brothers in front
      const before = story;
      story += dt;
      const passed = when => before < when && story >= when;
      if (before <= S.lay[1]) laidSome(house.setLaid((story - S.lay[0]) / (S.lay[1] - S.lay[0]))); // brick after brick (then the story tap may lay them)
      for (const [i, brother] of [pip, pod].entries()) {
        const start = S.stroll[0] + i * S.stagger, end = S.stroll[1] + i * S.stagger;
        const u = smooth((story - start) / (end - start)), { position, yaw } = STROLLS[brother.id].progress(u);
        Object.assign(brother.travel, { x: position[0], z: position[2], yaw, walk: hold(story, start, end - .2, .35), weight: 1 - smooth((story - end) / .6) });
      }
      if (passed(S.laugh)) { for (const brother of [pip, pod]) if (!brother.busy) brother.onTap(); } // "You work too hard!"
      if (passed(S.lay[0] + .1) && !penny.busy) penny.onTap(); // she bends to lay a brick
      if (passed(S.proud) && !penny.busy) penny.onTap(); // then her second reaction: the shovel held high, smiling
      if (passed(S.hoot) && !owl.busy) owl.onTap();
      if (passed(S.settle)) for (const thing of [penny, pip, pod, owl]) if (!thing.busy) thing.reset(); // their next taps start from the first reaction again
    },
    reset() { story = 0; house.setLaid(0); for (const brother of [pip, pod]) brother.travel.weight = brother.travel.walk = 0; },
  };

  // The story tap on Penny (every other tap): one more row, with a camera moment.
  let row = -1, rowNext = true;
  const rowCourse = () => 1 - Math.ceil(house.bricks / 2) / house.bricks; // the top course of the bricks she lays
  const laying = {
    update(dt) {
      if (row < 0) return;
      row += dt;
      const R = ONE_MORE_ROW, off = smooth((row - R.off[0]) / (R.off[1] - R.off[0])), on = (row - R.lay[0]) / (R.lay[1] - R.lay[0]);
      const top = rowCourse();
      laidSome(house.setLaid(row < R.lay[0] ? 1 - (1 - top) * off : top + (1 - top) * Math.max(0, Math.min(1, on))));
      if (row > R.end) { row = -1; house.setLaid(1); }
    },
    reset() { row = -1; rowNext = true; },
  };
  const ready = () => story > S.settle && row < 0;
  const pennyTarget = {
    ...penny,
    cinematic: () => (rowNext && ready() ? ROW_CINEMATIC : null),
    onTap() {
      if (rowNext && ready()) { row = 0; rowNext = false; if (!penny.busy) penny.onTap(); return; } // she bends to lay a brick
      if (row < 0) rowNext = true;
      penny.onTap();
    },
  };

  return template.complete({
    tapTargets: things.map(thing => (thing === penny ? pennyTarget : thing)).map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music,
    update(dt) {
      opening.update(dt);
      laying.update(dt);
      const calm = reducedMotion() ? .4 : 1;
      for (const thing of things) thing.update(dt);
      for (const torch of torches) torch.update(dt, 0, calm);
      notes.update(dt);
      stars.update(dt);
      clouds.update(dt);
      fireflies.update(dt);
      sparkles.update(dt);
    },
    reset() { notes.clear(); sparkles.clear(); for (const thing of things) thing.reset(); opening.reset(); laying.reset(); },
  });
}
