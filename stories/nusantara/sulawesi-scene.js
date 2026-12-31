import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts, mergeRigidParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { arrive, planArrival, spring } from './arrival.js';
import { createSulawesiFilm } from './sulawesi-watch.js';
import { createStorySound } from './audio.js';
import { DOOR, createDoor, doorPoint } from './door.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { SAILS, createPinisi } from './pinisi.js';
import { createKit, createInstances, lambert } from './props.js';
import { createShore, shoreGround } from './shore.js';

// Scene 7, "South Sulawesi: The Pinisi Ship Makers": out of the magic door onto the boatbuilding
// beach. The last plank goes on, everybody heaves on the ropes, and the great ship slides over
// her log rollers into the sea and opens her seven sails.
const at = (x, z, yaw) => Object.freeze({ x, z, yaw });
/** Where the child stands: a person's view from the sand (user, 2026-12-27), turning on the spot. */
export const SULAWESI_EYE = Object.freeze([5.1, 1.7, 3.56]);
const facing = (x, z) => at(x, z, Math.atan2(SULAWESI_EYE[0] - x, SULAWESI_EYE[2] - z)); // everybody looks our way
export const SULAWESI_LAYOUT = Object.freeze({
  // The ship on the beach and afloat.
  ship: at(.913, -5.813, 0), afloat: at(1.6, -13, 0),
  nara: facing(2.6, -1.4), bimo: facing(4, -1.9), door: at(-7.4, -1.4, .8),
  daeng: facing(.3, -2.4), rahman: facing(6, -2.4), sule: facing(6.6, -1.5), ansar: facing(5.1, -.7), aunt: facing(-1.2, -1.6), andi: facing(.8, -.8),
});
/** Which way the haulers turn while they heave on the ropes. */
const HEAVE_YAW = Object.freeze({ rahman: -1.5, sule: -1.6, ansar: -1.8 });
export const SHIP_SIZE = 1.5;
const L = SULAWESI_LAYOUT, PULLERS = ['rahman', 'sule', 'ansar'], STEP = 2.4;
export const sulawesiGround = (x, z) => {
  if (Math.hypot(x - L.door.x, z - L.door.z) < 1.15) return DOOR.top;
  if (z > -15.4 && z < -3.4 && x > -5.6 && x < 14) return 14; // the ship, anywhere she goes
  for (const id of ['nara', 'bimo', 'daeng', 'aunt', 'andi', ...PULLERS]) if (Math.hypot(x - L[id].x, z - L[id].z) < .6) return 2.5;
  for (const id of PULLERS) if (Math.abs(x - L[id].x) < .6 && z < L[id].z + .6 && z > L[id].z - STEP - .6) return 2.5;
  return shoreGround(x, z);
};
export const SULAWESI_POSE = Object.freeze({
  position: SULAWESI_EYE, target: Object.freeze([1.2, 3.2, -9]), rotateInPlace: true, lookUpLimit: 70, lookDownLimit: 40,
  framing: Object.freeze({ verticalFov: 60, maxDistanceScale: 1 }),
});
export const SULAWESI_STEPS = Object.freeze({
  door: [.3, 1.2], open: [1.3, 4], nara: planArrival(L.door, L.nara, 1.4, 3, [[-4.8, 0, .2], [-.6, 0, .6]]), bimo: planArrival(L.door, L.bimo, 2, 3.8, [[-4.8, 0, .2], [-1.8, 0, 1.6], [2.4, 0, .6]]),
  plank: [3.4, 4.8], knock: [4.8, 6.4], pull: [6.6, 10.4], launch: [7, 10.6], sails: [10.4, 12.6], medal: [12.6, 13.3], settle: 14,
});
const S = SULAWESI_STEPS;
export const SULAWESI_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-5.8, 1.8, -1.6], angle: .3, distance: 9, height: 2.8 }, // the door on the sand
    { t: 2.8, look: [-1.4, 2.6, -4], angle: .14, distance: 14, height: 3 },
    { t: 4.8, look: [0, 2.4, -5], angle: -.08, distance: 14, height: 2.4 }, // the last plank
    { t: 7.2, look: [1.8, 3.6, -6.6], angle: .12, distance: 17.5, height: 2.6 }, // heave-ho
    { t: 9.8, look: [2, 4.2, -10.5], angle: -.1, distance: 20, height: 3 }, // into the sea
    { t: 12.4, look: [1.8, 5.2, -12.6], angle: .06, distance: 21, height: 1.8 }, // seven sails
    { t: 13.9, look: [1.2, 3.2, -9], angle: .301, distance: 13.15, height: -1.5 }, // and home to where we stand
  ],
});
const shot = (duration, keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const SULAWESI_STORIES = Object.freeze({
  sails: Object.freeze({ end: 8.4, plan: shot(8.6, [{ t: 1.6, look: [1.8, 5.6, -13], angle: -.12, distance: 19, height: 1.2 }, { t: 6.4, look: [1.8, 5.6, -13], angle: .08, distance: 19, height: 1.2 }]) }),
  knock: Object.freeze({ end: 6.6, plan: shot(6.8, [{ t: 1.6, look: [-8.4, 1.3, -6.8], angle: .36, distance: 7.6, height: 2.5 }, { t: 5, look: [-8.4, 1.3, -6.8], angle: .2, distance: 7.6, height: 2.5 }]) }),
  sea: Object.freeze({ end: 8, plan: shot(8.2, [{ t: 1.8, look: [2.6, 4.2, -13], angle: -.2, distance: 19, height: 3 }, { t: 6, look: [3.4, 4.2, -13], angle: -.06, distance: 19, height: 3 }]) }),
});
export const BIMO_HEAVE = Object.freeze({ end: 3.6 });

/** The mooring ropes from the bow to the pullers' hands, and the log rollers under the keel. */
function createGear(THREE, scene) {
  const holder = addGroup(THREE, scene, 'Launch gear');
  const ropes = createInstances(THREE, holder, 'Ropes', new THREE.CylinderGeometry(.035, .035, 1, 6), lambert(THREE, 0xc8a060), PULLERS.length);
  const logs = createInstances(THREE, holder, 'Log rollers', new THREE.CylinderGeometry(.2, .2, 11, 9).rotateZ(Math.PI / 2), lambert(THREE, 0x8a5a34), 7);
  const up = new THREE.Vector3(0, 1, 0), way = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
  return {
    rope(i, from, to) { way.set(to[0] - from[0], to[1] - from[1], to[2] - from[2]); const long = way.length(); e.setFromQuaternion(q.setFromUnitVectors(up, way.normalize()), 'YXZ'); ropes.put(i, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2], [1, long, 1], [e.x, e.y, e.z]); },
    show(on) { ropes.mesh.visible = on; },
    roll(turn) { for (let i = 0; i < 7; i++) logs.put(i, [L.ship.x + 1, .2, L.ship.z + 1.2 - i * .72], 1, [turn, 0, 0]); },
  };
}

