import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { createStorySound } from './audio.js';
import { MARS_POSE } from './camera.js';
import { createMarsFriends } from './mars-friends.js';
import { DRILL_ROCK, EARTH, createDream, createMars } from './mars.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createKit, lerp } from './props.js';
import { createRaka, rakaView } from './raka.js';
import { ROVER, createRover } from './rover.js';
import { createTobo } from './tobo.js';

// Scene 9, "The Robot on Mars": on Earth, Raka and Tobo watch the screen; on Mars the
// six-wheeled robot rolls up, drills a rock, stows a sample and photographs the sunset.
export const MARS_LAYOUT = Object.freeze({
  raka: Object.freeze({ x: -5.9, y: EARTH.floor, z: 3.3, yaw: .2 }), tobo: Object.freeze({ x: -4.9, z: 2.6, yaw: -.1 }),
  home: Object.freeze([DRILL_ROCK[0] + ROVER.drill, DRILL_ROCK[1]]), start: 7.4, yaw: -Math.PI / 2, dream: Object.freeze([3.6, -2.4]),
});
const L = MARS_LAYOUT;
export const MARS_STEPS = Object.freeze({ point: [.4, 2.2], drive: [2.8, 6.4], drill: [6.6, 9], stow: [9.2, 10.4], dream: [9.6, 12.4], look: [10.4, 12.4], click: 11.4, screen: 11.8, cheer: [11.8, 13.2], settle: 13.6 });
const S = MARS_STEPS;
export const RAKA_VIEW = rakaView(L.raka, { pace: 1.5 });
export const marsGround = (x, z) => (x < -3.6 && z > 1.2 ? 2.4 : 1.1);
export const PLAYS = Object.freeze({ order: Object.freeze(['drill', 'photo', 'tracks']),
  drill: Object.freeze({ end: 8, down: [.4, 1.4], up: [3.6, 4.6], stow: [4.8, 6.4] }),
  photo: Object.freeze({ end: 8, turn: [.4, 2], click: 3, screen: 3.6, back: [5.6, 7.4] }),
  tracks: Object.freeze({ end: 12, out: [.4, 5.4], back: [6, 11.4] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const PLAY_CINEMATICS = Object.freeze({
  drill: view(8.1, { t: 2.2, look: [.6, .7, 0], angle: -.35, distance: 4.6, height: 1.8 }, { t: 6, look: [.8, .9, 0], angle: .2, distance: 4.8, height: 2 }),
  photo: view(8.1, { t: 2.2, look: [1, 1.6, -.4], angle: .55, distance: 5.4, height: 1 }, { t: 5.8, look: [.6, 1.6, -.6], angle: .7, distance: 5.6, height: 1 }),
  tracks: view(12.1, { t: 2.6, look: [2.6, .6, 0], angle: -.1, distance: 8, height: 4 }, { t: 9.6, look: [3, .6, 0], angle: .2, distance: 8, height: 4 }),
});
export const MARS_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-5.8, 1.4, 2.4], angle: .1, distance: 6.4, height: 2.6 }, // the control room
    { t: 2.2, look: [-5.8, 1.5, 1.8], angle: 0, distance: 5.4, height: 2.6 },
    { t: 4.4, look: [3.6, .8, 0], angle: -.3, distance: 7.4, height: 2.8 }, // into Mars
    { t: 6.6, look: [1, .7, 0], angle: -.3, distance: 5.6, height: 2.2 }, // the drill
    { t: 9.4, look: [1.2, .9, -.2], angle: .15, distance: 5.6, height: 2.2 },
    { t: 11.2, look: [.4, 1.5, -1.2], angle: .55, distance: 7.4, height: 1.2 }, // the sunset
    { t: 12.8, look: [-4.6, 1.3, 2.2], angle: .15, distance: 8.6, height: 2.6 }, // and home to Earth
  ],
});

