import { createSparkles } from '../../core/effects/sparkles.js';
import { createSplash } from '../../core/effects/splash.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createRiverFilm } from './river-watch.js';
import { dropPose } from './camera.js';
import { createDrop, createLittleDrops } from './drop.js';
import { createFriend } from './friend.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { TAU, arc, createReaction, lerp } from './props.js';
import { EDGE, LOG, SPRING, TOP, createFlow, createRiverLand, riverX, riverY } from './river.js';
import { createRiverFriends, createRoar, createToys } from './river-friends.js';
import { createSky, createSun } from './sky.js';

// Scene 7, "The River Slide": Plip bubbles out of the spring, slides down the river, hops
// over a log and goes over the waterfall into the pool. Plip stays in the middle and the
// valley (`world`) moves: `courseAt` says where on it Plip is. Every tap on Plip is the next
// trick: a trip in a leaf boat, a fountain, and two leaps with a somersault.
export const RIVER_LAYOUT = Object.freeze({
  plip: Object.freeze({ x: 0, z: 0, yaw: .1 }), plop: Object.freeze({ x: -2.1, z: .5, yaw: .5 }), sun: Object.freeze([20, 58]), sunHeight: 19,
  ring: 3.6, friends: Object.freeze([22, -16, 50, -46, 88, 116, 165, -160, -130]), brink: EDGE + .4, plunge: -4.4,
});
const L = RIVER_LAYOUT;
export const RIVER_STEPS = Object.freeze({ rise: [.6, 1.9], slide: [2.6, 8.4], teeter: [8.2, 9], fall: [9.1, 10.4], float: [10.6, 11.7], cheer: [11.8, 12.8], settle: 13.9 });
const S = RIVER_STEPS, part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
/** Where on the land Plip is at time t of the opening: [x, y, z]; the pool is the origin. */
export function courseAt(t) {
  if (t < S.fall[0]) { const z = lerp(SPRING, L.brink, smooth(part(t, S.slide))); return [riverX(z), riverY(Math.min(z, EDGE)), z]; }
  const k = part(t, S.fall), z = lerp(L.brink, L.plunge, k) * (1 - smooth(part(t, S.float))); return [riverX(L.brink) * (1 - k), TOP * (1 - k * k), z];
}
const logTime = (() => { for (let t = S.slide[0]; t < S.slide[1]; t += .01) if (courseAt(t)[2] >= LOG) return t; return S.slide[0]; })();
export const riverGround = (x, z) => (Math.hypot(x - L.plop.x, z - L.plop.z) < .9 ? 1.9 : Math.hypot(x, z) < 4.4 ? 1.2 : .1);
export const RIVER_POSE = dropPose([L.plip.x, L.plip.z], { orbitGround: riverGround });
export const RIVER_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, .9, 0], angle: .25, distance: 8, height: 2 }, // the spring
    { t: 2.8, look: [0, 1.1, 0], angle: .1, distance: 7.6, height: 2 },
    { t: 5.4, look: [0, 1.1, 0], angle: -.3, distance: 8.6, height: 2.6 }, // down the river
    { t: 8.4, look: [0, .9, 0], angle: .25, distance: 8.2, height: 2.8 }, // the edge
    { t: 10.4, look: [0, 1.7, -.6], angle: .2, distance: 9.4, height: 1.8 }, // down the waterfall
    { t: 12.6, look: [0, 1.4, 0], angle: 0, distance: 6.4, height: 1.4 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['boat', 'fountain', 'leaps']),
  boat: Object.freeze({ end: 9.4, come: [.2, 7.9], board: [.5, 1.2], ride: [1.4, 7.4], laps: 2, radius: 1.3, off: [7.8, 8.4], cheer: [8.2, 8.7] }),
  fountain: Object.freeze({ end: 8.2, up: [.7, 2.2], down: [5.4, 6.5], high: 3.6, bounces: Object.freeze([[2.6, 3.4], [3.5, 4.3], [4.4, 5.2]]), cheer: [6.7, 7.4] }),
  leaps: Object.freeze({ end: 9, deep: 2.3, dives: Object.freeze([[.3, 1.2], [4, 4.9]]), flights: Object.freeze([[1.4, 3.5], [5.1, 7.2]]), spots: Object.freeze([[0, 0], [2.5, 1.1], [0, 0]]), high: 2.1, rise: [7.2, 7.7], cheer: [7.7, 8.2] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  boat: view(9.6, { t: 1.8, look: [.8, 1.3, 0], angle: .2, distance: 8, height: 2.2 }, { t: 5.6, look: [1, 1.2, 0], angle: -.3, distance: 8.4, height: 2.6 }),
  fountain: view(8.4, { t: 2, look: [0, 2.8, 0], angle: .15, distance: 8.6, height: .6 }, { t: 5, look: [0, 3.4, 0], angle: -.15, distance: 9, height: .2 }, { t: 6.8, look: [0, 1.5, 0], angle: 0, distance: 7.4, height: 1.4 }),
  leaps: view(9.2, { t: 1.6, look: [1, 1.6, 0], angle: .1, distance: 8.6, height: 1.6 }, { t: 6, look: [1, 1.8, 0], angle: -.15, distance: 8.8, height: 1.6 }),
});

