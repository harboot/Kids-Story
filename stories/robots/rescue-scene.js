import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { createStorySound } from './audio.js';
import { closeUps } from './close-ups.js';
import { FAR } from '../../core/outside.js';
import { RESCUE_EYE, RESCUE_POSE } from './camera.js';
import { createDoctor } from './doctor.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createKit, lerp } from './props.js';
import { createRaka, rakaView } from './raka.js';
import { GAP, POLE, createRuins } from './ruins.js';
import { createKitten, createSnake, makePath } from './snake.js';
import { createTobo } from './tobo.js';
import { createYardFriends } from './yard-friends.js';

// Scene 8, "The Snake Robot": after the storm a "meow" comes from the fallen house. Tobo is
// too big for the gap; the snake robot wiggles in, finds the kitten, the rescuer lifts the
// beam and the kitten walks out. Nobody is hurt.
const facing = (x, z) => Object.freeze({ x, z, yaw: Math.atan2(RESCUE_EYE[0] - x, RESCUE_EYE[2] - z) }); // everybody looks our way
export const RESCUE_LAYOUT = Object.freeze({
  raka: facing(2.7, 1), tobo: facing(1.7, .2), rescuer: facing(-1.7, -.7),
  hidden: Object.freeze([1.9, -3.2]), safe: Object.freeze([1.15, .5]), screen: Object.freeze([6, -1.4]),
});
const L = RESCUE_LAYOUT;
export const RESCUE_STEPS = Object.freeze({ meow: [.4, 2.2], tobo: [1.4, 3], bonk: 3, away: [3.6, 4.8], crawl: [4.6, 7.4], found: 7.4, lift: [8.2, 9.4], out: [7.8, 10.8], walk: [10.8, 12.9], cheer: [11.6, 13], settle: 13.4 });
const S = RESCUE_STEPS;
export const RAKA_VIEW = rakaView(L.raka);
// Where the person stands nothing is in the way, so the camera may be as low as their eyes.
export const rescueGround = (x, z) => (Math.hypot(x - RESCUE_EYE[0], z - RESCUE_EYE[2]) < 2.5 ? .4 : z < -1.4 && Math.abs(x) < 3.6 ? 2 : x > 1.1 && x < 4.3 && z > -.6 && z < 1.5 ? 2.1 : 1.1);

// The snake's ways. Each begins with where it lies at rest, so it can always go back.
const Y = .2;
const REST = [[-3.3, Y, 2.2], [-1.9, Y, 2.5], [-.4, Y, 2.4]];
const LEAD = [.05, Y, 2.35]; // every way starts alike just ahead of the resting head
const way = (...points) => makePath([...REST, LEAD, ...points.map(([x, z, y = Y]) => [x, y, z])]);
const restLength = makePath(REST).length;
const helix = Array.from({ length: 41 }, (_, i) => { const k = i / 40, a = k * Math.PI * 3; return [POLE[0] + Math.cos(a) * .46, POLE[1] + Math.sin(a) * .46, .2 + 1.75 * k]; });
export const WAYS = Object.freeze({
  crawl: way([0, 1.4], [0, -.4], [0, GAP.z], [.35, -2.7], [1.15, -3.1]),
  pipes: way([.6, 2.4], [1.4, 3.15], [2.2, 2.35], [3, 3.15], [3.8, 2.35], [4.6, 2.9], [5.2, 2.9]),
  climb: way([.45, 1.9], [-.3, 1.3], [-1.4, .8], [-2.5, .35], ...helix),
  look: way([-.1, 1.5], [.45, .9]),
});
export const PLAYS = Object.freeze({ order: Object.freeze(['pipes', 'climb', 'look']),
  pipes: Object.freeze({ end: 14, go: [.4, 6.8], back: [7.2, 13.6] }),
  climb: Object.freeze({ end: 15, go: [.4, 7.4], back: [8, 14.6] }),
  look: Object.freeze({ end: 8, go: [.4, 2.6], back: [5.6, 7.6] }) });
