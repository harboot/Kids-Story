import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts, mergeRigidParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createBaliFilm } from './bali-watch.js';
import { createActionClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { arrive, planArrival, spring } from './arrival.js';
import { createStorySound } from './audio.js';
import { journeyPose } from './camera.js';
import { DOOR, createDoor, doorPoint } from './door.js';
import { createHanuman } from './hanuman.js';
import { RING, createChorus } from './kecak.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createKit } from './props.js';
import { createTemple, terraceGround } from './temple.js';

// Scene 6, "Bali: The Kecak Circle": out of the magic door onto a temple terrace beside a mountain lake.
// The sun goes down, the circle of singers lifts its hands, "cak, cak, cak", and Hanuman somersaults into
// the middle of it. He stays on his spot (user, 2026-12-27).
const at = (x, z, yaw) => Object.freeze({ x, z, yaw });
export const BALI_LAYOUT = Object.freeze({
  nara: at(-1.3, 1.35, .14), bimo: at(1.3, 1.55, -.14), door: at(-6.3, -2.4, .75), hero: at(0, -1.7, 0),
  aunt: at(5.4, -.4, -1.15), teller: at(6, -2.4, -1.25), made: at(4.9, 1.2, -1.15), komang: at(-5.6, .7, 1.3),
});
const L = BALI_LAYOUT;
export const baliGround = (x, z) => {
  if (Math.hypot(x - L.door.x, z - L.door.z) < 1.15) return DOOR.top;
  if (Math.hypot(x - RING.x, z - RING.z) < RING.radii.at(-1) + .5) return 2.8;
  for (const id of ['nara', 'bimo', 'aunt', 'teller', 'made', 'komang']) if (Math.hypot(x - L[id].x, z - L[id].z) < .6) return 2.4;
  return terraceGround(x, z);
};
export const BALI_POSE = journeyPose([0, 1.7, -1.8], { orbitGround: baliGround, back: 9.4 });
export const BALI_STEPS = Object.freeze({
  door: [.3, 1.2], open: [1.3, 4], nara: planArrival(L.door, L.nara, 1.5, 3, [[-4.4, 0, .6]]), bimo: planArrival(L.door, L.bimo, 2.1, 3.6, [[-4.4, 0, .6], [-1.8, 0, 2.6], [.2, 0, 2.7]]),
  sunset: [3.6, 9], sing: [5, 13.4], up: [6, 11.8], wave: [8, 9.6], leap: [9.6, 11], medal: [12.6, 13.3], settle: 14,
});
const S = BALI_STEPS;
export const BALI_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-5, 1.7, -2.2], angle: .3, distance: 9, height: 2 }, // the door on the terrace
    { t: 2.6, look: [-3.4, 1.6, -.8], angle: .2, distance: 9, height: 2 },
    { t: 5.2, look: [0, 2.8, -10], angle: -.1, distance: 12, height: 1.8 }, // the temple on the lake
    { t: 7.6, look: [0, 1.3, -3.2], angle: .1, distance: 8.4, height: 3.4 }, // cak, cak, cak
    { t: 10, look: [0, 1.8, -2], angle: -.12, distance: 8.2, height: 2.4 }, // Hanuman leaps
    { t: 12.6, look: [-2.2, 1.7, -2], angle: .08, distance: 11, height: 2.2 },
  ],
});
const shot = (duration, keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const BALI_STORIES = Object.freeze({
  wave: Object.freeze({ end: 7, plan: shot(7.2, [{ t: 1.8, look: [0, 1.2, -3.2], angle: .24, distance: 8.6, height: 3.8 }, { t: 5, look: [0, 1.2, -3.2], angle: -.22, distance: 8.6, height: 3.8 }]) }),
  flip: Object.freeze({ end: 7, plan: shot(7.2, [{ t: 1.6, look: [0, 1.8, -1.9], angle: .1, distance: 6.8, height: 1.6 }, { t: 5, look: [0, 1.8, -1.9], angle: -.1, distance: 6.8, height: 1.6 }]) }),
  night: Object.freeze({ end: 8, plan: shot(8.2, [{ t: 1.8, look: [1, 3.4, -7], angle: -.14, distance: 11.5, height: .8 }, { t: 6, look: [0, 2.4, -5], angle: .1, distance: 10.5, height: 1.8 }]) }),
});
export const BIMO_CAK = Object.freeze({ end: 3.8 });
/** A somersault: [leaps up, turns once, lands]. */
const flipping = (t, from, long = 1.5) => { const u = Math.max(0, Math.min(1, (t - from) / long)); return { u, high: Math.sin(Math.PI * u), turn: smooth(u) * Math.PI * 2 * (u < 1 ? 1 : 0) }; };

export function createBaliScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'bali'), ...BALI_POSE, renderScene: scene });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  const lights = setupSceneLighting(THREE, scene, { sky: 0xdc9484, fog: [18, 82], fogColor: 0xdc9484, hemisphere: [0xffd8c0, 0x5a3a60, 1.9], sun: { color: 0xff9458, intensity: 2.1, position: [7, 4, -6] } });
  const temple = createTemple(THREE, scene, kit, { sound }), chorus = createChorus(THREE, scene, kit, { sound }), hero = createHanuman(THREE, scene, kit, { ...L.hero, sound });
  const person = (id, spot, options) => createPerson(THREE, scene, kit, id, { ...L[spot], id: spot, sound, ...options });
  const nara = person('nara', 'nara'), bimo = person('bimo', 'bimo', { cue: 'giggle' }), aunt = person('balinese', 'aunt'), teller = person('pemangku', 'teller'), made = person('made', 'made'), komang = person('komang', 'komang');
  const watchers = [aunt, teller, made, komang], everyone = [nara, bimo, ...watchers];
  const door = createDoor(THREE, scene, kit, { id: 'door', name: 'Magic door', ...L.door, sign: 'sun', lit: 6, sound });
  const sparkles = createSparkles(THREE, scene, { count: 90, fog: false }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1.3, tint });
  const glow = (y, tint, amount) => { const [x, , z] = doorPoint(L.door, .35); sparkle(x, y, z, tint, amount); };

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createBaliFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const stories = Object.entries(BALI_STORIES).map(([id, story]) => ({ id, ...story, clock: createActionClock(story.end, { onEnd: calm }) })), call = createActionClock(BIMO_CAK.end, { onEnd: calm });
  const busy = () => call.active || stories.some(story => story.clock.active);
  // Nara's taps take turns: a wave round the ring, Hanuman's somersaults, and night falls.
  let next = 0;
  const free = () => !film.playing && !busy() && !nara.busy;
  const naraTap = { cinematic: () => (free() ? stories[next].plan : null), onTap() { if (!free()) { nara.onTap(); return; } stories[next].clock.start(); next = (next + 1) % stories.length; } };
  const bimoTap = createStoryTap({ ready: () => !film.playing && !busy() && !bimo.busy, playing: () => call.active, start: () => call.start(), react: () => bimo.onTap() });
  const heading = new Map();
  const unfold = (t, times) => Math.max(0, Math.min(1, span(t, times)));
  const cues = (list, passed) => { for (const [time, cue] of list) if (passed(time)) sound(cue); };
  const place = (x, y, z, leap = 0, spin = 0) => { hero.object.position.set(x, y, z); hero.leap = leap; hero.spin = spin; };

  function calm() {
    for (const who of everyone) resetTravel(who.travel);
    for (const who of [nara, bimo]) { who.object.visible = true; heading.set(who, L[who.id].yaw); }
    door.grow = door.fresh = 1; temple.sink = 1; temple.night = 0; chorus.sing = chorus.up = chorus.wave = 0; hero.object.visible = true; place(L.hero.x, 0, L.hero.z);
  }
  function opening(t, dt) {
    door.grow = spring(t, S.door, .12); door.open = hold(t, S.open, .5); door.fresh = spring(t, S.medal, .8);
    for (const [who, plan] of [[nara, S.nara], [bimo, S.bimo]]) { arrive(who, plan, t, dt, heading); if (passed(plan.from + .05)) { sound('pop'); glow(1.5, 0xffd0f0, 16); } }
    temple.sink = smooth(unfold(t, S.sunset));
    chorus.sing = hold(t, S.sing, .6); chorus.up = hold(t, S.up, .6); chorus.wave = hold(t, S.wave, .6);
    // Hanuman is not there, and then he is: one somersault on his spot in a burst of gold.
    const jump = flipping(t, S.leap[0], S.leap[1] - S.leap[0]); hero.object.visible = t >= S.leap[0];
    place(L.hero.x, 2.6 * jump.high, L.hero.z, hold(t, [S.leap[0], S.leap[1] - .35], .3), jump.turn);
    if (passed(S.leap[0])) sparkle(L.hero.x, 1.2, L.hero.z + .4, 0xffe08a, 30);
    for (const who of [nara, bimo]) { who.travel.gasp = hold(t, [9.9, 11], .5); who.travel.cheer = hold(t, [11.4, 12.8], .6); } bimo.travel.hop = hold(t, [6.6, 8], .5); nara.travel.clap = hold(t, [6.6, 9], .7);
    made.travel.point = hold(t, [9.8, 11.4], .6); komang.travel.clap = hold(t, [11, 13], .7); aunt.travel.clap = hold(t, [11.2, 13], .7); teller.travel.wave = hold(t, [4, 5.8], .7);
    cues([[S.door[0] + .2, 'shimmer'], [S.open[0], 'door'], [S.nara.from + .2, 'steps'], [S.sing[0], 'cak'], [S.leap[0], 'hanuman'], [S.leap[1], 'cheer'], [S.medal[0] + .2, 'cheer']], passed);
    if (passed(S.door[0] + .2)) glow(1.4, 0xffd0f0, 26); if (passed(S.leap[1])) sparkle(L.hero.x, 1.6, L.hero.z + .4, 0xffe08a, 30); if (passed(S.medal[0] + .2)) glow(2.1, 0xffe08a, 24);
  }
  function play(dt) {
    for (const { clock: one } of stories) one.update(dt);
    const b = call.update(dt), story = stories.find(one => one.clock.active); // every clock first: an ending one calms everybody
    if (story) {
      const { id, clock: { t, passed } } = story;
      if (id === 'wave') {
        chorus.sing = hold(t, [.2, 6.2], .6); chorus.wave = hold(t, [.5, 5.6], .7); chorus.up = hold(t, [5, 6.4], .5);
        nara.travel.clap = hold(t, [.6, 5.6], .7); bimo.travel.cheer = hold(t, [2, 5.4], .7); for (const who of watchers) who.travel.clap = hold(t, [1, 6.2], .7);
        cues([[.3, 'cak'], [2.3, 'cak'], [4.3, 'cak'], [5.6, 'cheer']], passed);
      } else if (id === 'flip') {
        chorus.sing = chorus.up = hold(t, [.3, 6], .7);
        const jumps = [1, 3.2].map(from => flipping(t, from)), { high, turn } = jumps.find(j => j.u > 0 && j.u < 1) ?? jumps[0];
        place(L.hero.x, 2 * high, L.hero.z, hold(t, [1, 2.2], .3) + hold(t, [3.2, 4.4], .3), turn);
        nara.travel.gasp = hold(t, [1, 2], .5); bimo.travel.hop = hold(t, [2.6, 5.2], .6); for (const who of watchers) who.travel.cheer = hold(t, [4.4, 6], .7); nara.travel.cheer = hold(t, [4.6, 6], .6);
        cues([[.95, 'hanuman'], [3.15, 'hanuman'], [4.8, 'cheer']], passed); if (passed(2.5) || passed(4.7)) sparkle(L.hero.x, 1.4, L.hero.z + .4, 0xffe08a, 20);
      } else {
        temple.night = hold(t, [.6, 6], 1.4); chorus.sing = hold(t, [2.2, 6.4], .8); chorus.up = hold(t, [3.4, 5.8], .8);
        nara.travel.gaze = bimo.travel.gaze = hold(t, [1.2, 4.6], .8); bimo.travel.point = hold(t, [2, 3.6], .5); for (const who of watchers) who.travel.clap = hold(t, [5, 7], .7);
        cues([[.6, 'shimmer'], [2.4, 'cak'], [4.4, 'cak'], [6.2, 'rooster']], passed);
      }
    }
    if (!call.active) return;
    const shout = hold(b, [.1, 2.6], .45); bimo.travel.cheer = shout; bimo.travel.hop = .6 * shout; nara.travel.clap = hold(b, [.8, 2.8], .6); chorus.sing = hold(b, [.6, 3], .5); chorus.up = hold(b, [.9, 2.8], .5);
    cues([[.1, 'cak'], [2.6, 'giggle']], call.passed);
  }
  function update(dt) {
    const step = dt > 0 ? dt : 0;
    door.open = 0;
    const t = film.playing ? storyTime : (elapsed += step);
    if (film.playing) opening(t, step); else play(step);
    lights.sun.intensity = 2.1 - 1.5 * temple.night; lights.hemisphere.intensity = 1.9 - .6 * temple.night;
    scene.background.setHex(0xdc9484).lerp(dusk, temple.night); scene.fog.color.setHex(0xdc9484).lerp(dusk, temple.night);
    passed = () => false;
    for (const thing of [...everyone, chorus, hero, door, temple, sparkles]) thing.update(step);
  }
  const dusk = new THREE.Color(0x3a3a6a);
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [ ...stories.map(story => story.clock), call, bimoTap, ...everyone, chorus, hero, door, temple]) thing.reset();
    sparkles.clear(); next = 0; calm(); temple.sink = film.playing ? 0 : 1; hero.object.visible = !film.playing; place(L.hero.x, 0, L.hero.z); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  for (const { object } of [...everyone, hero, door, ...temple.targets]) mergeColoredParts(THREE, object);
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.bali, tapTargets: [
    { ...targetOf(nara), ...naraTap }, { ...targetOf(bimo), onTap: bimoTap.onTap },
    ...[...watchers, chorus, hero, door, ...temple.targets].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
