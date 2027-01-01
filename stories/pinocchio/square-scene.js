import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox } from '../../core/story-scene.js';
import { addGroup } from '../../core/geometry.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createPathMover } from '../../core/path-mover.js';
import { createGroundMesh } from '../../core/terrain.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { seededRandom } from '../../core/random.js';
import { metadata } from './metadata.js';
import { createSquareFilm } from './square-watch.js';
import { mergeColoredParts } from './merge-parts.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { pinocchioPose } from './camera.js';
import { createChirp, createGeppetto, createMusicNotes, createPinocchio } from './characters.js';
import { createCoatPeg } from './workshop.js';
import { cypressGeometry } from './workshop-scene.js';
import { smooth, span, hold, turnToward } from '../../core/story-timeline.js';
import { createSunShadows } from './light.js';
import { createCloseUps } from './close-up.js';
import { createClothesStall, createFountain, createLaundry, createPuppetTent, createSchool, createSignpost, createSquareDecor, createTownHouses } from './village.js';
import { createDuckFamily, createGoatBaker, createGoosePostman, createHedgehogCart, createVillager } from './folk.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'square');
const TAU = Math.PI * 2;
// A fresh, sunny morning.
export const MORNING = Object.freeze({ grass: 0x9cc06a, dry: 0xc8c27a, cobble: 0xc8b8a0, cobbleDark: 0xa89880, sky: 0x7ab8f0, horizon: 0xdff0ff, fog: 0xe6f0f6 });
const facing = (x, z) => Math.atan2(-x, -z); // the yaw that looks at the square's centre

// Where things stand (world space). The square is round (cobbles out to r 16), with
// the town houses from r 18; the camera turns round Pinocchio on his step (camera.js).
export const SQUARE_LAYOUT = Object.freeze({
  square: 16.5,
  houses: { inner: 18, count: 26, gaps: [[2.85, Math.PI], [-Math.PI, -2.85], [-2.25, -1.75], [2.42, 2.78]] },
  facade: { a: 2.6, r: 18 }, // Geppetto's house, where the cinematic starts
  school: { x: 0, z: -24 },
  tent: { a: -2, r: 19.5 },
  fountain: { x: 0, z: 0, radius: 1.6 },
  pinocchio: { x: 1.9, z: 3, yaw: -.6, pedestal: 1 }, // on a stone mounting block, waving goodbye
  geppetto: { x: -1.3, z: 3.9, yaw: 1.3 },
  signpost: { x: 4.5, z: 1.6, yaw: -.9 }, // Chirp sits on top
  stall: { x: -4.4, z: 6, yaw: facing(-4.4, 6) }, // the second-hand stall with Geppetto's coat
  baker: { x: -5.4, z: -1.2, yaw: facing(-5.4, -1.2) },
  goose: { x: -2.8, z: -5 , yaw: .4 },
  ducks: { x: 4.1, z: -3.4, radius: 1 },
  hedgehog: { x: 6.6, z: -.2, yaw: -1.5 },
  people: [
    { kind: 'teacher', x: 1.4, z: -8.6, yaw: 0 },
    { kind: 'boy', x: -.6, z: -7.4, yaw: .3 },
    { kind: 'girl', x: 3.3, z: -7.2, yaw: -.5 },
    { kind: 'grandpa', x: -4.74, z: 4.5, yaw: Math.atan2(.99, .6) }, // at the stall, buying the coat
  ],
  laundry: { from: [-3.3, -16.6], to: [3.3, -16.6], y: 4.2 },
  turnLimit: undefined, // outdoors: the full 360° turn
  // Market day: a fruit stall, a flower cart, a balloon stand and children with a ball.
  fruit: { x: -8.6, z: -5, yaw: facing(-8.6, -5) },
  flowers: { x: 6.4, z: -4.8, yaw: facing(6.4, -4.8) },
  balloons: { x: 6.6, z: 4.7, yaw: facing(6.6, 4.7) },
  ball: { x: -3.1, z: -6.6 },
  market: [
    { kind: 'farmer', x: -7.5, z: -4.6, yaw: facing(-7.5, -4.6) },
    { kind: 'lady', x: 5.4, z: -4.2, yaw: facing(5.4, -4.2) },
    { kind: 'dog', x: 5.6, z: 4, yaw: facing(5.6, 4) },
    { kind: 'pupkid', x: -4.2, z: -6.6, yaw: Math.PI / 2 },
    { kind: 'chick', x: -2, z: -6.6, yaw: -Math.PI / 2 },
  ],
});
const L = SQUARE_LAYOUT;
const polar = ({ a, r }) => ({ x: Math.sin(a) * r, z: Math.cos(a) * r, yaw: a + Math.PI });
const FACADE = polar(L.facade), TENT = polar(L.tent);
const DOOR = { x: Math.sin(L.facade.a) * (L.facade.r - 1.6), z: Math.cos(L.facade.a) * (L.facade.r - 1.6) };

