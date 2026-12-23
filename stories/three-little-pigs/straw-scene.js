import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createGroundMesh } from '../../core/terrain.js';
import { metadata } from './metadata.js';
import { createMusicNotes, createPig } from './characters.js';
import { createAppleTree, createClouds, createCountryside, createFlowersAndButterflies, createHills, createMountains, createSkyDome } from './farm.js';
import { createCow, createDucks, createGrassTufts, createHayBales, createHayCart, createPuddles, createRabbits, createRocks, createSparrows, createStrawBits, createStrawHouse, createStream, createWheatField } from './meadow.js';
import { seededRandom } from '../../core/random.js';
import { smooth } from '../../core/math.js';
import { createPathMover } from '../../core/path-mover.js';
import { FARM } from './farm-scene.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'straw');
export const MEADOW = Object.freeze({ grass: 0xc4d36a, dark: 0xa9c25e, road: 0xd8b98a, mud: 0xa8906a });

// Where things are in scene 2. The straw house's door faces +Z; a footpath runs
// from it to the country road (z about 4.6); a little stream winds along the back.
export const STRAW_LAYOUT = Object.freeze({
  house: { x: -1.2, z: -3.1, radius: 2.2, height: 2.2, roofHeight: 3.2 },
  pip: { x: 1.4, z: .9, yaw: -.3, scale: 1.4 },
  cart: { x: 5.6, z: -3.2, yaw: .4 },
  cow: { x: -5.2, z: 1.6, yaw: .9 },
  ducks: { x: 4.2, z: 1.5, radius: .5 },
  rabbits: { x: -2.9, z: 2.7, yaw: .5 },
  sparrows: { x: 2.6, z: 3.3 },
  wheat: { x: -7.2, z: -5.2, width: 5, depth: 3.4, yaw: .3 },
  bales: [{ x: 6.6, z: .2, yaw: .3 }, { x: 7.6, z: -1, yaw: -.4 }, { x: -4.4, z: -6.6, yaw: 1 }, { x: 3.2, z: -6.6, yaw: .2 }],
  puddles: [{ x: .9, z: -1.2, r: .45, yaw: .4 }, { x: -4.4, z: -1, r: .6, yaw: -.3 }, { x: 2.6, z: 5.4, r: .55, yaw: .2 }, { x: -3.4, z: 4.4, r: .5, yaw: 1 }, { x: 7.4, z: 4.2, r: .6, yaw: .6 }],
  trees: [{ id: 'apple-tree-1', x: 7.4, z: -6.6, seed: 4 }],
  flowers: [{ x: 2, z: -3.6 }, { x: -2.4, z: 6.8 }, { x: 5.6, z: 6.6 }, { x: -7.6, z: 1 }, { x: -4.6, z: -3.4 }],
});
const L = STRAW_LAYOUT;
export const roadZ = x => 4.6 + Math.sin(x * .2) * .6;
export const streamZ = x => -13 + Math.sin(x * .14) * 2.2;
export const pathX = z => L.house.x + Math.sin(z * .6) * .7; // the footpath from the door (z > house front) to the road
const onPath = (x, z) => z > L.house.z + 2.2 && z < roadZ(x) && Math.abs(x - pathX(z)) < .5;
const ROAD_CLEAR = Array.from({ length: 21 }, (_, k) => { const x = -30 + k * 3; return { x, z: roadZ(x), r: 2 }; })
  .concat(Array.from({ length: 21 }, (_, k) => { const x = -30 + k * 3; return { x, z: streamZ(x), r: 2.2 }; })); // no trees on the road or in the stream

const hold = (t, a, b, edge) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));

// The opening's story actions, in step with the camera (seconds): Pip walks up from
// the road to the cart of straw and pats it (the straw bounces), walks over to his
// spot, and the straw flies across from the cart as his house rises, walls first,
// then the roof; the ducks and rabbits look; he walks to his spot and plays his flute.
export const STRAW_STEPS = Object.freeze({ toCart: [0, 2.4], pat: 2.6, toHouse: [3.4, 5.4], build: [3.8, 7.9], look: 6.2, toSpot: [8.2, 9.6], flute: 9.8, settle: 12.6 });
export const STRAW_SPOTS = Object.freeze({ road: { x: 6.8, z: 2.2 }, cart: { x: 4.6, z: -1.7 }, watch: { x: 1.9, z: -.3 } });
const P = STRAW_SPOTS;
const TO_CART = createPathMover([[P.road.x, 0, P.road.z], [5.3, 0, .3], [P.cart.x, 0, P.cart.z]]);
const TO_HOUSE = createPathMover([[P.cart.x, 0, P.cart.z], [3.2, 0, -.8], [P.watch.x, 0, P.watch.z]]);
const TO_SPOT = createPathMover([[P.watch.x, 0, P.watch.z], [L.pip.x, 0, L.pip.z]]);
const facing = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);

