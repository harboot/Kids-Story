import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts, mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createBengkuluFilm } from './bengkulu-watch.js';
import { createActionClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { arrive, planArrival, spring } from './arrival.js';
import { createStorySound } from './audio.js';
import { journeyPose } from './camera.js';
import { DOOR, createDoor, doorPoint } from './door.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, createKit } from './props.js';
import { createRafflesia } from './rafflesia.js';
import { FOREST, createRainforest, forestGround } from './rainforest.js';

// Scene 3, "Bengkulu: The Giant Flower": out of the magic door into the rainforest, where a
// bud on the ground opens into a Rafflesia while days fly by. Bimo has a sniff. Pee-yew!
const at = (x, z, yaw) => Object.freeze({ x, z, yaw }), { flower: F } = FOREST, FLOWER_SIZE = 1.5;
export const BENGKULU_LAYOUT = Object.freeze({
  nara: at(-1.5, 1.2, .12), bimo: at(1.35, 1.5, -.12), door: at(-4.1, -.3, .6),
  guide: at(-3.4, -4.1, .6), scientist: at(3.3, -4.2, -.55), rafi: at(5.6, -2.8, -.75), yoga: at(6.85, -1.05, -1.1), bunda: at(5.3, 1.35, -1.2), dika: at(4.4, 2.9, -1.2), ayu: at(-5.2, 2.3, 1.3),
});
const L = BENGKULU_LAYOUT;
export const bengkuluGround = (x, z) => {
  if (Math.hypot(x - L.door.x, z - L.door.z) < 1.15) return DOOR.top;
  for (const [id, { x: px, z: pz }] of Object.entries(L)) if (id !== 'door' && Math.hypot(x - px, z - pz) < .6) return 2.4;
  return forestGround(x, z);
};
export const BENGKULU_POSE = journeyPose([F.x, .9, F.z], { orbitGround: bengkuluGround, back: 9, position: Object.freeze([F.x, 3.9, F.z + 9]) });
/** To a place and back home: `go` and `back` are [from, to] in seconds; it faces `yaw` there. */
const errand = (home, [x, z, yaw], go, back) => Object.freeze({ home, go, back, yaw, out: createPathMover([[home.x, 0, home.z], [x, 0, z]]), way: createPathMover([[x, 0, z], [home.x, 0, home.z]]) });
const SNIFF_SPOT = [1, .15, Math.PI + .4];
export const BENGKULU_STEPS = Object.freeze({
  door: [.3, 1.2], open: [1.3, 4], nara: planArrival(L.door, L.nara, 1.6, 2.4), bimo: planArrival(L.door, L.bimo, 2.2, 2.9, [[-.6, 0, 2.5]]),
  days: [4.4, 8.3], bloom: [5, 8.3], wow: [8.3, 9.3], sniff: errand(L.bimo, SNIFF_SPOT, [9.3, 10.1], [11.5, 12.3]), bend: [10.2, 10.9], pew: [11.3, 13], medal: [12.4, 13.1], settle: 13.9,
});
const S = BENGKULU_STEPS;
export const BENGKULU_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-3.2, 1.6, .2], angle: .3, distance: 6, height: 1 }, // the door among the trees
    { t: 2.2, look: [-2.4, 1.4, .5], angle: .2, distance: 6, height: 1.1 },
    { t: 4.6, look: [0, .9, -1.9], angle: .1, distance: 5.6, height: 2 }, // a bud
    { t: 8, look: [0, 1.1, -2.2], angle: -.14, distance: 5.9, height: 2.2 }, // it opens
    { t: 10.2, look: [.3, .9, -2.2], angle: .3, distance: 6.4, height: 2.1 }, // sniff...
    { t: 11.6, look: [.2, 1, -2], angle: .06, distance: 6.8, height: 2.1 }, // pee-yew!
    { t: 13.2, look: [0, .9, -2.4], angle: 0, distance: 8.8, height: 2.9 },
  ],
});
const shot = (duration, keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const BENGKULU_STORIES = Object.freeze({
  again: Object.freeze({ end: 7.4, close: [.3, 2.1], days: [2.3, 5.4], bloom: [2.5, 5.4], glad: [5.4, 6.5], plan: shot(7.6, [{ t: 1.8, look: [0, 1, -2], angle: .16, distance: 5.8, height: 2.1 }, { t: 5, look: [0, 1.1, -2.1], angle: -.14, distance: 5.9, height: 2.2 }]) }),
  measure: Object.freeze({ end: 7, nara: errand(L.nara, [-.62, .15, .08], [.2, 1.3], [5.2, 6.3]), bimo: errand(L.bimo, [1.25, .15, -.12], [.5, 1.5], [5.2, 6.1]), wide: [1.8, 4.1], glad: [4.3, 5], plan: shot(7.2, [{ t: 1.8, look: [.2, 1.3, -1.4], angle: .1, distance: 6, height: 1.9 }, { t: 4.6, look: [.2, 1.3, -1.4], angle: -.08, distance: 6, height: 2 }]) }),
  flies: Object.freeze({ end: 7, swarm: [.5, 4.6], pinch: [1.5, 5.2], plan: shot(7.2, [{ t: 1.6, look: [0, 1.4, -.9], angle: -.12, distance: 6.2, height: 1.5 }, { t: 4.8, look: [0, 1.5, .4], angle: .1, distance: 5.8, height: 1.3 }]) }),
});
export const BIMO_SNIFF = Object.freeze({ end: 5.6, walk: errand(L.bimo, SNIFF_SPOT, [.1, 1], [2.7, 3.5]), bend: [1.2, 2], pew: [2.5, 4.4] });

export function createBengkuluScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'bengkulu'), ...BENGKULU_POSE, renderScene: scene });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  setupSceneLighting(THREE, scene, { sky: 0xbfe4d4, fog: [26, 92], fogColor: 0xcfe8d0, hemisphere: [0xf8fff0, 0x4a8050, 2.2], sun: { color: 0xfff2c0, intensity: 2.2, position: [-5, 12, 8] } });
  const forest = createRainforest(THREE, scene, kit, { sound }), flower = createRafflesia(THREE, scene, kit, { ...F, sound, size: FLOWER_SIZE }), days = createDays(THREE, scene, kit);
  const person = (id, options) => createPerson(THREE, scene, kit, id, { ...L[id], sound, ...options });
  const nara = person('nara'), bimo = person('bimo', { cue: 'giggle' }), guide = person('guide'), scientist = person('scientist'), drummers = [person('rafi', { cue: 'tassa' }), person('yoga', { cue: 'tassa' })], bunda = person('bunda'), dika = person('dika', { cue: 'pew' }), ayu = person('ayu');
  const watchers = [scientist, bunda, dika, ayu], everyone = [nara, bimo, guide, ...drummers, ...watchers];
  const door = createDoor(THREE, scene, kit, { id: 'door', name: 'Magic door', ...L.door, sign: 'sun', lit: 3, sound });
  const sparkles = createSparkles(THREE, scene, { count: 90, fog: false }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1.3, tint });
  const glow = (y, tint, amount) => { const [x, , z] = doorPoint(L.door, .35); sparkle(x, y, z, tint, amount); };

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createBengkuluFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const stories = Object.entries(BENGKULU_STORIES).map(([id, story]) => ({ id, ...story, clock: createActionClock(story.end, { onEnd: calm }) })), sniff = createActionClock(BIMO_SNIFF.end, { onEnd: calm });
  const busy = () => sniff.active || stories.some(story => story.clock.active);
  // Nara's taps take turns: the bud opens again, how wide is it, and here come the flies.
  let next = 0;
  const free = () => !film.playing && !busy() && !nara.busy && !bimo.busy;
  const naraTap = { cinematic: () => (free() ? stories[next].plan : null), onTap() { if (!free()) { nara.onTap(); return; } stories[next].clock.start(); next = (next + 1) % stories.length; } };
  const bimoTap = createStoryTap({ ready: () => !film.playing && !busy() && !bimo.busy, playing: () => sniff.active, start: () => sniff.start(), react: () => bimo.onTap() });
  const heading = new Map();

  function calm() {
    for (const who of everyone) resetTravel(who.travel);
    for (const who of [nara, bimo]) { who.object.visible = true; heading.set(who, L[who.id].yaw); }
    door.grow = door.fresh = 1; flower.bloom = 1; flower.smell = .3; flower.swarm = 0; days.show = 0;
  }
  function run(who, { home, go, back, yaw, out, way }, t, dt) {
    const leaving = t < back[0], spot = leaving ? out.progress(smooth(span(t, go))) : way.progress(smooth(span(t, back))), [x, , z] = spot.position, moving = Math.max(hold(t, [go[0], go[1] - .2], .2), hold(t, [back[0], back[1] - .2], .2));
    heading.set(who, turnToward(heading.get(who), t < go[0] || t > back[1] - .25 ? home.yaw : leaving && t > go[1] - .15 ? yaw : spot.yaw, dt, 6));
    Object.assign(who.travel, { weight: 1, x, z, yaw: heading.get(who), walk: moving });
  }
  const unfold = (t, times) => Math.max(0, Math.min(1, span(t, times)));
  const cues = (list, passed) => { for (const [time, cue] of list) if (passed(time)) sound(cue); };

  function opening(t, dt) {
    door.grow = spring(t, S.door, .12); door.open = hold(t, S.open, .5); door.fresh = spring(t, S.medal, .8);
    arrive(nara, S.nara, t, dt, heading); if (t < S.sniff.go[0]) arrive(bimo, S.bimo, t, dt, heading); else run(bimo, S.sniff, t, dt);
    for (const plan of [S.nara, S.bimo]) if (passed(plan.from + .05)) { sound('pop'); glow(1.5, 0xffd0f0, 16); }
    flower.bloom = smooth(unfold(t, S.bloom)); days.show = hold(t, S.days, .5); days.turn = unfold(t, S.days);
    flower.smell = .3 * smooth(span(t, [9, 9.6])) + .7 * hold(t, [10.4, 12.8], .5);
    guide.travel.point = hold(t, [3.2, 5.4], .7);
    for (const who of [nara, bimo]) who.travel.gasp = hold(t, [S.bloom[1] - 1.2, S.wow[0] - .2], .6);
    nara.travel.cheer = hold(t, S.wow, .6); bimo.travel.hop = hold(t, [S.wow[0], S.wow[1] - .2], .3); for (const who of watchers) who.travel.clap = hold(t, S.wow, .7);
    bimo.travel.bend = hold(t, S.bend, .45); bimo.travel.pinch = hold(t, S.pew, .7); nara.travel.pinch = hold(t, [12, 13.1], .7); dika.travel.pinch = hold(t, [11.8, 13], .7);
    cues([[S.door[0] + .2, 'shimmer'], [S.open[0], 'door'], [S.nara.from + .2, 'steps'], [S.days[0] + .2, 'days'], [S.bloom[1] - .3, 'cheer'], [S.sniff.go[0], 'steps'], [S.bend[0], 'sniff'], [S.pew[0], 'pew'], [S.pew[0] + 1, 'giggle'], [S.medal[0] + .2, 'cheer']], passed);
    if (passed(S.door[0] + .2)) glow(1.4, 0xffd0f0, 26); if (passed(S.bloom[1] - .4)) sparkle(F.x, 1.6, F.z + .4, 0xffe08a, 30); if (passed(S.medal[0] + .2)) glow(2.1, 0xffe08a, 24);
  }
  function play(dt) {
    for (const { clock: one } of stories) one.update(dt);
    const b = sniff.update(dt), story = stories.find(one => one.clock.active); // every clock first: an ending one calms everybody
    if (story) {
      const { id, clock: { t, passed } } = story;
      if (id === 'again') {
        flower.bloom = t < story.close[1] ? 1 - smooth(unfold(t, story.close)) : smooth(unfold(t, story.bloom)); days.show = hold(t, story.days, .5); days.turn = unfold(t, story.days);
        nara.travel.clap = bimo.travel.clap = hold(t, story.glad, .7); for (const who of [ayu, dika, bunda]) who.travel.cheer = hold(t, story.glad, .7); guide.travel.point = hold(t, [.4, 2.6], .7);
        cues([[.3, 'squish'], [story.days[0] + .1, 'days'], [story.bloom[1] - .2, 'cheer']], passed); if (passed(story.bloom[1] - .3)) sparkle(F.x, 1.6, F.z + .4, 0xffe08a, 28);
      } else if (id === 'measure') {
        run(nara, story.nara, t, dt); run(bimo, story.bimo, t, dt); const wide = hold(t, story.wide, .8); nara.travel.wide = wide; bimo.travel.gasp = hold(t, [2.2, 4], .7);
        nara.travel.gasp = bimo.travel.hop = 0; bimo.travel.cheer = nara.travel.cheer = hold(t, story.glad, .7); scientist.travel.point = hold(t, [1.6, 4], .7);
        cues([[.2, 'steps'], [2, 'gasp'], [4.4, 'hello'], [5.2, 'steps']], passed); if (passed(2.4)) { sparkle(L.nara.x + .1, 1.5, .1, 0xffe08a, 10); sparkle(1.2, 1.5, .1, 0xffe08a, 10); }
      } else {
        flower.swarm = hold(t, story.swarm, .6); flower.smell = .3 + .7 * hold(t, [.3, 5], .6); const pinch = hold(t, story.pinch, .7);
        for (const who of [nara, bimo]) who.travel.pinch = pinch; bimo.travel.hop = .5 * pinch; dika.travel.pinch = hold(t, [2, 5.4], .7); guide.travel.wave = hold(t, [3, 4.6], .7);
        cues([[.4, 'flies'], [1.6, 'pew'], [2.4, 'flies'], [4.6, 'giggle']], passed);
      }
    }
    if (!sniff.active) return;
    const { walk, bend, pew } = BIMO_SNIFF; run(bimo, walk, b, dt); bimo.travel.bend = hold(b, bend, .45); bimo.travel.pinch = hold(b, pew, .7); flower.smell = .3 + .7 * hold(b, [1.4, 3.6], .5);
    nara.travel.clap = hold(b, [3.2, 4.4], .7); cues([[.1, 'steps'], [bend[0], 'sniff'], [pew[0], 'pew'], [3.6, 'giggle']], sniff.passed);
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0;
    door.open = 0;
    const t = film.playing ? storyTime : (elapsed += step);
    if (film.playing) opening(t, step); else play(step);
    passed = () => false;
    for (const thing of [...everyone, door, forest, flower, days, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [ ...stories.map(story => story.clock), sniff, bimoTap, ...everyone, door, forest, flower, days]) thing.reset();
    sparkles.clear(); next = 0; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  flower.around.y = 1.7; flower.around.z = 1.3;
  for (const { object } of [...everyone, door, flower, ...forest.targets]) mergeColoredParts(THREE, object);
  mergeRigidParts(THREE, scene);
  // A tap on a drum: its drummer plays along.
  const drums = forest.targets.map(target => { const i = ['dol-1', 'dol-2'].indexOf(target.id); return i < 0 ? target : { ...target, onTap() { target.onTap(); drummers[i].onTap(); } }; });
  return { ...template.complete({ update, reset, music: MUSIC.bengkulu, tapTargets: [
    { ...targetOf(nara), ...naraTap }, { ...targetOf(bimo), onTap: bimoTap.onTap },
    ...[...everyone.slice(2), door, flower, ...drums].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });

/** Time flying by: a little sun and moon that chase each other over the flower (`show` 0..1, `turn` 0..1). */
function createDays(THREE, scene, kit) {
  const { mesh, round, matte } = kit, wheel = addGroup(THREE, scene, 'Days flying by', F.x, 1, F.z - .5), glow = color => new THREE.MeshBasicMaterial({ color });
  const sun = addGroup(THREE, wheel, 'Little sun'), moon = addGroup(THREE, wheel, 'Little moon');
  mesh(round, glow(0xffd84a), 0, 0, 0, .3, .3, .3, sun); for (let i = 0; i < 8; i++) mesh(new THREE.ConeGeometry(.08, .22, 5), glow(0xffb43a), Math.sin(i / 8 * TAU) * .43, Math.cos(i / 8 * TAU) * .43, 0, 1, 1, 1, sun).rotation.z = -i / 8 * TAU;
  mesh(new THREE.TorusGeometry(.24, .1, 7, 18, Math.PI * 1.25), matte(0xf4f0ff), 0, 0, 0, 1, 1, 1, moon).rotation.z = .9;
  const days = {
    show: 0, turn: 0,
    update() { const k = smooth(days.show); wheel.visible = k > .01; [sun, moon].forEach((one, i) => { const a = -Math.PI / 2 + days.turn * TAU * 3 + i * Math.PI; one.position.set(Math.sin(a) * 2.5, Math.cos(a) * 2.5, 0); one.scale.setScalar(Math.max(.01, k * smooth(.5 + Math.cos(a) * 1.6))); }); },
    reset() { days.show = days.turn = 0; days.update(); },
  };
  return days;
}
