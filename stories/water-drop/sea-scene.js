import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { dropPose } from './camera.js';
import { createDrop, createLittleDrops } from './drop.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { TAU, arc, createReaction, lerp } from './props.js';
import { createSeaLife, lifeGround, PLACES } from './sea-life.js';
import { addFarIslands, createSea } from './sea.js';
import { createRainbow, createSky, createSun } from './sky.js';

// Scene 1, "The Big Blue Sea": at dawn Plip sleeps on the waves. The Sun rises and its
// first beam wakes Plip, who stretches and waves; a big swell lifts Plip and Plop high up,
// and the warm light makes Plip glow and hop, light as a feather. Every tap on Plip is the
// next trick: surfing on a big wave, bending the sunlight into a rainbow, and splitting
// into eight little drops that dance and flow together again.
export const SEA_LAYOUT = Object.freeze({
  plip: Object.freeze({ x: 0, z: 0, yaw: .1 }), plop: Object.freeze({ x: -2.1, z: .5, yaw: .5 }), sun: Object.freeze([-15.5, -62]), sunHeight: 11.5,
  eyes: Object.freeze({ eye: Object.freeze([-2.2, 1.3, 1.7]), look: Object.freeze([-.3, 1.55, 0]) }), // what Plop sees
});
const L = SEA_LAYOUT, FLOAT = .2; // how deep they sit in the water
export const SEA_STEPS = Object.freeze({ rise: [0, 5.4], beam: [3, 11.6], wake: [3.7, 4.4], stretch: [4.6, 5.6], greet: [6, 6.9], lift: [7, 8.5], down: [9, 10.4], warm: [9.9, 11.2], hop: [11.3, 12.3], cheer: [11.5, 12.8], settle: 13.9 });
const S = SEA_STEPS;
export const seaGround = (x, z) => (Math.hypot(x - L.plop.x, z - L.plop.z) < .9 ? 1.7 : lifeGround(x, z));
export const SEA_POSE = dropPose([L.plip.x, L.plip.z], { orbitGround: seaGround });
export const SEA_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-2.5, 2.8, -8], angle: .12, distance: 15, height: 1.2 }, // the sea at dawn, the Sun still under the horizon
    { t: 2.6, look: [-.3, 1.2, 0], angle: -.3, distance: 5.4, height: 1.2 }, // somebody is asleep on the waves
    { t: 4.6, look: [0, 1.15, 0], angle: .08, distance: 3.9, height: .95 }, // good morning
    { t: 6.6, look: [-.2, 1.3, 0], angle: .35, distance: 4.6, height: .9 },
    { t: 8.6, look: [-.5, 2.5, 0], angle: -.05, distance: 7.4, height: .7 }, // up on the big wave, face to face with the Sun
    { t: 10.8, look: [0, 1.5, 0], angle: -.35, distance: 4.8, height: .85 }, // warm and tickly
    { t: 12.2, look: [0, 1.6, 0], angle: .05, distance: 4.8, height: .85 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['surf', 'rainbow', 'split']),
  surf: Object.freeze({ end: 8.2, rise: [.2, 1.6], ride: [1.4, 6.2], fall: [5.8, 7.2], arms: [.8, 6], cheer: [6.7, 7.4], turns: 2, radius: 1.2, height: 1.7 }),
  rainbow: Object.freeze({ end: 9, clear: [.3, 7.4], beam: [.9, 6.8], grow: [1.9, 4], fade: [6.6, 8], arms: [1.8, 3.4], cheer: [4.2, 5.6] }),
  split: Object.freeze({ end: 8.6, squeeze: [.1, .8], out: [.7, 1.5], dance: [1.4, 6], back: [6, 6.8], pop: [6.6, 7.2], cheer: [7.1, 7.8], laps: 1, ring: 1.05 }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  surf: view(8.4, { t: 1.6, look: [.8, 2.2, 0], angle: .2, distance: 6.8, height: .8 }, { t: 5.4, look: [.9, 2.4, 0], angle: -.35, distance: 7.2, height: .7 }),
  rainbow: view(9.2, { t: 1.5, look: [0, 1.4, 0], angle: .1, distance: 4.6, height: .7 }, { t: 4, look: [1.7, 2, -.6], angle: .12, distance: 8, height: .3 }, { t: 6.8, look: [1.5, 1.9, -.6], angle: -.12, distance: 7.6, height: .4 }),
  split: view(8.8, { t: 1.4, look: [0, 1.1, 0], angle: .15, distance: 4.8, height: 1.5 }, { t: 5.6, look: [0, 1.2, 0], angle: -.3, distance: 4.8, height: 1.3 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createSeaScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'sea'), ...SEA_POSE, renderScene: scene, intro: SEA_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true }), DAY = new THREE.Color(0xe2f3f4), DAWN = new THREE.Color(0xf0b4a8);
  const lights = setupSceneLighting(THREE, scene, { sky: 0xe2f3f4, fog: [36, 104], hemisphere: [0xf4fcff, 0x5aa0b8, 2.1], sun: { color: 0xfff2d0, intensity: 2, position: [5, 9, 8] } });
  const back = new THREE.DirectionalLight(0xffc878, 1.1); back.position.set(L.sun[0], 14, L.sun[1]); scene.add(back); // the light of the Sun itself, behind the drops
  const sound = createStorySound(audio), sky = createSky(THREE, scene, { top: 0x2f8ee0, mid: 0x9adcf8, horizon: 0xfff2d4 }), sun = createSun(THREE, scene, { at: L.sun, height: L.sunHeight, sound });
  const sea = createSea(THREE, scene, { sunAt: L.sun, shallows: [[...PLACES.palms, 13], [...PLACES.lighthouse, 8], [...PLACES.crab, 4.5]] }), life = createSeaLife(THREE, scene, kit, sea, { sound });
  addFarIslands(THREE, scene);
  const plip = createDrop(THREE, scene, kit, 'plip', { sound }), plop = createDrop(THREE, scene, kit, 'plop', { sound }), little = createLittleDrops(THREE, scene);
  const rainbow = createRainbow(THREE, scene, { from: [.35, .5, -1.1], radius: 2.7 }), sparkles = createSparkles(THREE, scene, { count: 60 }), giggle = createReaction(() => sound('giggle'));

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active, tint = new THREE.Color(), pink = new THREE.Color(0xf29a9c), white = new THREE.Color(0xffffff);
  let next = 0, now = TRICKS.order[0];
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, color, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint: color });
  function calm() { sea.swell.height = 0; sun.beam = 0; rainbow.hide(); little.hide(); }

  /** Dawn (0) to morning (1): the Sun climbs, the sky turns from pink to blue. */
  function daylight(k) {
    sun.height = lerp(-7, L.sunHeight, k); sea.light = smooth(k * 1.6 - .5); tint.copy(pink).lerp(white, k); sky.tint(tint);
    scene.fog.color.copy(DAWN).lerp(DAY, k); scene.background.copy(scene.fog.color);
    lights.hemisphere.intensity = lerp(1.35, 2.1, k); lights.sun.intensity = lerp(.7, 2, k); back.intensity = lerp(.2, 1.1, k);
  }
  /** The pose of a drop that floats at (x, z), with whatever else it does. */
  function floating(drop, { x, z, yaw }, channels = {}) {
    const [lean, roll] = sea.slope(x, z), hop = channels.hop ?? 0;
    drop.set({ x, z, yaw, ...channels, y: sea.wave(x, z) - FLOAT + hop, lean: lean * .6 + (channels.lean ?? 0), roll: roll * .6 + (channels.roll ?? 0) });
  }

  function opening(t) {
    const asleep = 1 - smooth(part(t, S.wake)), stretch = hold(t, S.stretch, .7), cheer = hold(t, S.cheer, .7), warm = hold(t, S.warm, 1.1);
    daylight(smooth(part(t, S.rise))); sun.beam = hold(t, S.beam, .9); sea.mist = .5 * smooth(part(t, [9.6, 11.5]));
    Object.assign(sea.swell, { x: -.7, z: .1, width: 3, height: 1.9 * smooth(part(t, S.lift)) * (1 - smooth(part(t, S.down))) });
    floating(plip, L.plip, { sleep: asleep, left: Math.max(stretch, cheer, .45 * hold(t, [S.lift[0], S.down[1] - .6], .7)), right: Math.max(stretch, cheer, .45 * hold(t, [S.lift[0], S.down[1] - .6], .7)), wave: hold(t, S.greet, .7),
      squash: -.1 * stretch + .05 * asleep, open: Math.max(hold(t, [4.7, 5.6], .3), hold(t, [7.4, 9.6], .4), cheer), warm, hop: arc(part(t, S.hop), 1) });
    floating(plop, L.plop, { sleep: 1 - smooth(part(t, [4.6, 5.2])), wave: hold(t, [6.2, 7.2], .7), left: Math.max(cheer, .5 * hold(t, [7.4, 9.4], .7)), right: Math.max(cheer, .5 * hold(t, [7.4, 9.4], .7)), open: Math.max(hold(t, [7.5, 9.5], .4), cheer), hop: arc(part(t, [11.7, 12.6]), .6) });
    if (clock.passed(.1)) sound('waves');
    if (clock.passed(1)) sound('sunrise');
    if (clock.passed(S.stretch[0])) sound('yawn');
    if (clock.passed(S.greet[0])) sound('hello');
    if (clock.passed(S.lift[0])) sound('swell');
    if (clock.passed(S.down[1])) { sound('splash'); sparkle(-1, .6, .6, 0xffffff); }
    if (clock.passed(S.warm[0] + .2)) sound('warm');
    if (clock.passed(S.warm[0] + .5) || clock.passed(S.warm[1])) sparkle(0, 1.6, 0, 0xffe07a);
    if (clock.passed(S.cheer[0])) sound('cheer');
    if (clock.passed(S.hop[1])) { sound('plop'); sparkle(0, .5, .4, 0xffffff, 8); }
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return false; }
    const I = TRICKS[now], home = L.plip, cheer = hold(n, I.cheer, .7), friend = { left: 0, right: 0, open: 0, hop: 0 };
    if (now === 'surf') { // round and round on top of a wave that travels with Plip
      const a = TAU * I.turns * smooth(part(n, I.ride)), up = smooth(part(n, I.rise)) * (1 - smooth(part(n, I.fall))), riding = hold(n, I.ride, .7), x = home.x + I.radius * (1 - Math.cos(a)), z = home.z + I.radius * Math.sin(a), arms = .55 * hold(n, I.arms, .7);
      Object.assign(sea.swell, { x, z, width: 1.7, height: I.height * up });
      floating(plip, { x, z, yaw: home.yaw + a }, { left: Math.max(arms, cheer), right: Math.max(arms, cheer), open: hold(n, [1.4, 7.4], .4), lean: .16 * riding, roll: -.22 * riding, squash: .06 * riding });
      Object.assign(friend, { left: hold(n, [2, 5.6], .7), right: hold(n, [2, 5.6], .7), open: hold(n, [2, 5.6], .4) });
      if (trick.passed(I.rise[0])) sound('swell');
      if (trick.passed(2) || trick.passed(4.4)) sound('giggle');
      for (const at of [2.4, 3.4, 4.4, 5.2]) if (trick.passed(at)) sparkle(x, sea.wave(x, z) + .1, z, 0xffffff, 8);
      if (trick.passed(I.fall[1])) { sound('splash'); sparkle(0, .5, .5, 0xffffff); }
    } else if (now === 'rainbow') { // sunlight goes in white and comes out in colours
      const clear = hold(n, I.clear, .9), arms = .6 * hold(n, I.arms, .7);
      sun.beam = hold(n, I.beam, .7); rainbow.show(smooth(part(n, I.grow)), smooth(part(n, I.fade)));
      floating(plip, home, { clear, warm: .35 * sun.beam, left: Math.max(arms, cheer), right: Math.max(arms, cheer), open: Math.max(hold(n, I.arms, .4), cheer), squash: -.05 * clear });
      Object.assign(friend, { left: hold(n, [3.6, 5.6], .7), right: hold(n, [3.6, 5.6], .7), open: hold(n, [3.4, 5.6], .4), hop: arc(part(n, [4.2, 5]), .4) });
      if (trick.passed(I.beam[0])) sound('shine');
      if (trick.passed(I.grow[0])) sound('rainbow');
      if (trick.passed(I.grow[1])) { sound('cheer'); sparkle(5.7, 1, -1.1, 0xfff0a0); }
    } else { // one drop becomes eight, and eight become one
      const gone = smooth(part(n, I.out)), back = smooth(part(n, I.pop)), size = 1 - gone + back, out = smooth(part(n, I.out)) * (1 - smooth(part(n, I.back))), shown = n >= I.out[0] && n < I.pop[1];
      floating(plip, home, { size, squash: .16 * hold(n, I.squeeze, .4) + .1 * hold(n, [I.pop[1] - .2, I.pop[1]], .3), left: cheer, right: cheer, open: Math.max(hold(n, I.squeeze, .3), cheer) });
      if (shown) { const turn = TAU * I.laps * smooth(part(n, I.dance)), low = sea.wave(0, 0) - .06, small = .4 * smooth(part(n, I.out) * 1.6) * (1 - back);
        little.show(i => { const a = i / little.count * TAU + turn, r = I.ring * out, beat = hold(n, I.dance, .5) * Math.abs(Math.sin(n * 3.4 + i % 2 * Math.PI / 2)); return [[Math.sin(a) * r, low + .55 * beat + .5 * arc(part(n, I.out), 1) + .5 * arc(part(n, I.back), 1), Math.cos(a) * r], Math.max(.0001, small), a]; });
      } else little.hide();
      Object.assign(friend, { left: hold(n, [2, 5.6], .7), right: hold(n, [2, 5.6], .7), open: hold(n, [1.2, 5.6], .4), hop: .25 * hold(n, I.dance, .5) * Math.abs(Math.sin(n * 3.4)) });
      if (trick.passed(I.out[0])) { sound('split'); sparkle(0, 1.2, 0, 0xc8f2ff); }
      if (trick.passed(I.dance[0] + .3)) sound('dance');
      if (trick.passed(I.back[0])) sound('join');
      if (trick.passed(I.pop[1])) { sound('cheer'); sparkle(0, 1.6, .2, 0xffe07a); }
    }
    floating(plop, L.plop, friend);
    return true;
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step), k = giggle.step(step);
    if (!clock.settled) opening(t);
    else { daylight(1); sea.mist = .5; if (!(trick.update(step) >= 0 && trick.active && work(trick.t))) { floating(plip, L.plip); floating(plop, L.plop); } }
    if (k > 0) { const p = plop.pose; p.y += .45 * k * Math.abs(Math.sin(t * 5)); p.left = Math.max(p.left, k); p.right = Math.max(p.right, k); p.open = Math.max(p.open, k); p.sleep *= 1 - k; }
    sun.lit[1] = plip.pose.y + 1;
    for (const thing of [plip, plop, sun, sky, sea, life, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, giggle, plip, plop, sun, sky, sea, life]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; calm(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return { humanView: { targetIds: [plop.id], objects: [plop.object], position: [...L.eyes.eye], target: [...L.eyes.look] }, ...template.complete({ update, reset, music: MUSIC.sea, tapTargets: [
    { ...targetOf(plip), cinematic: story.cinematic, onTap: story.onTap },
    { ...targetOf(plop), onTap: giggle.onTap },
    ...[sun, ...life.targets].map(targetOf),
  ].map(toTapTarget) }) };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
