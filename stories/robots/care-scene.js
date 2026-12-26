import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { createStorySound } from './audio.js';
import { CARE_POSE } from './camera.js';
import { SEAT, createChild } from './child.js';
import { createFox } from './fox.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createKit, lerp } from './props.js';
import { createRaka, rakaView } from './raka.js';
import { createTobo } from './tobo.js';
import { createPlayroomFriends } from './playroom-friends.js';
import { createPlayroom, createRain } from './playroom.js';

// Scene 6, "The Cuddle Robot": it rains and a child in the hospital playroom feels lonely.
// Tobo's hug goes "clunk"; the soft fox robot wakes when stroked, and the child smiles.
export const CARE_LAYOUT = Object.freeze({
  child: Object.freeze({ x: 0, z: 0 }), cushion: Object.freeze([1.08, 0]), lap: Object.freeze([0, .6, .6]),
  raka: Object.freeze({ x: -3, z: 1.4, yaw: .45 }), tobo: Object.freeze({ x: -1.27, z: .15, yaw: 0 }), start: Object.freeze([3.6, 1.9]),
});
const L = CARE_LAYOUT, CUSHION = .4;
export const CARE_STEPS = Object.freeze({ lonely: [0, 3], roll: [1.8, 4], clunk: 4.1, back: [4.1, 5], aside: [5.3, 7.2], stroke: [7, 10], wake: [8, 8.8], smile: 9.2, pat: [10.2, 12.4], cheer: [11.6, 12.8], settle: 13.2 });
const S = CARE_STEPS;
export const RAKA_VIEW = rakaView(L.raka);
export const CHILD_VIEW = rakaView({ x: L.child.x, z: L.child.z, yaw: 0 });
export const careGround = (x, z) => (Math.hypot(x - L.raka.x, z - L.raka.z) < 1.3 || Math.hypot(x, z) < 1 ? 2.1 : 1.1);
export const PLAYS = Object.freeze({ order: Object.freeze(['blink', 'turn', 'sleep']),
  blink: Object.freeze({ end: 7 }), turn: Object.freeze({ end: 7.5 }),
  sleep: Object.freeze({ end: 11, hop: [.6, 1.8], asleep: [2.4, 7.4], wake: 7.6, back: [8.6, 9.8] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const PLAY_CINEMATICS = Object.freeze({
  blink: view(7.1, { t: 1.8, look: [.7, 1, .1], angle: .25, distance: 4.4, height: 2 }, { t: 5.4, look: [.8, 1, .1], angle: -.1, distance: 4.2, height: 1.9 }),
  turn: view(7.6, { t: 1.8, look: [-.4, 1, .4], angle: .05, distance: 7, height: 2.8 }, { t: 5.6, look: [-.2, 1, .4], angle: -.15, distance: 6.8, height: 2.6 }),
  sleep: view(11.1, { t: 2.2, look: [.2, .9, .4], angle: -.3, distance: 4.6, height: 2.6 }, { t: 8, look: [.2, .9, .4], angle: .2, distance: 4.4, height: 2.4 }),
});
export const CARE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 2.2, -2.6], angle: 0, distance: 8.6, height: 2.8 }, // rain at the window
    { t: 2, look: [0, 1.2, 0], angle: .15, distance: 5.4, height: 2.4 }, // a lonely child
    { t: 4.2, look: [0, 1.1, .7], angle: .65, distance: 5.4, height: 2.2 }, // clunk
    { t: 6.4, look: [-.4, 1.1, .5], angle: .2, distance: 6, height: 2.6 },
    { t: 8.2, look: [.8, 1, .1], angle: -.2, distance: 4.2, height: 2 }, // the fox wakes
    { t: 9.8, look: [.3, 1.2, .1], angle: 0, distance: 4.6, height: 2.2 },
    { t: 11.6, look: [-.6, 1.2, .1], angle: .2, distance: 5, height: 2.4 }, // a pat for Tobo
  ],
});

