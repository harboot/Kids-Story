import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts, mergeRigidParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { arrive, planArrival, spring } from './arrival.js';
import { createStorySound } from './audio.js';
import { journeyPose } from './camera.js';
import { DOOR, createDoor, doorPoint } from './door.js';
import { createKorakora } from './korakora.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createNutmeg } from './nutmeg.js';
import { createPerson } from './people.js';
import { createKit } from './props.js';
import { createSpiceIsle, isleGround } from './spiceisle.js';

// Scene 9, "Maluku: The Spice Islands": a big nutmeg splits open and shows its red mace, its sweet
// smell drifts off in ribbons, the tifa drum booms and two kora-kora race across the bay.
const at = (x, z, yaw) => Object.freeze({ x, z, yaw });
export const MALUKU_LAYOUT = Object.freeze({
  nara: at(-1.7, 1.5, .5), bimo: at(1.1, 1.7, -.45), nutmeg: at(-.3, .5, 0), door: at(-6.6, -1.6, .75),
  drummer: at(3.6, -1.2, -.6), aunt: at(-4.4, -3.2, .3), grandpa: at(5, .8, -1), nona: at(-5.2, 2.2, .9),
  // The two boats: where the race starts and where each ends.
  redStart: at(-14, -8.6, 0), red: at(2.2, -8.6, 0), blueStart: at(-14, -11.6, 0), blue: at(-1.2, -11.6, 0),
});
const L = MALUKU_LAYOUT;
export const malukuGround = (x, z) => {
  if (Math.hypot(x - L.door.x, z - L.door.z) < 1.15) return DOOR.top;
  if (z < -7 && z > -13.5 && x > -18 && x < 10) return 2.2; // the racing boats
  for (const id of ['nara', 'bimo', 'drummer', 'aunt', 'grandpa', 'nona']) if (Math.hypot(x - L[id].x, z - L[id].z) < .6) return 2.5;
  if (Math.hypot(x - L.nutmeg.x, z - L.nutmeg.z) < .8) return 1.6;
  return isleGround(x, z);
};
export const MALUKU_POSE = journeyPose([0, 1.7, -2.4], { orbitGround: malukuGround, back: 10.8 });
export const MALUKU_STEPS = Object.freeze({
  door: [.3, 1.2], open: [1.3, 4], nara: planArrival(L.door, L.nara, 1.4, 3, [[-4.4, 0, .2]]), bimo: planArrival(L.door, L.bimo, 2, 3.8, [[-4.4, 0, .2], [-3.2, 0, 2.8], [-.4, 0, 3]]),
  split: [4.2, 5.4], smell: [5.2, 8.2], drum: [8, 12.6], race: [8.4, 12.4], medal: [12.6, 13.3], settle: 14,
});
const S = MALUKU_STEPS;
export const MALUKU_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-5.2, 1.8, -1.6], angle: .3, distance: 9, height: 2.8 }, // the door among the trees
    { t: 2.8, look: [-2.6, 1.4, -.4], angle: .12, distance: 9, height: 2.8 },
    { t: 4.8, look: [-.4, 1.2, .5], angle: -.06, distance: 5.8, height: 2.8 }, // inside the nutmeg
    { t: 7, look: [-.2, 2, 0], angle: .14, distance: 8, height: 2.4 }, // what smells so good?
    { t: 9.4, look: [-2, 1.2, -9], angle: .1, distance: 11.5, height: 3 }, // boom, boom
    { t: 11.8, look: [.6, 1.2, -9.5], angle: -.12, distance: 11.5, height: 3 },
  ],
});
const shot = (duration, keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const MALUKU_STORIES = Object.freeze({
  nutmeg: Object.freeze({ end: 7, plan: shot(7.2, [{ t: 1.6, look: [-.3, 1.3, .5], angle: .2, distance: 5.6, height: 2.8 }, { t: 5.2, look: [-.3, 1.7, .5], angle: -.18, distance: 5.6, height: 2.8 }]) }),
  race: Object.freeze({ end: 8.4, plan: shot(8.6, [{ t: 1.8, look: [-2.6, 1.1, -10], angle: .16, distance: 11.5, height: 3 }, { t: 6.4, look: [1.2, 1.1, -10], angle: -.14, distance: 11.5, height: 3 }]) }),
  drum: Object.freeze({ end: 7, plan: shot(7.2, [{ t: 1.6, look: [1.6, 1.2, -4.6], angle: -.18, distance: 9.4, height: 3 }, { t: 5.4, look: [.4, 1.2, -5.6], angle: .06, distance: 9.4, height: 3 }]) }),
});
export const BIMO_SPICE = Object.freeze({ end: 4 });

/** The tifa, a tall narrow drum of Maluku, on the sand before its drummer. */
function createTifa(THREE, scene, kit, spot) {
  const { mesh, matte } = kit, group = addGroup(THREE, scene, 'Tifa', spot.x + Math.sin(spot.yaw) * .62, 0, spot.z + Math.cos(spot.yaw) * .62);
  mesh(new THREE.CylinderGeometry(.25, .17, 1.15, 12), matte(0x8a4a24), 0, .575, 0, 1, 1, 1, group); mesh(new THREE.CylinderGeometry(.262, .262, .05, 12), matte(0xf0e0c0), 0, 1.17, 0, 1, 1, 1, group);
  for (const y of [.25, .62, .98]) mesh(new THREE.TorusGeometry(.2 + y * .045, .018, 4, 14).rotateX(Math.PI / 2), matte(0xf2c03a), 0, y, 0, 1, 1, 1, group);
  return group;
}

export function createMalukuScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'maluku'), ...MALUKU_POSE, renderScene: scene, intro: MALUKU_INTRO });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  setupSceneLighting(THREE, scene, { sky: 0xd8f0f4, fog: [44, 135], fogColor: 0xd0e8f0, hemisphere: [0xffffff, 0x6a8a50, 2.1], sun: { color: 0xfff0c8, intensity: 2.2, position: [-6, 12, 9] } });
  const isle = createSpiceIsle(THREE, scene, kit, { sound }), nutmeg = createNutmeg(THREE, scene, kit, { ...L.nutmeg, sound }), tifa = createTifa(THREE, scene, kit, L.drummer);
  const red = createKorakora(THREE, scene, kit, { id: 'kora-red', name: 'Red kora-kora', x: L.red.x, z: L.red.z, color: 0xd8402e, shirt: 0xfaf4e4, sound });
  const blue = createKorakora(THREE, scene, kit, { id: 'kora-blue', name: 'Blue kora-kora', x: L.blue.x, z: L.blue.z, color: 0x2a6ab0, shirt: 0xf2c03a, sound });
  const person = (id, spot, options) => createPerson(THREE, scene, kit, id, { ...L[spot], id: spot, sound, ...options });
  const nara = person('nara', 'nara'), bimo = person('bimo', 'bimo', { cue: 'giggle' }), drummer = person('tifaman', 'drummer', { cue: 'tifa' }), aunt = person('nyong', 'aunt'), grandpa = person('tete', 'grandpa'), nona = person('nona', 'nona');
  const watchers = [drummer, aunt, grandpa, nona], everyone = [nara, bimo, ...watchers];
  const door = createDoor(THREE, scene, kit, { id: 'door', name: 'Magic door', ...L.door, hinge: -1, sign: 'sun', lit: 9, sound });
  const sparkles = createSparkles(THREE, scene, { count: 90, fog: false }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1.3, tint });
  const glow = (y, tint, amount) => { const [x, , z] = doorPoint(L.door, .35); sparkle(x, y, z, tint, amount); };

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => everyone.every(who => !who.busy) || reducedMotion(), onSettle: calm });
  const stories = Object.entries(MALUKU_STORIES).map(([id, story]) => ({ id, ...story, clock: createActionClock(story.end, { onEnd: calm }) })), call = createActionClock(BIMO_SPICE.end, { onEnd: calm });
  const busy = () => call.active || stories.some(story => story.clock.active);
  // Nara's taps take turns: the nutmeg opens, the boats race, the tifa makes the fish jump.
  let next = 0;
  const free = () => clock.settled && !busy() && !nara.busy;
  const naraTap = { cinematic: () => (free() ? stories[next].plan : null), onTap() { if (!free()) { nara.onTap(); return; } stories[next].clock.start(); next = (next + 1) % stories.length; } };
  const bimoTap = createStoryTap({ ready: () => clock.settled && !busy() && !bimo.busy, playing: () => call.active, start: () => call.start(), react: () => bimo.onTap() });
  const heading = new Map();
  const unfold = (t, times) => Math.max(0, Math.min(1, span(t, times)));
  const cues = (list, passed) => { for (const [time, cue] of list) if (passed(time)) sound(cue); };
  /** The boats `u` of the way from the start line (the red one pulls ahead). */
  const race = (u, v = u) => { for (const [boat, from, to, k] of [[red, L.redStart, L.red, u], [blue, L.blueStart, L.blue, v]]) boat.object.position.x = from.x + (to.x - from.x) * k; };
  const drumming = amount => { drummer.travel.drum = amount; };

  function calm() {
    for (const who of everyone) resetTravel(who.travel);
    for (const who of [nara, bimo]) { who.object.visible = true; heading.set(who, L[who.id].yaw); }
    door.grow = door.fresh = 1; race(1); red.row = blue.row = 0; nutmeg.open = 1; nutmeg.smell = .35; isle.jump = -1;
  }
  function opening(t, dt) {
    door.grow = spring(t, S.door, .12); door.open = hold(t, S.open, .5); door.fresh = spring(t, S.medal, .8);
    for (const [who, plan] of [[nara, S.nara], [bimo, S.bimo]]) { arrive(who, plan, t, dt, heading); if (clock.passed(plan.from + .05)) { sound('pop'); glow(1.5, 0xffd0f0, 16); } }
    nutmeg.open = smooth(unfold(t, S.split)); nutmeg.smell = hold(t, S.smell, .7) + .35 * unfold(t, [8.9, 10]);
    const u = unfold(t, S.race); race(u * u * (3 - 2 * u) * .4 + u * .6, u * .35 + smooth(u) * .65); red.row = blue.row = hold(t, [S.race[0], S.race[1] - .4], .4);
    drumming(hold(t, S.drum, .4));
    nara.travel.carry = hold(t, [4, 5.2], .4); nara.travel.wide = hold(t, [5.6, 7], .5); bimo.travel.gasp = hold(t, [5.4, 6.6], .5);
    for (const who of [nara, bimo]) { who.travel.gaze = .3 * hold(t, [9, 11.6], .6); who.travel.cheer = hold(t, [11.8, 13], .6); } bimo.travel.point = hold(t, [9.2, 10.8], .5);
    grandpa.travel.wave = hold(t, [3.4, 5.4], .6); aunt.travel.wave = hold(t, [9.6, 12], .7); nona.travel.hop = hold(t, [10, 12.4], .6); grandpa.travel.clap = hold(t, [11, 13], .7);
    cues([[S.door[0] + .2, 'shimmer'], [S.open[0], 'door'], [S.nara.from + .2, 'steps'], [S.split[0], 'pop'], [S.smell[0] + .2, 'sniff'], [S.drum[0], 'tifa'], [S.drum[0] + 1.4, 'tifa'], [S.race[0] + .6, 'splash'], [S.drum[0] + 2.8, 'tifa'], [S.race[1] - .4, 'cheer'], [S.medal[0] + .2, 'cheer']], clock.passed);
    if (clock.passed(S.door[0] + .2)) glow(1.4, 0xffd0f0, 26); if (clock.passed(S.split[0] + .2)) sparkle(L.nutmeg.x, 1.2, L.nutmeg.z + .4, 0xffd0a0, 24); if (clock.passed(S.medal[0] + .2)) glow(2.1, 0xffe08a, 24);
  }
  function play(dt) {
    for (const { clock: one } of stories) one.update(dt);
    const b = call.update(dt), story = stories.find(one => one.clock.active); // every clock first: an ending one calms everybody
    if (story) {
      const { id, clock: { t, passed } } = story;
      if (id === 'nutmeg') {
        nutmeg.open = t < 3 ? 1 - hold(t, [0, 1.4], .6) : 1; nutmeg.smell = .35 + .65 * hold(t, [2.4, 5.6], .7);
        nara.travel.point = hold(t, [.6, 2.6], .5); nara.travel.wide = hold(t, [3.4, 5.4], .6); bimo.travel.gasp = hold(t, [2.6, 4.2], .5); bimo.travel.clap = hold(t, [5, 6.2], .5); grandpa.travel.point = hold(t, [1.4, 4.4], .6);
        cues([[.4, 'pop'], [2.4, 'pop'], [3, 'sniff'], [4.4, 'sniff']], passed);
        if (passed(2.6)) sparkle(L.nutmeg.x, 1.3, L.nutmeg.z + .4, 0xffd0a0, 20);
      } else if (id === 'race') {
        // Back to the start line, then away again; this time blue wins by a nose.
        if (t < 1.2) race(1); else if (t < 6.8) { const u = unfold(t, [1.6, 6.4]); race(smooth(u) * .9 + u * .1 - .06 * u, smooth(u) * .5 + u * .5 + .08 * u); }
        red.row = blue.row = hold(t, [1.4, 6.2], .5); drumming(hold(t, [1, 6.4], .4));
        for (const who of [nara, bimo]) who.travel.cheer = hold(t, [5.8, 7.4], .6); bimo.travel.point = hold(t, [2, 4.4], .5); nara.travel.clap = hold(t, [2, 5], .6); for (const who of [aunt, grandpa, nona]) who.travel.cheer = hold(t, [3 + (who === nona), 7], .7);
        cues([[1.2, 'tifa'], [2.6, 'splash'], [3.4, 'tifa'], [5, 'splash'], [6.2, 'cheer']], passed);
      } else {
        isle.jump = t > 1 && t < 6 ? t - 1 : -1; drumming(hold(t, [.3, 5.6], .4));
        for (const who of [nara, bimo]) who.travel.clap = hold(t, [.8, 3], .6); bimo.travel.hop = .6 * hold(t, [3, 5.4], .5); nara.travel.point = hold(t, [3, 5], .5); nona.travel.hop = hold(t, [1.4, 5], .6); aunt.travel.clap = hold(t, [1, 5.4], .6);
        cues([[.4, 'tifa'], [1.4, 'splash'], [2.4, 'tifa'], [3.2, 'splash'], [4.4, 'tifa']], passed);
      }
    }
    if (!call.active) return;
    bimo.travel.gasp = hold(b, [.2, 1.2], .5); nutmeg.smell = .35 + .65 * hold(b, [0, 2.4], .5); bimo.travel.bend = hold(b, [1.8, 2], .25); bimo.travel.hop = .5 * hold(b, [2.2, 2.8], .4); nara.travel.clap = hold(b, [2.4, 3.4], .5); grandpa.travel.wave = hold(b, [2, 3.2], .5);
    cues([[.2, 'sniff'], [1.9, 'sniff'], [2.5, 'giggle']], call.passed);
  }
  function update(dt) {
    const step = dt > 0 ? dt : 0;
    door.open = 0;
    const t = clock.update(step);
    if (clock.settled) play(step); else opening(t, step);
    for (const thing of [...everyone, red, blue, nutmeg, door, isle, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, ...stories.map(story => story.clock), call, bimoTap, ...everyone, red, blue, nutmeg, door, isle]) thing.reset();
    sparkles.clear(); next = 0; calm(); race(0); nutmeg.open = nutmeg.smell = 0; update(0);
  }
  reset();
  for (const object of [...[...everyone, red, blue, nutmeg, door, ...isle.targets].map(thing => thing.object), tifa]) mergeColoredParts(THREE, object);
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.maluku, tapTargets: [
    { ...targetOf(nara), ...naraTap }, { ...targetOf(bimo), onTap: bimoTap.onTap },
    ...[...watchers, nutmeg, red, blue, door, ...isle.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
