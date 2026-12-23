import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createEagles, createGoat, createRavens } from './animals.js';
import { asgardGround, createAsgard, createStoneStack } from './asgard.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { thorPose } from './camera.js';
import { HAMMER_TIP, createHammerFlight } from './hammer.js';
import { metadata } from './metadata.js';
import { createFolk } from './people.js';
import { addAsgardSky, createThunder } from './sky.js';
import { createThor } from './thor.js';

// Scene 1, "Thor and His Hammer": a bright morning in Asgard. Thor strides into the ring and
// throws Mjolnir; it sweeps round, knocks down three stacks of practice stones and flies
// back into his hand. He lifts it high, one soft bolt of lightning answers, his children
// cheer and the stones hop back into place.
export const TRAINING_LAYOUT = Object.freeze({
  thor: Object.freeze({ x: 0, z: .8, yaw: .15 }), from: Object.freeze([0, -4.6]),
  thrud: Object.freeze({ x: 4.7, z: 2.6, yaw: -1.35 }), magni: Object.freeze({ x: 5.7, z: 1.3, yaw: -1.5 }),
  goats: Object.freeze([Object.freeze({ id: 'tanngrisnir', x: -4.6, z: 5.6, yaw: 1.9 }), Object.freeze({ id: 'tanngnjostr', x: -6.1, z: 4.3, yaw: 1.5 })]),
  stacks: Object.freeze([Object.freeze([5.2, -2.6]), Object.freeze([0, -6.4]), Object.freeze([-5.2, -2.6])]),
});
const L = TRAINING_LAYOUT;
/** The hammer's way round the ring; the points STACK_AT are the three stacks. */
export const FLIGHT_PATH = Object.freeze([[.55, 1.6, .3], [2.9, 1.6, -1.1], [5.2, 1.55, -2.6], [3.4, 1.7, -5.3], [0, 1.55, -6.4], [-3.4, 1.7, -5.3], [-5.2, 1.55, -2.6], [-4.7, 1.9, .5], [-2.7, 1.85, 1.7], [-.75, 1.7, 1.2]].map(Object.freeze));
export const STACK_AT = Object.freeze([2, 4, 6]);
export const FLIGHT_TIME = 3.7;
const RELEASE = 5;
export const TRAINING_STEPS = Object.freeze({ walk: [.2, 3], release: RELEASE, caught: RELEASE + FLIGHT_TIME, raise: [9.4, 12], strike: [10.2, 11.1], cheer: [9.7, 12], settle: 13.4 });
const S = TRAINING_STEPS;
export const trainingGround = (x, z) => {
  const near = (px, pz, r) => Math.hypot(x - px, z - pz) < r;
  if (L.stacks.some(([sx, sz]) => near(sx, sz, 1.1))) return 2.2;
  if ([L.thrud, L.magni, ...L.goats].some(one => near(one.x, one.z, 1.1))) return 1.9;
  return asgardGround(x, z);
};
export const TRAINING_POSE = thorPose([L.thor.x, L.thor.z], { orbitGround: trainingGround });
/**
 * While the hammer flies the camera flies with it (user, 2026-12-23): behind it and a
 * little to the inside of the ring, so that the stones fall beside the camera, until it
 * comes back to Thor's hand. `release` is when it leaves his hand.
 */
const way = createPathMover(FLIGHT_PATH.map(point => [...point]));
const chase = release => [.24, .33, .42, .51, .6, .69, .78, .87, .97].map(u => {
  const { position: [x, y, z], yaw } = way.progress(u), inward = Math.hypot(x, z + 2.2);
  const dx = -Math.sin(yaw) * .7 - x / inward * .75, dz = -Math.cos(yaw) * .7 - (z + 2.2) / inward * .75;
  return { t: release + u * FLIGHT_TIME, look: [x, y, z], angle: Math.atan2(dx, dz), distance: 2.9, height: .85 };
});
export const TRAINING_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 1.9, -4.6], angle: .5, distance: 7, height: 1.2 }, // he comes out of his golden hall
    { t: 1.6, look: [0, 1.6, -1.9], angle: .35, distance: 4.4, height: .6 },
    { t: 3, look: [0, 1.5, .8], angle: .3, distance: 3.2, height: .55 },
    { t: 4.8, look: [.2, 1.55, .7], angle: .8, distance: 3.2, height: .75 }, // the throw
    ...chase(S.release), // with the hammer round the ring
    { t: 9.3, look: [0, 1.6, .8], angle: -.6, distance: 3.3, height: .6 }, // back in his hand
    { t: 10.7, look: [0, 2, .8], angle: -.15, distance: 4.2, height: -.2 }, // thunder
    { t: 12.2, look: [0, 1.5, .8], angle: .1, distance: 4, height: .9 },
  ],
});
// His story tap: the hammer flies round the ring once more.
export const THROW = Object.freeze({ release: 1.6, end: 1.6 + FLIGHT_TIME + 1.7 });
export const THROW_CINEMATIC = Object.freeze({
  duration: THROW.end, fromPose: true, absolute: true,
  keys: [
    { t: 1.3, look: [.2, 1.55, .7], angle: .7, distance: 3.4, height: .8 },
    ...chase(THROW.release),
    { t: 5.9, look: [0, 1.6, .8], angle: -.5, distance: 3.4, height: .7 },
  ],
});
// The other tap: he lifts the hammer and a bolt answers.
export const THUNDER = Object.freeze({ cloud: [.1, 2], bolt: [.9, 1.7], end: 3.2 });
const AIM = Math.atan2(L.stacks[0][0] - L.thor.x, L.stacks[0][1] - L.thor.z);