export function createSulawesiScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'sulawesi'), ...SULAWESI_POSE, renderScene: scene });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  setupSceneLighting(THREE, scene, { sky: 0xcfeefa, fog: [42, 130], fogColor: 0xd4eef8, hemisphere: [0xffffff, 0xb0986a, 2.1], sun: { color: 0xfff0c8, intensity: 2.2, position: [-7, 12, 8] } });
  const shore = createShore(THREE, scene, kit, { sound }), ship = createPinisi(THREE, scene, kit, { x: L.ship.x, z: L.ship.z, size: SHIP_SIZE, sound }), gear = createGear(THREE, scene);
  const person = (id, spot, options) => createPerson(THREE, scene, kit, id, { ...L[spot], id: spot, sound, ...options });
  const nara = person('nara', 'nara'), bimo = person('bimo', 'bimo', { cue: 'giggle' });
  const daeng = person('daeng', 'daeng'), pullers = [person('rahman', 'rahman'), person('sule', 'sule'), person('ansar', 'ansar')], aunt = person('bugis', 'aunt'), andi = person('andi', 'andi');
  const watchers = [daeng, ...pullers, aunt, andi], everyone = [nara, bimo, ...watchers];
  const door = createDoor(THREE, scene, kit, { id: 'door', name: 'Magic door', ...L.door, sign: 'sun', lit: 7, sound });
  const sparkles = createSparkles(THREE, scene, { count: 90, fog: false }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1.3, tint });
  const glow = (y, tint, amount) => { const [x, , z] = doorPoint(L.door, .35); sparkle(x, y, z, tint, amount); };

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createSulawesiFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const stories = Object.entries(SULAWESI_STORIES).map(([id, story]) => ({ id, ...story, clock: createActionClock(story.end, { onEnd: calm }) })), call = createActionClock(BIMO_HEAVE.end, { onEnd: calm });
  const busy = () => call.active || stories.some(story => story.clock.active);
  // Nara's taps take turns: the sails open one by one, the pegs are knocked in, the ship sails out among dolphins.
  let next = 0;
  const free = () => !film.playing && !busy() && !nara.busy;
  const naraTap = { cinematic: () => (free() ? stories[next].plan : null), onTap() { if (!free()) { nara.onTap(); return; } stories[next].clock.start(); next = (next + 1) % stories.length; } };
  const bimoTap = createStoryTap({ ready: () => !film.playing && !busy() && !bimo.busy, playing: () => call.active, start: () => call.start(), react: () => bimo.onTap() });
  const heading = new Map();
  const unfold = (t, times) => Math.max(0, Math.min(1, span(t, times)));
  const cues = (list, passed) => { for (const [time, cue] of list) if (passed(time)) sound(cue); };
  /** Where the ship is, 0 on the beach to 1 afloat (`out` further still). */
  function sailTo(u, out = 0) {
    ship.object.position.set(L.ship.x + (L.afloat.x - L.ship.x) * u + out, .413 * (1 - smooth(Math.max(0, u * 2.2 - 1.2))) - .75 * smooth(Math.max(0, u * 2.2 - 1.2)), L.ship.z + (L.afloat.z - L.ship.z) * u);
    ship.float = smooth(Math.max(0, u * 2 - 1)); gear.roll((L.afloat.z - L.ship.z) * Math.min(u, .7) * 4);
  }
  /** The pullers, `u` along their walk down toward the sea, hauling by `pull`; their ropes to the bow. */
  function haul(u, pull, taut) {
    gear.show(taut);
    pullers.forEach((who, i) => {
      const home = L[PULLERS[i]], z = home.z - STEP * u, turn = HEAVE_YAW[PULLERS[i]] - home.yaw;
      Object.assign(who.travel, { weight: 1, x: home.x, z, yaw: home.yaw + Math.atan2(Math.sin(turn), Math.cos(turn)) * pull, walk: pull * (u > .02 && u < .98 ? .7 : 0), carry: pull, bend: -.35 * pull });
      const bow = ship.object.position; gear.rope(i, [bow.x + 4.1 * SHIP_SIZE, bow.y + 2.2 * SHIP_SIZE, bow.z + .3 * SHIP_SIZE + i * .15], [home.x - .35, .95, z]);
    });
  }

  function calm() {
    for (const who of everyone) resetTravel(who.travel);
    for (const who of [nara, bimo]) { who.object.visible = true; heading.set(who, L[who.id].yaw); }
    door.grow = door.fresh = 1; sailTo(1); haul(1, 0, false); ship.lay = 1; ship.open = () => 1; shore.leap = -1;
  }
  function opening(t, dt) {
    door.grow = spring(t, S.door, .12); door.open = hold(t, S.open, .5); door.fresh = spring(t, S.medal, .8);
    for (const [who, plan] of [[nara, S.nara], [bimo, S.bimo]]) { arrive(who, plan, t, dt, heading); if (passed(plan.from + .05)) { sound('pop'); glow(1.5, 0xffd0f0, 16); } }
    ship.lay = smooth(unfold(t, S.plank)); sailTo(smooth(unfold(t, S.launch)));
    const pull = hold(t, S.pull, .5); haul(smooth(unfold(t, S.launch)), pull, t < S.pull[1]);
    ship.open = i => unfold(t, [S.sails[0] + i * .24, S.sails[0] + i * .24 + .6]);
    daeng.travel.point = hold(t, [3.2, 4.6], .5); daeng.travel.drum = hold(t, S.knock, .4); daeng.travel.cheer = hold(t, [10.8, 13], .7);
    for (const who of [nara, bimo]) { who.travel.gaze = hold(t, [10, 12.8], .8); who.travel.cheer = hold(t, [9.4, 11], .5); }
    nara.travel.point = hold(t, [4.2, 6], .6); bimo.travel.clap = hold(t, [5, 6.4], .5); bimo.travel.hop = hold(t, [7.6, 9.2], .5);
    aunt.travel.clap = hold(t, [7.4, 10.4], .7); andi.travel.hop = hold(t, [9.6, 11.6], .6);
    cues([[S.door[0] + .2, 'shimmer'], [S.open[0], 'door'], [S.nara.from + .2, 'steps'], [S.plank[1] - .2, 'knock'], [S.knock[0] + .7, 'knock'], [S.pull[0], 'heave'], [S.pull[0] + 1.5, 'heave'], [S.launch[1] - .8, 'splash'], [S.sails[0], 'sail'], [S.sails[0] + 1.2, 'sail'], [S.medal[0] + .2, 'cheer']], passed);
    if (passed(S.door[0] + .2)) glow(1.4, 0xffd0f0, 26); if (passed(S.launch[1] - .7)) sparkle(L.afloat.x, .5, L.afloat.z + 2, 0xd8f8ff, 30); if (passed(S.medal[0] + .2)) glow(2.1, 0xffe08a, 24);
  }
  function play(dt) {
    for (const { clock: one } of stories) one.update(dt);
    const b = call.update(dt), story = stories.find(one => one.clock.active); // every clock first: an ending one calms everybody
    if (story) {
      const { id, clock: { t, passed } } = story;
      if (id === 'sails') {
        ship.open = i => (t < 1.4 ? 0 : unfold(t, [1.4 + i * .75, 2 + i * .75]));
        for (const who of [nara, bimo]) who.travel.gaze = hold(t, [1, 7.4], .8); nara.travel.clap = hold(t, [6.6, 7.8], .5); bimo.travel.point = hold(t, [2, 5], .5); daeng.travel.point = hold(t, [1.4, 4], .6); for (const who of [...pullers, aunt, andi]) who.travel.cheer = hold(t, [6.2, 7.6], .6);
        cues([...Array.from({ length: SAILS }, (_, i) => [1.45 + i * .75, 'sail']), [6.9, 'cheer']], passed);
      } else if (id === 'knock') {
        daeng.travel.drum = hold(t, [.4, 5.4], .5); for (const who of pullers) who.travel.drum = hold(t, [1, 5], .6);
        nara.travel.clap = hold(t, [1, 5], .6); bimo.travel.hop = .6 * hold(t, [1.6, 4.6], .5); andi.travel.clap = hold(t, [1.4, 5.4], .6); aunt.travel.wave = hold(t, [4, 5.8], .6);
        cues([[.2, 'knock'], [1.4, 'knock'], [2.6, 'knock'], [3.8, 'knock']], passed);
        for (const moment of [.3, 1.5, 2.7, 3.9]) if (passed(moment)) shore.targets.find(entry => entry.id === 'frame').onTap({});
      } else {
        const out = 2.4 * smooth(unfold(t, [.4, 4])) * (1 - smooth(unfold(t, [5, 7.6])));
        sailTo(1, out); shore.leap = t > .8 && t < 7 ? t - .8 : -1;
        for (const who of [nara, bimo]) who.travel.wave = hold(t, [.6, 4], .7); bimo.travel.hop = .6 * hold(t, [2.4, 5.6], .6); nara.travel.cheer = hold(t, [4.6, 6.8], .6); for (const who of watchers) who.travel.wave = hold(t, [1, 5.6], .7);
        cues([[.4, 'sail'], [1.2, 'splash'], [2.4, 'dolphin'], [3.7, 'splash'], [4.8, 'dolphin']], passed);
      }
    }
    if (!call.active) return;
    bimo.travel.carry = hold(b, [.1, 2.6], .45); bimo.travel.bend = -.3 * hold(b, [.4, 2.4], .4); nara.travel.cheer = hold(b, [1, 3], .6); for (const who of pullers) { who.travel.carry = hold(b, [.6, 2.8], .5); who.travel.bend = -.35 * who.travel.carry; } daeng.travel.wave = hold(b, [.8, 2.8], .6);
    cues([[.1, 'heave'], [1.5, 'heave'], [2.4, 'giggle']], call.passed);
  }
  function update(dt) {
    const step = dt > 0 ? dt : 0;
    door.open = 0;
    const t = film.playing ? storyTime : (elapsed += step);
    if (!film.playing) play(step); else opening(t, step);
    passed = () => false;
    for (const thing of [...everyone, ship, door, shore, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [ ...stories.map(story => story.clock), call, bimoTap, ...everyone, ship, door, shore]) thing.reset();
    sparkles.clear(); next = 0; calm(); if (film.playing) { sailTo(0); haul(0, 0, true); ship.lay = 0; ship.open = () => 0; } update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  for (const { object } of [...everyone, ship, door, ...shore.targets]) mergeColoredParts(THREE, object);
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.sulawesi, tapTargets: [
    { ...targetOf(nara), ...naraTap }, { ...targetOf(bimo), onTap: bimoTap.onTap },
    ...[...watchers, ship, door, ...shore.targets].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
