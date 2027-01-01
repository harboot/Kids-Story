import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox } from '../../core/story-scene.js';
import { createPathMover } from '../../core/path-mover.js';
import { addGroup } from '../../core/geometry.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { smooth, hold as holdFor } from '../../core/story-timeline.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createGroundMesh } from '../../core/terrain.js';
import { seededRandom } from '../../core/random.js';
import { metadata } from './metadata.js';
import { createPlaytimeFilm } from './playtime-watch.js';
import { mergeColoredParts } from './merge-parts.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { clearRound, pinocchioPose } from './camera.js';
import { createSunShadows } from './light.js';
import { createCloseUps } from './close-up.js';
import { addPainted, lobeGeometry, turnedGeometry } from './finish.js';
import { createChirp, createMusicNotes, createPinocchio } from './characters.js';
import { createVillager } from './folk.js';
import { createMoon, createStarrySky } from './workshop.js';
import { createBalloonBunches, createBouncyCastle, createBunting, createFairBridge, createMaypoleRing, createSeesaw } from './playtime-fair.js';
import { createBalloonCart, createCarousel, createDonkeyBits, createFairDecor, createFerrisWheel, createFireworksCart, createLollipops, createPartyBoat, createTrampoline, createWick } from './playtime.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'playtime');
const TAU = Math.PI * 2;
const toward = (x, z, [tx, tz]) => Math.atan2(tx - x, tz - z);
const polar = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];
// A bright, friendly night: deep blue sky, moonlight, and the fair's own lights.
export const NIGHT_FAIR = Object.freeze({ grass: 0x4a7a62, plaza: 0xb8a8c8, sand: 0xd0c090, sea: 0x3f7fa8, deep: 0x123048, sky: 0x2a3a7a, horizon: 0x5a5aa0, fog: 0x2e3e72 });

// Where things stand (world space). The island's fair fills the middle; everything
// tall stays inside r 8.8 or beyond r 13; the camera turns round Pinocchio inside the light
// poles (r 8.4) and glides closer in front of the rides (camera.js).
const DOCK = 2.5; // the dock's direction (toward the moon)
export const PLAYTIME_LAYOUT = Object.freeze({
  island: 17,
  pinocchio: { x: 1.2, z: 2.2, yaw: -.25 }, // on the trampoline
  wick: { x: -.9, z: 2.7, yaw: .35 },
  chirp: { x: 3.1, z: 3.4, yaw: -.6 }, // on a drum
  carousel: { x: -4.4, z: -2.6, radius: 2.3 },
  lollipops: { x: 4.8, z: -1.4 },
  balloons: { x: -5, z: 3.4, yaw: toward(-5, 3.4, [0, 0]) },
  fireworks: { x: 3.4, z: -5.6, yaw: toward(3.4, -5.6, [0, 0]) },
  kids: { x: .6, z: -2, radius: 1.3 }, // four kids chasing round and round
  boat: { a: DOCK, r: 21, from: 34 },
  poles: Array.from({ length: 10 }, (_, k) => polar(k / 10 * TAU + .3, 8.4)),
  stalls: [[.4, 14.5, 'sweets'], [1.3, 15, 'cupcake'], [3.4, 14.5, 'popcorn'], [2, 15, 'popcorn'], [4.45, 15, 'sweets'], [4.9, 14.5, 'cupcake'], [5.7, 15, 'popcorn'], [6.2, 14.5, 'cupcake']].map(([a, r, kind]) => ({ x: Math.sin(a) * r, z: Math.cos(a) * r, kind })),
  ferris: { x: -22, z: -20 },
  bridge: { from: 15.6, to: 25.4 }, // along the line from the island's middle to the Ferris islet
  castle: { x: -.8, z: -6.4, yaw: .1 },
  seesaw: { x: -3.6, z: 5.8, yaw: .5 },
  maypole: { x: 5.9, z: 3, radius: 1.15 },
  clown: { x: -6.6, z: .6, yaw: toward(-6.6, .6, [0, 2]) },
  village: { x: -50, z: 0 }, // home, across the sea (west)
});
const L = PLAYTIME_LAYOUT;
const [boatX, boatZ] = polar(L.boat.a, L.boat.r), [fromX, fromZ] = polar(L.boat.a, L.boat.from);

// Where the dock's plank is (lateral, radial along the dock's direction) in world space.
const onDock = (lateral, radial) => [lateral * Math.cos(DOCK) + radial * Math.sin(DOCK), -lateral * Math.sin(DOCK) + radial * Math.cos(DOCK)];
const dockEnd = onDock(-2.2, 19.4);