void DOOR;
// The story's spots: Geppetto at the second-hand stall (hanging up his coat), and
// Pinocchio waiting for his book in front of Geppetto's own place.
export const STALL_SPOT = Object.freeze({ x: -3.75, z: 5.1, yaw: Math.atan2(-.65, .89) });
export const WAIT_SPOT = Object.freeze({ x: -.4, z: 4.1, yaw: Math.atan2(L.geppetto.x + .4, L.geppetto.z - 4.1) });
// Pinocchio's skip once round the fountain: from where he waits (the film) or from
// his stone step (the story tap), ending back up on the step.
const RING = [[-2.4, 0, 1.4], [-1.5, 0, -2.2], [1.3, 0, -2.3], [2.7, 0, .5]];
const STEP = [L.pinocchio.x, 0, L.pinocchio.z];
// The story tap on Pinocchio (every other tap): off his step, once round the fountain
// waving, and back up; the camera runs alongside.
export const SKIP = Object.freeze({ skip: [.3, 5.7], wave: [2.2, 4], end: 6.4 });

export const SKIP_CINEMATIC = Object.freeze({
  duration: 7, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1.8, look: [2.2, 1.2, -.6], angle: 1.2, distance: 4.6, height: 1.2 },
    { t: 3.6, look: [-1.8, 1.2, -1.2], angle: -1.4, distance: 4.6, height: 1.2 },
    { t: 5.4, look: [.8, 1.7, 3.4], angle: .35, distance: 6, height: 1.2 },
  ]),
});

// The small and the far things of the square, each with a camera moment of its own (close-up.js).
export const SQUARE_CLOSE_UPS = Object.freeze({
  coat: { look: [-4.18, 1.75, 5.69], angle: L.stall.yaw - .45, distance: 2.3, height: .2 },
  ducks: { look: [L.ducks.x, .35, L.ducks.z], angle: -.35, distance: 3, height: 1.1 },
  hedgehog: { look: [L.hedgehog.x + .1, .55, L.hedgehog.z], angle: -1.15, distance: 2.4, height: .7 },
  goose: { look: [L.goose.x, 1.05, L.goose.z], angle: .1, distance: 2.6, height: .35 },
  'goat-baker': { look: [L.baker.x, 1.45, L.baker.z], angle: L.baker.yaw - .3, distance: 3.1, height: .35 },
  laundry: { look: [0, 3.9, -16.6], angle: .25, distance: 4.6, height: -.5, lead: 1.5, back: 1.6 },
  'school-bell': { look: [0, 7.1, -24], angle: .2, distance: 6.5, height: -.6, lead: 1.9, hold: 2.5, back: 2 },
  'puppet-tent': { look: [TENT.x * .9, 2, TENT.z * .9], angle: TENT.yaw + .2, distance: 5, height: .3, lead: 1.7, hold: 2.5, back: 1.8 },
});

