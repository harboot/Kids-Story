import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createMouthFilm } from './mouth-watch.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { pipoPose } from './camera.js';
import { metadata } from './metadata.js';
import { OWN_TEETH, createMouthFriends, mouthGround } from './mouth-friends.js';
import { createCrumbs, createMouth, createSaliva, tongueRest } from './mouth.js';
import { MUSIC } from './music.js';
import { createSky } from './orchard.js';
import { createPipo } from './pipo.js';
import { TAU, arc, lerp } from './props.js';

// Scene 2, "Chomp, Chomp!": the mouth opens, Pipo slides in over the teeth onto the tongue, the
// teeth crunch three times, saliva rains down and the tongue rolls him round until he is soft.
// Every tap on Pipo is the next trick: the tongue as a trampoline, a jelly dance in the saliva,
// and dancing to the beat of the teeth.
const TOP = tongueRest(0, 0);
export const MOUTH_LAYOUT = Object.freeze({ pipo: Object.freeze({ x: 0, z: 0, yaw: .1 }), lips: Object.freeze([0, 3.7, 14]) });
export const MOUTH_STEPS = Object.freeze({ gape: [.3, 1.7], slide: [1.2, 4.2], chomps: Object.freeze([4.8, 5.9, 7]), rain: [7.5, 10.2], roll: [8.4, 10.8], cheer: [11.4, 12.7], settle: 13.9 });
const L = MOUTH_LAYOUT, S = MOUTH_STEPS;
export const MOUTH_POSE = pipoPose([0, TOP, 0], { orbitGround: mouthGround });
export const MOUTH_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 3.2, 6], angle: 2.95, distance: 8.6, height: .9 }, // from the inside: the lips open
    { t: 2.3, look: [0, 2.3, 1.6], angle: 2.6, distance: 5.4, height: 1.5 }, // here comes somebody
    { t: 5, look: [0, 2.1, 0], angle: 1.1, distance: 5.2, height: 1.1 }, // chomp, chomp
    { t: 7.1, look: [0, 2.3, 0], angle: .25, distance: 5.9, height: .9 },
    { t: 9.6, look: [0, 1.8, 0], angle: -.2, distance: 5.2, height: 1.3 }, // round and round
    { t: 11.8, look: [0, 1.8, 0], angle: .06, distance: 4.7, height: .9 }, // soft as jelly
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['trampoline', 'jelly', 'beat']),
  trampoline: Object.freeze({ end: 8.6, hops: [[.7, 1.9, 1.3, 0], [2.2, 3.8, 2, 0], [4.1, 6.1, 2.7, 1]], cheer: [6.6, 7.6] }),
  jelly: Object.freeze({ end: 8.6, rain: [.2, 5.6], wobble: [1.2, 6.4], cheer: [6.7, 7.6] }),
  beat: Object.freeze({ end: 8.4, beats: Object.freeze([1, 2.1, 3.2, 4.3, 5.4]), dance: [.5, 6], cheer: [6.4, 7.4] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  trampoline: view(8.8, { t: 1.6, look: [0, 2, 0], angle: .15, distance: 5.6, height: .8 }, { t: 5.1, look: [0, 3, 0], angle: -.25, distance: 6.2, height: .3 }),
  jelly: view(8.8, { t: 1.8, look: [0, 1.7, 0], angle: .1, distance: 4.6, height: .8 }, { t: 5.8, look: [0, 1.8, 0], angle: -.25, distance: 4.9, height: .9 }),
  beat: view(8.6, { t: 1.6, look: [0, 2.7, -1], angle: .2, distance: 6.1, height: .3 }, { t: 5.4, look: [0, 2.7, -1], angle: -.25, distance: 6.1, height: .4 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
/** The teeth come down for a crunch at `at` and go up again, 0..1. */
export const crunchAt = (t, at) => smooth((t - at + .45) / .45) * (1 - smooth((t - at - .08) / .5));

export function createMouthScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'mouth'), ...MOUTH_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const lights = setupSceneLighting(THREE, scene, { sky: 0xd8effa, fog: [40, 120], hemisphere: [0xfff4ee, 0xe08a90, 2.1], sun: { color: 0xfff2d8, intensity: 1.5, position: [3, 7, 9] } });
  const sound = createStorySound(audio), sky = createSky(THREE, scene), mouth = createMouth(THREE, scene, kit, { own: Object.values(OWN_TEETH) }), friends = createMouthFriends(THREE, scene, kit, mouth, { sound });
  const pipo = createPipo(THREE, scene, kit, { sound }), saliva = createSaliva(THREE, scene, { floor: TOP }), crumbs = createCrumbs(THREE, scene), sparkles = createSparkles(THREE, scene, { count: 60 });

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createMouthFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let next = 0, now = TRICKS.order[0];
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  function calm() { saliva.hide(); crumbs.hide(); mouth.bite = 0; mouth.swell.height = 0; lights.sun.intensity = 1.5; }
  /** Pipo on the tongue at (x, z), `hop` above it. */
  const stand = ({ x = 0, z = 0, hop = 0, ...channels } = {}) => pipo.set({ ...L.pipo, soft: 1, ...channels, x, z, y: mouth.at(x, z) + hop });
  /** The crumbs of the crunch that was last. */
  const crumble = (t, beats) => { const last = beats.filter(at => t >= at).at(-1); if (last === undefined || t > last + 1) crumbs.hide(); else crumbs.show(t - last, [0, TOP + .6, 0]); };

  function opening(t) {
    const day = smooth(part(t, S.gape)), crunch = S.chomps.reduce((sum, at) => Math.max(sum, crunchAt(t, at)), 0), cheer = hold(t, S.cheer, .7), soft = smooth(part(t, [S.chomps[0], S.roll[1]]));
    mouth.bite = Math.max(1 - day, crunch); lights.sun.intensity = lerp(.5, 1.5, day);
    saliva.show(hold(t, S.rain, .6), t); crumble(t, S.chomps);
    const u = part(t, S.slide), k = smooth(u), sliding = hold(t, [S.slide[0], S.slide[1] - .5], .5), rolling = hold(t, S.roll, .8), a = TAU * smooth(part(t, S.roll));
    // The tongue lifts him and carries him round in a circle while he turns over.
    const x = 1.1 * Math.sin(a) * rolling, z = .7 * (1 - Math.cos(a)) * rolling;
    Object.assign(mouth.swell, { x, z, width: 1.9, height: .9 * rolling });
    if (t < S.slide[0]) pipo.set({ size: 0 });
    else if (u < 1) { const pz = lerp(L.lips[2], 0, k), floor = mouth.at(0, pz); pipo.set({ x: 0, z: pz, y: lerp(L.lips[1], floor, smooth((k - .3) / .5)), yaw: Math.PI * (1 - smooth(part(t, [2.6, 3.6]))) + .1 * k, left: .8 * sliding, right: .8 * sliding, open: sliding, lean: -.25 * sliding }); }
    else stand({ x, z, soft, yaw: Math.PI * (1 - smooth(part(t, [2.6, 3.6]))) + .1 + TAU * smooth(part(t, S.roll)), roll: .28 * rolling * Math.sin(a * 2), hop: S.chomps.reduce((sum, at) => sum + arc(part(t, [at, at + .8]), .7), 0),
      squash: .2 * crunch, left: Math.max(cheer, .5 * rolling, .6 * crunch), right: Math.max(cheer, .5 * rolling, .6 * crunch), open: Math.max(cheer, rolling, .8 * hold(t, [S.chomps[0] - .3, S.chomps[2] + .4], .3)) });
    if (passed(S.gape[0])) sound('gape');
    if (passed(S.slide[0] + .2)) sound('flutter');
    if (passed(S.slide[1])) { sound('land'); sparkle(0, TOP + .3, .4, 0xffe07a); }
    for (const at of S.chomps) if (passed(at)) sound('chomp');
    if (passed(S.rain[0])) sound('drip');
    if (passed(S.roll[0])) sound('roll');
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.8, 0, 0xffa8a0); }
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7);
    if (now === 'trampoline') { // the tongue dips, then throws him up, higher every time
      let hop = 0, dip = 0, over = 0, air = 0;
      for (const [a, b, high, flip] of I.hops) { const u = part(n, [a, b]); hop += arc(u, high); dip += hold(n, [a - .5, a - .25], .25) + .4 * hold(n, [b, b + .05], .22); air += hold(n, [a, b - .4], .4); over += flip * TAU * smooth(u); }
      Object.assign(mouth.swell, { x: 0, z: 0, width: 1.7, height: -.55 * Math.min(1, dip) });
      // Turning over goes round his own middle, .8 above his feet.
      stand({ z: -.8 * Math.sin(over), hop: hop + .8 * (1 - Math.cos(over)), lean: over, squash: .15 * Math.min(1, dip) - .06 * air, left: Math.max(cheer, .8 * air), right: Math.max(cheer, .8 * air), open: Math.max(cheer, air) });
      for (const [a, b] of I.hops) { if (trick.passed(a)) sound('boing'); if (trick.passed(b)) { sound('land'); sparkle(0, TOP + .3, .4, 0xffc0c8, 8); } }
    } else if (now === 'jelly') { // saliva makes everything soft and slippery
      const wobble = hold(n, I.wobble, .9), wave = Math.sin((n - I.wobble[0]) * 4.2);
      saliva.show(hold(n, I.rain, .6), n);
      stand({ squash: .2 * wobble * wave, roll: .16 * wobble * Math.sin((n - I.wobble[0]) * 2.1), left: Math.max(cheer, wobble * (.45 + .3 * wave)), right: Math.max(cheer, wobble * (.45 - .3 * wave)), open: Math.max(cheer, .7 * wobble) });
      if (trick.passed(I.rain[0])) sound('drip');
      if (trick.passed(I.wobble[0]) || trick.passed(3.6)) sound('jelly');
    } else { // the teeth beat time
      const dance = hold(n, I.dance, .7), crunch = I.beats.reduce((sum, at) => Math.max(sum, crunchAt(n, at)), 0);
      mouth.bite = crunch; crumble(n, I.beats);
      stand({ step: dance, squash: .16 * crunch, hop: I.beats.reduce((sum, at) => sum + arc(part(n, [at, at + .7]), .8), 0), yaw: L.pipo.yaw + .5 * dance * Math.sin((n - I.dance[0]) * TAU / 2.2), left: Math.max(cheer, .75 * crunch), right: Math.max(cheer, .75 * crunch), open: Math.max(cheer, dance) });
      for (const at of I.beats) if (trick.passed(at)) sound('chomp');
    }
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.8, .2, 0xffe07a); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step);
    mouth.update(step);
    if (film.playing) opening(t);
    else { mouth.swell.height = 0; stand(); if (trick.update(step) >= 0 && trick.active) work(trick.t); }
    passed = () => false;
    for (const thing of [pipo, friends, sky, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [trick, mouth, pipo, friends, sky]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.mouth, tapTargets: [
    { ...targetOf(pipo), cinematic: story.cinematic, onTap: story.onTap },
    ...friends.targets.map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
