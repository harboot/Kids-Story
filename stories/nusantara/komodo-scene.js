import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts, mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { arrive, planArrival, spring } from './arrival.js';
import { createKomodoFilm } from './komodo-watch.js';
import { createStorySound } from './audio.js';
import { DOOR, createDoor, doorPoint } from './door.js';
import { createDragons } from './dragons.js';
import { createKomodo } from './komodo.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createInstances, createKit, lambert } from './props.js';
import { DENS, SAVANNA, createSavanna, savannaGround } from './savanna.js';

// Scene 8, "East Nusa Tenggara: The Komodo Dragons": big footprints on the sand, the ranger's
// hand says stop, and a real dragon walks past, tasting the air. The children watch from far
// away, always beside the ranger.
const at = (x, z, yaw) => Object.freeze({ x, z, yaw });
/** Where the child stands: a person's view (user, 2026-12-27), turning on the spot. */
export const KOMODO_EYE = Object.freeze([-2.85, 1.7, -1.29]);
const facing = (x, z) => at(x, z, Math.atan2(KOMODO_EYE[0] - x, KOMODO_EYE[2] - z)); // everybody looks our way
export const KOMODO_LAYOUT = Object.freeze({
  nara: facing(1.07, -3.83), bimo: facing(1.9, -2.3), ranger: facing(3.05, -1.3), door: at(-6.8, -1.6, .75), aunt: facing(1.6, -5.9), flo: facing(.2, -4.9),
  hills: at(11.4, -7.6, -.9), near: at(5.7, -2.6, -1.55), rest: at(7, -4.5, Math.PI / 2),
});
const L = KOMODO_LAYOUT;
/** The slow round the big dragon walks from his resting place, `a` radians round it. */
const patrol = a => ({ x: L.rest.x + 1.6 * Math.sin(a), z: L.rest.z + 1.3 * (Math.cos(a) - 1), yaw: Math.atan2(1.6 * Math.cos(a), -1.3 * Math.sin(a)) });
export const komodoGround = (x, z) => {
  if (Math.hypot(x - L.door.x, z - L.door.z) < 1.15) return DOOR.top;
  if (z > -8.6 && z < -1.6 && x > 4.6 && x < 12) return 1.8; // the dragon, wherever he walks
  if (DENS.some(([px, pz, r]) => Math.hypot(x - px, z - pz) < r)) return 1.8;
  for (const id of ['nara', 'bimo', 'ranger', 'aunt', 'flo']) if (Math.hypot(x - L[id].x, z - L[id].z) < .6) return 2.5;
  return savannaGround(x, z);
};
export const KOMODO_POSE = Object.freeze({
  position: KOMODO_EYE, target: Object.freeze([3.5, 1.2, -4]), rotateInPlace: true, lookUpLimit: 70, lookDownLimit: 40,
  framing: Object.freeze({ verticalFov: 60, maxDistanceScale: 1 }),
});
export const KOMODO_STEPS = Object.freeze({
  door: [.3, 1.2], open: [1.3, 4], nara: planArrival(L.door, L.nara, 1.4, 3, [[-4.6, 0, -3.2], [-1.6, 0, -4.2]]), bimo: planArrival(L.door, L.bimo, 2, 3.6, [[-4.6, 0, -2.6], [-1.4, 0, -2.9]]),
  prints: [3.6, 5.4], stop: [5, 7], come: [5.6, 9], taste: [9, 10.6], home: [10.6, 13], medal: [12.6, 13.3], settle: 14,
});
const S = KOMODO_STEPS;
export const KOMODO_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-5.4, 1.8, -1.7], angle: .3, distance: 9, height: 2.8 }, // the door on the grass
    { t: 2.8, look: [-2.8, 1.5, -1.8], angle: .14, distance: 9.6, height: 2.6 },
    { t: 4.6, look: [7, .4, -3], angle: -.06, distance: 8, height: 3.4 }, // big footprints
    { t: 6.6, look: [6.4, 1, -3.4], angle: -.3, distance: 10, height: 2.4 }, // stop, and look
    { t: 9.4, look: [5.7, .9, -2.8], angle: -.6, distance: 7.6, height: 1.8 }, // the dragon
    { t: 11.6, look: [5, 1.2, -3.8], angle: -1, distance: 9, height: 2 },
    { t: 13.9, look: [3.5, 1.2, -4], angle: -1.167, distance: 6.9, height: .5 }, // and home to where we stand
  ],
});
const shot = (duration, keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const KOMODO_STORIES = Object.freeze({
  spy: Object.freeze({ end: 7.4, plan: shot(7.6, [{ t: 1.8, look: [7, 1, -5.3], angle: -.7, distance: 5.6, height: 3.4 }, { t: 5.4, look: [7, 1, -5.3], angle: -.9, distance: 5.4, height: 3.4 }]) }),
  climb: Object.freeze({ end: 7.4, plan: shot(7.6, [{ t: 1.8, look: [-4, 1.9, -5.4], angle: .14, distance: 7, height: 2 }, { t: 5.4, look: [-4, 1.9, -5.4], angle: -.12, distance: 7, height: 2 }]) }),
  deer: Object.freeze({ end: 8, plan: shot(8.2, [{ t: 1.8, look: [1.2, 1.4, -8.6], angle: .12, distance: 10, height: 1.8 }, { t: 6, look: [3.6, 1.4, -8.6], angle: -.14, distance: 10, height: 1.8 }]) }),
});
export const BIMO_HUSH = Object.freeze({ end: 4 });

/** Big five-toed prints in the sand along the dragon's way, showing one after another. */
function createPrints(THREE, scene, kit) {
  const holder = addGroup(THREE, scene, 'Footprints'), count = 12;
  const pads = createInstances(THREE, holder, 'Print pads', new THREE.CircleGeometry(.17, 8).rotateX(-Math.PI / 2), lambert(THREE, 0x8a6a40), count), toes = createInstances(THREE, holder, 'Print toes', new THREE.BoxGeometry(.04, .01, .2), lambert(THREE, 0x8a6a40), count * 4);
  const spots = Array.from({ length: count }, (_, i) => [10.8 - i * .47, .02, -7 + i * .4 + (i % 2) * .7]);
  return { object: holder, show(u) { spots.forEach(([x, y, z], i) => { const k = u * count > i ? 1 : .001; pads.put(i, [x, y, z], k); for (let j = 0; j < 4; j++) { const a = -Math.PI / 2 + (j - 1.5) * .45; toes.put(i * 4 + j, [x + Math.sin(a) * .24, y, z + Math.cos(a) * .24], k, [0, a, 0]); } }); } };
}

export function createKomodoScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'komodo'), ...KOMODO_POSE, renderScene: scene });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  setupSceneLighting(THREE, scene, { sky: 0xfce8c0, fog: [40, 125], fogColor: 0xf4e4c0, hemisphere: [0xfffaf0, 0x9a8448, 2.1], sun: { color: 0xffe8b8, intensity: 2.3, position: [7, 12, 7] } });
  const savanna = createSavanna(THREE, scene, kit, { sound }), prints = createPrints(THREE, scene, kit);
  const dragon = createKomodo(THREE, scene, kit, { id: 'komodo', name: 'Komodo dragon', x: L.rest.x, z: L.rest.z, yaw: L.rest.yaw, size: 1.25, sound });
  const [tx, tz] = SAVANNA.tree;
  const babies = [0, 1].map(i => createKomodo(THREE, scene, kit, { id: `baby-komodo-${i + 1}`, name: `Baby komodo ${i + 1}`, x: tx, z: tz + (i ? -2.2 : 2.2), yaw: Math.PI / 2 * (i ? -1 : 1), size: .42, young: true, sound }));
  const person = (id, spot, options) => createPerson(THREE, scene, kit, id, { ...L[spot], id: spot, sound, ...options });
  const nara = person('nara', 'nara'), bimo = person('bimo', 'bimo', { cue: 'giggle' }), ranger = person('komodoranger', 'ranger'), aunt = person('floresaunt', 'aunt'), flo = person('flo', 'flo');
  const others = createDragons(THREE, scene, kit, { sound });
  const watchers = [ranger, aunt, flo], everyone = [nara, bimo, ...watchers];
  // The ranger's long forked stick, and Nara's binoculars.
  const { mesh, matte } = kit, stick = addGroup(THREE, ranger.object, 'Ranger stick', -.5, 0, .2), wood = matte(0x8a5a30);
  mesh(new THREE.CylinderGeometry(.03, .035, 2.1, 6), wood, 0, 1.05, 0, 1, 1, 1, stick); for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.022, .028, .34, 5), wood, s * .09, 2.23, 0, 1, 1, 1, stick).rotation.z = -s * .55;
  const glasses = addGroup(THREE, nara.joint('head'), 'Binoculars', 0, .11, .24); for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(.048, .06, .14, 9).rotateX(Math.PI / 2), matte(0x34343c), s * .066, 0, 0, 1, 1, 1, glasses); mesh(new THREE.CircleGeometry(.047, 10), matte(0x9ad8f0), s * .066, 0, .072, 1, 1, 1, glasses); }
  const door = createDoor(THREE, scene, kit, { id: 'door', name: 'Magic door', ...L.door, sign: 'sun', lit: 8, sound });
  const sparkles = createSparkles(THREE, scene, { count: 90, fog: false }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1.3, tint });
  const glow = (y, tint, amount) => { const [x, , z] = doorPoint(L.door, .35); sparkle(x, y, z, tint, amount); };

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createKomodoFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const stories = Object.entries(KOMODO_STORIES).map(([id, story]) => ({ id, ...story, clock: createActionClock(story.end, { onEnd: calm }) })), call = createActionClock(BIMO_HUSH.end, { onEnd: calm });
  const busy = () => call.active || stories.some(story => story.clock.active);
  // Nara's taps take turns: a look through the binoculars, the babies up the tree, the deer trot by.
  let next = 0;
  const free = () => !film.playing && !busy() && !nara.busy;
  const naraTap = { cinematic: () => (free() ? stories[next].plan : null), onTap() { if (!free()) { nara.onTap(); return; } stories[next].clock.start(); next = (next + 1) % stories.length; } };
  const bimoTap = createStoryTap({ ready: () => !film.playing && !busy() && !bimo.busy, playing: () => call.active, start: () => call.start(), react: () => bimo.onTap() });
  const heading = new Map();
  const unfold = (t, times) => Math.max(0, Math.min(1, span(t, times)));
  const cues = (list, passed) => { for (const [time, cue] of list) if (passed(time)) sound(cue); };
  // The dragon's two walks: in from the hills, then off to his resting place.
  const walks = [createPathMover([[L.hills.x, 0, L.hills.z], [8.4, 0, -3.4], [L.near.x, 0, L.near.z]], { smoothing: .45 }), createPathMover([[L.near.x, 0, L.near.z], [5.4, 0, -4.1], [L.rest.x, 0, L.rest.z]], { smoothing: .5 })];
  let facing = L.rest.yaw, round = 0, pace = 0, roam = 0;
  /** The big dragon walks on round his patch; he stops while he lifts his head. */
  function stroll(dt) {
    pace += Math.sign((dragon.look > .2 ? 0 : 1) - pace) * Math.min(Math.abs((dragon.look > .2 ? 0 : 1) - pace), dt * 1.2);
    round += dt * .22 * pace; dragon.walk = pace;
    const { x, z, yaw } = patrol(round); dragon.object.position.set(x, 0, z); dragon.object.rotation.y = facing = yaw;
  }
  /** The young ones walk round the tamarind; `up` 0..1 takes one to the trunk and climbs it. */
  function climb(up = () => 0) {
    babies.forEach((baby, i) => {
      const a = roam + i * Math.PI, u = up(i), near = smooth(Math.min(1, u * 2.5)), rise = smooth(Math.max(0, (u - .4) / .6)), tip = smooth(Math.max(0, Math.min(1, (u - .4) * 5)));
      const r = 2.2 + (1.2 - 2.2) * near + (.5 - 1.2) * tip, turn = smooth(Math.min(1, u * 5));
      baby.object.position.set(tx + Math.sin(a) * r, .06 * tip + 2.2 * rise, tz + Math.cos(a) * r);
      baby.object.rotation.set(-Math.PI / 2 * tip, a + Math.PI / 2 + Math.PI / 2 * turn, 0);
    });
  }

  function calm() {
    for (const who of everyone) resetTravel(who.travel);
    for (const who of [nara, bimo]) { who.object.visible = true; heading.set(who, L[who.id].yaw); }
    door.grow = door.fresh = 1; prints.show(1); savanna.trot = 0; glasses.visible = false; dragon.look = 0;
    for (const baby of babies) baby.look = 0;
  }
  function opening(t, dt) {
    door.grow = spring(t, S.door, .12); door.open = hold(t, S.open, .5); door.fresh = spring(t, S.medal, .8);
    for (const [who, plan] of [[nara, S.nara], [bimo, S.bimo]]) { arrive(who, plan, t, dt, heading); if (passed(plan.from + .05)) { sound('pop'); glow(1.5, 0xffd0f0, 16); } }
    prints.show(unfold(t, S.prints));
    const leg = t < S.home[0] ? 0 : 1, times = leg ? S.home : S.come, u = unfold(t, times), { position: [x, , z], yaw } = walks[leg].progress(smooth(u));
    dragon.object.position.set(x, 0, z); facing = turnToward(facing, t < S.come[0] ? L.hills.yaw : u >= 1 ? (leg ? L.rest.yaw : L.near.yaw) : yaw, dt, 2.6); dragon.object.rotation.y = facing;
    dragon.walk = hold(t, [S.come[0], S.come[1] - .3], .3) + hold(t, [S.home[0], S.home[1] - .3], .3); dragon.look = hold(t, S.taste, .5);
    bimo.travel.point = hold(t, [4, 5.4], .5); nara.travel.gasp = hold(t, [5.8, 7], .5); ranger.travel.wide = hold(t, S.stop, .5); aunt.travel.point = hold(t, [7, 9.2], .6); flo.travel.gasp = hold(t, [8.6, 10], .5);
    for (const who of [nara, bimo]) { who.travel.gaze = .25 * hold(t, [7, 12], .8); who.travel.wave = hold(t, [11.2, 12.8], .6); } flo.travel.wave = hold(t, [11.4, 13], .6);
    cues([[S.door[0] + .2, 'shimmer'], [S.open[0], 'door'], [S.nara.from + .2, 'steps'], [S.prints[0], 'stomp'], [S.come[0] + .4, 'stomp'], [S.come[0] + 1.8, 'stomp'], [S.taste[0] + .1, 'hiss'], [S.home[0] + .4, 'stomp'], [S.medal[0] + .2, 'cheer']], passed);
    if (passed(S.door[0] + .2)) glow(1.4, 0xffd0f0, 26); if (passed(S.medal[0] + .2)) glow(2.1, 0xffe08a, 24);
  }
  function play(dt) {
    for (const { clock: one } of stories) one.update(dt);
    const b = call.update(dt), story = stories.find(one => one.clock.active); // every clock first: an ending one calms everybody
    if (story) {
      const { id, clock: { t, passed } } = story;
      if (id === 'spy') {
        const up = hold(t, [.3, 5.8], .5); nara.travel.gasp = up; glasses.visible = up > .55; dragon.look = hold(t, [1.4, 5.6], .7);
        bimo.travel.point = hold(t, [2, 4.6], .6); ranger.travel.point = hold(t, [.8, 3.6], .6); flo.travel.clap = hold(t, [5.4, 6.6], .5); nara.travel.cheer = hold(t, [6.4, 6.8], .5);
        cues([[1.6, 'hiss'], [3.2, 'hiss'], [4.8, 'hiss']], passed);
      } else if (id === 'climb') {
        climb(i => unfold(t, [.3 + i * .6, 3 + i * .6]) * (1 - unfold(t, [4.4 + i * .5, 6.6 + i * .5])));
        for (const who of [nara, bimo]) who.travel.gaze = hold(t, [.6, 5.6], .7); bimo.travel.hop = .6 * hold(t, [2, 4], .5); nara.travel.clap = hold(t, [5, 6.6], .5); flo.travel.point = hold(t, [1, 4], .6); aunt.travel.wave = hold(t, [4.6, 6.4], .6);
        cues([[.6, 'leaves'], [2.4, 'giggle'], [4.6, 'leaves']], passed);
      } else {
        savanna.trot = unfold(t, [.5, 7.2]);
        for (const who of [nara, bimo]) who.travel.wave = hold(t, [1.4, 5.8], .7); ranger.travel.point = hold(t, [.6, 4], .6); flo.travel.hop = hold(t, [2, 6], .6); aunt.travel.clap = hold(t, [3, 6.6], .6);
        cues([[.6, 'deer'], [2.6, 'hooves'], [4.6, 'deer'], [5.6, 'hooves']], passed);
      }
    }
    if (!call.active) return;
    bimo.travel.point = hold(b, [.2, 1.8], .5); ranger.travel.wide = hold(b, [1, 2.6], .5); nara.travel.gasp = hold(b, [1.4, 2.8], .5); dragon.look = hold(b, [1.4, 3], .6); bimo.travel.wave = hold(b, [2.6, 3.4], .5);
    cues([[.2, 'giggle'], [1.7, 'hiss']], call.passed);
  }
  function update(dt) {
    const step = dt > 0 ? dt : 0;
    door.open = 0;
    const t = film.playing ? storyTime : (elapsed += step);
    if (!film.playing) {
      const climbing = stories[1].clock.active; if (!climbing) roam += step * .3;
      for (const baby of babies) baby.walk = 1;
      climb(); play(step); stroll(step);
    } else { for (const baby of babies) baby.walk = 1; roam += step * .3; climb(); opening(t, step); }
    passed = () => false;
    for (const thing of [...everyone, dragon, ...babies, others, door, savanna, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [ ...stories.map(story => story.clock), call, bimoTap, ...everyone, dragon, ...babies, others, door, savanna]) thing.reset();
    sparkles.clear(); next = 0; round = pace = roam = 0; calm(); climb(); prints.show(film.playing ? 0 : 1); dragon.walk = 0; const place = film.playing ? L.hills : L.rest; facing = place.yaw; dragon.object.position.set(place.x, 0, place.z); dragon.object.rotation.y = facing; update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  for (const { object } of [...everyone, dragon, ...babies, ...others.all, door, ...savanna.targets]) mergeColoredParts(THREE, object);
  mergeColoredParts(THREE, others.rock);
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.komodo, tapTargets: [
    { ...targetOf(nara), ...naraTap }, { ...targetOf(bimo), onTap: bimoTap.onTap },
    ...[...watchers, dragon, ...babies, ...others.all, door, ...savanna.targets].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
