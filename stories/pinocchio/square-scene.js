import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox } from '../../core/story-scene.js';
import { addGroup } from '../../core/geometry.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createGroundMesh } from '../../core/terrain.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { seededRandom } from '../../core/random.js';
import { metadata } from './metadata.js';
import { mergeRigidParts } from './merge-parts.js';
import { createStorySound, music } from './audio.js';
import { createChirp, createGeppetto, createMusicNotes, createPinocchio } from './characters.js';
import { createCoatPeg } from './workshop.js';
import { cypressGeometry } from './workshop-scene.js';
import { createClothesStall, createFountain, createLaundry, createPuppetTent, createSchool, createSignpost, createSquareDecor, createTownHouses } from './village.js';
import { createDuckFamily, createGoatBaker, createGoosePostman, createHedgehogCart, createVillager } from './folk.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'square');
const TAU = Math.PI * 2;
// A fresh, sunny morning.
export const MORNING = Object.freeze({ grass: 0x9cc06a, dry: 0xc8c27a, cobble: 0xc8b8a0, cobbleDark: 0xa89880, sky: 0x7ab8f0, horizon: 0xdff0ff, fog: 0xe6f0f6 });
const facing = (x, z) => Math.atan2(-x, -z); // the yaw that looks at the square's centre

// Where things stand (world space). The square is round (cobbles out to r 16), with
// the town houses from r 18 so even the portrait camera (r ~15) never meets a wall.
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
    { kind: 'grandpa', x: -7.6, z: 3, yaw: facing(-7.6, 3) },
  ],
  laundry: { from: [-3.3, -16.6], to: [3.3, -16.6], y: 4.2 },
  turnLimit: undefined, // outdoors: the full 360° turn
});
const L = SQUARE_LAYOUT;
const polar = ({ a, r }) => ({ x: Math.sin(a) * r, z: Math.cos(a) * r, yaw: a + Math.PI });
const FACADE = polar(L.facade), TENT = polar(L.tent);
const DOOR = { x: Math.sin(L.facade.a) * (L.facade.r - 1.6), z: Math.cos(L.facade.a) * (L.facade.r - 1.6) };

/**
 * The 10-second cinematic follows the story text: from Geppetto's front door (he
 * sold his coat for the ABC book), across the cobbles to Pinocchio waving goodbye,
 * round the fountain and the busy villagers, down the school street to the school
 * with its bell, and across to the striped puppet tent on the other side.
 */
export const SQUARE_INTRO = Object.freeze({
  duration: 10,
  keys: Object.freeze([
    { t: 0, look: [DOOR.x, 1.6, DOOR.z], angle: Math.atan2(-DOOR.x, -DOOR.z), distance: 5, height: 1.4 },
    { t: 2.6, look: [L.pinocchio.x, 1.9, L.pinocchio.z], angle: .25, distance: 4.4, height: .6 },
    { t: 4.8, look: [0, 1.4, 0], angle: -1.1, distance: 6.5, height: 2.2 },
    { t: 6.6, look: [L.school.x, 4, L.school.z], angle: .1, distance: 13, height: 1.6 },
    { t: 8.4, look: [TENT.x, 2.4, TENT.z], angle: Math.atan2(-TENT.x, -TENT.z), distance: 9, height: 2 },
  ]),
});

/**
 * The village square, shared by the scenes set there (3 and 4): ground, sky,
 * scenery, town houses with Geppetto's house, the school and its bell, the
 * washing line, lamps, pots, benches and crates; the fountain (`fountain`, a spot
 * or null) and the small puppet tent (`tent`) are optional. `clear(x, z)` keeps
 * lamps and pots off a spot. Returns the tap targets.
 */
export function buildSquareSet(ctx, { palette = MORNING, fountain: fountainAt = L.fountain, tent: withTent = true, clear = () => false,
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
    tint(x, z, color) {
      const r = Math.hypot(x, z), street = Math.abs(x) < 3 && z < 0 && z > -22;
      if (r < L.square + 2 || street) {
        const ring = Math.abs(Math.sin(r * 1.1)) < .2 ? .35 : 0; // rings of darker setts
        return color.copy(cobble).lerp(dark, ring + (Math.sin(x * 4.3) * Math.sin(z * 3.9) + 1) * .18);
      }
      return color.copy(grass).lerp(dry, .5 + .5 * Math.sin(x * .45) * Math.sin(z * .5));
    },
  }));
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
  createTownHouses(ctx, { ...L.houses, facade: FACADE });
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

// Scene 3: in the morning Geppetto (who sold his only coat for an ABC book) waves
// Pinocchio off to school across the busy village square.
export function createSquareScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: SQUARE_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: MORNING.sky, fog: [34, 95], fogColor: MORNING.fog,
    hemisphere: [0xf6faff, 0x9a8a6a, 1.9],
    sun: { color: 0xfff0d0, intensity: 2.2, position: [12, 14, 8] }, // a bright morning sun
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

  const targets = [pinocchio, geppetto, chirpTarget, ...people, baker, goose, ducks, hedgehog, ...set.targets, coat];
  const things = [pinocchio, geppetto, chirp, ...people, baker, goose, ducks, hedgehog, set, coat];
  mergeRigidParts(THREE, scene); // fewer draw calls on phones
  return template.complete({
    tapTargets: targets.map(({ id, object, hit, onTap }) => ({ id, object, pickObject: object, hitArea: hit, onTap })),
    music,
    update(dt) {
      for (const thing of things) thing.update(dt);
      notes.update(dt);
      sparkles.update(dt);
    },
    reset() { sparkles.clear(); notes.clear(); for (const thing of things) thing.reset(); },
  });
}
