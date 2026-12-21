import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound, music } from './audio.js';
import { createBird } from './birds.js';
import { heroPose } from './camera-track.js';
import { metadata } from './metadata.js';
import { createPark, PARK, parkGround } from './park.js';
import { createPerson } from './people.js';
import { addSkyDome } from './sky.js';

// Scene 8: the park lake on a bright golden spring day. He glides down and lands on the
// water, then swims slowly toward the three swans with his head bowed shyly. He looks
// down and sees himself in the clear water: a beautiful white swan (the main moment,
// about 3.5 s: the reflection wobbling, then his surprised, happy face). The three swans
// swim up and bow their necks to welcome him, the children on the bank clap, and he
// lifts his neck and smiles, wings a little open. The camera stands low on the bank
// and turns in place; the scene ends on him and the three swans together.
export const REFLECTION_STEPS = Object.freeze({
  land: [.3, 2.4], swim: [2.4, 5], look: [5, 8.4], wow: [6.4, 8.4], greet: [7.8, 10.2], bow: [9.4, 13],
  clap: [9.4, 11.8], proud: [10.8, 13], settle: 13,
});
const S = REFLECTION_STEPS;
export const REFLECTION_LAYOUT = Object.freeze({
  glide: { from: [7.4, 3.4, -7.6], to: [3.4, 0, -3.6] },
  swim: [[3.4, 0, -3.6], [2.2, 0, -2.6], [.3, 0, -1.9]],
  swans: { from: [[-4.4, -5.8], [5.4, -6.6], [2.6, -8.4]], to: [[-2.1, -2.5], [2.7, -3.1], [1.2, -4.7]] },
  girl: [-3, 0, 3.1], boy: [-1.5, 0, 3.4],
});
const L = REFLECTION_LAYOUT;
const swimPath = createPathMover(L.swim);
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const M = L.swim.at(-1), WATER = .014;
const POSE_SPOT = [1.8, 1.45, 1.5];
const PROUD_YAW = yawTo(M, POSE_SPOT) + .45; // three-quarters to the camera
const SHY_YAW = yawTo(L.swim[0], M); // his heading as he swims shyly up and looks down
const swanYaw = i => (i < 2 ? yawTo([L.swans.to[i][0], 0, L.swans.to[i][1]], M) : yawTo([L.swans.to[i][0], 0, L.swans.to[i][1]], POSE_SPOT));

// The camera orbits freely through 360° around the main character.
export const REFLECTION_POSE = heroPose([M[0], .8, M[2]], POSE_SPOT, { distance: 5.5, height: 1, orbitGround: parkGround });
export const REFLECTION_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // He glides down over the lake…
    { t: 0, look: [5.7, 1.9, -5.9], angle: .95, distance: 6.2, height: 0 },
    // …and lands on the water with a splash.
    { t: 2.4, look: [3.2, .6, -3.4], angle: SHY_YAW + .7, distance: 3.6, height: .85 },
    // He swims toward the swans, head bowed (from ahead, his face).
    { t: 4.4, look: [1.3, .75, -2.4], angle: SHY_YAW + .85, distance: 3.6, height: .7 },
    // He looks down: his reflection, a beautiful swan, under his bowed head.
    { t: 6.2, look: [M[0] + Math.sin(SHY_YAW) * .6, .25, M[2] + Math.cos(SHY_YAW) * .6], angle: SHY_YAW + 1, distance: 3.4, height: 1.05 },
    // His face: surprised, then happy.
    { t: 7.8, look: [M[0] + Math.sin(SHY_YAW) * .4, 1, M[2] + Math.cos(SHY_YAW) * .4], angle: SHY_YAW + .65, distance: 3.1, height: .3 },
    // The three swans swim up and bow to welcome him.
    { t: 9.6, look: [M[0], 1, M[2] - .6], angle: .3, distance: 4.4, height: .6 },
    // The children clap on the bank.
    { t: 11, look: [-2.3, 1.4, 3.1], angle: 3, distance: 3.6, height: .2 },
    // He lifts his neck and smiles among the swans.
    { t: 12.4, look: [M[0], 1.2, M[2] - .3], angle: .45, distance: 3.4, height: .35 },
  ],
});
// His story tap: he looks down at his reflection again and smiles.
export const MIRROR_REPLAY = Object.freeze({
  duration: 5, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [M[0] + Math.sin(PROUD_YAW) * .6, .25, M[2] + Math.cos(PROUD_YAW) * .6], angle: PROUD_YAW + .9, distance: 3.4, height: 1.05 },
    { t: 3.6, look: [M[0], 1.1, M[2]], angle: PROUD_YAW + .4, distance: 3, height: .3 },
  ],
});
export const reflectionGround = parkGround;

