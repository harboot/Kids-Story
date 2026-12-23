import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { addGroup } from '../../core/geometry.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createGroundMesh } from '../../core/terrain.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { seededRandom } from '../../core/random.js';
import { smooth } from '../../core/math.js';
import { createPathMover } from '../../core/path-mover.js';
import { metadata } from './metadata.js';
import { createMusicNotes, createPig } from './characters.js';
import { createClouds, createFlowersAndButterflies, createHills, createMountains, createSkyDome } from './farm.js';
import { createGrassTufts, createRabbits, createRocks, createStrawBits, createStream } from './meadow.js';
import { createDeer, createFireflies, createLongShadows, createMushrooms, createOakTree, createSquirrels, createStickHouse, createStickPile, createSunDisc, createWoods } from './forest.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'sticks');
const TAU = Math.PI * 2;
// Late afternoon at the edge of the woods: warm golden light from a low sun.
export const EVENING = Object.freeze({ sky: 0xf2a873, horizon: 0xffc080, top: 0x7080c0, fog: 0xeab088, grass: 0x8aa04a, dark: 0x6a8a3a, path: 0xc89a6a, sun: [-14, 5, -6] });

// Where things are in scene 3. The stick house's round door faces +Z; a footpath
// runs from it past Pod to a little footbridge over the stream in front.
export const STICKS_LAYOUT = Object.freeze({
  house: { x: -.8, z: -2.8, yaw: .08, width: 3.8, depth: 3, height: 2.1 },
  pod: { x: 1.6, z: 1.3, yaw: -.35, scale: 1.55 },
  pile: { x: 3.6, z: -.8, yaw: .5 },
  squirrels: { x: 4.4, z: 2.8, yaw: -.4 },
  rabbits: { x: -3.8, z: 2.2, yaw: .6 },
  mushrooms: { x: 1.6, z: 4.6 },
  deer: { x: -6.2, z: -1.4, yaw: .9 },
  oaks: [{ id: 'oak-tree-1', x: 6.2, z: 3.6, seed: 3, size: 1 }, { id: 'oak-tree-2', x: -5.8, z: -5.4, seed: 8, size: 1.15 }, { id: 'oak-tree-3', x: 5.4, z: -5.6, seed: 12, size: .95 }],
  bushes: [{ x: -4.4, z: 1.4 }, { x: -2.4, z: 5.6 }, { x: 3.6, z: 5.8 }, { x: -6.6, z: 2.6 }, { x: 7.2, z: -1.6 }],
  flowers: [{ x: -2.6, z: .6 }, { x: 3.2, z: 1.4 }, { x: -5.2, z: 4.4 }],
});
const L = STICKS_LAYOUT;
export const streamZ = x => 7.6 + Math.sin(x * .15) * 1.4;
export const pathX = z => L.house.x + Math.sin(z * .45) * .8;
const onPath = (x, z) => z > L.house.z + 1.6 && z < streamZ(x) && Math.abs(x - pathX(z)) < .5;

const hold = (t, a, b, edge) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const facing = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);

// The opening's story actions, in step with the camera (seconds): Pod comes out of
// the woods to his pile of gathered sticks (they hop as he drops his armful), walks
// over to watch, and the sticks fly across while his house goes up, walls first,
// then the roof, and the lantern lights; the squirrels and rabbits hop; then he
// walks to his spot and plays his fiddle with a spin.
export const STICKS_STEPS = Object.freeze({ toPile: [0, 2.6], drop: 2.8, toHouse: [3.4, 5.2], build: [3.8, 8], look: 6.2, toSpot: [8.2, 9.6], fiddle: 9.8, settle: 12.6 });
export const STICKS_SPOTS = Object.freeze({ woods: { x: 4.6, z: -4.6 }, pile: { x: 2.7, z: -.2 }, watch: { x: 1.7, z: -.4 } });
const P = STICKS_SPOTS;
const TO_PILE = createPathMover([[P.woods.x, 0, P.woods.z], [3.8, 0, -2.4], [P.pile.x, 0, P.pile.z]]);
const TO_HOUSE = createPathMover([[P.pile.x, 0, P.pile.z], [2.3, 0, .2], [P.watch.x, 0, P.watch.z]]);
const TO_SPOT = createPathMover([[P.watch.x, 0, P.watch.z], [L.pod.x, 0, L.pod.z]]);

