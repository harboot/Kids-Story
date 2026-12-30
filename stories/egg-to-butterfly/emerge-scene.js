import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createEmergeFilm } from './emerge-watch.js';
import { createButterfly } from './butterfly.js';
import { milaPose } from './camera.js';
import { createChrysalis } from './chrysalis.js';
import { addOtto } from './critters.js';
import { createDays } from './days.js';
import { PAD_X, TWIG, addSilkPad } from './hanging-scene.js';
import { metadata } from './metadata.js';
import { addMorningLife, createMist } from './morning.js';
import { MUSIC } from './music.js';
import { addTreeLife, createOrchard, orchardGround } from './orchard.js';
import { TAU, chance, createInstances, createPropSet, createReaction } from './props.js';
import { addSky } from './sky.js';

// Scene 8, "Crumpled Wings": the same twig on a misty morning. The see-through case opens like
// a little door and Mila climbs out, a butterfly at last, but her wings are wet and crumpled.
// She holds on under her empty case while the mist lifts and the sun comes up, and her wings
// grow wide and smooth. Every tap on her is the next wonder: she fans up a whirl of leaves,
// her wings shine in every colour, and she plays peekaboo behind them.
const HANG = Object.freeze([PAD_X, TWIG - .3, 0]), INSIDE = Object.freeze([PAD_X, 4.05, .02]), DOORSTEP = Object.freeze([PAD_X, 3.85, 1.05]), REST = Object.freeze([PAD_X, 3.1, 1]);
export const MIDDLE = Object.freeze([PAD_X, 3.7, .4]), FULL = 1.15; // her size
const UPRIGHT = -1.32; // she hangs with her head up and her face to the child
export const EMERGE_LAYOUT = Object.freeze({ middle: MIDDLE, rest: REST });
export const EMERGE_STEPS = Object.freeze({ wake: [.4, 1.9], open: [1.9, 3], out: [2.5, 4.3], down: [4.2, 5.4], sad: [5.2, 6.6], unfold: [6, 10.2], sun: [5.6, 10.4], fan: [10.5, 12.2], cheer: [12, 13.1], settle: 13.9 });
const S = EMERGE_STEPS;
export { orchardGround };
export const EMERGE_POSE = milaPose(MIDDLE, { orbitGround: orchardGround });
const [, Y] = MIDDLE, EARLY = .13, LATER = .62; // the sun's angle before and after
export const EMERGE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [.2, 4.7, 0], angle: -.35, distance: 5, height: .1 }, // mist, and somebody stirs
    { t: 1.8, look: [.35, 4.2, .1], angle: -.1, distance: 3.2, height: 0 }, // pop!
    { t: 4, look: [.35, 3.9, .7], angle: -.25, distance: 3.2, height: .1 },
    { t: 5.8, look: [.35, 3.4, .9], angle: .05, distance: 2.9, height: .1 }, // oh, so crumpled
    { t: 9.8, look: [.35, 3.4, .8], angle: .25, distance: 4.6, height: -.1 }, // wider and wider
    { t: 11.8, look: [.35, 3.6, .7], angle: -.1, distance: 4.6, height: -.2 },
  ],
});
export const WONDERS = Object.freeze({ order: Object.freeze(['fan', 'shine', 'peekaboo']),
  fan: Object.freeze({ end: 7, blow: [.3, 5.8] }),
  shine: Object.freeze({ end: 7, glow: [.3, 5.6] }),
  peekaboo: Object.freeze({ end: 9.2, close: Object.freeze([.3, 2.9, 5.5]), shut: 1.1, last: 8.1 }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  fan: view(7.2, { t: 1.6, look: [.35, Y - .2, .5], angle: .3, distance: 5.2, height: .2 }, { t: 5.4, look: [.35, Y - .2, .5], angle: -.3, distance: 5.2, height: 0 }),
  shine: view(7.2, { t: 1.5, look: [.35, 3.3, .8], angle: -.25, distance: 4.4, height: -.2 }, { t: 5.2, look: [.35, 3.3, .8], angle: .25, distance: 4.4, height: -.1 }),
  peekaboo: view(9.4, { t: 1.2, look: [.35, 3.5, .8], angle: .08, distance: 4.8, height: 0 }, { t: 8, look: [.35, 3.5, .8], angle: -.08, distance: 4.8, height: 0 }),
});
export const COSTUMES = Object.freeze(['Flower crown', 'Sunglasses', 'Party hat']);
const part = (t, window) => Math.max(0, Math.min(1, span(t, window))), lerp = (a, b, k) => a + (b - a) * k, LEAVES = 44, DROPS = 10;

export function createEmergeScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'emerge'), ...EMERGE_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true }), { mesh, round, matte } = kit;
  const lights = setupSceneLighting(THREE, scene, { sky: 0xe4e8ea, fog: [14, 70], fogColor: 0xe8ecec, hemisphere: [0xffffff, 0xb0b48c, 2.2], sun: { color: 0xffe4b0, intensity: 2.1, position: [-6, 7, 9] } });
  const sky = addSky(THREE, scene, { top: 0x7cb8e8, mid: 0xd4e6f0, horizon: 0xffe8c0, clouds: { color: 0xffffff, emissive: 0x9a9490 } }), dome = scene.getObjectByName('Sky dome').material;
  const sound = createStorySound(audio), days = createDays(THREE, scene), tree = createOrchard(THREE, scene, kit), mist = createMist(THREE, scene), pad = addSilkPad(THREE, scene, kit);
  const group = addGroup(THREE, scene, 'Mila'), shell = createChrysalis(THREE, group, kit, { name: 'Empty case', door: true }), mila = createButterfly(THREE, group, kit, { name: 'Mila butterfly', size: FULL, face: 1.35 }), hit = createHitBox(THREE, group, { y: Y - .3, radius: 1.8, name: 'Mila hit area' });
  hit.position.x = MIDDLE[0]; hit.position.z = MIDDLE[2]; shell.object.position.set(...HANG); mila.gaze = 1;

  const set = createPropSet(THREE, scene, sound), nudge = createReaction(() => sound('hello'), { duration: 1.8 });
  addOtto(THREE, set, kit, [3, TWIG + .2, 0], -.35); addTreeLife(THREE, set, kit, ['squirrel', 'chime']); addMorningLife(THREE, set, kit);

  // What she wears when she opens her wings: a crown, sunglasses, a party hat.
  const wear = COSTUMES.map(name => addGroup(THREE, mila.head, name)), [crown, glasses, party] = wear;
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, x = Math.sin(a) * .2, z = Math.cos(a) * .19; for (let n = 0; n < 5; n++) { const b = n / 5 * TAU; mesh(round, matte([0xff8ab4, 0xffffff, 0xffb04a][i % 3]), x + Math.sin(b) * .035, .19 + Math.cos(b) * .035, z + .01, .026, .026, .018, crown); } mesh(round, matte(0xffe04a), x, .19, z + .02, .02, .02, .02, crown); }
  for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(.115, .115, .03, 6).rotateX(Math.PI / 2), matte(0x2a2440), s * .13, .05, .235, 1, 1, 1, glasses); mesh(new THREE.TorusGeometry(.115, .02, 5, 14), matte(0xff5a8a), s * .13, .05, .245, 1, 1, 1, glasses); mesh(round, matte(0x9ab8ff), s * .13 - .035, .09, .252, .03, .02, .006, glasses); } mesh(kit.box, matte(0xff5a8a), 0, .07, .25, .06, .02, .02, glasses);
  mesh(new THREE.ConeGeometry(.15, .38, 12), matte(0x5ac4e8), 0, .39, 0, 1, 1, 1, party); for (const [y, r] of [[.27, .126], [.38, .083]]) mesh(new THREE.TorusGeometry(r, .016, 4, 14).rotateX(Math.PI / 2), matte(0xffe04a), 0, y, 0, 1, 1, 1, party); mesh(round, matte(0xff6a8a), 0, .6, 0, .055, .055, .055, party);

  const whirl = createInstances(THREE, scene, 'Leaf whirl', new THREE.IcosahedronGeometry(1, 0).scale(.13, .03, .22), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), LEAVES), tints = [0x8ccc54, 0xffc84a, 0xff9a5a, 0xc4e07a]; for (let i = 0; i < LEAVES; i++) whirl.color(i, tints[i % 4]);
  const drips = createInstances(THREE, scene, 'Wing drips', new THREE.IcosahedronGeometry(.06, 1), new THREE.MeshBasicMaterial({ color: 0xdcf4ff }), DROPS);
  const sparkles = createSparkles(THREE, scene, { count: 60 }), spot = { x: 0, y: 0, z: 0 }, sparkle = ([x, y, z], tint, amount = 14) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount, spread: 1.8, tint }); };

  let next = 0, now = WONDERS.order[0], joy = 0, morning = 1, blow = 0, glow = 0, wet = 0, time = 0;
  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createEmergeFilm({ y: Y, resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const wonder = createActionClock(Math.max(...WONDERS.order.map(key => WONDERS[key].end)), { onEnd: calm });
  const resting = () => .34 + .2 * Math.sin(time * .9); // wide wings that slowly open and close in the sun
  const undress = () => { for (const one of wear) one.visible = false; };
  function calm() {
    joy = blow = glow = wet = 0; morning = tree.season = 1; undress(); pad.spun(1);
    Object.assign(mila, { flap: 0, spread: 1, curl: 0, pitch: UPRIGHT, roll: 0, wrinkle: 0, sweep: 0, fold: resting(), folding: 1, look: 0 }); mila.object.visible = true; mila.object.position.set(...REST); mila.object.scale.setScalar(FULL);
    Object.assign(shell, { form: 1, dots: 1, clear: .72, awake: 0, stir: 0, swing: 0, open: 1, empty: true });
  }
  const ready = () => !film.playing && !wonder.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() { if (!ready()) { nudge.onTap(); return; } now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; wonder.start(); },
  };

  function opening(t) {
    const born = t >= S.out[0], out = smooth(part(t, S.out)), down = smooth(part(t, S.down)), wide = part(t, S.unfold), sad = hold(t, S.sad, .5), fan = hold(t, S.fan, .5);
    Object.assign(shell, { form: 1, dots: 1, clear: lerp(.9, .72, down), awake: hold(t, S.wake, .4), stir: hold(t, [.6, 2.3], .5), swing: .05 * hold(t, [2.6, 5], .5) * Math.sin(t * 4), open: part(t, S.open), empty: born });
    mila.object.visible = born; mila.object.scale.setScalar(FULL * lerp(.62, 1, smooth(part(t, [S.out[0], S.down[1]]))));
    mila.object.position.set(PAD_X, lerp(lerp(INSIDE[1], DOORSTEP[1], out), REST[1], down) + .03 * Math.sin(t * 5) * hold(t, S.out, .4), lerp(lerp(INSIDE[2], DOORSTEP[2], out), REST[2], down));
    Object.assign(mila, { pitch: UPRIGHT + .25 * sad, roll: .08 * Math.sin(t * 4) * hold(t, S.out, .4), wrinkle: 1 - smooth(wide), sweep: .75 * (1 - smooth(wide)), look: .45 * sad * Math.sin((t - S.sad[0]) * 3.4), folding: 1 - fan, fold: lerp(lerp(.5, .1, smooth(wide)), resting(), smooth(part(t, [9.6, 11]))), flap: fan, spread: 1, curl: 0 });
    morning = smooth(part(t, S.sun)); wet = hold(t, [S.out[1], S.unfold[1]], .8); joy = hold(t, S.cheer, .6); blow = glow = 0; tree.season = 1; undress(); pad.spun(1);
    if (passed(.1)) sound('mist');
    if (passed(.7)) sound('wriggle');
    if (passed(S.open[0])) { sound('pop'); sparkle([PAD_X, 4.1, .8], 0xe4ffe8, 14); }
    if (passed(S.down[0])) sound('drip');
    if (passed(S.unfold[0] + .2)) sound('unfold');
    if (passed(S.fan[0])) sound('flutter');
    if (passed(S.cheer[0])) { sound('proud'); sparkle([PAD_X, Y, 1.2], 0xffd84a, 20); }
  }

  function work(n) {
    const I = WONDERS[now];
    if (n >= I.end) { wonder.stop(); return; }
    if (now === 'fan') {
      blow = hold(n, I.blow, 1); mila.flap = blow; mila.folding = 1 - blow; mila.fold = resting(); mila.look = .25 * blow * Math.sin(n * 1.5); joy = hold(n, [1.4, 5.4], .8);
      if (wonder.passed(I.blow[0])) sound('flutter');
      if (wonder.passed(1)) sound('gust');
      if (wonder.passed(2.6)) sound('flutter');
      if (wonder.passed(I.blow[1])) sound('giggle');
    } else if (now === 'shine') {
      glow = hold(n, I.glow, .9); mila.fold = lerp(resting(), .08 + .1 * Math.sin(n * 2.2), glow); joy = hold(n, [2, 5], .8) * .6;
      if (wonder.passed(I.glow[0])) sound('rainbow');
      if (wonder.passed(2.2)) { sound('shimmer'); sparkle([PAD_X - 1.4, Y, 1.3], 0x8ad0ff, 14); }
      if (wonder.passed(3.8)) { sound('shimmer'); sparkle([PAD_X + 1.4, Y, 1.3], 0xff9ad8, 14); }
    } else {
      // Three times: wings shut in front of her, and open again with something new on her head.
      const shut = Math.max(...I.close.map(at => hold(n, [at, at + I.shut], .7))), turn = I.close.filter(at => n >= at + .85).length;
      mila.fold = lerp(resting(), -1.18, shut);
      wear.forEach((one, i) => { one.visible = turn === i + 1 && n < I.last; if (one.visible) one.scale.setScalar(i === 2 ? 1 - smooth(part(n, [I.last - .5, I.last])) + .001 : 1); });
      mila.look = .2 * (1 - shut) * Math.sin(n * 2.4); joy = hold(n, [I.close[2] + 1.6, 8], .5);
      I.close.forEach((at, i) => { if (wonder.passed(at)) sound('breeze'); if (wonder.passed(at + I.shut + .35)) { sound(i === 2 ? 'proud' : 'tada'); sparkle([PAD_X, 4, 1.4], [0xff9ac4, 0x8ad0ff, 0xffe04a][i], 14); } });
      if (wonder.passed(I.last - .3)) sound('giggle');
    }
  }

  const PALE = new THREE.Color(0xb8bcc4), WHITE = new THREE.Color(0xffffff), HAZE = scene.fog.color.clone(), AIR = new THREE.Color(0xd8ecf4), ORANGE = mila.orange.color.clone(), EMBER = mila.orange.emissive.clone(), tint = new THREE.Color();
  function light(k, dt) {
    dome.color.copy(PALE).lerp(WHITE, k); scene.fog.color.copy(HAZE).lerp(AIR, k); scene.fog.near = lerp(14, 38, k); scene.fog.far = lerp(70, 125, k); lights.hemisphere.intensity = 1.8 + .5 * k; lights.sun.intensity = .9 + 1.4 * k; mist.set(1 - .85 * k, dt); days.set(lerp(EARLY, LATER, k), time);
    tint.setHSL((time * .16) % 1, .95, .6); mila.orange.color.copy(ORANGE).lerp(tint, glow); mila.orange.emissive.copy(EMBER).lerp(tint.multiplyScalar(.6), glow);
  }
  function weather() {
    for (let i = 0; i < LEAVES; i++) { const a = i * 2.39996 + time * (1.5 + .5 * chance(i)), r = 1.5 + 2.3 * chance(i + 7) * blow, up = (chance(i + 20) + time * .16) % 1; whirl.put(i, [PAD_X + Math.sin(a) * r, 1.6 + 4 * up, .5 + Math.cos(a) * r], Math.max(.001, blow * Math.sin(Math.PI * up)), [time * 2 + i, a, time * 1.4]); }
    for (let i = 0; i < DROPS; i++) { const u = (time * (.5 + .2 * chance(i)) + i / DROPS) % 1, side = i % 2 ? 1 : -1; drips.put(i, [mila.object.position.x + side * (.35 + .5 * chance(i + 4)), mila.object.position.y - .5 - 5 * u * u, mila.object.position.z], Math.max(.001, wet * Math.min(1, u * 6))); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step), touched = nudge.step(step); time += step;
    if (film.playing) opening(t); else { const n = wonder.update(step); if (wonder.active) work(n); else { if (n >= 0) calm(); mila.fold = resting(); } }
    passed = () => false;
    const { look, roll } = mila, { stir } = shell; mila.look += .3 * touched * Math.sin(t * 2.5); mila.roll += .12 * touched * Math.sin(t * 3); shell.stir = Math.max(stir, shell.empty ? 0 : .7 * touched);
    light(morning, step); weather();
    for (const thing of [tree, shell, mila, sky, sparkles]) thing.update(step);
    Object.assign(mila, { look, roll }); shell.stir = stir; set.update(step, joy);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    time = 0; for (const thing of [ wonder, tree, mist, shell, mila, sky, nudge, set]) thing.reset();
    sparkles.clear(); next = 0; now = WONDERS.order[0]; calm(); if (film.playing) opening(0); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.emerge, tapTargets: [
    { id: 'mila', object: group, hit, cinematic: story.cinematic, onTap: story.onTap },
    ...set.targets,
  ].map(toTapTarget) }), watch: film };
}