// The story tap on the straw house (every other tap): "build it again!" The straw
// swirls up off the walls, then the house goes up again, walls then roof, while the
// camera turns half round it; Pip cheers at the end.
export const REBUILD = Object.freeze({ down: [.2, 1.4], up: [1.8, 5.4], cheer: [5.2, 6.6], end: 6.8 });
export const REBUILD_CINEMATIC = Object.freeze({
  duration: 7.2, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1.3, look: [L.house.x, 1.6, L.house.z], angle: .9, distance: 7.4, height: 2.6 },
    { t: 3.6, look: [L.house.x, 2.4, L.house.z], angle: .05, distance: 7.6, height: 3.2 },
    { t: 5.6, look: [.2, 1.4, -1], angle: -.55, distance: 6.4, height: 2 },
  ]),
});

/**
 * The 12-second opening cinematic follows the story text: down the country road
 * to Pip at the cart of straw, across to the straw flying over and the house going
 * up, round the house as its roof lands, then close to Pip dancing and playing his
 * flute in front of it.
 */
export const STRAW_INTRO = Object.freeze({
  duration: 12,
  keys: Object.freeze([
    { t: 0, look: [6, 1, 5], angle: 1.3, distance: 7, height: 10 },
    { t: 2.4, look: [5, 1.2, -1.4], angle: 1, distance: 4.4, height: 1.6 },
    { t: 5, look: [.6, 1.8, -2], angle: .55, distance: 7.5, height: 3 },
    { t: 7.6, look: [L.house.x, 2.6, L.house.z], angle: -.35, distance: 7, height: 3.6 },
    { t: 9.9, look: [L.pip.x, 1.2, L.pip.z], angle: .2, distance: 3.8, height: 1 },
  ]),
});

/**
 * The meadow of scene 2, shared with scene 5 (the same place, the same day): the
 * ground with the road, footpath and stream bank, sky, hills, mountains, trees,
 * hay bales, the stream, puddles, grass tufts, rocks, flowers and clouds.
 */
export function buildMeadowLand(ctx) {
  const { THREE, scene } = ctx;
  // A yellow-green meadow with the country road in front, the footpath to the door,
  // a muddy stream bank at the back, the sky, hills and mountains.
  const grass = new THREE.Color(MEADOW.grass), dark = new THREE.Color(MEADOW.dark), dirt = new THREE.Color(MEADOW.road), mud = new THREE.Color(MEADOW.mud);
  scene.add(createGroundMesh(THREE, {
    size: [90, 90], segments: [120, 120], name: 'Meadow ground',
    tint(x, z, color) {
      if (Math.abs(z - roadZ(x)) < .9 || onPath(x, z)) return color.copy(dirt);
      if (Math.abs(z - streamZ(x)) < 1.9) return color.copy(mud).lerp(dark, .4);
      return color.copy(grass).lerp(dark, .5 + .5 * Math.sin(x * .6) * Math.sin(z * .7));
    },
  }));
  createSkyDome(ctx, { horizon: FARM.horizon, sky: FARM.sky, name: 'Meadow sky' });
  createHills(ctx, { seed: 8, colors: [0x9fc25f, 0x8fb455, 0xb4cc6a] });
  createMountains(ctx, { seed: 37 });
  createCountryside(ctx, { count: 50, seed: 9, keepOut: ROAD_CLEAR });
  createHayBales(ctx, { spots: L.bales });
  const stream = createStream(ctx, { path: streamZ, bridgeX: -1 });
  createPuddles(ctx, { spots: [...L.puddles, { x: L.ducks.x, z: L.ducks.z, r: L.ducks.radius, yaw: .2 }] });
  // Grass tufts and rocks everywhere but the road, the path, the house, the puddles, the wheat and the stream.
  const busy = [{ ...L.house, r: 2.9 }, { ...L.cart, r: 2.2 }, { x: L.ducks.x, z: L.ducks.z, r: 1.6 }, { x: L.wheat.x, z: L.wheat.z, r: 3 }, ...L.puddles.map(p => ({ ...p, r: p.r * 1.4 })), ...L.bales.map(b => ({ ...b, r: .8 }))];
  const blocked = (x, z) => Math.abs(z - roadZ(x)) < 1 || onPath(x, z) || Math.abs(z - streamZ(x)) < 1.3 || busy.some(c => Math.hypot(x - c.x, z - c.z) < c.r);
  createGrassTufts(ctx, { count: 900, size: 40, keepOut: blocked });
  const random = seededRandom(17), rocks = [];
  for (let i = 0; i < 70; i++) { const x = (random() - .5) * 36, z = (random() - .5) * 36; if (!blocked(x, z) && Math.hypot(x, z) > 3) rocks.push({ x, z, s: .12 + random() * .3 }); }
  for (let i = 0; i < 40; i++) { const x = -26 + i * 1.3 + random() * .6, side = i % 2 ? 1 : -1; if (Math.abs(x + 1) > 1.6) rocks.push({ x, z: streamZ(x) + side * (1.05 + random() * .4), s: .18 + random() * .3 }); } // along the banks
  for (let i = 0; i < 9; i++) { const z = L.house.z + 2.6 + i * .5; if (z < roadZ(pathX(z)) - .8) rocks.push({ x: pathX(z) + (i % 2 ? .62 : -.62), z, s: .1 + random() * .08 }); } // edging the footpath
  createRocks(ctx, { spots: rocks });

  const flowers = createFlowersAndButterflies(ctx, { patches: L.flowers, butterflies: 4 });
  const clouds = createClouds(ctx, { count: 16, seed: 29 });
  return { stream, flowers, clouds };
}

