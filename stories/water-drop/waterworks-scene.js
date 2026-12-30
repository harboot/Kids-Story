import { createSparkles } from '../../core/effects/sparkles.js';
import { createSplash } from '../../core/effects/splash.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createWaterworksFilm } from './waterworks-watch.js';
import { createBathFriends, createFoam } from './bathroom-friends.js';
import { dropPose } from './camera.js';
import { createDrop, createLittleDrops } from './drop.js';
import { createFriend } from './friend.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { TAU, arc, createReaction, lerp } from './props.js';
import { createSky } from './sky.js';
import { FILTER, HIGH, SPOUT, STATIONS, createBathroom, createWorks } from './waterworks.js';

// Scene 9, "Clean and Clear": Plip arrives brown with mud, floats through the settling
// basin, sinks through the sand filter, comes out clean, races through a glass pipe and drops
// from a giant tap into a washbasin. Plip stays in the middle; `courseAt` says where on the
// land Plip is. Every tap on Plip is the next trick: up the stream, a foam hat, the whirl.
export const WORKS_LAYOUT = Object.freeze({
  plip: Object.freeze({ x: 0, z: 0, yaw: .1 }), plop: Object.freeze({ x: -2.1, z: .5, yaw: .5 }),
  ring: 3.6, friends: Object.freeze([22, -16, 50, -46, 88, 116, 165, -160, -130]), hidden: -25,
});
const L = WORKS_LAYOUT;
export const WORKS_STEPS = Object.freeze({ settle1: [.2, 3.7], sink: [4, 5.7], race: [5.9, 8.7], hide: [8.2, 8.7], climb: [8.8, 10.1], out: [10.2, 10.5], fall: [10.5, 11.3], plop: [11, 11.8], cheer: [11.9, 12.8], settle: 13.9 });
const S = WORKS_STEPS, part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
/** Where on the land Plip is at time t of the opening: [x, y, z]; the middle of the washbasin is the origin. */
export function courseAt(t) {
  if (t < S.sink[0]) return [0, HIGH, lerp(STATIONS.start, FILTER, smooth(part(t, S.settle1)))];
  if (t < S.race[0]) return [0, HIGH * (1 - smooth(part(t, S.sink))), FILTER];
  if (t < S.climb[0]) { const z = lerp(FILTER, L.hidden, smooth(part(t, S.race))); return [0, .55 * smooth((z - STATIONS.pipe + 2) / 3), z]; }
  const k = smooth(part(t, S.climb)); return [0, lerp(.55, SPOUT, k) * (1 - part(t, S.fall) ** 2), L.hidden * (1 - k)];
}
export const worksGround = (x, z) => (Math.hypot(x - L.plop.x, z - L.plop.z) < .9 ? 1.9 : Math.hypot(x, z) < 4.4 ? 1.2 : 1.05);
export const WORKS_POSE = dropPose([L.plip.x, L.plip.z], { orbitGround: worksGround });
export const WORKS_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 1, 0], angle: .25, distance: 8, height: 2.6 }, // muddy water
    { t: 3.6, look: [0, .9, 0], angle: -.15, distance: 7.6, height: 2.4 },
    { t: 5, look: [0, 1.2, 0], angle: -.1, distance: 8, height: 1.4 }, // down through the sand
    { t: 7.4, look: [0, 1.2, 0], angle: .12, distance: 7.4, height: 1.5 }, // in the glass pipe
    { t: 9.2, look: [0, 1.4, 0], angle: .5, distance: 8.6, height: 1.9 }, // the tap shakes
    { t: 10.6, look: [0, .6, 0], angle: .3, distance: 9, height: 2.2 }, // out of the tap
    { t: 12.6, look: [0, 1.4, 0], angle: 0, distance: 6.4, height: 1.6 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['stream', 'foam', 'whirl']),
  stream: Object.freeze({ end: 8.8, gush: [.2, 6], up: [1.2, 3.6], high: 4.2, stay: [3.6, 4.8], down: [4.8, 6], cheer: [6.6, 7.5] }),
  foam: Object.freeze({ end: 9, on: [.4, 2.6], pose: [2.8, 5], shake: [5.4, 6.4], off: [5.9, 7], cheer: [7.1, 7.9] }),
  whirl: Object.freeze({ end: 10.2, spin: [.3, 4], turns: 3, sink: [2.6, 3.9], shake: [4.2, 6], out: [5.9, 6.3], fall: [6.3, 7.7], cheer: [8.2, 9] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  stream: view(9, { t: 1.6, look: [0, 1.6, 0], angle: .15, distance: 7.8, height: 1.4 }, { t: 4, look: [0, 4, 0], angle: -.15, distance: 9, height: .2 }, { t: 6.4, look: [0, 1.5, 0], angle: 0, distance: 7.6, height: 1.5 }),
  foam: view(9.2, { t: 2.8, look: [0, 1.4, 0], angle: .15, distance: 6.4, height: 1.4 }, { t: 6, look: [0, 1.4, 0], angle: -.1, distance: 8, height: 1.7 }),
  whirl: view(10.4, { t: 2.2, look: [0, .8, 0], angle: .1, distance: 7.8, height: 3.2 }, { t: 5.4, look: [0, 4.4, -.6], angle: .3, distance: 9.4, height: .2 }, { t: 7.6, look: [0, 1.4, 0], angle: 0, distance: 7.6, height: 1.6 }),
});

