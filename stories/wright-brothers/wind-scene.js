import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts, mergeRigidParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { brothersPose } from './camera.js';
import { createDot } from './dot.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createKit } from './props.js';
import { BEST, TUNNEL, WINGS, createWindTunnel } from './tunnel.js';
import { ROOM, STOOL_TOP, createWorkshop, workshopGround } from './workshop.js';

// Scene 6, "Wind in a Box": an autumn evening in 1901. The brothers look down through the glass
// while the fan blows on one tiny wing after another; the needle shows how well each does,
// and the long, narrow one wins. Every other tap on the tunnel tries the next wing.
const at = (x, z, yaw) => Object.freeze({ x, z, yaw });
export const WIND_LAYOUT = Object.freeze({
  wilbur: at(-.95, -.95, .12), orville: at(.75, -.95, -.12), charlie: at(-3.1, -2.05, -1.9), katharine: at(3.5, 1.55, -1.15), newsboy: at(2.45, -3.3, -.35), girl: at(3.45, -3.2, -.5),
});
const L = WIND_LAYOUT;
/** When the fan blows (`tests`) on wing 0, 1 and 2, and when they change the wing (`swaps`). */
export const WIND_STEPS = Object.freeze({ tests: [[1.5, 4.1], [6.1, 7.7], [9.7, 12]], swaps: [[4.5, 6.1], [8.1, 9.7]], cheer: [10.8, 12.4], settle: 13.8 });
const S = WIND_STEPS;
export const windGround = (x, z) => Math.max(workshopGround(x, z), ...Object.entries(L).map(([id, spot]) => (Math.hypot(x - spot.x, z - spot.z) < .6 ? ['newsboy', 'girl'].includes(id) ? 1.8 : 2.4 : 0)));
export const WIND_POSE = brothersPose([.15, 1.6, .2], { orbitGround: windGround, turnLimit: .75 });
export const WIND_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-2.1, 2.2, -.8], angle: -.14, distance: 5, height: .7 }, // the engine, the belts and the fan
    { t: 2.6, look: [-.1, 1.5, .2], angle: .1, distance: 3.6, height: .8 }, // wind on a tiny wing
    { t: 5.2, look: [0, 1.6, .2], angle: -.08, distance: 4, height: 1.1 }, // the next one
    { t: 7.6, look: [1.2, 1.5, .2], angle: .1, distance: 4.4, height: .8 }, // hold on, Dot!
    { t: 10.2, look: [.1, 1.55, .2], angle: -.05, distance: 3.5, height: .75 }, // this one is best
    { t: 12.2, look: [.15, 1.7, .1], angle: .05, distance: 4.9, height: 1.3 },
  ],
});
export const TRIAL = Object.freeze({ swap: [.3, 1.9], test: [2.1, 4.6], end: 5.8 });
export const TRIAL_CINEMATIC = Object.freeze({ duration: 6, fromPose: true, absolute: true,
  keys: [{ t: 1.6, look: [0, 1.55, .2], angle: .06, distance: 3.7, height: .9 }, { t: 4.2, look: [.15, 1.5, .2], angle: -.08, distance: 3.7, height: .8 }] });