// The story tap on Pod (every other tap): a fiddle dance once round the clearing in
// front of his house, the squirrels and rabbits hopping along; the camera goes with him.
export const DANCE = Object.freeze({ go: [.6, 5.8], end: 6.6 });
const LOOP = createPathMover([[L.pod.x, 0, L.pod.z], [.3, 0, 2.7], [-1.7, 0, 1.6], [-.9, 0, -.1], [L.pod.x, 0, L.pod.z]], { smoothing: 1 });
export const DANCE_CINEMATIC = Object.freeze({
  duration: 7.2, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1.4, look: [0, 1.2, 1.4], angle: .7, distance: 6, height: 2 },
    { t: 3.6, look: [-.6, 1.2, 1.2], angle: -.2, distance: 6, height: 2.2 },
    { t: 5.6, look: [L.pod.x, 1.3, L.pod.z], angle: -1, distance: 3.8, height: .9 },
  ]),
});

/**
 * The 12-second opening cinematic follows the story text: over the stream to Pod
 * coming out of the woods to his stick pile, across the sticks flying over to the
 * house going up, along the finished house and its round little door, then close
 * round Pod as he dances and plays his fiddle.
 */
export const STICKS_INTRO = Object.freeze({
  duration: 12,
  keys: Object.freeze([
    { t: 0, look: [0, 1, 7], angle: .3, distance: 8, height: 11 },
    { t: 2.5, look: [3.4, 1.2, -1.4], angle: .9, distance: 4.6, height: 1.6 },
    { t: 5, look: [1, 1.6, -1.6], angle: .5, distance: 7, height: 2.8 },
    { t: 7.6, look: [L.house.x, 1.8, L.house.z], angle: -.35, distance: 6.6, height: 3.2 },
    { t: 9.9, look: [L.pod.x, 1.2, L.pod.z], angle: -1.2, distance: 3.6, height: 1 },
  ]),
});

/** The evening light of scene 3 (shared with scene 6). */
export function setupEveningLight(THREE, scene) {
  setupSceneLighting(THREE, scene, {
    sky: EVENING.sky, fog: [28, 100], fogColor: EVENING.fog,
    hemisphere: [0xffd0a0, 0x5a4a3a, 1.25],
    sun: { color: 0xffa860, intensity: 2.7, position: EVENING.sun },
  });
}

/**
 * The edge of the woods of scene 3, shared with scene 6 (the same place, the same
 * evening): ground with the footpath and stream bank, sky, low sun, hills,
 * mountains, clouds, the stream and footbridge, oak and fir woods, grass tufts,
 * rocks, bushes, little mushrooms and fallen leaves.
 */
