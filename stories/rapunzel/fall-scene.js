import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createShadowClock } from '../../core/shadow-clock.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { addPrinceHat, createPerson } from './characters.js';
import { addClearingHorizon } from './clearing-nature.js';
import { addFlowerBush, addMoon, addOwlTree } from './climb-dusk.js';
import { closeUpPlan, createCloseUps } from './closeups.js';
import { addBadger, createButterfly } from './critters.js';
import { createFallFilm, FALL_FILM as F } from './fall-watch.js';
import { addLantern } from './garden-props.js';
import { createHorse } from './horse.js';
import { metadata } from './metadata.js';
import { createPainter } from './painted.js';
import { addSkyDome, addStars } from './sky.js';
import { createTowerClearing, TOWER, towerGround } from './tower.js';
import { createBraid, handOverHand } from './tower-braid.js';
import { grassTuft } from './valley-land.js';

// Scene 8: the tower at night in the wind (leaves fly, clouds drift across the moon, no
// lightning). The prince calls, the braid comes down and he climbs, but at the top Dame
// Gothel leans out of the window: "Rapunzel is gone!" (stern, not scary). He slides down,
// lets go and drops softly back into the rose bush, where he sits; his cap flies off onto
// the grass. He climbs out with his eyes shut, finds a branch to feel his way with, and
// wanders slowly away. The camera never shows a hurt.
/** The film's script, in its own seconds. */
export const FALL_STEPS = Object.freeze({
  call: [7, 11.4], lower: [13.2, 17.6], toBraid: [17.2, 18.6], climb: [19.2, 28.4], reveal: [25.8, 72], gone: [31.8, 36.6], heart: [37.6, 43], slide: [43.9, 46.3], drop: [46.3, 47.3],
  sit: [47.3, 56.2], rise: [55.9, 57.8], feel: [58, 61], find: [62, 64], wander: [64.2, 68], far: [67.5, 76], settle: 76,
});
/** When he has changed place in the dark between two shots. */
const CUTS = [F.top, F.slide, F.bush];
const S = FALL_STEPS;
const T = TOWER;
const FLOOR = T.height + .43;
export const FALL_LAYOUT = Object.freeze({
  window: { x: T.x, y: FLOOR, z: T.z + T.roomRadius - .55, back: .9 },
  prince: { call: [-1.1, 0, 2.05], braid: [.06, 0, 1.52], seat: [.85, 0, 2.4], landed: [1.7, 0, 3.05], wander: [2.75, 0, 4.35], far: [5, 0, 7.13] },
  bush: { x: .8, z: 2.3 },
  braidFoot: [T.x, 0, T.z + T.roomRadius + .18],
  horse: { x: -3.8, z: 4.6, yaw: 2.3 },
  perch: { x: 4.6, z: -4.4 },
  moon: [-6, 20, -40],
});
const L = FALL_LAYOUT;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const CALL_YAW = yawTo(L.prince.call, L.braidFoot);
const CLIMB_YAW = yawTo(L.prince.braid, L.braidFoot);
// After the fall he faces out over the clearing, his eyes shut.
export const LOST_YAW = yawTo(L.prince.landed, L.prince.wander);
const toBraid = createPathMover([L.prince.call, [-.5, 0, 1.9], L.prince.braid]);
/** How high he climbs before the witch looks out, and how low he slides before he lets go. */
export const TOP_CLIMB = 4.6;
export const LET_GO = 1.7;
const SEAT_Y = .5, PULLS = 9, AT_TOP = [6, 6.4];
/** How far through [a, b] the time `t` is, 0..1. */
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export const FALL_POSE = {
  position: [6.5, 3, 10], target: [1.1, 2.7, .6],
  framing: { verticalFov: 54, maxDistanceScale: 1.2 },
};
// The prince's story tap: close by him while he feels his way, eyes shut.
export const FEEL_REPLAY = Object.freeze({
  duration: 4.6, fromPose: true, absolute: true,
  keys: [
    { t: 1.1, look: [2.75, 1.55, 4.35], angle: .7, distance: 2.6, height: .2 },
    { t: 3.4, look: [2.75, 1.55, 4.35], angle: .85, distance: 2.6, height: .2 },
  ],
});
/** Close-ups of what is small or far from the camera's spot (closeups.js). */
const near = plan => closeUpPlan({ from: FALL_POSE, ...plan });
export const FALL_CLOSEUPS = Object.freeze({
  gothel: near({ look: [0, 9.3, .6], angle: .3, distance: 2.9, height: -.15, arrive: 1.5, back: 1.5 }),
  horse: near({ look: [-3.7, 1.35, 4.6], angle: .5, distance: 3.4, height: .6, arrive: 1.5, back: 1.5 }),
  'thorn-bush': near({ look: [.8, .8, 2.35], angle: -.3, distance: 2.6, height: 1, arrive: 1.5, back: 1.5 }),
  'prince-cap': near({ look: [2.2, .15, 4.6], angle: .1, distance: 1.9, height: 1.35 }),
  owl: near({ look: [5.05, 2.85, -4.35], angle: .15, distance: 1.9, height: .1, arrive: 1.5, back: 1.5 }),
});
// Scene 8's own windy-night props (the shared clearing's are in tower.js), [x, z,
// radius, height]: the prince's lantern on a pole by his horse and a signpost at the
// forest path. Both stand off his path and outside the camera's swings.
export const FALL_PROPS = Object.freeze([
  [-5.3, 3.4, .35, 1.75], // lantern pole
  [-7.2, 6.2, .35, 1.6], // signpost
]);
export function fallGround(x, z) {
  if (Math.hypot(x - L.bush.x, z - L.bush.z) < 1.1) return 1.3;
  let ground = towerGround(x, z);
  for (const [px, pz, r, h] of FALL_PROPS) if (Math.hypot(x - px, z - pz) < r) ground = Math.max(ground, h);
  return ground;
}