const SHOTS = closeUps('rescue', PLAYS);
export const PLAY_CINEMATICS = SHOTS.plans;
export const RESCUE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, .9, -2], angle: 0, distance: 7.3, height: 3.6 }, // the fallen house: meow!
    { t: 1.8, look: [.4, .9, -1.4], angle: .15, distance: 5.6, height: 3 }, // Tobo tries
    { t: 3.4, look: [0, .9, -1.2], angle: .45, distance: 4.6, height: 2.6 }, // bonk
    { t: 5.2, look: [-.3, .5, .4], angle: .3, distance: 5.6, height: 3.6 }, // the snake
    { t: 7.4, look: [1, .6, -2.4], angle: -.2, distance: 5.1, height: 4.2 }, // found!
    { t: 9.2, look: [.4, .8, -1.6], angle: .1, distance: 6.3, height: 3.6 },
    { t: 11.6, look: [1.6, .7, .2], angle: -.1, distance: 5.8, height: 3 }, // safe
    { t: 13.3, look: [-.4, .8, -.6], angle: Math.atan2(RESCUE_EYE[0] + .4, RESCUE_EYE[2] + .6), distance: Math.hypot(RESCUE_EYE[0] + .4, RESCUE_EYE[2] + .6), height: RESCUE_EYE[1] - .8 }, // home to where we stand
  ],
});

