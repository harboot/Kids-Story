import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound, music } from './audio.js';
import { addPrinceHat, createPerson } from './characters.js';
import { createHorse } from './horse.js';
import { metadata } from './metadata.js';
import { createBraid, createTowerClearing, TOWER, towerGround } from './tower.js';

// Scene 7: the tower at night in the wind (leaves fly, clouds drift, no lightning).
// The prince calls, the braid comes down, and he climbs, but at the top Dame Gothel
// leans out of the window and points: "Rapunzel is gone!" (her stern face, not a
// scary one). He lets go and drops softly into the flowering thorn bush; his cap flies
// off. He stands up with his eyes shut and feels his way, unable to see. The camera
// never shows a hurt. A wide scene: light camera keys and the normal orbit.
export const FALL_STEPS = Object.freeze({
  call: [.3, 1.9], lower: [1.6, 3.4], toBraid: [3, 3.8], climb: [3.9, 6.6], reveal: [6.3, 8.6], drop: [8.4, 9.6],
  feel: [10, 12], settle: 12.2,
});
const S = FALL_STEPS;
const T = TOWER;
const FLOOR = T.height + .43;
export const FALL_LAYOUT = Object.freeze({
  window: { x: T.x, y: FLOOR, z: T.z + T.roomRadius - .55, back: .9 },
  prince: { call: [-1.1, 0, 2.05], braid: [.06, 0, 1.52], landed: [1.7, 0, 3.05] },
  bush: { x: .8, z: 2.3 },
  braidFoot: [T.x, 0, T.z + T.roomRadius + .18],
  horse: { x: -3.8, z: 4.6, yaw: 2.3 },
  perch: { x: 4.6, z: -4.4 },
});
const L = FALL_LAYOUT;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const CALL_YAW = yawTo(L.prince.call, L.braidFoot);
const CLIMB_YAW = yawTo(L.prince.braid, L.braidFoot);
// After the fall he faces out over the clearing, his eyes shut.
export const LOST_YAW = .7;
const toBraid = createPathMover([L.prince.call, [-.5, 0, 1.9], L.prince.braid]);
/** How high he climbs before the witch looks out. */
export const TOP_CLIMB = 4.6;

export const FALL_POSE = {
  position: [9.2, 4, 8.2], target: [0, 3.3, .4],
  framing: { verticalFov: 54, maxDistanceScale: 1.2 },
};
export const FALL_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // The prince calls up in the windy night.
    { t: 0, look: [-1.1, 1.8, 2.05], angle: .9, distance: 3.8, height: .5 },
    // The braid comes down.
    { t: 2.3, look: [0, 5.2, 1.1], angle: .6, distance: 7.6, height: -2.4 },
    // He climbs high.
    { t: 5.2, look: [.06, 4, 1.5], angle: .95, distance: 4.4, height: .4 },
    // Dame Gothel leans out and points: her stern face.
    { t: 7.3, look: [0, 9.4, .7], angle: .35, distance: 3.8, height: -.6 },
    // He lets go and drops into the soft bush.
    { t: 9, look: [.5, 2.6, 2], angle: 1, distance: 5.2, height: .6 },
    // He stands with his eyes shut, feeling his way.
    { t: 10.9, look: [1.7, 1.55, 3.05], angle: .75, distance: 2.7, height: .2 },
  ],
});
// The prince's story tap: close by him while he feels his way, eyes shut.
export const FEEL_REPLAY = Object.freeze({
  duration: 4.6, fromPose: true, absolute: true,
  keys: [
    { t: 1.1, look: [1.7, 1.55, 3.05], angle: .7, distance: 2.6, height: .2 },
    { t: 3.4, look: [1.7, 1.55, 3.05], angle: .85, distance: 2.6, height: .2 },
  ],
});
export function fallGround(x, z) {
  if (Math.hypot(x - L.bush.x, z - L.bush.z) < 1.1) return 1.3;
  return towerGround(x, z);
}

