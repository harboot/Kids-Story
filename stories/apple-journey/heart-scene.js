import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createHeartFilm } from './heart-watch.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createBoat } from './blood.js';
import { pipoPose } from './camera.js';
import { beatAt, createHeartFriends, heartGround } from './heart-friends.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPipo } from './pipo.js';
import { TAU, arc, lerp } from './props.js';
import { createSplash } from './slide.js';
import { createStomach } from './stomach.js';

// Scene 7, "Boom, Boom, Heart": golden Pipo's boat sails into the heart, whose walls beat
// and whose four doors have valves that open in turn. Every tap on Pipo is the next trick:
// a big beat that throws the boat up, a whirl round the room, and a dance to the boom-boom.
export const HEART_LAYOUT = Object.freeze({ pipo: Object.freeze({ x: 0, z: 0, yaw: .1 }), deck: .3, from: Object.freeze([6.8, 6.8]) });
export const HEART_STEPS = Object.freeze({ sail: [1.2, 4.6], valves: [4.4, 12], beats: Object.freeze([6, 8.4]), cheer: [11, 12.4], settle: 13.2 });
const L = HEART_LAYOUT, S = HEART_STEPS, LOOK = Object.freeze({ name: 'Heart', liquid: 'Heart river', wall: [0xb8303e, 0xc83a46, 0xd84a54], deep: 0xb8283a, light: 0xe85a50, foam: 0xff9a86, floor: 0x801c30, fizz: 0xffb0a0 });
export const HEART_POSE = pipoPose([0, L.deck, 0], { orbitGround: heartGround });
export const HEART_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [3, 2.6, 3], angle: -2.3, distance: 7, height: 1.8 }, // boom, boom
    { t: 2.4, look: [2.4, 2, 2.4], angle: -2, distance: 6.4, height: 1.8 }, // the boat comes in
    { t: 5, look: [0, 1.8, 0], angle: -1.1, distance: 5.6, height: 2 },
    { t: 7.4, look: [0, 2.2, -1], angle: -.4, distance: 5.9, height: 2 }, // pump!
    { t: 9.6, look: [0, 2.2, -1], angle: .45, distance: 5.9, height: 1.8 },
    { t: 11.4, look: [0, 1.6, 0], angle: .06, distance: 4.8, height: 1 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['pump', 'whirl', 'dance']),
  pump: Object.freeze({ end: 8.6, jumps: Object.freeze([1, 3.4]), cheer: [6.4, 7.4] }),
  whirl: Object.freeze({ end: 8.6, round: [.4, 6.4], cheer: [6.7, 7.7] }),
  dance: Object.freeze({ end: 8.4, dance: [.5, 6], cheer: [6.4, 7.4] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  pump: view(8.8, { t: 1.4, look: [0, 2.4, 0], angle: .7, distance: 5.9, height: .9 }, { t: 5.6, look: [0, 2.4, 0], angle: .2, distance: 5.9, height: .9 }),
  whirl: view(8.8, { t: 1.6, look: [0, 1.5, 0], angle: .35, distance: 5.8, height: 2.8 }, { t: 5.6, look: [0, 1.5, 0], angle: -.35, distance: 5.8, height: 3 }),
  dance: view(8.6, { t: 1.6, look: [0, 1.6, 0], angle: .2, distance: 4.9, height: 1 }, { t: 5.4, look: [0, 1.7, 0], angle: -.25, distance: 5.2, height: 1 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createHeartScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'heart'), ...HEART_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const lights = setupSceneLighting(THREE, scene, { sky: 0x5a1028, fog: [30, 90], hemisphere: [0xfff0ec, 0xc05868, 2.1], sun: { color: 0xffe8d8, intensity: 1.35, position: [3, 9, 6] } });
  const sound = createStorySound(audio), river = createStomach(THREE, scene, kit, LOOK), friends = createHeartFriends(THREE, scene, kit, river, { sound }), boat = createBoat(THREE, scene);
  const wall = scene.getObjectByName('Heart wall');
  const pipo = createPipo(THREE, scene, kit, { sound }), splash = createSplash(THREE, scene, { name: 'Spray', tint: 0xff9a8a }), sparkles = createSparkles(THREE, scene, { count: 60 });

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createHeartFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let next = 0, now = TRICKS.order[0], time = 0, run = 0, valves = 1;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  function calm() { splash.hide(); river.churn = 0; valves = 1; }
  /** The boat on the river at (x, z), `hop` above it, with Pipo aboard. */
  function sail({ x = 0, z = 0, hop = 0, turn = 0, roll = 0, ...channels } = {}) {
    const y = river.at(x, z) + hop + .14 * beatAt(time);
    boat.place(x, y, z, turn, roll);
    pipo.set({ ...L.pipo, soft: 1, gold: 1, ...channels, yaw: L.pipo.yaw + turn + (channels.yaw ?? 0), roll, x, z, y: y + L.deck });
  }

  /** Returns how fast the cells go round. */
  function opening(t) {
    const cheer = hold(t, S.cheer, .7), u = part(t, S.sail), k = smooth(u), pumping = S.beats.reduce((sum, at) => sum + hold(t, [at, at + 1.4], .5), 0);
    valves = smooth(part(t, [S.valves[0], S.valves[0] + 1])); river.churn = .7 * pumping;
    const [fx, fz] = L.from, turned = smooth(part(t, [4, 5.8]));
    splash.hide();
    sail({ x: lerp(fx, 0, k), z: lerp(fz, 0, k), hop: S.beats.reduce((sum, at) => sum + arc(part(t, [at, at + 1.3]), .9), 0), yaw: (Math.atan2(-fx, -fz) - L.pipo.yaw) * (1 - turned), left: Math.max(cheer, .8 * pumping), right: Math.max(cheer, .8 * pumping), open: Math.max(cheer, pumping), glow: .3 * pumping });
    if (passed(S.sail[0])) sound('roll');
    for (const at of [.2, 2.6, ...S.beats]) if (passed(at)) sound('thump');
    if (passed(S.valves[0])) sound('valve');
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.8, 0, 0xffe07a); }
    return .5 + .9 * pumping;
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return .5; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7);
    let speed = .5;
    if (now === 'pump') { // a big beat throws the boat up
      let hop = 0, dip = 0, air = 0;
      for (const at of I.jumps) { hop += arc(part(n, [at, at + 1.6]), 2.2); dip += hold(n, [at - .35, at - .15], .2) + hold(n, [at + 1.65, at + 1.8], .2); air += hold(n, [at, at + 1.3], .55); }
      splash.hide();
      for (const at of I.jumps) if (n > at + 1.5 && n < at + 2.7) splash.show(Math.min(1, (n - at - 1.5) * 5, (at + 2.7 - n) * 2), (n - at - 1.5) * .9, [0, .7, 0]);
      sail({ hop: hop - .16 * Math.min(1, dip), squash: .14 * Math.min(1, dip) - .06 * air, left: Math.max(cheer, air), right: Math.max(cheer, air), open: Math.max(cheer, air) });
      for (const at of I.jumps) { if (trick.passed(at - .1)) sound('thump'); if (trick.passed(at + 1.6)) sound('splash'); }
    } else if (now === 'whirl') { // round the room
      const whirl = hold(n, I.round, 1.2), a = TAU * smooth(part(n, I.round));
      river.churn = whirl; speed += 2.5 * whirl;
      sail({ x: 2.4 * Math.sin(a) * whirl, z: 2.4 * (1 - Math.cos(a)) * .6 * whirl, turn: a, roll: -.15 * whirl, left: Math.max(cheer, whirl), right: Math.max(cheer, whirl), open: Math.max(cheer, whirl) });
      if (trick.passed(I.round[0])) sound('roll');
      if (trick.passed(3.2)) sound('valve');
    } else { // boom-boom, a dance
      const dance = hold(n, I.dance, .7), beat = beatAt(n);
      lights.sun.intensity = 1.35 + .6 * dance * beat; speed += dance;
      sail({ step: dance, hop: .55 * dance * beat, squash: .14 * dance * beat, yaw: .6 * dance * Math.sin((n - I.dance[0]) * TAU / 2.4), left: Math.max(cheer, dance * (.8 + .08 * beat)), right: Math.max(cheer, dance * (.8 + .08 * beat)), open: Math.max(cheer, dance) });
      for (let at = 1.2; at < 6; at += 1.2) if (trick.passed(at)) { sound('thump'); sparkle(0, 2.2, 0, 0xffc0c0, 6); }
    }
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.8, .2, 0xffe07a); }
    return speed;
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step);
    time += step; river.update(step);
    let speed = .5;
    if (film.playing) speed = opening(t);
    else { calm(); lights.sun.intensity = 1.35; sail(); if (trick.update(step) >= 0 && trick.active) speed = work(trick.t); }
    run += speed * step;
    wall.scale.setScalar(1 - .025 * beatAt(time));
    friends.hold(valves, run);
    passed = () => false;
    for (const thing of [pipo, friends, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [trick, river, pipo, friends]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; time = run = 0; calm(); valves = 0; lights.sun.intensity = 1.35; update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.heart, tapTargets: [
    { ...targetOf(pipo), cinematic: story.cinematic, onTap: story.onTap },
    ...friends.targets.map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
