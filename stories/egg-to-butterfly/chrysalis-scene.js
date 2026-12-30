import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createChrysalisFilm } from './chrysalis-watch.js';
import { createButterfly } from './butterfly.js';
import { milaPose } from './camera.js';
import { createCaterpillar } from './caterpillar.js';
import { createChrysalis } from './chrysalis.js';
import { addCritters, addOtto } from './critters.js';
import { createDays } from './days.js';
import { SIZE } from './growing-scene.js';
import { J, LONG, PAD_X, TWIG, UNDER, addSilkPad } from './hanging-scene.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { addTreeLife, createOrchard, orchardGround } from './orchard.js';
import { TAU, chance, createInstances, createPropSet, createReaction } from './props.js';
import { addSky } from './sky.js';
import { addSummerLife } from './summer.js';

// Scene 7, "The Green Sleeping Bag": the same twig, a morning later. Mila hangs like a J; her
// last caterpillar skin opens and slides up, and a soft green chrysalis comes out. Golden dots
// light up one by one. Then days and nights fly by, the blossoms become apples, and the case
// turns see-through: there is a butterfly inside. Every tap on her is the next wonder: she
// wakes up for a moment, she sparkles like a disco ball at night, and she dreams of flying.
const HANG = Object.freeze([PAD_X, TWIG - .3, 0]), MIDDLE = Object.freeze([PAD_X, HANG[1] - 1.35, .05]);
export const CHRYSALIS_LAYOUT = Object.freeze({ middle: MIDDLE, hang: HANG });
export const CHRYSALIS_STEPS = Object.freeze({ split: 1.1, slide: [1.1, 3.1], form: [1.4, 4], fall: [3.2, 4.4], dots: [3.8, 5.2], days: [4.9, 11.2], summer: [5.6, 10.8], clear: [10.6, 12], cheer: [12, 13.1], settle: 13.9 });
const S = CHRYSALIS_STEPS;
export const DAYS = 3, MORNING = .7, NOON = 1.15; // whole days that go by, and the sun's angle before and after
export const CLEAR = .45; // how see-through she stays
export { orchardGround };
export const CHRYSALIS_POSE = milaPose(MIDDLE, { orbitGround: orchardGround });
const Y = MIDDLE[1];
export const CHRYSALIS_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, Y + .3, 0], angle: -.3, distance: 5, height: .2 }, // morning, and she still hangs there
    { t: 1.8, look: [.2, Y + .2, 0], angle: -.05, distance: 3.6, height: 0 }, // her skin opens
    { t: 4.6, look: [.35, Y, 0], angle: .2, distance: 3.5, height: .1 }, // golden dots
    { t: 7, look: [.3, Y + .3, 0], angle: 0, distance: 6.2, height: -.7 }, // day, night, day, night
    { t: 10.4, look: [.3, Y + .2, 0], angle: -.15, distance: 5.6, height: -.5 },
    { t: 12, look: [.35, Y - .1, 0], angle: .08, distance: 3.5, height: 0 }, // who is that?
  ],
});
export const WONDERS = Object.freeze({ order: Object.freeze(['peek', 'disco', 'dream']),
  peek: Object.freeze({ end: 6.4, clear: [.3, 5], awake: [1.3, 4.4] }),
  disco: Object.freeze({ end: 8, night: [.2, 6.6], spin: [.8, 6.4] }),
  dream: Object.freeze({ end: 8.2, fly: [.6, 7] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  peek: view(6.6, { t: 1.4, look: [.35, Y - .25, 0], angle: .1, distance: 3.1, height: -.1 }, { t: 4.6, look: [.35, Y - .25, 0], angle: -.2, distance: 3.2, height: 0 }),
  disco: view(8.2, { t: 1.4, look: [.35, Y, 0], angle: -.3, distance: 4.9, height: -.4 }, { t: 6.2, look: [.35, Y, 0], angle: .35, distance: 4.9, height: -.2 }),
  dream: view(8.4, { t: 1.6, look: [.35, Y + .1, 0], angle: .3, distance: 5.4, height: .2 }, { t: 6.6, look: [.35, Y + .1, 0], angle: -.3, distance: 5.4, height: 0 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window))), lerp = (a, b, k) => a + (b - a) * k, SPECKS = 40, PUFFS = 16;

export function createChrysalisScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'chrysalis'), ...CHRYSALIS_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const lights = setupSceneLighting(THREE, scene, { sky: 0xb4e0f4, fog: [38, 125], fogColor: 0xd4ecf0, hemisphere: [0xffffff, 0x98a878, 2.3], sun: { color: 0xfff0c8, intensity: 2.2, position: [5, 9, 9] } });
  const sky = addSky(THREE, scene, { top: 0x3c94e4, mid: 0x98d4f6, horizon: 0xf0f4e0 }), dome = scene.getObjectByName('Sky dome').material, clouds = scene.getObjectByName('Cloud puffs').material;
  const sound = createStorySound(audio), days = createDays(THREE, scene), tree = createOrchard(THREE, scene, kit), mila = createChrysalis(THREE, scene, kit), pad = addSilkPad(THREE, scene, kit); mila.object.position.set(...HANG);
  // The caterpillar she was: she hangs in her J, and then only the skin is left.
  const track = new THREE.CatmullRomCurve3(Array.from({ length: 6 }, (_, i) => new THREE.Vector3(PAD_X + 1.4 - i * .8, UNDER, 0))), larva = createCaterpillar(THREE, scene, createSceneKit(THREE, scene, { flatShading: true }), track, { name: 'Last skin', grown: true, onTop: true, size: SIZE }), letter = J(THREE);
  let slid = 0, drop = 0, sway = 0;
  larva.curl.at = (u, target) => { letter.getPointAt(u, target).multiplyScalar(1 - .84 * slid); const c = Math.cos(sway), s = Math.sin(sway), { x, y } = target; return target.set(PAD_X + x * c - y * s, UNDER + x * s + y * c, target.z + .5 * slid * smooth(drop * 4)); };

  const set = createPropSet(THREE, scene, sound), nudge = createReaction(() => sound('hello'), { duration: 1.8 });
  addOtto(THREE, set, kit, [3, TWIG + .2, 0], -.35); addTreeLife(THREE, set, kit, ['owl']); addCritters(THREE, set, kit, ['bee']); const life = addSummerLife(THREE, set, kit);

  // Coloured specks of light, and the dream: a small butterfly in a ring of cloud.
  const specks = createInstances(THREE, scene, 'Disco lights', new THREE.OctahedronGeometry(.13, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), SPECKS), rainbow = [0xff6a8a, 0xffb04a, 0xffee5a, 0x7ae88a, 0x6ac8ff, 0xc08aff]; for (let i = 0; i < SPECKS; i++) specks.color(i, rainbow[i % 6]);
  const dream = createButterfly(THREE, scene, kit, { name: 'Dream butterfly', size: .5 }), puffs = createInstances(THREE, scene, 'Dream cloud', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x8a8298, flatShading: true }), PUFFS);
  const sparkles = createSparkles(THREE, scene, { count: 60 }), spot = { x: 0, y: 0, z: 0 }, sparkle = ([x, y, z], tint, amount = 14) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount, spread: 1.4, tint }); };

  let next = 0, now = WONDERS.order[0], joy = 0, sun = NOON, disco = 0, dreaming = 0, dreamAt = 0, rush = 0, dark = 0;
  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createChrysalisFilm({ y: Y, resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const wonder = createActionClock(Math.max(...WONDERS.order.map(key => WONDERS[key].end)), { onEnd: calm });
  function calm() {
    joy = disco = dreaming = rush = dark = sway = 0; sun = NOON; tree.season = 1; mila.object.visible = true; larva.object.visible = false; dream.object.visible = false; pad.spun(1);
    Object.assign(mila, { form: 1, dots: 1, clear: CLEAR, awake: 0, stir: 0, swing: 0, spin: 0, gold: null });
  }
  const ready = () => !film.playing && !wonder.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() { if (!ready()) { nudge.onTap(); return; } now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; wonder.start(); },
  };

  function opening(t) {
    slid = smooth(part(t, S.slide)); drop = part(t, S.fall); sway = .05 * Math.sin(t * 5) * (1 - slid);
    larva.object.visible = drop < 1; larva.object.position.set(.5 * drop, -9 * drop * drop, .8 * drop); larva.object.scale.setScalar(1 - .5 * drop);
    Object.assign(larva, { head: LONG, long: LONG, fat: lerp(1.08, .5, slid), sleep: smooth(part(t, [.3, .9])), rear: 0, look: 0 }); larva.curl.weight = 1; larva.hollow(smooth(part(t, [1.1, 2.2])));
    mila.object.visible = t >= S.split;
    Object.assign(mila, { form: part(t, S.form), dots: part(t, S.dots), clear: CLEAR * smooth(part(t, S.clear)) + .5 * hold(t, [11.4, 12.6], .8), awake: hold(t, [12, 13], .4), stir: .9 * hold(t, [1.6, 3.8], .6) + .5 * hold(t, [11.8, 12.6], .5), swing: 0, spin: 0, gold: null });
    const go = part(t, S.days); sun = lerp(MORNING, NOON + TAU * DAYS, smooth(go)); rush = hold(t, S.days, .6); tree.season = part(t, S.summer); joy = hold(t, S.cheer, .6); disco = dreaming = dark = 0; dream.object.visible = false; pad.spun(1);
    if (passed(.1)) sound('morning');
    if (passed(S.split)) { sound('split'); sparkle([PAD_X, Y, .5], 0xe4ffd0, 12); }
    if (passed(1.9)) sound('wriggle');
    if (passed(S.fall[0])) sound('deflate');
    if (passed(S.dots[0])) sound('paint');
    if (passed(S.days[0] + .4)) sound('daysGoBy');
    if (passed(S.clear[0])) sound('shimmer');
    if (passed(S.cheer[0])) { sound('proud'); sparkle([PAD_X, Y, .8], 0xffd84a, 18); }
  }

  const tint = new THREE.Color();
  function work(n) {
    const I = WONDERS[now];
    if (n >= I.end) { wonder.stop(); return; }
    if (now === 'peek') {
      const open = hold(n, I.clear, 1); mila.clear = lerp(CLEAR, 1, open); mila.awake = hold(n, I.awake, .5); mila.stir = .5 * hold(n, [2.2, 3.8], .5); joy = hold(n, [2, 4.4], .7);
      if (wonder.passed(I.clear[0])) sound('shimmer');
      if (wonder.passed(I.awake[0])) sound('hello');
      if (wonder.passed(2.3)) { sound('giggle'); sparkle([PAD_X, Y - .4, .8], 0xff9ab8, 14); }
      if (wonder.passed(I.awake[1] + .2)) sound('hush');
    } else if (now === 'disco') {
      disco = hold(n, I.night, 1.2); dark = disco; mila.spin = TAU * 3 * smooth(part(n, I.spin)); mila.swing = .12 * disco * Math.sin(n * 3); joy = hold(n, [1.4, 6], .7);
      mila.gold = (i, color) => color.lerp(tint.set(rainbow[(i + Math.floor(n * 3)) % 6]), disco);
      if (wonder.passed(I.night[0])) sound('hush');
      if (wonder.passed(I.spin[0])) sound('disco');
      if (wonder.passed(3.6)) sparkle([PAD_X, Y, .8], 0xff8ad0, 18);
      if (wonder.passed(I.spin[1])) sound('giggle');
    } else {
      dreaming = hold(n, I.fly, .9); dreamAt = n * 1.15; mila.swing = .05 * dreaming * Math.sin(n * 1.6); joy = hold(n, [2, 6], .8) * .6;
      if (wonder.passed(I.fly[0])) sound('shimmer');
      if (wonder.passed(1.6)) sound('flutter');
      if (wonder.passed(3.8)) sound('flutter');
      if (wonder.passed(5.4)) { sound('bells'); sparkle([PAD_X, Y + .8, .9], 0xffc84a, 16); }
    }
  }

  const DAY = new THREE.Color(0xffffff), NIGHT = new THREE.Color(0x2c3a78), CLOUD = clouds.color.clone(), SHADE = new THREE.Color(0x5a6498), GLOW = clouds.emissive.clone(), DEEP = new THREE.Color(0x141c44), HAZE = scene.fog.color.clone(), MIST = new THREE.Color(0x34427c);
  let time = 0;
  function light(k) { dome.color.copy(DAY).lerp(NIGHT, k); clouds.color.copy(CLOUD).lerp(SHADE, k); clouds.emissive.copy(GLOW).lerp(DEEP, k); scene.fog.color.copy(HAZE).lerp(MIST, k); lights.hemisphere.intensity = 2.3 - 1.1 * k; lights.sun.intensity = 2.2 - 1.5 * k; life.light(k); }
  function magic() {
    for (let i = 0; i < SPECKS; i++) { const a = i * 2.39996 + time * 1.1, r = 1.5 + 2.4 * chance(i + 5); specks.put(i, [HANG[0] + Math.sin(a) * r, Y - 1.7 + 3 * chance(i + 50) + .2 * Math.sin(time * 2 + i), Math.cos(a) * r], Math.max(.001, disco * (.6 + .5 * Math.sin(time * 4 + i)))); }
    for (let i = 0; i < PUFFS; i++) { const a = i / PUFFS * TAU + time * .12, size = smooth(dreaming * 1.6 - (i % 5) * .12); puffs.put(i, [HANG[0] + Math.sin(a) * 2.1, Y + .15 * Math.sin(time + i) - 1.75, Math.cos(a) * 2.1], Math.max(.001, size * (.34 + .12 * (i % 3)))); }
    dream.object.visible = dreaming > .01; dream.flap = 1; dream.object.scale.setScalar(Math.max(.01, .5 * smooth(dreaming))); const a = dreamAt; dream.object.position.set(HANG[0] + Math.sin(a) * 1.7, Y + .1 + .55 * Math.sin(a * 1.7), Math.cos(a) * 1.7); dream.object.rotation.y = a + Math.PI / 2; dream.roll = -.25;
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step), touched = nudge.step(step); time += step;
    if (film.playing) opening(t); else { const n = wonder.update(step); if (wonder.active) work(n); else if (n >= 0) calm(); }
    passed = () => false;
    const { stir } = mila; mila.stir = Math.max(stir, .7 * touched);
    light(Math.max(days.set(sun, time), .85 * dark)); magic();
    for (const thing of [tree, mila, larva, dream, sparkles]) thing.update(step); sky.update(step * (1 + 26 * rush));
    mila.stir = stir; set.update(step, joy);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    time = 0; for (const thing of [ wonder, tree, mila, larva, dream, sky, nudge, set]) thing.reset();
    sparkles.clear(); next = 0; now = WONDERS.order[0]; calm(); if (film.playing) opening(0); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.chrysalis, tapTargets: [
    { id: 'mila', object: mila.object, hit: mila.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...set.targets,
  ].map(toTapTarget) }), watch: film };
}