// Big paving blocks over the square and the school street, laid in running bond with a
// darker band every few rows: one instanced mesh, the ground showing in the joints.
// With a `height` (a square that rises) the blocks follow it in one merged mesh.
function layPaving(THREE, scene, light, dark, random, height) {
  const W = 1.5, D = 1.05, GAP = .07, spots = [];
  for (let row = -24; row <= 18; row++) {
    const z = row * D, shift = row % 2 ? W / 2 : 0;
    for (let col = -13; col <= 13; col++) {
      const x = col * W + shift, r = Math.hypot(x, z);
      if (r < L.square + 1.6 || (Math.abs(x) < 3 && z < 0 && z > -22)) spots.push([x, z, row]);
    }
  }
  if (height) {
    const NX = 4, NZ = 3, at = [], tints = [], index = [], tint = new THREE.Color();
    for (const [x, z, row] of spots) {
      const first = at.length / 3;
      tint.copy(light).lerp(dark, (row % 4 === 0 ? .45 : 0) + random() * .3);
      for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
        const px = x + (i / NX - .5) * (W - GAP), pz = z + (j / NZ - .5) * (D - GAP), a = first + j * (NX + 1) + i;
        at.push(px, height(px, pz) + .012, pz); tints.push(tint.r, tint.g, tint.b);
        if (i < NX && j < NZ) index.push(a, a + NX + 1, a + 1, a + 1, a + NX + 1, a + NX + 2);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    const rising = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true }));
    rising.name = 'Paving ground blocks';
    scene.add(rising);
    return;
  }
  const slab = new THREE.PlaneGeometry(W - GAP, D - GAP).rotateX(-Math.PI / 2);
  const paving = new THREE.InstancedMesh(slab, new THREE.MeshLambertMaterial(), spots.length);
  paving.name = 'Paving ground blocks';
  paving.raycast = () => {};
  const place = new THREE.Matrix4(), color = new THREE.Color();
  spots.forEach(([x, z, row], i) => {
    paving.setMatrixAt(i, place.makeTranslation(x, .012, z));
    paving.setColorAt(i, color.copy(light).lerp(dark, (row % 4 === 0 ? .45 : 0) + random() * .3));
  });
  scene.add(paving);
}

/**
 * The village square, shared by the scenes set there (3 and 4): ground, sky,
 * scenery, town houses with Geppetto's house, the school and its bell, the
 * washing line, lamps, pots, benches and crates; the fountain (`fountain`, a spot
 * or null) and the small puppet tent (`tent`) are optional. `clear(x, z)` keeps
 * lamps and pots off a spot. `height(x, z)` makes the paved part rise (the puzzle),
 * `houses` changes the ring of houses. Returns the tap targets.
 */