export function createFallScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'fall'),
    renderScene: scene, ...FALL_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, box } = kit;
  const { sun } = setupSceneLighting(THREE, scene, {
    sky: 0x2e3858, fog: [16, 60], fogColor: 0x34406a,
    hemisphere: [0xb4c0e8, 0x4e5262, 2.1],
    sun: { color: 0xc8d4ff, intensity: 1.35, position: [-6, 10, 8] },
  });
  // Moonlight from the moon behind the tower: a cool rim on the tower and the figures.
  const moonlight = new THREE.DirectionalLight(0xbcc8ff, .6);
  moonlight.name = 'Moonlight';
  moonlight.position.set(...L.moon);
  scene.add(moonlight);
  // A night sky: deep blue overhead, paler at the horizon, with stars.
  addSkyDome(THREE, scene, { top: 0x121a3c, horizon: 0x4a5a8c, below: 0x34406a });
  addStars(THREE, scene, { count: 110 }).material.opacity = .85;
  addClearingHorizon(THREE, scene, kit, { mountain: 0x3c486e, snow: 0x7f8cb4, cloud: 0x56628e, glow: 0x1c2444 });
  const sound = createStorySound(audio);
  const set = createTowerClearing(THREE, scene, kit, { grass: 0x4e6650, moss: 0x445a46, windowLight: 0xffc870 });

  // Dame Gothel waits back in the window with the cut braid tied to a hook.
  const gothel = createPerson(THREE, scene, kit, 'gothel', L.window.x, L.window.z - L.window.back, 0, sound, { tapSound: 'wag' });
  gothel.object.position.y = L.window.y;
  const sill = [0, T.sill + .03 - L.window.y, T.z + T.roomRadius + .2 - L.window.z];
  const hook = addGroup(THREE, scene, 'Window hook', L.window.x, L.window.y, L.window.z);
  mesh(box, matte(0x3a3530), 0, sill[1] + .02, sill[2] - .2, .12, .06, .12, hook);
  const braid = createBraid(THREE, kit, hook, { from: [0, sill[1] + .05, sill[2] - .2], sill, ground: -L.window.y });
  const prince = createPerson(THREE, scene, kit, 'prince', L.prince.call[0], L.prince.call[2], CALL_YAW, sound, { hat: false });
  const cap = addPrinceHat(THREE, kit, scene);
  const horse = createHorse(THREE, scene, kit, L.horse.x, L.horse.z, L.horse.yaw, sound);

  // The thorn bush below the window: a rose bush in flower among its arching, thorny canes.
  const { bush, blooms: roses } = addFlowerBush(THREE, scene, 'Thorn bush', L.bush.x, L.bush.z, { size: 1.18, count: 20, greens: [0x26462f, 0x2f5539, 0x3c6645, 0x4c7850], petals: [0xf06a9a, 0xf8a6c8, 0xd84a7c], flowerName: 'Rose' });
  const canes = createPainter(THREE), thorn = new THREE.ConeGeometry(.014, .075, 4).translate(0, .04, 0);
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4, reach = .95 + .25 * Math.sin(i * 1.7), tall = .9 + .35 * Math.sin(i * 2.9);
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(Math.cos(a) * .2, .05, Math.sin(a) * .2), new THREE.Vector3(Math.cos(a) * reach * .6, tall * 1.5, Math.sin(a) * reach * .55), new THREE.Vector3(Math.cos(a) * reach * 1.15, tall * .55, Math.sin(a) * reach));
    canes.add(new THREE.TubeGeometry(curve, 10, .017, 5), i % 2 ? 0x6a4f3a : 0x5c6a42);
    for (let k = 2; k < 9; k++) { const p = curve.getPoint(k / 10); canes.add(thorn, 0xc8ac78, { at: [p.x, p.y, p.z], turn: [1 - (k % 2) * 2, k * 2.1 + i, 0] }); }
  }
  canes.mesh('Thorny canes', bush);
  // Leaves and rose petals in the wind, each kind one instanced mesh.
  const blown = (name, tones, count, size, spot) => {
    const shape = new THREE.OctahedronGeometry(1, 0), mesh = new THREE.InstancedMesh(shape, new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), count);
    const matrix = new THREE.Matrix4(), turn = new THREE.Quaternion(), euler = new THREE.Euler(), at = new THREE.Vector3(), scale = new THREE.Vector3(...size), color = new THREE.Color();
    for (let i = 0; i < count; i++) mesh.setColorAt(i, color.set(tones[i % tones.length]));
    mesh.name = name;
    mesh.frustumCulled = false;
    scene.add(mesh);
    return wind => {
      for (let i = 0; i < count; i++) { at.set(...spot(i, wind)); mesh.setMatrixAt(i, matrix.compose(at, turn.setFromEuler(euler.set(wind * 2 + i * .7, wind + i * .7, i)), scale)); }
      mesh.instanceMatrix.needsUpdate = true;
    };
  };
  const blowLeaves = blown('Blowing leaves', [0x8aa050, 0xc8a04a, 0x6a8a44, 0xb8642e], 44, [.085, .016, .055], (i, wind) => {
    const a = wind * .5 + i * 2.13, r = 2.5 + (i % 5) * 1.6;
    return [Math.cos(a) * r, .6 + (i % 6) * 1.3 + .6 * Math.sin(wind + i * .71), Math.sin(a) * r * .8 + 1];
  });
  const blowPetals = blown('Blowing petals', [0xf06a9a, 0xf8a6c8], 22, [.045, .009, .032], (i, wind) => {
    const a = wind * .9 + i * 1.66, r = .9 + (i % 4) * .7;
    return [L.bush.x + Math.cos(a) * r * 1.4, .4 + (i % 5) * .45 + .3 * Math.sin(wind * 1.3 + i * .83), L.bush.z + Math.sin(a) * r];
  });
  // The moon with its soft rings, and clouds drifting across it.
  const { moon } = addMoon(THREE, scene, 'Night moon', L.moon, 2.9, { color: 0xfff6d8, ring: 0xaebbe8 });
  moon.lookAt(4, 3, 8);
  const puff = new THREE.SphereGeometry(1, 10, 7), cloudMat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true, opacity: .82 });
  const clouds = [0, 1, 2].map(i => {
    const cloud = addGroup(THREE, scene, 'Drifting cloud', 0, L.moon[1] - 2.4 + i * 2.4, L.moon[2] + 3 + i), heap = createPainter(THREE);
    [[-3, 0, 1.5], [-1.4, .45, 1.9], [.5, .6, 2.1], [2.3, .2, 1.7], [3.7, -.1, 1.1]].forEach(([x, y, r], k) => { heap.add(puff, k % 2 ? 0x6a76a4 : 0x5c6894, { at: [x, y, 0], scale: [r, r * .42, .4] }); heap.add(puff, 0x8c98c4, { at: [x - .1, y + .16 * r, -.1], scale: [r * .9, r * .36, .3] }); });
    heap.mesh('Cloud heap', cloud).material = cloudMat;
    return { cloud, phase: i * 2.1 };
  });
  // A fallen branch he finds to feel his way with: held near its top, its tip on the
  // ground a little ahead of him (the shaft is stretched to reach from his hand).
  const branch = addGroup(THREE, prince.grip, 'Walking branch');
  const shaft = addGroup(THREE, branch, 'Branch shaft');
  mesh(new THREE.CylinderGeometry(.03, .022, 1, 6), matte(0x7a5a3e), 0, -.5, 0, 1, 1, 1, shaft);
  mesh(new THREE.CylinderGeometry(.028, .03, .14, 6), matte(0x7a5a3e), 0, .07, 0, 1, 1, 1, branch);
  const hand = new THREE.Vector3(), held = new THREE.Quaternion(), tilt = new THREE.Quaternion(), side = new THREE.Vector3();
  const { perch, owl, owlHead, wings: owlWings } = addOwlTree(THREE, scene, L.perch.x, L.perch.z);

  // Windy-night life (user, 2026-12-19: a busier set): grass tufts bending in the wind,
  // the prince's lantern swinging on its pole, a signpost, his bedroll, piles of blown
  // leaves, rose petals torn off by the wind, puddles with the moon in them, glow-worms
  // at the tower's foot, a badger out snuffling, moths round the lit window, and a
  // shooting star now and then. All of it is low or off his path.
  const night = addGroup(THREE, scene, 'Windy night life');
  const P = FALL_PROPS;
  const bladeTuft = grassTuft(THREE);
  const tufts = [[-2.6, 3.6], [-.4, 4.4], [1.2, 5.7], [3.9, 3.1], [6.2, 4.2], [-5.6, 2.1], [5.6, 1.3], [-2.4, -3.6], [2.6, -3.8],
    [-4.6, -1.6], [4.8, -1.2], [.6, 6.9], [-1.4, 6.1], [1.6, 8]].map(([x, z], i) => {
    const tuft = addGroup(THREE, night, 'Wind grass', x, 0, z, i * 1.3);
    for (let k = 0; k < 3; k++) mesh(bladeTuft, matte([0x5f7a52, 0x6e8a5a, 0x7c9662][k]), (k - 1) * .09, 0, .05 * (k % 2), 1.1, 1.25 + .3 * (k % 2), 1.1, tuft).rotation.y = k * 2;
    if (i % 3 === 0) for (let k = 0; k < 5; k++) mesh(round, matte(0xe8e4f4), Math.cos(k * 1.257) * .035, .5, Math.sin(k * 1.257) * .035, .026, .012, .026, tuft);
    return { tuft, phase: i * .9 };
  });
  // His lantern hangs from a pole by the horse and swings a little.
  const pole = addGroup(THREE, night, 'Lantern pole', P[0][0], 0, P[0][1]);
  mesh(box, matte(0x6a4a34), 0, .8, 0, .07, 1.6, .07, pole);
  mesh(box, matte(0x6a4a34), .18, 1.58, 0, .42, .05, .05, pole);
  const swingLamp = addGroup(THREE, pole, 'Swinging lantern', .34, 1.56, 0);
  addLantern(THREE, kit, swingLamp, 'Horse lantern', 0, -.3, 0).lantern.scale.setScalar(1.7);
  mesh(new THREE.SphereGeometry(.38, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffc060, transparent: true, opacity: .2, depthWrite: false }), 0, -.31, 0, 1, 1, 1, swingLamp);
  mesh(new THREE.CircleGeometry(.9, 12), new THREE.MeshBasicMaterial({ color: 0xffc870, transparent: true, opacity: .14, depthWrite: false }), .34, .02, 0, 1, 1, 1, pole).rotation.x = -Math.PI / 2;
  // His rolled blanket and saddlebag on the grass by the horse.
  mesh(new THREE.CylinderGeometry(.14, .14, .7, 8), matte(0x8a3a3a), -4.9, .14, 5.7, 1, 1, 1, night).rotation.set(0, .6, Math.PI / 2);
  mesh(box, matte(0x7a5232), -4.4, .14, 6.1, .34, .28, .2, night).rotation.y = .4;
  // A signpost at the forest path.
  const sign = addGroup(THREE, night, 'Signpost', P[1][0], 0, P[1][1], .5);
  mesh(box, matte(0x6a4a34), 0, .75, 0, .09, 1.5, .09, sign);
  mesh(box, matte(0x8a6a48), .28, 1.3, 0, .6, .16, .04, sign).rotation.z = .08;
  mesh(box, matte(0x8a6a48), -.24, 1.06, 0, .5, .14, .04, sign).rotation.z = -.1;
  mesh(box, matte(0x8a6a48), .56, 1.3, 0, .1, .1, .04, sign).rotation.z = .8;
  // Piles of blown leaves against the tower's foot and the edges.
  const autumn = [matte(0xc8964a), matte(0xb8642e), matte(0xd8b25e), matte(0x8aa050)];
  for (const [x, z] of [[-2.6, -2.8], [2.8, -3], [6, -2], [-5.6, .8], [-6.4, 5.4], [7.6, 5.6]]) {
    for (let k = 0; k < 9; k++) {
      const a = k * 2.4, r = (k % 3) * .16;
      mesh(kit.facet, autumn[k % 4], x + Math.cos(a) * r, .04 + (2 - k % 3) * .04, z + Math.sin(a) * r, .14, .04, .1, night).rotation.y = a;
    }
  }
  // Puddles from an earlier shower, with the moon shining in them.
  const puddle = new THREE.MeshBasicMaterial({ color: 0x5a6a9a }), glint = new THREE.MeshBasicMaterial({ color: 0xe8ecff });
  for (const [x, z, s] of [[4.8, 7.9, 1], [-2.6, 8.4, .8], [-6.4, -3.2, .7]]) {
    mesh(new THREE.CircleGeometry(.6, 12), puddle, x, .012, z, s * 1.3, s, 1, night).rotation.x = -Math.PI / 2;
    mesh(new THREE.CircleGeometry(.12, 10), glint, x - .15 * s, .016, z - .1 * s, s, s, 1, night).rotation.x = -Math.PI / 2;
  }
  // Glow-worms twinkling in the grass round the back of the tower.
  const worms = addGroup(THREE, scene, 'Glow-worms');
  const wormGlow = new THREE.MeshBasicMaterial({ color: 0xc8ff8a });
  for (let i = 0; i < 16; i++) {
    const a = Math.PI * (.65 + i * .043) * (i % 2 ? 1 : -1), r = 2.5 + (i % 4) * .35;
    mesh(round, wormGlow, T.x + Math.sin(a) * r, .05, T.z + Math.cos(a) * r, .03, .03, .03, worms);
  }
  // A badger out snuffling behind the tower.
  addBadger(THREE, kit, night, -1.6, -6.2, 1.1);
  // Moths fluttering round the lit window.
  const moths = [0, 1, 2].map(i => ({ ...createButterfly(THREE, kit, scene, 0xe8dcc0), phase: i * 2.1 }));
  // A shooting star streaks across the sky every few seconds.
  const shooting = addGroup(THREE, scene, 'Shooting star', 0, 0, 0);
  mesh(box, new THREE.MeshBasicMaterial({ color: 0xfff8e0, fog: false }), 0, 0, 0, .35, .35, .35, shooting);
  mesh(box, new THREE.MeshBasicMaterial({ color: 0xc8d4ff, fog: false, transparent: true, opacity: .5, depthWrite: false }), -2.4, .5, 0, 4.4, .12, .12, shooting).rotation.z = -.2;
  // One soft shadow map over the clearing in front of the tower.
  sun.target.position.set(.5, 1.5, 1.6);
  sun.position.add(sun.target.position);
  scene.add(sun.target);
  for (const root of [prince.object, gothel.object, horse.object, cap, bush, perch, pole, set.tower, set.nestTree, set.stump]) root.traverse(node => {
    if (node.isMesh && node.material.visible !== false && !node.material.transparent && !node.material.isMeshBasicMaterial) node.castShadow = true;
  });
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 11, bottom: -8, near: .5, far: 40 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -.0005;
  sun.shadow.normalBias = .04;
  sun.shadow.intensity = .5;
  const shadows = createShadowClock(scene, sun);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !prince.busy });
  const closeUps = createCloseUps();
  const feelAgain = createActionClock(FEEL_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: FEEL_REPLAY,
    ready: () => clock.settled && !feelAgain.active && !closeUps.active,
    playing: () => feelAgain.active,
    start() { feelAgain.start(); closeUps.block(FEEL_REPLAY.duration); sound('sorry'); },
    react() { prince.onTap(); },
  });
  const bloom = createActionClock(2.2), hop = createActionClock(2.2), hoot = createActionClock(2.3);
  let heading = LOST_YAW, idle = 0, wind = 0, swing = 0, capSpin = 0;

  // The story, played by the film (fall-watch.js); at rest it is already over.
  let filmAt = 0, was = 0;
  const between = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

  /** Where the prince is, which way he faces and how high he is at second `t` of the film. */
  function princeAt(t) {
    const P = L.prince;
    if (t >= S.far[0]) return [between(P.wander, P.far, part(t, S.far)), yawTo(P.wander, P.far), 0];
    if (t >= S.wander[0]) return [between(P.landed, P.wander, smooth(part(t, S.wander))), LOST_YAW, 0];
    if (t >= F.bush) { // he sits in the bush a while, then climbs out
      const k = smooth(part(t, S.rise));
      return [between(P.seat, P.landed, k), LOST_YAW, SEAT_Y * (1 - k)];
    }
    if (t >= S.drop[0]) { // he lets go and drops back, softly, into the bush
      const k = part(t, S.drop);
      return [between(P.braid, P.seat, smooth(k)), CLIMB_YAW, LET_GO + (SEAT_Y - LET_GO) * smooth(k) + .25 * Math.sin(Math.PI * k) ** 2];
    }
    if (t >= F.slide) return [P.braid, CLIMB_YAW, TOP_CLIMB + (LET_GO - TOP_CLIMB) * smooth(part(t, S.slide))];
    if (t >= F.top) return [P.braid, CLIMB_YAW, AT_TOP[0] + (AT_TOP[1] - AT_TOP[0]) * smooth(part(t, [F.top, S.climb[1]]))];
    if (t >= S.toBraid[1]) return [P.braid, CLIMB_YAW, TOP_CLIMB * handOverHand(part(t, [S.climb[0], F.top]), PULLS).up];
    if (t >= S.toBraid[0]) { const m = toBraid.progress(smooth(part(t, S.toBraid))); return [m.position, t > S.toBraid[1] - .5 ? CLIMB_YAW : m.yaw, 0]; }
    return [P.call, CALL_YAW, 0];
  }

  function update(dt) {
    idle += dt;
    wind += dt * 1.4;
    swing += dt * 1.8;
    closeUps.update(dt);
    const showing = film.playing, t = showing ? filmAt : clock.update(dt), again = feelAgain.update(dt), settled = !showing;
    const passed = step => showing && was < step && t >= step;
    const quick = CUTS.some(passed) ? 100 : dt;
    const act = (window, edge = .5) => (showing ? hold(t, window, edge) : 0);
    if (!reducedMotion()) {
      if (passed(.5)) sound('breeze');
      if (passed(S.call[0])) sound('call');
      if (passed(S.lower[0])) sound('braid');
      if (passed(S.climb[0]) || passed(S.climb[0] + 3.4)) sound('climb');
      if (passed(F.top + .6)) sound('gasp');
      if (passed(S.gone[0] + .1)) sound('caught');
      if (passed(S.slide[0])) sound('braid');
      if (passed(S.drop[0] + .6)) sound('rustle');
      if (passed(S.feel[0]) || passed(F.away + .6)) sound('sorry');
    }
    // The braid comes down; it swings in the wind.
    braid.setLength(braid.length * (settled ? 1 : part(t, S.lower) ** 1.6));
    const hanging = settled ? 0 : act([S.climb[0], S.drop[0]], .6);
    braid.sway(.06 * (1 - .6 * hanging) * Math.sin(swing), .04 * (1 - .6 * hanging) * Math.cos(swing * .8));
    // Dame Gothel steps forward to the window, folds her arms and points down.
    const out = settled ? 1 : smooth(part(t, [S.reveal[0], S.reveal[0] + 1.1])), telling = act(S.gone, .6);
    gothel.object.position.z = L.window.z - L.window.back * (1 - out);
    gothel.pose(dt, {
      point: settled ? .6 : telling, bow: .4 * out + .1 * telling, lookUp: -.4 * out, cross: settled ? .4 : .8 * out * (1 - telling), look: settled ? 0 : .12 * telling * Math.sin(t * 2),
      expression: settled || out > .3 ? 'angry' : undefined, talking: act([S.gone[0] + .3, S.gone[1] - 1.4], .2) > .5,
    });

    const [p, facing, up] = settled ? [L.prince.wander, LOST_YAW, 0] : princeAt(t);
    heading = settled ? LOST_YAW : turnToward(heading, facing, quick, t >= S.drop[1] ? 2.2 : 3.2);
    // He falls on his seat: legs out in front from the moment he lets go until he climbs out.
    const seated = act([S.drop[0], S.rise[1] - .9], .5), dropped = smooth(part(t, S.drop));
    const wobble = act([S.drop[1], F.bush + 1.6], .3) * Math.sin(t * 9) * .04;
    prince.object.position.set(p[0], up - .5 * seated * dropped * (t >= F.bush ? 1 - smooth(part(t, S.rise)) : 1) + wobble, p[2]);
    prince.object.rotation.y = heading;
    const lost = Math.max(settled ? 1 : act([S.feel[0], S.settle + 2], .7), again < 0 ? 0 : hold(again, [.4, 4], .5));
    const climbing = act([S.climb[0] - .4, S.drop[0] + .1], .35), calling = act(S.call, .5), stunned = act([F.top + .5, S.slide[0]], .5), sunk = act([F.bush + .6, S.rise[0]], .8);
    const finding = act(S.find, .6), walking = act([S.wander[0], S.wander[1]], .5) + act([S.far[0] - .2, S.far[1] + 1], .4);
    branch.visible = settled || t > S.find[0] + .9;
    prince.pose(dt, {
      climb: climbing, haul: t >= F.top ? .5 * Math.cos(t * 2.2) * (1 - smooth(part(t, [F.top, S.climb[1]]))) : handOverHand(part(t, [S.climb[0], F.top]), PULLS).haul,
      lookUp: settled ? 0 : Math.max(.9 * calling, .5 * climbing * (1 - act(S.heart, .8)), .8 * stunned * (1 - smooth(span(t, [F.heart + .8, F.heart + 2])))) - .25 * sunk, bow: .5 * act(S.heart, .9) + .3 * sunk + .25 * act([S.far[0], S.settle + 2], .8),
      open: .42 * calling + .7 * act([S.drop[0], S.drop[1] + .2], .25) + .3 * act([S.feel[0], S.find[0] + .2], .6), sit: seated,
      walk: settled ? .25 * (again < 0 ? 0 : hold(again, [.6, 3.8], .5)) : act([S.toBraid[0], S.toBraid[1] - .1], .25) + .45 * Math.min(1, walking) + .3 * act([S.rise[0] + .4, S.rise[1]], .4),
      reach: .9 * finding * (1 - smooth(part(t, [S.find[0] + .9, S.find[1]]))), crouch: .3 * finding, hold: .6 * (settled ? lost : act([S.find[0] + .9, S.settle + 2], .5)),
      cheek: .75 * act([F.bush + 2.4, S.rise[0] - .4], .8), closed: settled || t >= S.drop[0] + .2, look: .35 * lost * Math.sin(idle * 1.1),
      expression: settled || seated > .3 || t >= S.heart[0] + 2 ? 'sad' : t > F.top + .5 ? 'surprised' : 'smile', talking: calling > .5 || act([S.heart[0] + .6, S.heart[0] + 2.2], .2) > .5,
    });
    prince.object.updateWorldMatrix(true, true);
    prince.grip.getWorldPosition(hand);
    branch.quaternion.copy(prince.grip.getWorldQuaternion(held).invert())
      .multiply(tilt.setFromAxisAngle(side.set(Math.cos(heading), 0, -Math.sin(heading)), -.4));
    shaft.scale.y = Math.max(.3, hand.y / Math.cos(.4));
    // His cap rides on his head until he lets go, then flies off and lands on the grass.
    const flying = settled ? 1 : t >= S.drop[0] ? part(t, [S.drop[0], S.drop[1] + .8]) : -1;
    if (flying < 0) { prince.head.add(cap); cap.position.set(0, .22, 0); cap.rotation.set(0, 0, 0); }
    else {
      scene.add(cap);
      const k = Math.min(1, flying), from = [L.prince.braid[0], LET_GO + 1.85, L.prince.braid[2]], to = [2.2, .05, 4.6];
      cap.position.set(from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k + 1.2 * Math.sin(Math.PI * k), from[2] + (to[2] - from[2]) * k);
      cap.rotation.set(0, 0, k * 4 * (1 - k) + (k >= 1 ? 1.4 : 0));
    }
    horse.pose(dt, { graze: .2 + .1 * Math.sin(idle * .4), alert: Math.max(act([S.drop[0], F.bush + 3], .5), act([F.away, S.settle + 1], .8)) });

    // Wind: leaves swirl, clouds drift past the moon; props on taps.
    blowLeaves(wind);
    blowPetals(wind);
    clouds.forEach(({ cloud, phase }) => { cloud.position.x = L.moon[0] + 9 * Math.sin(idle * .12 + phase); });
    tufts.forEach(({ tuft, phase }) => { tuft.rotation.z = .18 + .14 * Math.sin(wind * 2.2 + phase); });
    swingLamp.rotation.z = .12 * Math.sin(wind * 1.7);
    worms.visible = Math.sin(idle * 2.3) > -.6;
    moths.forEach(({ fly, flap, phase }) => {
      const a = idle * 1.3 + phase;
      fly.position.set(L.window.x + .6 * Math.cos(a), T.sill + .9 + .22 * Math.sin(a * 1.7 + phase), T.z + T.roomRadius + .5 + .3 * Math.sin(a));
      fly.rotation.y = -a;
      flap(idle + phase);
    });
    const streak = (idle % 7) / 1.1;
    shooting.visible = streak < 1;
    if (streak < 1) shooting.position.set(-34 + 30 * streak, 34 - 7 * streak, -56);
    const bl = bloom.update(dt), bK = bl < 0 ? 0 : hold(bl, [0, 1.7], .4);
    roses.forEach((rose, i) => rose.scale.setScalar(1 + .9 * bK * Math.max(0, Math.sin(bl * 4 + i))));
    const h = hop.update(dt), hK = h < 0 ? 0 : hold(h, [0, 1.7], .4);
    if (flying >= 1 || settled) { cap.position.y = .05 + .35 * hK * Math.abs(Math.sin(h * 4)); capSpin += dt * 3 * hK; cap.rotation.y = capSpin; }
    const o = hoot.update(dt), oK = o < 0 ? 0 : hold(o, [0, 1.8], .45);
    owlHead.rotation.y = .3 * Math.sin(idle * .4) * (1 - oK) + 1.5 * oK * Math.sin(idle * .9);
    owl.rotation.z = .05 * oK * Math.sin(idle * 3);
    owlWings.forEach(({ wing, side }) => { wing.rotation.z = side * (.1 + .9 * (o < 0 ? 0 : hold(o, [.3, 1.6], .5))); });
    shadows.update(dt);
    was = t;
  }

  function rewind() {
    filmAt = was = 0;
    idle = 0;
    wind = 0;
    swing = 0;
    capSpin = 0;
    heading = LOST_YAW;
    shadows.reset();
    for (const action of [clock, feelAgain, storyTap, closeUps, bloom, hop, hoot]) action.reset();
    for (const actor of [prince, gothel, horse]) actor.reset();
  }
  const film = createFallFilm({ at: value => { filmAt = value; }, start() { rewind(); heading = CALL_YAW; update(0); } });
  function reset() {
    film.reset();
    rewind();
    clock.update(S.settle);
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  // A tap during a reaction only sounds again: starting over would make the thing jump.
  const play = (action, cue) => () => { if (!action.active) action.start(); sound(cue); };
  const prop = (id, object, radius, y, action, cue) => ({ id, object, hit: createHitBox(THREE, object, { radius, y }),
    ...closeUps.target(FALL_CLOSEUPS[id], play(action, cue)) });
  return Object.assign(template.complete({
    update, reset, music: MUSIC.fall,
    tapTargets: [
      { ...prince, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { ...gothel, ...closeUps.target(FALL_CLOSEUPS.gothel, gothel.onTap) },
      { ...horse, ...closeUps.target(FALL_CLOSEUPS.horse, horse.onTap) },
      prop('thorn-bush', bush, .9, .6, bloom, 'leaves'),
      prop('prince-cap', cap, .5, 0, hop, 'boing'),
      prop('owl', perch, .6, 2.6, hoot, 'owl'),
    ].map(toTapTarget),
  }), { watch: film });
}
