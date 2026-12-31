import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts, mergeRigidParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createKalimantanFilm } from './kalimantan-watch.js';
import { createActionClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { arrive, planArrival, spring } from './arrival.js';
import { createStorySound } from './audio.js';
import { journeyPose } from './camera.js';
import { DOOR, createDoor, doorPoint } from './door.js';
import { createKlotok } from './klotok.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createOrangutan } from './orangutan.js';
import { createPerson } from './people.js';
import { createKit } from './props.js';
import { RIVER, createRiver, riverGround } from './river.js';

// Scene 5, "Central Kalimantan: Orangutans": out of the magic door onto a jetty and aboard a
// klotok. Up the dark river, leaves rustle, a baby orangutan peeks out, and when it drizzles
// its mother holds a big leaf over them both.
const at = (x, z, yaw) => Object.freeze({ x, z, yaw }), D = RIVER.deck;
/** How far the boat sails from the jetty to its place under the tree. */
export const SAIL = 3.6;
export const KALIMANTAN_LAYOUT = Object.freeze({
  nara: at(-.45, 1.1, .12), bimo: at(1.05, 1.25, -.1), boatman: at(-1.9, .95, .5), boat: at(.2, 1.05, 0), door: at(-5.6, -2.5, .62),
  ranger: at(5.9, -2.5, -.75), aunt: at(7.4, -1.6, -.9), child: at(5.9, -1.3, -.85),
});
const L = KALIMANTAN_LAYOUT, moored = spot => at(spot.x - SAIL, spot.z, spot.yaw);
export const kalimantanGround = (x, z) => {
  if (Math.hypot(x - L.door.x, z - L.door.z) < 1.15) return DOOR.top + D;
  if (z > 0 && z < 2.2 && x > -7.5 && x < 4) return 3.4; // the boat, anywhere it sails
  return riverGround(x, z);
};
export const KALIMANTAN_POSE = journeyPose([.25, 2.8, -4.8], { orbitGround: kalimantanGround, back: 11, position: Object.freeze([.25, 4.5, 6.2]) });
export const KALIMANTAN_STEPS = Object.freeze({
  door: [.3, 1.2], open: [1.3, 3.8], nara: planArrival(L.door, moored(L.nara), 1.4, 2.6, [[-4.4, 0, -.7]]), bimo: planArrival(L.door, moored(L.bimo), 2, 3, [[-4.4, 0, -.7], [-3.4, 0, .5]]),
  sail: [4.4, 8], rustle: [6.2, 8.4], peek: [7.2, 8], rain: [8.8, 12.4], leaf: [9.5, 13.2], medal: [12.6, 13.3], settle: 14,
});
const S = KALIMANTAN_STEPS;
export const KALIMANTAN_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-4.4, 2, -2], angle: .28, distance: 9, height: 1.8 }, // the door on the jetty
    { t: 2.6, look: [-3.6, 1.6, -.6], angle: .2, distance: 9, height: 1.8 },
    { t: 5, look: [-2, 1.8, -.4], angle: -.06, distance: 9.6, height: 2 }, // up the river
    { t: 7.4, look: [.3, 3, -4.8], angle: -.16, distance: 8.4, height: .9 }, // who is up there?
    { t: 9.8, look: [.3, 3.2, -4.8], angle: .08, distance: 7.6, height: .8 }, // an umbrella of a leaf
    { t: 12.6, look: [.25, 2.8, -4.8], angle: .06, distance: 10.6, height: 1.8 },
  ],
});
const shot = (duration, keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const KALIMANTAN_STORIES = Object.freeze({
  swing: Object.freeze({ end: 7.6, plan: shot(7.8, [{ t: 1.8, look: [-.4, 3.2, -4.6], angle: .12, distance: 9.4, height: 1.2 }, { t: 5.6, look: [.4, 3.2, -4.6], angle: -.1, distance: 9.4, height: 1.2 }]) }),
  rain: Object.freeze({ end: 7.6, plan: shot(7.8, [{ t: 1.8, look: [.6, 3, -3.4], angle: -.12, distance: 8.4, height: 1.2 }, { t: 5.6, look: [.6, 3, -3.4], angle: .1, distance: 8.4, height: 1.2 }]) }),
  birds: Object.freeze({ end: 7, plan: shot(7.2, [{ t: 1.6, look: [-2, 4.6, -5], angle: .16, distance: 11, height: .6 }, { t: 5, look: [2, 4.6, -5], angle: -.16, distance: 11, height: .6 }]) }),
});
export const BIMO_CALL = Object.freeze({ end: 4.4 });

export function createKalimantanScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'kalimantan'), ...KALIMANTAN_POSE, renderScene: scene });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  setupSceneLighting(THREE, scene, { sky: 0xcfe8dc, fog: [30, 100], fogColor: 0xd4e8d4, hemisphere: [0xf8fff4, 0x5a7a48, 2.2], sun: { color: 0xfff0c4, intensity: 2.2, position: [-6, 12, 9] } });
  const river = createRiver(THREE, scene, kit, { sound }), boat = createKlotok(THREE, scene, kit, { ...L.boat, deck: D, sound });
  const person = (id, spot, options) => createPerson(THREE, scene, kit, id, { ...L[spot], y: D, id: spot === id ? id : spot, sound, ...options });
  const nara = person('nara', 'nara'), bimo = person('bimo', 'bimo', { cue: 'giggle' }), boatman = person('boatman', 'boatman');
  const ranger = person('keeper', 'ranger'), aunt = person('riveraunt', 'aunt'), child = person('lintang', 'child');
  const watchers = [ranger, aunt, child], everyone = [nara, bimo, boatman, ...watchers], crew = [[nara, L.nara], [bimo, L.bimo], [boatman, L.boatman]];
  const [bx, by, bz] = RIVER.branch, [mx, my, mz] = RIVER.male;
  const mum = createOrangutan(THREE, scene, kit, { id: 'orangutan', name: 'Orangutan mother', x: bx, y: by, z: bz, size: 1.25, leaf: true, sound });
  const baby = createOrangutan(THREE, scene, kit, { id: 'baby', name: 'Baby orangutan', x: bx - .85, y: by + .12, z: bz + .2, yaw: .25, size: .62, sound });
  const male = createOrangutan(THREE, scene, kit, { id: 'male', name: 'Old male orangutan', x: mx, y: my, z: mz, yaw: .3, size: 1.3, male: true, sound });
  const apes = [mum, baby, male];
  const door = createDoor(THREE, scene, kit, { id: 'door', name: 'Magic door', ...L.door, sign: 'sun', lit: 5, sound }); door.object.position.y = D;
  const sparkles = createSparkles(THREE, scene, { count: 90, fog: false }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1.3, tint });
  const glow = (y, tint, amount) => { const [x, , z] = doorPoint(L.door, .35); sparkle(x, y, z, tint, amount); };

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createKalimantanFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const stories = Object.entries(KALIMANTAN_STORIES).map(([id, story]) => ({ id, ...story, clock: createActionClock(story.end, { onEnd: calm }) })), call = createActionClock(BIMO_CALL.end, { onEnd: calm });
  const busy = () => call.active || stories.some(story => story.clock.active);
  // Nara's taps take turns: mother swings, the rain comes back, the hornbills fly over.
  let next = 0;
  const free = () => !film.playing && !busy() && !nara.busy;
  const naraTap = { cinematic: () => (free() ? stories[next].plan : null), onTap() { if (!free()) { nara.onTap(); return; } stories[next].clock.start(); next = (next + 1) % stories.length; } };
  const bimoTap = createStoryTap({ ready: () => !film.playing && !busy() && !bimo.busy, playing: () => call.active, start: () => call.start(), react: () => bimo.onTap() });
  const heading = new Map();
  const unfold = (t, times) => Math.max(0, Math.min(1, span(t, times)));
  const cues = (list, passed) => { for (const [time, cue] of list) if (passed(time)) sound(cue); };

  function calm() {
    for (const who of everyone) resetTravel(who.travel);
    for (const who of [nara, bimo]) { who.object.visible = true; heading.set(who, L[who.id].yaw); }
    door.grow = door.fresh = 1; boat.object.position.x = L.boat.x; boat.sail = 0; river.rain = river.flight = river.rustle = 0;
    for (const ape of apes) Object.assign(ape, { lift: 0, reach: 0, wave: 0, peek: 1 });
    mum.object.position.set(bx, by, bz); baby.object.position.set(bx - .85, by + .12, bz + .2);
  }

  function opening(t, dt) {
    door.grow = spring(t, S.door, .12); door.open = hold(t, S.open, .5); door.fresh = spring(t, S.medal, .8);
    const u = smooth(unfold(t, S.sail)), behind = SAIL * (1 - u);
    boat.object.position.x = L.boat.x - behind; boat.sail = hold(t, [S.sail[0], S.sail[1] - .5], .5);
    for (const [who, plan] of [[nara, S.nara], [bimo, S.bimo]]) {
      if (t < S.sail[0]) arrive(who, plan, t, dt, heading); else Object.assign(who.travel, { weight: 1, x: L[who.id].x - behind, z: L[who.id].z, yaw: L[who.id].yaw, walk: 0 });
      if (passed(plan.from + .05)) { sound('pop'); glow(1.9, 0xffd0f0, 16); }
    }
    Object.assign(boatman.travel, { weight: 1, x: L.boatman.x - behind, z: L.boatman.z, yaw: L.boatman.yaw });
    river.rustle = hold(t, S.rustle, .4); baby.peek = smooth(unfold(t, S.peek)); baby.wave = hold(t, [8, 9], .5); river.rain = hold(t, S.rain, .8); mum.lift = hold(t, S.leaf, .7); male.lift = 0;
    for (const who of [nara, bimo]) { who.travel.gaze = hold(t, [6.4, 12.4], .8); who.travel.gasp = hold(t, [7.6, 8.8], .5); }
    bimo.travel.point = hold(t, [6.6, 7.5], .4); nara.travel.cheer = hold(t, [12.6, 13.3], .6); boatman.travel.point = hold(t, [6, 7.6], .7); child.travel.wave = hold(t, [4.6, 6.6], .7); ranger.travel.point = hold(t, [7.4, 9.6], .7); aunt.travel.gasp = hold(t, [8, 9.2], .6);
    cues([[S.door[0] + .2, 'shimmer'], [S.open[0], 'door'], [S.nara.from + .2, 'steps'], [S.sail[0], 'klotok'], [S.sail[0] + 2.2, 'klotok'], [S.rustle[0], 'leaves'], [S.peek[0], 'orangutan'], [S.rain[0], 'drizzle'], [S.rain[0] + 1.9, 'drizzle'], [S.medal[0] + .2, 'cheer']], passed);
    if (passed(S.door[0] + .2)) glow(1.8, 0xffd0f0, 26); if (passed(S.medal[0] + .2)) glow(2.5, 0xffe08a, 24);
  }
  function play(dt) {
    for (const { clock: one } of stories) one.update(dt);
    const b = call.update(dt), story = stories.find(one => one.clock.active); // every clock first: an ending one calms everybody
    if (story) {
      const { id, clock: { t, passed } } = story;
      if (id === 'swing') {
        // She hangs from the branch and swings hand over hand out over the river and back, the baby riding along.
        const out = smooth(unfold(t, [.8, 3.4])) * (1 - smooth(unfold(t, [4, 6.6]))), hang = hold(t, [.2, 6.8], .7), x = bx - 2.2 * out, y = by - hang * (1.05 + .28 * Math.abs(Math.sin(t * 2.6)));
        mum.reach = hang; mum.object.position.set(x, y, bz + .25 * hang); baby.object.position.set(x - .85 + .55 * hang, y + .12 + .55 * hang, bz + .2 + .45 * hang);
        for (const who of [nara, bimo]) who.travel.gaze = hold(t, [.4, 6.6], .7); nara.travel.clap = hold(t, [6, 7], .5); bimo.travel.cheer = hold(t, [3, 4.4], .6); for (const who of watchers) who.travel.clap = hold(t, [3, 7], .7);
        cues([[.5, 'leaves'], [1.6, 'orangutan'], [4.3, 'leaves'], [6.4, 'cheer']], passed);
      } else if (id === 'rain') {
        river.rain = hold(t, [.3, 5.8], .9); mum.lift = hold(t, [1.2, 6.4], .7); male.lift = 0; male.wave = hold(t, [5.8, 7], .5);
        for (const who of [nara, bimo]) who.travel.gaze = hold(t, [1, 5.6], .7); nara.travel.wide = hold(t, [1.6, 3.6], .7); bimo.travel.hop = .6 * hold(t, [2, 5], .6); child.travel.cheer = hold(t, [2, 5], .7);
        cues([[.3, 'drizzle'], [2.2, 'drizzle'], [4.1, 'drizzle'], [1.3, 'leaves']], passed);
      } else {
        river.flight = unfold(t, [.2, 6.4]);
        for (const who of [nara, bimo]) who.travel.gaze = hold(t, [.6, 5.6], .7); bimo.travel.point = hold(t, [1.4, 4], .5); boatman.travel.wave = hold(t, [2.4, 4.6], .6); ranger.travel.point = hold(t, [1.6, 4.6], .7); baby.wave = hold(t, [2.6, 4.8], .6);
        cues([[.8, 'hornbill'], [2.6, 'hornbill'], [4.4, 'hornbill']], passed);
      }
    }
    if (!call.active) return;
    bimo.travel.wave = hold(b, [.1, 1.8], .5); bimo.travel.hop = .5 * hold(b, [.1, 1.4], .4); baby.wave = hold(b, [1.6, 3.6], .5); mum.wave = hold(b, [2.2, 3.6], .5); nara.travel.clap = hold(b, [2.2, 3.8], .6);
    cues([[.2, 'giggle'], [1.7, 'orangutan']], call.passed);
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0;
    door.open = 0;
    const t = film.playing ? storyTime : (elapsed += step);
    if (film.playing) opening(t, step); else play(step);
    passed = () => false;
    for (const thing of [...everyone, ...apes, boat, door, river, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [ ...stories.map(story => story.clock), call, bimoTap, ...everyone, ...apes, boat, door, river]) thing.reset();
    sparkles.clear(); next = 0; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  for (const { object } of [...everyone, ...apes, boat, door, ...river.targets]) mergeColoredParts(THREE, object);
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.kalimantan, tapTargets: [
    { ...targetOf(nara), ...naraTap }, { ...targetOf(bimo), onTap: bimoTap.onTap },
    ...[...everyone.slice(2), ...apes, boat, door, ...river.targets].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