export function buildSquareSet(ctx, { palette = MORNING, fountain: fountainAt = L.fountain, tent: withTent = true, clear = () => false, height = null, houses = L.houses,
  benches = [{ x: -7.8, z: 4.2, yaw: facing(-7.8, 4.2) }, { x: 8, z: 3.2, yaw: facing(8, 3.2) }, { x: 7, z: -6.5, yaw: facing(7, -6.5) }],
  crates = [{ x: -7.2, z: -3.2, yaw: .6 }, { x: 6.4, z: 6.4, yaw: -.4 }] } = {}) {
  const { THREE, scene, kit } = ctx;
  const { mesh, matte } = kit;
  const random = seededRandom(23);
  const P = palette;
  // Ground: a round cobbled square with a ring pattern, a cobbled school street and grass beyond.
  const grass = new THREE.Color(P.grass), dry = new THREE.Color(P.dry), cobble = new THREE.Color(P.cobble), dark = new THREE.Color(P.cobbleDark);
  scene.add(createGroundMesh(THREE, {
    size: [110, 110], segments: [80, 80], name: 'Village square ground',
    // (well below the blocks where they rise, so this coarse grid never cuts through them)
    height: height ? (x, z) => height(x, z) - .25 * (1 - smooth((Math.hypot(x, z) - 14.5) / 2)) : undefined,
    tint(x, z, color) {
      const r = Math.hypot(x, z), street = Math.abs(x) < 3 && z < 0 && z > -22;
      if (r < L.square + 2 || street) return color.copy(dark); // the joints between the paving blocks
      return color.copy(grass).lerp(dry, .5 + .5 * Math.sin(x * .45) * Math.sin(z * .5));
    },
  }));
  layPaving(THREE, scene, cobble, dark, random, height);
  const domeGeometry = new THREE.SphereGeometry(90, 24, 12), low = new THREE.Color(P.horizon), high = new THREE.Color(P.sky), c = new THREE.Color(), colors = [];
  const dp = domeGeometry.attributes.position;
  for (let i = 0; i < dp.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, dp.getY(i) / 34))); colors.push(c.r, c.g, c.b); }
  domeGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(domeGeometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Morning sky';
  dome.renderOrder = -1;
  scene.add(dome);

  // Hills, cypresses and white clouds far round the village (scenery, batched).
  const scenery = addGroup(THREE, scene, 'Square scenery');
  const hill = [0xa8c070, 0x94b062, 0xb8c47a].map(matte), far = [0x46703f, 0x557d47].map(matte), cypress = cypressGeometry(THREE), cloud = matte(0xffffff);
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * TAU + random() * .3, r = 36 + random() * 8, s = 7 + random() * 5;
    mesh(kit.facet, hill[i % 3], Math.sin(a) * r, 0, Math.cos(a) * r, s * 1.6, s * .6, s, scenery);
  }
  for (let i = 0; i < 30; i++) {
    const a = i / 30 * TAU + random() * .2, r = 25 + random() * 6, h = 4 + random() * 3;
    mesh(cypress, far[i % 2], Math.sin(a) * r, 0, Math.cos(a) * r, h * .35, h, h * .35, scenery);
  }
  for (let i = 0; i < 10; i++) {
    const a = random() * TAU, r = 40 + random() * 15, y = 18 + random() * 8;
    for (let k = 0; k < 3; k++) mesh(kit.round, cloud, Math.sin(a) * r + (k - 1) * 2.4, y + (k === 1 ? .8 : 0), Math.cos(a) * r, 2.4, 1.3, 1.6, scenery);
  }
  batchStaticMeshes(THREE, scenery);

  // The town: houses all round (Geppetto's among them), the school, the puppet tent.
  createTownHouses(ctx, { ...houses, facade: FACADE });
  const school = createSchool(ctx, L.school);
  const tent = withTent ? createPuppetTent(ctx, TENT) : null;
  const fountain = fountainAt ? createFountain(ctx, fountainAt) : null;
  const laundry = createLaundry(ctx, L.laundry);
  const lamps = [0, 1, 2, 3, 4, 5].map(k => ({ x: Math.sin(k / 6 * TAU + .5) * 9.2, z: Math.cos(k / 6 * TAU + .5) * 9.2 }));
  const pots = fountainAt ? [0, 1, 2, 3, 4, 5].map(k => ({ x: fountainAt.x + Math.sin(k / 6 * TAU + .25) * 2.6, z: fountainAt.z + Math.cos(k / 6 * TAU + .25) * 2.6, kind: k % 2 ? 'lemon' : 'geranium' })) : [];
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + .15; pots.push({ x: Math.sin(a) * 15.5, z: Math.cos(a) * 15.5, kind: k % 2 ? 'geranium' : 'lemon' }); }
  createSquareDecor(ctx, {
    lamps: lamps.filter(({ x, z }) => !clear(x, z)), pots: pots.filter(({ x, z }) => !clear(x, z)).filter(({ x, z }) => Math.abs(x) > 3.5 || z > -12),
    benches, crates,
  });

  const things = [fountain, school, tent, laundry].filter(Boolean);
  return { fountain, school, tent, laundry, targets: things, update(dt) { for (const thing of things) thing.update(dt); }, reset() { for (const thing of things) thing.reset(); } };
}

export const SQUARE_POSE = pinocchioPose({ ...L.pinocchio, y: L.pinocchio.pedestal, angle: -.25 });