export function buildWoodsLand(ctx) {
  const { THREE, scene, kit } = ctx;
  const random = seededRandom(23);
  // Ground: grass going gold in the low light, the footpath, a muddy stream bank.
  const grass = new THREE.Color(EVENING.grass), dark = new THREE.Color(EVENING.dark), dirt = new THREE.Color(EVENING.path), mud = new THREE.Color(0x8a7050);
  scene.add(createGroundMesh(THREE, {
    size: [90, 90], segments: [120, 120], name: 'Woods ground',
    tint(x, z, color) {
      if (onPath(x, z)) return color.copy(dirt);
      if (Math.abs(z - streamZ(x)) < 1.9) return color.copy(mud).lerp(dark, .4);
      return color.copy(grass).lerp(dark, .5 + .5 * Math.sin(x * .5) * Math.sin(z * .6) + (z < -6 ? .2 : 0));
    },
  }));
  createSkyDome(ctx, { horizon: EVENING.horizon, sky: EVENING.top, name: 'Evening sky' });
  createSunDisc(ctx, { direction: EVENING.sun });
  createHills(ctx, { seed: 12, colors: [0x7a9a4a, 0x6a8a44, 0x8aa458] });
  createMountains(ctx, { seed: 43, colors: [0x8a7a9a, 0x9a88a8, 0x7a6a8a], snowColor: 0xffe0c8 });
  const clouds = createClouds(ctx, { count: 14, seed: 33, color: 0xffd8b8, emissive: 0x8a4a4a });
  const stream = createStream(ctx, { path: streamZ, bridgeX: pathX(7.6), water: 0x6fa4c8, bank: 0x7a6a48, ripple: 0xffe8c8 });
  const busy = [{ x: L.house.x, z: L.house.z, r: 3.4 }, { ...L.pile, r: 1.3 }, { ...L.squirrels, r: 1.3 }, { ...L.mushrooms, r: 1.1 }, ...L.oaks.map(o => ({ ...o, r: 1 })), ...L.bushes.map(b => ({ ...b, r: 1 }))];
  const blocked = (x, z) => onPath(x, z) || Math.abs(z - streamZ(x)) < 1.4 || busy.some(c => Math.hypot(x - c.x, z - c.z) < c.r);
  const woods = createWoods(ctx, { count: 80, keepOut: (x, z) => Math.abs(z - streamZ(x)) < 2.4 });
  createGrassTufts(ctx, { count: 900, size: 40, seed: 57, keepOut: blocked, colors: [0x7a9a40, 0x6a8a3a, 0x9aa850] });
  const rocks = [];
  for (let i = 0; i < 60; i++) { const x = (random() - .5) * 34, z = (random() - .5) * 34; if (!blocked(x, z) && Math.hypot(x, z) > 3) rocks.push({ x, z, s: .12 + random() * .3 }); }
  for (let i = 0; i < 40; i++) { const x = -26 + i * 1.3 + random() * .6, side = i % 2 ? 1 : -1; if (Math.abs(x - pathX(7.6)) > 1.6) rocks.push({ x, z: streamZ(x) + side * (1.05 + random() * .4), s: .18 + random() * .3 }); }
  createRocks(ctx, { spots: rocks, seed: 67 });
  // Bushes, little mushrooms and fallen leaves dotted about (scenery).
  const decor = addGroup(THREE, scene, 'Woods decor');
  const bushGreens = [0x4f7a34, 0x5f8a3a].map(kit.matte), capReds = [0xd8403a, 0xe8763a].map(kit.matte), stem = kit.matte(0xf4ecd8);
  for (const [k, b] of L.bushes.entries()) for (let j = 0; j < 3; j++) kit.mesh(kit.facet, bushGreens[(k + j) % 2], b.x + (j - 1) * .45, .4, b.z + (j % 2) * .2, .6, .5, .55, decor);
  for (let i = 0; i < 40; i++) {
    const x = (random() - .5) * 26, z = (random() - .5) * 26;
    if (blocked(x, z) || Math.hypot(x - L.pod.x, z - L.pod.z) < 1) continue;
    const s = .5 + random() * .6;
    kit.mesh(new THREE.CylinderGeometry(.04, .05, .2, 5).translate(0, .1, 0), stem, x, 0, z, s, s, s, decor);
    kit.mesh(new THREE.ConeGeometry(.14, .1, 7).translate(0, .23, 0), capReds[i % 2], x, 0, z, s, s, s, decor);
  }
  batchStaticMeshes(THREE, decor);
  const leafCount = 260, leaves = new THREE.InstancedMesh(new THREE.PlaneGeometry(.16, .11).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true, side: THREE.DoubleSide }), leafCount);
  leaves.name = 'Fallen leaves';
  const tones = [0xd8762e, 0xe0a83a, 0xb8502a, 0xc8863a], color = new THREE.Color(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), at = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  let leafN = 0;
  for (let i = 0; i < leafCount * 2 && leafN < leafCount; i++) {
    const a = random() * TAU, r = 1 + random() * 16, x = Math.sin(a) * r, z = Math.cos(a) * r - 2;
    if (Math.abs(z - streamZ(x)) < 1.2) continue;
    leaves.setMatrixAt(leafN, m.compose(at.set(x, .04 + random() * .02, z), q.setFromEuler(e.set(random() * .2, random() * TAU, 0)), one));
    leaves.setColorAt(leafN++, color.set(tones[i % 4]));
  }
  leaves.count = leafN;
  scene.add(leaves);

  return { stream, clouds, woods };
}

