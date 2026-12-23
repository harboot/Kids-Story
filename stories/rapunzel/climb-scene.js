import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createPerson } from './characters.js';
import { addDuck, addFox, addFrog, addHeron } from './critters.js';
import { createHorse } from './horse.js';
import { metadata } from './metadata.js';
import { addSkyDome } from './sky.js';
import { createBraid, createTowerClearing, TOWER, towerGround } from './tower.js';

// Scene 4: the same tower at purple dusk with the moon rising behind it. Over the
// prince's shoulder, from behind the flowering bush, Dame Gothel walks off into the
// trees with her basket while Rapunzel pulls her braid back up. The prince grins (his
// face), steps out and calls the witch's words; Rapunzel leans out, puzzled (a close-up
// at the window), and lets the braid tumble down, the camera following its tip. He
// climbs it (about 3 s), seen from the side, and the opening ends on him, Rapunzel at
// the lit window and the moon in one frame. Light camera keys and the normal orbit.
export const CLIMB_STEPS = Object.freeze({
  leave: [0, 5], pullUp: [1, 3.4], peek: [0, 4.2], step: [4, 5], call: [5, 6.4], hear: [6.2, 7.8], fall: [7.4, 9.1],
  toBraid: [8.4, 9.3], climb: [9.4, 11.7], settle: 12,
});
const S = CLIMB_STEPS;
const T = TOWER;
const FLOOR = T.height + .43;
export const CLIMB_LAYOUT = Object.freeze({
  rapunzel: { x: T.x, y: FLOOR, z: T.z + T.roomRadius - .55 },
  bush: { x: -3.2, z: 2.3 },
  prince: { hide: [-3.85, 0, 2.85], call: [-1.1, 0, 2.05], braid: [.06, 0, 1.52] },
  gothel: { path: [[2.4, 0, 2.9], [4.6, 0, 2.4], [7.6, 0, 1], [10.4, 0, -.6]] },
  thicket: { x: 11.4, z: -1.1 },
  braidFoot: [T.x, 0, T.z + T.roomRadius + .18],
  horse: { x: -6.8, z: .2, yaw: 1.2 },
  perch: { x: 4.6, z: -4.4 },
  moon: [-10, 15, -46],
  // The little stream from scene 3, winding round the west and back of the clearing.
  stream: [[-22, 5], [-12, 1.5], [-7.5, -2.5], [-4.5, -7.5], [1, -10.5], [8, -12], [22, -13]],
});
const L = CLIMB_LAYOUT;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const HIDE_YAW = yawTo(L.prince.hide, L.braidFoot);
const CALL_YAW = yawTo(L.prince.call, L.braidFoot);
const CLIMB_YAW = yawTo(L.prince.braid, L.braidFoot);
const toCall = createPathMover([L.prince.hide, [-2.6, 0, 2.9], L.prince.call]);
const toBraid = createPathMover([L.prince.call, [-.5, 0, 1.9], L.prince.braid]);
const away = createPathMover(L.gothel.path);
/** How high the prince has climbed when the opening ends. */
export const PRINCE_CLIMBED = 2.4;

