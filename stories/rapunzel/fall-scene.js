import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createFallFilm, fallStoryAt } from './fall-watch.js';
import { addPrinceHat, createPerson } from './characters.js';
import { addBadger } from './critters.js';
import { createHorse } from './horse.js';
import { metadata } from './metadata.js';
import { addSkyDome } from './sky.js';
import { createTowerClearing, TOWER, towerGround } from './tower.js';
import { createBraid } from './tower-braid.js';

// Scene 8: the tower at night in the wind (leaves fly, clouds drift across the moon, no
// lightning). The prince calls (his face), the braid comes down, and he climbs, but at
// the top Dame Gothel leans out of the window and points: "Rapunzel is gone!" (her stern
// face, not a scary one). He slides down the braid, lets go and drops softly back into
// the flowering thorn bush, where he sits; his cap flies off onto the grass. He climbs
// out with his eyes shut, feels his way with a branch, and wanders slowly away. The
// camera never shows a hurt. Light camera keys and the normal orbit, which ends with
// him, the tower, its empty window and the moon in one frame.
export const FALL_STEPS = Object.freeze({
  call: [.3, 2.2], lower: [1.8, 3.6], toBraid: [3.2, 4], climb: [4.1, 6.6], reveal: [6.3, 8.4], slide: [8.4, 9.3], drop: [9.3, 9.9],
  sit: [9.9, 10.7], feel: [10.7, 12.9], wander: [11.6, 12.8], settle: 13,
});
const S = FALL_STEPS;
const T = TOWER;
const FLOOR = T.height + .43;
export const FALL_LAYOUT = Object.freeze({
  window: { x: T.x, y: FLOOR, z: T.z + T.roomRadius - .55, back: .9 },
  prince: { call: [-1.1, 0, 2.05], braid: [.06, 0, 1.52], seat: [.85, 0, 2.4], landed: [1.7, 0, 3.05], wander: [2.75, 0, 4.35] },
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
const SEAT_Y = .45;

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
  setupSceneLighting(THREE, scene, {
    sky: 0x2e3858, fog: [16, 60], fogColor: 0x34406a,
    hemisphere: [0xb4c0e8, 0x4e5262, 2.1],
    sun: { color: 0xc8d4ff, intensity: 1.2, position: [-6, 10, 8] },
  });
  // Moonlight from the moon behind the tower: a cool rim on the tower and the figures.
  const moonlight = new THREE.DirectionalLight(0xbcc8ff, .6);
  moonlight.name = 'Moonlight';
  moonlight.position.set(...L.moon);
  scene.add(moonlight);
  // A night sky: deep blue overhead, paler at the horizon, with stars.
  addSkyDome(THREE, scene, { top: 0x121a3c, horizon: 0x4a5a8c, below: 0x34406a });
  const starPoints = [];
  for (let i = 0; i < 90; i++) {
    const a = i * 2.39996, up = .3 + (i * .618 % 1) * .65, r = 84;
    starPoints.push(Math.cos(a) * Math.sqrt(1 - up * up) * r, up * r, Math.sin(a) * Math.sqrt(1 - up * up) * r);
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starPoints, 3));
  const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xfff8e8, size: 1.1, fog: false, transparent: true, opacity: .85 }));
  stars.name = 'Stars';
  scene.add(stars);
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

  // The thorn bush below the window: dark leaves, little thorns and pink roses.
  const bush = addGroup(THREE, scene, 'Thorn bush', L.bush.x, 0, L.bush.z);
  for (let i = 0; i < 6; i++) mesh(round, matte(i % 2 ? 0x2f5236 : 0x3a6040), Math.cos(i * 1.1) * .5, .45 + (i % 3) * .2, Math.sin(i * 1.1) * .45, .62, .5, .55, bush);
  for (let i = 0; i < 24; i++) {
    const a = i * 2.4, r = .7 + (i % 3) * .1;
    mesh(new THREE.ConeGeometry(.035, .16, 4), matte(0xb8a070), Math.cos(a) * r, .5 + (i % 4) * .15, Math.sin(a) * r, 1, 1, 1, bush).rotation.z = -Math.cos(a) * 1.2;
  }
  const roses = [];
  for (let i = 0; i < 12; i++) {
    const rose = addGroup(THREE, bush, 'Rose', Math.cos(i * 2) * .68, .55 + (i % 4) * .18, Math.sin(i * 2) * .58);
    mesh(round, matte(i % 2 ? 0xf06a9a : 0xf8a6c8), 0, 0, 0, .13, .11, .13, rose);
    mesh(round, matte(0xffe0ec), 0, .05, 0, .06, .05, .06, rose);
    roses.push(rose);
  }
  // Leaves blowing in the wind, drifting clouds over the moon, and an owl.
  const leafMat = [matte(0x8aa050), matte(0xc8a04a), matte(0x6a8a44)];
  const leaves = Array.from({ length: 30 }, (_, i) => {
    const leaf = mesh(kit.facet, leafMat[i % 3], 0, 0, 0, .12, .025, .08, scene);
    leaf.name = 'Blowing leaf';
    return { leaf, phase: i * .71, height: .6 + (i % 6) * 1.3, radius: 2.5 + (i % 5) * 1.6 };
  });
  // The moon with a soft halo, and clouds drifting across it.
  const moon = addGroup(THREE, scene, 'Night moon', ...L.moon);
  mesh(new THREE.CircleGeometry(2.8, 18), new THREE.MeshBasicMaterial({ color: 0xfff6d8, fog: false }), 0, 0, 0, 1, 1, 1, moon);
  mesh(new THREE.CircleGeometry(4.8, 18), new THREE.MeshBasicMaterial({ color: 0xc8d4f4, fog: false, transparent: true, opacity: .28, depthWrite: false }), 0, 0, -.1, 1, 1, 1, moon);
  moon.lookAt(4, 3, 8);
  const cloudMat = new THREE.MeshBasicMaterial({ color: 0x6a76a0, fog: false });
  const clouds = [0, 1, 2].map(i => {
    const cloud = addGroup(THREE, scene, 'Drifting cloud', 0, L.moon[1] - 2 + i * 2.2, L.moon[2] + 3 + i);
    for (let k = 0; k < 3; k++) mesh(round, cloudMat, k * 1.7 - 1.7, (k % 2) * .5, 0, 1.8, .75, .6, cloud);
    return { cloud, phase: i * 2.1 };
  });
  // A fallen branch he finds to feel his way with: held near its top, its tip on the
  // ground a little ahead of him (the shaft is stretched to reach from his hand).
  const branch = addGroup(THREE, prince.grip, 'Walking branch');
  const shaft = addGroup(THREE, branch, 'Branch shaft');
  mesh(new THREE.CylinderGeometry(.03, .022, 1, 6), matte(0x7a5a3e), 0, -.5, 0, 1, 1, 1, shaft);
  mesh(new THREE.CylinderGeometry(.028, .03, .14, 6), matte(0x7a5a3e), 0, .07, 0, 1, 1, 1, branch);
  const hand = new THREE.Vector3(), held = new THREE.Quaternion(), tilt = new THREE.Quaternion(), side = new THREE.Vector3();
  const perch = addGroup(THREE, scene, 'Owl perch', L.perch.x, 0, L.perch.z);
  mesh(box, matte(0x4a3a2e), 0, 1.3, 0, .2, 2.6, .2, perch);
  mesh(box, matte(0x4a3a2e), .3, 2.4, 0, .8, .1, .1, perch);
  const owl = addGroup(THREE, perch, 'Owl', .45, 2.45, 0);
  const owlHead = addGroup(THREE, owl, 'Owl head', 0, .32, 0);
  mesh(round, matte(0x8a6e52), 0, .15, 0, .16, .2, .14, owl);
  mesh(round, matte(0x8a6e52), 0, 0, 0, .14, .12, .13, owlHead);
  for (const side of [-1, 1]) mesh(round, matte(0xf2d060), side * .06, .01, .11, .045, .045, .02, owlHead);

  // Windy-night life (user, 2026-12-19: a busier set): grass tufts bending in the wind,
  // the prince's lantern swinging on its pole, a signpost, his bedroll, piles of blown
  // leaves, rose petals torn off by the wind, puddles with the moon in them, glow-worms
  // at the tower's foot, a badger out snuffling, moths round the lit window, and a
  // shooting star now and then. All of it is low or off his path.
  const night = addGroup(THREE, scene, 'Windy night life');
  const P = FALL_PROPS;
  const tufts = [[-2.6, 3.6], [-.4, 4.4], [1.2, 5.7], [3.9, 3.1], [6.2, 4.2], [-5.6, 2.1], [5.6, 1.3], [-2.4, -3.6], [2.6, -3.8],
    [-4.6, -1.6], [4.8, -1.2], [.6, 6.9], [-1.4, 6.1], [1.6, 8]].map(([x, z], i) => {
    const tuft = addGroup(THREE, night, 'Wind grass', x, 0, z, i * 1.3);
    for (let k = 0; k < 6; k++) {
      const h = .38 + (k % 3) * .1;
      mesh(box, matte(k % 2 ? 0x5f7a52 : 0x6e8a5a), (k - 2.5) * .05, h / 2, (k % 2) * .05, .025, h, .025, tuft).rotation.z = (k - 2.5) * .12;
    }
    if (i % 3 === 0) mesh(round, matte(0xe8e4f4), 0, .52, 0, .05, .04, .05, tuft);
    return { tuft, phase: i * .9 };
  });
  // His lantern hangs from a pole by the horse and swings a little.
  const pole = addGroup(THREE, night, 'Lantern pole', P[0][0], 0, P[0][1]);
  mesh(box, matte(0x6a4a34), 0, .8, 0, .07, 1.6, .07, pole);
  mesh(box, matte(0x6a4a34), .18, 1.58, 0, .42, .05, .05, pole);
  const swingLamp = addGroup(THREE, pole, 'Swinging lantern', .34, 1.56, 0);
  mesh(box, matte(0x3a3340), 0, -.08, 0, .03, .16, .03, swingLamp);
  mesh(box, matte(0x3a3340), 0, -.18, 0, .16, .03, .16, swingLamp);
  mesh(box, new THREE.MeshBasicMaterial({ color: 0xffd27a }), 0, -.31, 0, .12, .22, .12, swingLamp);
  mesh(box, matte(0x3a3340), 0, -.43, 0, .16, .03, .16, swingLamp);
  mesh(new THREE.SphereGeometry(.38, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc060, transparent: true, opacity: .2, depthWrite: false }), 0, -.31, 0, 1, 1, 1, swingLamp);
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
  const moths = addGroup(THREE, scene, 'Window moths', L.window.x, T.sill + .9, T.z + T.roomRadius + .5);
  for (let i = 0; i < 3; i++) {
    const moth = addGroup(THREE, moths, 'Moth', Math.cos(i * 2.1) * .6, (i - 1) * .25, Math.sin(i * 2.1) * .35, i * 2.1);
    for (const side of [-1, 1]) mesh(box, matte(0xe8dcc0), side * .05, 0, 0, .09, .01, .07, moth).rotation.z = side * .3;
  }
  // A shooting star streaks across the sky every few seconds.
  const shooting = addGroup(THREE, scene, 'Shooting star', 0, 0, 0);
  mesh(box, new THREE.MeshBasicMaterial({ color: 0xfff8e0, fog: false }), 0, 0, 0, .35, .35, .35, shooting);
  mesh(box, new THREE.MeshBasicMaterial({ color: 0xc8d4ff, fog: false, transparent: true, opacity: .5, depthWrite: false }), -2.4, .5, 0, 4.4, .12, .12, shooting).rotation.z = -.2;
  // Rose petals torn off by the wind, swirling over the bush and the grass.
  const petalMat = [matte(0xf06a9a), matte(0xf8a6c8)];
  const petals = Array.from({ length: 14 }, (_, i) => {
    const petal = mesh(kit.facet, petalMat[i % 2], 0, 0, 0, .07, .015, .05, scene);
    petal.name = 'Blowing petal';
    return { petal, phase: i * .83, height: .4 + (i % 5) * .45, radius: .9 + (i % 4) * .7 };
  });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !prince.busy });
  const feelAgain = createActionClock(FEEL_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: FEEL_REPLAY,
    ready: () => clock.settled && !feelAgain.active,
    playing: () => feelAgain.active,
    start() { feelAgain.start(); sound('sorry'); },
    react() { prince.onTap(); },
  });
  const bloom = createActionClock(2.2), hop = createActionClock(2.2), hoot = createActionClock(2.3);
  let heading = CALL_YAW, idle = 0, wind = 0, swing = 0, capSpin = 0;

  // The story, played by the film (fall-watch.js); at rest it is already over.
  let filmAt = 0, storyAt = 0, was = 0;

  function update(dt) {
    idle += dt;
    wind += dt * 1.4;
    swing += dt * 1.8;
    was = storyAt;
    if (film.playing) storyAt = fallStoryAt(filmAt);
    const t = film.playing ? storyAt : clock.update(dt), again = feelAgain.update(dt), settled = !film.playing && clock.settled;
    const passed = film.playing ? step => was < step && storyAt >= step : clock.passed;
    if (!reducedMotion()) {
      if (passed(S.call[0])) sound('call');
      if (passed(S.lower[0])) sound('braid');
      if (passed(S.climb[0])) sound('climb');
      if (passed(S.reveal[0] + .5)) sound('caught');
      if (passed(S.drop[0] + .2)) sound('rustle');
      if (passed(S.feel[0])) sound('sorry');
    }
    // The braid comes down; it swings in the wind.
    braid.setLength(braid.length * (settled ? 1 : smooth(span(t, S.lower))));
    braid.sway(.06 * Math.sin(swing), .04 * Math.cos(swing * .8));
    // Dame Gothel steps forward to the window and points down.
    const out = settled ? 1 : smooth(span(t, [S.reveal[0], S.reveal[0] + .8]));
    gothel.object.position.z = L.window.z - L.window.back * (1 - out);
    const pointing = settled ? .6 : hold(t, [S.reveal[0] + .6, S.settle + 2], .4);
    gothel.pose(dt, {
      point: pointing, bow: .4 * out, lookUp: -.4 * out, cross: settled ? .4 : 0,
      expression: out > .3 ? 'angry' : undefined, talking: !settled && t > S.reveal[0] + .8 && t < S.reveal[1],
    });

    // The prince calls, walks to the braid, climbs, lets go, drops into the bush, and
    // stands up with his eyes shut.
    let p, facing, up = 0;
    if (settled || t >= S.wander[1]) { p = L.prince.wander; facing = LOST_YAW; }
    else if (t >= S.wander[0]) { const k = smooth(span(t, S.wander)); p = L.prince.landed.map((v, i) => v + (L.prince.wander[i] - v) * k); facing = LOST_YAW; }
    else if (t >= S.sit[1]) { p = L.prince.landed; facing = LOST_YAW; }
    else if (t >= S.sit[0]) {
      // He sits in the bush a moment, then climbs out.
      const k = smooth(span(t, [S.sit[0] + .4, S.sit[1]])), a = L.prince.seat, b = L.prince.landed;
      p = a.map((v, i) => v + (b[i] - v) * k); up = SEAT_Y * (1 - k); facing = LOST_YAW;
    } else if (t >= S.drop[0]) {
      // He lets go and drops back, softly, into the bush.
      const k = span(t, S.drop), a = L.prince.braid, b = L.prince.seat;
      p = a.map((v, i) => v + (b[i] - v) * smooth(k));
      up = LET_GO + (SEAT_Y - LET_GO) * smooth(k) + .3 * Math.sin(Math.PI * k) ** 2;
      facing = CLIMB_YAW;
    } else if (t >= S.slide[0]) { p = L.prince.braid; facing = CLIMB_YAW; up = TOP_CLIMB + (LET_GO - TOP_CLIMB) * smooth(span(t, S.slide)); }
    else if (t >= S.toBraid[1]) { p = L.prince.braid; facing = CLIMB_YAW; up = TOP_CLIMB * smooth(span(t, S.climb)); }
    else if (t >= S.toBraid[0]) { const m = toBraid.progress(smooth(span(t, S.toBraid))); p = m.position; facing = m.yaw; }
    else { p = L.prince.call; facing = CALL_YAW; }
    heading = settled ? LOST_YAW : turnToward(heading, facing, dt, t >= S.drop[1] ? 2.4 : 3.2);
    // He falls on his seat: legs out in front from the moment he lets go until he
    // climbs out of the bush, settling down into the leaves.
    const seated = settled ? 0 : hold(t, [S.drop[0], S.sit[1] - .1], .35) * (1 - smooth(span(t, [S.sit[1] - .4, S.sit[1]])));
    prince.object.position.set(p[0], up - .5 * seated * smooth(span(t, S.drop)), p[2]);
    prince.object.rotation.y = heading;
    const lost = Math.max(settled ? 1 : hold(t, [S.feel[0], S.settle + 2], .6), again < 0 ? 0 : hold(again, [.4, 4], .5));
    const climbing = settled ? 0 : hold(t, [S.climb[0] - .3, S.drop[0] + .1], .3);
    branch.visible = settled || t > S.feel[0];
    prince.pose(dt, {
      climb: climbing, lookUp: settled ? 0 : Math.max(hold(t, S.call, .45), .5 * climbing, hold(t, [S.reveal[0] + .3, S.slide[0] + .3], .3)),
      open: settled ? 0 : .4 * hold(t, S.call, .45) + .7 * hold(t, S.drop, .2), sit: seated,
      walk: settled ? .25 * (again < 0 ? 0 : hold(again, [.6, 3.8], .5)) : hold(t, [S.toBraid[0], S.toBraid[1] - .1], .25) + .45 * hold(t, [S.wander[0], S.wander[1] - .1], .3),
      reach: 0, hold: .6 * lost, closed: settled || lost > .2 || t >= S.drop[0] + .2, look: .35 * lost * Math.sin(idle * 1.1),
      expression: lost > .3 || seated > .3 ? 'sad' : t > S.reveal[0] + .6 ? 'surprised' : 'smile', talking: !settled && hold(t, S.call, .45) > .5,
    });
    prince.object.updateWorldMatrix(true, true);
    prince.grip.getWorldPosition(hand);
    branch.quaternion.copy(prince.grip.getWorldQuaternion(held).invert())
      .multiply(tilt.setFromAxisAngle(side.set(Math.cos(heading), 0, -Math.sin(heading)), -.4));
    shaft.scale.y = Math.max(.3, hand.y / Math.cos(.4));
    // His cap rides on his head until he lets go, then flies off and lands on the grass.
    const flying = !settled && t >= S.drop[0] ? span(t, [S.drop[0], S.drop[1] + .5]) : settled ? 1 : -1;
    if (flying < 0) { prince.head.add(cap); cap.position.set(0, .22, 0); cap.rotation.set(0, 0, 0); }
    else {
      scene.add(cap);
      const k = Math.min(1, flying), from = [L.prince.braid[0], LET_GO + 1.85, L.prince.braid[2]], to = [2.2, .05, 4.6];
      cap.position.set(from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k + 1.2 * Math.sin(Math.PI * k), from[2] + (to[2] - from[2]) * k);
      cap.rotation.set(0, 0, k * 4 * (1 - k) + (k >= 1 ? 1.4 : 0));
    }
    horse.pose(dt, { graze: .2 + .1 * Math.sin(idle * .4) });

    // Wind: leaves swirl, clouds drift past the moon; props on taps.
    leaves.forEach(({ leaf, phase, height, radius }) => {
      const a = wind * .5 + phase * 3;
      leaf.position.set(Math.cos(a) * radius, height + .6 * Math.sin(wind + phase), Math.sin(a) * radius * .8 + 1);
      leaf.rotation.set(wind * 2 + phase, wind + phase, 0);
    });
    clouds.forEach(({ cloud, phase }) => { cloud.position.x = L.moon[0] + 9 * Math.sin(idle * .12 + phase); });
    tufts.forEach(({ tuft, phase }) => { tuft.rotation.z = .18 + .14 * Math.sin(wind * 2.2 + phase); });
    swingLamp.rotation.z = .12 * Math.sin(wind * 1.7);
    petals.forEach(({ petal, phase, height, radius }) => {
      const a = wind * .9 + phase * 2;
      petal.position.set(L.bush.x + Math.cos(a) * radius * 1.4, height + .3 * Math.sin(wind * 1.3 + phase), L.bush.z + Math.sin(a) * radius);
      petal.rotation.set(wind * 3 + phase, wind * 2, phase);
    });
    worms.visible = Math.sin(idle * 2.3) > -.6;
    moths.rotation.y = idle * 1.6;
    moths.children.forEach((moth, i) => { moth.position.y = (i - 1) * .25 + .08 * Math.sin(idle * 7 + i); });
    const streak = (idle % 7) / 1.1;
    shooting.visible = streak < 1;
    if (streak < 1) shooting.position.set(-34 + 30 * streak, 34 - 7 * streak, -56);
    const bl = bloom.update(dt), bK = bl < 0 ? 0 : hold(bl, [0, 1.7], .4);
    roses.forEach((rose, i) => rose.scale.setScalar(1 + .9 * bK * Math.max(0, Math.sin(bl * 4 + i))));
    const h = hop.update(dt), hK = h < 0 ? 0 : hold(h, [0, 1.7], .4);
    if (flying >= 1 || settled) { cap.position.y = .05 + .35 * hK * Math.abs(Math.sin(h * 4)); capSpin += dt * 3 * hK; cap.rotation.y = capSpin; }
    const o = hoot.update(dt), oK = o < 0 ? 0 : hold(o, [0, 1.8], .45);
    owlHead.rotation.y = .3 * Math.sin(idle * .4) + 1.6 * oK;
  }

  function rewind() {
    filmAt = storyAt = was = 0;
    idle = 0;
    wind = 0;
    swing = 0;
    capSpin = 0;
    heading = CALL_YAW;
    for (const action of [clock, feelAgain, storyTap, bloom, hop, hoot]) action.reset();
    for (const actor of [prince, gothel, horse]) actor.reset();
  }
  const film = createFallFilm({ at: value => { filmAt = value; }, start() { rewind(); update(0); } });
  function reset() {
    film.reset();
    rewind();
    clock.update(S.settle);
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const prop = (id, object, radius, y, action, cue) => ({ id, object, hit: createHitBox(THREE, object, { radius, y }),
    onTap() { action.start(); sound(cue); } });
  return Object.assign(template.complete({
    update, reset, music: MUSIC.fall,
    tapTargets: [
      { ...prince, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      gothel, horse,
      prop('thorn-bush', bush, .9, .6, bloom, 'leaves'),
      prop('prince-cap', cap, .5, 0, hop, 'boing'),
      prop('owl', perch, .6, 2.6, hoot, 'owl'),
    ].map(toTapTarget),
  }), { watch: film });
}