// A camera moment on a tap on the Ferris wheel: out along the bridge, once round the
// wheel on its islet, back along the bridge (from the current camera and back).
const FA = Math.atan2(PLAYTIME_LAYOUT.ferris.x, PLAYTIME_LAYOUT.ferris.z), FX = PLAYTIME_LAYOUT.ferris.x, FZ = PLAYTIME_LAYOUT.ferris.z;
const toIsland = Math.atan2(-FX, -FZ), bridgeMid = polar(FA, (PLAYTIME_LAYOUT.bridge.from + PLAYTIME_LAYOUT.bridge.to) / 2);
export const FERRIS_CINEMATIC = Object.freeze({
  duration: 10, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1.6, look: [bridgeMid[0], 1.6, bridgeMid[1]], angle: FA + Math.PI + 1.2, distance: 7, height: 2.6 },
    { t: 3.4, look: [FX, 5, FZ], angle: toIsland + 1.1, distance: 12, height: 2.4 },
    { t: 5, look: [FX, 5.4, FZ], angle: toIsland + 2.4, distance: 12, height: 3.4 },
    { t: 6.6, look: [FX, 5, FZ], angle: toIsland + 3.7, distance: 12, height: 2.6 },
    { t: 8.4, look: [bridgeMid[0], 1.4, bridgeMid[1]], angle: FA + Math.PI - 1.2, distance: 7, height: 2.4 },
  ]),
});
// Pinocchio's big trampoline leap (his first kind of tap): how high and how long.
export const LEAP = Object.freeze({ height: 2.6, time: 1.5 });
export const FILM_LEAP = 1.15; // (the film's leaps are lower, so they stay in the picture)
// The camera on his leap: low in front of the trampoline, looking up after him to the
// top of the leap and down again.
export const LEAP_CINEMATIC = Object.freeze({
  duration: 3.2, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: .7, look: [L.pinocchio.x, 3.9, L.pinocchio.z], angle: -.25, distance: 3.4, height: -1.7 },
    { t: 1.6, look: [L.pinocchio.x, 1.7, L.pinocchio.z], angle: -.25, distance: 3.4, height: .1 },
  ]),
});
// The opening, in step with the cinematic: the boat sails in (they wave on deck), they
// hop onto the dock and run along it, (cut) run across the plaza, Pinocchio climbs onto
// his trampoline and leaps, Wick munches, pop! the ears, "hee-haw", a look toward home.
export const PLAYTIME_STEPS = Object.freeze({ docked: 3.4, wave: [1, 3.2], hop: [3.6, 4.4], dock: [4.4, 5.2], run: [5.2, 7.4], climb: [7.4, 7.9], leap: 8.1, munch: 8.3, ears: 9, heehaw: 10.4, look: [10.9, 12.4], settle: 13 });
// The story tap on Pinocchio: "time to go home": hee-haw, a long look at the village
// lights across the sea (the camera from behind him, out over the sea), and back.
export const HOME = Object.freeze({ heehaw: .3, look: [1.1, 5.2], chirp: 3.6, end: 6.2 });
export const HOME_CINEMATIC = Object.freeze({
  duration: 7.4, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1.2, look: [L.pinocchio.x, 2.2, L.pinocchio.z], angle: -.2, distance: 3, height: 2.2 }, // (high over the light strings)
    { t: 2.6, look: [-2, 1.8, 2.4], angle: 1.3, distance: 4, height: .8 },
    { t: 4.8, look: [-14, 2, 1.4], angle: 1.55, distance: 12, height: 2.2 },
    { t: 6, look: [-3, 1.8, 2], angle: 1, distance: 6, height: 3 },
  ]),
});

/** Where the camera goes for a tap on something small, high up or far off (close-up.js). */
export const PLAYTIME_CLOSE_UPS = Object.freeze({
  chirp: { look: [L.chirp.x, .95, L.chirp.z], angle: .1, distance: 2.1, height: .35 },
  carousel: { look: [L.carousel.x, 2, L.carousel.z], angle: 1, distance: 5.6, height: .9, hold: 2.6 },
  lollipops: { look: [L.lollipops.x, 2.8, L.lollipops.z], angle: -.35, distance: 4, height: .2 },
  balloons: { look: [L.balloons.x, 3.4, L.balloons.z], angle: L.balloons.yaw - .2, distance: 5.4, height: .1, hold: 2.5 },
  fireworks: { look: [L.fireworks.x, 7.6, L.fireworks.z - 4], angle: -.1, distance: 11, height: -4.5, hold: 3.2 },
  boat: { look: [boatX, 1.9, boatZ], angle: DOCK + Math.PI - .35, distance: 7, height: 1.6, lead: 1.2, hold: 2.5 },
  castle: { look: [L.castle.x, 1.3, L.castle.z], angle: .15, distance: 4.4, height: .8 },
  seesaw: { look: [L.seesaw.x, 1, L.seesaw.z], angle: 1.3, distance: 3.9, height: .7 },
  clown: { look: [L.clown.x, 1.3, L.clown.z], angle: L.clown.yaw + .2, distance: 3, height: .3 },
});