export function createWindScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'wind'), ...WIND_POSE, renderScene: scene, intro: WIND_INTRO });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  setupSceneLighting(THREE, scene, { sky: 0x4a3a5e, fog: [40, 110], fogColor: 0x9a6a68, hemisphere: [0xfff0da, 0x8a6a50, 1.95], sun: { color: 0xffdcae, intensity: 1.4, position: [3, 7, 9] } });
  const lamplight = new THREE.PointLight(0xffd698, 14, 12, 1.5); lamplight.name = 'Lamplight'; lamplight.position.set(.1, 3.5, 1.1); scene.add(lamplight);
  const room = createWorkshop(THREE, scene, kit, { sound }), tunnel = createWindTunnel(THREE, scene, kit, { sound });
  const person = (who, look = who) => createPerson(THREE, scene, kit, look, { ...L[who], id: who, sound });
  const wilbur = person('wilbur', 'inventor'), orville = person('orville', 'tester'), charlie = person('charlie'), katharine = person('katharine', 'teacher'), newsboy = person('newsboy'), girl = person('girl');
  const everyone = [wilbur, orville, charlie, katharine, newsboy, girl]; tray(THREE, kit, katharine);
  const dot = createDot(THREE, scene, kit, { x: ROOM.stool[0], y: STOOL_TOP, z: ROOM.stool[1], yaw: -.75, sound });
  const sparkles = createSparkles(THREE, scene, { count: 60 }), point = { x: 0, y: 0, z: 0 };
  const sparkle = ([x, y, z], tint, amount = 12) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: .8, tint }), stand = [TUNNEL.stand[0], 1.5, TUNNEL.z];

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => everyone.every(who => !who.busy) || reducedMotion(), onSettle: calm });
  const trial = createActionClock(TRIAL.end, { onEnd: finish });
  const story = createStoryTap({ plan: TRIAL_CINEMATIC, ready: () => clock.settled && !trial.active, playing: () => trial.active, start: () => trial.start(), react: () => tunnel.onTap() });
  let now = 0, time = 0;
  const next = () => (now + 1) % WINGS.length;

  function rest() { for (const who of everyone) resetTravel(who.travel); for (const who of [wilbur, orville]) who.travel.lean = .45; katharine.travel.carry = .8; }
  function calm() { rest(); tunnel.lid = 0; tunnel.wind = clock.settled ? .3 : 0; if (clock.settled) show(BEST); }
  function finish() { show(next()); rest(); tunnel.lid = 0; tunnel.wind = .3; }
  function show(i) { now = i; WINGS.forEach((_, j) => tunnel.put(j, j === i ? 1 : 0)); tunnel.current = i; }
  /** The old wing goes back to the tray in the first half of `u`, the new one comes in the second. */
  function swap(u, from, to) {
    tunnel.lid = hold(u, [0, .66], .3);
    if (u <= 0 || u >= 1) return;
    tunnel.put(from, 1 - Math.max(0, Math.min(1, span(u, [.16, .5])))); tunnel.put(to, Math.max(0, Math.min(1, span(u, [.5, .84])))); tunnel.current = u < .5 ? from : to;
    orville.travel.reach = hold(u, [.04, .62], .33);
  }
  /** How everybody takes it, `n` seconds into a test of wing `i`. */
  function watch(n, window, i) {
    const good = WINGS[i].lift > .7, late = hold(n, [window[0] + 1.1, window[1]], .7);
    wilbur.travel.think = good ? 0 : late; orville.travel.cheer = i === BEST ? late : 0; wilbur.travel.hop = i === BEST ? late * .5 : 0; katharine.travel.gaze = 0; newsboy.travel.hop = girl.travel.clap = good ? late : 0; charlie.travel.wave = i === BEST ? late : 0;
  }

  function opening(t) {
    rest(); const blow = Math.max(...S.tests.map(window => hold(t, window, .6))); tunnel.wind = Math.max(.08, blow);
    if (t < S.swaps[0][0]) show(0); else if (t < S.swaps[0][1]) swap(span(t, S.swaps[0]), 0, 1); else if (t < S.swaps[1][0]) { show(1); tunnel.lid = 0; } else if (t < S.swaps[1][1]) swap(span(t, S.swaps[1]), 1, 2); else { show(2); tunnel.lid = 0; }
    const test = t < S.swaps[0][0] ? 0 : t < S.swaps[1][0] ? 1 : 2; watch(t, test === 2 ? S.cheer : S.tests[test], test);
    if (test === 2) { orville.travel.cheer = hold(t, S.cheer, .7); wilbur.travel.hop = .5 * orville.travel.cheer; }
    charlie.travel.work = hold(t, [.2, 9.8], .7);
    if (clock.passed(.2)) sound('engine');
    if (S.tests.some(([a]) => clock.passed(a))) sound('fan');
    if (S.swaps.some(([a]) => clock.passed(a + .2)) || S.swaps.some(([, b]) => clock.passed(b - .05))) sound('clink');
    if (clock.passed(6.8)) sound('chirp');
    if (clock.passed(S.cheer[0] - .2)) { sound('up'); sparkle(stand, 0xffe07a, 18); }
    if (clock.passed(S.cheer[0] + .6)) sound('giggle');
  }
  function play(n) {
    if (!trial.active) return;
    const to = next(); rest(); if (n < TRIAL.swap[1]) swap(span(n, TRIAL.swap), now, to); else { WINGS.forEach((_, j) => tunnel.put(j, j === to ? 1 : 0)); tunnel.current = to; tunnel.lid = 0; }
    tunnel.wind = Math.max(.3 * (1 - hold(n, [.1, 1.8], .3)), hold(n, TRIAL.test, .6)); if (n > TRIAL.swap[1]) watch(n, TRIAL.test, to);
    if (trial.passed(TRIAL.swap[0] + .2) || trial.passed(TRIAL.swap[1])) sound('clink');
    if (trial.passed(TRIAL.test[0])) sound('fan');
    if (trial.passed(TRIAL.test[0] + 1.3)) { if (WINGS[to].lift > .7) { sound('up'); sparkle(stand, 0xffe07a, to === BEST ? 18 : 8); } else sound('sigh'); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    time += step;
    if (!clock.settled) opening(t); else play(trial.update(step));
    for (const thing of [...everyone, tunnel]) thing.update(step);
    const gale = Math.max(0, tunnel.blowing - .3) / .7; room.update(step, gale, .4 + .6 * tunnel.blowing);
    // The wind out of the box pushes Dot back over her stool.
    dot.fly = gale > .35 ? 1 : 0; dot.object.position.set(ROOM.stool[0] + .5 * gale + .08 * gale * Math.sin(time * 3), STOOL_TOP + .12 * gale, ROOM.stool[1] + .1 * gale * Math.sin(time * 1.7)); dot.object.rotation.z = -.4 * gale; dot.update(step); sparkles.update(step);
  }
  function reset() {
    for (const thing of [clock, trial, story, ...everyone, tunnel, room, dot]) thing.reset();
    sparkles.clear(); time = 0; show(0); calm(); update(0);
  }
  reset();
  for (const who of everyone) mergeColoredParts(THREE, who.object);
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.wind, tapTargets: [
    { ...targetOf(tunnel), cinematic: story.cinematic, onTap: story.onTap },
    ...[...everyone, dot, ...room.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });

/** Katharine's tray with three cups of cocoa and a plate of biscuits. */
function tray(THREE, kit, who) {
  const { mesh, box, round, matte } = kit, k = who.height / 1.82, object = addGroup(THREE, who.body, 'Cocoa tray', 0, 1.13 * k, .46 * k), cup = new THREE.CylinderGeometry(.07, .055, .13, 12);
  mesh(box, matte(0x9a6a3c), 0, 0, 0, .78, .035, .44, object); for (const s of [-1, 1]) mesh(box, matte(0x7a5030), s * .39, .03, 0, .03, .08, .44, object);
  for (const [x, tint] of [[-.26, 0x4a86c0], [-.06, 0xd8584a], [.14, 0x5aa060]]) { mesh(cup, matte(tint), x, .085, -.06, 1, 1, 1, object); mesh(round, matte(0x6a3e28), x, .15, -.06, .058, .012, .058, object); } mesh(new THREE.CylinderGeometry(.13, .1, .02, 14), matte(0xfaf4e8), .24, .03, .1, 1, 1, 1, object); for (const [x, z] of [[.19, .08], [.28, .12], [.24, .05]]) mesh(round, matte(0xd8a050), x, .055, z, .055, .022, .055, object);
}
