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
import { LAGOON, createLagoon, lagoonGround } from './lagoon.js';
import { createManta } from './manta.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createKit } from './props.js';

// Scene 10, "Southwest Papua: The Magic Sea": Nara and Bimo dive among the manta rays of Raja
// Ampat. Night falls, the ten carvings on the magic door light up one by one, and the door opens
// onto home in West Java, where an angklung is playing.
const at = (x, z, yaw) => Object.freeze({ x, z, yaw });
export const PAPUA_LAYOUT = Object.freeze({
  nara: at(-1.4, .2, .15), bimo: at(.4, .5, -.1), door: at(-5.6, -1.3, .55), mama: at(4.2, -.6, -.9), bapa: at(5.8, -2.4, -.8), yakob: at(3, 2.2, -.8),
});
const L = PAPUA_LAYOUT, SWIM = Object.freeze([[-1.6, 0], [1.4, 1]]);
export const papuaGround = (x, z) => {
  if (Math.hypot(x - L.door.x, z - L.door.z) < 1.15) return DOOR.top;
  if (z >= LAGOON.edge) for (const id of ['nara', 'bimo', 'mama', 'bapa', 'yakob']) if (Math.hypot(x - L[id].x, z - L[id].z) < .6) return 2.5;
  return lagoonGround(x, z);
};
export const PAPUA_POSE = journeyPose([0, 1.7, -2.2], { orbitGround: papuaGround, back: 10.6 });
export const PAPUA_STEPS = Object.freeze({
  door: [.3, 1.1], open: [1.2, 3.2], nara: planArrival(L.door, L.nara, 1.3, 3.4, [[-3.8, 0, .4]]), bimo: planArrival(L.door, L.bimo, 1.8, 4.2, [[-3.8, 0, .4], [-2.6, 0, 1.8], [-.8, 0, 1.8]]),
  swim: [4.2, 8.4], night: [8.4, 9.6], lights: 9.4, step: .22, home: [11.8, 13.4], settle: 14,
});
const S = PAPUA_STEPS;
export const PAPUA_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-4.6, 1.8, -1.4], angle: .25, distance: 9, height: 2.6 }, // the door on the beach
    { t: 2.6, look: [-2, 1.3, -.6], angle: .1, distance: 9.6, height: 2.8 },
    { t: 4.2, look: [0, -1, -8], angle: 0, distance: 9, height: 5.4 }, // into the sea
    { t: 5, look: [0, -2, -13], angle: .06, distance: 6, height: 4.6 },
    { t: 5.8, look: [0, -2.4, -13.2], angle: .12, distance: 6, height: .7 }, // manta rays
    { t: 7.8, look: [.4, -2.4, -13.2], angle: -.14, distance: 6, height: .7 },
    { t: 8.6, look: [-1, -.5, -10], angle: .2, distance: 6, height: 5.4 }, // up again
    { t: 9.6, look: [-4.4, 2, -1.4], angle: .42, distance: 7.6, height: 1.2 }, // ten carvings
    { t: 12, look: [-5.4, 1.6, -1.3], angle: .55, distance: 5.6, height: 1.2 }, // home
  ],
});
const shot = (duration, keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const PAPUA_STORIES = Object.freeze({
  manta: Object.freeze({ end: 8.4, plan: shot(8.6, [{ t: 1.2, look: [0, -1, -8], angle: 0, distance: 9, height: 5.4 }, { t: 2, look: [0, -2, -13], angle: .1, distance: 6, height: 4.6 }, { t: 2.8, look: [0, -2.4, -13.2], angle: .2, distance: 6, height: .8 }, { t: 6, look: [0, -2.4, -13.2], angle: -.2, distance: 6, height: .8 }, { t: 6.8, look: [0, -2, -13], angle: -.1, distance: 6, height: 4.6 }, { t: 7.4, look: [0, -1, -8], angle: 0, distance: 9, height: 5.4 }]) }),
  lights: Object.freeze({ end: 7, plan: shot(7.2, [{ t: 1.4, look: [-4.6, 2, -1.4], angle: .42, distance: 7.2, height: 1.2 }, { t: 5.6, look: [-5.4, 1.6, -1.3], angle: .55, distance: 5.8, height: 1.2 }]) }),
  stars: Object.freeze({ end: 6.6, plan: shot(6.8, [{ t: 1.4, look: [-1, 7, -20], angle: .08, distance: 24, height: -3.5 }, { t: 5, look: [3, 7, -20], angle: -.06, distance: 24, height: -3.5 }]) }),
});
export const BIMO_TURTLE = Object.freeze({ end: 3.8 });

/** What the open door shows at the very end: home in West Java, bamboo, a house and an angklung. */
function createHome(THREE, door, kit) {
  const { mesh, box, round, matte } = kit, view = addGroup(THREE, door.object, 'Home view', 0, .06, .012), { width: W, height: H } = DOOR;
  const flat = color => new THREE.MeshBasicMaterial({ color });
  mesh(box, flat(0xffe0a8), 0, H / 2, 0, W - .06, H - .08, .008, view); mesh(box, flat(0x6ab058), 0, .3, .01, W - .06, .55, .008, view);
  mesh(box, flat(0xc8864a), .2, .82, .018, .6, .5, .006, view); mesh(new THREE.CylinderGeometry(.5, .5, .006, 3).rotateX(-Math.PI / 2), flat(0x5a3a30), .2, 1.24, .024, 1, .6, 1, view); mesh(box, flat(0xfff2c0), .2, .84, .024, .16, .22, .004, view);
  for (const x of [-.5, -.38, .56]) { mesh(box, flat(0x4a8a40), x, 1.2, .022, .05, 1.6, .004, view); for (let i = 0; i < 5; i++) mesh(round, flat(0x58a048), x + (i % 2 ? .08 : -.08), 1.5 + i * .15, .028, .11, .035, .004, view); }
  mesh(box, flat(0x8a5a30), -.2, .78, .034, .5, .04, .004, view); mesh(box, flat(0x8a5a30), -.2, .34, .034, .5, .04, .004, view); for (let i = 0; i < 4; i++) mesh(box, flat(0xe8c868), -.38 + i * .12, .56 + i * .02, .04, .07, .4 - i * .05, .004, view);
  view.visible = false;
  return view;
}

export function createPapuaScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'papua'), ...PAPUA_POSE, renderScene: scene, intro: PAPUA_INTRO });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  const lights = setupSceneLighting(THREE, scene, { sky: 0xd4f4f8, fog: [46, 140], fogColor: 0xcceef4, hemisphere: [0xffffff, 0x608a90, 2.2], sun: { color: 0xfff0c8, intensity: 2.1, position: [6, 12, 8] } });
  const lagoon = createLagoon(THREE, scene, kit, { sound });
  const mantas = [createManta(THREE, scene, kit, { id: 'manta', name: 'Manta ray', x: -2.8, y: -2.2, z: -12.5, yaw: 1.2, size: 1.15, sound }), createManta(THREE, scene, kit, { id: 'manta-2', name: 'Little manta', x: 3.2, y: -2.8, z: -14, yaw: -1.1, size: .75, sound })];
  const person = (id, spot, options) => createPerson(THREE, scene, kit, id, { ...L[spot], id: spot, sound, ...options });
  const nara = person('nara', 'nara'), bimo = person('bimo', 'bimo', { cue: 'giggle' }), mama = person('mama', 'mama'), bapa = person('bapa', 'bapa'), yakob = person('yakob', 'yakob');
  const watchers = [mama, bapa, yakob], everyone = [nara, bimo, ...watchers];
  // The two children again, swimming: each lies flat in a group of its own, with a diving mask.
  const swimmers = ['nara', 'bimo'].map((who, i) => {
    const group = addGroup(THREE, scene, `Swimming ${who}`, SWIM[i][0], -2, -11); group.rotation.order = 'YXZ';
    const figure = createPerson(THREE, group, kit, who, { x: 0, y: -.9, z: 0, id: `swim-${who}`, sound }), glass = addGroup(THREE, figure.joint('head'), 'Diving mask', 0, .1, .23), { mesh, box, matte } = kit;
    mesh(box, matte(i ? 0x3ab0a0 : 0xf2c03a), 0, 0, 0, .34, .15, .06, glass); mesh(box, matte(0xb8ecf8), 0, 0, .035, .28, .09, .01, glass); mesh(new THREE.CylinderGeometry(.022, .022, .36, 6), matte(0xd8402e), i ? -.2 : .2, .12, -.05, 1, 1, 1, glass);
    group.visible = false;
    return { group, figure, i };
  });
  const door = createDoor(THREE, scene, kit, { id: 'door', name: 'Magic door', ...L.door, hinge: -1, sign: 'sun', lit: 10, sound });
  const medallions = []; door.object.traverse(node => { if (node.name === 'Medallion') medallions.push(node); });
  // A ring of light on each carving: they come on one by one.
  const halos = medallions.map(spot => { const halo = new THREE.Mesh(new THREE.TorusGeometry(.112, .022, 5, 18), new THREE.MeshBasicMaterial({ color: 0xfff6a0, fog: false })); halo.name = 'Carving light'; halo.position.copy(spot.position); halo.position.z += .03; door.object.add(halo); return halo; });
  const home = createHome(THREE, door, kit);
  const sparkles = createSparkles(THREE, scene, { count: 90, fog: false }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1.3, tint });
  const glow = (y, tint, amount) => { const [x, , z] = doorPoint(L.door, .35); sparkle(x, y, z, tint, amount); };

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => everyone.every(who => !who.busy) || reducedMotion(), onSettle: calm });
  const stories = Object.entries(PAPUA_STORIES).map(([id, story]) => ({ id, ...story, clock: createActionClock(story.end, { onEnd: calm }) })), call = createActionClock(BIMO_TURTLE.end, { onEnd: calm });
  const busy = () => call.active || stories.some(story => story.clock.active);
  // Nara's taps take turns: a swim with the mantas, the carvings light up again, falling stars.
  let next = 0;
  const free = () => clock.settled && !busy() && !nara.busy;
  const naraTap = { cinematic: () => (free() ? stories[next].plan : null), onTap() { if (!free()) { nara.onTap(); return; } stories[next].clock.start(); next = (next + 1) % stories.length; } };
  const bimoTap = createStoryTap({ ready: () => clock.settled && !busy() && !bimo.busy, playing: () => call.active, start: () => call.start(), react: () => bimo.onTap() });
  const heading = new Map();
  const unfold = (t, times) => Math.max(0, Math.min(1, span(t, times)));
  const cues = (list, passed) => { for (const [time, cue] of list) if (passed(time)) sound(cue); };

  /** A swim of `long` seconds, `t` into it (outside it, the children stand on the beach). */
  function swim(t, long) {
    const on = t >= 0 && t < long, u = on ? t / long : 0, diving = smooth(unfold(u, [0, .2])), rising = smooth(unfold(u, [.84, 1]));
    for (const { group, figure, i } of swimmers) {
      group.visible = on; figure.travel.walk = on ? .8 : 0; figure.travel.cheer = on ? .85 * (1 - hold(u, [.45, .6], .12) * i) : 0; figure.travel.wave = on ? hold(u, [.45, .62], .12) * i : 0;
      const sweep = -1 + 2 * smooth(u), x = SWIM[i][0] + 1.6 * sweep, z = -7 - 4.4 * diving + 4.4 * rising, y = -.2 - 2.1 * diving + 2.1 * rising + .15 * Math.sin(t * 2 + i * 2);
      group.position.set(x, y, z); group.rotation.set(1.25, Math.PI - .5 * sweep * diving, 0);
    }
    for (const who of [nara, bimo]) who.object.visible = !on && (clock.settled || who.object.visible);
    mantas.forEach((manta, i) => {
      // They sweep over the children and back to their places.
      const way = on ? Math.sin(Math.PI * u) : 0, a = on ? smooth(u) * Math.PI * 2 : 0, home = i ? [3.2, -2.8, -14, -1.1] : [-2.8, -2.2, -12.5, 1.2];
      const x = home[0] + (i ? -1 : 1) * 3.4 * (1 - Math.cos(a)) / 2, y = home[1] + .8 * way * (i ? .5 : 1), z = home[2] + (i ? 1.2 : 1.6) * Math.sin(a);
      manta.object.position.set(x, y, z); manta.object.rotation.set(-.2 * way * Math.cos(a), home[3] + a, (i ? -1 : 1) * .25 * way);
    });
  }
  /** `count` carvings lit so far (fractions pop the newest one). */
  function light(count) {
    medallions.forEach((spot, i) => { const u = Math.max(0, Math.min(1, count - i)), pop = 1 + .6 * Math.sin(Math.PI * u); halos[i].visible = u > 0; halos[i].scale.setScalar(Math.max(.01, u) * pop); spot.scale.setScalar(pop); });
  }

  function calm() {
    for (const who of everyone) resetTravel(who.travel);
    for (const who of [nara, bimo]) { who.object.visible = true; heading.set(who, L[who.id].yaw); }
    door.grow = door.fresh = 1; lagoon.night = 1; lagoon.falling = -1; home.visible = false; swim(-1, 1); light(10);
  }
  function opening(t, dt) {
    door.grow = spring(t, S.door, .12); door.open = hold(t, S.open, .4) + hold(t, S.home, .5); home.visible = t >= S.home[0] - .2;
    for (const [who, plan] of [[nara, S.nara], [bimo, S.bimo]]) { if (t < S.swim[1]) { if (t < S.swim[0]) arrive(who, plan, t, dt, heading); } else { who.object.visible = true; Object.assign(who.travel, { weight: 1, x: L[who.id].x, z: L[who.id].z, yaw: L[who.id].yaw, walk: 0 }); } if (clock.passed(plan.from + .05)) { sound('pop'); glow(1.5, 0xffd0f0, 16); } }
    swim(t - S.swim[0], S.swim[1] - S.swim[0]);
    lagoon.night = smooth(unfold(t, S.night)); light((t - S.lights) / S.step);
    // Nara and Bimo turn to the door and wave to home.
    for (const who of [nara, bimo]) { if (t >= S.home[0] - .4) who.travel.yaw = -.9 * hold(t, [S.home[0] - .4, 13.2], .5) + L[who.id].yaw * (1 - hold(t, [S.home[0] - .4, 13.2], .5)); who.travel.wave = hold(t, [S.home[0] + .2, 13.2], .5); }
    mama.travel.wave = hold(t, [2.8, 4.4], .6); yakob.travel.point = hold(t, [4.6, 6.6], .6); bapa.travel.point = hold(t, [10, 12], .6); yakob.travel.cheer = hold(t, [12, 13.2], .6); mama.travel.clap = hold(t, [12, 13.2], .6);
    cues([[S.door[0] + .2, 'shimmer'], [S.open[0], 'door'], [S.nara.from + .2, 'steps'], [S.swim[0], 'splash'], [S.swim[0] + 1, 'bubbles'], [S.swim[0] + 2.6, 'bubbles'], [S.swim[1] - .4, 'splash'], ...Array.from({ length: 10 }, (_, i) => [S.lights + i * S.step, 'carving']), [S.home[0], 'door'], [S.home[0] + .3, 'angklung'], [S.home[1] - .2, 'cheer']], clock.passed);
    if (clock.passed(S.door[0] + .2)) glow(1.4, 0xffd0f0, 26); if (clock.passed(S.swim[0] + .5)) sparkle(0, -.3, -7, 0xd8f8ff, 30); if (clock.passed(S.home[0] + .2)) glow(1.6, 0xffe08a, 30);
  }
  function play(dt) {
    for (const { clock: one } of stories) one.update(dt);
    const b = call.update(dt), story = stories.find(one => one.clock.active); // every clock first: an ending one calms everybody
    if (story) {
      const { id, clock: { t, passed } } = story;
      if (id === 'manta') {
        lagoon.night = 1 - hold(t, [.2, 6.6], 1.1); swim(t - 1, 6.4);
        for (const who of watchers) who.travel.wave = hold(t, [5.4, 7.2], 1); for (const who of [nara, bimo]) who.travel.cheer = hold(t, [7.4, 7.8], .5);
        cues([[1, 'splash'], [2.4, 'bubbles'], [4, 'bubbles'], [5.6, 'bubbles'], [7, 'splash']], passed);
      } else if (id === 'lights') {
        light(t < .8 ? 10 * (1 - unfold(t, [0, .7])) : (t - 1.2) / S.step); door.open = hold(t, [3.8, 5.8], .5); home.visible = t > 3.6 && t < 6.6;
        for (const who of [nara, bimo]) who.travel.clap = hold(t, [3.4, 5.6], .6); for (const who of watchers) who.travel.wave = hold(t, [4.2, 6], .7);
        cues([...Array.from({ length: 10 }, (_, i) => [1.2 + i * S.step, 'carving']), [3.8, 'door'], [4.1, 'angklung']], passed);
      } else {
        lagoon.falling = t > .8 ? t - .8 : -1;
        for (const who of [nara, bimo]) who.travel.gaze = hold(t, [.6, 4.8], .7); nara.travel.point = hold(t, [1.2, 3.6], .5); bimo.travel.hop = .6 * hold(t, [2, 4.4], .5); for (const who of watchers) who.travel.cheer = hold(t, [3.6, 5.2], .6);
        cues([[.9, 'shimmer'], [2, 'shimmer'], [3.1, 'shimmer'], [4, 'cheer']], passed);
      }
    }
    if (!call.active) return;
    bimo.travel.wave = hold(b, [.1, 2.2], .5); bimo.travel.hop = .5 * hold(b, [.3, 2], .4); nara.travel.point = hold(b, [1, 2.6], .5); yakob.travel.hop = hold(b, [1.2, 2.8], .5);
    for (const at of [.6]) if (call.passed(at)) lagoon.targets.find(entry => entry.id === 'turtle').onTap({});
    cues([[.2, 'giggle'], [1.4, 'bubbles']], call.passed);
  }
  function update(dt) {
    const step = dt > 0 ? dt : 0;
    door.open = 0;
    const t = clock.update(step);
    if (clock.settled) play(step); else opening(t, step);
    const { night } = lagoon;
    lights.sun.intensity = 2.1 - 1.5 * night; lights.hemisphere.intensity = 2.2 - .9 * night;
    scene.background.setHex(0xd4f4f8).lerp(dusk, night); scene.fog.color.setHex(0xcceef4).lerp(dusk, night);
    for (const thing of [...everyone, ...swimmers.map(one => one.figure), ...mantas, door, lagoon, sparkles]) thing.update(step);
  }
  const dusk = new THREE.Color(0x283058);
  function reset() {
    for (const thing of [clock, ...stories.map(story => story.clock), call, bimoTap, ...everyone, ...swimmers.map(one => one.figure), ...mantas, door, lagoon]) thing.reset();
    sparkles.clear(); next = 0; calm(); lagoon.night = 0; light(0); update(0);
  }
  reset();
  for (const { object } of [...everyone, ...swimmers.map(one => one.figure), ...mantas, door, ...lagoon.targets]) mergeColoredParts(THREE, object);
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.papua, tapTargets: [
    { ...targetOf(nara), ...naraTap }, { ...targetOf(bimo), onTap: bimoTap.onTap },
    ...[...watchers, ...mantas, door, ...lagoon.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