export function createReflectionScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'reflection'),
    renderScene: scene, ...REFLECTION_POSE, intro: REFLECTION_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0xcfe8f6, fog: [30, 90], fogColor: 0xf0eedc,
    hemisphere: [0xfff4d8, 0x7aa860, 1.8],
    sun: { color: 0xffe4a8, intensity: 2.4, position: [6, 8, 7] },
  });
  addSkyDome(THREE, scene, { top: 0x5aaaea, horizon: 0xfff0cc, below: 0xf0eedc,
    sun: { direction: [.6, .5, .6], color: 0xfffbe8, glow: 0xffe08a, size: 4 } });
  const sound = createStorySound(audio);
  createPark(THREE, scene, kit);

  // He is a swan now. His reflection is the same bird, mirrored under the clear water.
  const hero = createBird(THREE, scene, kit, 'ugly', L.glide.from[0], L.glide.from[2], 0, sound, { growth: 1, name: 'New swan', tapSound: 'trumpet' });
  hero.object.rotation.order = 'YXZ';
  const mirror = createBird(THREE, scene, kit, 'ugly', M[0], M[2], 0, () => {}, { growth: 1, name: 'Reflection' });
  mirror.object.scale.y = -1;
  const swans = L.swans.from.map(([x, z]) => createBird(THREE, scene, kit, 'swan', x, z, 0, sound, { tapSound: 'trumpet' }));
  const flock = addGroup(THREE, scene, 'Three swans');
  for (const swan of swans) flock.attach(swan.object);
  const girl = createPerson(THREE, scene, kit, 'girl', L.girl[0], L.girl[2], Math.PI + .3, sound, { tapSound: 'giggle' });
  const boy = createPerson(THREE, scene, kit, 'boy', L.boy[0], L.boy[2], Math.PI, sound, { tapSound: 'giggle' });
  const kids = addGroup(THREE, scene, 'Children');
  kids.attach(girl.object);
  kids.attach(boy.object);

  // Ripples round his reflection, and a splash ring where he lands.
  const rippleMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7, depthWrite: false });
  const ripples = addGroup(THREE, scene, 'Ripples', M[0], .03, M[2]);
  const rings = [0, 1, 2].map(i => {
    const ring = mesh(new THREE.TorusGeometry(1, .02, 4, 24), rippleMaterial, 0, 0, 0, 1, 1, 1, ripples);
    ring.rotation.x = Math.PI / 2;
    ring.name = 'Ripple ring';
    return { ring, phase: i / 3 };
  });
  const splash = mesh(new THREE.TorusGeometry(1, .04, 4, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }), L.glide.to[0], .03, L.glide.to[2], 1, 1, 1, scene);
  splash.rotation.x = Math.PI / 2;
  splash.name = 'Splash ring';
  // Bread crumbs the children toss to the swans.
  const crumbs = addGroup(THREE, scene, 'Crumbs');
  const crumbBits = Array.from({ length: 8 }, (_, i) => {
    const bit = mesh(round, matte(0xe8c88a), 0, 0, 0, .05, .04, .05, crumbs);
    bit.name = 'Crumb';
    return { bit, spread: (i - 3.5) * .22, far: 2.4 + (i % 3) * .6 };
  });
  // A frog on a lily pad.
  const frog = addGroup(THREE, scene, 'Frog', PARK.frog[0], .05, PARK.frog[1], .6);
  const green = matte(0x6aa84a);
  mesh(round, green, 0, .12, 0, .2, .13, .22, frog);
  for (const side of [-1, 1]) {
    mesh(round, green, side * .1, .23, .12, .07, .07, .07, frog);
    mesh(round, matte(0x1f2a1a), side * .12, .26, .17, .035, .035, .035, frog);
  }
  const throat = mesh(round, matte(0xf0f4c0), 0, .08, .18, .08, .06, .06, frog);
  throat.name = 'Frog throat';

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !hero.busy });
  const lookAgain = createActionClock(MIRROR_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: MIRROR_REPLAY,
    ready: () => clock.settled && !lookAgain.active,
    playing: () => lookAgain.active,
    start() { lookAgain.start(); sound('wonder'); },
    react() { hero.onTap(); },
  });
  const nod = createActionClock(2.4), toss = createActionClock(2.6), ripple = createActionClock(2.2), croak = createActionClock(2);
  let idle = 0, heading = 0;
  const swanHeadings = swans.map(() => 0);
  const SPOT_YAW = yawTo(L.glide.to, M);

  function update(dt) {
    idle += dt;
    const t = clock.update(dt), again = lookAgain.update(dt), settled = clock.settled;
    const at = step => settled || t >= step;
    if (!reducedMotion()) {
      if (clock.passed(S.land[0] + .2)) sound('flutter');
      if (clock.passed(S.land[1] - .1)) sound('splash');
      if (clock.passed(S.look[0] + .4)) sound('wonder');
      if (clock.passed(S.wow[0] + .2)) sound('bloom');
      if (clock.passed(S.greet[0] + .4)) sound('trumpet');
      if (clock.passed(S.clap[0])) sound('clap');
      if (clock.passed(S.proud[0] + .3)) sound('welcome');
    }
    // He glides down, lands, swims shyly to the swans, looks down, then lifts his neck.
    let x, y = WATER, z, facing, pitch = 0, flying = 0;
    const G = L.glide;
    if (!at(S.land[1])) {
      const k = smooth(span(t, S.land));
      x = G.from[0] + (G.to[0] - G.from[0]) * k; z = G.from[2] + (G.to[2] - G.from[2]) * k;
      y = WATER + (G.from[1] - WATER) * (1 - k) * (1 - k);
      facing = yawTo(G.from, G.to);
      pitch = .25 * (1 - k);
      flying = 1 - smooth((k - .75) / .25);
    } else if (!at(S.swim[1])) { const q = swimPath.progress(smooth(span(t, S.swim))); [x, , z] = q.position; facing = q.yaw; }
    else { [x, , z] = M; facing = at(S.proud[0]) ? PROUD_YAW : SPOT_YAW; }
    hero.object.position.set(x, y, z);
    heading = settled ? PROUD_YAW : t === 0 ? facing : turnToward(heading, facing, dt, 2.6);
    hero.object.rotation.y = heading;
    hero.object.rotation.x = pitch;
    const shy = settled ? 0 : hold(t, [S.swim[0] - .2, S.look[0] + .4], .5);
    const looking = Math.max(settled ? 0 : hold(t, S.look, .5), again < 0 ? 0 : hold(again, [.6, 3.4], .5));
    const proud = settled ? 1 : smooth(span(t, S.proud));
    const wow = settled ? 0 : hold(t, [S.wow[0], S.wow[0] + 1], .3);
    const pose = {
      swim: 1 - flying, fly: flying * .35, spread: Math.max(.9 * flying, .35 * proud * (1 - looking)),
      bow: .5 * shy + .75 * looking, stretch: .4 * wow, proud: .8 * proud * (1 - looking), lookUp: .15 * proud * (1 - looking),
      expression: at(S.wow[0]) ? (wow > .4 ? 'surprised' : 'happy') : 'sad', quack: .5 * wow,
    };
    hero.pose(dt, pose);
    // The reflection copies him, mirrored at the water line, with a gentle wobble.
    mirror.object.position.set(x, 2 * WATER - y, z);
    mirror.object.rotation.set(-pitch, heading, 0, 'YXZ');
    mirror.object.scale.set(1 + .03 * Math.sin(idle * 2.2), -1, 1 + .02 * Math.cos(idle * 1.7));
    mirror.pose(dt, pose);
    mirror.object.visible = y < 1.2;

    // The three swans swim up and bow their necks to welcome him.
    const come = settled ? 1 : smooth(span(t, S.greet));
    const bowing = settled ? .55 : hold(t, [S.bow[0], S.settle + 2], .6) * .55;
    const n = nod.update(dt), nK = n < 0 ? 0 : hold(n, [0, 2], .4);
    swans.forEach((swan, i) => {
      const [fx, fz] = L.swans.from[i], [tx, tz] = L.swans.to[i];
      swan.object.position.set(fx + (tx - fx) * come, WATER + .02 * Math.sin(idle * 1.1 + i), fz + (tz - fz) * come);
      const want = come < .98 && come > .02 ? yawTo([fx, 0, fz], [tx, 0, tz]) : come >= .98 ? swanYaw(i) : yawTo([fx, 0, fz], M);
      swanHeadings[i] = settled ? swanYaw(i) : t === 0 ? want : turnToward(swanHeadings[i], want, dt, 2.4);
      swan.object.rotation.y = swanHeadings[i];
      swan.pose(dt, { swim: 1, bow: bowing + .4 * nK, proud: .4, quack: settled ? 0 : hold(t, [S.greet[0] + .4, S.greet[0] + 1.4], .2) });
    });

    // The children clap and cheer (and toss crumbs when tapped).
    const clapping = settled ? 0 : hold(t, S.clap, .4);
    const tt = toss.update(dt), tK = tt < 0 ? 0 : hold(tt, [0, 1.4], .3);
    for (const [kid, i] of [[girl, 0], [boy, 1]]) kid.pose(dt, { clap: clapping, throw: tK * (i ? 1 : 0), lookUp: .1, expression: clapping > .3 ? 'surprised' : 'smile', talking: clapping > .3 });
    const fling = tt < 0 ? -1 : span(tt, [.5, 1.6]);
    crumbs.visible = fling >= 0 && fling <= 1;
    for (const { bit, spread, far } of crumbBits) {
      const k = Math.max(0, Math.min(1, fling));
      bit.position.set(L.boy[0] + spread * k, 1.3 + 1.2 * Math.sin(Math.PI * k) * (1 - k * .2) - 1.25 * k * k, L.boy[2] - far * k);
    }

    // Ripples spread round the reflection; the landing splash spreads and fades.
    const r = ripple.update(dt), rK = r < 0 ? 0 : hold(r, [0, 1.8], .4);
    ripples.position.set(M[0], .03, M[2]);
    for (const { ring, phase } of rings) {
      const grow = (idle * (.35 + .4 * rK) + phase) % 1;
      ring.scale.setScalar(.6 + 1.6 * grow);
      ring.material.opacity = .5 * (1 - grow);
    }
    const sp = settled ? 1 : span(t, [S.land[1] - .15, S.land[1] + 1.4]);
    splash.visible = sp > 0 && sp < 1;
    splash.scale.setScalar(.4 + 1.6 * Math.max(0, Math.min(1, sp)));
    splash.material.opacity = .8 * (1 - Math.max(0, Math.min(1, sp)));
    const c = croak.update(dt), cK = c < 0 ? 0 : hold(c, [0, 1.6], .3);
    throat.scale.set(.08 + .08 * cK * Math.abs(Math.sin((c < 0 ? 0 : c) * 5)), .06 + .06 * cK * Math.abs(Math.sin((c < 0 ? 0 : c) * 5)), .06);
    frog.position.y = .05 + .25 * cK * Math.abs(Math.sin((c < 0 ? 0 : c) * 2.5));
  }

  function reset() {
    idle = 0;
    for (const action of [clock, lookAgain, storyTap, nod, toss, ripple, croak]) action.reset();
    for (const actor of [hero, mirror, ...swans, girl, boy]) actor.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const prop = (id, object, hit, action, cue, also = () => {}) => ({ id, object, hit, onTap() { action.start(); sound(cue); also(); } });
  return template.complete({
    update, reset, music,
    tapTargets: [
      { ...hero, id: 'new-swan', cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      prop('swans', flock, swans[2].hit, nod, 'trumpet', () => swans.forEach(swan => swan.react())),
      prop('children', kids, boy.hit, toss, 'giggle'),
      prop('ripples', ripples, createHitBox(THREE, ripples, { radius: .9 }), ripple, 'splash'),
      prop('frog', frog, createHitBox(THREE, frog, { radius: .6, y: .2 }), croak, 'croak'),
    ].map(toTapTarget),
  });
}