export const CLIMB_POSE = {
  position: [5, 5, 7], target: [-1.6, 6.4, .6],
  framing: { verticalFov: 54, maxDistanceScale: 1.2 },
};
export const CLIMB_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // Over the prince's shoulder: Dame Gothel walks off; the braid goes back up.
    { t: 0, look: [-1.8, 1.6, 2.4], angle: -.95, distance: 4, height: .35 },
    { t: 2.4, look: [-1.5, 1.7, 2.3], angle: -.85, distance: 4.3, height: .4 },
    // He peeks over the flowering bush and grins: his face.
    { t: 3.7, look: [-3.85, 1.3, 2.85], angle: 1.6, distance: 2.2, height: .35 },
    // He steps out and calls up.
    { t: 5.3, look: [-1.1, 1.8, 2.05], angle: 1.5, distance: 2.5, height: .05 },
    // Up the tower to the window...
    { t: 6.1, look: [0, 6.2, .9], angle: -.3, distance: 6.6, height: .2 },
    // ...where Rapunzel leans out, puzzled: her face.
    { t: 6.8, look: [0, 9.3, .45], angle: -.35, distance: 2.4, height: .05 },
    { t: 7.5, look: [0, 9.25, .45], angle: -.5, distance: 2.6, height: .05 },
    // The braid tumbles down; the camera follows its tip.
    { t: 8.1, look: [0, 7.6, 1], angle: -.7, distance: 3.4, height: .5 },
    { t: 9, look: [0, 3.8, 1.2], angle: -.7, distance: 5.6, height: .3 },
    // He climbs, looking up: his face from the side, then rising with him.
    { t: 10.2, look: [.06, 2.6, 1.5], angle: 1.7, distance: 2.8, height: .6 },
    { t: 11.2, look: [.06, 3.6, 1.5], angle: 1.25, distance: 4.2, height: .8 },
  ],
});
// The prince's story tap: close beside him on the braid while he climbs a little more.
export const CLIMB_REPLAY = Object.freeze({
  duration: 4.8, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [.06, PRINCE_CLIMBED + 1.6, 1.5], angle: 1.5, distance: 3.2, height: .4 },
    { t: 3.6, look: [.06, PRINCE_CLIMBED + 1.8, 1.5], angle: 1.3, distance: 3.2, height: .5 },
  ],
});
// Scene 4's own dusk life (the shared clearing's props are in tower.js), [x, z, radius,
// height]: reeds and cattails at the stream's bends, a heron in the water, a fox at the
// forest edge, the hay and bucket by the horse. All of it lies off the characters' paths and away
// from the low opening shots (which stay south-west of the tower, z > 1.5).
export const CLIMB_PROPS = Object.freeze([
  [-10.9, -.9, .45, 1.1], [-7.05, -5.3, .45, 1.1], [-3.1, -9.5, .45, 1.1], [2.9, -12, .45, 1.1], [9.3, -13.15, .45, 1.1], // cattails
  [6.2, -11.8, .5, 1.25], // heron
  [-12.6, -5.2, .5, .8], // fox
  [-5.95, .2, .55, .45], [-4.85, .3, .3, .4], // hay and bucket
]);
export function climbGround(x, z) {
  let ground = towerGround(x, z);
  for (const [px, pz, r, h] of CLIMB_PROPS) if (Math.hypot(x - px, z - pz) < r) ground = Math.max(ground, h);
  return ground;
}

