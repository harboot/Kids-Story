import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { addGroup } from '../../core/geometry.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createCloudFilm } from './cloud-watch.js';
import { dropPose } from './camera.js';
import { CLOUD, createCloudFloor, createCrystals, createManyDrops, createRings } from './cloud-friends.js';
import { addCloudSea, createHighLife } from './cloud-land.js';
import { createDrop, createLittleDrops } from './drop.js';
import { createFriend } from './friend.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { TAU, arc, createReaction, lerp } from './props.js';
import { createSky, createSun } from './sky.js';
import { createBreeze, createVapour } from './vapour.js';

// Scene 3, "A Cloud of Friends": cold air turns Plip from vapour back into a drop. Plop
// floats in, then more and more little drops come, take hands and become a cloud. Every tap
// on Plip is the next trick: bouncing on the cloud, growing big with little drops that join
// in, and a round dance of everybody.
export const CLOUD_LAYOUT = Object.freeze({
  plip: Object.freeze({ x: 0, z: 0, yaw: .1 }), plop: Object.freeze({ x: -2.1, z: .5, yaw: .5 }), from: Object.freeze([-9.5, 2.6, -3]), sun: Object.freeze([-15.5, -62]), sunHeight: 14.5,
});
const L = CLOUD_LAYOUT, HOVER = .4;
export const CLOUD_STEPS = Object.freeze({ cold: [.2, 3], shiver: [.9, 2.5], drop: [2, 3.2], alone: [3.4, 4.3], come: [3.8, 5.8], greet: [5.2, 6.2], rings: [6, 9.2], gather: [7, 10.8], grow: [7.6, 10.6], join: [9.2, 10.2], land: [8.6, 10], cheer: [11.4, 12.7], settle: 13.9 });
const S = CLOUD_STEPS;
export const cloudGround = (x, z) => (Math.hypot(x - L.plop.x, z - L.plop.z) < .9 ? 1.75 : Math.hypot(x, z) < CLOUD.radius ? .98 : .1);
export const CLOUD_POSE = dropPose([L.plip.x, L.plip.z], { orbitGround: cloudGround });
export const CLOUD_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 1.6, 0], angle: .3, distance: 8, height: 1.6 }, // alone in the cold blue sky
    { t: 2.2, look: [0, 1.35, 0], angle: -.05, distance: 4, height: 1 }, // brr!
    { t: 3.8, look: [-.1, 1.35, 0], angle: .15, distance: 4.4, height: 1 }, // a drop again
    { t: 5.8, look: [-.9, 1.4, .1], angle: .3, distance: 5.4, height: 1.1 }, // here comes Plop
    { t: 8.2, look: [-.2, 1.3, 0], angle: -.35, distance: 8, height: 2.6 }, // more and more friends
    { t: 10.6, look: [0, .8, 0], angle: .3, distance: 9.4, height: 3.8 }, // together they are a cloud
    { t: 12.4, look: [0, 1.3, 0], angle: .05, distance: 6, height: 1.4 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['bounce', 'grow', 'dance']),
  bounce: Object.freeze({ end: 7.4, hops: Object.freeze([[.5, 1.5, 1], [1.7, 3, 1.8], [3.2, 4.9, 2.8]]), flip: [3.35, 4.75], cheer: [5.5, 6.4] }),
  grow: Object.freeze({ end: 9.6, first: .5, gap: .5, flight: .9, count: 6, big: .5, proud: [4.2, 5.8], out: 6.1, away: .2, cheer: [8, 8.8] }),
  dance: Object.freeze({ end: 10, turn: [.4, 8.6], jump: [.8, 8], spin: [2.6, 6.4], arms: [1, 7.8], cheer: [8.4, 9.2] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  bounce: view(7.6, { t: 1.4, look: [0, 1.8, 0], angle: .2, distance: 6.4, height: 1.2 }, { t: 4, look: [0, 2.8, 0], angle: -.2, distance: 7.4, height: .4 }, { t: 5.8, look: [0, 1.6, 0], angle: 0, distance: 6, height: 1 }),
  grow: view(9.8, { t: 1.6, look: [0, 1.3, 0], angle: .15, distance: 5.6, height: 1.4 }, { t: 5, look: [0, 1.6, 0], angle: -.2, distance: 6.2, height: 1 }, { t: 7.6, look: [0, 1.4, 0], angle: .1, distance: 6, height: 1.3 }),
  dance: view(10.2, { t: 2, look: [0, .9, 0], angle: .3, distance: 8.6, height: 3.4 }, { t: 7.6, look: [0, .9, 0], angle: -.4, distance: 8.6, height: 3.2 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createCloudScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'cloud'), ...CLOUD_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xdcecfc, fog: [44, 104], hemisphere: [0xf4faff, 0xa8c0e0, 2.1], sun: { color: 0xfff6e0, intensity: 2, position: [5, 9, 8] } });
  const back = new THREE.DirectionalLight(0xffe0a8, 1); back.position.set(L.sun[0], 20, L.sun[1]); scene.add(back);
  const sound = createStorySound(audio), sky = createSky(THREE, scene, { top: 0x1c5cc0, mid: 0x5cb0f0, horizon: 0xdcecfc }), sun = createSun(THREE, scene, { at: L.sun, height: L.sunHeight, sound });
  const below = addCloudSea(THREE, scene), life = createHighLife(THREE, scene, kit, { sound }), floor = createCloudFloor(THREE, scene), rings = createRings(THREE, scene, floor), many = createManyDrops(THREE, scene, floor), crystals = createCrystals(THREE, scene);
  const plip = createDrop(THREE, scene, kit, 'plip', { sound }), plop = createDrop(THREE, scene, kit, 'plop', { sound }), friend = createFriend(plop, sound), guests = createLittleDrops(THREE, scene, { count: TRICKS.grow.count });
  const vapour = createVapour(THREE, scene), breeze = createBreeze(THREE, scene), sparkles = createSparkles(THREE, scene, { count: 56 });
  // A tap on the little drops sends a wave of hops round both rings. Plip and Plop stand in front of this wide, low hit area.
  const crowd = addGroup(THREE, scene, 'Little friends'), crowdHit = createHitBox(THREE, crowd, { radius: 1, name: 'Little friends hit area' }), cheerleader = createReaction(() => sound('friends'), { duration: 3 }); crowdHit.scale.set(CLOUD.outer.radius + .4, .65, CLOUD.outer.radius + .4);

  let storyTime = 0, passed = () => false;
  const film = createCloudFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active; let next = 0, now = TRICKS.order[0], time = 0, turned = 0; // half turns the rings have danced
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; if (now === 'dance') turned += 1; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  function calm() { breeze.amount = vapour.amount = floor.dip = rings.jump = crystals.whirl = 0; floor.grow = rings.arrive = rings.join = many.gather = 1; guests.hide(); }
  /** A drop that stands on the cloud (`air` 0) or floats (1); `y` on top of that. */
  function place(drop, { x, z, yaw }, air = 0, { y = 0, turn = 0, ...channels } = {}) {
    const phase = drop === plip ? 0 : 1.7;
    drop.set({ x, z, yaw: yaw + turn, ...channels, y: y + lerp(CLOUD.floor - floor.press(x, z), HOVER + .14 * Math.sin(time * 1.1 + phase), air), roll: (channels.roll ?? 0) + .05 * air * Math.sin(time * .8 + phase) });
  }

  function opening(t) {
    const dry = 1 - smooth(part(t, S.drop)), air = 1 - smooth(part(t, S.land)), cold = hold(t, S.shiver, .5), cheer = hold(t, S.cheer, .7), reach = .35 * hold(t, [S.join[0], S.settle - .8], .7), come = smooth(part(t, S.come)), hello = hold(t, S.greet, .7);
    breeze.amount = hold(t, S.cold, .7); vapour.amount = dry; rings.arrive = part(t, S.rings); many.gather = part(t, S.gather); floor.grow = part(t, S.grow); rings.join = smooth(part(t, S.join)); rings.jump = hold(t, S.cheer, .6); rings.beat = Math.max(0, t - S.cheer[0]) * 4;
    place(plip, L.plip, air, { vapour: dry, left: Math.max(.12 * dry, .3 * cold, reach, cheer), right: Math.max(.12 * dry, .3 * cold, reach, cheer), wave: hello, turn: -.55 * hold(t, S.alone, .6) - .5 * hold(t, [4.6, 6], .6), squash: .08 * cold + .025 * cold * Math.sin(t * 16), open: Math.max(hold(t, [3, 3.6], .3), hold(t, [5, 6.4], .3), cheer), y: arc(part(t, [11.6, 12.4]), .7) });
    const [fx, fy, fz] = L.from, x = lerp(fx, L.plop.x, come), z = lerp(fz, L.plop.z, come);
    place(plop, { x, z, yaw: lerp(1.2, L.plop.yaw, come) }, air, { y: (fy - HOVER) * (1 - come) + arc(come, .8), lean: .22 * hold(t, [S.come[0], S.come[1] - .6], .6), left: Math.max(.6 * hold(t, [3.6, 5.4], .7), reach, cheer), right: Math.max(.6 * hold(t, [3.6, 5.4], .7), reach, cheer), wave: .9 * hold(t, [5.8, 6.8], .7), open: Math.max(hold(t, [4, 6.6], .4), cheer) });
    if (passed(.1)) sound('breeze');
    if (passed(S.shiver[0])) sound('shiver');
    if (passed(S.drop[1])) { sound('plop'); sparkle(0, 1.4, 0, 0x9adcff); }
    if (passed(S.come[0] + .3)) sound('whoosh');
    if (passed(S.greet[0])) sound('hello');
    if (passed(S.rings[0] + .4)) sound('friends');
    if (passed(S.gather[0] + .4)) sound('gather');
    if (passed(S.join[1])) { sound('shine'); sparkle(0, 1.2, 1, 0xffffff, 20); }
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2, 0, 0xffe07a); }
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return false; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7); let pal = {};
    if (now === 'bounce') { // the cloud is the softest trampoline
      let y = 0, dip = 0; for (const [from, to, high] of I.hops) { y += arc(part(n, [from, to]), high); dip = Math.max(dip, .42 * hold(n, [from - .12, from], .22), .5 * hold(n, [to, to + .06], .2)); }
      const turn = TAU * smooth(part(n, I.flip)), tall = 1; floor.dip = dip; rings.jump = .5 * hold(n, [1, 5.4], .6); rings.beat = n * 4;
      const arms = Math.max(.8 * hold(n, [.6, 4.9], .7), cheer), yaw = L.plip.yaw;
      place(plip, { x: L.plip.x - tall * Math.sin(turn) * Math.sin(yaw), z: L.plip.z - tall * Math.sin(turn) * Math.cos(yaw), yaw }, 0, { y: y + tall * (1 - Math.cos(turn)), lean: turn, left: arms, right: arms, squash: .28 * dip - .05 * Math.min(1, y), open: Math.max(hold(n, [.6, 5], .4), cheer) });
      pal = { left: .7 * hold(n, [3, 5], .7), right: .7 * hold(n, [3, 5], .7), open: hold(n, [1.6, 5.4], .4) };
      for (const [from, to] of I.hops) { if (trick.passed(from)) sound('boing'); if (trick.passed(to)) sparkle(0, .4, .3, 0xffffff, 10); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else if (now === 'grow') { // drops that meet become one bigger drop
      const inside = i => part(n, [I.first + i * I.gap, I.first + i * I.gap + I.flight]), leave = i => part(n, [I.out + i * I.away, I.out + i * I.away + I.flight]); let size = 1, gulp = 0;
      for (let i = 0; i < I.count; i++) { const at = I.first + i * I.gap + I.flight; size += I.big / I.count * (smooth(part(n, [at - .1, at + .25])) - smooth(part(n, [I.out + i * I.away, I.out + i * I.away + .3]))); gulp = Math.max(gulp, hold(n, [at - .05, at + .1], .15)); if (trick.passed(at)) sound('gulp'); }
      const proud = hold(n, I.proud, .7);
      place(plip, L.plip, 0, { size, squash: .07 * gulp - .05 * proud, left: Math.max(.45 * hold(n, [.4, 3.6], .7), .3 * proud, cheer), right: Math.max(.45 * hold(n, [.4, 3.6], .7), .3 * proud, cheer), open: Math.max(gulp, hold(n, [I.out, I.out + 1.6], .3), cheer) });
      guests.show(i => { const a = i / I.count * TAU + .6, u = inside(i), v = leave(i), r = 2.35, k = v > 0 ? 1 - smooth(v) : smooth(u), up = smooth(part(n, [.05, .45])) * (1 - smooth(part(n, [8, 8.6]))), hidden = u >= 1 && v <= 0; return [[Math.sin(a) * lerp(r, .15, k), CLOUD.floor + lerp(-.55 + .55 * up, .7, k) + arc(v > 0 ? v : u, 1.1), Math.cos(a) * lerp(r, .15, k)], hidden ? .0001 : .36 * Math.max(.001, up) * (1 - .5 * k), a + Math.PI * (v > 0 ? 0 : 1)]; });
      pal = { left: .6 * hold(n, [4, 6], .7), right: .6 * hold(n, [4, 6], .7), open: hold(n, [3.6, 6.4], .4) }; rings.jump = .6 * hold(n, I.cheer, .5); rings.beat = n * 4;
      if (trick.passed(I.proud[0] + .1)) { sound('shine'); sparkle(0, 2.6, 0, 0xffe07a); }
      if (trick.passed(I.out)) sound('split');
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else { // everybody dances in a ring
      const spin = TAU * 2 * smooth(part(n, I.spin)), arms = Math.max(.6 * hold(n, I.arms, .8), cheer), beat = hold(n, I.jump, .8); rings.turn = TAU / 2 * (turned - 1 + smooth(part(n, I.turn))); rings.jump = .8 * beat; rings.beat = n * 3.6; crystals.whirl = hold(n, I.turn, 1);
      place(plip, L.plip, 0, { turn: spin, y: .35 * beat * Math.abs(Math.sin(n * 3.6)), left: arms, right: arms, open: Math.max(hold(n, [1, 8], .4), cheer), roll: .1 * beat * Math.sin(n * 1.8) });
      pal = { y: .3 * beat * Math.abs(Math.sin(n * 3.6 + 1)), left: .8 * hold(n, I.arms, .8), right: .8 * hold(n, I.arms, .8), open: hold(n, [1.2, 8], .4), roll: -.1 * beat * Math.sin(n * 1.8) };
      if (trick.passed(I.turn[0])) sound('friends');
      if (trick.passed(1.2) || trick.passed(5)) sound('dance');
      if (trick.passed(I.spin[0])) sound('twirl');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2, 0, 0xffffff, 20); }
    }
    place(plop, L.plop, 0, pal);
    return true;
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime, k = cheerleader.step(step); time += step; friend.step(step);
    if (film.playing) opening(t); else { rings.jump = 0; if (!(trick.update(step) >= 0 && trick.active && work(trick.t))) { place(plip, L.plip); place(plop, L.plop); } }
    passed = () => false;
    if (k > rings.jump) { rings.jump = k; rings.beat = time * 4; }
    friend.apply(); vapour.y = plip.pose.y; sun.lit[1] = plip.pose.y + 1;
    for (const thing of [plip, plop, floor, rings, many, crystals, vapour, breeze, sun, sky, below, life, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ trick, friend, cheerleader, plip, plop, floor, rings, many, crystals, vapour, breeze, sun, sky, below, life]) thing.reset();
    sparkles.clear(); next = time = turned = 0; now = TRICKS.order[0]; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.cloud, tapTargets: [
    { ...targetOf(plip), cinematic: story.cinematic, onTap: story.onTap },
    { ...targetOf(plop), onTap: friend.onTap },
    { id: 'friends', object: crowd, hit: crowdHit, onTap: cheerleader.onTap },
    ...[sun, ...life.targets].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
