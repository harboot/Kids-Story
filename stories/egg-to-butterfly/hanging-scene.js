import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createHangingFilm } from './hanging-watch.js';
import { milaPose } from './camera.js';
import { createCaterpillar } from './caterpillar.js';
import { addOtto } from './critters.js';
import { SIZE } from './growing-scene.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { HEART, addTreeLife, createLimb, createOrchard, orchardGround } from './orchard.js';
import { TAU, chance, createInstances, createPropSet, createReaction } from './props.js';
import { addSky } from './sky.js';

// Scene 6, "Hanging Upside Down": high in an apple tree at sunset. Mila creeps along a limb,
// looks at the evening sun, walks round to the under side of the twig, spins a little pad of
// silk, takes hold of it with her last feet and lets go: she hangs like the letter J. Every
// tap on her is the next wonder: she makes the letters S and O, she glows among the
// fireflies at dusk, and she swings all the way round the twig like an acrobat.
export const LONG = 3.3, PAD_X = .35, UNDER = 5.5, TWIG = 6.01;
export const HANGING_LAYOUT = Object.freeze({ middle: HEART, pad: Object.freeze([PAD_X, UNDER, 0]) });
export const HANGING_STEPS = Object.freeze({ climb: [.1, 2.7], look: [2.5, 3.6], round: [3.7, 5.5], spin: [5.5, 7.2], on: [7.2, 9.1], drop: [9.3, 10.6], swing: 9.9, cheer: [11.9, 13.2], settle: 13.9 });
const S = HANGING_STEPS;
export { orchardGround };
export const HANGING_POSE = milaPose(HEART, { orbitGround: orchardGround });
const Y = HEART[1];
export const HANGING_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-2.6, 6, -1], angle: .3, distance: 7.6, height: 1 }, // the old tree in the evening sun
    { t: 2.6, look: [-.2, 6.4, 0], angle: .05, distance: 3.9, height: .5 },
    { t: 4.6, look: [.9, 5.9, .1], angle: .15, distance: 3.5, height: -.2 }, // round to the other side
    { t: 6.4, look: [.3, 5.5, .1], angle: -.4, distance: 3.1, height: -.4 }, // a little silk
    { t: 8.8, look: [-1, 5.2, 0], angle: -.35, distance: 4.3, height: -.3 },
    { t: 10.6, look: [0, 4.4, 0], angle: .1, distance: 4.5, height: .1 }, // and down
  ],
});
export const WONDERS = Object.freeze({ order: Object.freeze(['letters', 'fireflies', 'trapeze']),
  letters: Object.freeze({ end: 7.4, s: [.4, 2.6], o: [3.4, 5.6] }),
  fireflies: Object.freeze({ end: 7.6, dusk: [.2, 6.2] }),
  trapeze: Object.freeze({ end: 8.2, back: [.2, 1.5], loop: [1.5, 6.5] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  letters: view(7.6, { t: 1.2, look: [.1, Y + .1, 0], angle: 0, distance: 4.3, height: 0 }, { t: 5.8, look: [.1, Y + .1, 0], angle: 0, distance: 4.3, height: .1 }),
  fireflies: view(7.8, { t: 1.6, look: [0, Y, 0], angle: -.35, distance: 4.8, height: -.4 }, { t: 5.8, look: [0, Y, 0], angle: .4, distance: 4.8, height: -.2 }),
  trapeze: view(8.4, { t: 1.4, look: [0, 5.4, 0], angle: .95, distance: 7, height: .4 }, { t: 6.4, look: [0, 5.4, 0], angle: .8, distance: 7, height: .2 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window))), lerp = (a, b, k) => a + (b - a) * k;
const FLIES = 26;
const draw = (THREE, points) => new THREE.CatmullRomCurve3(points.map(([x, y, z = 0]) => new THREE.Vector3(x, y, z)), false, 'centripetal');
/** Her body as the letter J, from the pad (0, 0) down to her head. */
export const J = THREE => draw(THREE, [[0, 0], [.02, -.6], [.02, -1.2], [0, -1.7], [-.16, -2.1, .04], [-.52, -2.3, .1], [-.88, -2.12, .18], [-1, -1.74, .24]]);

/** The pad of silk she holds: a soft knot and threads that spread over the twig; `spun(0..1)`. */
export function addSilkPad(THREE, parent, { mesh, round }) {
  const pad = addGroup(THREE, parent, 'Silk pad', PAD_X, TWIG, 0), silk = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x5a5a5a, flatShading: true }), knot = addGroup(THREE, pad, 'Silk knot', 0, -.23, 0), threads = [];
  mesh(round, silk, 0, 0, 0, .2, .1, .17, knot); mesh(round, silk, .06, -.05, .03, .11, .08, .1, knot);
  for (let i = 0; i < 9; i++) { const thread = addGroup(THREE, pad, 'Silk thread', (i - 4) * .1, 0, 0); mesh(new THREE.TorusGeometry(.225, .014, 4, 16).rotateY(Math.PI / 2), silk, 0, 0, 0, 1, 1, 1, thread); thread.rotation.y = .28 * (chance(i) - .5); threads.push(thread); }
  return { object: pad, spun(k) { knot.scale.setScalar(Math.max(.001, smooth(k))); threads.forEach((thread, i) => thread.scale.setScalar(Math.max(.001, smooth(k * 3 - ((i * 4) % 9) / 9 * 2)))); pad.visible = k > 0; } };
}

export function createHangingScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'hanging'), ...HANGING_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const lights = setupSceneLighting(THREE, scene, { sky: 0xf8b890, fog: [38, 125], fogColor: 0xffc8a0, hemisphere: [0xffe4d8, 0xa87a78, 2.1], sun: { color: 0xffb070, intensity: 2.4, position: [6, 6, 9] } });
  const sky = addSky(THREE, scene, { top: 0x6a6cc4, mid: 0xf49aa8, horizon: 0xffd08a, sun: { direction: [.34, .1, -1], color: 0xfff0b8, size: 10 }, clouds: { color: 0xffc4b8, emissive: 0x8a4a5c } });
  const dome = scene.getObjectByName('Sky dome').material, clouds = scene.getObjectByName('Cloud puffs').material, sound = createStorySound(audio), tree = createOrchard(THREE, scene, kit), limb = createLimb(THREE);

  // Her way: along the top of the limb, round the twig in front of it, and back underneath.
  const top = Array.from({ length: 13 }, (_, i) => { const u = .4 + .435 * i / 12, p = limb.at(u); return p.setY(p.y + limb.radius(u) + .29); }), end = top.at(-1).x;
  const track = new THREE.CatmullRomCurve3([...top, ...[[end + .42, 6.36, .3], [end + .52, 6, .52], [end + .36, 5.62, .38], [end, UNDER, .08], [end - .5, UNDER, 0], [PAD_X, UNDER, 0], [-.6, UNDER, 0], [-1.6, UNDER, 0], [-2.6, UNDER - .02, 0], [-3.6, UNDER - .12, -.05]].map(p => new THREE.Vector3(...p))], false, 'centripetal'), full = track.getLength();
  const lengthNear = (x, y) => { let best = 0, near = Infinity; for (let i = 0; i <= 600; i++) { const p = track.getPointAt(i / 600), d = Math.hypot(p.x - x, p.y - y); if (d < near) { near = d; best = i / 600 * full; } } return best; };
  const topS = lengthNear(end - .1, top.at(-1).y), padS = lengthNear(PAD_X, UNDER), start = LONG + .1, gone = padS + LONG;
  const mila = createCaterpillar(THREE, scene, kit, track, { onTop: true, grown: true, size: SIZE, lift: [-.3, .75, .45], footing: at => Math.max(-1, Math.min(1, (at.y - TWIG) / .4)) });

  const set = createPropSet(THREE, scene, sound), nudge = createReaction(() => sound('hello'), { duration: 1.8 });
  addOtto(THREE, set, kit, [3, TWIG + .2, 0], -.35); addTreeLife(THREE, set, kit);

  const { object: pad, spun } = addSilkPad(THREE, scene, kit);
  const flies = createInstances(THREE, scene, 'Fireflies', new THREE.IcosahedronGeometry(.085, 1), new THREE.MeshBasicMaterial({ color: 0xfff27a }), FLIES);
  const sparkles = createSparkles(THREE, scene, { count: 60 }), spot = { x: 0, y: 0, z: 0 }, sparkle = ([x, y, z], tint, amount = 14) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount, spread: 1.2, tint }); };

  // Letters, drawn from the pad (0, 0) downward; the last point is her head.
  const LETTERS = { j: J(THREE), s: draw(THREE, [[0, 0], [-.5, -.14], [-.74, -.55], [-.45, -.98], [.08, -1.26], [.42, -1.66], [.24, -2.14, .06], [-.28, -2.34, .14], [-.74, -2.12, .22]]), o: draw(THREE, [[0, 0], [-.66, -.24], [-1.02, -.86], [-.84, -1.56], [-.2, -1.96], [.5, -1.72], [.84, -1.02, .06], [.58, -.36, .2]]) };
  let next = 0, now = WONDERS.order[0], joy = 0, dusk = 0, sway = 0, turn = 0, glow = 0; const shape = { s: 0, o: 0 }, a = new THREE.Vector3(), b = new THREE.Vector3();
  mila.curl.at = (u, target) => {
    LETTERS.j.getPointAt(u, a); for (const key of ['s', 'o']) if (shape[key] > 0) a.lerp(LETTERS[key].getPointAt(u, b), shape[key]);
    const c = Math.cos(sway), s = Math.sin(sway), x = a.x * c - a.y * s, down = TWIG - UNDER - (a.x * s + a.y * c), out = a.z; // `down` from the middle of the twig
    return target.set(PAD_X + x, TWIG - down * Math.cos(turn) + out * Math.sin(turn), down * Math.sin(turn) + out * Math.cos(turn));
  };
  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createHangingFilm({ y: Y, resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const wonder = createActionClock(Math.max(...WONDERS.order.map(key => WONDERS[key].end)), { onEnd: calm });
  function calm() {
    joy = dusk = turn = sway = glow = shape.s = shape.o = 0; spun(1);
    Object.assign(mila, { head: gone, long: LONG, chew: 0, bounce: null, look: 0, rear: 0, fat: 1.08, paint: null, sleep: 0 }); Object.assign(mila.curl, { weight: 1, turn: 0 });
  }
  const ready = () => !film.playing && !wonder.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() { if (!ready()) { nudge.onTap(); return; } now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; wonder.start(); },
  };

  function opening(t) {
    const spin = hold(t, [S.spin[0], S.spin[1] - .4], .4), hangs = Math.max(0, t - S.swing);
    dusk = turn = glow = shape.s = shape.o = 0;
    Object.assign(mila, {
      head: lerp(start, topS, smooth(part(t, S.climb))) + (padS - topS) * smooth(part(t, S.round)) + LONG * smooth(part(t, S.on)),
      long: LONG, fat: 1.08, rear: .8 * hold(t, [S.look[0], S.look[1] - .5], .5), look: .45 * hold(t, [S.look[0], S.look[1] - .4], .5) + .35 * spin * Math.sin((t - S.spin[0]) * 6), chew: spin, sleep: 0, paint: null, bounce: null });
    if (spin > 0) mila.bounce = back => .07 * spin * Math.sin((t - S.spin[0]) * 6) * smooth(1 - back * 3);
    spun(part(t, S.spin)); mila.curl.weight = part(t, S.drop); mila.curl.turn = 0;
    sway = .34 * Math.sin(hangs * 2.7) * smooth(hangs / .6) * (1 - smooth((t - S.swing) / (S.settle - S.swing - .2)));
    joy = hold(t, S.cheer, .6);
    if (passed(.2)) sound('evening');
    if (passed(.5)) sound('crawl');
    if (passed(S.round[0])) sound('crawl');
    if (passed(S.spin[0] + .1)) sound('spin');
    if (passed(S.spin[1])) sparkle([PAD_X, UNDER, .4], 0xffffff, 10);
    if (passed(S.on[0])) sound('crawl');
    if (passed(S.drop[0] + .1)) sound('letGo');
    if (passed(S.cheer[0])) { sound('proud'); sparkle([0, Y, .5], 0xffe48a, 18); }
  }

  const amber = new THREE.Color(0xfffac0);
  function work(n) {
    const I = WONDERS[now];
    if (n >= I.end) { wonder.stop(); return; }
    if (now === 'letters') {
      shape.s = hold(n, I.s, 1.1); shape.o = hold(n, I.o, 1.1); sway = .05 * Math.sin(n * 1.7) * hold(n, [.2, 6], 1); joy = hold(n, [5.8, 6.6], .6);
      if (wonder.passed(I.s[0])) sound('wriggle');
      if (wonder.passed(I.s[0] + 1.2)) { sound('ding'); sparkle([.1, Y, .5], 0xffa8c8, 14); }
      if (wonder.passed(I.o[0])) sound('wriggle');
      if (wonder.passed(I.o[0] + 1.2)) { sound('ding'); sparkle([.1, Y, .5], 0x9ad8ff, 14); }
      if (wonder.passed(I.o[1] + 1)) sound('giggle');
    } else if (now === 'fireflies') {
      dusk = glow = hold(n, I.dusk, 1.3); mila.paint = (u, color) => color.lerp(amber, glow * (.5 + .5 * Math.sin(n * 3 - u * 5)));
      mila.look = .3 * glow * Math.sin(n * 1.5); sway = .1 * glow * Math.sin(n * 1.6); joy = hold(n, [2, 5.4], .8) * .6;
      if (wonder.passed(I.dusk[0])) sound('hush');
      if (wonder.passed(1.5)) sound('shimmer');
      if (wonder.passed(4)) sound('paint');
    } else {
      const over = part(n, I.loop), rest = Math.max(0, n - I.loop[1]);
      turn = -.6 * smooth(part(n, I.back)) + (TAU + .6) * smooth(over) + .22 * Math.sin(rest * 3.6) * (1 - smooth(rest / 1.6)); mila.sleep = hold(n, [1.8, 4.6], .5); joy = hold(n, [6.2, 7.4], .6);
      if (wonder.passed(I.back[0])) sound('creak');
      if (wonder.passed(I.loop[0] + .8)) sound('whoosh');
      if (wonder.passed(I.loop[1])) { sound('proud'); sparkle([0, Y, .5], 0xffe48a, 18); }
    }
  }

  const WHITE = new THREE.Color(0xffffff), NIGHT = new THREE.Color(0x5a5c94), GLOW = clouds.emissive.clone(), DEEP = new THREE.Color(0x2c2450), HAZE = scene.fog.color.clone(), MIST = new THREE.Color(0x6a5a90), cloudLight = clouds.color.clone(), cloudDark = new THREE.Color(0x7c70a8);
  function light(k) { dome.color.copy(WHITE).lerp(NIGHT, k); clouds.color.copy(cloudLight).lerp(cloudDark, k); clouds.emissive.copy(GLOW).lerp(DEEP, k); scene.fog.color.copy(HAZE).lerp(MIST, k); lights.hemisphere.intensity = 2.1 - .9 * k; lights.sun.intensity = 2.4 - 1.5 * k; }
  let time = 0;
  function swarm() {
    for (let i = 0; i < FLIES; i++) { const up = chance(i + 9), angle = i * 2.39996 + time * (.7 + .3 * chance(i)), r = 1.35 + 4 * (1 - glow) + .5 * Math.sin(time * 1.1 + i); flies.put(i, [Math.sin(angle) * r, 3 + 3 * up - .25 * Math.sin(time + i), Math.cos(angle) * r * .9 + .05], Math.max(.001, glow * (.65 + .45 * Math.sin(time * 3 + i * 2)))); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step), touched = nudge.step(step); time += step;
    if (film.playing) opening(t); else { const n = wonder.update(step); if (wonder.active) work(n); else { if (n >= 0) calm(); sway = .045 * Math.sin(time * 1.3) * smooth((t - S.settle) / 2); } }
    passed = () => false;
    const { look } = mila, moved = sway; mila.look += .3 * touched * Math.sin(t * 2.5); sway += .12 * touched * Math.sin(t * 3);
    light(dusk); swarm(); pad.rotation.x = -turn;
    for (const thing of [tree, mila, sky, sparkles]) thing.update(step);
    mila.look = look; sway = moved; set.update(step, joy);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    time = 0; for (const thing of [ wonder, tree, mila, sky, nudge, set]) thing.reset();
    sparkles.clear(); next = 0; now = WONDERS.order[0]; calm(); if (film.playing) opening(0); mila.update(0); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.hanging, tapTargets: [
    { id: 'mila', object: mila.object, hit: mila.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...set.targets,
  ].map(toTapTarget) }), watch: film };
}