export function createRescueScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'rescue'), ...RESCUE_POSE, framing: { far: FAR, verticalFov: 60, maxDistanceScale: 1 }, renderScene: scene, intro: RESCUE_INTRO });
  const kit = createKit(THREE, scene);
  setupSceneLighting(THREE, scene, { sky: 0x8a5a7a, hemisphere: [0xffe0c8, 0x6a6a88, 2.2], sun: { color: 0xffb878, intensity: 1.9, position: [-6, 6, 5] } });
  const sound = createStorySound(audio);
  createRuins(THREE, scene, kit);
  const friends = createYardFriends(THREE, scene, kit, { sound });
  // The beam over the gap, which the rescuer's rope lifts.
  const beam = kit.group(scene, 'Gap beam', 0, GAP.height, GAP.z), bm = kit.shapes(beam);
  bm.box(0x8a5a38, 0, .11, 0, 1.9, .22, .26); bm.box(0xc08a58, 0, .34, 0, 1.6, .2, .16); bm.ring(0xb4c0d0, 0, .5, 0, .09, .025, 14);
  const rope = kit.group(scene, 'Rope', 0, 3.4, GAP.z); kit.shapes(rope).pipe(0xf2e2b0, 0, -.5, 0, .02, .02, 1, 6);
  const hoist = kit.shapes(kit.group(scene, 'Hoist', 0, 0, GAP.z)); for (const x of [-1.9, 1.9]) hoist.pipe(0xe8493f, x, 1.75, .18, .07, .09, 3.5, 10); hoist.box(0xe8493f, 0, 3.5, .18, 4, .14, .14); hoist.box(0xe8493f, 0, 3.46, .08, .12, .08, .2);
  const snake = createSnake(THREE, scene, kit), kitten = createKitten(THREE, scene, kit);
  const tobo = createTobo(THREE, scene, kit, L.tobo), raka = createRaka(THREE, scene, kit, { ...L.raka, helmet: true }), rescuer = createDoctor(THREE, scene, kit, { ...L.rescuer, rescuer: true });
  const [sx, sz] = L.screen, screen = kit.group(scene, 'Screen', sx, 0, sz, -.7), sc = kit.shapes(screen);
  sc.pipe(0x333b49, 0, .55, 0, .07, .1, 1.1, 10); sc.box(0x333b49, 0, 1.55, 0, 1.3, .95, .14); sc.box(0x10202e, 0, 1.55, .075, 1.14, .8, .015);
  const picture = kit.group(screen, 'Screen picture', 0, 1.52, .1), pc = kit.shapes(picture);
  pc.ball(0xf6b25a, 0, 0, 0, .24, .2, .02); for (const x of [-.15, .15]) pc.cone(0xf6b25a, x, .2, 0, .09, .18, 4).rotation.z = -x * 2; for (const x of [-.09, .09]) { pc.ball(0x9fe06a, x, .02, .025, .055, .065, .012); pc.ball(0x1d222b, x, .02, .037, .018, .05, .008); } pc.ball(0xff8fb4, 0, -.08, .025, .03, .022, .01);
  const sparkles = createSparkles(THREE, scene, { count: 100 });
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 10, options = {}) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: .4, tint, ...options });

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
  const toboTap = reaction(2.4, 2, 'toot'), rakaTap = reaction(2.4, 2, 'hello'), rescuerTap = reaction(2.4, 1, 'hello');

  const OUT = makePath([[L.hidden[0], 0, L.hidden[1]], [.3, 0, -2.7], [0, 0, GAP.z], [0, 0, -.4], [L.safe[0], 0, L.safe[1]]]);
  const spotKitten = [0, 0, 0], toLook = Math.atan2(RESCUE_EYE[0] - L.safe[0], RESCUE_EYE[2] - L.safe[1]);
  let walking = 0, joyful = 0;
  function placeKitten(u) {
    OUT.at(OUT.length * u, spotKitten); const ahead = OUT.at(OUT.length * Math.min(1, u + .04));
    kitten.object.position.set(spotKitten[0], 0, spotKitten[2]);
    const going = u > .96 ? toLook : u < .001 ? -.6 : Math.atan2(ahead[0] - spotKitten[0], ahead[2] - spotKitten[2]), d = Math.atan2(Math.sin(going - kitten.object.rotation.y), Math.cos(going - kitten.object.rotation.y));
    kitten.object.rotation.y += Math.max(-.12, Math.min(.12, d));
  }
  const lift = k => { beam.position.y = GAP.height + 1.3 * k; rope.scale.y = 3.4 - beam.position.y - .5; };
  const toboAt = (x, z, yaw) => { tobo.object.position.set(x, 0, z); tobo.object.rotation.y = yaw; };
  const show = k => { picture.scale.setScalar(Math.max(.01, k)); picture.visible = k > .02; };
  const lie = () => snake.place(WAYS.crawl, restLength);
  function calm() {
    lie(); lift(1); placeKitten(1); kitten.object.rotation.y = toLook; toboAt(L.tobo.x, L.tobo.z, L.tobo.yaw); show(1);
    tobo.set({}); raka.set({}); raka.mood = 'smile'; rescuer.set({}); walking = 0; joyful = 0;
  }

  function opening(t) {
    const joy = hold(t, S.cheer, .4);
    // Tobo rolls to the gap, bumps into the beam and rolls back.
    const go = smooth(span(t, S.tobo)) - smooth(span(t, S.away)), face = Math.PI;
    const turning = smooth(span(t, [1, 1.6])) - smooth(span(t, [4.6, 5.2]));
    toboAt(lerp(L.tobo.x, 0, go), lerp(L.tobo.z, -1.25, go), L.tobo.yaw + (face - L.tobo.yaw) * turning);
    tobo.set({ dizzy: hold(t, [3, 4.2], .3), cheer: joy, lift: hold(t, [2, 3.2], .4) });
    const u = smooth(span(t, S.crawl)) - smooth(span(t, S.out));
    snake.place(WAYS.crawl, restLength + (WAYS.crawl.length - restLength) * u, { wiggle: hold(t, [4.6, 10.4], .5), lamp: hold(t, [4.4, 9.6], .4) });
    lift(smooth(span(t, S.lift))); show(smooth(span(t, [S.found, S.found + .5])));
    const walk = span(t, S.walk); placeKitten(smooth(walk)); walking = hold(t, S.walk, .3); joyful = hold(t, [S.found, 9], .4) + hold(t, [12.6, 13.4], .3);
    rescuer.set({ cheer: hold(t, S.lift, .5) || joy, wave: hold(t, [.6, 2], .4) });
    raka.set({ point: hold(t, [.8, 2.8], .5) + hold(t, [7.8, 9.4], .5), cheer: joy });
    raka.mood = t < 3.6 ? 'surprised' : 'smile';
    if (clock.passed(S.meow[0]) || clock.passed(S.meow[1]) || clock.passed(S.found)) sound('meow');
    if (clock.passed(S.tobo[0])) sound('toot');
    if (clock.passed(S.bonk)) { sound('clunk'); sparkle(0, 2, -1.3, 0xffd24a); }
    if (clock.passed(S.crawl[0])) sound('servo');
    if (clock.passed(S.found)) sound('sparkle');
    if (clock.passed(S.lift[0])) sound('creak');
    if (clock.passed(S.walk[1])) { sound('meow'); sparkle(L.safe[0], .9, L.safe[1], 0xff8fb4, 16); }
    if (clock.passed(S.cheer[0])) sound('cheer');
  }

  function work(n) {
    if (n >= PLAYS[now].end) { play.stop(); return; }
    const I = PLAYS[now], path = WAYS[now], u = smooth(span(n, I.go)) - smooth(span(n, I.back));
    snake.place(path, restLength + (path.length - restLength) * u, { wiggle: hold(n, [I.go[0], I.back[1]], .5) * (now === 'climb' ? 0 : 1), lamp: now === 'look' ? hold(n, [1.6, 6.4], .5) : hold(n, [I.go[0], I.back[1]], .4), peek: now === 'look' ? hold(n, [2.6, 5.6], .6) : 0 });
    lift(1); placeKitten(1); walking = 0; joyful = now === 'look' ? hold(n, [2.8, 6], .5) : 0;
    if (now === 'pipes') { raka.set({ cheer: hold(n, [5.8, 7.8], .5) }); tobo.set({ wave: hold(n, [3, 5.6], .5) }); if (play.passed(I.go[0]) || play.passed(I.back[0])) sound('servo'); if (play.passed(6.8)) sound('cheer'); }
    else if (now === 'climb') { raka.set({ point: hold(n, [3.4, 7.4], .6) }); tobo.set({ dizzy: hold(n, [4, 6.6], .5) }); rescuer.set({ cheer: hold(n, [6, 8], .5) }); if (play.passed(I.go[0]) || play.passed(I.back[0])) sound('servo'); if (play.passed(6.4)) { sound('sparkle'); sparkle(POLE[0], 2.5, POLE[1], 0xffd24a, 16); } }
    else { raka.set({ giggle: hold(n, [3.4, 5.6], .5) }); tobo.set({ cheer: hold(n, [3.6, 5], .5) }); if (play.passed(I.go[0]) || play.passed(I.back[0])) sound('servo'); if (play.passed(3) || play.passed(5)) sound('meow'); }
  }

  function update(dt) {
    const d = dt > 0 ? dt : 0, t = clock.update(d), tb = toboTap.step(d), rk = rakaTap.step(d), rs = rescuerTap.step(d);
    if (!clock.settled) opening(t);
    else if (play.update(d * SHOTS.pace[now]) >= 0 && play.active) work(play.t);
    else {
      tobo.set(toboTap.variation === 0 ? { wave: tb } : { dizzy: tb, cheer: tb * .4 });
      raka.set(rakaTap.variation === 0 ? { wave: rk } : { cheer: rk }); rescuer.set({ wave: rs });
    }
    kitten.update(d, { walk: walking, joy: Math.min(1, joyful) });
    for (const thing of [snake, tobo, raka, rescuer, friends, sparkles]) thing.update(d);
  }
  function reset() {
    for (const thing of [clock, play, toboTap, rakaTap, rescuerTap, snake, kitten, tobo, raka, rescuer, friends]) thing.reset();
    sparkles.clear(); next = 0; now = PLAYS.order[0]; calm(); update(0);
  }
  calm(); kitten.update(0); tobo.update(0); raka.update(0); rescuer.update(0);
  mergeColoredParts(THREE, scene); // while everything is shown
  reset();
  return template.complete({ update, reset, music: MUSIC.rescue, tapTargets: [
    { id: 'robot', object: snake.object, hit: snake.hit, cinematic: story.cinematic, onTap: story.onTap },
    { ...tobo, onTap: toboTap.onTap },
    { ...raka, onTap: rakaTap.onTap, cinematic: () => (ready() ? RAKA_VIEW : null) },
    { ...rescuer, onTap: rescuerTap.onTap },
    ...friends.targets,
  ].map(toTapTarget) });
}