export function createMarsScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'mars'), ...MARS_POSE, orbitGround: marsGround, renderScene: scene, intro: MARS_INTRO });
  const kit = createKit(THREE, scene);
  setupSceneLighting(THREE, scene, { sky: 0xd98a70, hemisphere: [0xffe8d8, 0xa86848, 2.2], sun: { color: 0xfff0e0, intensity: 1.8, position: [-4, 8, 6] } });
  const sound = createStorySound(audio);
  createMars(THREE, scene, kit);
  const friends = createMarsFriends(THREE, scene, kit, { sound });
  const rover = createRover(THREE, scene, kit), dream = createDream(THREE, scene, kit);
  dream.object.position.set(L.dream[0], 0, L.dream[1]);
  // Wheel marks behind the robot, one pair per step.
  const marks = Array.from({ length: 24 }, (_, i) => {
    const mark = kit.group(scene, `Track mark ${i + 1}`, L.home[0] + .6 + i * .25, 0, 0), s = kit.shapes(mark);
    for (const z of [-.84, .84]) { s.box(0x8a3a22, 0, .006, z, .1, .012, .24); s.box(0x8a3a22, .12, .006, z, .04, .012, .24); }
    return mark;
  });
  const tobo = createTobo(THREE, scene, kit, L.tobo), raka = createRaka(THREE, scene, kit, L.raka);
  for (const who of [tobo, raka]) who.object.position.y = EARTH.floor;
  // What the big screen shows: the robot, or the sunset it sent.
  const screenZ = EARTH.z - EARTH.halfZ + .31;
  const live = kit.group(scene, 'Screen robot', EARTH.x + .5, 1.2, screenZ), lv = kit.shapes(live);
  lv.box(0xeef0f6, 0, .08, 0, .6, .18, .015); for (const x of [-.24, 0, .24]) lv.ball(0x333b49, x, -.08, .012, .09, .09, .012); lv.box(0xeef0f6, .14, .32, 0, .05, .3, .012); lv.box(0xeef0f6, .14, .5, 0, .24, .12, .015);
  const photo = kit.group(scene, 'Screen photo', EARTH.x, 1.75, screenZ + .03), ph = kit.shapes(photo);
  ph.box(0xf0b48a, 0, .1, 0, 3.1, 1.5, .012); ph.ball(0x9fc8f0, -.4, .25, .012, .48, .48, .01); ph.ball(0xeaf6ff, -.4, .25, .024, .22, .22, .01); for (let i = 0; i < 5; i++) ph.ball(i % 2 ? 0x9a4228 : 0xad4e2e, -1.2 + i * .6, -.62, .02 + i * .002, .46, .24 + (i % 2) * .12, .012);
  const sparkles = createSparkles(THREE, scene, { count: 100 });
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 10, options = {}) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: .35, tint, ...options });
  const dust = () => sparkle(DRILL_ROCK[0], .35, DRILL_ROCK[1], 0xd97f52, 5, { speed: .8, size: .12, life: .7, gravity: 2 });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const play = createActionClock(Math.max(...PLAYS.order.map(key => PLAYS[key].end)), { onEnd: calm });
  let next = 0, now = PLAYS.order[0], beat = 0;
  const ready = () => clock.settled && !play.active;
  const story = {
    cinematic: () => (ready() ? PLAY_CINEMATICS[PLAYS.order[next]] : null),
    onTap() { if (!ready()) { sound('beep'); return; } now = PLAYS.order[next]; next = (next + 1) % PLAYS.order.length; beat = 0; play.start(); },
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
  const toboTap = reaction(2.4, 2, 'toot'), rakaTap = reaction(2.4, 2, 'hello');

  const drive = (x, options = {}) => { rover.place(x, L.home[1], { yaw: L.yaw, ...options }); marks.forEach(mark => { mark.visible = mark.position.x > x + .9; }); };
  const trail = x => marks.forEach(mark => { mark.visible = mark.position.x > x; });
  const show = (which, amount) => { live.visible = which === 'live'; photo.visible = which === 'photo' && amount > .02; photo.scale.setScalar(Math.max(.01, amount)); };
  const imagine = amount => { dream.object.visible = amount > .02; dream.object.scale.setScalar(Math.max(.01, amount)); };
  function calm() { drive(L.home[0]); trail(L.home[0] + .9); show('photo', 1); imagine(0); tobo.set({}); raka.set({}); raka.mood = 'smile'; }

  function opening(t) {
    const joy = hold(t, S.cheer, .4);
    const x = lerp(L.start, L.home[0], smooth(span(t, S.drive)));
    const drilling = smooth(span(t, [S.drill[0], S.drill[0] + .8])) * (1 - smooth(span(t, [S.drill[1] - .8, S.drill[1]])));
    drive(x, { drilling, stow: t < S.stow[0] ? -1 : smooth(span(t, S.stow)), look: -1.25 * hold(t, S.look, .6), flash: hold(t, [S.click, S.click + .25], .1) });
    trail(Math.max(x + .9, L.home[0] + .9));
    show(t < S.screen ? 'live' : 'photo', smooth(span(t, [S.screen, S.screen + .4])));
    imagine(hold(t, S.dream, .7)); dream.arm.rotation.z = -.5 + .4 * Math.sin(t * 6);
    raka.set({ point: hold(t, S.point, .5), cheer: joy, giggle: hold(t, [9.8, 11], .4) });
    raka.mood = t > 7 && t < 9 ? 'surprised' : 'smile';
    tobo.set({ wave: hold(t, [.6, 2.4], .4), dizzy: hold(t, [7, 9], .5), cheer: joy });
    if (drilling > .9 && Math.floor(t * 8) !== beat) { beat = Math.floor(t * 8); dust(); }
    if (clock.passed(S.point[0])) sound('beep');
    if (clock.passed(S.drive[0])) sound('belt');
    if (clock.passed(S.drill[0]) || clock.passed(7.6)) sound('servo');
    if (clock.passed(S.stow[1])) sound('clunk');
    if (clock.passed(S.dream[0])) sound('sparkle');
    if (clock.passed(S.click)) sound('click');
    if (clock.passed(S.cheer[0])) sound('cheer');
  }

  function work(n) {
    if (n >= PLAYS[now].end) { play.stop(); return; }
    const I = PLAYS[now];
    imagine(0); trail(L.home[0] + .9);
    if (now === 'drill') {
      const drilling = smooth(span(n, I.down)) * (1 - smooth(span(n, I.up)));
      drive(L.home[0], { drilling, stow: n < I.stow[0] ? (n < I.down[1] ? 1 : -1) : smooth(span(n, I.stow)) }); show('live', 1);
      if (drilling > .9 && Math.floor(n * 8) !== beat) { beat = Math.floor(n * 8); dust(); }
      raka.set({ point: hold(n, [1, 3.6], .6), cheer: hold(n, [6.4, 7.4], .4) }); tobo.set({ dizzy: hold(n, [1.6, 3.8], .5) });
      if (play.passed(I.down[0]) || play.passed(2.4) || play.passed(I.up[0])) sound('servo');
      if (play.passed(I.stow[1])) { sound('clunk'); sparkle(L.home[0] - .3, 1.4, .34, 0x8fe8d0); }
    } else if (now === 'photo') {
      const look = smooth(span(n, I.turn)) * (1 - smooth(span(n, I.back)));
      drive(L.home[0], { look: -1.25 * look, flash: hold(n, [I.click, I.click + .25], .1) });
      show(n < I.screen ? 'live' : 'photo', smooth(span(n, [I.screen, I.screen + .4])));
      raka.set({ wave: hold(n, [3.8, 5.8], .5) }); tobo.set({ cheer: hold(n, [3.8, 5.4], .5) });
      if (play.passed(I.turn[0])) sound('servo');
      if (play.passed(I.click)) { sound('click'); sparkle(L.home[0] - .6, 2, -.4, 0xffffff, 14); }
      if (play.passed(I.screen)) sound('sparkle');
    } else { // back over the sand and forward again, leaving marks
      const x = lerp(L.home[0], 6.6, smooth(span(n, I.out)) - smooth(span(n, I.back)));
      drive(x); show('live', 1);
      marks.forEach(mark => { mark.visible = n < I.back[0] ? mark.position.x < x - .9 && mark.position.x > L.home[0] + .9 - .3 : mark.position.x > x + .9 || mark.position.x < 6.6 - .9; });
      raka.set({ point: hold(n, [2, 4.6], .6), giggle: hold(n, [7, 9], .5) }); tobo.set({ wave: hold(n, [6.4, 9], .5) });
      if (play.passed(I.out[0]) || play.passed(I.back[0])) sound('belt');
      if (play.passed(I.out[1])) sound('beep');
    }
    live.position.x = EARTH.x + .5 + (now === 'tracks' ? .5 * (smooth(span(n, I.out)) - smooth(span(n, I.back))) : 0);
  }

  function update(dt) {
    const d = dt > 0 ? dt : 0, t = clock.update(d), tb = toboTap.step(d), rk = rakaTap.step(d);
    if (!clock.settled) opening(t);
    else if (play.update(d) >= 0 && play.active) work(play.t);
    else {
      tobo.set(toboTap.variation === 0 ? { wave: tb } : { dizzy: tb, cheer: tb * .4 });
      raka.set(rakaTap.variation === 0 ? { wave: rk } : { cheer: rk });
    }
    for (const thing of [rover, tobo, raka, friends, sparkles]) thing.update(d);
  }
  function reset() {
    for (const thing of [clock, play, toboTap, rakaTap, rover, tobo, raka, friends]) thing.reset();
    sparkles.clear(); next = beat = 0; now = PLAYS.order[0]; live.position.x = EARTH.x + .5; calm(); update(0);
  }
  calm(); show('live', 1); tobo.update(0); raka.update(0);
  mergeColoredParts(THREE, scene); // while everything is shown
  reset();
  return template.complete({ update, reset, music: MUSIC.mars, tapTargets: [
    { id: 'robot', object: rover.object, hit: rover.hit, cinematic: story.cinematic, onTap: story.onTap },
    { ...tobo, onTap: toboTap.onTap },
    { ...raka, onTap: rakaTap.onTap, cinematic: () => (ready() ? RAKA_VIEW : null) },
    ...friends.targets,
  ].map(toTapTarget) });
}
