import { createSparkles } from '../../core/effects/sparkles.js';
import { createSplash } from '../../core/effects/splash.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createVillageFilm } from './village-watch.js';
import { dropPose } from './camera.js';
import { createDrop, createLittleDrops } from './drop.js';
import { createFields, createPondFlowers } from './fields.js';
import { createFriend } from './friend.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { TAU, arc, createReaction, lerp } from './props.js';
import { createSky, createSun } from './sky.js';
import { createVillage, createWashToys } from './villagers.js';

// Scene 8, "Water for the Village": Plip drifts down the canal to a pond in the dry fields.
// The water spreads, the rice turns green, the water wheel turns and the people water their
// gardens and wash. Plip stays in the middle; the land (`fields.object`) moves by along x.
// Every tap on Plip is the next trick: a ride in a bucket, watering the flowers, a soap bubble.
export const VILLAGE_LAYOUT = Object.freeze({
  plip: Object.freeze({ x: 0, z: 0, yaw: .1 }), plop: Object.freeze({ x: -2.1, z: .5, yaw: .5 }), sun: Object.freeze([-17, -62]), sunHeight: 16,
  ring: 3.6, friends: Object.freeze([22, -16, 50, -46, 118, 165, -160, -130]), way: 27, // metres down the canal
});
const L = VILLAGE_LAYOUT;
export const VILLAGE_STEPS = Object.freeze({ drift: [.2, 4], greet: [4.2, 5.2], wet: [4.4, 7.6], wheel: [5.6, 7], busy: [7.4, 8.6], look: [7.6, 9.2], cheer: [11.6, 12.7], settle: 13.9 });
const S = VILLAGE_STEPS;
export const villageGround = (x, z) => (Math.hypot(x - L.plop.x, z - L.plop.z) < .9 ? 1.9 : Math.hypot(x, z) < 4.4 ? 1.2 : 1.05);
export const VILLAGE_POSE = dropPose([L.plip.x, L.plip.z], { orbitGround: villageGround });
export const VILLAGE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, .9, 0], angle: .2, distance: 8, height: 2.6 }, // down the canal
    { t: 4, look: [0, .9, 0], angle: -.15, distance: 7.6, height: 2.6 }, // dry fields
    { t: 6.4, look: [0, .8, -1.5], angle: -.25, distance: 9.4, height: 5 }, // the rice turns green
    { t: 8.6, look: [-1.6, 1.8, -2.2], angle: .2, distance: 9, height: 1.6 }, // the water wheel
    { t: 10.8, look: [1, 1.7, -2], angle: -.2, distance: 8.8, height: 1.6 }, // the farmer and the kite
    { t: 12.7, look: [0, 1.35, 0], angle: 0, distance: 6.4, height: 1.5 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['bucket', 'bloom', 'bubble']),
  bucket: Object.freeze({ end: 9.2, down: [.2, 1.5], hop: [1.6, 2.5], lift: [2.7, 4.2], high: 3.4, sway: [3.6, 5.4], tilt: [5.4, 6], fall: [5.7, 6.7], away: [6.6, 8], cheer: [7.4, 8.2] }),
  bloom: Object.freeze({ end: 9.6, out: [.8, 1.3], fly: [.9, 2.3], sink: [2.4, 3], bloom: [2.6, 4.8], back: [4.6, 5.5], cheer: [5.8, 6.8], close: [7.8, 9.4] }),
  bubble: Object.freeze({ end: 8.8, foam: [.2, 7], grow: [1.2, 2], rise: [2, 4], high: 2.8, pop: 5.8, fall: [5.8, 6.7], cheer: [7, 7.8] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  bucket: view(9.4, { t: 1.8, look: [.9, 1.5, 0], angle: .1, distance: 8, height: 1.6 }, { t: 4.6, look: [1, 3.4, 0], angle: -.15, distance: 9, height: .4 }, { t: 6.8, look: [.4, 1.5, 0], angle: 0, distance: 7.6, height: 1.6 }),
  bloom: view(9.8, { t: 2, look: [0, 1, 0], angle: .15, distance: 9, height: 3.6 }, { t: 4.6, look: [0, .9, 0], angle: -.2, distance: 8.8, height: 3.4 }, { t: 6.6, look: [0, 1.2, 0], angle: 0, distance: 7.4, height: 2 }),
  bubble: view(9, { t: 1.8, look: [0, 1.4, 0], angle: .1, distance: 7.4, height: 1.6 }, { t: 4.6, look: [0, 3.2, 0], angle: -.2, distance: 9, height: .4 }, { t: 6.8, look: [0, 1.4, 0], angle: 0, distance: 7, height: 1.6 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createVillageScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'village'), ...VILLAGE_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xe8f4ec, fog: [44, 118], hemisphere: [0xfffcf0, 0xa8b878, 2.05], sun: { color: 0xffecb8, intensity: 2.1, position: [5, 9, 8] } });
  const sound = createStorySound(audio), sky = createSky(THREE, scene, { top: 0x3c9ce8, mid: 0x9cd8f4, horizon: 0xe8f4ec }), sun = createSun(THREE, scene, { at: L.sun, height: L.sunHeight, sound });
  const fields = createFields(THREE, scene), village = createVillage(THREE, fields.object, kit, { sound }), flowers = createPondFlowers(THREE, fields.object), toys = createWashToys(THREE, scene, kit);
  const plip = createDrop(THREE, scene, kit, 'plip', { sound }), plop = createDrop(THREE, scene, kit, 'plop', { sound }), friend = createFriend(plop, sound);
  const crowd = addGroup(THREE, scene, 'Pond friends'), little = createLittleDrops(THREE, crowd, { count: L.friends.length, tints: [0xffffff, 0xffdcec, 0xdcffe8, 0xfff0cc, 0xe4e0ff] }), crowdHit = createHitBox(THREE, crowd, { radius: 1, name: 'Pond friends hit area' }), hoppers = createReaction(() => sound('friends'), { duration: 3 }); crowdHit.scale.set(L.ring + .5, .6, L.ring + .5);
  const eight = createLittleDrops(THREE, addGroup(THREE, scene, 'Watering drops')), splash = createSplash(THREE, scene, { count: 100 }), sparkles = createSparkles(THREE, scene, { count: 48 });

  let storyTime = 0, passed = () => false;
  const film = createVillageFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active; let next = 0, now = TRICKS.order[0], time = 0, hop = 0;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, color, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint: color }), spray = (x, z, amount = 16, speed = 2.8, y = .08) => splash.emit(Object.assign(spot, { x, y, z }), { amount, speed, spread: .8, size: .09 });
  /** Play: green fields, and everyone at work with the water. */
  function calm() { fields.object.position.x = 0; fields.wet = village.state.wheel = village.state.busy = 1; flowers.bloom = hop = 0; toys.rest(); eight.hide(); }
  function gather(come) { little.show(i => { const a = L.friends[i] * Math.PI / 180, k = smooth(come(i)), up = hop * Math.max(0, Math.sin(time * 5 + i * 1.9)) ** 2; return [[Math.sin(a) * L.ring, lerp(-1.2, .02 + .04 * Math.sin(time * 1.7 + i), k) + .6 * up, Math.cos(a) * L.ring], .42, a + .12 * Math.sin(time * .9 + i)]; }); }
  /** Puts a drop on the water at (x, z): it floats and bobs a little. */
  function float(drop, { x, z, yaw }, { y = 0, turn = 0, roll = 0, still = 0, ...channels } = {}) { const bob = (1 - still) * Math.sin(time * 1.8 + x); drop.set({ x, z, yaw: yaw + turn, ...channels, roll: roll + .03 * bob, y: y + .02 + .05 * bob }); }

  function opening(t) {
    calm(); const ride = hold(t, [S.drift[0], S.drift[1] - .9], .8), cheer = hold(t, S.cheer, .7), look = hold(t, S.look, .8), other = hold(t, [9.9, 10.9], .8), joy = hold(t, [6, 7], .7);
    fields.object.position.x = L.way * (1 - smooth(part(t, S.drift))); fields.wet = part(t, S.wet); village.state.wheel = smooth(part(t, S.wheel)); village.state.busy = smooth(part(t, S.busy)); hop = Math.max(cheer, .5 * joy); if (t > 4.2) gather(i => part(t, [4.3 + i * .12, 5 + i * .12])); else little.hide();
    float(plip, L.plip, { turn: .75 * ride - 2 * look + 2.2 * other, roll: .12 * ride * Math.sin(t * 2.4), wave: hold(t, S.greet, .7), left: Math.max(.6 * ride, joy, cheer), right: Math.max(.6 * ride, joy, cheer), open: Math.max(hold(t, [.6, 3], .4), hold(t, [4.2, 5], .3), joy, hold(t, [8, 9.2], .4), cheer), y: arc(part(t, [6.1, 6.9]), .7) + arc(part(t, [11.9, 12.7]), .7) });
    float(plop, L.plop, { turn: .6 * ride - 1.7 * look + 1.8 * other, roll: -.12 * ride * Math.sin(t * 2.2), left: Math.max(.6 * ride, joy, cheer), right: Math.max(.6 * ride, joy, cheer), open: Math.max(ride, joy, hold(t, [8, 9.2], .4), cheer), y: arc(part(t, [6.3, 7.1]), .6) + arc(part(t, [12.1, 12.9]), .6) });
    if (passed(.1)) sound('river');
    if (passed(S.greet[0])) sound('hello');
    if (passed(S.wet[0] + .2)) sound('soak');
    if (passed(S.wet[0] + 1.3)) { sound('sprout'); sparkle(0, 2.2, 0, 0xc8ff9a); }
    if (passed(S.wheel[0] + .8)) sound('waterwheel');
    if (passed(S.busy[0] + .6)) sound('watering');
    if (passed(9.9)) sound('greet');
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2, 0, 0xffe07a); }
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7); let pal = {};
    if (now === 'bucket') { // hop in, up into the air, and poured out again
      const down = smooth(part(n, I.down)), up = smooth(part(n, I.lift)), away = smooth(part(n, I.away)), inside = part(n, I.hop), out = part(n, I.fall), swing = hold(n, I.sway, .8) * Math.sin((n - I.sway[0]) * 2.2) * .35, bx = 2 + swing, by = lerp(11, -.25, down) + I.high * up + 11 * away; Object.assign(toys, { bucket: 1, x: bx, y: by, tilt: 1.7 * smooth(part(n, I.tilt)) * (1 - smooth(part(n, [6.8, 7.7]))) + .25 * swing });
      let x = bx * smooth(inside), y = lerp(0, by + .15, smooth(inside)) + arc(inside, 1.5); if (n >= I.fall[0]) { x = bx * (1 - smooth(out)); y = (I.high - .1) * (1 - out * out) + arc(out, .5); }
      const riding = hold(n, [2.8, 5.4], .7); float(plip, { x, z: 0, yaw: L.plip.yaw }, { y, still: hold(n, [1.6, 6.8], .5), roll: .25 * swing * (1 - smooth(out * 3)), left: Math.max(.9 * riding, cheer), right: Math.max(.9 * riding, cheer), open: Math.max(hold(n, [2.8, 6.4], .4), cheer), squash: .16 * hold(n, [I.fall[1], I.fall[1] + .1], .22) });
      pal = { turn: .6 * hold(n, [1.4, 6.4], .8), wave: hold(n, [3.4, 4.8], .7), open: hold(n, [3, 6.6], .4) }; hop = .7 * hold(n, [7.2, 8.2], .4);
      if (trick.passed(I.down[1] - .1)) { sound('plop'); spray(2, 0, 10); }
      if (trick.passed(I.hop[0])) sound('boing');
      if (trick.passed(I.lift[0])) sound('rope');
      if (trick.passed(4)) sound('giggle');
      if (trick.passed(I.tilt[0])) sound('watering');
      if (trick.passed(I.fall[1])) { sound('splash'); spray(0, 0, 24, 3.4); }
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2, 0, 0xffe07a); }
    } else if (now === 'bloom') { // eight drops for the flowers round the pond
      const gone = smooth(part(n, I.out)), back = smooth(part(n, I.back)); flowers.bloom = part(n, I.bloom) * (1 - smooth(part(n, I.close))); if (n >= I.out[0] && n < I.sink[1]) { const go = part(n, I.fly), sink = smooth(part(n, I.sink)); eight.show(i => { const a = i / 8 * TAU + .39, r = 5.1 * smooth(go); return [[Math.sin(a) * r, arc(go, 2.2) - .5 * sink, Math.cos(a) * r], Math.max(.0001, .4 * gone * (1 - sink)), a]; }); } else eight.hide();
      float(plip, L.plip, { size: Math.max(.001, 1 - gone + back), y: -1.2 * (smooth(part(n, [1.5, 2.6])) - back), squash: .16 * hold(n, [.3, .7], .3), left: Math.max(hold(n, [.1, .5], .7), cheer), right: Math.max(hold(n, [.1, .5], .7), cheer), open: Math.max(hold(n, [.2, .9], .2), cheer), turn: .8 * hold(n, [6, 7.4], .8) });
      pal = { turn: .4 * hold(n, [1.2, 5], .8), left: Math.max(hold(n, [3.4, 4.8], .7), cheer), right: Math.max(hold(n, [3.4, 4.8], .7), cheer), open: Math.max(hold(n, [1, 5], .4), cheer) }; hop = .6 * hold(n, [3.4, 4.8], .5);
      if (trick.passed(I.out[0])) { sound('split'); sparkle(0, 1.2, 0, 0xc8f2ff); }
      if (trick.passed(I.fly[1])) { sound('drizzle'); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .39; spray(Math.sin(a) * 5.1, Math.cos(a) * 5.1, 5, 1.8); } }
      if (trick.passed(I.bloom[0] + .3)) sound('sprout');
      if (trick.passed(4)) sound('shine');
      if (trick.passed(I.back[1] - .4)) { sound('plop'); spray(0, 0); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else { // up in a soap bubble
      const rise = I.high * smooth(part(n, I.rise)), out = part(n, I.fall), y = n < I.pop ? rise + .15 * hold(n, [3.6, I.pop - .5], .5) * Math.sin(n * 2.4) : I.high * (1 - out * out); Object.assign(toys, { foam: hold(n, I.foam, .8), bubble: n < I.pop ? smooth(part(n, I.grow)) : 0, height: y });
      const inside = hold(n, [2, 5.2], .7); float(plip, L.plip, { y, still: hold(n, [1.2, 7], .6), turn: TAU * smooth(part(n, [2.4, 5.4])), left: Math.max(.7 * inside, cheer), right: Math.max(.7 * inside, cheer), open: Math.max(inside, hold(n, [5.8, 6.6], .15), cheer), squash: .16 * hold(n, [I.fall[1], I.fall[1] + .1], .22) });
      pal = { turn: .5 * hold(n, [1.6, 6.4], .8), left: .8 * hold(n, [2.8, 5], .7), right: .8 * hold(n, [2.8, 5], .7), open: hold(n, [2, 6.4], .4) }; hop = .6 * hold(n, [6.8, 7.8], .4);
      if (trick.passed(I.foam[0])) sound('bubbles');
      if (trick.passed(I.rise[0])) sound('whoosh');
      if (trick.passed(4)) sound('giggle');
      if (trick.passed(I.pop)) { sound('pop'); sparkle(0, y + 1, 0, 0xe8f8ff, 20); }
      if (trick.passed(I.fall[1])) { sound('splash'); spray(0, 0, 22, 3.2); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    }
    float(plop, L.plop, pal);
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime, cheer = hoppers.step(step); time += step; friend.step(step);
    if (film.playing) opening(t);
    else { hop = 0; if (trick.update(step) >= 0 && trick.active) work(trick.t); if (!trick.active) { float(plip, L.plip); float(plop, L.plop); } hop = Math.max(hop, cheer); gather(() => 1); }
    passed = () => false;
    friend.apply(); sun.lit[1] = plip.pose.y + 1;
    for (const thing of [plip, plop, fields, village, flowers, toys, sun, sky, splash, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ trick, friend, hoppers, plip, plop, fields, village, flowers, toys, sun, sky]) thing.reset();
    splash.clear(); sparkles.clear(); next = time = 0; now = TRICKS.order[0]; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.village, tapTargets: [
    { ...targetOf(plip), cinematic: story.cinematic, onTap: story.onTap },
    { ...targetOf(plop), onTap: friend.onTap },
    { id: 'friends', object: crowd, hit: crowdHit, onTap: hoppers.onTap },
    ...[sun, ...village.targets].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