// The new things of market day. The balloons sway and the ball is passed to and fro.
function createMarket({ THREE, scene, kit, reducedMotion }, { fruit, flowers, balloons, ball }) {
  const { mesh, matte } = kit;
  const wood = matte(0x9a6a40), dark = matte(0x5a3a24);
  const stall = (name, { x, z, yaw }, stripes, goods) => {
    const root = addGroup(THREE, scene, name, x, 0, z, yaw);
    mesh(kit.box, wood, 0, .42, 0, 1.7, .84, .8, root);
    for (const s of [-1, 1]) mesh(kit.box, dark, s * .8, 1.25, -.3, .08, 2.5, .08, root);
    for (let k = 0; k < 6; k++) mesh(kit.box, matte(stripes[k % 2]), -.75 + k * .3, 2.5, 0, .3, .05, 1.1, root).rotation.x = .2;
    for (let k = 0; k < 12; k++) mesh(kit.round, matte(goods[k % goods.length]), -.62 + (k % 6) * .25, .95, -.15 + Math.floor(k / 6) * .3, .11, .11, .11, root);
    batchStaticMeshes(THREE, root);
  };
  stall('Fruit stall', fruit, [0xe8503a, 0xf6ecd8], [0xe8403a, 0xf6a02a, 0x8ac84a]);
  stall('Flower cart', flowers, [0x8a6ad0, 0xf6ecd8], [0xf06aa0, 0xf6d83a, 0xffffff, 0x8a6ad0]);
  const stand = addGroup(THREE, scene, 'Balloon stand', balloons.x, 0, balloons.z, balloons.yaw);
  mesh(kit.box, dark, 0, .5, 0, .12, 1, .12, stand);
  const bunch = addGroup(THREE, stand, 'Balloons', 0, 1, 0);
  [0xe8404a, 0x4a9af0, 0xf6d83a, 0x6ac86a, 0xb06ad0].forEach((color, k) => {
    const x = (k - 2) * .26, y = 1.15 + (k % 2) * .34;
    mesh(kit.box, matte(0xf6ecd8), x / 2, y / 2, 0, .015, y, .015, bunch).rotation.z = -x / y;
    mesh(kit.round, matte(color), x, y + .2, 0, .2, .26, .2, bunch);
  });
  const toy = mesh(kit.round, matte(0xe8503a), ball.x, .2, ball.z, .2, .2, .2);
  toy.name = 'Play ball';
  let t = 0;
  return {
    update(dt) {
      t += dt * (reducedMotion() ? .3 : 1);
      bunch.rotation.z = Math.sin(t * 1.3) * .08;
      toy.position.set(ball.x + Math.sin(t * 1.6) * .65, .2 + Math.abs(Math.cos(t * 3.2)) * .5, ball.z);
    },
    reset() { t = 0; },
  };
}