// Scene 3: Pod gathers sticks, builds his stick house and plays his fiddle, in the evening sun.
export function createSticksScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: STICKS_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupEveningLight(THREE, scene);
  const sound = createStorySound(audio);

  const sparkles = createSparkles(THREE, scene, { count: 48 });
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const { stream, clouds, woods } = buildWoodsLand(ctx);

  // Pod and his stick house, the stick pile and the woodland animals.
  const notes = createMusicNotes(THREE, scene);
  const house = createStickHouse(ctx, L.house);
  const lanternLight = new THREE.PointLight(0xffb060, 2, 5, 1.5);
  lanternLight.position.copy(house.lantern);
  scene.add(lanternLight);
  const pod = createPig({ ...ctx, notes }, 'pod', { ...L.pod, fiddle: true });
  const pile = createStickPile(ctx, L.pile);
  const oaks = L.oaks.map(oak => createOakTree(ctx, oak));
  const squirrels = createSquirrels(ctx, { ...L.squirrels, trunk: L.oaks[0] });
  const rabbits = createRabbits(ctx, L.rabbits);
  const mushrooms = createMushrooms(ctx, L.mushrooms);
  const deer = createDeer(ctx, L.deer);
  const flowers = createFlowersAndButterflies(ctx, { patches: L.flowers, butterflies: 3 });
  const fireflies = createFireflies(ctx, { count: 46 });
  // Long evening shadows stretching away from the sun.
  createLongShadows(ctx, { sun: EVENING.sun, spots: [
    ...woods.spots, { x: L.house.x, z: L.house.z, h: 3.6, w: 3.4 }, ...L.oaks.map(o => ({ x: o.x, z: o.z, h: 4.5 * o.size, w: 2.4 * o.size })),
    { x: L.pod.x, z: L.pod.z, h: 1.9, w: .7 }, { x: L.deer.x, z: L.deer.z, h: 1.4, w: .6 }, { ...L.pile, h: .5, w: 1.4 }, { ...L.squirrels, h: .6, w: 1.6 },
    { ...L.mushrooms, h: .6, w: 1.4 }, { ...L.rabbits, h: .6, w: 1.2 }, ...L.bushes.map(b => ({ ...b, h: .8, w: 1.4 })),
  ] });
  const things = [pod, house, pile, squirrels, rabbits, mushrooms, deer, ...oaks];

  // Sticks flying across from the pile to the house while it is built.
  const twigs = createStrawBits(THREE, scene, { count: 60, color: 0x7a5232, size: .5 });
  const at = new THREE.Vector3();
  const from = { x: L.pile.x - .4, z: L.pile.z - .2 }, push = [(L.house.x - from.x) * .35, (L.house.z - from.z) * .35];
  let flyClock = 0, flyK = 0;
  const flySticks = dt => {
    flyClock -= dt;
    if (flyClock > 0) return;
    flyClock = reducedMotion() ? .4 : .11;
    flyK = (flyK + .23) % 1;
    twigs.emit(at.set(from.x + (L.house.x - from.x) * flyK, .8 + Math.sin(Math.PI * flyK) * 2.2, from.z + (L.house.z - from.z) * flyK), 2, .3, .3, push);
  };

  // The opening: what the story text says happens, played as the camera flies in.
  const S = STICKS_STEPS;
  let story = 0, heading = TO_PILE.progress(0).yaw; // Pod's heading eases round to where he is going or looking
  const leg = ([a, b]) => smooth((story - a) / (b - a));
  const opening = {
    update(dt) {
      if (reducedMotion() && story < S.settle) story = S.settle; // straight to the end: the house built, Pod at his spot
      const before = story;
      story += dt;
      const passed = when => before < when && story >= when;
      let spot, yaw, walk = 0; // where he is, and which way he wants to face
      if (story < S.toHouse[0]) { // out of the woods to the stick pile
        const { position, yaw: ahead } = TO_PILE.progress(leg(S.toPile));
        spot = position; yaw = story < S.toPile[1] ? ahead : facing(P.pile, L.pile);
        walk = hold(story, S.toPile[0], S.toPile[1] - .2, .35);
      } else if (story < S.toSpot[0]) { // over to watch his house go up
        const { position, yaw: ahead } = TO_HOUSE.progress(leg(S.toHouse));
        spot = position; yaw = story < S.toHouse[1] ? ahead : facing(P.watch, L.house);
        walk = hold(story, S.toHouse[0], S.toHouse[1] - .2, .35);
      } else { // and to his own spot in front of it
        const { position, yaw: ahead } = TO_SPOT.progress(leg(S.toSpot));
        spot = position; yaw = story < S.toSpot[1] - .3 ? ahead : L.pod.yaw;
        walk = hold(story, S.toSpot[0], S.toSpot[1] - .2, .3);
      }
      const turn = Math.atan2(Math.sin(yaw - heading), Math.cos(yaw - heading)) * (1 - Math.exp(-dt * 7));
      heading += Math.max(-dt * 3.5, Math.min(dt * 3.5, turn)); // eased, and never faster than a calm turn
      Object.assign(pod.travel, { x: spot[0], z: spot[2], yaw: heading, walk, weight: 1 - smooth((story - S.toSpot[1]) / .5) });
      house.setBuilt(smooth((story - S.build[0]) / (S.build[1] - S.build[0])));
      if (story > S.build[0] - .3 && story < S.build[1] - .5) flySticks(dt);
      if (passed(S.drop) && !pile.busy) pile.onTap(); // the sticks hop as he adds his armful
      if (passed(S.build[0])) sound('sticksRebuild');
      if (passed(S.look)) for (const animal of [squirrels, rabbits]) if (!animal.busy) animal.onTap();
      if (passed(S.fiddle) && !pod.busy) pod.onTap(); // he plays his fiddle and spins round
      if (passed(S.settle)) for (const thing of [pod, pile, squirrels, rabbits]) if (!thing.busy) thing.reset(); // their next taps start from the first reaction again
    },
    reset() { story = 0; heading = TO_PILE.progress(0).yaw; pod.travel.weight = pod.travel.walk = 0; house.setBuilt(0); },
  };

  // The story tap on Pod (every other tap): a fiddle dance round the clearing (DANCE_CINEMATIC).
  let dance = -1, danceNext = true;
  const dancing = {
    update(dt) {
      if (dance < 0) return;
      const before = dance;
      dance += dt;
      const passed = when => before < when && dance >= when;
      const { position, yaw } = LOOP.progress(smooth((dance - DANCE.go[0]) / (DANCE.go[1] - DANCE.go[0])));
      const on = hold(dance, DANCE.go[0] - .4, DANCE.go[1], .6);
      Object.assign(pod.travel, { x: position[0], z: position[2], yaw, weight: on, walk: on, fiddle: hold(dance, .1, DANCE.end - .5, .6) });
      if (passed(.1)) sound('fiddle');
      if (passed(DANCE.go[0] + 1.5)) for (const animal of [squirrels, rabbits]) if (!animal.busy) animal.onTap(); // they hop along
      if (passed(DANCE.go[0] + 3.5)) sound('fiddle');
      if (dance > DANCE.end) { dance = -1; Object.assign(pod.travel, { weight: 0, walk: 0, fiddle: 0 }); }
    },
    reset() { dance = -1; danceNext = true; },
  };
  const ready = () => story > S.settle && dance < 0 && !pod.busy;
  const podTarget = {
    ...pod,
    cinematic: () => (danceNext && ready() ? DANCE_CINEMATIC : null),
    onTap() {
      if (danceNext && ready()) { dance = 0; danceNext = false; return; }
      if (dance < 0) danceNext = true;
      pod.onTap();
    },
  };

  return template.complete({
    tapTargets: things.map(thing => (thing === pod ? podTarget : thing)).map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music: MUSIC.sticks,
    update(dt) {
      opening.update(dt);
      dancing.update(dt);
      lanternLight.intensity = 2 * smooth((house.built - .8) / .2); // the lantern lights when the house is done
      for (const thing of things) thing.update(dt);
      twigs.update(dt);
      notes.update(dt);
      stream.update(dt);
      flowers.update(dt);
      clouds.update(dt);
      fireflies.update(dt);
      sparkles.update(dt);
    },
    reset() { notes.clear(); sparkles.clear(); twigs.clear(); for (const thing of things) thing.reset(); opening.reset(); dancing.reset(); },
  });
}