export function createFallScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'fall'),
    renderScene: scene, ...FALL_POSE, intro: FALL_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, box } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0x2e3858, fog: [14, 52], fogColor: 0x343e5e,
    hemisphere: [0xa8b4dc, 0x4a4e5a, 1.85],
    sun: { color: 0xc8d4ff, intensity: 1.1, position: [-6, 10, 8] },
  });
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
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4, r = .7 + (i % 3) * .1;
    mesh(new THREE.ConeGeometry(.025, .12, 4), matte(0x6a5a3a), Math.cos(a) * r, .5 + (i % 4) * .15, Math.sin(a) * r, 1, 1, 1, bush).rotation.z = -Math.cos(a) * 1.2;
  }
  const roses = [];
  for (let i = 0; i < 8; i++) {
    const rose = addGroup(THREE, bush, 'Rose', Math.cos(i * 2) * .65, .6 + (i % 3) * .22, Math.sin(i * 2) * .55);
    mesh(round, matte(i % 2 ? 0xe86a9a : 0xf2a6c8), 0, 0, 0, .08, .07, .08, rose);
    roses.push(rose);
  }
  // Leaves blowing in the wind, drifting clouds over the moon, and an owl.
  const leafMat = [matte(0x8aa050), matte(0xc8a04a), matte(0x6a8a44)];
  const leaves = Array.from({ length: 14 }, (_, i) => {
    const leaf = mesh(kit.facet, leafMat[i % 3], 0, 0, 0, .09, .02, .06, scene);
    leaf.name = 'Blowing leaf';
    return { leaf, phase: i * .71, height: 1 + (i % 5) * 1.6, radius: 3 + (i % 4) * 2 };
  });
  const moon = addGroup(THREE, scene, 'Night moon', 20, 22, -34);
  mesh(new THREE.CircleGeometry(2.6, 16), new THREE.MeshBasicMaterial({ color: 0xf6f0d0, fog: false }), 0, 0, 0, 1, 1, 1, moon);
  moon.lookAt(0, 4, 0);
  const clouds = [0, 1, 2].map(i => {
    const cloud = addGroup(THREE, scene, 'Drifting cloud', 0, 19 + i * 2.5, -30 + i * 2);
    for (let k = 0; k < 3; k++) mesh(round, matte(0x5a6488), k * 1.6 - 1.6, (k % 2) * .4, 0, 1.6, .8, .9, cloud);
    return { cloud, phase: i * 2.1 };
  });
  const perch = addGroup(THREE, scene, 'Owl perch', L.perch.x, 0, L.perch.z);
  mesh(box, matte(0x4a3a2e), 0, 1.3, 0, .2, 2.6, .2, perch);
  mesh(box, matte(0x4a3a2e), .3, 2.4, 0, .8, .1, .1, perch);
  const owl = addGroup(THREE, perch, 'Owl', .45, 2.45, 0);
  const owlHead = addGroup(THREE, owl, 'Owl head', 0, .32, 0);
  mesh(round, matte(0x8a6e52), 0, .15, 0, .16, .2, .14, owl);
  mesh(round, matte(0x8a6e52), 0, 0, 0, .14, .12, .13, owlHead);
  for (const side of [-1, 1]) mesh(round, matte(0xf2d060), side * .06, .01, .11, .045, .045, .02, owlHead);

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

  function update(dt) {
    idle += dt;
    wind += dt * 1.4;
    swing += dt * 1.8;
    const t = clock.update(dt), again = feelAgain.update(dt), settled = clock.settled;
    if (!reducedMotion()) {
      if (clock.passed(S.call[0])) sound('call');
      if (clock.passed(S.lower[0])) sound('braid');
      if (clock.passed(S.climb[0])) sound('climb');
      if (clock.passed(S.reveal[0] + .5)) sound('caught');
      if (clock.passed(S.drop[0] + .2)) sound('rustle');
      if (clock.passed(S.feel[0])) sound('sorry');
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
    if (settled || t >= S.drop[1]) { p = L.prince.landed; facing = LOST_YAW; }
    else if (t >= S.drop[0]) {
      const k = span(t, S.drop), a = L.prince.braid, b = L.prince.landed;
      p = a.map((v, i) => v + (b[i] - v) * smooth(k));
      up = TOP_CLIMB * (1 - k * k) + .6 * Math.sin(Math.PI * k) * (1 - k);
      facing = CLIMB_YAW;
    } else if (t >= S.toBraid[1]) { p = L.prince.braid; facing = CLIMB_YAW; up = TOP_CLIMB * smooth(span(t, S.climb)); }
    else if (t >= S.toBraid[0]) { const m = toBraid.progress(smooth(span(t, S.toBraid))); p = m.position; facing = m.yaw; }
    else { p = L.prince.call; facing = CALL_YAW; }
    heading = settled ? LOST_YAW : turnToward(heading, facing, dt, t >= S.drop[1] ? 2 : 3.2);
    prince.object.position.set(p[0], up, p[2]);
    prince.object.rotation.y = heading;
    const lost = Math.max(settled ? 1 : hold(t, [S.feel[0], S.settle + 2], .6), again < 0 ? 0 : hold(again, [.4, 4], .5));
    const climbing = settled ? 0 : hold(t, [S.climb[0] - .3, S.drop[0]], .3);
    const landing = settled ? 0 : hold(t, [S.drop[1] - .1, S.feel[0] + .2], .3);
    prince.pose(dt, {
      climb: climbing, lookUp: settled ? 0 : Math.max(hold(t, S.call, .45), .5 * climbing, hold(t, [S.reveal[0] + .3, S.drop[0] + .2], .3)),
      open: settled ? 0 : .4 * hold(t, S.call, .45) + .6 * hold(t, S.drop, .2), crouch: .7 * landing,
      walk: settled ? .25 * (again < 0 ? 0 : hold(again, [.6, 3.8], .5)) : hold(t, [S.toBraid[0], S.toBraid[1] - .1], .25) + .3 * hold(t, [S.feel[0] + .4, S.feel[1]], .5),
      reach: 0, hold: .9 * lost, closed: lost > .2, look: .35 * lost * Math.sin(idle * 1.1),
      expression: lost > .3 ? 'sad' : t > S.reveal[0] + .6 ? 'surprised' : 'smile', talking: !settled && hold(t, S.call, .45) > .5,
    });
    // His cap rides on his head until he lets go, then flies off and lands on the grass.
    const flying = !settled && t >= S.drop[0] ? span(t, [S.drop[0], S.drop[1] + .5]) : settled ? 1 : -1;
    if (flying < 0) { prince.head.add(cap); cap.position.set(0, .22, 0); cap.rotation.set(0, 0, 0); }
    else {
      scene.add(cap);
      const k = Math.min(1, flying), from = [L.prince.braid[0], TOP_CLIMB + 1.85, L.prince.braid[2]], to = [2.6, .05, 3.9];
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
    clouds.forEach(({ cloud, phase }) => { cloud.position.x = 14 + 10 * Math.sin(idle * .05 + phase); });
    const bl = bloom.update(dt), bK = bl < 0 ? 0 : hold(bl, [0, 1.7], .4);
    roses.forEach((rose, i) => rose.scale.setScalar(1 + .9 * bK * Math.max(0, Math.sin(bl * 4 + i))));
    const h = hop.update(dt), hK = h < 0 ? 0 : hold(h, [0, 1.7], .4);
    if (flying >= 1 || settled) { cap.position.y = .05 + .35 * hK * Math.abs(Math.sin(h * 4)); capSpin += dt * 3 * hK; cap.rotation.y = capSpin; }
    const o = hoot.update(dt), oK = o < 0 ? 0 : hold(o, [0, 1.8], .45);
    owlHead.rotation.y = .3 * Math.sin(idle * .4) + 1.6 * oK;
  }

  function reset() {
    idle = 0;
    wind = 0;
    swing = 0;
    capSpin = 0;
    heading = CALL_YAW;
    for (const action of [clock, feelAgain, storyTap, bloom, hop, hoot]) action.reset();
    for (const actor of [prince, gothel, horse]) actor.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const prop = (id, object, radius, y, action, cue) => ({ id, object, hit: createHitBox(THREE, object, { radius, y }),
    onTap() { action.start(); sound(cue); } });
  return template.complete({
    update, reset, music,
    tapTargets: [
      { ...prince, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      gothel, horse,
      prop('thorn-bush', bush, .9, .6, bloom, 'leaves'),
      prop('prince-cap', cap, .5, 0, hop, 'boing'),
      prop('owl', perch, .6, 2.6, hoot, 'owl'),
    ].map(toTapTarget),
  });
}