// Scene 3: in the morning Geppetto (who sold his only coat for an ABC book) waves
// Pinocchio off to school across the busy village square.
export function createSquareScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, ...SQUARE_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { sun } = setupSceneLighting(THREE, scene, {
    sky: MORNING.sky, fog: [34, 95], fogColor: MORNING.fog,
    hemisphere: [0xe8f4ff, 0xa08c68, 1.55],
    sun: { color: 0xfff0d0, intensity: 2.6, position: [11, 13, 9] }, // a bright morning sun
  });
  const sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 70 });
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };

  const set = buildSquareSet(ctx);

  // The second-hand stall: Geppetto's coat hangs there now (he sold it for the book).
  const stall = createClothesStall(ctx, L.stall);
  const coat = createCoatPeg(ctx, stall.hook);

  // Pinocchio (alive, with his new ABC book) on a stone step, Geppetto in his vest
  // (no coat), and Chirp on the signpost to school.
  const notes = createMusicNotes(THREE, scene, { count: 10, color: 0x3a2f6a });
  const pinocchio = createPinocchio({ ...ctx, notes }, { ...L.pinocchio, alive: true, book: true });
  const geppetto = createGeppetto({ ...ctx, notes }, { ...L.geppetto, farewell: true });
  const post = addGroup(THREE, scene, 'Chirp signpost', L.signpost.x, 0, L.signpost.z, L.signpost.yaw);
  const sign = createSignpost({ ...ctx, scene: post }, { x: 0, z: 0 });
  sign.root.scale.setScalar(.65);
  const chirp = createChirp({ ...ctx, notes }, { x: .23, y: sign.top * .65, z: 0, perch: false, parent: post });
  const chirpTarget = { ...chirp, object: post, hit: createHitBox(THREE, post, { radius: .8, y: 1, name: 'signpost hit area' }) };

  // The village folk: people and animals, all busy.
  const people = L.people.map(({ kind, ...spot }) => createVillager(ctx, kind, spot));
  const baker = createGoatBaker(ctx, L.baker);
  const goose = createGoosePostman(ctx, L.goose);
  const ducks = createDuckFamily(ctx, L.ducks);
  const hedgehog = createHedgehogCart(ctx, L.hedgehog);

  const market = L.market.map(({ kind, ...spot }) => createVillager(ctx, kind, spot));
  const fair = createMarket(ctx, L);

  // The story: the coat, the book, "Off you go!" and the skip across the square
  // (the film, square-watch.js; at rest it has all happened).
  const at = new THREE.Vector3();
  const giftBook = addGroup(THREE, scene, 'Geppetto ABC book');
  giftBook.over = 0; // the book he got for his coat
  kit.mesh(kit.box, kit.matte(0xd0403a), 0, 0, 0, .2, .26, .05, giftBook);
  kit.mesh(kit.box, kit.matte(0xf6efdc), .012, 0, 0, .18, .24, .045, giftBook);
  const G = L.geppetto;
  const toStall = createPathMover([[-.9, 0, 4.7], [-2.2, 0, 4.2], [STALL_SPOT.x + .3, 0, STALL_SPOT.z - .4], [STALL_SPOT.x, 0, STALL_SPOT.z]]);
  const toGeppetto = createPathMover([[STALL_SPOT.x, 0, STALL_SPOT.z], [-2.4, 0, 4.4], [G.x, 0, G.z]]);
  const roundFromWait = createPathMover([[WAIT_SPOT.x, 0, WAIT_SPOT.z], ...RING, STEP]), roundFromStep = createPathMover([STEP, ...[...RING].reverse(), [-1, 0, 3.4], STEP]);
  let pHeading = L.pinocchio.yaw, skipClock = -1, skipNext = true;
  // Pinocchio round the fountain: `t` seconds into a skip of `timing` along `path`.
  const skipAt = (t, timing, path) => {
    const u = smooth(span(t, timing.skip)), place = path.progress(u);
    const off = hold(t, [timing.skip[0], timing.skip[1]], .6); // down off the step, back up at the end
    return { place, off, skip: hold(t, timing.skip, .5), wave: hold(t, timing.wave, .7) }; // (a wave needs >= .7 s edges: the shoulder swings far)
  };
  // The coat on its way to the stall: it hangs from Geppetto's two hands (`carried` 1),
  // then from the rail (0). Updated after Geppetto, so it never lags behind his hands.
  const left = geppetto.character.joints.get('leftWrist'), right = geppetto.character.joints.get('rightWrist'), hand = new THREE.Vector3(), other = new THREE.Vector3(), rail = coat.cloth.position.clone();
  coat.carried = 0;
  // The book the same way: between his hands, then (`over` 1) in Pinocchio's.
  const betweenHands = into => left.localToWorld(into.set(0, -.09, .03)).add(right.localToWorld(other.set(0, -.09, .03))).multiplyScalar(.5), boysBook = new THREE.Vector3(), faced = new THREE.Quaternion(), upright = new THREE.Vector3(0, 1, 0);
  const carrying = {
    update() {
      if (giftBook.visible) {
        geppetto.root.updateWorldMatrix(true, true); pinocchio.root.updateWorldMatrix(true, true);
        betweenHands(giftBook.position).addScaledVector(other.set(Math.sin(geppetto.root.rotation.y), .3, Math.cos(geppetto.root.rotation.y)), .05).lerp(pinocchio.book.getWorldPosition(boysBook), giftBook.over);
        giftBook.quaternion.setFromAxisAngle(upright, geppetto.root.rotation.y).slerp(pinocchio.book.getWorldQuaternion(faced), giftBook.over);
      }
      const k = coat.carried;
      if (k <= 0) { coat.cloth.position.copy(rail); coat.cloth.rotation.y = 0; return; }
      geppetto.root.updateWorldMatrix(true, true);
      betweenHands(hand);
      coat.object.updateWorldMatrix(true, false);
      coat.object.worldToLocal(hand.addScaledVector(other.set(Math.sin(geppetto.root.rotation.y), 0, Math.cos(geppetto.root.rotation.y)), .06));
      coat.cloth.position.lerpVectors(rail, hand, k);
      const turned = geppetto.root.rotation.y - L.stall.yaw;
      coat.cloth.rotation.y = Math.atan2(Math.sin(turned), Math.cos(turned)) * k;
    },
    reset() { coat.carried = giftBook.over = 0; coat.cloth.position.copy(rail); coat.cloth.rotation.y = 0; },
  };
  const opening = {
    update() {},
    reset() { // at rest: the book given, Pinocchio up on his step
      pHeading = L.pinocchio.yaw; skipClock = -1; skipNext = true;
      giftBook.visible = false; pinocchio.book.visible = true;
    },
  };
  // The story tap on Pinocchio: every other tap he skips once round the fountain again.
  const skipping = {
    update(dt) {
      if (skipClock < 0) return;
      skipClock += dt;
      const ring = skipAt(skipClock, SKIP, roundFromStep);
      const place = skipClock < SKIP.skip[1] ? ring.place : { position: STEP, yaw: L.pinocchio.yaw };
      pHeading = turnToward(pHeading, skipClock < SKIP.skip[0] ? L.pinocchio.yaw : place.yaw, dt);
      Object.assign(pinocchio.travel, { weight: 1, x: place.position[0], z: place.position[2], yaw: pHeading, ground: ring.off, skip: ring.skip, wave: ring.wave });
      if (skipClock > SKIP.end && pHeading === L.pinocchio.yaw) { skipClock = -1; Object.assign(pinocchio.travel, { weight: 0, ground: 0, skip: 0, wave: 0 }); }
    },
    reset() {},
  };
  const ready = () => !film.playing && skipClock < 0 && !pinocchio.busy && !closeUps.playing;
  const closeUps = createCloseUps({ ready: () => !film.playing && skipClock < 0 });
  for (const folk of [...people, ...market]) folk.gaze = pinocchio.root;
  const pinocchioTarget = {
    ...pinocchio,
    cinematic: () => (skipNext && ready() ? SKIP_CINEMATIC : null),
    onTap() {
      if (skipNext && ready()) { skipClock = 0; skipNext = false; sound('hop'); return; }
      if (skipClock < 0) skipNext = true;
      pinocchio.onTap(); // (on his way he still reads his book or waves)
    },
  };

  const targets = [pinocchioTarget, geppetto, chirpTarget, ...people, ...market, baker, goose, ducks, hedgehog, ...set.targets, coat]
    .map(target => (SQUARE_CLOSE_UPS[target.id] ? closeUps.wrap(target, SQUARE_CLOSE_UPS[target.id]) : target));
  const film = createSquareFilm({
    geppetto, pinocchio, coat, giftBook, chirp, sound, fountain: set.fountain, ducks, people: { grandpa: people.at(-1) },
    others: [...people, ...market, baker, goose, hedgehog],
    sparkle: node => sparkles.emit(node.getWorldPosition(at), { amount: 12, spread: .3, speed: .5, size: .07, life: 1.2, tint: 0xffe6a0 }),
    layout: L, stall: STALL_SPOT, wait: WAIT_SPOT, toStall, toBoy: toGeppetto, round: roundFromWait,
    start() { sparkles.clear(); notes.clear(); for (const thing of things) thing.reset(); },
  });
  mergeColoredParts(THREE, scene); // fewer draw calls on phones
  const shadows = createSunShadows(ctx, sun, { center: [0, 1.5], half: 9 });
  const things = [opening, skipping, pinocchio, geppetto, chirp, ...people, ...market, fair, baker, goose, ducks, hedgehog, set, coat, carrying, closeUps, shadows];
  opening.reset();
  return Object.assign(template.complete({
    tapTargets: targets.map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music: MUSIC.square,
    update(dt) {
      for (const thing of things) thing.update(dt);
      notes.update(dt);
      sparkles.update(dt);
    },
    reset() { film.reset(); sparkles.clear(); notes.clear(); for (const thing of things) thing.reset(); opening.reset(); },
  }), { watch: film });
}
