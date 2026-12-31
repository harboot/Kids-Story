import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts, mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createBromoFilm } from './bromo-watch.js';
import { createActionClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { arrive, planArrival, spring } from './arrival.js';
import { createStorySound } from './audio.js';
import { BROMO, CRATER, bromoGround, createBromo } from './bromo.js';
import { journeyPose } from './camera.js';
import { DOOR, createDoor, doorPoint } from './door.js';
import { SEAT, createHorse } from './horse.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, createKit, createInstances } from './props.js';
import { createSmoke } from './smoke.js';

// Scene 4, "East Java: Sunrise at Mount Bromo": out of the magic door into the cold dark of the
// sand sea. Sarongs on, up on two horses, a ride while the sun comes up, and the smoke of the
// crater makes a heart.
const at = (x, z, yaw) => Object.freeze({ x, z, yaw });
/** The ring the horses trot round; an angle is a place on it. */
export const LOOP = Object.freeze({ z: -2.4, rx: 3.4, rz: 2.2 });
const onLoop = a => [LOOP.rx * Math.cos(a), LOOP.z + LOOP.rz * Math.sin(a)];
const stall = (a, yaw, side) => { const [x, z] = onLoop(a); return Object.freeze({ x, z, yaw, angle: a, side: Object.freeze([side, z + .25]) }); };
export const BROMO_LAYOUT = Object.freeze({
  nara: at(-1.05, 1.25, .1), bimo: at(1.15, 1.5, -.12), door: at(-5.6, -2.7, .72),
  horseA: stall(TAU * 5 / 12, .35, -2), horseB: stall(TAU / 12, -.35, 2),
  horseman: at(-5.2, .9, 1.25), horsewoman: at(5.2, -.3, -1.2), maya: at(4.6, 2.2, -1.25), photographer: at(-4.4, 2.8, 2.6),
});
const L = BROMO_LAYOUT;
export const bromoSceneGround = (x, z) => {
  if (Math.hypot(x - L.door.x, z - L.door.z) < 1.15) return DOOR.top;
  if (Math.abs(Math.hypot(x / LOOP.rx, (z - LOOP.z) / LOOP.rz) - 1) < .32) return 3.4; // riders
  for (const id of ['nara', 'bimo', 'horseman', 'horsewoman', 'maya', 'photographer']) if (Math.hypot(x - L[id].x, z - L[id].z) < .6) return 2.4;
  return bromoGround(x, z);
};
export const BROMO_POSE = journeyPose([0, 1.7, -1.2], { orbitGround: bromoSceneGround, back: 9.2 });
const ride = (from, [walk, up, lap, down, back]) => Object.freeze({ walk: [from, from + walk], up: [from + walk, from + walk + up], lap: [from + walk + up, from + walk + up + lap], down: [from + walk + up + lap, from + walk + up + lap + down], back: [from + walk + up + lap + down, from + walk + up + lap + down + back] });
export const BROMO_STEPS = Object.freeze({
  door: [.3, 1.2], open: [1.3, 4.4], nara: planArrival(L.door, L.nara, 1.5, 3.2, [[-3.9, 0, .9]]), bimo: planArrival(L.door, L.bimo, 2.1, 3.8, [[-3.9, 0, .9], [-1.6, 0, 2.6]]),
  cold: [4, 5.1], sarong: 4.7, ride: ride(5.1, [.8, .7, 4.4, .7, .8]), dawn: [5.6, 9.8], heart: [9, 13.2], medal: [12.7, 13.4], settle: 14,
});
const S = BROMO_STEPS;
export const BROMO_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-4.4, 1.6, -2.2], angle: .3, distance: 9, height: 1.8 }, // the door in the dark
    { t: 2.4, look: [-3, 1.4, -.6], angle: .2, distance: 9, height: 1.8 },
    { t: 4.6, look: [0, 1.4, .8], angle: 0, distance: 7, height: 1.2 }, // brr, sarongs
    { t: 6.8, look: [0, 1.8, -1.4], angle: -.2, distance: 9.6, height: 2.2 }, // up on the horses
    { t: 8.8, look: [1.5, 2.6, -4], angle: -.26, distance: 10.6, height: 2.2 }, // the sun comes up
    { t: 10.8, look: [-3, 4.6, -10], angle: .14, distance: 12.5, height: .6 }, // a heart of smoke
    { t: 12.8, look: [-1.5, 2.6, -3], angle: .06, distance: 11, height: 1.6 },
  ],
});
const shot = (duration, keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const BROMO_STORIES = Object.freeze({
  shapes: Object.freeze({ end: 8, plan: shot(8.2, [{ t: 1.8, look: [-4, 5, -12], angle: .1, distance: 12.5, height: .6 }, { t: 6, look: [-4, 5.4, -12], angle: -.08, distance: 12.5, height: .6 }]) }),
  ride: Object.freeze({ end: 8, ride: ride(.2, [.9, .7, 4.6, .7, .8]), plan: shot(8.2, [{ t: 1.8, look: [0, 1.8, -1.8], angle: .22, distance: 10, height: 2.4 }, { t: 5.6, look: [0, 1.8, -2], angle: -.2, distance: 10, height: 2.4 }]) }),
  sunrise: Object.freeze({ end: 7, plan: shot(7.2, [{ t: 1.6, look: [3, 3, -8], angle: -.3, distance: 11.5, height: 1 }, { t: 5, look: [3, 3.4, -8], angle: -.18, distance: 11.5, height: 1 }]) }),
});
export const BIMO_SHIVER = Object.freeze({ end: 3.6 });

export function createBromoScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'bromo'), ...BROMO_POSE, renderScene: scene });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  const lights = setupSceneLighting(THREE, scene, { sky: 0xf0c8a0, fog: [46, 130], fogColor: 0xf0c8a0, hemisphere: [0xfff2e4, 0x8a7460, 2.1], sun: { color: 0xffd8a0, intensity: 2.3, position: [8, 7, -4] } });
  const bromo = createBromo(THREE, scene, kit, { sound }), smoke = createSmoke(THREE, scene, { x: BROMO.bromo[0], y: CRATER, z: BROMO.bromo[1] });
  const person = (id, options) => createPerson(THREE, scene, kit, id, { ...L[id], sound, ...options });
  const nara = person('nara', { sarong: 0x7a4ac0 }), bimo = person('bimo', { cue: 'giggle', sarong: 0xe8a030 });
  const horseman = person('horseman', { sarong: 0x2a7a6a }), horsewoman = person('horsewoman', { sarong: 0x8a3a4a }), maya = person('maya', { sarong: 0x3a8a5a }), photographer = person('photographer', { sarong: 0xc85a3a });
  const watchers = [horseman, horsewoman, maya, photographer], everyone = [nara, bimo, ...watchers];
  const horseA = createHorse(THREE, scene, kit, { id: 'horse-a', name: 'Brown horse', ...L.horseA, coat: 0x9a5a34, cloth: 0xd8402e, sound }), horseB = createHorse(THREE, scene, kit, { id: 'horse-b', name: 'White horse', ...L.horseB, coat: 0xe8dcc8, cloth: 0x3a6ab0, sound }), horses = [horseA, horseB];
  const riders = [[nara, horseA, L.horseA], [bimo, horseB, L.horseB]];
  // More horses wait on the sand for riders.
  const herd = BROMO.herd.map(([x, z, yaw], i) => createHorse(THREE, scene, kit, { id: `horse-${i + 3}`, name: `Waiting horse ${i + 1}`, x, z, yaw, coat: [0x6a3a24, 0xb87a48, 0x3a2e2a, 0xd8c4a0, 0x8a4a2a, 0x7a6a5a][i], cloth: [0x3a7ac0, 0xd8402e, 0xf2a83a, 0x4a9a6a, 0x8a4ac0, 0xd8502e][i], sound }));
  // Sand flies up from the hooves of the trotting horses.
  const hoofDust = createInstances(THREE, scene, 'Hoof dust', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xe4c99c, emissive: 0x3a2c18, transparent: true, opacity: .6, depthWrite: false }), 24);
  let dustTime = 0;
  function kick(step) {
    dustTime += step;
    [horseA, horseB].forEach((horse, h) => {
      const { x, z } = horse.object.position, yaw = horse.object.rotation.y;
      for (let i = 0; i < 12; i++) { const u = (dustTime * 1.6 + i / 12) % 1, side = (i % 2 ? .3 : -.3) * (1 + u), back = .5 + 1.5 * u; hoofDust.put(h * 12 + i, [x - Math.sin(yaw) * back + Math.cos(yaw) * side, .1 + .55 * u, z - Math.cos(yaw) * back - Math.sin(yaw) * side], Math.max(.001, horse.walk * Math.sin(Math.PI * u) * (.14 + .2 * u))); }
    });
  }
  const door = createDoor(THREE, scene, kit, { id: 'door', name: 'Magic door', ...L.door, sign: 'sun', lit: 4, sound });
  const sparkles = createSparkles(THREE, scene, { count: 90, fog: false }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1.3, tint });
  const glow = (y, tint, amount) => { const [x, , z] = doorPoint(L.door, .35); sparkle(x, y, z, tint, amount); };
  const paths = riders.map(([who, , spot]) => ({ to: createPathMover([[L[who.id].x, 0, L[who.id].z], [spot.side[0], 0, spot.side[1]]]), back: createPathMover([[spot.side[0], 0, spot.side[1]], [L[who.id].x, 0, L[who.id].z]]) }));

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createBromoFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const stories = Object.entries(BROMO_STORIES).map(([id, story]) => ({ id, ...story, clock: createActionClock(story.end, { onEnd: calm }) })), shiver = createActionClock(BIMO_SHIVER.end, { onEnd: calm });
  const busy = () => shiver.active || stories.some(story => story.clock.active);
  // Nara's taps take turns: shapes of smoke, a ride on the horses, and the sunrise once more.
  let next = 0;
  const free = () => !film.playing && !busy() && !nara.busy && !bimo.busy;
  const naraTap = { cinematic: () => (free() ? stories[next].plan : null), onTap() { if (!free()) { nara.onTap(); return; } stories[next].clock.start(); next = (next + 1) % stories.length; } };
  const bimoTap = createStoryTap({ ready: () => !film.playing && !busy() && !bimo.busy, playing: () => shiver.active, start: () => shiver.start(), react: () => bimo.onTap() });
  const heading = new Map();
  const unfold = (t, times) => Math.max(0, Math.min(1, span(t, times)));
  const cues = (list, passed) => { for (const [time, cue] of list) if (passed(time)) sound(cue); };
  const stand = () => { for (const [who, horse, spot] of riders) { who.object.position.y = 0; horse.walk = 0; horse.object.position.set(spot.x, 0, spot.z); horse.object.rotation.y = spot.yaw; heading.set(horse, spot.yaw); } };

  function calm() {
    for (const who of everyone) resetTravel(who.travel);
    for (const who of [nara, bimo]) { who.object.visible = true; who.sarong.visible = true; heading.set(who, L[who.id].yaw); }
    stand(); door.grow = door.fresh = 1; bromo.light = 1; smoke.gather = 0; smoke.shape = 'heart';
  }
  /** Walks to the horse, hops on, trots round the ring, hops off and walks home, along `plan`. */
  function trot(plan, t, dt) {
    riders.forEach(([who, horse, spot], i) => {
      const up = smooth(unfold(t, plan.up)) * (1 - smooth(unfold(t, plan.down))), lap = unfold(t, plan.lap), u = lap * lap * (3 - 2 * lap), a = spot.angle + u * TAU, moving = hold(t, [plan.lap[0], plan.lap[1] - .25], .25);
      const [hx, hz] = onLoop(a), tangent = Math.atan2(-LOOP.rx * Math.sin(a), LOOP.rz * Math.cos(a));
      heading.set(horse, turnToward(heading.get(horse), t > plan.lap[0] && t < plan.lap[1] - .4 ? tangent : spot.yaw, dt, 6));
      horse.object.position.set(hx, 0, hz); horse.object.rotation.y = heading.get(horse); horse.walk = moving;
      if (t < plan.walk[0] || t > plan.back[1]) return;
      const leaving = t >= plan.back[0], along = (leaving ? paths[i].back : paths[i].to).progress(smooth(unfold(t, leaving ? plan.back : plan.walk))), walking = Math.max(hold(t, [plan.walk[0], plan.walk[1] - .2], .2), hold(t, [plan.back[0], plan.back[1] - .2], .2));
      const [px, , pz] = along.position, x = px + (hx - px) * up, z = pz + (hz - pz) * up, yaw = up > .05 ? heading.get(horse) : leaving ? (t > plan.back[1] - .25 ? L[who.id].yaw : along.yaw) : along.yaw;
      heading.set(who, turnToward(heading.get(who), yaw, dt, 7));
      Object.assign(who.travel, { weight: 1, x, z, yaw: heading.get(who), walk: walking * (1 - up), ride: up });
      who.object.position.y = (SEAT + .04 - .835 * who.height / 1.82) * up + .45 * Math.sin(Math.PI * up) + .05 * moving * Math.abs(Math.sin(t * 7.5));
    });
  }

  function opening(t, dt) {
    door.grow = spring(t, S.door, .12); door.open = hold(t, S.open, .5); door.fresh = spring(t, S.medal, .8);
    for (const [who, plan] of [[nara, S.nara], [bimo, S.bimo]]) { if (t < S.ride.walk[0]) arrive(who, plan, t, dt, heading); who.sarong.visible = t >= S.sarong; if (passed(plan.from + .05)) { sound('pop'); glow(1.5, 0xffd0f0, 16); } if (passed(S.sarong)) sparkle(who.object.position.x, 1.4, who.object.position.z + .3, 0xffe08a, 8); }
    trot(S.ride, t, dt);
    bromo.light = smooth(unfold(t, S.dawn)); smoke.gather = hold(t, S.heart, .8);
    const cold = hold(t, S.cold, .35); for (const who of [nara, bimo]) who.travel.gasp = cold; bimo.travel.hop = .5 * cold;
    horseman.travel.wave = hold(t, [4.6, 6.4], .7); horsewoman.travel.point = hold(t, [8, 10], .7); photographer.travel.point = hold(t, [9.6, 11.8], .7); maya.travel.cheer = hold(t, [8.4, 9.8], .6); maya.travel.clap = hold(t, [10.6, 12.8], .6); horsewoman.travel.clap = hold(t, [11, 12.8], .6);
    cues([[S.door[0] + .2, 'shimmer'], [S.open[0], 'door'], [S.nara.from + .2, 'steps'], [S.cold[0] + .1, 'brr'], [S.ride.up[0], 'neigh'], [S.ride.lap[0] + .1, 'hooves'], [S.ride.lap[0] + 2.1, 'hooves'], [S.dawn[0] + 1, 'dawn'], [S.heart[0] + .8, 'gasp'], [S.medal[0] + .2, 'cheer']], passed);
    if (passed(S.door[0] + .2)) glow(1.4, 0xffd0f0, 26); if (passed(S.medal[0] + .2)) glow(2.1, 0xffe08a, 24);
  }
  function play(dt) {
    for (const { clock: one } of stories) one.update(dt);
    const b = shiver.update(dt), story = stories.find(one => one.clock.active); // every clock first: an ending one calms everybody
    if (story) {
      const { id, clock: { t, passed } } = story;
      if (id === 'shapes') {
        smoke.shape = t < 2.9 ? 'heart' : t < 5.3 ? 'ring' : 'star'; smoke.gather = Math.max(hold(t, [.2, 2.2], .7), hold(t, [2.9, 4.6], .7), hold(t, [5.3, 7], .7));
        nara.travel.point = hold(t, [.6, 2], .6); bimo.travel.cheer = hold(t, [3.2, 4.6], .6); nara.travel.clap = hold(t, [5.6, 7], .6); for (const who of [maya, horsewoman]) who.travel.clap = hold(t, [3, 7], .7); photographer.travel.point = hold(t, [1, 6.5], .7);
        cues([[.6, 'gasp'], [3.4, 'gasp'], [5.8, 'cheer']], passed);
      } else if (id === 'ride') {
        trot(story.ride, t, dt); horseman.travel.wave = hold(t, [1.8, 5.6], .7); maya.travel.cheer = hold(t, [2.4, 5.4], .7);
        cues([[1.1, 'neigh'], [1.9, 'hooves'], [4.1, 'hooves'], [6.4, 'cheer']], passed);
      } else {
        bromo.light = t < 2 ? 1 - smooth(unfold(t, [.3, 2])) : smooth(unfold(t, [2.3, 5.6]));
        nara.travel.gaze = bimo.travel.gaze = hold(t, [.3, 2.4], .6); const glad = hold(t, [5, 6.3], .6); nara.travel.cheer = bimo.travel.cheer = glad; for (const who of watchers) who.travel.clap = glad;
        cues([[2.6, 'dawn'], [4.8, 'rooster'], [5.4, 'cheer']], passed); if (passed(5.2)) sparkle(2, 3.4, -5, 0xffe08a, 30);
      }
    }
    if (!shiver.active) return;
    const cold = hold(b, [.1, 2.2], .35); bimo.travel.gasp = cold; bimo.travel.hop = .6 * cold; nara.travel.wave = hold(b, [1.8, 3], .5); horsewoman.travel.wave = hold(b, [1.4, 3], .5);
    cues([[.15, 'brr'], [2.4, 'giggle']], shiver.passed);
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0;
    door.open = 0;
    const t = film.playing ? storyTime : (elapsed += step);
    if (film.playing) opening(t, step); else play(step);
    lights.hemisphere.intensity = 1.1 + bromo.light; lights.sun.intensity = .4 + 1.9 * bromo.light;
    scene.background.setHex(0x3a4a78).lerp(dawnSky, bromo.light); scene.fog.color.copy(scene.background);
    passed = () => false;
    for (const thing of [...everyone, ...horses, ...herd, door, bromo, smoke, sparkles]) thing.update(step);
    kick(step);
  }
  const dawnSky = new THREE.Color(0xf0c8a0);
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [ ...stories.map(story => story.clock), shiver, bimoTap, ...everyone, ...horses, ...herd, door, bromo, smoke]) thing.reset();
    dustTime = 0;
    sparkles.clear(); next = 0; calm(); bromo.light = film.playing ? 0 : 1; for (const who of [nara, bimo]) who.sarong.visible = !film.playing; update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  for (const { object } of [...everyone, ...horses, ...herd, door, ...bromo.targets]) mergeColoredParts(THREE, object);
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.bromo, tapTargets: [
    { ...targetOf(nara), ...naraTap }, { ...targetOf(bimo), onTap: bimoTap.onTap },
    ...[...watchers, ...horses, ...herd, door, ...bromo.targets].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
