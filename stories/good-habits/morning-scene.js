import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createMorningFilm } from './morning-watch.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { FAR } from '../../core/outside.js';
import { createStorySound } from './audio.js';
import { BED, createBedroomFriends, homeGround } from './bedroom-friends.js';
import { createBedroom } from './bedroom.js';
import { momoPose } from './camera.js';
import { metadata } from './metadata.js';
import { createMomo } from './momo.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, arc, createKit, hopSquash, lerp, shapesOf } from './props.js';
import { FOLDS, createQuilt } from './quilt.js';

// Scene 1, "Good Morning, Momo!": the sun comes up, something wriggles under Kirana's blanket, and
// Momo tumbles out rolled up in it. He spins free, they fold it together in three folds, and his
// first flower opens. Every tap on Momo is the next game: rolled up again, a jumping pillow, a big stretch.
export const MORNING_LAYOUT = Object.freeze({ momo: Object.freeze({ x: 0, z: 0, yaw: .1 }), kirana: Object.freeze({ x: 2.15, z: .1, yaw: -.25 }), foot: Object.freeze([1.1, -3.1]), folding: Object.freeze([3.6, -4.9]) });
const L = MORNING_LAYOUT;
export const MORNING_STEPS = Object.freeze({ sun: [.1, 2.8], stretch: [.5, 1.9], wriggle: [1.6, 3.4], pop: [3.4, 4.5], hops: [4.7, 6.1], spin: [6.2, 7.9], fly: [7.1, 8.2], help: [8.1, 8.9], folds: [9, 11.1], back: [11.2, 12.2], walk: [10.9, 13.4], bloom: [12.2, 13], cheer: [12.4, 13.2], settle: 13.95 });
const S = MORNING_STEPS;
export const morningGround = (x, z) => Math.max(homeGround(x, z), Math.hypot(x - L.kirana.x, z - L.kirana.z) < .7 ? 1.9 : 0);
export const MORNING_POSE = momoPose([0, 0, 0], { orbitGround: morningGround, turnLimit: .7 });
export const MORNING_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-1.2, 3.3, -6], angle: .1, distance: 6, height: -.3 }, // the sun comes up
    { t: 1.9, look: [3.4, 1.5, -3.6], angle: -.2, distance: 5.6, height: 1.2 }, // what is that under the blanket?
    { t: 3.3, look: [3.2, 1.4, -3.3], angle: -.2, distance: 5.1, height: 1.1 },
    { t: 4.8, look: [.1, 1.3, 0], angle: .05, distance: 5.4, height: .9 }, // it is Momo!
    { t: 7.5, look: [.2, 1.3, -.1], angle: -.1, distance: 5.4, height: 1 }, // round and round
    { t: 9.1, look: [2.7, 1.2, -3.3], angle: -.2, distance: 5.2, height: 1.9 }, // one fold, two folds, three
    { t: 11, look: [2.6, 1.2, -3.2], angle: -.15, distance: 5.1, height: 1.7 },
    { t: 12.6, look: [.3, 1.6, 0], angle: .05, distance: 4.7, height: .8 }, // his first flower
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['roll', 'pillow', 'stretch']),
  roll: Object.freeze({ end: 8.6, fetch: [.1, 1.1], wrap: [.9, 1.6], hops: [1.9, 4], spin: [4.2, 7.2], home: [6.1, 7.3], cheer: [7.1, 7.8] }),
  pillow: Object.freeze({ end: 8.2, fetch: [.1, 1.2], up: [.9, 1.6], jumps: [1.6, 6], off: [6, 6.7], home: [6.3, 7.4], cheer: [6.9, 7.5] }),
  stretch: Object.freeze({ end: 6.8, yawn: [.2, 2.2], tall: [1, 4.2], crow: [2.2, 4.2], wobble: [4.6, 6], cheer: [5, 6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  roll: view(8.7, { t: 1.6, look: [.2, 1.3, 0], angle: .1, distance: 5.4, height: .8 }, { t: 5.8, look: [.2, 1.3, 0], angle: -.2, distance: 5.6, height: 1 }),
  pillow: view(8.3, { t: 1.6, look: [0, 2, 0], angle: .15, distance: 6.6, height: .5 }, { t: 5.8, look: [0, 2.1, 0], angle: -.2, distance: 6.6, height: .3 }),
  stretch: view(6.9, { t: 1.5, look: [0, 1.9, -.2], angle: .08, distance: 6.3, height: .1 }, { t: 4.2, look: [0, 2.2, -.2], angle: 0, distance: 6.5, height: 0 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const CUSHION = .5; // how high the big pillow is
const MIDDLE = .9; // the middle of Momo's body

export function createMorningScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'good-morning'), ...MORNING_POSE, framing: { far: FAR }, renderScene: scene });
  const kit = createKit(THREE, scene);
  setupSceneLighting(THREE, scene, { sky: 0xffd8a8, hemisphere: [0xfff6e6, 0xc89a78, 2.2], sun: { color: 0xffe4b4, intensity: 1.9, position: [-4, 8, 7] } });
  const sound = createStorySound(audio);
  createBedroom(THREE, scene, kit);
  const friends = createBedroomFriends(THREE, scene, kit, { sound }), quilt = createQuilt(THREE, scene, kit);
  const momo = createMomo(THREE, scene, kit, { sound }), kirana = createPerson(THREE, scene, kit, 'kirana', { ...L.kirana, sound });
  const cushion = addGroup(THREE, scene, 'Big pillow'), sparkles = createSparkles(THREE, scene, { count: 70 });
  { const { ball } = shapesOf(THREE, kit)(cushion); ball(0xfffaf0, 0, 0, 0, 1, .3, 1); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ball(0x58b4d8, Math.sin(a) * .6, .22, Math.cos(a) * .6, .12, .05, .12); } }
  const walk = createPathMover([[L.folding[0], 0, L.folding[1]], [1.6, 0, -5], [.95, 0, -3.6], [1.25, 0, -1.5], [L.kirana.x, 0, L.kirana.z]]);

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createMorningFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = L.momo.yaw, way = 0, beat = 0;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; beat = 0; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14, options = {}) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint, ...options });
  /** The blanket flies between Momo (u = 0) and its place on the bed (u = 1). */
  function flyQuilt(u, fold) { const k = smooth(u), [x, y, z] = BED.quilt; quilt.place([x * k, lerp(1, y, k) + arc(k, 1.5), z * k], { fold, size: lerp(.25, 1, k), yaw: .9 * Math.sin(Math.PI * k), tilt: .4 * Math.sin(Math.PI * k) }); }
  /** The big pillow comes from the bed (u = 0) to the middle of the rug (u = 1). */
  function flyPillow(u, squash = 0) { const k = smooth(u), [x, y, z] = BED.pillow; cushion.visible = u > 0; friends.state.pillow = u <= 0; cushion.position.set(lerp(x, 0, k), lerp(y, .3, k) + arc(k, 1.6), lerp(z, 0, k)); cushion.rotation.y = 2 * (1 - k); cushion.scale.set(lerp(.7, 1.25, k) * (1 + .3 * squash), lerp(.7, 1.1, k) * (1 - squash), lerp(.7, 1.25, k) * (1 + .3 * squash)); }
  function calm() {
    momo.set({ ...L.momo, flowers: 1 }); momo.update(0); resetTravel(kirana.travel); kirana.mood = 'smile'; kirana.update(0);
    quilt.place(BED.quilt, { fold: FOLDS }); flyPillow(0); Object.assign(friends.state, { sun: 1, crow: 0, lump: 0, lumpAt: 0 });
  }
  /** Counts jumps and folds: true once for each whole number that `value` passes. */
  const counted = value => { if (Math.floor(value) <= beat) return false; beat = Math.floor(value); return true; };

  function opening(t, dt) {
    const { state } = friends, [fx, fz] = L.foot, [bx, by, bz] = BED.quilt, fold = part(t, S.folds) * FOLDS;
    state.sun = part(t, S.sun); state.crow = hold(t, [.5, 1.7], .4);
    state.lump = t < S.pop[0] ? 1 + .1 * hold(t, S.wriggle, .3) * Math.sin(t * 9) : 0; state.lumpAt = smooth(part(t, S.wriggle));
    // Momo: under the blanket, out of the bed (turning over round his middle), two hops, free, to the bed to help, and back.
    const pose = { flowers: smooth(part(t, S.bloom)), wrap: 1 - smooth(part(t, [S.spin[0] + .5, S.spin[1] - .2])) };
    if (t < S.pop[0]) Object.assign(pose, { size: 0, x: bx, z: bz });
    else if (t < S.hops[0]) { const u = part(t, S.pop), k = smooth(u); Object.assign(pose, { size: lerp(.4, 1, smooth(u * 3)), x: lerp(3.4, 0, k) - MIDDLE * Math.sin(TAU * k), y: lerp(by, 0, k) + arc(u, 1.4) + MIDDLE * (1 - Math.cos(TAU * k)), z: lerp(bz, 0, k), roll: -TAU * k, squash: .22 * hold(t, [S.pop[1] - .06, S.pop[1] + .04], .1), open: 1 }); heading = 0; }
    else if (t < S.spin[0]) { const u = part(t, S.hops) * 2 % 1; Object.assign(pose, { y: arc(u, .55), squash: hopSquash(u, t, S.hops), roll: .16 * Math.sin(part(t, S.hops) * TAU), open: .7 }); }
    else if (t < S.help[0]) { const k = smooth(part(t, S.spin)); Object.assign(pose, { yaw: TAU * 2 * k, roll: .16 * Math.sin((t - S.spin[1]) * 9) * hold(t, [S.spin[1] - .2, S.help[0] - .15], .15), open: .8 }); heading = 0; }
    else {
      const there = part(t, S.help), home = part(t, S.back), k = smooth(there) * (1 - smooth(home)), u = there < 1 ? there * 2 % 1 : home > 0 && home < 1 ? home * 2 % 1 : 0;
      heading = turnToward(heading, there < 1 ? Math.atan2(fx, fz) : home <= 0 ? Math.PI / 2 : home < .8 ? Math.atan2(-fx, -fz) : L.momo.yaw, dt, 6);
      const help = hold(t, S.folds, .3) * (.5 + .3 * Math.sin(fold * TAU)), joy = hold(t, S.cheer, .4);
      Object.assign(pose, { x: fx * k, z: fz * k, y: arc(u, .5) + .12 * joy * Math.sin(t * 7) ** 2, squash: hopSquash(u, t, S.help) + hopSquash(u, t, S.back), left: Math.max(help, joy), right: Math.max(help, joy), joy, open: .8 * joy });
    }
    if (t >= S.pop[0] && t < S.spin[0] || t >= S.help[0]) pose.yaw = heading;
    momo.set(pose);
    // The blanket: over the lump, rolled round Momo, back on the bed, three folds.
    if (t < S.pop[0]) quilt.place(BED.quilt, { fold: 0 }); else if (t < S.fly[0]) quilt.place(BED.quilt, { size: 0 }); else if (t < S.fly[1]) flyQuilt(part(t, S.fly), 0); else quilt.place(BED.quilt, { fold });
    // Kirana: a stretch, a giggle, the folding, and round the bed to us.
    const step = walk.progress(smooth(part(t, S.walk))), moving = t > S.walk[0] && t < S.walk[1] - .25;
    way = t < S.walk[0] ? 0 : turnToward(way, moving ? step.yaw : L.kirana.yaw, dt, 5);
    Object.assign(kirana.travel, { weight: 1, x: step.position[0], z: step.position[2], yaw: way, walk: hold(t, [S.walk[0], S.walk[1] - .3], .3), cheer: hold(t, S.stretch, .6), point: hold(t, [2.4, 3.3], .5), giggle: hold(t, [4.6, 7.4], .6), weave: hold(t, [S.folds[0] - .3, S.folds[1]], .4) });
    kirana.mood = t > S.pop[0] && t < 4.6 ? 'surprised' : 'smile';

    if (passed(.1)) sound('morning');
    if (passed(.5)) sound('crow');
    if (passed(S.wriggle[0])) sound('rustle');
    if (passed(S.pop[0])) { sound('boing'); sparkle(3.4, 1.6, bz, 0xffd24a, 18); }
    for (const at of [S.hops[0], (S.hops[0] + S.hops[1]) / 2]) if (passed(at)) sound('hop');
    if (passed(5.3)) sound('giggle');
    if (passed(S.spin[0])) sound('roll');
    if (passed(S.spin[1])) sound('dizzy');
    if (t > S.folds[0] && counted(fold + .45)) sound('fold');
    if (passed(S.folds[1])) sparkle(bx, by + .5, bz, 0xfff2d8, 12);
    if (passed(S.walk[0])) sound('steps');
    if (passed(S.bloom[0] + .1)) { sound('bloom'); sparkle(0, 2.4, 0, 0xff8fb4, 22); }
    if (passed(S.cheer[0] + .3)) sound('cheer');
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], joy = hold(n, I.cheer, .5), pose = { ...L.momo, flowers: 1, left: joy, right: joy, joy, open: .7 * joy }, { state } = friends;
    if (now === 'roll') { // he simply must be a sticky-rice roll once more
      const u = part(n, I.hops) * 3 % 1, k = smooth(part(n, I.spin)), hopping = n > I.hops[0] && n < I.hops[1];
      pose.wrap = smooth(part(n, I.wrap)) * (1 - smooth(part(n, [I.spin[0] + .8, I.home[0] + .3])));
      Object.assign(pose, { yaw: L.momo.yaw + TAU * 2 * k, y: hopping ? arc(u, .6) : 0, squash: hopSquash(u, n, I.hops), roll: .14 * Math.sin(part(n, I.hops) * TAU) + .1 * Math.sin((n - I.spin[1]) * 6) * hold(n, [I.spin[1] - .3, I.spin[1] + .3], .4), open: Math.max(pose.open, .7 * hold(n, [I.wrap[0], I.spin[1]], .3)) });
      kirana.travel.giggle = hold(n, [1.6, 6.4], .7);
      if (n < I.fetch[1]) flyQuilt(1 - part(n, I.fetch), FOLDS); else if (n < I.home[0]) quilt.place(BED.quilt, { size: 0 }); else if (n < I.home[1]) flyQuilt(part(n, I.home), FOLDS); else quilt.place(BED.quilt, { fold: FOLDS });
      if (trick.passed(I.fetch[0]) || trick.passed(I.spin[0])) sound('roll');
      if (hopping && counted(part(n, I.hops) * 3 + .98)) sound('hop');
      if (trick.passed(2.4)) sound('giggle');
    } else if (now === 'pillow') { // boing, boing, boing
      const u = part(n, I.jumps) * 4 % 1, jumping = n > I.jumps[0] && n < I.jumps[1], off = part(n, I.off), up = smooth(part(n, I.up)) * (1 - smooth(off));
      const bend = hopSquash(u, n, I.jumps), press = Math.max(0, bend) * 1.6; flyPillow(n < I.home[0] ? part(n, I.fetch) : 1 - part(n, I.home), press);
      Object.assign(pose, { y: CUSHION * up * (1 - press * .6) + arc(part(n, I.up), .7) + (jumping ? arc(u, 1.5) : 0) + arc(off, .6), squash: bend, z: .2 * Math.sin(Math.PI * off) });
      const fun = hold(n, I.jumps, .6); pose.left = pose.right = Math.max(joy, fun * .9); pose.open = Math.max(pose.open, fun); kirana.travel.cheer = hold(n, [2, 5.4], .7);
      if (trick.passed(I.fetch[0])) sound('pillow');
      if (jumping && counted(part(n, I.jumps) * 4 + .98)) { sound('boing'); sparkle(0, .8, 0, 0xffffff, 7, { spread: 1.8, speed: 1.1 }); }
    } else { // the biggest stretch of the morning; the rooster stretches too
      const tall = hold(n, I.tall, .9), after = hold(n, I.wobble, .3) * (1 - part(n, I.wobble));
      Object.assign(pose, { squash: -.62 * tall + .2 * after * Math.sin((n - I.wobble[0]) * 8), left: Math.max(joy, tall), right: Math.max(joy, tall), open: Math.max(pose.open, hold(n, I.yawn, .5)), joy: Math.max(joy, hold(n, I.yawn, .4)) });
      state.crow = hold(n, I.crow, .5); kirana.travel.lift = hold(n, [1.2, 4], .7);
      if (trick.passed(I.yawn[0])) sound('yawn');
      if (trick.passed(I.crow[0])) sound('crow');
      if (trick.passed(I.wobble[0])) sound('dizzy');
    }
    momo.set(pose);
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.6, 0, 0xffd24a); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step);
    if (film.playing) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t);
    passed = () => false;
    for (const thing of [momo, kirana, friends, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [trick, momo, kirana, friends]) thing.reset();
    sparkles.clear(); next = beat = way = 0; now = TRICKS.order[0]; heading = 0; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  calm(); Object.assign(friends.state, { lump: 1 }); momo.set({ ...L.momo, flowers: 10, wrap: 1 }); cushion.visible = true; momo.update(0); friends.update(0);
  mergeColoredParts(THREE, scene); // while everything is shown
  reset();
  return { ...template.complete({ update, reset, music: MUSIC['good-morning'], tapTargets: [
    { id: 'momo', object: momo.object, hit: momo.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[kirana, ...friends.targets].map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
  ].map(toTapTarget) }), watch: film };
}