export function createClimbScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'climb'),
    renderScene: scene, ...CLIMB_POSE, intro: CLIMB_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, box } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0x9a86b4, fog: [18, 62], fogColor: 0xa48eb8,
    hemisphere: [0xe4d4f0, 0x5e5c6a, 1.95],
    sun: { color: 0xffbe94, intensity: 1.35, position: [10, 5, 8] },
  });
  // Cool moonlight from behind the tower, so faces and the braid read in the dusk.
  const moonlight = new THREE.DirectionalLight(0xbcc8ff, .55);
  moonlight.name = 'Moonlight';
  moonlight.position.set(-10, 15, -30);
  scene.add(moonlight);
  // A dusk sky: deep violet overhead, pink and orange where the sun has just set, and
  // the first stars.
  addSkyDome(THREE, scene, { top: 0x3e3a7c, horizon: 0xf2a68c, below: 0xa48eb8,
    sun: { direction: [1, .02, .35], color: 0xffd0a0, glow: 0xff9a7a, size: 5 } });
  const starPoints = [];
  for (let i = 0; i < 70; i++) {
    const a = i * 2.39996, up = .35 + (i * .618 % 1) * .6, r = 84;
    starPoints.push(Math.cos(a) * Math.sqrt(1 - up * up) * r, up * r, Math.sin(a) * Math.sqrt(1 - up * up) * r);
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starPoints, 3));
  const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xfff8e8, size: 1.1, fog: false, transparent: true, opacity: .85 }));
  stars.name = 'Stars';
  scene.add(stars);
  const sound = createStorySound(audio);
  const set = createTowerClearing(THREE, scene, kit, { grass: 0x627a5e, moss: 0x56704e, windowLight: 0xffe09a, roomGlow: 0xffd28c, stream: L.stream });

  // The stream: flat water following its bends, pebbles and reeds on the banks.
  const brook = addGroup(THREE, scene, 'Little stream');
  const water = new THREE.MeshLambertMaterial({ color: 0x5f84b4 }), bank = matte(0x4e6248);
  const glint = new THREE.MeshBasicMaterial({ color: 0xd8dcff });
  for (let i = 0; i < L.stream.length - 1; i++) {
    const [x0, z0] = L.stream[i], [x1, z1] = L.stream[i + 1];
    const length = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(x1 - x0, z1 - z0);
    mesh(box, bank, (x0 + x1) / 2, .006, (z0 + z1) / 2, 1.9, .02, length + 1, brook).rotation.y = yaw;
    mesh(box, water, (x0 + x1) / 2, .018, (z0 + z1) / 2, 1.3, .02, length + 1, brook).rotation.y = yaw;
    for (let k = 0; k < length; k += 1.3) {
      const u = k / length, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u, side = (k / 1.3) % 2 < 1 ? 1 : -1;
      const nx = Math.cos(yaw) * side, nz = -Math.sin(yaw) * side;
      mesh(kit.facet, matte(0x8a857c), x + nx * .85, .05, z + nz * .85, .18, .1, .14, brook);
      if ((k / 1.3 | 0) % 3 === 0) mesh(box, matte(0x5a7a44), x + nx * 1.05, .3, z + nz * 1.05, .04, .6, .04, brook);
      if ((k / 1.3 | 0) % 4 === 1) mesh(box, glint, x - nx * .2, .032, z - nz * .2, .03, .01, .5, brook).rotation.y = yaw;
    }
  }
  // The thicket at the clearing's edge where Dame Gothel disappears.
  for (const [dx, dz, s] of [[0, 0, 1], [.8, 1.1, .8], [-.4, -1.2, .9], [.9, -.4, .7]]) {
    mesh(round, matte(dz > 0 ? 0x3f6a44 : 0x46724a), L.thicket.x + dx, .75 * s, L.thicket.z + dz, .9 * s, .85 * s, .8 * s, set.tower.parent);
  }

  const rapunzel = createPerson(THREE, scene, kit, 'rapunzel', L.rapunzel.x, L.rapunzel.z, 0, sound, { tapSound: 'sing' });
  rapunzel.object.position.y = L.rapunzel.y;
  const sillLocal = [0, T.sill + .03 - L.rapunzel.y, T.z + T.roomRadius + .2 - L.rapunzel.z];
  const braid = createBraid(THREE, kit, rapunzel.object, { from: [.1, 1.45, .08], sill: sillLocal, ground: -L.rapunzel.y, glow: 1.9 });
  const coil = addGroup(THREE, rapunzel.grip, 'Braid coil', 0, -.05, .05);
  for (let i = 0; i < 3; i++) mesh(new THREE.TorusGeometry(.1 + i * .03, .035, 5, 10), matte(i % 2 ? 0xf3cf6e : 0xe8b84f), 0, i * .03, 0, 1, 1, 1, coil).rotation.x = Math.PI / 2;
  const prince = createPerson(THREE, scene, kit, 'prince', L.prince.hide[0], L.prince.hide[2], HIDE_YAW, sound);
  const start = away.progress(0);
  const gothel = createPerson(THREE, scene, kit, 'gothel', start.position[0], start.position[2], start.yaw, sound, { tapSound: 'wag' });
  // Her basket, empty now, on her arm as she goes home.
  const basket = addGroup(THREE, gothel.grip, 'Basket in hand', 0, -.1, 0);
  mesh(new THREE.CylinderGeometry(.16, .12, .14, 8, 1, true), matte(0xb08850), 0, 0, 0, 1, 1, 1, basket);
  mesh(new THREE.TorusGeometry(.13, .015, 4, 10, Math.PI), matte(0x8a6a40), 0, .06, 0, 1, 1, 1, basket);
  // The prince's horse grazes, tied by its reins to a post.
  const horse = createHorse(THREE, scene, kit, L.horse.x, L.horse.z, L.horse.yaw, sound);
  const post = [L.horse.x + Math.sin(L.horse.yaw) * 1.5, L.horse.z + Math.cos(L.horse.yaw) * 1.5];
  mesh(box, matte(0x6a5040), post[0], .6, post[1], .12, 1.2, .12);
  const tie = mesh(box, matte(0x5a3e2e), (post[0] + L.horse.x + Math.sin(L.horse.yaw) * .9) / 2, .9, (post[1] + L.horse.z + Math.cos(L.horse.yaw) * .9) / 2, .02, .02, .75);
  tie.rotation.set(-.35, L.horse.yaw, 0);

  // The flowering bush the prince hides behind (its flowers open on a tap).
  const bush = addGroup(THREE, scene, 'Flowering bush', L.bush.x, 0, L.bush.z);
  for (let i = 0; i < 7; i++) mesh(round, matte(i % 2 ? 0x3f6a44 : 0x4a7a4c), Math.cos(i * 1.3) * .5, .42 + (i % 3) * .14, Math.sin(i * 1.3) * .36, .6, .46, .5, bush);
  const blooms = [];
  for (let i = 0; i < 16; i++) {
    const bloom = addGroup(THREE, bush, 'Bush flower', Math.cos(i * 2.1) * .66, .4 + (i % 4) * .16, Math.sin(i * 2.1) * .48 + .08);
    mesh(round, matte(i % 3 ? (i % 2 ? 0xf2a6c8 : 0xffffff) : 0xffd6ea), 0, 0, 0, .09, .09, .06, bloom);
    blooms.push(bloom);
  }
  // A dead branch with an owl, the rising moon, and fireflies round the bush.
  const perch = addGroup(THREE, scene, 'Owl perch', L.perch.x, 0, L.perch.z);
  mesh(box, matte(0x5a4434), 0, 1.3, 0, .2, 2.6, .2, perch);
  mesh(box, matte(0x5a4434), .3, 2.4, 0, .8, .1, .1, perch);
  const owl = addGroup(THREE, perch, 'Owl', .45, 2.45, 0);
  const owlHead = addGroup(THREE, owl, 'Owl head', 0, .32, 0);
  mesh(round, matte(0x8a6e52), 0, .15, 0, .16, .2, .14, owl);
  mesh(round, matte(0xd8c6a0), 0, .14, .09, .1, .13, .06, owl);
  mesh(round, matte(0x8a6e52), 0, 0, 0, .14, .12, .13, owlHead);
  for (const side of [-1, 1]) {
    mesh(round, matte(0xf2d060), side * .06, .01, .11, .045, .045, .02, owlHead);
    mesh(new THREE.ConeGeometry(.03, .08, 4), matte(0x8a6e52), side * .08, .12, 0, 1, 1, 1, owlHead);
  }
  const moon = addGroup(THREE, scene, 'Rising moon', ...L.moon);
  mesh(new THREE.CircleGeometry(3.2, 16), new THREE.MeshBasicMaterial({ color: 0xfff2c8, fog: false }), 0, 0, 0, 1, 1, 1, moon);
  const halo = mesh(new THREE.CircleGeometry(5.4, 16), new THREE.MeshBasicMaterial({ color: 0xe8dcf4, fog: false, transparent: true, opacity: .32 }), 0, 0, -.1, 1, 1, 1, moon);
  mesh(new THREE.CircleGeometry(8, 16), new THREE.MeshBasicMaterial({ color: 0xd8c8f0, fog: false, transparent: true, opacity: .14 }), 0, 0, -.2, 1, 1, 1, moon);
  halo.name = 'Moon halo';
  moon.lookAt(0, 4, 0);
  const glow = new THREE.MeshBasicMaterial({ color: 0xfaf690 });
  const fireflies = addGroup(THREE, scene, 'Fireflies', L.bush.x + .4, 0, L.bush.z + .2);
  const flies = Array.from({ length: 14 }, (_, i) => {
    const fly = mesh(round, glow, 0, 0, 0, .055, .055, .055, fireflies);
    fly.name = 'Firefly';
    return { fly, phase: i * .63 };
  });

  // Dusk life by the stream and the forest edge (user, 2026-12-19: a busier set).
  const dusk = addGroup(THREE, scene, 'Dusk life');
  const P = CLIMB_PROPS;
  // Lily pads with white water lilies on the stream, and frogs sitting on two of them.
  const pad = new THREE.CylinderGeometry(.24, .24, .02, 9);
  [[-9.6, -.8], [-5.65, -5.8], [-1.25, -9.4], [4.5, -11.35]].forEach(([x, z], i) => {
    for (let k = 0; k < 3; k++) mesh(pad, matte(k % 2 ? 0x4f8a4a : 0x5f9a52), x + (k - 1) * .36, .035, z + (k % 2) * .28, 1, 1, 1, dusk);
    for (let k = 0; k < 4; k++) mesh(kit.facet, matte(k % 2 ? 0xf8f4ff : 0xf2d6e8), x + .36 + Math.cos(k * 1.57) * .06, .08, z + Math.sin(k * 1.57) * .06, .06, .04, .04, dusk).rotation.y = k * .8;
    mesh(round, matte(0xf2d060), x + .36, .1, z, .03, .03, .03, dusk);
    if (i % 2) addFrog(THREE, kit, dusk, x - .36, .045, z, 1.2 + i);
  });
  // Cattails and reeds at the bends, a heron fishing, and ducks resting on the bank.
  P.slice(0, 5).forEach(([x, z], i) => {
    for (let k = 0; k < 7; k++) {
      const a = k * 2.4 + i, r = .1 + (k % 3) * .1, h = .7 + (k % 3) * .14, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
      mesh(box, matte(k % 2 ? 0x5a7a44 : 0x6a8a4a), px, h / 2, pz, .025, h, .025, dusk).rotation.z = (k - 3) * .05;
      if (k % 2 === 0) mesh(box, matte(0x6a4a2e), px, h - .06, pz, .055, .18, .055, dusk);
    }
  });
  addHeron(THREE, kit, dusk, P[5][0], .03, P[5][1], -2.2);
  addDuck(THREE, kit, dusk, -2.9, 0, -6.55, 2.4, { drake: true });
  addDuck(THREE, kit, dusk, -2.36, 0, -6.85, 2.1);
  addDuck(THREE, kit, dusk, -1.97, 0, -7.06, 2.8, { small: true });
  // A fox at the forest edge, watching.
  addFox(THREE, kit, dusk, P[6][0], P[6][1], 1.1);
  // Hay and a water bucket by the grazing horse, and a lantern lit on its post.
  for (let k = 0; k < 5; k++) mesh(kit.facet, matte(k % 2 ? 0xe0c070 : 0xd0a850), P[7][0] + Math.cos(k * 1.3) * .22, .14 + (k % 2) * .08, P[7][1] + Math.sin(k * 1.3) * .2, .3, .16, .26, dusk);
  mesh(new THREE.CylinderGeometry(.17, .14, .32, 10), matte(0x7a5a3e), P[8][0], .16, P[8][1], 1, 1, 1, dusk);
  mesh(new THREE.CylinderGeometry(.15, .15, .02, 10), new THREE.MeshBasicMaterial({ color: 0x7a96c0 }), P[8][0], .3, P[8][1], 1, 1, 1, dusk);
  mesh(box, matte(0x3a3340), post[0], 1.22, post[1], .26, .04, .04, dusk);
  const lantern = addGroup(THREE, dusk, 'Post lantern', post[0] + .12, 1.02, post[1]);
  mesh(box, matte(0x3a3340), 0, .16, 0, .14, .03, .14, lantern);
  mesh(box, new THREE.MeshBasicMaterial({ color: 0xffd27a }), 0, 0, 0, .1, .2, .1, lantern);
  mesh(new THREE.SphereGeometry(.28, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc060, transparent: true, opacity: .22, depthWrite: false }), 0, 0, 0, 1, 1, 1, lantern);
  // Night flowers that glow pale in the dusk, and glowing toadstools by stones and roots.
  const moonBloom = new THREE.MeshBasicMaterial({ color: 0xf0f2ff }), toadGlow = new THREE.MeshBasicMaterial({ color: 0x9ae8e0 });
  for (const [x, z] of [[-9, 2.2], [-3.4, -5.6], [2.8, -8.4], [8.6, -9.2], [-11.4, -3.4], [12.6, 6.4]]) {
    for (let k = 0; k < 6; k++) {
      const a = k * 2.4 + x, r = .12 + (k % 3) * .1, h = .22 + (k % 2) * .1;
      mesh(box, matte(0x3f6a3e), x + Math.cos(a) * r, h / 2, z + Math.sin(a) * r, .02, h, .02, dusk);
      mesh(round, moonBloom, x + Math.cos(a) * r, h, z + Math.sin(a) * r, .06, .035, .06, dusk);
    }
  }
  for (const [x, z] of [[7.6, -5.4], [5.2, -3.6], [-8.8, -6.4], [-10.2, 3.6], [-6.8, -9.4], [10.8, 4.4]]) {
    for (let k = 0; k < 3; k++) {
      mesh(box, matte(0xe8e0d0), x + k * .14, .06, z + (k % 2) * .1, .03, .12, .03, dusk);
      mesh(new THREE.SphereGeometry(.07, 7, 3, 0, Math.PI * 2, 0, Math.PI / 2), toadGlow, x + k * .14, .11, z + (k % 2) * .1, 1, .7, 1, dusk);
    }
  }
  // Fireflies over the whole meadow (they drift up and down together), and bats
  // wheeling in front of the moon.
  const meadowFlies = addGroup(THREE, scene, 'Meadow fireflies');
  for (let i = 0; i < 30; i++) {
    const a = i * 2.39996, r = 7 + (i % 7) * 1.1;
    const x = Math.sin(a) * r, z = Math.cos(a) * r - 1;
    if (z > 1.5 && x > -8 && x < 6) continue;
    mesh(round, glow, x, .5 + (i % 5) * .3, z, .045, .045, .045, meadowFlies);
  }
  const bats = addGroup(THREE, scene, 'Bats', L.moon[0] * .8, L.moon[1] * .8, L.moon[2] * .8);
  bats.scale.setScalar(1.6);
  const batWing = matte(0x2a2436);
  for (let i = 0; i < 5; i++) {
    const bat = addGroup(THREE, bats, 'Bat', Math.cos(i * 1.26) * (2.4 + i * .5), Math.sin(i * 2.1) * 1.4, Math.sin(i * 1.26) * (2.4 + i * .5), i * 1.26);
    mesh(round, batWing, 0, 0, 0, .14, .12, .2, bat);
    for (const side of [-1, 1]) mesh(box, batWing, side * .34, .05, 0, .55, .03, .26, bat).rotation.z = side * .35;
  }

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !prince.busy });
  const climbAgain = createActionClock(CLIMB_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: CLIMB_REPLAY,
    ready: () => clock.settled && !climbAgain.active,
    playing: () => climbAgain.active,
    start() { climbAgain.start(); sound('climb'); },
    react() { prince.onTap(); },
  });
  const bloom = createActionClock(2.2), hoot = createActionClock(2.3), shine = createActionClock(2.4), swarm = createActionClock(2.4);
  let heading = HIDE_YAW, gHeading = start.yaw, idle = 0, swing = 0;

  function update(dt) {
    idle += dt;
    swing += dt * 1.2;
    const t = clock.update(dt), again = climbAgain.update(dt), settled = clock.settled;
    if (!reducedMotion()) {
      if (clock.passed(S.peek[0])) sound('owl');
      if (clock.passed(S.call[0])) sound('call');
      if (clock.passed(S.fall[0])) sound('braid');
      if (clock.passed(S.climb[0])) sound('climb');
    }
    // The braid goes up after the witch, and comes down again for the prince.
    const length = settled ? 1 : t < S.fall[0] ? 1 - smooth(span(t, S.pullUp)) : smooth(span(t, S.fall));
    braid.setLength(braid.length * length);
    coil.visible = length < .05;
    const swayK = .5 + (again < 0 ? 0 : .5 * hold(again, [.6, 4.2], .6));
    braid.sway(.04 * swayK * Math.sin(swing), .03 * swayK * Math.cos(swing * .8));
    // She hears a voice that is not the witch's: she leans out, puzzled, then lets it down.
    const hearing = settled ? 0 : hold(t, S.hear, .5);
    rapunzel.pose(dt, {
      hold: coil.visible ? .9 - .4 * hearing : 0,
      bow: Math.max(.3 * hearing, .4 * (settled ? 0 : hold(t, [S.fall[0] - .3, S.fall[1] - .4], .5))),
      look: .3 * hearing * Math.sin(idle * 1.4), lookUp: -.35 - .15 * hearing,
      expression: settled || hearing > .3 || t > S.fall[1] ? 'surprised' : 'smile',
      talking: !settled && (hold(t, [1, 2.6], .3) > .5),
    });

    // Dame Gothel walks off into the trees and is gone.
    const g = away.progress(settled ? 1 : smooth(span(t, S.leave)));
    gothel.object.position.set(...g.position);
    gHeading = turnToward(gHeading, g.yaw, dt, 3);
    gothel.object.rotation.y = gHeading;
    gothel.object.visible = !settled && t < S.leave[1] - .05;
    gothel.pose(dt, { walk: settled ? 0 : hold(t, [S.leave[0], S.leave[1] - .1], .3), hold: .45 });

    // The prince peeks, steps out to call, walks to the braid and climbs.
    let spot, facing;
    if (settled || t >= S.toBraid[1]) { spot = L.prince.braid; facing = CLIMB_YAW; }
    else if (t >= S.toBraid[0]) { const p = toBraid.progress(smooth(span(t, S.toBraid))); spot = p.position; facing = p.yaw; }
    else if (t >= S.step[1]) { spot = L.prince.call; facing = CALL_YAW; }
    else if (t >= S.step[0]) { const p = toCall.progress(smooth(span(t, S.step))); spot = p.position; facing = p.yaw; }
    else { spot = L.prince.hide; facing = HIDE_YAW; }
    heading = settled ? CLIMB_YAW : turnToward(heading, facing, dt, 3.2);
    const extra = again < 0 ? 0 : .35 * Math.sin(Math.PI * Math.min(1, again / 4));
    const up = (settled ? PRINCE_CLIMBED : PRINCE_CLIMBED * smooth(span(t, S.climb))) + extra;
    prince.object.position.set(spot[0], up, spot[2]);
    prince.object.rotation.y = heading;
    const peeking = settled ? 0 : hold(t, S.peek, .5);
    const calling = settled ? 0 : hold(t, S.call, .45);
    const climbing = settled ? 1 : hold(t, [S.climb[0] - .3, S.settle + 5], .4);
    // While she walks away he follows her with his eyes (to his right), then grins.
    const watching = settled ? 0 : hold(t, [0, 2.9], .5);
    prince.pose(dt, {
      walk: settled ? 0 : hold(t, [S.step[0], S.step[1] - .1], .25) + hold(t, [S.toBraid[0], S.toBraid[1] - .1], .25),
      crouch: .3 * peeking, look: -.6 * watching, lookUp: Math.max(calling, .5 * climbing, .3 * peeking * (1 - watching)), open: .4 * calling,
      climb: climbing * (.9 + .1 * Math.sin(idle * 1.8)), talking: calling > .5,
      expression: watching > .3 ? 'surprised' : 'smile',
    });
    horse.pose(dt, { graze: .6 + .15 * Math.sin(idle * .5) });
    meadowFlies.position.y = .25 * Math.sin(idle * .7);
    bats.rotation.y = idle * .18;

    // Props.
    const b = bloom.update(dt), bK = b < 0 ? 0 : hold(b, [0, 1.7], .4);
    blooms.forEach((flower, i) => { flower.scale.setScalar(1 + .9 * bK * Math.max(0, Math.sin(b * 4 + i))); });
    const h = hoot.update(dt), hK = h < 0 ? 0 : hold(h, [0, 1.8], .45);
    owlHead.rotation.y = .3 * Math.sin(idle * .4) + 1.6 * hK;
    const s = shine.update(dt), sK = s < 0 ? 0 : hold(s, [0, 1.9], .45);
    halo.scale.setScalar(1 + .45 * sK);
    const f = swarm.update(dt), fK = f < 0 ? 0 : hold(f, [0, 1.9], .45);
    flies.forEach(({ fly, phase }) => {
      const a = idle * .6 + phase * 3;
      const r = 1.1 + .6 * Math.sin(phase * 5) - .7 * fK;
      fly.position.set(Math.cos(a) * r, .8 + .5 * Math.sin(a * 1.3 + phase) + 1.2 * fK, Math.sin(a) * r);
    });
  }

  function reset() {
    idle = 0;
    swing = 0;
    heading = HIDE_YAW;
    gHeading = start.yaw;
    for (const action of [clock, climbAgain, storyTap, bloom, hoot, shine, swarm]) action.reset();
    for (const actor of [rapunzel, prince, gothel, horse]) actor.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const prop = (id, object, radius, y, action, cue) => ({ id, object, hit: createHitBox(THREE, object, { radius, y }),
    onTap() { action.start(); sound(cue); } });
  return template.complete({
    update, reset, music: MUSIC.climb,
    tapTargets: [
      { ...prince, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      rapunzel, horse,
      prop('flowering-bush', bush, .9, .7, bloom, 'leaves'),
      prop('owl', perch, .6, 2.6, hoot, 'owl'),
      prop('moon', moon, 3.5, 0, shine, 'bell'),
      prop('fireflies', fireflies, 1.2, 1, swarm, 'chirp'),
    ].map(toTapTarget),
  });
}