// Scene 2: Pip gets a cart of straw, builds his straw house and plays his flute.
export function createStrawScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: STRAW_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: FARM.sky, fog: [30, 110], fogColor: FARM.fog,
    hemisphere: [0xf8f6ea, 0x9aae5a, 1.7],
    sun: { color: 0xfff0cc, intensity: 2.1, position: [-6, 14, 9] },
  });
  const sound = createStorySound(audio);

  const sparkles = createSparkles(THREE, scene, { count: 32 });
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const { stream, flowers, clouds } = buildMeadowLand(ctx);

  // Pip and his straw house, the cart of straw, the animals.
  const straw = createStrawBits(THREE, scene);
  const notes = createMusicNotes(THREE, scene);
  const house = createStrawHouse({ ...ctx, straw }, L.house);
  const pip = createPig({ ...ctx, notes }, 'pip', { ...L.pip, dance: true });
  const ducks = createDucks(ctx, L.ducks);
  const rabbits = createRabbits(ctx, L.rabbits);
  const cart = createHayCart({ ...ctx, straw }, L.cart);
  const cow = createCow(ctx, L.cow);
  const sparrows = createSparrows(ctx, { ...L.sparrows, roof: house.top });
  const wheat = createWheatField(ctx, L.wheat);
  const trees = L.trees.map(tree => createAppleTree(ctx, tree));
  const things = [pip, house, cart, cow, ducks, rabbits, sparrows, wheat, ...trees];

  // Straw flying across from the cart to the house while it is built: a stream of
  // bits along an arc, each little puff pushed on toward the house.
  const at = new THREE.Vector3();
  const from = { x: L.cart.x - .6, z: L.cart.z + .4 }, push = [(L.house.x - from.x) * .35, (L.house.z - from.z) * .35];
  let flyClock = 0, flyK = 0;
  const flyStraw = dt => {
    flyClock -= dt;
    if (flyClock > 0) return;
    flyClock = reducedMotion() ? .4 : .09;
    flyK = (flyK + .23) % 1;
    at.set(from.x + (L.house.x - from.x) * flyK, 1 + Math.sin(Math.PI * flyK) * 2.4, from.z + (L.house.z - from.z) * flyK);
    straw.emit(at, 2, .3, .3, push);
  };

  // The opening: what the story text says happens, played as the camera flies in.
  const S = STRAW_STEPS;
  let story = 0, heading = TO_CART.progress(0).yaw; // Pip's heading eases round to where he is going or looking
  const leg = ([a, b]) => smooth((story - a) / (b - a));
  const opening = {
    update(dt) {
      if (reducedMotion() && story < S.settle) story = S.settle; // straight to the end: the house built, Pip at his spot
      const before = story;
      story += dt;
      const passed = when => before < when && story >= when;
      let spot, yaw, walk = 0; // where he is, and which way he wants to face
      if (story < S.toHouse[0]) { // up from the road to the cart, then turned to it
        const { position, yaw: ahead } = TO_CART.progress(leg(S.toCart));
        spot = position; yaw = story < S.toCart[1] ? ahead : facing(P.cart, L.cart);
        walk = hold(story, S.toCart[0], S.toCart[1] - .2, .35);
      } else if (story < S.toSpot[0]) { // over to watch his house go up
        const { position, yaw: ahead } = TO_HOUSE.progress(leg(S.toHouse));
        spot = position; yaw = story < S.toHouse[1] ? ahead : facing(P.watch, L.house);
        walk = hold(story, S.toHouse[0], S.toHouse[1] - .2, .35);
      } else { // and to his own spot in front of it
        const { position, yaw: ahead } = TO_SPOT.progress(leg(S.toSpot));
        spot = position; yaw = story < S.toSpot[1] - .3 ? ahead : L.pip.yaw;
        walk = hold(story, S.toSpot[0], S.toSpot[1] - .2, .3);
      }
      const turn = Math.atan2(Math.sin(yaw - heading), Math.cos(yaw - heading)) * (1 - Math.exp(-dt * 7));
      heading += Math.max(-dt * 3.5, Math.min(dt * 3.5, turn)); // eased, and never faster than a calm turn
      Object.assign(pip.travel, { x: spot[0], z: spot[2], yaw: heading, walk, weight: 1 - smooth((story - S.toSpot[1]) / .5) });
      house.setBuilt(smooth((story - S.build[0]) / (S.build[1] - S.build[0])));
      if (story > S.build[0] - .3 && story < S.build[1] - .4) flyStraw(dt);
      if (passed(S.pat) && !cart.busy) cart.onTap(); // a pat: the cart rolls a little and straw bounces off
      if (passed(S.build[0])) sound('strawRebuild');
      if (passed(S.look)) for (const animal of [ducks, rabbits]) if (!animal.busy) animal.onTap();
      if (passed(S.flute) && !pip.busy) pip.onTap(); // he dances and plays his flute
      if (passed(S.settle)) for (const thing of [pip, cart, ducks, rabbits]) if (!thing.busy) thing.reset(); // their next taps start from the first reaction again
    },
    reset() { story = 0; heading = TO_CART.progress(0).yaw; pip.travel.weight = pip.travel.walk = 0; house.setBuilt(0); },
  };

  // The story tap on the house (every other tap): it is built again, with a camera moment.
  let rebuild = -1, buildNext = true;
  const building = {
    update(dt) {
      if (rebuild < 0) return;
      const before = rebuild;
      rebuild += dt;
      const passed = when => before < when && rebuild >= when;
      const down = smooth((rebuild - REBUILD.down[0]) / (REBUILD.down[1] - REBUILD.down[0])), up = smooth((rebuild - REBUILD.up[0]) / (REBUILD.up[1] - REBUILD.up[0]));
      house.setBuilt(1 - down + up);
      if (passed(REBUILD.down[0])) { sound('strawRoof'); straw.emit(at.set(L.house.x, L.house.height + 1, L.house.z), reducedMotion() ? 6 : 24, L.house.radius, 1.6); }
      if (passed(REBUILD.up[0])) sound('strawRebuild');
      if (rebuild > REBUILD.up[0] - .2 && rebuild < REBUILD.up[1] - .4) flyStraw(dt);
      pip.travel.wave = hold(rebuild, REBUILD.cheer[0], REBUILD.cheer[1], .7);
      if (passed(REBUILD.cheer[0])) sound('pigWave');
      if (rebuild > REBUILD.end) { rebuild = -1; house.setBuilt(1); pip.travel.wave = 0; }
    },
    reset() { rebuild = -1; buildNext = true; pip.travel.wave = 0; },
  };
  const ready = () => story > S.settle && rebuild < 0;
  const houseTarget = {
    ...house,
    cinematic: () => (buildNext && ready() ? REBUILD_CINEMATIC : null),
    onTap() {
      if (buildNext && ready()) { rebuild = 0; buildNext = false; return; }
      if (rebuild < 0) buildNext = true;
      house.onTap();
    },
  };

  return template.complete({
    tapTargets: [...things.map(thing => (thing === house ? houseTarget : thing))].map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music: MUSIC.straw,
    update(dt) {
      opening.update(dt);
      building.update(dt);
      for (const thing of things) thing.update(dt);
      straw.update(dt);
      stream.update(dt);
      notes.update(dt);
      flowers.update(dt);
      clouds.update(dt);
      sparkles.update(dt);
    },
    reset() { straw.clear(); notes.clear(); sparkles.clear(); for (const thing of things) thing.reset(); opening.reset(); building.reset(); },
  });
}