export function createCareScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'friend'), ...CARE_POSE, orbitGround: careGround, renderScene: scene, intro: CARE_INTRO });
  const kit = createKit(THREE, scene);
  setupSceneLighting(THREE, scene, { sky: 0x4a5670, hemisphere: [0xfff2e0, 0xa88878, 2.2], sun: { color: 0xffd9a8, intensity: 1.7, position: [-3, 8, 6] } });
  const sound = createStorySound(audio);
  createPlayroom(THREE, scene, kit);
  const rain = createRain(THREE, scene, kit), friends = createPlayroomFriends(THREE, scene, kit, { sound });
  const cushion = kit.shapes(kit.group(scene, 'Fox cushion', L.cushion[0], 0, L.cushion[1]));
  cushion.pipe(0xffc04a, 0, CUSHION / 2, 0, .56, .6, CUSHION - .08, 24); cushion.ball(0xffd46a, 0, CUSHION - .07, 0, .58, .07, .58);
  const child = createChild(THREE, scene, kit, L.child), fox = createFox(THREE, scene, kit);
  const tobo = createTobo(THREE, scene, kit, L.tobo), raka = createRaka(THREE, scene, kit, L.raka);
  const toboHead = tobo.object.getObjectByName('Tobo head'), headHome = toboHead.position.clone();
  const sparkles = createSparkles(THREE, scene, { count: 100 });
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 10, options = {}) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: .4, tint, ...options });
  const hearts = () => sparkle(L.cushion[0], 1.6, L.cushion[1] + .3, 0xff7aa0, 8, { speed: .2, size: .2, life: 1.6 });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const play = createActionClock(Math.max(...PLAYS.order.map(key => PLAYS[key].end)), { onEnd: calm });
  let next = 0, now = PLAYS.order[0];
  const ready = () => clock.settled && !play.active;
  const story = {
    cinematic: () => (ready() ? PLAY_CINEMATICS[PLAYS.order[next]] : null),
    onTap() { if (!ready()) { sound('beep'); return; } now = PLAYS.order[next]; next = (next + 1) % PLAYS.order.length; play.start(); },
  };
  const reaction = (duration, variations, cue) => {
    let variation = 0, wanted = 0, amount = 0;
    const tap = createTapReaction({ duration, variations, apply(t, v) { variation = v; wanted = hold(t * duration, [.02, duration - .8], .6); }, rest() { wanted = 0; } });
    return {
      get variation() { return variation; },
      onTap() { sound(cue); tap.trigger(); },
      step(dt) { tap.update(dt); amount += Math.max(-dt * 2.4, Math.min(dt * 2.4, wanted - amount)); return amount; },
      reset() { tap.reset(); variation = 0; wanted = amount = 0; },
    };
  };
  const toboTap = reaction(2.4, 2, 'toot'), rakaTap = reaction(2.4, 2, 'hello'), childTap = reaction(2.4, 1, 'giggle');

  /** The fox on its cushion (u = 0) or in the child's lap (u = 1); it hops between them. */
  function placeFox(u) {
    const k = smooth(u), [cx, cz] = L.cushion, [lx, ly, lz] = L.lap;
    fox.object.position.set(lerp(cx, lx, k), lerp(CUSHION, ly, k) + .55 * Math.sin(Math.PI * k), lerp(cz, lz, k));
    fox.object.rotation.y = lerp(-.45, 1.4, k);
  }
  const toboAt = (x, z, yaw) => { tobo.object.position.set(x, 0, z); tobo.object.rotation.y = yaw; };
  const WAY = [[L.start[0], L.start[1]], [0, 1.4], [0, 2], [L.tobo.x, 1.5], [L.tobo.x, L.tobo.z]];
  const leg = (i, u) => [lerp(WAY[i][0], WAY[i + 1][0], smooth(u)), lerp(WAY[i][1], WAY[i + 1][1], smooth(u))];
  const facing = (i) => Math.atan2(WAY[i + 1][0] - WAY[i][0], WAY[i + 1][1] - WAY[i][1]);
  const turnTo = (from, to, u) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * smooth(u);
  function calm() {
    placeFox(0); toboAt(L.tobo.x, L.tobo.z, L.tobo.yaw);
    fox.set({}); tobo.set({}); child.set({}); raka.set({}); raka.mood = 'smile';
  }
  let pat = 0;

  function opening(t) {
    const joy = hold(t, S.cheer, .4);
    placeFox(0);
    // Tobo rolls up for a hug, clunks, and goes to the child's other side.
    const first = facing(0), up = Math.PI; // facing the child
    if (t < S.roll[0]) toboAt(...WAY[0], first);
    else if (t < S.back[0]) toboAt(...leg(0, span(t, S.roll)), turnTo(first, up, span(t, [3.4, 4])));
    else if (t < S.aside[0]) toboAt(...leg(1, span(t, S.back)), up);
    else {
      const u = span(t, S.aside);
      if (u < .55) toboAt(...leg(2, u / .55), turnTo(up, facing(2), u / .15));
      else toboAt(...leg(3, (u - .55) / .45), turnTo(facing(2), up, (u - .55) / .15));
      if (u >= 1) toboAt(L.tobo.x, L.tobo.z, turnTo(up, L.tobo.yaw, span(t, [S.aside[1], S.aside[1] + 1])));
    }
    tobo.set({ lift: hold(t, [2.8, 4.6], .5), dizzy: hold(t, [4.2, 5.6], .4), cheer: joy, wave: hold(t, [1.9, 2.9], .4) });
    const awake = smooth(span(t, S.wake));
    fox.set({ open: awake, sleep: 1 - awake, turn: -.6 * hold(t, [8.6, 11], .6), joy: hold(t, [8.4, 12.6], .5) });
    child.set({ sad: hold(t, [0, 8.2], .8) * (t < 8.6 ? 1 : 0), stroke: hold(t, S.stroke, .8), pat: hold(t, S.pat, .8), smile: hold(t, [S.smile, S.cheer[1]], .5) });
    pat = hold(t, S.pat, .8);
    raka.set({ point: hold(t, [6.6, 8.6], .6), cheer: joy });
    raka.mood = t > S.clunk && t < 5.4 ? 'surprised' : 'smile';
    if (clock.passed(S.roll[0])) sound('toot');
    if (clock.passed(S.clunk)) { sound('clunk'); sparkle(0, 1.3, .8, 0xffd24a, 12); }
    if (clock.passed(S.wake[0])) sound('sparkle');
    if (clock.passed(S.wake[1])) { sound('meow'); hearts(); }
    if (clock.passed(S.smile)) sound('giggle');
    if (clock.passed(S.cheer[0])) sound('cheer');
  }

  function work(n) {
    if (n >= PLAYS[now].end) { play.stop(); return; }
    const I = PLAYS[now];
    if (now === 'blink') { // stroked: it closes its eyes, chirps and blinks
      const shut = Math.max(hold(n, [2, 3.6], .25), hold(n, [4.2, 4.5], .12), hold(n, [5, 5.3], .12));
      placeFox(0); child.set({ stroke: hold(n, [.4, 5.6], .8), smile: hold(n, [1.6, 6], .5) }); fox.set({ open: 1 - shut, turn: -.6 * hold(n, [1, 6], .6), joy: hold(n, [1.4, 6], .5) });
      raka.set({ giggle: hold(n, [3, 5.4], .5) }); tobo.set({ wave: hold(n, [3.4, 5.4], .6) });
      if (play.passed(1.8) || play.passed(3.8)) { sound('meow'); hearts(); }
      if (play.passed(5)) sound('sparkle');
    } else if (now === 'turn') { // Raka claps and it looks to the sound, then back to the child
      placeFox(0); raka.set({ cheer: hold(n, [.8, 2.4], .3), wave: hold(n, [3.6, 5.4], .5) }); child.set({ smile: hold(n, [3, 6.6], .5) });
      fox.set({ turn: -.55 * hold(n, [5, 7], .6) - .95 * hold(n, [1.5, 4.8], .7), joy: hold(n, [2, 6.4], .5) });
      tobo.set({ cheer: hold(n, [3, 4.6], .5) });
      if (play.passed(1) || play.passed(1.4)) sound('pop');
      if (play.passed(2.2) || play.passed(5.4)) sound('meow');
    } else { // into the child's lap, a little sleep, and back
      const u = smooth(span(n, I.hop)) - smooth(span(n, I.back)), sleep = hold(n, I.asleep, .9);
      placeFox(u); fox.set({ sleep, open: 1 - sleep, joy: hold(n, [I.wake, 10.4], .5) });
      child.set({ smile: hold(n, [1.6, 10], .6) }); tobo.set({ wave: hold(n, [8.8, 10.4], .5) });
      raka.set({ point: hold(n, [2.4, 4.4], .6) });
      if (play.passed(I.hop[0]) || play.passed(I.back[0])) sound('boing');
      if (play.passed(3.4) || play.passed(5.6)) sparkle(L.lap[0] + .5, 1.5, L.lap[2], 0xbfe0ff, 4, { speed: .12, life: 1.8 });
      if (play.passed(I.wake)) sound('meow');
    }
  }

  function update(dt) {
    const d = dt > 0 ? dt : 0, t = clock.update(d), tb = toboTap.step(d), rk = rakaTap.step(d), ch = childTap.step(d);
    pat = 0;
    if (!clock.settled) opening(t);
    else if (play.update(d) >= 0 && play.active) work(play.t);
    else {
      tobo.set(toboTap.variation === 0 ? { wave: tb } : { dizzy: tb, cheer: tb * .4 });
      raka.set(rakaTap.variation === 0 ? { wave: rk } : { cheer: rk });
      child.set({ smile: ch, stroke: ch }); fox.set({ turn: -.6 * ch, joy: ch });
    }
    for (const thing of [fox, child, tobo, raka, rain, friends, sparkles]) thing.update(d);
    toboHead.position.x = headHome.x + .1 * pat; // Tobo leans its head to the child's hand
  }
  function reset() {
    for (const thing of [clock, play, toboTap, rakaTap, childTap, fox, child, tobo, raka, rain, friends]) thing.reset();
    sparkles.clear(); next = pat = 0; now = PLAYS.order[0]; calm(); update(0);
  }
  calm(); fox.update(0); child.update(0); tobo.update(0); raka.update(0); rain.update(0);
  mergeColoredParts(THREE, scene); // while everything is shown
  reset();
  return template.complete({ update, reset, music: MUSIC.friend, tapTargets: [
    { id: 'robot', object: fox.object, hit: fox.hit, cinematic: story.cinematic, onTap: story.onTap },
    { ...child, onTap: childTap.onTap, cinematic: () => (ready() ? CHILD_VIEW : null) },
    { ...tobo, onTap: toboTap.onTap },
    { ...raka, onTap: rakaTap.onTap, cinematic: () => (ready() ? RAKA_VIEW : null) },
    ...friends.targets,
  ].map(toTapTarget) });
}