export function createWaterworksScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'waterworks'), ...WORKS_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xe4f4fa, fog: [60, 150], hemisphere: [0xffffff, 0xd8c8b0, 2.05], sun: { color: 0xfff2d8, intensity: 1.9, position: [4, 9, 9] } });
  const sound = createStorySound(audio), sky = createSky(THREE, scene, { top: 0x3c9ce8, mid: 0x9cd8f4, horizon: 0xe4f4fa });
  const works = createWorks(THREE, scene, kit), world = works.object; createBathroom(THREE, world); const company = createBathFriends(THREE, world, kit, { sound }), { state } = company, foam = createFoam(THREE, scene);
  const plip = createDrop(THREE, scene, kit, 'plip', { sound }), plop = createDrop(THREE, scene, kit, 'plop', { sound }), friend = createFriend(plop, sound);
  const crowd = addGroup(THREE, scene, 'Basin friends'), little = createLittleDrops(THREE, crowd, { count: L.friends.length, tints: [0xffffff, 0xffdcec, 0xdcffe8, 0xfff0cc, 0xe4e0ff] }), crowdHit = createHitBox(THREE, crowd, { radius: 1, name: 'Basin friends hit area' }), hoppers = createReaction(() => sound('friends'), { duration: 3 }); crowdHit.scale.set(L.ring + .5, .6, L.ring + .5);
  const splash = createSplash(THREE, scene, { count: 100 }), sparkles = createSparkles(THREE, scene, { count: 60 });

  let storyTime = 0, passed = () => false;
  const film = createWaterworksFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active; let next = 0, now = TRICKS.order[0], time = 0, hop = 0;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, color, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint: color }), spray = (x, z, amount = 16, speed = 2.8) => splash.emit(Object.assign(spot, { x, y: .08, z }), { amount, speed, spread: .8, size: .09 });
  /** Play: clean and bright in the washbasin. */
  function calm() { world.position.set(0, 0, 0); hop = state.gush = state.shake = 0; foam.rest(); }
  function gather(come) { little.show(i => { const a = L.friends[i] * Math.PI / 180, k = smooth(come(i)), up = hop * Math.max(0, Math.sin(time * 5 + i * 1.9)) ** 2; return [[Math.sin(a) * L.ring, lerp(-1.2, .02 + .04 * Math.sin(time * 1.7 + i), k) + .6 * up, Math.cos(a) * L.ring], .42, a + .12 * Math.sin(time * .9 + i)]; }); }
  /** Puts a drop on the water at (x, z): it floats and bobs a little. */
  function float(drop, { x, z, yaw }, { y = 0, turn = 0, roll = 0, still = 0, ...channels } = {}) { const bob = (1 - still) * Math.sin(time * 1.8 + x); drop.set({ x, z, yaw: yaw + turn, ...channels, roll: roll + .03 * bob, y: y + .02 + .05 * bob }); }

  function opening(t) {
    calm(); const [cx, cy, cz] = courseAt(t), ride = hold(t, [S.race[0] + .2, S.race[1]], .7), sinking = hold(t, [S.sink[0], S.sink[1] - .3], .5), proud = hold(t, [5.4, 6.1], .5), cheer = hold(t, S.cheer, .7), falling = hold(t, S.fall, .25), reach = hold(t, S.fall, .7), away = smooth(part(t, S.hide)), out = smooth(part(t, S.out)), late = smooth(part(t, [10.95, 11.2])), drop = part(t, S.plop), mud = 1 - .5 * smooth(part(t, [1.4, 3.6])) - .5 * smooth(part(t, [4.1, 5.5])), sad = hold(t, [.3, 1.8], .6);
    world.position.set(-cx, -cy, -cz); state.shake = hold(t, [9, 10.1], .3); state.gush = .9 * hold(t, [10.4, 11.2], .3); hop = cheer; if (t > 11.2) gather(i => part(t, [11.3 + i * .08, 12 + i * .08])); else little.hide();
    float(plip, L.plip, { mud, size: Math.max(.001, 1 - away + out), y: arc(part(t, [6, 6.7]), .7) * (1 - ride) + arc(part(t, [12.1, 12.9]), .7), lean: .08 * sad + .2 * ride, roll: .14 * ride * Math.sin(t * 3) + .08 * sinking * Math.sin(t * 6), squash: -.14 * sinking - .1 * falling + .18 * hold(t, [S.fall[1], S.fall[1] + .1], .22), turn: .3 * sinking * Math.sin(t * 2.4), left: Math.max(ride, .6 * sinking, reach, cheer), right: Math.max(ride, .6 * sinking, reach, cheer), wave: hold(t, [2.2, 3.2], .7), open: Math.max(proud, ride, falling, cheer) });
    const inPipe = smooth(part(t, [8.8, 10.1])), aside = 1 - inPipe + smooth(drop); // Plop follows out of the same tap, just above Plip
    float(plop, { x: L.plop.x * aside, z: L.plop.z * aside, yaw: L.plop.yaw }, { mud, size: Math.max(.001, 1 - away + late), y: 2.4 * inPipe * (1 - drop * drop) + arc(part(t, [6.1, 6.8]), .6) * (1 - ride), lean: .2 * ride, roll: -.14 * ride * Math.sin(t * 2.7), squash: -.12 * sinking + .16 * hold(t, [S.plop[1], S.plop[1] + .1], .22), left: Math.max(ride, .6 * sinking, cheer), right: Math.max(ride, .6 * sinking, cheer), open: Math.max(proud, ride, cheer) });
    if (passed(.1)) sound('river');
    if (passed(.6)) sound('uhoh');
    if (passed(2.2)) sound('hello');
    if (passed(S.sink[0])) sound('filter');
    if (passed(S.sink[1])) { sound('shine'); sparkle(0, 1.6, .3, 0xffffff, 20); sparkle(L.plop.x, 1.2, .6, 0xc8f2ff); }
    if (passed(S.race[0] + .5)) sound('whoosh');
    if (passed(7.2)) sound('giggle');
    if (passed(S.climb[0])) sound('pipes');
    if (passed(S.out[0])) sound('tap');
    if (passed(S.fall[1])) { sound('splash'); spray(0, 0, 24, 3.4); }
    if (passed(S.plop[1])) { sound('plop'); spray(L.plop.x, L.plop.z, 14); }
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2, 0, 0xffe07a); }
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7); let pal = {};
    if (now === 'stream') { // swims up the water from the tap
      const up = smooth(part(n, I.up)), down = part(n, I.down), y = I.high * up * (1 - down * down), climbing = hold(n, [1.4, 3.2], .9), top = hold(n, I.stay, .8); state.gush = hold(n, I.gush, .7);
      float(plip, L.plip, { y, still: hold(n, [.8, 6], .5), roll: .16 * climbing * Math.sin(n * 7), left: Math.max(climbing * (.5 + .3 * Math.sin(n * 5)), top, cheer), right: Math.max(climbing * (.5 - .3 * Math.sin(n * 5)), top, cheer), open: Math.max(top, hold(n, [4.8, 6], .2), cheer), squash: -.08 * climbing + .18 * hold(n, [I.down[1], I.down[1] + .1], .22) });
      pal = { turn: .6 * hold(n, [1.2, 5.8], .8), left: hold(n, [2, 4.4], .7), right: hold(n, [2, 4.4], .7), open: hold(n, [1.6, 5.8], .4) }; hop = .6 * hold(n, [6.4, 7.4], .4);
      if (trick.passed(I.gush[0])) sound('tap');
      if (trick.passed(I.up[0])) sound('swell');
      if (trick.passed(I.stay[0])) sound('giggle');
      if (trick.passed(I.down[1])) { sound('splash'); spray(0, 0, 26, 3.4); }
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2, 0, 0xffe07a); }
    } else if (now === 'foam') { // a hat and a beard of foam
      const pose = hold(n, I.pose, .8), shake = hold(n, I.shake, .4), turn = .55 * pose * Math.sin((n - 2.8) * 1.9) + .3 * shake * Math.sin(n * 7); foam.on = part(n, I.on); foam.off = part(n, I.off); foam.yaw = L.plip.yaw + turn;
      float(plip, L.plip, { turn, still: hold(n, [.3, 7], .4), left: Math.max(.45 * pose, cheer), right: Math.max(.45 * pose, cheer), open: Math.max(hold(n, [3, 3.8], .3), shake, cheer), squash: .06 * shake * Math.sin(n * 14) });
      pal = { turn: .7 * hold(n, [2.6, 6], .8), open: hold(n, [2.6, 6.4], .4), left: hold(n, [3.2, 4.8], .7), right: hold(n, [3.2, 4.8], .7), y: arc(part(n, [6, 6.7]), .5) }; hop = .5 * hold(n, [6.2, 7.6], .4);
      if (trick.passed(I.on[0])) sound('bubbles');
      if (trick.passed(I.pose[0])) sound('hello');
      if (trick.passed(4)) sound('giggle');
      if (trick.passed(I.shake[0])) sound('shiver');
      if (trick.passed(I.off[0])) sound('pop');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2, 0, 0xffffff); }
    } else { // round and round, down the drain, and out of the tap again
      const spin = TAU * I.turns * smooth(part(n, I.spin)), sink = smooth(part(n, I.sink)), out = smooth(part(n, I.out)), fall = part(n, I.fall), whirling = hold(n, [.6, 3.6], .8); foam.whirl = hold(n, [.4, 3.8], .9); state.shake = hold(n, I.shake, .4); state.gush = .9 * hold(n, [6.1, 7.5], .3);
      float(plip, L.plip, { turn: spin, still: hold(n, [.4, 7.6], .5), size: Math.max(.001, 1 - smooth(part(n, [3.4, 3.9])) + out), y: -2.4 * sink + (2.4 + SPOUT) * smooth(part(n, [3.95, 5.85])) - SPOUT * fall * fall, // up through the pipes, unseen
         left: Math.max(.8 * whirling, hold(n, [6.2, 7], .7), cheer), right: Math.max(.8 * whirling, hold(n, [6.2, 7], .7), cheer), open: Math.max(whirling, hold(n, [6, 7], .2), cheer), squash: .18 * hold(n, [I.fall[1], I.fall[1] + .1], .22) });
      pal = { turn: .6 * hold(n, [3.6, 5.8], .8), left: Math.max(.6 * hold(n, [3.8, 5], .7), hold(n, [7, 8], .7)), right: Math.max(.6 * hold(n, [3.8, 5], .7), hold(n, [7, 8], .7)), open: Math.max(hold(n, [3.4, 5], .3), hold(n, [6.2, 8], .3)) }; hop = .7 * hold(n, [8, 9.2], .4);
      if (trick.passed(I.spin[0])) sound('twirl');
      if (trick.passed(1.8)) sound('swell');
      if (trick.passed(3.4)) sound('gulp');
      if (trick.passed(I.shake[0])) sound('pipes');
      if (trick.passed(I.out[0])) sound('tap');
      if (trick.passed(I.fall[1])) { sound('splash'); spray(0, 0, 28, 3.6); }
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2, 0, 0xffe07a); }
    }
    float(plop, L.plop, pal);
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime, cheer = hoppers.step(step); time += step; friend.step(step);
    if (film.playing) opening(t);
    else { hop = 0; if (trick.update(step) >= 0 && trick.active) work(trick.t); if (!trick.active) { float(plip, L.plip); float(plop, L.plop); } hop = Math.max(hop, cheer); gather(() => 1); }
    passed = () => false;
    friend.apply();
    for (const thing of [plip, plop, works, company, foam, sky, splash, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ trick, friend, hoppers, plip, plop, works, company, foam, sky]) thing.reset();
    splash.clear(); sparkles.clear(); next = time = 0; now = TRICKS.order[0]; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.waterworks, tapTargets: [
    { ...targetOf(plip), cinematic: story.cinematic, onTap: story.onTap },
    { ...targetOf(plop), onTap: friend.onTap },
    { id: 'friends', object: crowd, hit: crowdHit, onTap: hoppers.onTap },
    ...company.targets.map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
