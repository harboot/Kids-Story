import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts, mergeRigidParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { arrive, planArrival, spring } from './arrival.js';
import { createRiauFilm } from './riau-watch.js';
import { createStorySound } from './audio.js';
import { DOOR, createDoor, doorPoint } from './door.js';
import { createJalur } from './jalur.js';
import { createKuantan, riverGround } from './kuantan.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createKit } from './props.js';

// Scene 9, "Riau: Pacu Jalur": four long boats race down the Kuantan River, dozens of paddles
// flashing, a child dancing at each bow. The camera travels with the red boat while forest and
// cheering crowds slide past on both banks.
const at = (x, z, yaw) => Object.freeze({ x, z, yaw });
/** Where the child in red dances, at the bow of the red boat: the camera's centre, and everybody looks there. */
export const RIAU_DANCER = Object.freeze([6.55, 1.5, -2.6]);
const facing = (x, z) => at(x, z, Math.atan2(RIAU_DANCER[0] - x, RIAU_DANCER[2] - z));
export const RIAU_LAYOUT = Object.freeze({
  nara: facing(4, 1.4), bimo: facing(5.5, 1.7), door: at(-4.4, 2.4, .75),
  boatman: facing(-5.3, 3.7), aunt: facing(-1.4, 3.6), puti: facing(0, 3.8),
  // The four boats: how far along each one's middle is.
  red: at(-3, -2.6, 0), yellow: at(-5.5, -7.8, 0), blue: at(-6.5, -12.8, 0), green: at(-7.5, 8.2, 0),
});
const L = RIAU_LAYOUT, BOW = 9.55;
export const riauGround = (x, z) => {
  if (Math.hypot(x - L.door.x, z - L.door.z) < 1.15) return DOOR.top;
  if ((z > -14 && z < -1.2 || z > 6.9 && z < 9.5) && x > -19 && x < 13) return 2.3; // the boats and their crews
  for (const id of ['nara', 'bimo', 'boatman', 'aunt', 'puti']) if (Math.hypot(x - L[id].x, z - L[id].z) < .6) return 2.3;
  return riverGround(x, z);
};
export const RIAU_POSE = Object.freeze({ position: Object.freeze([16, 4, -.2]), target: RIAU_DANCER, lookUpLimit: 55, orbitGround: riauGround });
export const RIAU_STEPS = Object.freeze({
  door: [.3, 1.2], open: [1.3, 4], nara: planArrival(L.door, L.nara, 1.4, 3, [[-2.4, 0, 2], [1, 0, 1.5]]), bimo: planArrival(L.door, L.bimo, 2, 3.8, [[-2.4, 0, 2], [0, 0, 2.6], [3, 0, 2.6]]),
  look: [4, 6], surge: [8.4, 12.4], medal: [12.6, 13.3], settle: 14,
});
const S = RIAU_STEPS;
export const RIAU_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-2.8, 1.6, 2], angle: .5, distance: 9, height: 2.8 }, // the door on the raft
    { t: 3, look: [1.4, 1.4, 1.6], angle: .3, distance: 9.6, height: 2.8 },
    { t: 5.4, look: [6, 1.4, -2.6], angle: 1.15, distance: 9, height: 1.8 }, // the dancer, both banks behind
    { t: 8.2, look: [3, 1, -2.6], angle: .5, distance: 9.4, height: 2.6 },
    { t: 10.6, look: [-4, .8, -3], angle: .12, distance: 13, height: 3.4 }, // all those paddles
    { t: 12.8, look: RIAU_DANCER, angle: 1.322, distance: 9.75, height: 2.5 },
  ],
});
const shot = (duration, keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const RIAU_STORIES = Object.freeze({
  dance: Object.freeze({ end: 9, plan: shot(9.2, [{ t: 1.8, look: [6.4, 1.4, -2.6], angle: .9, distance: 6.4, height: 1.2 }, { t: 7, look: [6.4, 1.4, -2.6], angle: .35, distance: 6.4, height: 1.2 }]) }),
  long: Object.freeze({ end: 9, plan: shot(9.2, [{ t: 1.8, look: [5.4, 1, -2.6], angle: .12, distance: 8.4, height: 2.6 }, { t: 7, look: [-11, 1, -2.6], angle: -.12, distance: 8.4, height: 2.6 }]) }),
  win: Object.freeze({ end: 9, plan: shot(9.2, [{ t: 1.8, look: [-1, 1, -5], angle: .75, distance: 16, height: 5.4 }, { t: 7, look: [3, 1, -4], angle: .5, distance: 15, height: 4.6 }]) }),
});
export const BIMO_JOGET = Object.freeze({ end: 4 });

export function createRiauScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'riau'), ...RIAU_POSE, renderScene: scene });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  setupSceneLighting(THREE, scene, { sky: 0xe0f0f4, fog: [42, 120], fogColor: 0xd4e6e4, hemisphere: [0xffffff, 0x8a8a58, 2.1], sun: { color: 0xfff0c8, intensity: 2.2, position: [8, 12, 9] } });
  const river = createKuantan(THREE, scene, kit, { sound });
  const red = createJalur(THREE, scene, kit, { id: 'jalur-red', name: 'Red jalur', x: L.red.x, z: L.red.z, sound });
  const yellow = createJalur(THREE, scene, kit, { id: 'jalur-yellow', name: 'Yellow jalur', x: L.yellow.x, z: L.yellow.z, shirt: 0xd8402e, bandana: 0xd8302e, paint: 0x2a7a4a, outfit: 0xf2a02a, sound });
  const blue = createJalur(THREE, scene, kit, { id: 'jalur-blue', name: 'Blue jalur', x: L.blue.x, z: L.blue.z, bandana: 0x2a7ac0, paint: 0x2a6ab0, outfit: 0x2a6ab0, sound });
  const green = createJalur(THREE, scene, kit, { id: 'jalur-green', name: 'Green jalur', x: L.green.x, z: L.green.z, shirt: 0x2f8a5a, bandana: 0xfaf4e4, paint: 0x2f8a5a, outfit: 0x2f8a5a, sound });
  const boats = [red, yellow, blue, green];
  /** How hard every crew paddles. */
  const paddle = row => { for (const boat of boats) boat.row = row; };
  const person = (id, spot, options) => createPerson(THREE, scene, kit, id, { ...L[spot], id: spot, sound, ...options });
  const nara = person('nara', 'nara'), bimo = person('bimo', 'bimo', { cue: 'giggle' }), boatman = person('riauboatman', 'boatman'), aunt = person('riauaunt', 'aunt'), puti = person('puti', 'puti');
  const watchers = [boatman, aunt, puti], everyone = [nara, bimo, ...watchers];
  const door = createDoor(THREE, scene, kit, { id: 'door', name: 'Magic door', ...L.door, sign: 'sun', lit: 9, sound });
  const sparkles = createSparkles(THREE, scene, { count: 90, fog: false }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1.3, tint });
  const glow = (y, tint, amount) => { const [x, , z] = doorPoint(L.door, .35); sparkle(x, y, z, tint, amount); };

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createRiauFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const stories = Object.entries(RIAU_STORIES).map(([id, story]) => ({ id, ...story, clock: createActionClock(story.end, { onEnd: calm }) })), call = createActionClock(BIMO_JOGET.end, { onEnd: calm });
  const busy = () => call.active || stories.some(story => story.clock.active);
  // Nara's taps take turns: the dancer's moves, a ride down the whole boat, and the finish.
  let next = 0;
  const free = () => !film.playing && !busy() && !nara.busy;
  const naraTap = { cinematic: () => (free() ? stories[next].plan : null), onTap() { if (!free()) { nara.onTap(); return; } stories[next].clock.start(); next = (next + 1) % stories.length; } };
  const bimoTap = createStoryTap({ ready: () => !film.playing && !busy() && !bimo.busy, playing: () => call.active, start: () => call.start(), react: () => bimo.onTap() });
  const heading = new Map();
  const unfold = (t, times) => Math.max(0, Math.min(1, span(t, times)));
  const cues = (list, passed) => { for (const [time, cue] of list) if (passed(time)) sound(cue); };
  /** How far the yellow boat is ahead of its usual place; the outer two follow a little. */
  const lead = ahead => { yellow.object.position.x = L.yellow.x + ahead; blue.object.position.x = L.blue.x + ahead * .6; green.object.position.x = L.green.x + ahead * .35; };
  /** The dancer keeps one move, or takes turns again. */
  const dance = move => { for (const boat of boats) { boat.dancer.still = Boolean(move); if (move) boat.dancer.move = move; else if (boat.dancer.move === 'bow') boat.dancer.move = 'wave'; } };

  function calm() {
    for (const who of everyone) resetTravel(who.travel);
    for (const who of [nara, bimo]) { who.object.visible = true; heading.set(who, L[who.id].yaw); }
    door.grow = door.fresh = 1; lead(0); paddle(.6); river.speed = 1; dance(null);
  }
  function opening(t, dt) {
    door.grow = spring(t, S.door, .12); door.open = hold(t, S.open, .5); door.fresh = spring(t, S.medal, .8);
    for (const [who, plan] of [[nara, S.nara], [bimo, S.bimo]]) { arrive(who, plan, t, dt, heading); if (passed(plan.from + .05)) { sound('pop'); glow(1.5, 0xffd0f0, 16); } }
    const surge = hold(t, S.surge, 1); paddle(.6 + .4 * surge); river.speed = 1 + .5 * surge;
    // Keep the original long acceleration, then ease back before the film ends.
    // The last story second spans over six film seconds, so no abrupt jump.
    lead(2.5 * smooth((t - 6) / 2.5) * (1 - smooth((t - 13) / (S.settle - 13))));
    for (const who of [nara, bimo]) { who.travel.gaze = .3 * hold(t, S.look, .6); who.travel.cheer = hold(t, [9, 11.4], .6); } bimo.travel.point = hold(t, [4.4, 6], .5); nara.travel.clap = hold(t, [6.4, 8.4], .5);
    boatman.travel.wave = hold(t, [2.6, 4.6], .6); aunt.travel.cheer = hold(t, [8.6, 11], .7); puti.travel.hop = hold(t, [5.4, 9], .6);
    cues([[S.door[0] + .2, 'shimmer'], [S.open[0], 'door'], [S.nara.from + .2, 'steps'], [S.look[0], 'gendang'], [S.look[0] + 1.6, 'splash'], [S.surge[0], 'gendang'], [S.surge[0] + 1.4, 'splash'], [S.surge[0] + 2.8, 'gendang'], [S.surge[1], 'cheer'], [S.medal[0] + .2, 'cheer']], passed);
    if (passed(S.door[0] + .2)) glow(1.4, 0xffd0f0, 26); if (passed(S.medal[0] + .2)) glow(2.1, 0xffe08a, 24);
  }
  function play(dt) {
    for (const { clock: one } of stories) one.update(dt);
    const b = call.update(dt), story = stories.find(one => one.clock.active); // every clock first: an ending one calms everybody
    if (story) {
      const { id, clock: { t, passed } } = story;
      if (id === 'dance') {
        dance(t < 2 ? 'roll' : t < 3.6 ? 'point' : t < 5.2 ? 'salute' : t < 6.8 ? 'sky' : 'wings');
        for (const who of [nara, bimo]) who.travel.clap = hold(t, [1.4, 7.6], .6); puti.travel.hop = hold(t, [2, 7], .6); aunt.travel.wave = hold(t, [3, 7], .6);
        cues([[.4, 'gendang'], [2, 'giggle'], [3.6, 'gendang'], [5.2, 'cheer'], [6.8, 'gendang']], passed);
      } else if (id === 'long') {
        red.row = .6 + .4 * hold(t, [1, 7.6], .6);
        nara.travel.point = hold(t, [1.4, 4.4], .5); bimo.travel.gasp = hold(t, [3, 5], .5); boatman.travel.point = hold(t, [1, 5], .6);
        cues([[.4, 'splash'], [1.6, 'gendang'], [3, 'splash'], [4.4, 'gendang'], [5.8, 'splash'], [7.2, 'gendang']], passed);
      } else {
        // Yellow darts ahead, then the red crew digs in and wins; its dancer bows in thanks.
        const surge = hold(t, [.8, 7.6], .8); paddle(.6 + .4 * surge); river.speed = 1 + .6 * surge;
        lead(t < 3.4 ? 5 * smooth(unfold(t, [.4, 3.4])) : 5 - 7.5 * smooth(unfold(t, [3.4, 6])) + 2.5 * smooth(unfold(t, [7.4, 9])));
        if (t > 6 && t < 8.2) { red.dancer.still = true; red.dancer.move = 'bow'; for (const boat of boats) if (boat !== red) boat.dancer.still = false; } else dance(null);
        for (const who of [nara, bimo]) who.travel.cheer = hold(t, [3.6, 7.6], .6); for (const who of watchers) who.travel.cheer = hold(t, [4.4, 8], .7); bimo.travel.hop = .6 * hold(t, [5.4, 7.6], .5);
        cues([[.4, 'gendang'], [1.6, 'splash'], [3.4, 'gendang'], [4.6, 'splash'], [6, 'cheer'], [7.2, 'cheer']], passed);
      }
    }
    if (!call.active) return;
    bimo.travel.wave = hold(b, [.2, 1.6], .5); bimo.travel.hop = .6 * hold(b, [1.2, 2.8], .4); bimo.travel.cheer = hold(b, [2.4, 3.4], .5); nara.travel.clap = hold(b, [.6, 3.4], .5); puti.travel.hop = hold(b, [1, 3], .5);
    cues([[.2, 'gendang'], [1.5, 'giggle'], [2.6, 'gendang']], call.passed);
  }
  function update(dt) {
    const step = dt > 0 ? dt : 0;
    door.open = 0;
    const t = film.playing ? storyTime : (elapsed += step);
    if (!film.playing) play(step); else opening(t, step);
    river.update(reducedMotion() ? step * .3 : step);
    passed = () => false;
    for (const thing of [...everyone, ...boats, door, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [ ...stories.map(story => story.clock), call, bimoTap, ...everyone, ...boats, door, river]) thing.reset();
    sparkles.clear(); next = 0; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  for (const { object } of [...everyone, ...boats, door, ...river.targets]) mergeColoredParts(THREE, object);
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.riau, tapTargets: [
    { ...targetOf(nara), ...naraTap }, { ...targetOf(bimo), onTap: bimoTap.onTap },
    ...[...watchers, ...boats, door, ...river.targets].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