export const PLAYTIME_POSE = Object.freeze({
  ...pinocchioPose({ ...L.pinocchio, y: .5 }),
  orbitGround: clearRound(L.pinocchio, [{ ...L.carousel, r: 3.1 }, { ...L.maypole, r: 1.7 }, { ...L.lollipops, r: 1.7 }, { ...L.castle, r: 2.4 }, { ...L.balloons, r: 1.4 }], 7.4), // in front of the rides, inside the ring of light poles
});

// Scene 6: Wick takes Pinocchio by party boat to Playtime Island. They play under the
// lights until donkey ears pop out; Pinocchio laughs "hee-haw" and wants to go home.
export function createPlaytimeScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, ...PLAYTIME_POSE });
  const kit = createSceneKit(THREE, scene);
  const { mesh, matte } = kit;
  const { sun } = setupSceneLighting(THREE, scene, {
    sky: NIGHT_FAIR.sky, fog: [32, 100], fogColor: NIGHT_FAIR.fog,
    hemisphere: [0xb4c0ff, 0x7a5a86, 1.75],
    sun: { color: 0xc8d8ff, intensity: 1.9, position: [11, 15, 10] }, // moonlight, over the viewer's shoulder
  });
  const sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 110 });
  const fireworks = createSparkles(THREE, scene, { count: 260, name: 'Fireworks', fog: false });
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const at = new THREE.Vector3();

  // The island: grass round a paved plaza, a sandy beach, sloping down into the sea.
  const grass = new THREE.Color(NIGHT_FAIR.grass), plaza = new THREE.Color(NIGHT_FAIR.plaza), sand = new THREE.Color(NIGHT_FAIR.sand), rose = new THREE.Color(0xe0a4b8);
  const pools = [...L.poles.map(([px, pz], i) => [px, pz, new THREE.Color([0xff8aa4, 0xffd98a, 0x8ae4f6, 0xc8b0ff, 0xb0ee80, 0xffb060][i % 6]), 2.6, .55]), [L.carousel.x, L.carousel.z, new THREE.Color(0xffc880), 4.6, .8], [L.lollipops.x, L.lollipops.z, new THREE.Color(0xff9ac0), 2.6, .5], ...L.stalls.map(({ x, z }) => [x, z, new THREE.Color(0xffc880), 2.8, .6])];
  const height = (x, z) => { const r = Math.hypot(x, z); return r < L.island ? 0 : -Math.min(1.6, (r - L.island) * .45); };
  scene.add(createGroundMesh(THREE, {
    size: [150, 150], segments: [120, 120], name: 'Playtime Island ground', height, flatShading: false,
    tint(x, z, color) {
      const r = Math.hypot(x, z), a = Math.atan2(x, z);
      if (r > L.island - 1.5) color.copy(sand).multiplyScalar(.94 + .08 * Math.sin(x * 1.7) * Math.sin(z * 1.9));
      else if (r < 7.2) color.copy(plaza).lerp(rose, (Math.floor(r / 1.45) + Math.floor((a + Math.PI) / TAU * 12)) % 2 ? .42 : 0); // rings of paving in two colours
      else color.copy(grass).lerp(sand, .1 + .1 * Math.sin(x * .7) * Math.sin(z * .6));
      for (const [px, pz, c, reach, strength] of pools) { const d = Math.hypot(x - px, z - pz) / reach; if (d < 1) color.lerp(c, strength * (1 - d) ** 2); } // pools of coloured light round the lamps
      return color;
    },
  }));
  const sea = mesh(new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: NIGHT_FAIR.sea, emissive: NIGHT_FAIR.deep, flatShading: true }), 0, -.4, 0, 1, 1, 1);
  sea.name = 'Sea';
  // Glints on the dark sea that twinkle (one instanced mesh).
  const random = seededRandom(8), glintCount = 70, glints = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.12, 0).scale(1, .2, 1), new THREE.MeshBasicMaterial({ color: 0xfff2c8 }), glintCount);
  glints.name = 'Sea glints';
  glints.raycast = () => {};
  const glintSpots = Array.from({ length: glintCount }, (_, i) => {
    const towardMoon = i < 30, a = towardMoon ? DOCK + (random() - .5) * .25 : random() * TAU, r = towardMoon ? 22 + random() * 40 : 20 + random() * 30;
    return { x: Math.sin(a) * r, z: Math.cos(a) * r, phase: random() * TAU, rate: .8 + random() };
  });
  scene.add(glints);
  const matrix = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
  let glintClock = 0;
  const seaLife = {
    update(dt) {
      glintClock += dt;
      glintSpots.forEach(({ x, z, phase, rate }, i) => { const k = Math.max(0, Math.sin(glintClock * rate + phase)); glints.setMatrixAt(i, matrix.compose(p.set(x, -.35, z), q, s.set(1 + k * 2, 1, 1 + k * 2).multiplyScalar(.2 + k))); });
      glints.instanceMatrix.needsUpdate = true;
    },
    reset() { glintClock = 0; },
  };

  // The night sky: a gradient dome, stars, a smiling moon over the dock.
  const domeGeometry = new THREE.SphereGeometry(90, 24, 12), low = new THREE.Color(NIGHT_FAIR.horizon), high = new THREE.Color(NIGHT_FAIR.sky), c = new THREE.Color(), colors = [];
  const dp = domeGeometry.attributes.position;
  for (let i = 0; i < dp.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, dp.getY(i) / 30))); colors.push(c.r, c.g, c.b); }
  domeGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(domeGeometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Night sky';
  dome.renderOrder = -1;
  scene.add(dome);
  createStarrySky(THREE, scene, { count: 140, seed: 6 });
  createMoon(THREE, scene, { x: Math.sin(DOCK) * 60, y: 20, z: Math.cos(DOCK) * 60, radius: 3 });

  // Home across the sea: dark hills with little lit windows (the village).
  const home = addGroup(THREE, scene, 'Village across the sea', L.village.x, 0, L.village.z);
  const hill = matte(0x2a3a5a), wall = matte(0x8a8aa8), roof = matte(0x8a4a4a), lit = new THREE.MeshBasicMaterial({ color: 0xffd890, fog: false });
  for (const [hx, hz, sx, sy] of [[0, -10, 9, 3], [-3, 2, 12, 4.5], [1, 14, 8, 2.6]]) mesh(kit.round, hill, hx, -.6, hz, sx, sy, sx * .6, home);
  for (let k = 0; k < 9; k++) {
    const hx = 5 + (k % 3) * .9, hz = -12 + k * 3, hy = Math.max(0, 2.2 - Math.abs(k - 4) * .5);
    mesh(kit.box, wall, hx, hy + .6, hz, 1.2, 1.2, 1.4, home);
    mesh(new THREE.ConeGeometry(1.1, .8, 4), roof, hx, hy + 1.6, hz, 1, 1, 1, home).rotation.y = Math.PI / 4;
    mesh(kit.box, lit, hx + .62, hy + .7, hz, .05, .35, .3, home);
  }
  mesh(new THREE.CylinderGeometry(.5, .7, 5, 6), wall, 4, 4, 0, 1, 1, 1, home); // the bell tower
  mesh(new THREE.ConeGeometry(.8, 1.6, 6), roof, 4, 7.3, 0, 1, 1, 1, home);
  mesh(kit.box, lit, 4.5, 5.5, 0, .05, .5, .4, home);

  // The fair: light strings on poles, stalls round the edge, the carousel, lollipops,
  // the balloon cart, the fireworks cart, the party boat at its dock, a Ferris wheel.
  createFairDecor(ctx, { poles: L.poles, stalls: L.stalls });
  const carousel = createCarousel(ctx, L.carousel);
  const lollipops = createLollipops(ctx, L.lollipops);
  const balloons = createBalloonCart(ctx, L.balloons);
  const fireworksCart = createFireworksCart(ctx, { ...L.fireworks, fireworks });
  const boat = createPartyBoat(ctx, { x: boatX, z: boatZ, yaw: L.boat.a + Math.PI / 2, from: { x: fromX, z: fromZ } });
  const ferris = createFerrisWheel(ctx, { ...L.ferris, yaw: toward(L.ferris.x, L.ferris.z, [0, 0]) });
  // More fun: a bridge out to the Ferris islet, a bouncy castle, a see-saw, a candy
  // maypole with dancing children, a juggling clown, balloons and bunting.
  const ferrisAngle = Math.atan2(L.ferris.x, L.ferris.z);
  const bridge = createFairBridge(ctx, { from: polar(ferrisAngle, L.bridge.from), to: polar(ferrisAngle, L.bridge.to), walkers: [
    { kind: 'blondkid', id: 'bridge-boy', side: -.38, phase: 0 }, { kind: 'badgerkid', id: 'bridge-badger', side: .38, phase: .45 }] });
  const castle = createBouncyCastle(ctx, { ...L.castle, kids: [{ kind: 'pigtails', id: 'castle-girl', x: -.5, z: .1, yaw: .4 }, { kind: 'pupkid', id: 'castle-pup', x: .5, z: -.2, yaw: -.5 }] });
  const seesaw = createSeesaw(ctx, { ...L.seesaw, kids: [{ kind: 'chick', id: 'seesaw-chick' }, { kind: 'boy', id: 'seesaw-boy' }] });
  const maypole = createMaypoleRing(ctx, { ...L.maypole, kids: [
    { kind: 'girl', id: 'ring-girl' }, { kind: 'badgerkid', id: 'ring-badger' }, { kind: 'blondkid', id: 'ring-boy' }, { kind: 'pigtails', id: 'ring-pigtails' }, { kind: 'pupkid', id: 'ring-pup' }] });
  const clown = createVillager(ctx, 'clown', L.clown);
  const bunches = createBalloonBunches(ctx, { spots: L.poles.map(([px, pz]) => [px, pz, 4]) });
  createBunting(ctx, { poles: L.poles });
  const dock = addGroup(THREE, scene, 'Dock', 0, 0, 0, L.boat.a);
  const plank = matte(0x8a6a4a);
  mesh(kit.box, plank, -2.4, .05, L.island + 1.6, 1.6, .12, 4.4, dock);
  for (let k = 0; k < 4; k++) for (const sx of [-3.1, -1.7]) mesh(new THREE.CylinderGeometry(.09, .09, 1.4, 5), plank, sx, -.5, L.island - .2 + k * 1.2, 1, 1, 1, dock);
  for (const sx of [-3.1, -1.7]) { mesh(new THREE.CylinderGeometry(.06, .06, 1.2, 5), plank, sx, .6, L.island + 3.6, 1, 1, 1, dock); mesh(kit.round, new THREE.MeshBasicMaterial({ color: 0xffc870 }), sx, 1.3, L.island + 3.6, .12, .15, .12, dock); }

  // Smooth stones along the beach.
  const pebbles = new THREE.InstancedMesh(lobeGeometry(THREE, 2, 1), new THREE.MeshLambertMaterial({ color: 0xffffff }), 46), stoneColor = new THREE.Color();
  for (let i = 0; i < 46; i++) { const a = random() * TAU, r = 15.9 + random() * 1.8, size = .12 + random() * .3, out = Math.abs(Math.atan2(Math.sin(a - DOCK), Math.cos(a - DOCK))) < .3 ? 0 : 1; pebbles.setMatrixAt(i, matrix.compose(p.set(Math.sin(a) * r, .02, Math.cos(a) * r), q.setFromAxisAngle(s.set(0, 1, 0), a * 3), s.set(size * 1.3, size * .6, size).multiplyScalar(out))); pebbles.setColorAt(i, stoneColor.set([0x9a98b4, 0xb8a8b0, 0x8890a8][i % 3])); }
  q.identity();
  pebbles.name = 'Beach stones';
  scene.add(pebbles);

  // Pinocchio on his trampoline, Wick, Chirp on a drum, and the kids chasing.
  const notes = createMusicNotes(THREE, scene, { count: 10, color: 0xfff2a8 });
  const P = L.pinocchio;
  const jumper = addGroup(THREE, scene, 'Pinocchio on the trampoline', P.x, 0, P.z, P.yaw);
  const trampoline = createTrampoline(ctx, { x: 0, z: 0, parent: jumper });
  const pinocchio = createPinocchio({ ...ctx, notes }, { y: trampoline.top, alive: true, lively: true, parent: jumper });
  const ears = createDonkeyBits(THREE, pinocchio.head, pinocchio.character.joints.get('hips'), { r: .22, y: .1, x: .2, tailY: -.03, tailZ: -.12 });
  const wick = createWick(ctx, L.wick);
  const drum = addGroup(THREE, scene, 'Chirp drum', L.chirp.x, 0, L.chirp.z, L.chirp.yaw);
  addPainted(THREE, drum, 'Drum', [{ geometry: turnedGeometry(THREE, [[.4, .04], [.42, .3], [.4, .58]], 20), color: 0xf0506a, low: 0xb03050 }, { geometry: new THREE.CircleGeometry(.41, 20).rotateX(-Math.PI / 2), color: 0xfff6e8, at: [0, .635, 0] },
    ...[.05, .6].map(y => ({ geometry: new THREE.TorusGeometry(.415, .035, 6, 22).rotateX(Math.PI / 2), color: 0xffd98a, at: [0, y, 0] })),
    ...Array.from({ length: 12 }, (_, k) => { const a = k / 12 * TAU; return { geometry: new THREE.CylinderGeometry(.012, .012, .56, 4), color: 0xfff6e8, at: [Math.sin(a) * .425, .32, Math.cos(a) * .425], turn: [0, a, k % 2 ? .2 : -.2] }; })]);
  const chirp = createChirp({ ...ctx, notes }, { x: 0, y: .64, z: 0, perch: false, parent: drum });
  // Chirp chirps a warning: time to go home.
  const chirpTarget = { ...chirp, object: drum, hit: createHitBox(THREE, drum, { radius: .72, y: .8, name: 'Chirp drum hit area' }),
    onTap() { chirp.onTap(); sound('chirp'); sparkles.emit(drum.localToWorld(at.set(0, 1.3, 0)), { amount: 6, spread: .3, speed: .5, size: .07, life: 1.2, tint: 0x9be564 }); } };
  const kidsCenter = L.kids;
  const kids = ['boy', 'girl', 'pupkid', 'chick'].map((kind, k) => ({ kind, k, villager: createVillager(ctx, kind, { x: kidsCenter.x, z: kidsCenter.z + kidsCenter.radius }) }));
  let chase = 0, chaseSpeed = 0, chaseWant = 0, chaseTimer = 0;
  const chasing = {
    update(dt) {
      chaseTimer = Math.max(0, chaseTimer - dt);
      chaseWant = chaseTimer > 0 ? 1 : 0;
      chaseSpeed += (chaseWant - chaseSpeed) * Math.min(1, dt * 2.5);
      chase += dt * (.5 + chaseSpeed * .9) * (reducedMotion() ? .4 : 1);
      for (const { villager, k } of kids) {
        const a = chase + k / kids.length * TAU;
        villager.root.position.set(kidsCenter.x + Math.sin(a) * kidsCenter.radius, 0, kidsCenter.z + Math.cos(a) * kidsCenter.radius);
        villager.root.rotation.y = a + Math.PI / 2; // running round, each after the next
        villager.update(dt);
      }
    },
    reset() { chase = chaseSpeed = chaseWant = chaseTimer = 0; for (const { villager } of kids) villager.reset(); },
  };
  const kidTargets = kids.map(({ villager }) => ({ ...villager, update() {}, onTap() { villager.onTap(); chaseTimer = 2.2; } }));

  // Tap Pinocchio: a big bounce on the trampoline ("poing!", the ears flap), or a
  // "hee-haw!" that makes him cover his mouth (once he has donkey ears). Every other
  // tap after the opening is the story tap: "time to go home" (HOME).
  let bounce = 0, bounceWant = 0, hop = 0, turnTo = 0, leap = -1, ride = 0, rideY = 0;
  const bouncer = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, v) { bounceWant = v === 0 ? (t < .8 ? 1 : 0) : 0; },
    rest() { bounceWant = 0; } });
  const heehaw = () => { ears.wiggle(); pinocchio.sorry(); sound('heehaw'); };
  let homeClock = -1, homeNext = true, settled = false;
  const ready = () => settled && homeClock < 0 && !pinocchio.busy && !bouncer.active;
  const pinocchioTarget = {
    ...pinocchio, object: jumper,
    cinematic: () => {
      if (film.playing || homeClock >= 0 || closeUps.playing) return null;
      if (homeNext && ready()) return HOME_CINEMATIC;
      // (the bouncer takes turns: the leap, then the hee-haw or giggle)
      return settled && !pinocchio.busy && !bouncer.active && (bouncer.variation + 1) % 2 === 0 ? LEAP_CINEMATIC : null;
    },
    onTap() {
      if (homeNext && ready()) { homeClock = 0; homeNext = false; return; }
      if (homeClock >= 0) return; // (he is looking toward home)
      homeNext = true;
      const v = bouncer.trigger();
      if (v === 0) { leap = 0; pinocchio.onTap(); sound('boing'); if (ears.shown) { ears.wiggle(); sound('poing'); } return; }
      if (ears.shown) heehaw(); else { pinocchio.onTap(); sound('giggle'); }
    },
  };
  const homeLook = {
    update(dt) {
      if (homeClock < 0) return;
      const before = homeClock;
      homeClock += dt;
      const passed = t => before < t && homeClock >= t;
      if (passed(HOME.heehaw)) heehaw();
      if (passed(HOME.chirp) && !chirp.busy) chirpTarget.onTap();
      turnTo = smooth((homeClock - HOME.look[0]) / 1.2) * (1 - smooth((homeClock - HOME.look[1] + 1) / 1));
      if (homeClock >= HOME.end) { homeClock = -1; turnTo = 0; }
    },
    reset() { homeClock = -1; homeNext = true; },
  };
  const jumping = {
    update(dt) {
      bouncer.update(dt);
      const calm = reducedMotion() ? .4 : 1;
      bounce += (bounceWant - bounce) * Math.min(1, dt * 4);
      hop += dt * (3 + bounce * .6);
      // A very high leap: one big slow arc up from the trampoline and back down.
      let high = 0, idle = 1;
      if (leap >= 0) { leap += dt; const u = leap / (film.playing ? FILM_LEAP : LEAP.time); high = u < 1 ? 4 * u * (1 - u) * LEAP.height * (film.playing ? .62 : 1) * calm : 0; idle = .2; if (u >= 1) leap = -1; } // a thrown body's arc, in the time it really takes
      const up = (Math.abs(Math.sin(hop)) * (.08 + bounce * .25) * calm * idle + high) * (1 - ride);
      // (in the opening he arrives on foot: `ride` hands his height to the story)
      pinocchio.root.position.y = (trampoline.top + up) * (1 - ride) + rideY * ride;
      trampoline.bounce(Math.max(0, .12 - up) * (1 + bounce * 2) * (1 - ride));
      // He turns toward the sea and the village (west) at the end of the opening and in the story tap.
      jumper.rotation.y = P.yaw + turnTo * -.9;
    },
    reset() { bouncer.reset(); bounce = bounceWant = hop = 0; leap = -1; },
  };

  // The story (played by the film, playtime-watch.js): the boat sails in with Pinocchio and Wick waving on deck; they hop onto
  // the dock and run along it; (cut) they run across the plaza, Pinocchio climbs onto his
  // trampoline, Wick to his spot; they play; pop! the donkey ears; "hee-haw"; a look home.
  const S = PLAYTIME_STEPS;
  const deckP = new THREE.Vector3(1.4, .64, -.6), deckW = new THREE.Vector3(2, .64, -.6); // boat-local deck spots (the dock side)
  const dockP = onDock(-2.2, 19.6), dockW = onDock(-2.2, 19), offP = onDock(-2.2, 17.2), offW = onDock(-2.4, 16.6);
  const runP = createPathMover([[5.6, 0, -2.9], [3.4, 0, -.9], [2.6, 0, 1.3]]);
  const runW = createPathMover([[4.7, 0, -3.2], [2.9, 0, -.9], [.7, 0, .35], [-.7, 0, 1.3], [L.wick.x, 0, L.wick.z]]);
  const W = L.wick;
  const world = new THREE.Vector3(), local = new THREE.Vector3();
  const span = (t, [a, b]) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  const hold = (t, [a, b], edge = .7) => holdFor(t, [a, b - edge], edge);
  const shortest = (a, b, u) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * u;
  const ease = (v, to, dt) => v + (to - v) * Math.min(1, dt * 5);
  let story = 0, filmAt = 0, pRun = 0, wRun = 0;
  const pace = () => { let px = null, pz = null; return (spot, dt) => { const v = px === null || !dt ? 0 : Math.hypot(spot.x - px, spot.z - pz) / dt; px = spot.x; pz = spot.z; return Math.min(1, v / .5); }; }; // legs run only while he moves
  const pPace = pace(), wPace = pace();
  const opening = {
    update(dt) {
      const before = story;
      story = film.playing ? filmAt : story + dt;
      const t = story, passed = k => before < k && t >= k;
      boat.sail(smooth(t / S.docked));
      // Where each of them is (world x, y, z and heading) at this moment.
      let p = null, w = null;
      if (t < S.climb[1]) {
        boat.object.updateMatrixWorld();
        if (t < S.hop[1]) {
          const u = smooth(span(t, S.hop)), facing = toward(dockP[0], dockP[1], [0, 0]) + .5 * (1 - u);
          const a = boat.object.localToWorld(world.copy(deckP)), ax = a.x, ay = a.y, az = a.z;
          const b = boat.object.localToWorld(world.copy(deckW));
          p = { x: ax + (dockP[0] - ax) * u, y: ay * (1 - u) + Math.sin(Math.PI * u) * .5 + .11 * u, z: az + (dockP[1] - az) * u, yaw: facing };
          const v = smooth(span(t, [S.hop[0] + .15, S.hop[1]]));
          w = { x: b.x + (dockW[0] - b.x) * v, y: b.y * (1 - v) + Math.sin(Math.PI * v) * .5 + .11 * v, z: b.z + (dockW[1] - b.z) * v, yaw: facing };
        } else if (t < S.run[0]) {
          const u = span(t, S.dock), yaw = toward(dockP[0], dockP[1], offP);
          p = { x: dockP[0] + (offP[0] - dockP[0]) * u, y: .11, z: dockP[1] + (offP[1] - dockP[1]) * u, yaw, run: 1 };
          w = { x: dockW[0] + (offW[0] - dockW[0]) * u, y: .11, z: dockW[1] + (offW[1] - dockW[1]) * u, yaw, run: 1 };
        } else {
          const u = span(t, [S.run[0], S.run[1]]), there = runP.progress(u), wick = runW.progress(span(t, [S.run[0], S.climb[0]]));
          if (t < S.climb[0]) p = { x: there.position[0], y: 0, z: there.position[2], yaw: there.yaw, run: 1 };
          else { // up onto the trampoline and into the middle
            const c = smooth(span(t, S.climb)), from = runP.progress(1);
            p = { x: from.position[0] + (P.x - from.position[0]) * c, y: trampoline.top * c + Math.sin(Math.PI * c) * .3, z: from.position[2] + (P.z - from.position[2]) * c, yaw: shortest(from.yaw, P.yaw, c) };
          }
          w = { x: wick.position[0], y: 0, z: wick.position[2], yaw: t < S.climb[0] - .3 ? wick.yaw : shortest(runW.progress(1).yaw, W.yaw, smooth(span(t, [S.climb[0] - .3, S.climb[1]]))), run: t < S.climb[0] ? 1 : 0 };
        }
      }
      // Pinocchio lives inside the trampoline group: hand him his spot in its frame.
      if (p) {
        jumper.updateMatrixWorld();
        jumper.worldToLocal(local.set(p.x, 0, p.z));
        Object.assign(pinocchio.travel, { weight: 1, x: local.x, z: local.z, yaw: p.yaw - jumper.rotation.y, skip: pRun = ease(pRun, (p.run ? 1 : 0) * pPace(p, dt), dt), wave: hold(t, S.wave) });
        ride = 1; rideY = p.y;
      } else if (ride > 0) { // on the trampoline: let go of his height softly
        ride = Math.max(0, ride - dt * 2);
        Object.assign(pinocchio.travel, { weight: ride, skip: pRun = ease(pRun, 0, dt), wave: 0 });
      }
      if (w) Object.assign(wick.travel, { weight: 1, x: w.x, z: w.z, yaw: w.yaw, y: w.y, run: wRun = ease(wRun, (w.run ? 1 : 0) * wPace(w, dt), dt) });
      else if (wick.travel.weight > 0) Object.assign(wick.travel, { weight: 0, y: 0, run: 0 });
      if (passed(S.hop[0])) sound('boing');
      if (passed(S.leap) && !reducedMotion()) { leap = 0; sound('boing'); }
      if (passed(S.munch) && !wick.busy) wick.onTap();
      if (passed(S.ears)) {
        ears.show(); wick.donkey.show(); sound('poing');
        for (const head of [pinocchio.head, wick.head]) sparkles.emit(head.localToWorld(at.set(0, .3, 0)), { amount: 12, spread: .35, speed: .8, size: .08, life: 1.2, tint: 0xfff2a8 });
      }
      if (passed(S.heehaw) && !pinocchio.busy) heehaw();
      if (homeClock < 0) turnTo = t < S.settle ? hold(t, S.look, 1) : 0;
      // Play starts: everyone in place, the taps start from their first reaction again.
      if (!settled && t >= S.settle && !pinocchio.busy && !wick.busy && leap < 0) { settled = true; bouncer.reset(); }
    },
    reset() { story = 0; pRun = wRun = 0; settled = false; ears.reset(); turnTo = 0; ride = 0; Object.assign(pinocchio.travel, { weight: 0, skip: 0, wave: 0 }); },
  };

  // Now and then fireworks burst on their own high over the sea.
  let skyClock = 0, skyShot = 0;
  const skyShow = {
    update(dt) {
      skyClock += dt;
      if (skyClock < 4.5) return;
      skyClock = 0; skyShot++;
      const a = DOCK + Math.sin(skyShot * 2.4) * 1.6, r = 30 + (skyShot % 3) * 6;
      fireworks.emit(at.set(Math.sin(a) * r, 13 + (skyShot % 4) * 2, Math.cos(a) * r), { amount: 30, sphere: 3.4, size: .45, life: 2.2, tint: [0xff6b8a, 0xffd166, 0x7bdff2, 0x9be564][skyShot % 4] });
    },
    reset() { skyClock = skyShot = 0; },
  };

  const film = createPlaytimeFilm({
    hero: pinocchio, wick, ears, fireworks: fireworksCart, carousel, lollipops, castle, kids: kidTargets, sound, leapUp: () => { if (leap < 0 && !reducedMotion()) { leap = 0; sound('boing'); } },
    chirp, others: [...maypole.kids, clown, ...bridge.walkers], pinocchio: L.pinocchio, boat: [boatX, boatZ], dock: dockP,
    at: seconds => { filmAt = seconds; },
    start() { // still out at sea, with no donkey ears yet
      sparkles.clear(); fireworks.clear(); notes.clear();
      for (const thing of things) thing.reset();
      story = 0; filmAt = 0; settled = false;
      for (const thing of [opening, boat, opening, jumping, pinocchio]) thing.update(0); // on the boat from the first frame
    },
  });
  // At rest the story has happened: the boat at the dock, the donkey ears on.
  const rest = () => { story = S.settle; settled = true; boat.sail(1); ears.show(); wick.donkey.show(); };
  const ferrisTarget = { ...ferris, cinematic: () => FERRIS_CINEMATIC };
  const closeUps = createCloseUps({ ready: () => !film.playing && settled && homeClock < 0 });
  const targets = [pinocchioTarget, wick, chirpTarget, ...kidTargets, carousel, lollipops, balloons, fireworksCart, boat, ferrisTarget, castle, seesaw, ...maypole.kids, clown, ...bridge.walkers]
    .map(target => (PLAYTIME_CLOSE_UPS[target.id] ? closeUps.wrap(target, PLAYTIME_CLOSE_UPS[target.id]) : target));
  const things = [opening, homeLook, jumping, pinocchio, ears, wick, chirp, chasing, carousel, lollipops, balloons, fireworksCart, boat, ferris, seaLife, bridge, castle, seesaw, maypole, clown, bunches, skyShow];
  mergeColoredParts(THREE, scene, { faces: true }); // fewer draw calls on phones (about 18 characters; the villagers' faces stay still)
  things.push(closeUps, createSunShadows(ctx, sun, { center: [-.2, 0], half: 9, height: 1, intensity: .5, keep: node => !/balloon|bunting/i.test(`${node.name} ${node.parent?.name}`) }));
  rest();
  return Object.assign(template.complete({
    tapTargets: targets.map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music: MUSIC.playtime,
    update(dt) {
      for (const thing of things) thing.update(dt);
      notes.update(dt);
      sparkles.update(dt);
      fireworks.update(dt);
    },
    reset() { film.reset(); sparkles.clear(); fireworks.clear(); notes.clear(); for (const thing of things) thing.reset(); rest(); },
  }), { watch: film });
}
