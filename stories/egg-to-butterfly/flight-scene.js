import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createFlightFilm } from './flight-watch.js';
import { createButterfly } from './butterfly.js';
import { milaPose } from './camera.js';
import { addCritters, addOtto } from './critters.js';
import { FLOWER, PERCH, addMeadowLife, createMeadow, meadowGround } from './meadow.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPath, glide } from './path.js';
import { TAU, arc, chance, createInstances, createPropSet, createReaction } from './props.js';
import { addSky } from './sky.js';

// Scene 9, "The First Flight": from the last twig of the apple tree Mila counts to three and
// jumps. She drops a little, finds her wings, and flies a wide round over the meadow and its
// river, down to the biggest flower, where she uncurls her tongue like a drinking straw. Every
// tap on her is the next wonder: she draws a heart in the sky, she blows a nectar bubble and
// floats in it, and her golden pollen makes a wave of flowers run over the meadow.
const FULL = 1.15, REST = Object.freeze([0, FLOWER.top + .78, -.2]);
export const MIDDLE = Object.freeze([0, REST[1] + .25, .1]);
const LEVEL = -.3; // she holds her head up a little, toward the child
export const FLIGHT_LAYOUT = Object.freeze({ middle: MIDDLE, rest: REST, perch: PERCH });
export const FLIGHT_STEPS = Object.freeze({ hops: Object.freeze([.6, 1.15, 1.7]), jump: 2.3, fly: [2.3, 9.4], front: [8.2, 9.5], sip: [9.9, 11.7], cheer: [12, 13.1], settle: 13.9 });
const S = FLIGHT_STEPS, Y = MIDDLE[1];
export { meadowGround };
export const FLIGHT_POSE = milaPose(MIDDLE, { position: Object.freeze([MIDDLE[0] + .6, Y + .35, MIDDLE[2] + 5.4]), orbitGround: meadowGround });
const ROUTE = createPath([PERCH, [-6.2, 11, -4.7], [-3.6, 11.4, -2.6], [.4, 13, -3.2], [4.4, 12.6, -2], [5.2, 11.6, 1.2], [2.2, 11.2, 3.4], [-1.7, 11.5, 2.6], [-2.4, 11.3, .2], [-.9, 10.5, -.7], REST]);
const when = t => glide((t - S.fly[0]) / (S.fly[1] - S.fly[0])), near = (t, up = 0, k = 1) => { const [x, y, z] = ROUTE.at(when(t)); return [x * k, y + up, z * k]; };
export const FLIGHT_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-5.4, 12.4, -6.4], angle: .35, distance: 7.5, height: 1 }, // on the last twig, the whole world below
    { t: 2.1, look: [-7, 12.6, -6.2], angle: .15, distance: 4.8, height: .1 }, // one, two, three ...
    { t: 3.4, look: near(3.4), angle: .1, distance: 6.6, height: .3 }, // down ... and up!
    { t: 5, look: near(5, 0, .9), angle: -.15, distance: 7.6, height: .5 },
    { t: 6.6, look: near(6.6, 0, .75), angle: -.35, distance: 8, height: .8 }, // round over the flowers
    { t: 8.1, look: near(8.1, -.3, .7), angle: .1, distance: 7.4, height: .7 },
    { t: 10, look: [0, Y - .15, .5], angle: .35, distance: 4.4, height: .1 }, // a long, long straw
    { t: 12, look: [0, Y + .05, .3], angle: -.1, distance: 4.7, height: .3 },
  ],
});
export const WONDERS = Object.freeze({ order: Object.freeze(['heart', 'bubble', 'bloom']),
  heart: Object.freeze({ end: 8, draw: [.5, 5.1], glow: [.5, 6.6] }),
  bubble: Object.freeze({ end: 8, blow: [.4, 2.2], up: [2.2, 5.2], pop: 5.4, down: [5.4, 7.4] }),
  bloom: Object.freeze({ end: 7.8, shake: [.3, 2], burst: 1.7, wave: [1.7, 5.6], late: [1.7, 6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  heart: view(8.2, { t: 1.6, look: [0, Y + 1.4, 0], angle: -.12, distance: 7.6, height: .2 }, { t: 6.2, look: [0, Y + 1.4, 0], angle: .12, distance: 7.6, height: 0 }),
  bubble: view(8.2, { t: 1.6, look: [0, Y, .2], angle: .3, distance: 5.8, height: .3 }, { t: 5, look: [0, Y + 1.3, 0], angle: -.25, distance: 6.8, height: 0 }),
  bloom: view(8, { t: 1.5, look: [0, Y, .1], angle: 0, distance: 5, height: .5 }, { t: 3.6, look: [0, Y - 1.2, -2.5], angle: .15, distance: 9.5, height: 5 }, { t: 6, look: [0, Y - .8, -1.5], angle: -.15, distance: 8.6, height: 4 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window))), lerp = (a, b, k) => a + (b - a) * k, BEADS = 72, POLLEN = 90;
/** The heart in the sky: 0 and 1 are its lowest point, just above the flower. */
export const heartAt = u => { const a = Math.PI + TAU * u; return [.125 * 16 * Math.sin(a) ** 3, .125 * (17 + 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; };
const HEART_LOW = heartAt(0)[1];

export function createFlightScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'flight'), ...FLIGHT_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xb8e4fa, fog: [46, 135], fogColor: 0xdff0ee, hemisphere: [0xfffdf4, 0xa8c070, 2.35], sun: { color: 0xfff0c4, intensity: 2.2, position: [-6, 11, 8] } });
  const sky = addSky(THREE, scene, { top: 0x2f8ee6, mid: 0x94d2f6, horizon: 0xfff0d8, sun: { direction: [.5, .55, -.66], color: 0xfff6cc, size: 5 } }), sound = createStorySound(audio), meadow = createMeadow(THREE, scene, kit);
  const group = addGroup(THREE, scene, 'Mila'), mila = createButterfly(THREE, group, kit, { name: 'Mila butterfly', size: FULL, face: 1.35, straw: true }), hit = createHitBox(THREE, mila.object, { y: .2, radius: 1.5, name: 'Mila hit area' });
  mila.gaze = 1;
  const set = createPropSet(THREE, scene, sound), nudge = createReaction(() => sound('hello'), { duration: 1.8 });
  addOtto(THREE, set, kit, [FLOWER.otto[0], FLOWER.otto[1] + .12, FLOWER.otto[2]], -.45); addCritters(THREE, set, kit, ['bee']); addMeadowLife(THREE, set, kit);

  const glow = tint => new THREE.MeshBasicMaterial({ color: tint });
  const beads = createInstances(THREE, scene, 'Heart beads', new THREE.IcosahedronGeometry(.085, 1), glow(0xffffff), BEADS), pinks = [0xff5a9a, 0xffa0c8, 0xffe08a]; for (let i = 0; i < BEADS; i++) beads.color(i, pinks[i % 3]);
  const pollen = createInstances(THREE, scene, 'Golden pollen', new THREE.IcosahedronGeometry(.075, 0), glow(0xffd23a), POLLEN);
  const bubble = addGroup(THREE, scene, 'Nectar bubble'), film = kit.mesh(new THREE.IcosahedronGeometry(1, 4), new THREE.MeshPhongMaterial({ color: 0xffd8f0, emissive: 0x4a3a6a, specular: 0xffffff, shininess: 90, transparent: true, opacity: .26, depthWrite: false }), 0, 0, 0, 1, 1, 1, bubble); film.name = 'Bubble film';
  for (const [x, y, a, b] of [[-.52, .58, .16, .09], [-.68, .34, .06, .06]]) { const shine = kit.mesh(kit.round, glow(0xffffff), x, y, Math.sqrt(1 - x * x - y * y) * .98, a, b, .03, bubble); shine.name = 'Bubble shine'; shine.rotation.z = .7; }
  const sparkles = createSparkles(THREE, scene, { count: 60 }), spot = { x: 0, y: 0, z: 0 }, sparkle = ([x, y, z], tint, amount = 14, spread = 1.8) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount, spread, tint }); };

  let next = 0, now = WONDERS.order[0], joy = 0, time = 0, drawn = 0, shown = 0, burst = -1;
  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const watchFilm = createFlightFilm({ y: Y, near, resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const wonder = createActionClock(Math.max(...WONDERS.order.map(key => WONDERS[key].end)), { onEnd: calm });
  const resting = () => .72 + .26 * Math.sin(time * 1.1); // wings half open, slowly up and down
  const place = ([x, y, z], yaw = 0) => { mila.object.position.set(x, y, z); mila.object.rotation.y = yaw; };
  function calm() {
    joy = drawn = shown = 0; burst = -1; meadow.wave = meadow.late = 0; bubble.visible = false; place(REST);
    Object.assign(mila, { flap: 0, spread: 1, pitch: LEVEL, roll: 0, fold: resting(), folding: 1, look: 0, straw: .12 });
  }
  const ready = () => !watchFilm.playing && !wonder.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() { if (!ready()) { nudge.onTap(); return; } now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; wonder.start(); },
  };

  function opening(t) {
    const u = when(t), [x, y, z] = ROUTE.at(u), flying = part(t, [S.jump - .3, S.jump + .3]) * (1 - part(t, [S.fly[1] - .5, S.fly[1] + .4])), hop = S.hops.reduce((sum, at) => sum + arc((t - at) / .4, .16), 0), ahead = ROUTE.yaw(u), air = part(t, [.4, 1.3]) * (1 - part(t, [S.fly[1] - .5, S.fly[1] + .5]));
    // She heads where she flies, and turns to the child when she lands.
    const from = lerp(.15, ahead, smooth(part(t, [S.jump - .5, S.jump + .5]))), yaw = lerp(from, Math.round(ROUTE.yaw(1) / TAU) * TAU, smooth(part(t, S.front))), turning = ROUTE.yaw(Math.min(1, u + .03)) - ROUTE.yaw(Math.max(0, u - .03));
    place([x, y + hop + .08 * flying * Math.sin(t * 5), z], yaw);
    const dive = hold(t, [S.jump, S.jump + .7], .5), sip = hold(t, S.sip, .7);
    Object.assign(mila, { flap: air, folding: 1 - air, fold: resting(), spread: 1, pitch: LEVEL + .75 * dive + .28 * sip, roll: Math.max(-.6, Math.min(.6, -turning * .55)) * flying, look: 0, straw: Math.max(.12 * part(t, [11.5, 12.5]), sip) });
    joy = hold(t, S.cheer, .6); drawn = shown = 0; burst = -1; meadow.wave = meadow.late = 0; bubble.visible = false;
    if (passed(.1)) sound('breeze');
    S.hops.forEach((at, i) => { if (passed(at)) sound(['one', 'two', 'three'][i]); });
    if (passed(S.jump)) sound('whoosh');
    if (passed(S.jump + .9)) { sound('soar'); sparkle([x, y, z], 0xffe08a, 16); }
    if (passed(5.4)) sound('flutter');
    if (passed(7.4)) sound('flutter');
    if (passed(S.sip[0] + .3)) sound('slurp');
    if (passed(S.cheer[0])) { sound('proud'); sparkle([0, Y + .4, 1], 0xffd84a, 20); }
  }

  function work(n) {
    const I = WONDERS[now];
    if (n >= I.end) { wonder.stop(); return; }
    if (now === 'heart') {
      const u = part(n, I.draw), [x, y] = heartAt(smooth(u)), up = smooth(part(n, [0, .6])) * (1 - smooth(part(n, [5.2, 6.6]))), air = hold(n, [.2, 5.8], .7), side = heartAt(smooth(Math.min(1, u + .02)))[0] - heartAt(smooth(Math.max(0, u - .02)))[0];
      place([x, REST[1] + .5 * up + y - HEART_LOW, REST[2]]); mila.flap = air; mila.folding = 1 - air; mila.fold = resting(); mila.pitch = lerp(LEVEL, -.75, air); mila.roll = -Math.max(-.5, Math.min(.5, side)) * air;
      drawn = smooth(u); shown = 1 - smooth(part(n, [I.glow[1], I.end - .4])); joy = hold(n, [5.2, 6.8], .6);
      if (wonder.passed(I.draw[0])) sound('soar');
      if (wonder.passed(2.6)) sound('flutter');
      if (wonder.passed(I.draw[1])) { sound('tada'); sparkle([0, Y + 2.2, .5], 0xff9ac4, 26, 3); }
    } else if (now === 'bubble') {
      // The bubble grows at the end of her straw, then she is inside it and up they go.
      const blow = smooth(part(n, I.blow)), inside = smooth(part(n, [1.4, 2.4])), rise = smooth(part(n, I.up)), fall = smooth(part(n, I.down)), wob = Math.sin(n * 3), high = 2 * rise * (1 - fall), air = hold(n, [I.pop, I.down[1] - .3], .7);
      place([.35 * Math.sin((n - I.up[0]) * 1.6) * hold(n, [I.up[0], I.up[1]], .8), REST[1] + high, REST[2]]); mila.straw = Math.max(.12, .7 * hold(n, I.blow, .4)); mila.flap = air; mila.fold = lerp(resting(), 1.15, hold(n, [1.2, I.pop], .5)); mila.folding = 1 - air; mila.roll = .16 * Math.sin(n * 1.9) * hold(n, [I.up[0], I.up[1]], .6);
      const { x, y, z } = mila.object.position, r = .12 + 2 * blow; bubble.visible = n > I.blow[0] && n < I.pop; bubble.position.set(x, lerp(REST[1] - .25 + r * .6, y + .45, inside), lerp(1.35 + r, z + .1, inside)); bubble.scale.set(r * (1 + .03 * wob), r * (1 - .03 * wob), r); joy = hold(n, [2.6, 5], .7);
      if (wonder.passed(I.blow[0])) sound('inflate');
      if (wonder.passed(I.up[0] + .3)) sound('bubbles');
      if (wonder.passed(I.pop)) { sound('pop'); sparkle([x, y + .4, .8], 0xffc8f0, 30, 3); }
      if (wonder.passed(I.pop + .5)) sound('giggle');
    } else {
      const shake = hold(n, I.shake, .3), air = hold(n, [I.burst, 5.4], .8); burst = n - I.burst;
      mila.roll = .22 * shake * Math.sin(n * 17); mila.fold = resting() * (1 - .5 * shake); place([0, REST[1] + .9 * smooth(part(n, [I.burst, 2.8])) * (1 - smooth(part(n, [5, 6.6]))), REST[2]]); mila.flap = air; mila.folding = 1 - air; mila.pitch = LEVEL - .2 * air;
      meadow.wave = n < I.wave[0] ? 0 : 70 * part(n, I.wave); meadow.late = 1 - smooth(part(n, [I.late[1], I.end - .2])); if (n >= I.wave[1]) meadow.wave = 90; joy = hold(n, [2.4, 5.6], .7);
      if (wonder.passed(I.shake[0])) sound('wriggle');
      if (wonder.passed(I.burst)) { sound('bloom'); sparkle([0, Y, .6], 0xffd23a, 30, 3); }
      if (wonder.passed(3.6)) sound('shimmer');
      if (wonder.passed(5.6)) sound('proud');
    }
  }

  function trails() {
    for (let i = 0; i < BEADS; i++) { const u = i / (BEADS - 1), [x, y] = heartAt(u), on = drawn > 0 ? Math.max(0, Math.min(1, (drawn - u) * 14)) * shown : 0; beads.put(i, [x, REST[1] + .95 + y - HEART_LOW, REST[2] - .25], Math.max(.001, on * (1 + .35 * Math.sin(time * 4 + i)))); }
    for (let i = 0; i < POLLEN; i++) { const age = burst - .5 * chance(i), u = age / (2.2 + 1.4 * chance(i + 9)), a = i * 2.39996, r = 1 + 11 * u * (.4 + .6 * chance(i + 30)); pollen.put(i, [Math.sin(a) * r, Y + 1.6 * Math.sin(Math.PI * Math.min(1, Math.max(0, u))) * chance(i + 50) - 3 * u * u, Math.cos(a) * r], burst >= 0 && u > 0 && u < 1 ? Math.sin(Math.PI * u) + .001 : .001); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = watchFilm.playing ? storyTime : (elapsed += step), touched = nudge.step(step); time += step;
    if (watchFilm.playing) opening(t); else { const n = wonder.update(step); if (wonder.active) work(n); else { if (n >= 0) calm(); mila.fold = resting(); } }
    passed = () => false;
    const { look, roll } = mila; mila.look += .3 * touched * Math.sin(t * 2.5); mila.roll += .12 * touched * Math.sin(t * 3);
    trails();
    for (const thing of [meadow, mila, sky, sparkles]) thing.update(step);
    Object.assign(mila, { look, roll }); set.update(step, joy);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    time = 0; for (const thing of [ wonder, meadow, mila, sky, nudge, set]) thing.reset();
    sparkles.clear(); next = 0; now = WONDERS.order[0]; calm(); if (watchFilm.playing) opening(0); update(0);
  }
  function reset() { watchFilm.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.flight, tapTargets: [
    { id: 'mila', object: group, hit, cinematic: story.cinematic, onTap: story.onTap },
    ...set.targets,
  ].map(toTapTarget) }), watch: watchFilm };
}
