import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createRiverFilm } from './river-watch.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { FAR } from '../../core/outside.js';
import { createStorySound } from './audio.js';
import { momoPose } from './camera.js';
import { createFish, createLitter, createRainbow, createWind, createWrapper } from './litter.js';
import { metadata } from './metadata.js';
import { createMomo } from './momo.js';
import { MUSIC } from './music.js';
import { PEOPLE, createPerson } from './people.js';
import { TAU, createKit, hopSquash } from './props.js';
import { BIN_TOP, RIVER_PLACES, bankGround, createRiverFriends } from './river-friends.js';
import { createRiver } from './river.js';
import { createRoute } from './slide.js';

// Scene 6, "Clean Little River": a gust takes the wrapper of Momo's sweet. He runs after it along
// the fence and catches it with a leap; Kirana opens the bin, in it goes, and the fish in the
// clear river leap for joy. Every tap on Momo is the next game: paper balls off his head into the
// bin, sorting litter over the three bins, and a leaping match with the fish under a rainbow.
export const RIVER_LAYOUT = Object.freeze({ momo: Object.freeze({ x: 0, z: 0, yaw: .1 }), kirana: Object.freeze({ x: -2.3, z: 1, yaw: .35 }), atBin: Object.freeze([-3.1, .15]), basket: Object.freeze([2.4, 1.6]) });
const L = RIVER_LAYOUT;
export const RIVER_STEPS = Object.freeze({ gust: [.9, 5.2], stretch: [4.7, 5.5], leap: [5.7, 6.9], caught: 6.3, toBin: [6.6, 7.5], open: [7.7, 9.2], drop: [8.5, 9.2], clear: [9.2, 10.4], back: [9.7, 10.9], fish: [9.6, 12.4], bloom: [12, 12.7], cheer: [12.6, 13.2], settle: 13.95 });
const S = RIVER_STEPS;
export const riverGround = (x, z) => Math.max(bankGround(x, z), Math.hypot(x - L.kirana.x, z - L.kirana.z) < .7 ? 1.9 : 0, Math.hypot(x - L.basket[0], z - L.basket[1]) < .7 ? 1 : 0);
export const RIVER_POSE = momoPose([0, 0, 0], { orbitGround: riverGround, turnLimit: .7 });
export const RIVER_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 1.2, .2], angle: .1, distance: 4.8, height: .6 }, // a sweet, all gone
    { t: 2.2, look: [1.6, 1.7, -.2], angle: -.05, distance: 6.4, height: .8 }, // whoosh!
    { t: 4.8, look: [2.4, 1.5, -1.3], angle: -.05, distance: 6, height: .9 }, // on the fence
    { t: 6.3, look: [.6, 2, -.9], angle: .05, distance: 6.2, height: .6 }, // got it!
    { t: 8.6, look: [-2, 1.4, -1], angle: .1, distance: 6, height: 1.1 }, // into the bin
    { t: 10.8, look: [-.2, 1.3, -1.8], angle: 0, distance: 7.4, height: 1 }, // the fish
    { t: 12.6, look: [0, 1.6, 0], angle: .08, distance: 4.9, height: .8 }, // his sixth flower
  ],
});
export const PLAYS = Object.freeze({ order: Object.freeze(['paper', 'sort', 'fish']),
  paper: Object.freeze({ end: 7.6, throws: [.9, 2.4, 3.9], open: [1.2, 5.2], cheer: [6.1, 6.7] }),
  sort: Object.freeze({ end: 8.2, juggle: [.6, 4.4], away: [3.2, 4.1, 5], open: [2.9, 6], cheer: [6.7, 7.3] }),
  fish: Object.freeze({ end: 7.8, leaps: [.5, 5.6], bow: [.9, 6], cheer: [6.3, 6.9] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const PLAY_CINEMATICS = Object.freeze({
  paper: view(7.7, { t: 1.4, look: [-.7, 1.7, -.2], angle: .15, distance: 6.6, height: .9 }, { t: 5.4, look: [-1, 1.6, -.3], angle: .05, distance: 6.4, height: .9 }),
  sort: view(8.3, { t: 1.5, look: [0, 1.9, 0], angle: .1, distance: 6, height: .8 }, { t: 5.4, look: [-1.8, 1.5, -.4], angle: .1, distance: 7.2, height: 1.1 }),
  fish: view(7.9, { t: 1.5, look: [0, 1.9, -1.5], angle: .1, distance: 8, height: .7 }, { t: 5.4, look: [0, 1.9, -1.5], angle: -.1, distance: 8, height: .7 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const RUN = createRoute([
  { at: [1.3, 2.5], path: [[0, 0, 0], [2.4, 0, -.3]], hops: 3 }, { at: [2.7, 3.5], path: [[2.4, 0, -.3], [3.1, 0, 0]], hops: 1 }, { at: [3.7, 4.7], path: [[3.1, 0, 0], [1.9, 0, -1.3]], hops: 2 },
  { at: S.leap, path: [[1.9, 0, -1.3], [.7, 0, -.9]], hops: 1, high: 1 }, { at: [7.1, 8.2], path: [[.7, 0, -.9], [-1, 0, -.9]], hops: 3 }, { at: S.back, path: [[-1, 0, -.9], [0, 0, 0]], hops: 2 },
]);
const LEAPS = [[-2.4, -4.6, 0], [2.1, -4.7, .5], [.1, -5.2, 1]]; // of the three fish: x, z, and how much later
const HEAD = [0, 2.5, .25], bin = i => { const [x, z] = RIVER_PLACES[['paperbin', 'bottlebin', 'leafbin'][i]]; return [x, BIN_TOP - .35, z]; };

export function createRiverScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'river'), ...RIVER_POSE, framing: { far: FAR }, renderScene: scene });
  const kit = createKit(THREE, scene);
  setupSceneLighting(THREE, scene, { sky: 0xa4e0f8, hemisphere: [0xf4fcff, 0xa8d0a0, 2.2], sun: { color: 0xfff2d0, intensity: 2, position: [-4, 10, 7] } });
  const sound = createStorySound(audio), river = createRiver(THREE, scene, kit);
  const friends = createRiverFriends(THREE, scene, kit, { sound }), litter = createLitter(THREE, scene, kit, L.basket), fish = createFish(THREE, scene, kit), bow = createRainbow(THREE, scene), wind = createWind(THREE, scene), sparkles = createSparkles(THREE, scene, { count: 100 });
  const wrapper = createWrapper(THREE, scene, kit, { caught: S.caught, drop: S.drop, bin: bin(0) }), momo = createMomo(THREE, scene, kit, { sound }), kirana = createPerson(THREE, scene, kit, 'kirana', { ...L.kirana, sound, look: PEOPLE['kirana-day'] });
  const step = createPathMover([[L.kirana.x, 0, L.kirana.z], [L.atBin[0], 0, L.atBin[1]]]), arm = momo.object.getObjectByName('Momo left arm'), hand = new THREE.Vector3();

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createRiverFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...PLAYS.order.map(key => PLAYS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let next = 0, now = PLAYS.order[0], heading = L.kirana.yaw, turned = L.momo.yaw, gale = 0;
  const story = {
    cinematic: () => (ready() ? PLAY_CINEMATICS[PLAYS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = PLAYS.order[next]; next = (next + 1) % PLAYS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14, options = {}) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint, ...options });
  const splash = (x, z) => sparkle(x, -.2, z, 0xc8f2ff, 8, { spread: .5, speed: 1.4, life: .7 });
  function calm() {
    momo.set({ ...L.momo, flowers: 6 }); momo.update(0); resetTravel(kirana.travel); kirana.update(0); wrapper.object.visible = false; river.clean(1); bow.show(0); gale = 0; friends.state.open.fill(0);
    for (const id of Object.keys(litter.items)) litter.rest(id); for (const i of [0, 1, 2]) fish.leap(i, 0);
  }
  /** The fish leap one after another, each once in `every` seconds, within the window. */
  function leap(t, [from, to], every, high, passed) {
    LEAPS.forEach(([x, z, late], i) => { const run = t - from - late, n = Math.floor(run / every), u = (run - n * every) / 1.1, on = run >= 0 && from + late + n * every + 1.1 <= to; fish.leap(i, on ? u : 0, x, z, high); for (let k = 0; from + late + k * every + 1.1 <= to; k++) { if (passed(from + late + k * every + .05)) { sound('splash'); splash(x - 1, z); } if (passed(from + late + k * every + 1.05)) splash(x + 1, z); } });
  }

  function opening(t, dt) {
    const w = RUN.at(t), joy = hold(t, S.cheer, .4), reach = Math.max(hold(t, S.stretch, .4), hold(t, [5.8, 6.4], .3)), carry = hold(t, [S.caught, S.drop[0]], .4), glad = hold(t, [S.fish[0] + .4, 11.6], .3);
    turned = turnToward(turned, w.moving ? Math.max(-1, Math.min(1, w.yaw)) : t > S.stretch[0] - .2 && t < S.stretch[1] ? .9 : t > S.open[0] && t < S.back[0] ? -.5 : L.momo.yaw, dt, 5);
    momo.set({ flowers: 5 + smooth(part(t, S.bloom)), x: w.x, y: w.y, z: w.z, yaw: turned, squash: (w.hop ? .1 * Math.cos(w.hop * TAU) * hold(w.hop, [.08, .92], .08) : 0) - .12 * hold(t, S.stretch, .3),
      left: Math.max(joy, reach, .3 * hold(t, [-1, 1.1], .3), .3 * carry, .35 * hold(t, S.drop, .2), .6 * glad), right: Math.max(joy, reach, .6 * glad), joy: Math.max(joy, glad, hold(t, [0, .6], .2), hold(t, [6.5, 7.6], .2)), open: Math.max(.6 * joy, .8 * hold(t, [1.1, 2], .2), .7 * hold(t, [5.8, 6.5], .2)), step: w.moving ? .6 : 0 });
    gale = hold(t, S.gust, .5); friends.state.wind = gale; river.clean(smooth(part(t, S.clear))); friends.state.open[0] = hold(t, S.open, .35);
    leap(t, S.fish, 1.4, 2.7, passed);
    // Kirana points after it, opens the bin and comes back.
    const u = smooth(part(t, S.toBin)) * (1 - smooth(part(t, [10, 10.9]))), place = step.progress(u), out = t > S.toBin[0] && t < S.toBin[1] - .2, home = t > 10 && t < 10.7;
    heading = turnToward(heading, out ? place.yaw : home ? place.yaw + Math.PI - TAU : t < S.gust[0] ? .9 : t < S.toBin[0] ? 1.2 : t < 10 ? -2.9 : L.kirana.yaw, dt, 5);
    Object.assign(kirana.travel, { weight: 1, x: place.position[0], z: place.position[2], yaw: heading, walk: Math.max(hold(t, [S.toBin[0], S.toBin[1] - .3], .3), hold(t, [10, 10.6], .3)), point: hold(t, [1.6, 3.4], .7), lift: hold(t, [5.4, 5.9], .6), weave: hold(t, S.open, .5), cheer: Math.max(hold(t, [11.2, 11.8], .6), hold(t, [12.6, 13], .5)) });

    if (passed(.1)) sound('munch');
    if (passed(S.gust[0])) { sound('gust'); sound('flutter'); }
    if (passed(1.3) || passed(2.7) || passed(3.7) || passed(7.1) || passed(S.back[0])) sound('hop');
    if (passed(3)) sound('flutter');
    if (passed(4.8)) sound('uhoh');
    if (passed(S.leap[0])) sound('boing');
    if (passed(S.caught)) { sound('pop'); sparkle(hand.x, hand.y, hand.z, 0xffd24a, 14, { spread: .5 }); }
    if (passed(S.open[0])) sound('lid');
    if (passed(S.drop[1])) { sound('shine'); sparkle(-2.9, 1.6, -1.4, 0x9ae0ff, 16); }
    if (passed(S.bloom[0] + .1)) { sound('bloom'); sparkle(0, 2, .5, 0xffc0d8, 22); }
    if (passed(S.cheer[0])) sound('cheer');
  }

  function work(n) {
    if (n >= PLAYS[now].end) { trick.stop(); return; }
    const I = PLAYS[now], joy = hold(n, I.cheer, .5), pose = { ...L.momo, flowers: 6, left: joy, right: joy, joy, open: .7 * joy }, { items } = litter;
    if (now === 'paper') { // off his head and in!
      const play = hold(n, [.5, 5], .5); pose.left = pose.right = Math.max(joy, .3 * play);
      I.throws.forEach((at, i) => {
        const id = `paper${i + 1}`, bump = at + .6; litter.fly(id, n, [[at, items.paper1.rest], [bump, HEAD, .7], [bump + .85, bin(0), 1.1]]); pose.squash = (pose.squash ?? 0) + .16 * hold(n, [bump - .02, bump + .06], .16) - .08 * hold(n, [bump - .3, bump - .25], .14);
        if (trick.passed(at)) sound('hop'); if (trick.passed(bump)) sound('boing'); if (trick.passed(bump + .85)) { sound('pop'); sparkle(-2.9, 1.5, -1.4, 0x9ae0ff, 10); }
      });
      if (n > 5.6) litter.rest('paper1', smooth(part(n, [5.7, 6.4]))); friends.state.open[0] = hold(n, I.open, .5); kirana.travel.cheer = hold(n, [2, 5], .8); if (trick.passed(I.open[0] - .3)) sound('lid');
    } else if (now === 'sort') { // every thing has its own bin
      const juggle = hold(n, I.juggle, .6); pose.left = Math.max(joy, juggle * (.45 + .2 * Math.sin(n * 5))); pose.right = Math.max(joy, juggle * (.45 - .2 * Math.sin(n * 5))); pose.joy = Math.max(joy, juggle); pose.roll = .06 * juggle * Math.sin(n * 2.5); pose.step = .5 * juggle;
      ['paper1', 'bottle', 'leaf'].forEach((id, i) => {
        const go = I.away[i], ring = time => { const a = time * 2.6 + i * TAU / 3; return [Math.sin(a) * 1.15, 3 + .25 * Math.sin(time * 5 + i), .35 + .55 * Math.cos(a)]; }, up = .6 + i * .3, joined = up + .7;
        if (n < joined) litter.fly(id, n, [[up, items[id].rest], [joined, ring(joined), .8]]);
        else if (n < go) { const { object } = items[id]; object.visible = true; object.position.set(...ring(n)); items[id].spinning = true; }
        else litter.fly(id, n, [[go, ring(go)], [go + .95, bin(i), 1]]);
        if (n > 6.2) litter.rest(id, smooth(part(n, [6.3, 7]))); friends.state.open[i] = hold(n, [go - .1, go + 1], .45);
        if (trick.passed(up)) sound('hop'); if (trick.passed(go - .1)) sound('lid'); if (trick.passed(go + .95)) { sound('pop'); const [x, , z] = bin(i); sparkle(x, 1.5, z, [0x9ae0ff, 0xffe06a, 0xa8f08a][i], 12); }
      });
      kirana.travel.point = hold(n, [2.8, 4.8], .7);
    } else { // who leaps highest?
      const on = hold(n, I.leaps, .4), beat = n - .5, hop = beat / 1.05 % 1; pose.y = beat > 0 && beat < 5.25 ? 1.1 * 4 * hop * (1 - hop) : 0; pose.squash = beat > 0 && beat < 5.25 ? hopSquash(hop, n, [.5, 5.75]) : 0; pose.left = pose.right = Math.max(joy, hold(n, [.7, 5.1], .7)); pose.joy = Math.max(joy, on); pose.open = Math.max(pose.open, .6 * on);
      leap(n, I.leaps, 1.5, 3.1, trick.passed); bow.show(smooth(part(n, [I.bow[0], I.bow[0] + 1.4])) * (1 - smooth(part(n, [I.bow[1], I.bow[1] + .9])))); kirana.travel.cheer = hold(n, [1.4, 4.8], .8);
      for (let k = 0; k < 5; k++) if (trick.passed(.52 + k * 1.05)) sound('hop'); if (trick.passed(I.bow[0])) sound('cranes');
    }
    momo.set(pose);
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.6, 0, 0xffd24a); }
  }

  function update(dt) {
    const tick = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += tick);
    if (film.playing) opening(t, tick);
    else if (trick.update(tick) >= 0 && trick.active) work(trick.t);
    for (const thing of [momo, kirana, friends, river, litter, sparkles]) thing.update(tick);
    passed = () => false;
    wind.show(gale, tick); if (film.playing) { arm.updateWorldMatrix(true, false); arm.localToWorld(hand.set(0, -.52, .16)); wrapper.show(t, hand); }
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [trick, momo, kirana, friends, river, wind, litter]) thing.reset();
    sparkles.clear(); next = 0; now = PLAYS.order[0]; heading = L.kirana.yaw; turned = L.momo.yaw; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  calm(); momo.set({ ...L.momo, flowers: 10, wrap: 1, foam: 1, grin: 1 }); momo.update(0); for (const { object } of Object.values(litter.items)) object.visible = true; for (const i of [0, 1, 2]) fish.leap(i, .5); wrapper.object.visible = true; bow.show(1);
  mergeColoredParts(THREE, scene); // while everything is shown
  reset();
  return { ...template.complete({ update, reset, music: MUSIC.river, tapTargets: [
    { id: 'momo', object: momo.object, hit: momo.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[kirana, ...friends.targets].map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
  ].map(toTapTarget) }), watch: film };
}
