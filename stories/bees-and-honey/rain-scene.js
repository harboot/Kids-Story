import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createRainFilm } from './rain-watch.js';
import { BIBI, TITI, createBee, footing } from './bee.js';
import { bibiPose } from './camera.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPath, glide } from './path.js';
import { TAU, chance, createInstances, createPropSet, createReaction, lambert } from './props.js';
import { ROCK, createRainGarden, rainGround } from './raingarden.js';
import { addRainFriends } from './rain-friends.js';
import { addSky } from './sky.js';

// Scene 6, "Here Comes the Rain": on her way home a fat drop hits Bibi. She tumbles, gets
// under a giant leaf on a rock in the pond and shakes herself dry; Titi hops over with a petal
// umbrella. Every tap on Bibi is the next wonder: she floats round in a bubble, the drops
// play a tune on a ring of mushrooms, and the sun brings a rainbow that she flies up to.
const UPRIGHT = .8, FRONT = .12, T = ROCK.top, HIT = 2.7;
export const RAIN_LAYOUT = Object.freeze({ stand: Object.freeze([0, T + footing(1, UPRIGHT), 0]), titi: Object.freeze([-2.35, T + footing(TITI.size, UPRIGHT), .85]) });
const L = RAIN_LAYOUT, SY = L.stand[1];
export const RAIN_STEPS = Object.freeze({ fly: [.1, 5.4], hit: [HIT, 4.4], land: [4.7, 5.6], shake: [6, 7.4], titi: [6.8, 9.4], look: [9.6, 11], drip: 10.9, cheer: [11.7, 13.1], settle: 13.9 });
const S = RAIN_STEPS;
const COMES = createPath([[11, 9.6, -8], [7, 8.8, -3.4], [4.2, 7.6, 1.4], [3.3, 6, 2.9], [2, 4.5, 2.7], [.6, 3.9, 1.4], L.stand]);
const BUBBLE = createPath([L.stand, [1.3, SY + .55, .8], [1.7, SY + .6, 2.1], [0, SY + .5, 2.7], [-1.5, SY + .6, 2], [-1.1, SY + .55, .7], L.stand]), UP = createPath([L.stand, [1.1, SY + .8, 2.4], [3.3, SY + 2, 2.6], [3, SY + 3.7, .6], [0, SY + 4.1, -.6], [-3, SY + 3.7, .6], [-3.3, SY + 2, 2.6], [-1.1, SY + .8, 2.4], L.stand]);
/** Where Titi hops from pad to pad to the rock. */
export const HOPS = Object.freeze([[-8.4, .92, 3.6], [-6.7, .92, 2.65], [-4.6, .92, 1.7], L.titi]);
/** The mushrooms that play the tune: angles on the rock. */
export const TUNE = Object.freeze([.2, .75, 1.3, 1.95, 2.55, 3.75, 4.3, 5.75].map((a, i) => Object.freeze([a, 2.85, .42 + .1 * (i % 3)])));
export { rainGround };
export const RAIN_POSE = bibiPose(L.stand, { orbitGround: rainGround });
export const RAIN_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [2.4, 6.6, -2], angle: .1, distance: 6.6, height: 0 }, // dark clouds over the garden
    { t: 2.3, look: [2.8, 6.3, .3], angle: -.25, distance: 6, height: .1 }, // plop!
    { t: 4.4, look: [1.6, 4.3, .8], angle: -.1, distance: 5.6, height: .4 },
    { t: 6.4, look: [0, 3.2, 0], angle: .3, distance: 4.4, height: .75 }, // dry again
    { t: 8.4, look: [-1.4, 3, .4], angle: .1, distance: 5.6, height: 1 }, // Titi hops over
    { t: 10.8, look: [-.4, 3.4, 0], angle: -.15, distance: 4.9, height: .6 }, // they look at the drops
    { t: 12.6, look: [-.2, 3.3, 0], angle: .1, distance: 5.2, height: .7 },
  ],
});
export const WONDERS = Object.freeze({ order: Object.freeze(['bubble', 'tune', 'rainbow']),
  bubble: Object.freeze({ end: 7.8, grow: [.2, 1.6], float: [1.5, 6.2], pop: 6.3, laugh: [6.5, 7.2] }),
  tune: Object.freeze({ end: 7.2, first: .9, beat: .38, notes: 12 }),
  rainbow: Object.freeze({ end: 8.8, sun: [.2, 7.2], fly: [1.2, 7.3] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  bubble: view(8, { t: 1.6, look: [0, 3.5, .4], angle: .1, distance: 6.2, height: .9 }, { t: 5.8, look: [0, 3.5, .4], angle: -.25, distance: 6.2, height: .8 }),
  tune: view(7.4, { t: 1.6, look: [0, 3.1, 0], angle: .3, distance: 5.8, height: 1.4 }, { t: 5.4, look: [0, 3.1, 0], angle: -.25, distance: 5.8, height: 1.4 }),
  rainbow: view(9, { t: 2, look: [0, 5.8, -.6], angle: .06, distance: 6.3, height: -.6 }, { t: 6.4, look: [0, 5.8, -.6], angle: -.06, distance: 6.3, height: -.6 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window))), WATER = 44, NOTES = Object.freeze([0xff7a8a, 0xffb04a, 0xffe45a, 0x7ae08a, 0x5ac4ff, 0xb48aff, 0xff8ad0, 0xffffff]);

export function createRainScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'rain'), ...RAIN_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true }), { mesh, round, matte } = kit;
  const rig = setupSceneLighting(THREE, scene, { sky: 0x86a0ac, fog: [26, 96], hemisphere: [0xf4fbff, 0x7aa08a, 1.95], sun: { color: 0xfff4d8, intensity: .9, position: [5, 12, 7] } });
  const sky = addSky(THREE, scene, { top: 0x3a94e0, mid: 0x98d4f6, horizon: 0xf0f8f4, sun: null, clouds: { color: 0xffffff, emissive: 0x4a545c } });
  const sound = createStorySound(audio), garden = createRainGarden(THREE, scene, kit, rig), set = createPropSet(THREE, scene, sound); addRainFriends(THREE, set, kit);
  const bibi = createBee(THREE, scene, kit, BIBI), titi = createBee(THREE, scene, kit, TITI), shade = addGroup(THREE, titi.object, 'Petal umbrella', .5, .1, .28);
  mesh(new THREE.CylinderGeometry(.025, .03, 1.25, 6), matte(0x5aa84c), 0, .4, 0, 1, 1, 1, shade); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mesh(round, matte(i % 2 ? 0xff8ab8 : 0xffb0d0), -.18 + Math.sin(a) * .34, 1.03, Math.cos(a) * .34, .34, .12, .34, shade); } mesh(round, matte(0xffd23c), -.18, 1.13, 0, .16, .1, .16, shade);
  for (const [x, , z] of HOPS.slice(0, 3)) { mesh(new THREE.CylinderGeometry(.95, .88, .1, 18), matte(0x4fa850), x, .2, z, 1, 1, 1, garden.object); mesh(new THREE.TorusGeometry(.95, .05, 5, 20).rotateX(Math.PI / 2), matte(0x8ad06a), x, .25, z, 1, 1, 1, garden.object); }
  const hits = { bibi: createHitBox(THREE, bibi.object, { radius: 1.05, y: .1, name: 'Bibi hit area' }), titi: createHitBox(THREE, titi.object, { radius: 1, name: 'Titi hit area' }) };
  const taps = { nudge: createReaction(() => sound('giggle'), { duration: 1.8 }), titi: createReaction(() => sound('hello')), leaf: createReaction(() => sound('plop'), { duration: 2.6 }) };

  const caps = TUNE.map(([a, r, h], i) => { const one = addGroup(THREE, scene, 'Tune mushroom', Math.sin(a) * r, T, Math.cos(a) * r); mesh(new THREE.CylinderGeometry(.1, .15, h, 8), matte(0xfff0d8), 0, h / 2, 0, 1, 1, 1, one); const cap = addGroup(THREE, one, 'Tune cap', 0, h, 0); mesh(new THREE.SphereGeometry(.4, 14, 5, 0, TAU, 0, Math.PI / 2), matte(NOTES[i]), 0, -.03, 0, 1, .62, 1, cap); mesh(new THREE.CylinderGeometry(.39, .26, .05, 14), matte(0xffe8cc), 0, -.05, 0, 1, 1, 1, cap); for (let n = 0; n < 4; n++) mesh(round, matte(0xfffaf0), Math.sin(n * 1.6) * .24, .13, Math.cos(n * 1.6) * .24, .06, .04, .06, cap); return { cap, x: Math.sin(a) * r, z: Math.cos(a) * r, h }; });
  const clearDrop = lambert(THREE, 0xc4ecff, { emissive: 0x3a7a94 }), big = addGroup(THREE, scene, 'Fat drop'), water = createInstances(THREE, scene, 'Water spray', new THREE.IcosahedronGeometry(1, 1), clearDrop, WATER), playing = createInstances(THREE, scene, 'Playing drops', new THREE.IcosahedronGeometry(1, 1), clearDrop, WONDERS.tune.notes), rings = createInstances(THREE, scene, 'Rings of sound', new THREE.TorusGeometry(1, .07, 5, 22).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff }), WONDERS.tune.notes);
  mesh(new THREE.IcosahedronGeometry(.42, 2), clearDrop, 0, 0, 0, 1, 1, 1, big); mesh(new THREE.ConeGeometry(.3, .5, 12), clearDrop, 0, .45, 0, 1, 1, 1, big); for (let i = 0; i < WONDERS.tune.notes; i++) rings.color(i, NOTES[i * 3 % 8]);
  const bubble = mesh(new THREE.IcosahedronGeometry(1, 3), new THREE.MeshLambertMaterial({ color: 0xbfefff, emissive: 0x2a6a8a, transparent: true, opacity: .3, depthWrite: false }), 0, 0, 0, 1, 1, 1, scene); bubble.name = 'Big bubble'; bubble.renderOrder = 3; const gleam = addGroup(THREE, scene, 'Bubble gleam'); mesh(round, new THREE.MeshBasicMaterial({ color: 0xffffff }), -.55, .72, .72, .16, .1, .07, gleam).rotation.z = .6; mesh(round, new THREE.MeshBasicMaterial({ color: 0xffffff }), -.78, .45, .75, .06, .06, .05, gleam);
  const sparkles = createSparkles(THREE, scene, { count: 60 }), spot = { x: 0, y: 0, z: 0 }, sparkle = ([x, y, z], tint, amount = 14) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount, spread: 1.4, tint }); };
  /** Drops that fly out of [x, y, z]; `u` is the share of their life. */
  function spray([x, y, z], u, far = 1.9) { water.mesh.visible = u > 0 && u < 1; for (let i = 0; i < WATER; i++) { const a = i * 2.39996, r = far * (.35 + .65 * chance(i)) * (1 - (1 - u) ** 2); water.put(i, [x + Math.sin(a) * r, y + 1.5 * chance(i + 40) * u + .5 * u - 2.3 * u * u, z + Math.cos(a) * r], Math.max(.001, (.05 + .05 * chance(i + 80)) * (1 - u) ** .5)); } }

  let heading = 0, next = 0, now = WONDERS.order[0], joy = 0, turn = 0;
  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createRainFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const wonder = createActionClock(Math.max(...WONDERS.order.map(key => WONDERS[key].end)), { onEnd: calm });
  const still = Object.freeze({ rear: UPRIGHT, flap: 0, walk: 0, sleep: 0, open: 0, wave: 0, cheer: 0, bow: 0, pitch: 0, roll: 0, look: 0, nod: 0 });
  function calm() { joy = turn = garden.clear = 0; garden.rain = 1; Object.assign(bibi, still); bibi.object.position.set(...L.stand); for (const node of [big, water.mesh, playing.mesh, rings.mesh, bubble, gleam]) node.visible = false; for (const { cap, h } of caps) { cap.position.y = h; cap.scale.set(1, 1, 1); } }
  function settled() { calm(); heading = FRONT; Object.assign(titi, still); }
  const ready = () => !film.playing && !wonder.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() { if (!ready()) { taps.nudge.onTap(); return; } now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; wonder.start(); },
  };

  function opening(t, dt) {
    const u = glide(span(t, S.fly)), hit = hold(t, S.hit, .5), at = COMES.at(u); garden.rain = .12 + .88 * smooth(part(t, [1.4, 5]));
    Object.assign(bibi, still, { rear: .15 + (UPRIGHT - .15) * smooth(part(t, S.land)), flap: 1 - smooth(span(t, [S.fly[1], S.fly[1] + .4])), roll: .55 * hit * Math.sin((t - S.hit[0]) * 7), open: hold(t, [HIT + .1, HIT + .9], .2), look: 0, nod: -.4 * hold(t, S.look, .6), wave: hold(t, [S.titi[0] + .2, S.titi[1] - .6], .7), cheer: hold(t, S.cheer, .5) });
    bibi.object.position.set(at[0], at[1] - .35 * hit * Math.sin((t - S.hit[0]) * 3.4) ** 2, at[2]);
    const wanted = u < .93 ? COMES.yaw(u) : t > S.titi[0] && t < S.look[0] ? -.8 : FRONT; heading = t < .05 ? wanted : turnToward(heading, wanted, dt, 4.4);
    turn = .3 * hold(t, S.shake, .35) * Math.sin((t - S.shake[0]) * 13);
    // The fat drop falls on her back and bursts.
    const fall = part(t, [HIT - .7, HIT]), target = COMES.at(glide(span(HIT, S.fly))); big.visible = fall > 0 && fall < 1; big.position.set(target[0], target[1] + .6 + 5 * (1 - fall * fall), target[2]);
    const nose = part(t, [S.drip - .5, S.drip]); if (nose > 0 && nose < 1) { big.visible = true; big.position.set(.1, SY + 1 + 1.1 * (1 - nose * nose), .35); } big.scale.setScalar(t > S.hit[1] ? .4 : 1);
    if (t < S.shake[0]) spray(target, part(t, [HIT, HIT + .9])); else if (t < S.drip - .1) spray(L.stand, part(t, [S.shake[0] + .1, S.shake[1] + .2])); else spray([.1, SY + .9, .35], part(t, [S.drip, S.drip + .7]), .9);
    joy = hold(t, S.cheer, .6); Object.assign(titi, still, { nod: -.4 * hold(t, S.look, .6) });
    if (passed(.2)) sound('takeoff'); if (passed(1.2)) sound('rainfall'); if (passed(HIT)) sound('plop'); if (passed(S.fly[1])) sound('land'); if (passed(S.shake[0])) sound('shake'); for (let i = 0; i < 3; i++) if (passed(S.titi[0] + (S.titi[1] - S.titi[0]) * (i + 1) / 3)) sound(i < 2 ? 'boing' : 'hello'); if (passed(S.look[0] - .2)) sound('rainfall'); if (passed(S.drip)) sound('plop'); if (passed(S.cheer[0])) sound('giggle');
  }

  function work(n, dt) {
    const I = WONDERS[now];
    if (n >= I.end) { wonder.stop(); return; }
    if (now === 'bubble') {
      const k = smooth(part(n, I.grow)), gone = n >= I.pop, at = BUBBLE.at(glide(part(n, I.float))), s = 1.18 * k * (1 + .03 * Math.sin(n * 4)); bibi.object.position.set(at[0], at[1] + .06 * Math.sin(n * 2.6) * hold(n, I.float, .6), at[2]); bubble.visible = gleam.visible = !gone && k > .01; bubble.position.copy(bibi.object.position); bubble.position.y += .1; gleam.position.copy(bubble.position); bubble.scale.set(Math.max(.001, s), Math.max(.001, 1.18 * k * (1 - .03 * Math.sin(n * 4))), Math.max(.001, s)); gleam.scale.setScalar(Math.max(.001, k));
      const inside = hold(n, [1.4, I.pop - .3], .7); bibi.roll = .3 * inside * Math.sin(n * 1.6); bibi.cheer = Math.max(.7 * inside, hold(n, I.laugh, .4)); bibi.walk = .6 * inside; turn = .5 * inside * Math.sin(n * 1.1); joy = inside; spray([at[0], at[1] + .3, at[2]], part(n, [I.pop, I.pop + 1]), 2.2);
      if (wonder.passed(I.grow[0])) sound('bubbleRise'); if (wonder.passed(I.pop)) { sound('pop'); sparkle([0, SY + .6, 0], 0xb8ecff, 20); } if (wonder.passed(I.laugh[0])) sound('giggle');
    } else if (now === 'tune') {
      // One drop after another falls on a mushroom, and each one sends up a ring of colour.
      playing.mesh.visible = rings.mesh.visible = true; const bounce = caps.map(() => 0);
      for (let i = 0; i < I.notes; i++) { const m = i * 3 % 8, { x, z, h } = caps[m], when = I.first + i * I.beat, fall = part(n, [when - .5, when]), life = part(n, [when, when + 1.1]), top = T + h + .26; playing.put(i, [x, top + 2.9 * (1 - fall * fall), z], fall > 0 && fall < 1 ? [.14, .2, .14] : .001); const s = life > 0 && life < 1 ? .25 + .75 * life : .001; rings.put(i, [x, top + 1.1 * life, z], [s, Math.max(.001, 1 - life), s]); if (n > when) bounce[m] += Math.exp(-(n - when) * 3.2) * Math.sin(Math.min(Math.PI * 4, (n - when) * 13)); }
      caps.forEach(({ cap, h }, i) => { cap.scale.set(1 + .25 * bounce[i], 1 - .4 * bounce[i], 1 + .25 * bounce[i]); cap.position.y = h * (1 - .15 * bounce[i]); });
      const k = hold(n, [.5, 5.9], .7); bibi.cheer = k; bibi.roll = .14 * k * Math.sin(n * 4.1); bibi.object.position.y = SY + .28 * k * Math.sin(n * 4.13) ** 2; turn = TAU * smooth(part(n, [1.2, 5.6])); joy = k;
      if (wonder.passed(I.first)) sound('drops'); if (wonder.passed(5.6)) { sound('giggle'); sparkle([0, SY + 1.2, 0], 0xffe07a, 20); }
    } else {
      const k = hold(n, I.sun, 1.4), u = glide(part(n, I.fly)), flying = u > 0 && u < 1; garden.clear = k; garden.rain = 1 - k; bibi.object.position.set(...UP.at(u)); bibi.flap = hold(n, [I.fly[0] - .4, I.fly[1] - .2], .4); bibi.rear = UPRIGHT + (.25 - UPRIGHT) * hold(n, [I.fly[0], I.fly[1] - .6], .7); bibi.cheer = .7 * hold(n, [2.6, 6], .7); bibi.roll = -.2 * hold(n, [2, 6.4], .7); joy = k;
      turn = turnToward(turn, flying && u < .9 ? UP.yaw(u) - FRONT : 0, dt, 4.2);
      if (wonder.passed(I.sun[0] + .4)) sound('rainbow'); if (wonder.passed(I.fly[0])) sound('takeoff'); if (wonder.passed(4.2)) sparkle(UP.at(.5), 0xfff0a0, 24); if (wonder.passed(I.fly[1])) sound('land'); if (wonder.passed(I.sun[1] + .4)) sound('rainfall');
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step), nudged = taps.nudge.step(step), cheerful = taps.titi.step(step), pushed = taps.leaf.step(step);
    if (film.playing) opening(t, step);
    else { const n = wonder.update(step); if (wonder.active) work(n, step); else if (n >= 0) calm(); }
    passed = () => false;
    bibi.object.rotation.y = heading + turn; garden.press = pushed * (.5 + .5 * Math.sin(t * 6));
    const told = bibi.look; bibi.look += .3 * nudged * Math.sin(t * 5);
    // Titi hops from pad to pad; when the bubble comes round, she makes room.
    const trip = !film.playing ? 3 : part(t, S.titi) * 3, leg = Math.min(2, Math.floor(trip)), v = trip - leg, from = HOPS[leg], to = HOPS[leg + 1], k = smooth(v), away = !film.playing && wonder.active && now === 'bubble' ? hold(wonder.t, [.6, WONDERS.bubble.pop - .4], .9) : 0;
    if (!film.playing) { titi.cheer = Math.max(cheerful, .8 * joy) * .8; titi.flap = Math.max(.6 * cheerful, away); }
    titi.object.position.set(from[0] + (to[0] - from[0]) * k - 1.7 * away, from[1] + (to[1] - from[1]) * k + 1.2 * Math.sin(Math.PI * k) * (trip < 3 ? 1 : 0) + .5 * away + .6 * cheerful * Math.sin(t * 3.2) ** 2, from[2] + (to[2] - from[2]) * k - .3 * away); titi.object.rotation.y = 1.95 - 1.15 * smooth(trip - 2) + .3 * cheerful * Math.sin(t * 2);
    shade.rotation.z = .06 * Math.sin(t * 1.6) + .2 * cheerful * Math.sin(t * 5);
    for (const thing of [garden, sky, bibi, titi, sparkles]) thing.update(step);
    bibi.look = told; set.update(step, joy);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [ wonder, garden, sky, bibi, titi, set, ...Object.values(taps)]) thing.reset();
    sparkles.clear(); next = heading = 0; now = WONDERS.order[0]; calm(); if (!film.playing) settled(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeColoredParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.rain, tapTargets: [
    { id: 'bibi', object: bibi.object, hit: hits.bibi, cinematic: story.cinematic, onTap: story.onTap },
    { id: 'titi', object: titi.object, hit: hits.titi, onTap: taps.titi.onTap }, { id: 'leaf', object: garden.leaf, onTap: taps.leaf.onTap },
    ...set.targets.map(one => (one.id === 'ducks' ? { id: one.id, object: one.object, onTap: one.onTap } : one)),
  ].map(toTapTarget) }), watch: film };
}
