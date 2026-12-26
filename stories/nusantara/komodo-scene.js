import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts, mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { arrive, planArrival, spring } from './arrival.js';
import { createStorySound } from './audio.js';
import { journeyPose } from './camera.js';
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
export const KOMODO_LAYOUT = Object.freeze({
  nara: at(-2.1, 1.5, .5), bimo: at(-.5, 1.8, .35), ranger: at(1.1, .7, .2), door: at(-6.8, -1.6, .75), aunt: at(-6, .9, 1.1), flo: at(-4.9, 2.2, .9),
  hills: at(9.5, -6.5, -1.9), near: at(1.2, -2.7, -1.55), rest: at(4.6, -3.4, -.9),
});
const L = KOMODO_LAYOUT, BABIES = [[-.34, 0], [.34, 1]];
export const komodoGround = (x, z) => {
  if (Math.hypot(x - L.door.x, z - L.door.z) < 1.15) return DOOR.top;
  if (z > -6.8 && z < -1.2 && x > -.8 && x < 10.5) return 1.8; // the dragon, wherever he walks
  if (DENS.some(([px, pz, r]) => Math.hypot(x - px, z - pz) < r)) return 1.8;
  for (const id of ['nara', 'bimo', 'ranger', 'aunt', 'flo']) if (Math.hypot(x - L[id].x, z - L[id].z) < .6) return 2.5;
  return savannaGround(x, z);
};
export const KOMODO_POSE = journeyPose([0, 1.7, -2.2], { orbitGround: komodoGround, back: 10.6 });
export const KOMODO_STEPS = Object.freeze({
  door: [.3, 1.2], open: [1.3, 4], nara: planArrival(L.door, L.nara, 1.4, 3, [[-4.6, 0, .2]]), bimo: planArrival(L.door, L.bimo, 2, 3.6, [[-4.6, 0, .2], [-3.4, 0, 2.7], [-1.8, 0, 2.8]]),
  prints: [3.6, 5.4], stop: [5, 7], come: [5.6, 9], taste: [9, 10.6], home: [10.6, 13], medal: [12.6, 13.3], settle: 14,
});
const S = KOMODO_STEPS;
export const KOMODO_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-5.4, 1.8, -1.7], angle: .3, distance: 9, height: 2.8 }, // the door on the grass
    { t: 2.8, look: [-2.8, 1.5, -.8], angle: .14, distance: 9.6, height: 2.6 },
    { t: 4.6, look: [1.6, .4, -2], angle: -.06, distance: 8, height: 3.4 }, // big footprints
    { t: 6.6, look: [3.6, 1, -3], angle: -.2, distance: 10, height: 2.4 }, // stop, and look
    { t: 9.4, look: [.8, .9, -2.6], angle: .12, distance: 7.6, height: 1.8 }, // the dragon
    { t: 12.4, look: [2.2, 1.2, -3.2], angle: -.06, distance: 11, height: 2.4 },
  ],
});
const shot = (duration, keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const KOMODO_STORIES = Object.freeze({
  spy: Object.freeze({ end: 7.4, plan: shot(7.6, [{ t: 1.8, look: [3.4, 1, -3.4], angle: -.42, distance: 5.4, height: 2.9 }, { t: 5.4, look: [3.4, 1, -3.4], angle: -.6, distance: 5.2, height: 2.9 }]) }),
  climb: Object.freeze({ end: 7.4, plan: shot(7.6, [{ t: 1.8, look: [-4, 1.9, -5.4], angle: .14, distance: 7, height: 2 }, { t: 5.4, look: [-4, 1.9, -5.4], angle: -.12, distance: 7, height: 2 }]) }),
  deer: Object.freeze({ end: 8, plan: shot(8.2, [{ t: 1.8, look: [1.2, 1.4, -8.6], angle: .12, distance: 10, height: 1.8 }, { t: 6, look: [3.6, 1.4, -8.6], angle: -.14, distance: 10, height: 1.8 }]) }),
});
export const BIMO_HUSH = Object.freeze({ end: 4 });

/** Big five-toed prints in the sand along the dragon's way, showing one after another. */
function createPrints(THREE, scene, kit) {
  const holder = addGroup(THREE, scene, 'Footprints'), count = 12;
  const pads = createInstances(THREE, holder, 'Print pads', new THREE.CircleGeometry(.17, 8).rotateX(-Math.PI / 2), lambert(THREE, 0x8a6a40), count), toes = createInstances(THREE, holder, 'Print toes', new THREE.BoxGeometry(.04, .01, .2), lambert(THREE, 0x8a6a40), count * 4);
  const spots = Array.from({ length: count }, (_, i) => [5.6 - i * .46, .02, -2.1 + (i % 2) * .7]);
  return { object: holder, show(u) { spots.forEach(([x, y, z], i) => { const k = u * count > i ? 1 : .001; pads.put(i, [x, y, z], k); for (let j = 0; j < 4; j++) { const a = -Math.PI / 2 + (j - 1.5) * .45; toes.put(i * 4 + j, [x + Math.sin(a) * .24, y, z + Math.cos(a) * .24], k, [0, a, 0]); } }); } };
}

export function createKomodoScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'komodo'), ...KOMODO_POSE, renderScene: scene, intro: KOMODO_INTRO });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  setupSceneLighting(THREE, scene, { sky: 0xfce8c0, fog: [40, 125], fogColor: 0xf4e4c0, hemisphere: [0xfffaf0, 0x9a8448, 2.1], sun: { color: 0xffe8b8, intensity: 2.3, position: [7, 12, 7] } });
  const savanna = createSavanna(THREE, scene, kit, { sound }), prints = createPrints(THREE, scene, kit);
  const dragon = createKomodo(THREE, scene, kit, { id: 'komodo', name: 'Komodo dragon', x: L.rest.x, z: L.rest.z, yaw: L.rest.yaw, size: 1.25, sound });
  const [tx, tz] = SAVANNA.tree;
  const babies = BABIES.map(([dx], i) => createKomodo(THREE, scene, kit, { id: `baby-komodo-${i + 1}`, name: `Baby komodo ${i + 1}`, x: tx + dx, z: tz + .62, yaw: Math.PI, size: .42, young: true, sound }));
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

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => everyone.every(who => !who.busy) || reducedMotion(), onSettle: calm });
  const stories = Object.entries(KOMODO_STORIES).map(([id, story]) => ({ id, ...story, clock: createActionClock(story.end, { onEnd: calm }) })), call = createActionClock(BIMO_HUSH.end, { onEnd: calm });
  const busy = () => call.active || stories.some(story => story.clock.active);
  // Nara's taps take turns: a look through the binoculars, the babies up the tree, the deer trot by.
  let next = 0;
  const free = () => clock.settled && !busy() && !nara.busy;
  const naraTap = { cinematic: () => (free() ? stories[next].plan : null), onTap() { if (!free()) { nara.onTap(); return; } stories[next].clock.start(); next = (next + 1) % stories.length; } };
  const bimoTap = createStoryTap({ ready: () => clock.settled && !busy() && !bimo.busy, playing: () => call.active, start: () => call.start(), react: () => bimo.onTap() });
  const heading = new Map();
  const unfold = (t, times) => Math.max(0, Math.min(1, span(t, times)));
  const cues = (list, passed) => { for (const [time, cue] of list) if (passed(time)) sound(cue); };
  // The dragon's two walks: in from the hills, then off to his resting place.
  const walks = [createPathMover([[L.hills.x, 0, L.hills.z], [5.4, 0, -2.6], [L.near.x, 0, L.near.z]], { smoothing: .45 }), createPathMover([[L.near.x, 0, L.near.z], [1.6, 0, -4.6], [3.4, 0, -4.4], [L.rest.x, 0, L.rest.z]], { smoothing: .5 })];
  let facing = L.rest.yaw;
  const climb = up => babies.forEach((baby, i) => { const u = up(i); baby.object.position.set(tx + BABIES[i][0], .06 + 2.2 * u, tz + .62 - .12 * u); baby.object.rotation.set(-Math.PI / 2 * Math.min(1, u * 5), Math.PI, 0); });

  function calm() {
    for (const who of everyone) resetTravel(who.travel);
    for (const who of [nara, bimo]) { who.object.visible = true; heading.set(who, L[who.id].yaw); }
    door.grow = door.fresh = 1; prints.show(1); savanna.trot = 0; glasses.visible = false; dragon.walk = dragon.look = 0;
    dragon.object.position.set(L.rest.x, 0, L.rest.z); facing = L.rest.yaw; dragon.object.rotation.y = facing;
    for (const baby of babies) baby.walk = baby.look = 0; climb(() => 0);
  }
  function opening(t, dt) {
    door.grow = spring(t, S.door, .12); door.open = hold(t, S.open, .5); door.fresh = spring(t, S.medal, .8);
    for (const [who, plan] of [[nara, S.nara], [bimo, S.bimo]]) { arrive(who, plan, t, dt, heading); if (clock.passed(plan.from + .05)) { sound('pop'); glow(1.5, 0xffd0f0, 16); } }
    prints.show(unfold(t, S.prints));
    const leg = t < S.home[0] ? 0 : 1, times = leg ? S.home : S.come, u = unfold(t, times), { position: [x, , z], yaw } = walks[leg].progress(smooth(u));
    dragon.object.position.set(x, 0, z); facing = turnToward(facing, t < S.come[0] ? L.hills.yaw : u >= 1 ? (leg ? L.rest.yaw : L.near.yaw) : yaw, dt, 2.6); dragon.object.rotation.y = facing;
    dragon.walk = hold(t, [S.come[0], S.come[1] - .3], .3) + hold(t, [S.home[0], S.home[1] - .3], .3); dragon.look = hold(t, S.taste, .5);
    bimo.travel.point = hold(t, [4, 5.4], .5); nara.travel.gasp = hold(t, [5.8, 7], .5); ranger.travel.wide = hold(t, S.stop, .5); aunt.travel.point = hold(t, [7, 9.2], .6); flo.travel.gasp = hold(t, [8.6, 10], .5);
    for (const who of [nara, bimo]) { who.travel.gaze = .25 * hold(t, [7, 12], .8); who.travel.wave = hold(t, [11.2, 12.8], .6); } flo.travel.wave = hold(t, [11.4, 13], .6);
    cues([[S.door[0] + .2, 'shimmer'], [S.open[0], 'door'], [S.nara.from + .2, 'steps'], [S.prints[0], 'stomp'], [S.come[0] + .4, 'stomp'], [S.come[0] + 1.8, 'stomp'], [S.taste[0] + .1, 'hiss'], [S.home[0] + .4, 'stomp'], [S.medal[0] + .2, 'cheer']], clock.passed);
    if (clock.passed(S.door[0] + .2)) glow(1.4, 0xffd0f0, 26); if (clock.passed(S.medal[0] + .2)) glow(2.1, 0xffe08a, 24);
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
        climb(i => smooth(unfold(t, [.6 + i * .7, 3 + i * .7])) * (1 - smooth(unfold(t, [4.4 + i * .5, 6.4 + i * .5]))));
        for (const baby of babies) baby.walk = hold(t, [.6, 6.2], .4);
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
    const t = clock.update(step);
    if (clock.settled) play(step); else opening(t, step);
    for (const thing of [...everyone, dragon, ...babies, others, door, savanna, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, ...stories.map(story => story.clock), call, bimoTap, ...everyone, dragon, ...babies, others, door, savanna]) thing.reset();
    sparkles.clear(); next = 0; calm(); prints.show(0); facing = L.hills.yaw; dragon.object.position.set(L.hills.x, 0, L.hills.z); dragon.object.rotation.y = facing; update(0);
  }
  reset();
  for (const { object } of [...everyone, dragon, ...babies, ...others.all, door, ...savanna.targets]) mergeColoredParts(THREE, object);
  mergeColoredParts(THREE, others.rock);
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.komodo, tapTargets: [
    { ...targetOf(nara), ...naraTap }, { ...targetOf(bimo), onTap: bimoTap.onTap },
    ...[...watchers, dragon, ...babies, ...others.all, door, ...savanna.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
