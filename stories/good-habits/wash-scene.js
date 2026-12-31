import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createWashFilm } from './wash-watch.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { FAR } from '../../core/outside.js';
import { createStorySound } from './audio.js';
import { createBubbles } from './brushing.js';
import { momoPose } from './camera.js';
import { BARROW, PLATE, createGardenFriends, gardenGround } from './garden-friends.js';
import { BASIN, createGarden } from './garden.js';
import { metadata } from './metadata.js';
import { createMomo } from './momo.js';
import { MUSIC } from './music.js';
import { PEOPLE, createPerson } from './people.js';
import { TAU, createKit, lerp } from './props.js';
import { createRoute } from './slide.js';
import { createBubbleAnimals, createCarrots, createFoam, createMelon } from './washing.js';

// Scene 7, "Bubble Hands": Momo pulls carrots and gets mud up to his wrists. He runs to the melon,
// but Kirana points at the tap: water, soap between the fingers, a rinse from the elephant's
// trunk, and then the first bite. Every tap on Momo is the next game: giant gloves of foam,
// animals made of bubbles, and clapping hands with Kirana.
export const WASH_LAYOUT = Object.freeze({ momo: Object.freeze({ x: 0, z: 0, yaw: .1 }), kirana: Object.freeze({ x: 2.3, z: .1, yaw: -.35 }), dig: Object.freeze([-3, -1.6]), melon: Object.freeze([1, -1.7]) });
const L = WASH_LAYOUT;
export const WASH_STEPS = Object.freeze({ dig: [-1, 2.3], pulls: [.7, 1.8], run: [2.5, 3.7], want: [3.6, 4.7], tap: [4.8, 5.8], wet: [6, 6.9], soap: [6.8, 9.2], rinse: [9.2, 10.4], clean: [10.6, 11.3], melon: [11.2, 11.9], eat: [11.9, 12.6], bloom: [12.3, 13], cheer: [12.9, 13.3], settle: 13.95 });
const S = WASH_STEPS;
export const washGround = (x, z) => Math.max(gardenGround(x, z), Math.hypot(x - L.kirana.x, z - L.kirana.z) < .7 ? 1.9 : 0);
export const WASH_POSE = momoPose([0, 0, 0], { orbitGround: washGround, turnLimit: .7 });
export const WASH_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-3, 1.1, -.9], angle: .1, distance: 5.6, height: 1 }, // carrots!
    { t: 2, look: [-2.7, 1.2, -.9], angle: 0, distance: 5.4, height: 1 },
    { t: 3.9, look: [1.3, 1.3, -1.5], angle: -.05, distance: 5.8, height: 1 }, // but look at those hands
    { t: 6.2, look: [0, 1, .5], angle: .05, distance: 5.2, height: 1.2 }, // to the tap
    { t: 8.4, look: [0, .95, .6], angle: -.1, distance: 4.4, height: 1.1 }, // between the fingers
    { t: 10.6, look: [0, 1.2, .3], angle: .08, distance: 4.9, height: .9 }, // rinsed and clean
    { t: 12.8, look: [0, 1.6, 0], angle: .08, distance: 4.9, height: .8 }, // his seventh flower
  ],
});
export const WASH_GAMES = Object.freeze({ order: Object.freeze(['gloves', 'animals', 'clap']),
  gloves: Object.freeze({ end: 7.4, rub: [.3, 2], grow: [.6, 2.4], wave: [2.7, 4.8], pop: 5.4, cheer: [6, 6.6] }),
  animals: Object.freeze({ end: 8.6, rub: [.2, 1], blows: [1, 2.5, 4], cheer: [7.1, 7.7] }),
  clap: Object.freeze({ end: 7.4, near: [.3, 5.4], claps: [1.5, 2.1, 2.7, 3.6, 4.2, 4.8], cheer: [5.7, 6.4] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WASH_GAME_CINEMATICS = Object.freeze({
  gloves: view(7.5, { t: 1.6, look: [0, 1.1, .4], angle: .12, distance: 5, height: 1 }, { t: 5.2, look: [0, 1.5, .2], angle: -.12, distance: 5.6, height: .8 }),
  animals: view(8.7, { t: 1.6, look: [0, 1.6, .3], angle: .12, distance: 6, height: .7 }, { t: 6, look: [0, 2.1, .2], angle: -.12, distance: 6.6, height: .5 }),
  clap: view(7.5, { t: 1.4, look: [.9, 1.2, .2], angle: .1, distance: 5.4, height: .8 }, { t: 5, look: [.9, 1.2, .2], angle: -.1, distance: 5.4, height: .8 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const RUN = createRoute([
  { at: S.run, path: [[L.dig[0], 0, L.dig[1]], [L.melon[0], 0, L.melon[1]]], hops: 4 }, { at: S.tap, path: [[L.melon[0], 0, L.melon[1]], [0, 0, 0]], hops: 2 },
]);
const HOLE = [-3, .2, -.3], MOUTH = [.34, .8, 1.3], HANDS = [0, .72, 1.3];

export function createWashScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'wash'), ...WASH_POSE, framing: { far: FAR }, renderScene: scene });
  const kit = createKit(THREE, scene);
  setupSceneLighting(THREE, scene, { sky: 0xa8e2fa, hemisphere: [0xf8fcff, 0xb0cc88, 2.2], sun: { color: 0xfff0c8, intensity: 2.1, position: [2, 11, 7] } });
  const sound = createStorySound(audio);
  createGarden(THREE, scene, kit);
  const friends = createGardenFriends(THREE, scene, kit, { sound }), carrots = createCarrots(THREE, scene, kit), foam = createFoam(THREE, scene, BASIN), melon = createMelon(THREE, scene, kit, PLATE, MOUTH), animals = createBubbleAnimals(THREE, scene), bubbles = createBubbles(THREE, scene, { count: 26 }), sparkles = createSparkles(THREE, scene, { count: 100 });
  const momo = createMomo(THREE, scene, kit, { sound }), kirana = createPerson(THREE, scene, kit, 'kirana', { ...L.kirana, sound, look: PEOPLE['kirana-day'] });

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createWashFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...WASH_GAMES.order.map(key => WASH_GAMES[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let next = 0, now = WASH_GAMES.order[0], heading = -1.2, turned = .1, bubbly = 0, lather = 0, time = 0;
  const story = {
    cinematic: () => (ready() ? WASH_GAME_CINEMATICS[WASH_GAMES.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = WASH_GAMES.order[next]; next = (next + 1) % WASH_GAMES.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14, options = {}) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint, ...options });
  function calm() {
    momo.set({ ...L.momo, flowers: 7 }); momo.update(0); resetTravel(kirana.travel); kirana.update(0); friends.state.pour = bubbly = lather = 0; melon.show(0, 0); for (const i of [0, 1]) carrots.show(i, 0, HOLE, BARROW); for (const i of [0, 1, 2]) animals.show(i, 0);
  }

  function opening(t, dt) {
    const w = t < S.run[0] ? null : RUN.at(t), joy = hold(t, S.cheer, .4), dig = hold(t, S.dig, .3), want = hold(t, S.want, .4), wash = hold(t, [S.wet[0] + .1, S.rinse[1] - .1], .5), rub = hold(t, [S.wet[1], S.rinse[1] - .3], .3), clean = hold(t, S.clean, .5), pull = Math.max(...S.pulls.map(at => hold(t, [at - .25, at], .22)));
    turned = turnToward(turned, w?.moving ? Math.max(-1, Math.min(1, w.yaw)) : want > .3 && t < S.want[1] ? .8 : L.momo.yaw, dt, 5);
    const suds = smooth(part(t, [S.soap[0], S.soap[0] + 1.3])) * (1 - smooth(part(t, [S.rinse[0] + .2, S.rinse[1] - .1])));
    momo.set({ flowers: 6 + smooth(part(t, S.bloom)), x: w ? w.x : L.dig[0], y: w ? w.y : 0, z: w ? w.z : L.dig[1], yaw: turned, front: Math.max(dig, wash, .9 * want), rub: Math.max(.5 * dig * (1 - pull), rub), mud: Math.max(.35, smooth(part(t, [0, .8]))) * (1 - smooth(part(t, [S.wet[0] + .5, S.soap[0] + 1.1]))), suds,
      lean: .14 * dig - .16 * pull, squash: (w?.hop ? .1 * Math.cos(w.hop * TAU) * hold(w.hop, [.08, .92], .08) : 0) - .1 * pull, left: Math.max(joy, .85 * clean), right: Math.max(joy, .85 * clean), roll: .04 * rub * Math.sin(t * 4), step: w?.moving ? .6 : 0,
      joy: Math.max(joy, clean, hold(t, [7.6, 9], .3), hold(t, [S.pulls[1], 2.6], .2)), open: Math.max(.6 * joy, .7 * hold(t, [2.8, 4], .3), .5 * clean, hold(t, S.eat, .15) * (.5 + .5 * Math.sin((t - S.eat[0]) * 14))) });
    S.pulls.forEach((at, i) => carrots.show(i, part(t, [at, at + .95]), HOLE, BARROW));
    friends.state.pour = Math.max(hold(t, S.wet, .3), hold(t, [S.rinse[0], S.rinse[1] - .2], .3)); lather = suds; bubbly = .8 * suds; melon.show(part(t, S.melon), part(t, S.eat));
    heading = turnToward(heading, t < S.run[0] ? -1.9 : t < S.want[1] ? -2.4 : t < S.wet[0] ? -1.1 : L.kirana.yaw, dt, 5);
    Object.assign(kirana.travel, { weight: 1, x: L.kirana.x, z: L.kirana.z, yaw: heading, cheer: Math.max(hold(t, [1.7, 2.2], .5), hold(t, [12.6, 13], .5)), giggle: hold(t, [2.9, 3.5], .5), point: hold(t, [4.2, 5.3], .6), weave: hold(t, [6.3, 10], .6), wave: hold(t, S.clean, .6) });

    if (passed(.1) || passed(1.2)) sound('dig');
    S.pulls.forEach(at => { if (passed(at)) { sound('pop'); sparkle(HOLE[0], .4, HOLE[2], 0x8a5a38, 10, { spread: .5, speed: 1.2, life: .6 }); } });
    if (passed(S.run[0]) || passed(S.tap[0])) sound('hop');
    if (passed(3.9)) sound('uhoh');
    if (passed(S.wet[0]) || passed(S.rinse[0])) sound('shower');
    if (passed(S.soap[0])) sound('squeeze');
    if (passed(7.1) || passed(8.3)) sound('scrub');
    if (passed(7.8)) sound('bubble');
    if (passed(S.clean[0])) { sound('shine'); for (const s of [-1, 1]) sparkle(s * 1.1, 1.7, .4, 0xffffff, 8, { spread: .5, size: .18 }); }
    if (passed(S.eat[0])) { sound('crunch'); sparkle(MOUTH[0], MOUTH[1], MOUTH[2], 0xff8a90, 8, { spread: .4, size: .09, life: .7 }); }
    if (passed(S.bloom[0] + .1)) { sound('bloom'); sparkle(0, 2, .5, 0xff7a7a, 22); }
    if (passed(S.cheer[0])) sound('cheer');
  }

  function work(n) {
    if (n >= WASH_GAMES[now].end) { trick.stop(); return; }
    const I = WASH_GAMES[now], joy = hold(n, I.cheer, .5), pose = { ...L.momo, flowers: 7, left: joy, right: joy, joy, open: .7 * joy };
    if (now === 'gloves') { // two gloves as big as his head
      const rub = hold(n, I.rub, .6), wave = hold(n, I.wave, .7), burst = n < I.pop; pose.front = rub; pose.rub = rub; pose.suds = burst ? .6 * smooth(part(n, [.4, .9])) + 1.5 * smooth(part(n, I.grow)) : 0; lather = hold(n, [.6, I.pop - .4], .6); bubbly = lather;
      pose.left = Math.max(joy, wave * (.72 + .2 * Math.sin(n * 4))); pose.right = Math.max(joy, wave * (.72 - .2 * Math.sin(n * 4))); pose.roll = .09 * wave * Math.sin(n * 4); pose.joy = Math.max(joy, wave); pose.open = Math.max(pose.open, .5 * wave); kirana.travel.cheer = hold(n, [1.6, 5.7], .8);
      if (trick.passed(I.rub[0])) { sound('squeeze'); sound('scrub'); } if (trick.passed(I.grow[0] + .6)) sound('balloon');
      if (trick.passed(I.pop)) { sound('pop'); sound('giggle'); for (const s of [-1, 1]) sparkle(s * 1.3, 1.5, .3, 0xffffff, 22, { sphere: 2.2, life: .8 }); }
    } else if (now === 'animals') { // whoo, and a fish swims into the air
      const rub = hold(n, I.rub, .6), blow = Math.max(...I.blows.map(at => hold(n, [at - .1, at + .5], .25))); pose.front = Math.max(rub, hold(n, [1.4, 4.9], .6)); pose.rub = rub; pose.suds = .7 * hold(n, [.4, 5.2], .5); pose.open = Math.max(pose.open, .45 * blow); pose.lean = .06 * blow; pose.joy = Math.max(joy, hold(n, [5.6, 6.8], .3)); lather = .7 * hold(n, [.4, 5.2], .5); bubbly = .5 * lather; friends.state.pour = 0;
      I.blows.forEach((at, i) => { const u = part(n, [at, at + 2.9]), rise = smooth(u), alive = u > 0 && u < 1; animals.show(i, alive ? 1.35 * smooth(u * 4) : 0, [lerp(HANDS[0], [-1.5, 1.45, 0][i], rise) + .12 * Math.sin(n * 2 + i), lerp(1, [3.1, 3, 3.6][i], rise), lerp(1.5, .7, rise)], n);
        if (trick.passed(at)) sound('bubble'); if (trick.passed(at + 2.9)) { sound('pop'); sparkle([-1.5, 1.45, 0][i], [3.1, 3, 3.6][i], .7, 0xc8f0ff, 16, { sphere: 1.6, life: .7 }); } }); kirana.travel.point = hold(n, [2.2, 5.6], .8);
    } else { // pat-a-cake with clean hands
      const near = hold(n, I.near, .7), beat = Math.max(...I.claps.map(at => hold(n, [at - .02, at + .02], .22))); pose.yaw = L.momo.yaw + .45 * near; pose.right = Math.max(joy, near * (.36 + .12 * beat)); pose.left = Math.max(joy, .3 * near); pose.roll = -.05 * near * beat; pose.squash = .05 * beat; pose.joy = Math.max(joy, near);
      Object.assign(kirana.travel, { weight: 1, x: L.kirana.x - .32 * near, z: L.kirana.z, yaw: lerp(L.kirana.yaw, -1.3, near), walk: Math.max(hold(n, [.3, .8], .2), hold(n, [5.5, 5.9], .2)) * .6, point: near * (.5 + .16 * beat), cheer: hold(n, [6.1, 6.4], .8) });
      for (const at of I.claps) if (trick.passed(at)) { sound('clap'); sparkle(1.45, 1.15, .35, 0xfff0a0, 8, { spread: .4, size: .15 }); }
    }
    momo.set(pose);
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.6, 0, 0xffd24a); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step); time += step;
    if (film.playing) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t);
    passed = () => false;
    for (const thing of [momo, kirana, friends, sparkles]) thing.update(step);
    foam.show(lather, time); bubbles.show(bubbly, step);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [trick, momo, kirana, friends, bubbles]) thing.reset();
    sparkles.clear(); next = time = 0; now = WASH_GAMES.order[0]; heading = -1.9; turned = L.momo.yaw; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  calm(); momo.set({ ...L.momo, flowers: 10, wrap: .5, foam: 1, grin: 1, mud: 1, suds: 1 }); momo.update(0); for (const i of [0, 1]) carrots.show(i, .5, HOLE, BARROW); melon.show(1, 0);
  mergeColoredParts(THREE, scene); // while everything is shown
  reset();
  return { ...template.complete({ update, reset, music: MUSIC.wash, tapTargets: [
    { id: 'momo', object: momo.object, hit: momo.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[kirana, ...friends.targets].map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
  ].map(toTapTarget) }), watch: film };
}