export function createTrainingScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'training'), ...TRAINING_POSE, renderScene: scene, intro: TRAINING_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xbfe0f4, fog: [34, 105], fogColor: 0xe6eef2, hemisphere: [0xfff6e4, 0x7c8c66, 2.1], sun: { color: 0xffedc4, intensity: 2.2, position: [7, 11, 8] },
  });
  const sound = createStorySound(audio);
  const sky = addAsgardSky(THREE, scene, { top: 0x3f8fdc, mid: 0x9fd2f2, horizon: 0xfdeacb, sun: { direction: [.62, .42, -.66], color: 0xfff2c0, size: 4.4 } });
  const asgard = createAsgard(THREE, scene, kit, { sound });
  const thunder = createThunder(THREE, scene, lights, { x: L.thor.x, z: L.thor.z });
  const thor = createThor(THREE, scene, kit, { ...L.thor, sound });
  const children = ['thrud', 'magni'].map(id => createFolk(THREE, scene, kit, id, { ...L[id], sound }));
  const goats = L.goats.map(({ id, ...spot }) => createGoat(THREE, scene, kit, id, { ...spot, sound }));
  const ravens = createRavens(THREE, scene, kit, { x: -8, z: 5.6, yaw: 1.9, sound }), eagles = createEagles(THREE, scene);
  const stacks = L.stacks.map(([x, z], i) => createStoneStack(THREE, scene, kit, { id: `stones-${i + 1}`, x, z, sound }));
  const sparkles = createSparkles(THREE, scene, { count: 60, name: 'Hammer sparks' });
  const flight = createHammerFlight(THREE, thor.hammer, FLIGHT_PATH, { duration: FLIGHT_TIME, onCatch() { sound('clang'); thor.hammer.held.getWorldPosition(spot); sparkles.emit(spot, { amount: 12, spread: .5, speed: 1, tint: 0xffe08a }); } });
  const spot = new THREE.Vector3(), tip = new THREE.Vector3();

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !thor.busy && !flight.active, onSettle() { for (const one of [thor, ...children]) resetTravel(one.travel); } });
  const throwing = createActionClock(THROW.end, { onEnd() { resetTravel(thor.travel); for (const child of children) resetTravel(child.travel); } });
  const storm = createActionClock(THUNDER.end);
  const storyTap = createStoryTap({ plan: THROW_CINEMATIC,
    ready: () => clock.settled && !throwing.active && !storm.active && !thor.busy, playing: () => throwing.active,
    start() { throwing.start(); heading = L.thor.yaw; sound('swing'); },
    react() {
      if (throwing.active || flight.active) { sound('hello'); children.forEach(child => child.onTap()); return; } // his hand is empty: the children answer
      if (thor.onTap() === 'raise') storm.start();
    } });
  let heading = L.thor.yaw, stride = 0, spark = 0;

  /** The throw, `r` seconds after he lets go (negative while he winds up). `back` is where he looks when it is over. */
  function pose(r, dt) {
    const T = thor.travel;
    T.weight = 1; T.x = L.thor.x; T.z = L.thor.z;
    T.windup = smooth(span(r, [-1.35, -.55])) * (1 - smooth(span(r, [-.35, .15])));
    T.cast = smooth(span(r, [-.35, .15])) * (1 - smooth(span(r, [.4, 1.2])));
    T.reach = smooth(span(r, [FLIGHT_TIME - 1, FLIGHT_TIME - .2])) * (1 - smooth(span(r, [FLIGHT_TIME + .1, FLIGHT_TIME + .9])));
    const p = flight.position, want = r < 0 ? AIM : r < FLIGHT_TIME ? Math.atan2(p.x - L.thor.x, p.z - L.thor.z) : L.thor.yaw;
    // He follows it with his eyes and turns on the spot, with small steps.
    const next = r < -1.45 ? heading : turnToward(heading, r >= 0 && r < .35 ? AIM : want, dt, 2.5), turned = dt > 0 ? Math.abs(next - heading) / dt : 0;
    heading = next; T.yaw = heading;
    stride += Math.max(-1.6 * dt, Math.min(1.6 * dt, Math.min(.4, turned * .22) - stride)); T.walk = stride;
  }
  function cheerAll(amount) { for (const child of children) child.travel.cheer = amount; }

  function opening(t, dt) {
    const T = thor.travel;
    if (t < S.release - 1.45) {
      const k = smooth(span(t, S.walk));
      heading = 0;
      Object.assign(T, { weight: 1, x: L.from[0] + (L.thor.x - L.from[0]) * k, z: L.from[1] + (L.thor.z - L.from[1]) * k, yaw: 0, walk: hold(t, [S.walk[0], S.walk[1] - .4], .4) });
      stride = T.walk;
    } else pose(t - S.release, dt);
    if (clock.passed(.1)) sound('morning');
    if (clock.passed(S.walk[0] + .1)) sound('steps');
    if (clock.passed(S.release - 1.3)) sound('swing');
    if (clock.passed(S.release)) release();
    T.raise = hold(t, S.raise, .8);
    if (clock.passed(S.strike[0])) strike();
    thunder.cloud = hold(t, [S.raise[0] - .5, S.strike[1] + .3], .8);
    thunder.bolt = hold(t, S.strike, .25);
    cheerAll(hold(t, S.cheer, .7));
    for (const child of children) child.travel.wave = hold(t, [1.2, 2.9], .7);
  }
  function release() { flight.start(); sound('throw'); }
  function strike() { sound('thunder'); sound('spark'); sparkles.emit(tip, { amount: 16, sphere: 1.5, size: .1, life: .9, tint: 0xbfe8ff }); }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else {
      const e = throwing.update(step), s = storm.update(step);
      if (e >= 0 && throwing.active) {
        pose(e - THROW.release, step);
        cheerAll(hold(e, [THROW.release + FLIGHT_TIME, THROW.end - .8], .6));
        if (throwing.passed(THROW.release)) release();
      }
      thunder.cloud = s < 0 ? 0 : hold(s, THUNDER.cloud, .7);
      thunder.bolt = s < 0 ? 0 : hold(s, THUNDER.bolt, .25);
      for (const child of children) child.travel.lift = s < 0 ? 0 : hold(s, [.7, 2], .6);
      if (storm.passed(THUNDER.bolt[0])) strike();
    }
    thor.update(step);
    flight.update(step);
    STACK_AT.forEach((at, i) => { if (flight.passed(at)) { stacks[i].knock(); spot.set(stacks[i].x, 1.6, stacks[i].z); sparkles.emit(spot, { amount: 10, spread: .6, speed: 1.1, tint: 0xffd87a }); } });
    if (flight.active) { // a trail of small stars
      spark += step;
      if (spark > .07) { spark = 0; sparkles.emit(flight.position, { amount: 1, spread: .2, speed: .2, size: .09, life: .8, tint: 0xbfe8ff }); }
    }
    // The bolt meets the tip of the raised hammer.
    tip.set(0, HAMMER_TIP, 0); thor.hammer.held.updateWorldMatrix(true, false); thor.hammer.held.localToWorld(tip);
    thunder.aim(tip); thunder.update(step);
    thor.hammer.glow(Math.max(thunder.strike, flight.active ? .35 : 0));
    // The animals look at the hammer.
    goats.forEach(goat => { const p = flight.position; goat.look = flight.active ? Math.max(-1, Math.min(1, Math.sin(Math.atan2(p.x - goat.object.position.x, p.z - goat.object.position.z) - goat.object.rotation.y))) : 0; });
    for (const thing of [...children, ...goats, ...stacks, ravens, eagles, asgard, sky, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, throwing, storm, storyTap, flight, thunder, thor, ...children, ...goats, ...stacks, ravens, eagles, asgard, sky]) thing.reset();
    sparkles.clear(); heading = L.thor.yaw; stride = spark = 0;
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.training, tapTargets: [
    { ...targetOf(thor), cinematic: storyTap.cinematic, onTap: storyTap.onTap },
    ...[...children, ...goats, ...stacks, ravens, ...asgard.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
