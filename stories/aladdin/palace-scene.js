import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { aladdinPose } from './camera.js';
import { createCharacter } from './cast.js';
import { createCrowd } from './crowd.js';
import { createGenie } from './genie.js';
import { createLamp } from './lamp.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createNewPalace, createPaintBalls, createThrone, createTinyPalace } from './new-palace.js';
import { createNightHill, hillGround } from './night-hill.js';
import { addSky } from './sky.js';

// Scene 7, "A Palace in One Night": on a hill above the city Aladdin wishes for a new home. The
// genie claps, and the palace flies together piece by piece while the night turns into morning.
// Every tap on Aladdin is the next surprise: a tiny palace full of fireworks opens over his
// hands, balls of paint give the domes new colours, and a throne builds itself under him.
export const PALACE_LAYOUT = Object.freeze({ aladdin: Object.freeze({ x: 0, z: 0, yaw: .1 }), mother: Object.freeze({ x: -2, z: -.25, yaw: .4 }), lamp: Object.freeze([1.35, 0, -.55]), genie: Object.freeze({ hips: Object.freeze([2.4, 1.75, -1.7]), yaw: -.4 }) });
const L = PALACE_LAYOUT, SPOUT = Object.freeze([L.lamp[0] + .16, .26, L.lamp[2] - .31]), AWAY = 2.9;
export const PALACE_STEPS = Object.freeze({ wish: [.5, 2], bow: [1.5, 2.5], turn: 2.1, spell: [2.6, 4.2], build: [2.9, 9.6], gasp: [4.4, 6.2], look: [3.2, 8.8], dawn: [8, 11.2], back: 9.3, cheer: [10.1, 11.8], clap: [9.9, 12], laugh: [10.4, 12], hello: [12.1, 13], settle: 13.8 });
const S = PALACE_STEPS, close = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) < r;
export const palaceGround = (x, z) => (close(x, z, [L.genie.hips[0], L.genie.hips[2]], 1.4) ? 5 : close(x, z, [L.mother.x, L.mother.z], .8) ? 2.1 : hillGround(x, z));
export const PALACE_POSE = aladdinPose([L.aladdin.x, L.aladdin.z], { position: Object.freeze([.5, 2.6, 6]), target: Object.freeze([0, 1.9, 0]), orbitGround: palaceGround });
export const PALACE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 1.7, 0], angle: .35, distance: 7.6, height: .7 }, // the three of them under the stars
    { t: 1.9, look: [.4, 1.8, -.4], angle: .1, distance: 6.4, height: .6 }, // his wish
    { t: 4.4, look: [0, 4.4, -12], angle: -.12, distance: 19, height: .4 }, // the walls rise
    { t: 7.8, look: [0, 5.4, -13], angle: .12, distance: 21, height: .2 }, // domes and flags
    { t: 10, look: [0, 5.4, -13], angle: .02, distance: 21, height: .2 }, // sunrise
    { t: 12, look: [0, 2.1, -.5], angle: -.05, distance: 7.4, height: .3 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['tiny', 'paint', 'throne']),
  tiny: Object.freeze({ end: 8.6, hands: [.1, 7.4], grow: [.4, 2], open: [2.3, 3], burst: [2.8, 6], shut: [6, 6.7], away: [6.8, 7.8] }),
  paint: Object.freeze({ end: 9, throws: Object.freeze([Object.freeze([1.1, 2.7]), Object.freeze([3.2, 4.8]), Object.freeze([5.3, 6.9])]), cheer: [7, 8.2] }),
  throne: Object.freeze({ end: 9, sit: [.9, 7.1], build: [.3, 3.1], wave: [3.4, 5.2], cheer: [5.5, 6.7], away: [6.8, 8.4] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  tiny: view(8.8, { t: 2, look: [0, 2.7, 0], angle: .12, distance: 7.2, height: -.3 }, { t: 5.6, look: [0, 3, 0], angle: -.12, distance: 7.6, height: -.4 }),
  paint: view(9.2, { t: 1.2, look: [0, 4.6, -10], angle: .06, distance: 16.5, height: 0 }, { t: 7, look: [0, 4.6, -10], angle: -.06, distance: 16.5, height: 0 }),
  throne: view(9.2, { t: 1.8, look: [0, 1.9, 0], angle: .3, distance: 6.4, height: .7 }, { t: 6.4, look: [0, 1.9, 0], angle: -.2, distance: 6.4, height: .5 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createPalaceScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'new-palace'), ...PALACE_POSE, renderScene: scene, intro: PALACE_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const lights = setupSceneLighting(THREE, scene, { sky: 0x2a2c70, fog: [52, 135], fogColor: 0x4a4488, hemisphere: [0xb8b8f8, 0x504880, 1.75], sun: { color: 0xc8d4ff, intensity: 1.35, position: [-4, 9, 9] } });
  const sky = addSky(THREE, scene, { top: 0x5a9ce8, mid: 0xf4b8c8, horizon: 0xffd090, clouds: { color: 0xf4d8e4, emissive: 0x302840 } });
  const sound = createStorySound(audio), hill = createNightHill(THREE, scene, kit, lights, { sound }), palace = createNewPalace(THREE, scene, kit, { sound }), person = who => createCharacter(THREE, scene, kit, who, { ...L[who], sound }), hero = person('aladdin'), mother = person('mother'), genie = createGenie(THREE, scene, kit, { sound });
  const lamp = createLamp(THREE, scene, kit), tiny = createTinyPalace(THREE, scene, kit), paint = createPaintBalls(THREE, scene), throne = createThrone(THREE, scene); lamp.scale.setScalar(.62); lamp.position.set(...L.lamp); lamp.rotation.y = 1.09;
  Object.assign(genie, { hips: [...L.genie.hips], yaw: L.genie.yaw, spout: SPOUT });
  const sparkles = createSparkles(THREE, scene, { count: 100, name: 'Palace sparkles' }), spot = new THREE.Vector3(), sparkle = (x, y, z, tint, amount = 16, size = .12) => sparkles.emit(spot.set(x, y, z), { amount, spread: 1, speed: .9, size, life: 1.3, tint });
  const together = createCrowd([mother]), { ask } = together; let heading = 0, hers = 0, next = 0, now = TRICKS.order[0];

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !hero.busy && !mother.busy, onSettle: rest });
  const trick = createActionClock(Math.max(...TRICKS.order.map(name => TRICKS[name].end)), { onEnd: rest });
  const ready = () => clock.settled && !trick.active && !hero.busy;
  function hide() { tiny.show(0, 0, 0, 0); paint.hide(); throne.show(0, 0); for (const name of Object.keys(genie.pose)) genie.pose[name] = 0; }
  /** After the opening: the palace stands in the morning sun. */
  function rest() { resetTravel(hero.travel); resetTravel(mother.travel); hide(); genie.yaw = L.genie.yaw; palace.built = hill.day = 1; }

  function opening(t, dt) {
    const T = hero.travel, M = mother.travel, P = genie.pose, away = t > S.turn && t < S.back;
    heading = t < .05 ? L.aladdin.yaw : turnToward(heading, away ? AWAY : t < S.turn ? .9 : L.aladdin.yaw, dt, 3.2); hers = t < .05 ? L.mother.yaw : turnToward(hers, away ? AWAY - .2 : L.mother.yaw, dt, 2.8); genie.yaw = t < .05 ? L.genie.yaw : turnToward(genie.yaw, away ? -2.8 : L.genie.yaw, dt, 2.6);
    Object.assign(T, { weight: 1, x: L.aladdin.x, z: L.aladdin.z, yaw: heading, spell: .8 * hold(t, S.wish, .6), lookUp: .6 * hold(t, S.look, .7), cheer: hold(t, S.cheer, .7), wave: hold(t, S.hello, .69) });
    Object.assign(M, { weight: 1, x: L.mother.x, z: L.mother.z, yaw: hers, lookUp: .5 * hold(t, S.look, .7), call: .9 * hold(t, S.gasp, .6), clap: hold(t, S.clap, .69) });
    P.bow = hold(t, S.bow, .5); P.cheer = hold(t, S.spell, .6); P.offer = hold(t, [S.spell[1], S.build[1] - .6], .6); P.laugh = hold(t, S.laugh, .6); palace.built = part(t, S.build); hill.day = smooth(part(t, S.dawn));
    if (clock.passed(.3)) sound('hello');
    if (clock.passed(S.bow[0])) sound('hoho');
    if (clock.passed(S.spell[0])) { sound('genie'); sparkle(2.2, 3.6, -1.6, 0xd8a0ff, 26); }
    for (let i = 0; i < palace.count; i++) if (clock.passed(S.build[0] + (S.build[1] - S.build[0]) * palace.landed(i))) sound(i % 2 ? 'place' : 'build');
    if (clock.passed(S.gasp[0] + .2)) sound('gasp');
    if (clock.passed(S.dawn[0] + .5)) sound('sunrise');
    if (clock.passed(S.build[1])) sparkle(0, 13, -16, 0xffe07a, 30, .4);
    if (clock.passed(S.cheer[0])) sound('cheer');
    if (clock.passed(S.hello[0])) sound('hello');
  }

  function perform(n, dt) {
    const I = TRICKS[now], T = hero.travel, P = genie.pose, home = L.aladdin; if (n >= I.end) { trick.stop(); return; }
    heading = turnToward(heading, home.yaw, dt, 3); Object.assign(T, { weight: 1, x: home.x, z: home.z, yaw: heading });
    if (now === 'tiny') {
      const size = (.25 + .85 * smooth(span(n, I.grow))) * smooth(span(n, [I.grow[0], I.grow[0] + .4])) * (1 - smooth(span(n, I.away)));
      T.toss = hold(n, I.hands, .7); T.lookUp = .4 * hold(n, [1, 6.4], .7); tiny.show(size, smooth(span(n, I.open)) * (1 - smooth(span(n, I.shut))), 2.75 + .05 * Math.sin(n * 2), n, part(n, I.burst)); P.cheer = hold(n, [3, 5.6], .6); ask(mother, 'clap', hold(n, [3, 6], .7));
      if (trick.passed(I.grow[0])) sound('rise');
      if (trick.passed(I.open[0])) sound('chest');
      if (trick.passed(I.burst[0] + .2)) sound('fireworks');
      if (trick.passed(I.away[0])) sound('shrink');
    } else if (now === 'paint') {
      I.throws.forEach((window, i) => { const u = part(n, window), side = i % 2 ? 1 : -1; if (u > 0 && u < 1) paint.show(i, u, [side * .5, 2.6, -.2], palace.marks[i]); if (trick.passed(window[0])) sound('throw'); if (trick.passed(window[0] + (window[1] - window[0]) * .8)) { palace.scheme = i + 1; sound('paint'); sparkle(...palace.marks[i], [0xff9ab8, 0xc8f07a, 0xffe07a][i], 30, .4); } });
      if (n > I.throws[2][1]) paint.hide();
      T.cheer = Math.max(...I.throws.map(([from]) => hold(n, [from - .75, from + .15], .7)), hold(n, I.cheer, .69)); P.laugh = hold(n, [2.6, 4], .6); P.cheer = hold(n, [6.8, 8], .6); ask(mother, 'clap', hold(n, [2.6, 7.8], .7));
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else {
      const built = part(n, I.build) * (1 - part(n, I.away)); throne.show(built, n); T.sit = hold(n, I.sit, .7); T.wave = hold(n, I.wave, .69); T.cheer = hold(n, I.cheer, .6); P.bow = hold(n, [3.2, 5], .6); ask(mother, 'clap', hold(n, [3.3, 6.6], .7));
      if (trick.passed(I.build[0])) sound('throne');
      if (trick.passed(I.build[1])) { sound('fanfare'); sparkle(0, 3.4, -.5, 0xffe07a, 26); }
      if (trick.passed(I.cheer[0])) sound('cheer');
      if (trick.passed(I.away[0])) sound('throne');
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step); else { const n = trick.update(step); if (trick.active) perform(n, step); together.join(step); }
    for (const thing of [hero, mother, genie, hill, palace, sky, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, hero, mother, genie, hill, palace, sky]) thing.reset();
    together.reset(); sparkles.clear(); heading = L.aladdin.yaw; hers = L.mother.yaw; next = 0; now = TRICKS.order[0]; hide(); genie.grow = 1; genie.yaw = L.genie.yaw; update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC['new-palace'], tapTargets: [
    { ...targetOf(hero), cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
      onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.aladdin.yaw; trick.start(); } },
    ...[mother, genie, palace, ...hill.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