export function createRiverScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'river'), ...RIVER_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xdcf2f4, fog: [42, 112], hemisphere: [0xf8fdff, 0x98b878, 2.05], sun: { color: 0xfff0c8, intensity: 2.1, position: [5, 9, 9] } });
  const sound = createStorySound(audio), sky = createSky(THREE, scene, { top: 0x3494e4, mid: 0x90d2f4, horizon: 0xdcf2f4 }), sun = createSun(THREE, scene, { at: L.sun, height: L.sunHeight, sound });
  const world = createRiverLand(THREE, scene), flow = createFlow(THREE, world), company = createRiverFriends(THREE, world, kit, { sound }), toys = createToys(THREE, scene);
  const cascade = addGroup(THREE, world, 'Waterfall', 0, 0, EDGE + 1.2), cascadeHit = createHitBox(THREE, cascade, { y: 4.6, radius: 2.8, name: 'Waterfall hit area' }), roar = createRoar(sound);
  const plip = createDrop(THREE, scene, kit, 'plip', { sound }), plop = createDrop(THREE, scene, kit, 'plop', { sound }), friend = createFriend(plop, sound);
  const crowd = addGroup(THREE, scene, 'Pool friends'), little = createLittleDrops(THREE, crowd, { count: L.friends.length, tints: [0xffffff, 0xffdcec, 0xdcffe8, 0xfff0cc, 0xe4e0ff] }), crowdHit = createHitBox(THREE, crowd, { radius: 1, name: 'Pool friends hit area' }), hoppers = createReaction(() => sound('friends'), { duration: 3 }); crowdHit.scale.set(L.ring + .5, .6, L.ring + .5);
  const splash = createSplash(THREE, scene, { count: 120 }), sparkles = createSparkles(THREE, scene, { count: 48 });

  let storyTime = 0, passed = () => false;
  const film = createRiverFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active; let next = 0, now = TRICKS.order[0], time = 0, hop = 0;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, color, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint: color }), spray = (x, z, amount = 16, speed = 2.8, y = .08) => splash.emit(Object.assign(spot, { x, y, z }), { amount, speed, spread: .8, size: .09 });
  /** Play: everyone floats in the pool below the waterfall. */
  function calm() { world.position.set(0, 0, 0); hop = toys.sail = toys.lift = 0; }
  function gather(come) { little.show(i => { const a = L.friends[i] * Math.PI / 180, k = smooth(come(i)), up = hop * Math.max(0, Math.sin(time * 5 + i * 1.9)) ** 2; return [[Math.sin(a) * L.ring, lerp(-1.2, .02 + .04 * Math.sin(time * 1.7 + i), k) + .6 * up, Math.cos(a) * L.ring], .42, a + .12 * Math.sin(time * .9 + i)]; }); }
  /** Puts a drop on the water at (x, z): it floats and bobs a little. */
  function float(drop, { x, z, yaw }, { y = 0, turn = 0, roll = 0, still = 0, ...channels } = {}) { const bob = (1 - still) * Math.sin(time * 1.8 + x); drop.set({ x, z, yaw: yaw + turn, ...channels, roll: roll + .03 * bob, y: y + .02 + .05 * bob }); }

  function opening(t) {
    calm(); const [cx, cy, cz] = courseAt(t), ride = hold(t, [S.slide[0] + .2, S.slide[1] - .9], .8), teeter = hold(t, S.teeter, .5), falling = hold(t, [S.fall[0], S.fall[1] - .3], .4), cheer = hold(t, S.cheer, .7), hopOver = [logTime - .55, logTime + .5], thud = hold(t, [S.fall[1], S.fall[1] + .1], .25), under = arc(part(t, [S.fall[1], S.float[0] + .7]), 1.3);
    world.position.set(-cx, -cy, -cz); const sway = ride * Math.sin(t * 2.6), arms = Math.max(ride * .8, falling); hop = cheer; if (t > 11) gather(i => part(t, [11 + i * .1, 11.7 + i * .1])); else little.hide();
    float(plip, L.plip, { y: lerp(-2.6, 0, smooth(part(t, S.rise))) + arc(part(t, [1.8, 2.5]), .6) + arc(part(t, hopOver), 1.5) - under + arc(part(t, [12.1, 12.9]), .7), lean: .16 * ride - .22 * teeter + .3 * falling, roll: .16 * sway, turn: .25 * sway, squash: -.12 * falling + .16 * thud, left: Math.max(arms, cheer, .5 * teeter), right: Math.max(arms, cheer, .5 * teeter), wave: hold(t, [1.9, 2.4], .7) * (1 - ride), open: Math.max(hold(t, [1.6, 2.4], .3), ride, falling, hold(t, [8.5, 9.1], .2), cheer) });
    float(plop, L.plop, { y: lerp(-2.4, 0, smooth(part(t, [1, 2.2]))) + arc(part(t, hopOver.map(at => at + .1)), 1.3) - .9 * under + arc(part(t, [12.3, 13.1]), .6), lean: .16 * ride - .2 * teeter + .3 * falling, roll: -.16 * sway, turn: -.25 * sway - .3 * ride, squash: -.1 * falling + .14 * thud, left: Math.max(arms, cheer), right: Math.max(arms, cheer), open: Math.max(ride, falling, cheer) });
    if (passed(.1)) sound('spring');
    if (passed(S.rise[1] - .4)) { sound('plop'); spray(0, 0); }
    if (passed(2.1)) spray(L.plop.x, L.plop.z, 10);
    if (passed(S.slide[0])) sound('river');
    if (passed(3.6) || passed(7.2)) sound('giggle');
    if (passed(hopOver[0])) sound('boing');
    if (passed(hopOver[1])) { sound('splash'); spray(0, 0, 14); }
    for (const at of [3.8, 4.4, 5, 6.6, 7.2]) if (passed(at)) spray(at % 1 > .5 ? .7 : -.7, .4, 8, 2.2);
    if (passed(S.teeter[0] + .3)) sound('uhoh');
    if (passed(S.fall[0])) sound('waterfall');
    if (passed(S.fall[1])) { sound('splash'); sound('swell'); for (let i = 0; i < 4; i++) spray(-1.8 + i * .9, .2, 14, 4); }
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2, 0, 0xffe07a); }
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7); let pal = {};
    if (now === 'boat') { // twice round in a leaf
      const a = TAU * I.laps * smooth(part(n, I.ride)), x = I.radius * (1 - Math.cos(a)), z = I.radius * Math.sin(a), aboard = smooth(part(n, I.board)) * (1 - smooth(part(n, I.off))), riding = hold(n, I.ride, .7); Object.assign(toys, { x, z, yaw: L.plip.yaw + a, sail: smooth(part(n, [.2, .9])) * (1 - smooth(part(n, [8.2, 8.9]))) });
      float(plip, { x, z, yaw: L.plip.yaw + a }, { y: .36 * aboard + arc(part(n, I.board), .8) + arc(part(n, I.off), .8), left: Math.max(.7 * riding, cheer), right: Math.max(.7 * riding, cheer), wave: 0, roll: -.1 * riding, open: Math.max(hold(n, [1.6, 7], .4), cheer) });
      pal = { turn: .5 * hold(n, [1.6, 7], .8), wave: hold(n, [2.4, 4], .7), left: hold(n, [4.8, 6.6], .7), right: hold(n, [4.8, 6.6], .7), open: hold(n, [2, 6.8], .4) };
      if (trick.passed(I.come[0])) sound('leafy');
      if (trick.passed(I.board[1])) sound('plop');
      if (trick.passed(I.ride[0])) sound('sail');
      if (trick.passed(3.4) || trick.passed(5.6)) sound('giggle');
      if (trick.passed(I.off[1])) { sound('splash'); spray(0, 0, 12); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else if (now === 'fountain') { // bouncing on top of a jet of water
      const lift = I.high * smooth(part(n, I.up)) * (1 - smooth(part(n, I.down))), on = hold(n, [1, 5.8], .7); toys.lift = lift; let up = 0, dip = 0; for (const [i, bounce] of I.bounces.entries()) { up += arc(part(n, bounce), .9 + .25 * i); dip += .14 * hold(n, [bounce[1], bounce[1] + .02], .12); }
      float(plip, L.plip, { y: lift + up, still: on, squash: dip, left: Math.max(.8 * on, cheer), right: Math.max(.8 * on, cheer), open: Math.max(on, cheer) }); hop = .6 * hold(n, [2.6, 5.4], .5);
      pal = { left: hold(n, [2, 5], .7), right: hold(n, [2, 5], .7), open: hold(n, [1.2, 5.6], .4), y: arc(part(n, [6.6, 7.3]), .6) };
      if (trick.passed(I.up[0])) sound('fountain');
      for (const [i, [at]] of I.bounces.entries()) if (trick.passed(at)) { sound(i === 1 ? 'giggle' : 'boing'); spray(0, 0, 14, 2.4, lift); }
      if (trick.passed(I.down[1])) { sound('splash'); spray(0, 0, 26, 3.4); }
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2, 0, 0xffe07a); }
    } else { // under water, up in a somersault, and back again
      let x = 0, z = 0, y = 0, turn = 0; const deep = -I.deep;
      I.dives.forEach((dive, i) => { const flight = I.flights[i], k = part(n, flight), [ax, az] = I.spots[i], [bx, bz] = I.spots[i + 1]; if (n >= dive[0] && n < flight[0]) { x = ax; z = az; y = deep * smooth(part(n, dive)); } else if (n >= flight[0] && (i || n < I.dives[1][0])) { x = lerp(ax, bx, k); z = lerp(az, bz, k); y = k < 1 ? deep * (1 - smooth(k * 2)) + deep * .55 * smooth((k - .8) * 5) + arc(k, I.high) : deep * .55 * (1 - smooth(part(n, i ? I.rise : [flight[1], flight[1] + .4]))); } turn += TAU * smooth(part(n, [flight[0] + .1, flight[1] - .05])); });
      const yaw = L.plip.yaw, air = Math.max(...I.flights.map(flight => hold(n, [flight[0] + .3, flight[1] - .5], .5))), tall = 1; float(plip, { x: x - tall * Math.sin(turn) * Math.sin(yaw), z: z - tall * Math.sin(turn) * Math.cos(yaw), yaw }, { y: y + tall * (1 - Math.cos(turn)), lean: turn, still: hold(n, [.1, 7.6], .7), left: Math.max(.5 * air, cheer), right: Math.max(.5 * air, cheer), open: Math.max(air, cheer) });
      pal = { turn: .5 * hold(n, [1.6, 6.8], .8), left: hold(n, [2.2, 3.2], .7), right: hold(n, [2.2, 3.2], .7), open: Math.max(hold(n, [1.8, 3.4], .3), hold(n, [5.2, 6.9], .3)), y: arc(part(n, [7.5, 8.3]), .7) }; hop = .7 * hold(n, [7.4, 8.2], .4);
      for (const [at] of I.dives) if (trick.passed(at + .4)) sound('gulp');
      I.flights.forEach(([from, to], i) => { if (trick.passed(from + .4)) { sound('flip'); spray(I.spots[i][0] * .9, I.spots[i][1] * .9, 16, 3); } if (trick.passed(to - .15)) { sound('splash'); spray(...I.spots[i + 1], 22, 3.4); } });
      if (trick.passed(I.cheer[0])) sound('cheer');
    }
    float(plop, L.plop, pal);
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime, cheer = hoppers.step(step); flow.roar = roar.step(step); time += step; friend.step(step);
    if (film.playing) opening(t);
    else { hop = 0; if (trick.update(step) >= 0 && trick.active) work(trick.t); if (!trick.active) { float(plip, L.plip); float(plop, L.plop); } hop = Math.max(hop, cheer); gather(() => 1); }
    passed = () => false;
    friend.apply(); sun.lit[1] = plip.pose.y + 1;
    for (const thing of [plip, plop, flow, company, toys, sun, sky, splash, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ trick, friend, hoppers, roar, plip, plop, flow, company, toys, sun, sky]) thing.reset();
    splash.clear(); sparkles.clear(); next = time = 0; now = TRICKS.order[0]; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.river, tapTargets: [
    { ...targetOf(plip), cinematic: story.cinematic, onTap: story.onTap },
    { ...targetOf(plop), onTap: friend.onTap },
    { id: 'friends', object: crowd, hit: crowdHit, onTap: hoppers.onTap },
    { id: 'waterfall', object: cascade, hit: cascadeHit, onTap: roar.onTap },
    ...[sun, ...company.targets].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
