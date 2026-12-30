import { createSparkles } from '../../core/effects/sparkles.js';
import { createSplash } from '../../core/effects/splash.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createRootsFilm } from './roots-watch.js';
import { dropPose } from './camera.js';
import { createDrop, createLittleDrops } from './drop.js';
import { createFriend } from './friend.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { arc, createReaction, lerp } from './props.js';
import { DEPTH, createForest, createSipRoot, createSoil } from './soil.js';
import { createSoilFriends } from './soil-friends.js';
import { createSky } from './sky.js';

// Scene 6, "Under the Forest": Plip lands on a leaf, hops to the ground and soaks in. Plip
// stays in the middle; the forest (`world`) moves up until the hollow with the ground water
// is there. The roots of the big tree drink and an acorn sprouts. Every tap on Plip is the
// next trick: a root that sips Plip, soaking away and popping up, and a glow in the dark.
export const ROOTS_LAYOUT = Object.freeze({
  plip: Object.freeze({ x: 0, z: 0, yaw: .1 }), plop: Object.freeze({ x: -2.1, z: .5, yaw: .5 }), leaf: Object.freeze([1.9, 1.75, -.5]),
  ring: 3.6, friends: Object.freeze([22, -16, 50, -48, 86, 112, 160, -165, -135]), // the little drops round the water, in degrees
});
const L = ROOTS_LAYOUT;
export const ROOTS_STEPS = Object.freeze({ drop: [.1, 1], hop: [1.7, 2.5], soak: [2.9, 3.6], sink: [3.2, 6.6], land: [6.2, 6.9], worm: [6.8, 9], drink: [7.8, 11.2], look: [8, 9.6], sprout: [9, 10.8], cheer: [11.7, 12.8], settle: 13.9 });
const S = ROOTS_STEPS;
export const rootsGround = (x, z) => (Math.hypot(x - L.plop.x, z - L.plop.z) < .9 ? 1.9 : Math.hypot(x, z) < 4.4 ? 1.2 : .1);
export const ROOTS_POSE = dropPose([L.plip.x, L.plip.z], { orbitGround: rootsGround });
export const ROOTS_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [.8, 2.2, 0], angle: .15, distance: 8.6, height: 1.4 }, // a leaf in the forest
    { t: 2.6, look: [0, 1, 0], angle: 0, distance: 7.4, height: 1.8 }, // on the ground
    { t: 4.4, look: [0, .8, 0], angle: -.15, distance: 7.2, height: 2.2 }, // down into the soil
    { t: 6.6, look: [0, 1.3, 0], angle: -.2, distance: 8, height: 2 }, // the hollow
    { t: 9, look: [-.4, 3, -2.4], angle: .15, distance: 9, height: .4 }, // the roots drink
    { t: 11, look: [1.2, 1.7, -2], angle: .1, distance: 8, height: .8 }, // the acorn sprouts
    { t: 12.8, look: [0, 1.35, 0], angle: 0, distance: 6.2, height: 1.4 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['sip', 'soak', 'glow']),
  sip: Object.freeze({ end: 9.4, come: [.2, 8], look: [.9, 1.8], rise: [1.8, 2.7], up: [2.7, 4.6], down: [4.8, 6.6], out: [6.6, 7.3], fall: [7.1, 7.7], cheer: [7.9, 8.6] }),
  soak: Object.freeze({ end: 10.9, deep: 2.5, stops: Object.freeze([[0, 0], [1.9, .9], [.6, -2.1], [0, 0]]), sinks: Object.freeze([[.3, 1.2], [3.6, 4.4], [6.7, 7.5]]), ways: Object.freeze([[1.1, 2], [4.3, 5.3], [7.4, 8.3]]), rises: Object.freeze([[1.9, 2.7], [5.2, 6], [8.2, 9.2]]), cheer: [9.4, 10.1] }),
  glow: Object.freeze({ end: 8.8, dark: [.3, 7], shine: [1.4, 6.6], wave: [3, 5], cheer: [7.2, 8] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  sip: view(9.6, { t: 1.8, look: [0, 2, 0], angle: .15, distance: 7.6, height: 1 }, { t: 3.8, look: [0, 4.4, 0], angle: .1, distance: 9, height: .1 }, { t: 7.2, look: [0, 1.6, 0], angle: -.1, distance: 7, height: 1.4 }),
  soak: view(11.1, { t: 1.6, look: [.6, .8, 0], angle: .05, distance: 8, height: 3 }, { t: 5.6, look: [.6, .8, -.6], angle: -.1, distance: 8.4, height: 3.2 }, { t: 9, look: [0, 1.3, 0], angle: .05, distance: 7, height: 1.8 }),
  glow: view(9, { t: 2, look: [0, 2, 0], angle: .3, distance: 8.2, height: .6 }, { t: 6, look: [0, 2, 0], angle: -.3, distance: 8.6, height: .8 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createRootsScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'roots'), ...ROOTS_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true }), AIR = new THREE.Color(0xd4ecc4), EARTH = new THREE.Color(0x8c6242), NIGHT = new THREE.Color(0x2c2440);
  const lights = setupSceneLighting(THREE, scene, { sky: 0xd4ecc4, fog: [26, 80], hemisphere: [0xfff6e4, 0xb08860, 2.1], sun: { color: 0xfff0c8, intensity: 1.8, position: [4, 9, 8] } });
  const sound = createStorySound(audio), sky = createSky(THREE, scene, { top: 0x5cb0e0, mid: 0xa8dcf0, horizon: 0xd4ecc4 });
  const world = addGroup(THREE, scene, 'Soil and forest'), soil = createSoil(THREE, world), forest = createForest(THREE, world), company = createSoilFriends(THREE, world, kit, { sound }), { state } = company, sip = createSipRoot(THREE, scene);
  const plip = createDrop(THREE, scene, kit, 'plip', { sound }), plop = createDrop(THREE, scene, kit, 'plop', { sound }), friend = createFriend(plop, sound);
  const crowd = addGroup(THREE, scene, 'Ground water friends'), little = createLittleDrops(THREE, crowd, { count: L.friends.length, tints: [0xffffff, 0xffdcec, 0xdcffe8, 0xfff0cc, 0xe4e0ff] }), crowdHit = createHitBox(THREE, crowd, { radius: 1, name: 'Ground water friends hit area' }), hoppers = createReaction(() => sound('friends'), { duration: 3 }); crowdHit.scale.set(L.ring + .5, .6, L.ring + .5);
  const splash = createSplash(THREE, scene, { count: 90 }), crumbs = createSplash(THREE, scene, { count: 60, color: 0x9c6c44, name: 'Soil crumbs' }), sparkles = createSparkles(THREE, scene, { count: 48 });
  const bump = new THREE.Mesh(new THREE.SphereGeometry(.7, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .35, 1), new THREE.MeshPhongMaterial({ color: 0x64c4e4, emissive: 0x0c3448, specular: 0xe0f6ff, shininess: 90 })); bump.name = 'Moving bump'; scene.add(bump);

  let storyTime = 0, passed = () => false;
  const film = createRootsFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active; let next = 0, now = TRICKS.order[0], time = 0, hop = 0, dark = 0;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, color, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint: color }), spray = (x, z, amount = 16, speed = 2.6, pool = splash) => pool.emit(Object.assign(spot, { x, y: .08, z }), { amount, speed, spread: .7, size: .09 });
  /** Play: everyone round the ground water, with the acorn in leaf. */
  function calm() { world.position.y = 0; forest.bend = hop = dark = state.drink = sip.reach = sip.full = sip.lump = 0; state.sprout = state.wake = 1; bump.visible = false; }
  function weather() { // daylight above, warm brown light below, blue dusk in the glow trick
    const below = smooth(part(world.position.y, [-DEPTH + .5, -DEPTH + 5])); state.dark = soil.glow = dark; scene.fog.color.copy(AIR).lerp(EARTH, below).lerp(NIGHT, .85 * dark); scene.background.copy(scene.fog.color);
    lights.hemisphere.intensity = lerp(2.1, .75, dark); lights.sun.intensity = lerp(lerp(1.9, 1.3, below), .2, dark); forest.object.visible = world.position.y < -.01;
  }
  function gather(come) { little.show(i => { const a = L.friends[i] * Math.PI / 180, k = smooth(come(i)), up = hop * Math.max(0, Math.sin(time * 5 + i * 1.9)) ** 2; return [[Math.sin(a) * L.ring, lerp(-1.2, .02, k) + .6 * up, Math.cos(a) * L.ring], .42, a + .12 * Math.sin(time * .9 + i)]; }); }
  function place(drop, { x, z, yaw }, { y = 0, turn = 0, ...channels } = {}) { drop.set({ x, z, yaw: yaw + turn, ...channels, y: y + .03 }); }

  function opening(t) {
    calm(); const fall = part(t, S.drop), jump = part(t, S.hop), onLeaf = 1 - smooth(jump), soak = hold(t, [S.soak[0], S.land[0] - .4], .7), air = .9 * hold(t, [4.2, S.land[0]], .6), cheer = hold(t, S.cheer, .7), look = hold(t, S.look, .8), thud = hold(t, [S.land[1], S.land[1] + .1], .22);
    world.position.y = lerp(-DEPTH, 0, smooth(part(t, S.sink))); forest.bend = .8 * hold(t, [.95, 1.2], .3) + .4 * hold(t, [1.6, 1.8], .25); Object.assign(state, { wake: smooth(part(t, S.worm)), drink: hold(t, S.drink, .8), sprout: smooth(part(t, S.sprout)) }); hop = cheer; if (t > 6.6) gather(i => part(t, [6.7 + i * .12, 7.4 + i * .12])); else little.hide();
    const rideY = (L.leaf[1] - .3 * forest.bend) * onLeaf; place(plip, { ...L.plip, x: L.leaf[0] * onLeaf, z: L.leaf[2] * onLeaf }, { y: lerp(4, 0, fall * fall) + rideY + arc(jump, .9) + air + .1 * air * Math.sin(t * 4) + arc(part(t, [12, 12.8]), .7), clear: .85 * soak, squash: .2 * hold(t, [1, 1.15], .22) + .16 * hold(t, [2.5, 2.6], .2) + .14 * hold(t, [S.soak[0], 3.5], .5) - .1 * air + .18 * thud, roll: .1 * soak * Math.sin(t * 2.6), turn: 2.2 * look, left: Math.max(hold(t, [.05, .8], .7), .6 * hold(t, [4, 5.8], .7), cheer), right: Math.max(hold(t, [.05, .8], .7), .6 * hold(t, [4, 5.8], .7), cheer), wave: hold(t, [6.9, 7.5], .7), open: Math.max(hold(t, [.1, 1], .3), hold(t, [3, 4.2], .3), hold(t, [8.6, 9.6], .4), cheer) });
    place(plop, L.plop, { y: lerp(4.4, 0, part(t, [.5, 1.6]) ** 2) + .95 * air - .1 * air * Math.sin(t * 4) + arc(part(t, [12.2, 13]), .6), clear: .85 * soak, squash: .18 * hold(t, [1.6, 1.75], .2) + .14 * hold(t, [S.soak[0], 3.5], .5) - .1 * air + .16 * thud, roll: -.1 * soak * Math.sin(t * 2.3), turn: 1.8 * look, left: Math.max(.6 * hold(t, [4, 5.8], .7), cheer), right: Math.max(.6 * hold(t, [4, 5.8], .7), cheer), open: Math.max(hold(t, [.6, 1.6], .3), hold(t, [8.4, 9.6], .4), cheer) });
    if (passed(.1)) sound('drizzle');
    if (passed(S.drop[1])) sound('boing');
    if (passed(1.6) || passed(S.hop[1])) { sound('plop'); }
    if (passed(S.soak[0])) sound('soak');
    if (passed(3.4)) { spray(0, 0, 16, 2, crumbs); spray(L.plop.x, L.plop.z, 12, 1.8, crumbs); }
    if (passed(4.6)) sound('leafy');
    if (passed(S.land[1])) { sound('splash'); spray(0, 0); spray(L.plop.x, L.plop.z, 12); }
    if (passed(7)) sound('worm');
    if (passed(S.drink[0])) sound('drink');
    if (passed(S.sprout[0])) sound('sprout');
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2, 0, 0xffe07a); }
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7); let pal = {};
    if (now === 'sip') { // up into the root, and out again
      const up = smooth(part(n, I.rise)), out = smooth(part(n, I.out)), inside = up * (1 - out), y = (sip.low - 1.1) * up * (1 - part(n, I.fall) ** 2); sip.reach = hold(n, I.come, 1.1); sip.full = smooth(part(n, [2.3, 2.7])) * (1 - smooth(part(n, [6.6, 7]))); sip.lump = smooth(part(n, I.up)) * (1 - smooth(part(n, I.down))); state.drink = hold(n, [3, 6], .9);
      place(plip, L.plip, { y, size: Math.max(.001, 1 - smooth(part(n, [2.2, 2.75])) + smooth(part(n, [6.6, 7.1]))), squash: -.22 * hold(n, [1.7, 2.5], .4) + .2 * hold(n, [I.fall[1], I.fall[1] + .1], .22), clear: .5 * inside, left: Math.max(hold(n, [1.2, 2.4], .7), cheer), right: Math.max(hold(n, [1.2, 2.4], .7), cheer), open: Math.max(hold(n, I.look, .4), hold(n, [6.8, 7.6], .2), cheer) });
      pal = { turn: .7 * hold(n, [1.4, 6.8], .8), left: hold(n, [2.6, 4], .7), right: hold(n, [2.6, 4], .7), wave: hold(n, [4.8, 6], .7), open: hold(n, [2.2, 6.6], .4), y: arc(part(n, [7.8, 8.6]), .7) }; hop = .7 * hold(n, [7.8, 8.6], .4);
      if (trick.passed(I.come[0])) sound('leafy');
      if (trick.passed(I.rise[1] - .3)) sound('gulp');
      if (trick.passed(I.up[0] + .3)) sound('drink');
      if (trick.passed(I.out[0])) sound('gulp');
      if (trick.passed(I.fall[1])) { sound('splash'); spray(0, 0); }
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2, 0, 0xffe07a); }
    } else if (now === 'soak') { // away into the ground, and up again somewhere else
      let deep = 0, x = 0, z = 0, moving = 0; I.sinks.forEach((sink, i) => { const go = smooth(part(n, I.ways[i])), [ax, az] = I.stops[i], [bx, bz] = I.stops[i + 1]; deep += smooth(part(n, sink)) - smooth(part(n, I.rises[i])); if (n >= I.ways[i][0]) { x = lerp(ax, bx, go); z = lerp(az, bz, go); } moving = Math.max(moving, hold(n, [I.ways[i][0] - .1, I.ways[i][1] - .2], .3)); });
      const up = Math.max(hold(n, [2.6, 3.1], .7), hold(n, [5.8, 6.1], .7)); place(plip, { x, z, yaw: L.plip.yaw }, { y: -I.deep * deep + arc(part(n, [8.7, 9.7]), 1), clear: .7 * smooth(deep), left: Math.max(up, cheer), right: Math.max(up, cheer), open: Math.max(up, cheer), squash: -.1 * hold(n, [8.6, 9.2], .3) });
      bump.visible = moving > .02; bump.position.set(x, .02, z); bump.scale.setScalar(Math.max(.001, moving)); pal = { turn: .5 * hold(n, [2.2, 3.6], .8) + 1.2 * hold(n, [5.4, 6.8], .8), left: hold(n, [2.7, 3.4], .7), right: hold(n, [2.7, 3.4], .7), open: Math.max(hold(n, [2.4, 3.4], .3), hold(n, [5.6, 6.6], .3), cheer), y: arc(part(n, [9.5, 10.3]), .7) }; hop = .7 * hold(n, [9.4, 10.2], .4);
      for (const [at] of I.sinks) if (trick.passed(at)) sound('soak');
      I.rises.forEach(([at], i) => { if (trick.passed(at + .3)) { const [px, pz] = I.stops[i + 1]; sound(i < 2 ? 'plop' : 'splash'); spray(px, pz, 14 + 6 * i); } });
      if (trick.passed(2.9) || trick.passed(6)) sound('giggle');
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else { // the lamp goes out, and everything that glows can be seen
      dark = hold(n, I.dark, 1.2); const shine = hold(n, I.shine, 1); place(plip, L.plip, { clear: .5 * shine, warm: shine, turn: .5 * Math.sin((n - 2) * .9) * hold(n, [2, 5.6], .9), wave: hold(n, I.wave, .7), left: Math.max(.5 * hold(n, [2, 6], .7), cheer), right: Math.max(.5 * hold(n, [2, 6], .7), cheer), open: Math.max(hold(n, [1.4, 6], .4), cheer) });
      pal = { warm: .8 * hold(n, [2, 6.4], .9), clear: .4 * hold(n, [2, 6.4], .9), left: .8 * hold(n, [3, 5.4], .7), right: .8 * hold(n, [3, 5.4], .7), open: hold(n, [1.8, 6], .4) }; hop = .5 * hold(n, [3.4, 5.4], .6);
      if (trick.passed(I.dark[0])) sound('cloudy');
      if (trick.passed(I.shine[0])) { sound('crystal'); sparkle(0, 1.6, 0, 0xffe9a0); }
      if (trick.passed(3.6)) { sound('glowworms'); sparkle(0, 2.2, 0, 0x9cf4ff); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    }
    place(plop, L.plop, pal);
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime, cheer = hoppers.step(step); time += step; friend.step(step);
    if (film.playing) opening(t);
    else { hop = 0; if (trick.update(step) >= 0 && trick.active) work(trick.t); if (!trick.active) { place(plip, L.plip); place(plop, L.plop); } hop = Math.max(hop, cheer); gather(() => 1); }
    passed = () => false;
    friend.apply(); weather();
    for (const thing of [plip, plop, soil, forest, company, sip, sky, splash, crumbs, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ trick, friend, hoppers, plip, plop, soil, forest, company, sip, sky]) thing.reset();
    for (const pool of [splash, crumbs, sparkles]) pool.clear(); next = time = 0; now = TRICKS.order[0]; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.roots, tapTargets: [
    { ...targetOf(plip), cinematic: story.cinematic, onTap: story.onTap },
    { ...targetOf(plop), onTap: friend.onTap },
    { id: 'friends', object: crowd, hit: crowdHit, onTap: hoppers.onTap },
    ...company.targets.map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
