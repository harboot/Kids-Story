import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts, mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { journeyPose } from './camera.js';
import { DOOR, createDoor, doorPoint } from './door.js';
import { HIGHLAND, createHighland, highlandGround } from './highland.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createKit } from './props.js';
import { createFollower, samanAt, samanCues } from './saman.js';

// Scene 2, "Aceh: The Saman Dance": the magic door opens in the misty highlands of Gayo.
// Seven young men sit on their heels in one tight row, the leader in the middle; Bimo joins
// in, always one clap late.
const at = (x, z, yaw) => Object.freeze({ x, z, yaw }), { floor, bench } = HIGHLAND, ROW = 7, LATE = .42;
export const ACEH_LAYOUT = Object.freeze({
  nara: at(-1.35, 1.2, .12), bimo: at(1.3, 1.6, -.12), door: at(-4.1, -.3, .6),
  row: Object.freeze(Array.from({ length: ROW }, (_, i) => at((i - (ROW - 1) / 2) * 1.04, floor.z - .15, 0))),
  aunt: at(6.1, -.3, -.75), mother: at(5.2, -2.3, -.45), aman: at(-5.3, 2.2, 1.3), sari: at(4.6, 2.5, -1.35), grandpa: at(bench[0], bench[1], 1.5), picker: at(11.3, 2.9, -1.2),
});
const L = ACEH_LAYOUT;
export const acehGround = (x, z) => {
  if (Math.abs(x - floor.x) < floor.width / 2 + .5 && Math.abs(z - floor.z) < floor.depth / 2 + .5) return 2.9;
  if (Math.hypot(x - L.door.x, z - L.door.z) < 1.15) return DOOR.top;
  for (const id of ['nara', 'bimo', 'aunt', 'mother', 'aman', 'sari', 'picker']) if (Math.hypot(x - L[id].x, z - L[id].z) < .6) return 2.3;
  return highlandGround(x, z);
};
export const ACEH_POSE = journeyPose([0, 1.5, .1], { orbitGround: acehGround });
/** Out of the magic door and home: leaves at `from`. */
const arrival = (home, from, speed, via = []) => { const path = createPathMover([doorPoint(L.door, -.34), doorPoint(L.door, 1.45), ...via, [home.x, 0, home.z]], { smoothing: .45 }); return Object.freeze({ path, from, to: from + path.length / speed }); };
export const ACEH_STEPS = Object.freeze({
  door: [.4, 1.4], open: [1.6, 4.4], nara: arrival(L.nara, 2, 2.3), bimo: arrival(L.bimo, 2.7, 2.7, [[-.6, 0, 2.5]]),
  dance: Object.freeze([[4, 6.4, 'slow'], [6.4, 9.2, 'wave'], [9.2, 11, 'fast'], [11, 11.9, 'stop']]), join: [5.4, 11.8], medal: [12.1, 12.8], settle: 13.8,
});
const S = ACEH_STEPS;
export const ACEH_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-3.4, 1.6, .2], angle: .3, distance: 6, height: 1 }, // the door in the mist
    { t: 2.4, look: [-3, 1.4, .5], angle: .24, distance: 5.8, height: 1 },
    { t: 4.6, look: [-.4, 1.5, -1.6], angle: .06, distance: 7, height: 1.7 }, // the row of dancers
    { t: 6.6, look: [.2, 1.5, -2.4], angle: -.16, distance: 6.6, height: 1.8 },
    { t: 9, look: [0, 1.5, -2.2], angle: .14, distance: 6.6, height: 1.8 }, // the wave
    { t: 10.8, look: [.5, 1.4, -.6], angle: -.06, distance: 6.2, height: 1.5 }, // Bimo claps too late
    { t: 12.3, look: [-2.8, 1.7, .1], angle: .2, distance: 5.6, height: .9 }, // a new medallion on the door
  ],
});
const shot = (duration, keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
/** Nara's three stories: a dance of the row, and when she claps herself. */
export const ACEH_DANCES = Object.freeze({
  answer: Object.freeze({ end: 6.2, nara: [[0, 1], [2.9, 3.9]], dance: [[1.3, 2.9, 'claps'], [4.2, 5.8, 'claps']], plan: shot(6.5, [{ t: 1.6, look: [-.3, 1.5, -1.4], angle: .1, distance: 7, height: 1.6 }, { t: 4.6, look: [0, 1.5, -1.8], angle: -.08, distance: 6.8, height: 1.7 }]) }),
  wave: Object.freeze({ end: 7, nara: [[5.3, 6.3]], dance: [[.4, 3.4, 'wave'], [3.4, 6, 'cross']], plan: shot(7.3, [{ t: 1.6, look: [.4, 1.5, -2.4], angle: -.24, distance: 6.7, height: 1.8 }, { t: 5, look: [-.3, 1.5, -2.4], angle: .2, distance: 6.7, height: 1.8 }]) }),
  fast: Object.freeze({ end: 7.4, nara: [[5.6, 6.7]], dance: [[.2, 1.8, 'slow'], [1.8, 4.6, 'fast'], [4.6, 5.6, 'stop'], [5.6, 6.8, 'up']], plan: shot(7.7, [{ t: 1.8, look: [0, 1.5, -2.2], angle: .1, distance: 7, height: 1.7 }, { t: 4.6, look: [0, 1.6, -2.6], angle: 0, distance: 6, height: 1.7 }]) }),
});
export const BIMO_DANCE = Object.freeze({ end: 5.4, kneel: [0, 4.4], dance: Object.freeze([[.7, 2.3, 'claps'], [2.3, 4.2, 'wave']]) });

export function createAcehScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'aceh'), ...ACEH_POSE, renderScene: scene, intro: ACEH_INTRO });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  setupSceneLighting(THREE, scene, { sky: 0xcfe4e8, fog: [34, 112], fogColor: 0xe8e4dc, hemisphere: [0xfff6ee, 0x6a9468, 2.2], sun: { color: 0xffe2b8, intensity: 2.2, position: [9, 9, 8] } });
  const highland = createHighland(THREE, scene, kit, { sound });
  const person = (id, options) => createPerson(THREE, scene, kit, id, { ...L[id], sound, ...options });
  const nara = person('nara'), bimo = person('bimo', { cue: 'giggle' });
  // The row: all alike in dress, but each with a face, a height and a headband of his own.
  const row = L.row.map((spot, i) => {
    const leader = i === (ROW - 1) / 2;
    return createPerson(THREE, scene, kit, 'dancer', { ...spot, y: floor.height, id: leader ? 'leader' : `dancer-${i + 1}`, kneeling: true, cue: 'clap', sound, vary: { name: leader ? 'Saman leader' : `Saman dancer ${i + 1}`, height: leader ? 2.36 : [2.2, 2.28, 2.24][i % 3], sash: leader ? 0xf2c03a : 0xd8302e, skin: ['#b87a50', '#c98d62', '#a86a44', '#c08458'][i % 4], hairStyle: ['short', 'buzz_cut', 'side_parted'][i % 3] } });
  });
  const aunt = person('aunt'), mother = person('mother'), aman = person('aman'), sari = person('sari'), grandpa = person('grandpa', { sitting: true }), picker = person('picker');
  const watchers = [aunt, mother, aman, sari, grandpa], everyone = [nara, bimo, ...row, ...watchers, picker];
  const door = createDoor(THREE, scene, kit, { id: 'door', name: 'Magic door', ...L.door, hinge: -1, sign: 'sun', lit: 2, sound });
  const sparkles = createSparkles(THREE, scene, { count: 90, fog: false }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1.3, tint });
  const glow = (y, tint, amount) => { const [x, , z] = doorPoint(L.door, .35); sparkle(x, y, z, tint, amount); };

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => everyone.every(who => !who.busy) || reducedMotion(), onSettle: calm });
  const stories = Object.values(ACEH_DANCES).map(story => ({ ...story, cues: samanCues(story.dance), clock: createActionClock(story.end, { onEnd: calm }) }));
  const solo = createActionClock(BIMO_DANCE.end, { onEnd: calm }), soloCues = samanCues(BIMO_DANCE.dance), openingCues = samanCues(S.dance);
  const busy = () => solo.active || stories.some(story => story.clock.active);
  // Nara's taps take turns: clap and answer, the wave, then the fastest dance of all.
  let next = 0;
  const free = () => clock.settled && !busy() && !nara.busy;
  const naraTap = { cinematic: () => (free() ? stories[next].plan : null), onTap() { if (!free()) { nara.onTap(); return; } stories[next].clock.start(); next = (next + 1) % stories.length; } };
  const bimoTap = createStoryTap({ ready: () => clock.settled && !busy() && !bimo.busy, playing: () => solo.active, start: () => solo.start(), react: () => bimo.onTap() });
  const heading = new Map(), followers = new Map([bimo, ...row].map(who => [who, createFollower()]));

  function calm() {
    for (const who of everyone) resetTravel(who.travel);
    for (const who of [nara, bimo]) { who.object.visible = true; heading.set(who, L[who.id].yaw); }
    door.grow = door.fresh = 1;
  }
  const perform = (dance, t, dt) => row.forEach((who, i) => followers.get(who).follow(who.travel, samanAt(dance, t, i, ROW), dt));
  /** Bimo on his heels, doing what the leader did a moment ago. */
  const copy = (dance, t, dt, amount) => { bimo.travel.kneel = amount; followers.get(bimo).follow(bimo.travel, samanAt(dance, t - LATE, (ROW - 1) / 2, ROW), dt, amount); };
  const hear = (cues, passed, from = 0) => { for (const [time, cue] of cues) if (passed(from + time)) sound(cue); };

  function arrive(who, { path, from, to }, t, dt) {
    const u = Math.max(0, Math.min(1, span(t, [from, to]))), { position: [x, , z], yaw } = path.progress(u), was = who.object.visible;
    who.object.visible = t >= from;
    heading.set(who, t < from || !was ? L.door.yaw : turnToward(heading.get(who), to - t < .35 ? L[who.id].yaw : yaw, dt, 5));
    Object.assign(who.travel, { weight: 1, x, z, yaw: heading.get(who), walk: hold(t, [from, to - .25], .25) });
    if (clock.passed(from + .05)) { sound('pop'); glow(1.5, 0xffd0f0, 16); }
  }
  function opening(t, dt) {
    const u = Math.max(0, Math.min(1, span(t, S.door))); door.grow = smooth(u) + .12 * Math.sin(Math.PI * u) * u;
    door.open = hold(t, S.open, .5);
    const m = Math.max(0, Math.min(1, span(t, S.medal))); door.fresh = smooth(m) + .8 * Math.sin(Math.PI * m) * m;
    arrive(nara, S.nara, t, dt); arrive(bimo, S.bimo, t, dt);
    perform(S.dance, t, dt); copy(S.dance, t, dt, hold(t, S.join, .8));
    nara.travel.gasp = hold(t, [S.nara.to + .1, S.nara.to + 1], .45); nara.travel.clap = hold(t, [6.4, 11.4], .7); nara.travel.cheer = hold(t, [12.3, 13], .6); bimo.travel.hop = hold(t, [12.9, 13.2], .4);
    for (const who of watchers) who.travel.clap = hold(t, [9.2, 12.6], .7);
    for (const who of [aman, sari]) who.travel.gasp = hold(t, [.7, 1.9], .5);
    if (clock.passed(S.door[0] + .2)) { sound('shimmer'); glow(1.4, 0xffd0f0, 26); } if (clock.passed(S.open[0])) sound('door');
    if (clock.passed(S.nara.from + .2)) sound('steps'); if (clock.passed(S.join[0] + .4)) sound('giggle');
    hear(openingCues, clock.passed);
    if (clock.passed(S.dance.at(-1)[0] + .1)) sparkle(0, 2.6, floor.z + .8, 0xfff0a0, 26);
    if (clock.passed(S.medal[0] + .2)) { sound('cheer'); glow(2.1, 0xffe08a, 24); }
  }
  function play(dt) {
    const story = stories.find(one => one.clock.active); let dance = [], t = -1;
    for (const one of stories) one.clock.update(dt);
    const b = solo.update(dt); // every clock first: an ending one calms everybody, before the row is posed
    if (story?.clock.active) {
      ({ dance } = story); t = story.clock.t;
      nara.travel.clap = Math.max(...story.nara.map(part => hold(t, part, .65)));
      const [from, to] = [dance[0][0], dance.at(-1)[1]], glad = hold(t, [to - .6, story.end - .6], .5);
      bimo.travel.clap = hold(t, [from + .3, to - .8], 1); bimo.travel.hop = .6 * glad; for (const who of watchers) who.travel.clap = hold(t, [from + 1, story.end - .7], .6);
      hear(story.cues, story.clock.passed);
      for (const part of story.nara) if (story.clock.passed(part[0] + .3)) { sound('clap'); sparkle(L.nara.x, 1.5, L.nara.z + .4, 0xffe08a, 8); }
      if (story.clock.passed(to - .2)) sparkle(0, 2.6, floor.z + .8, 0xfff0a0, 24);
    }
    perform(dance, t, dt);
    if (!solo.active) { copy([], -1, dt, 0); return; }
    copy(BIMO_DANCE.dance, b + LATE, dt, hold(b, BIMO_DANCE.kneel, .7)); hear(soloCues, solo.passed);
    nara.travel.clap = hold(b, [1.2, 4.6], .6); for (const who of [aman, sari]) who.travel.cheer = hold(b, [3.4, 4.6], .6);
    if (solo.passed(.1) || solo.passed(4.4)) sound('giggle');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0;
    door.open = 0;
    const t = clock.update(step);
    if (clock.settled) play(step); else opening(t, step);
    for (const thing of [...everyone, door, highland, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, ...stories.map(story => story.clock), solo, bimoTap, ...followers.values(), ...everyone, door, highland]) thing.reset();
    sparkles.clear(); next = 0; calm(); update(0);
  }
  reset();
  for (const { object } of [...everyone, door, ...highland.targets]) mergeColoredParts(THREE, object);
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.aceh, tapTargets: [
    { ...targetOf(nara), ...naraTap }, { ...targetOf(bimo), onTap: bimoTap.onTap },
    ...[...everyone.slice(2), door, ...highland.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
