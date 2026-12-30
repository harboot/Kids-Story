import { createSparkles } from '../../core/effects/sparkles.js';
import { createSplash } from '../../core/effects/splash.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createRainFilm } from './rain-watch.js';
import { dropPose } from './camera.js';
import { CLOUD, createCloudFloor, createManyDrops, createRings } from './cloud-friends.js';
import { createDrop, createLittleDrops } from './drop.js';
import { createFriend } from './friend.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { arc, createReaction, lerp } from './props.js';
import { createRain, createMeadow } from './rain-land.js';
import { createRainFriends, createRumble } from './rain-friends.js';
import { createRainbow, createSky, createSun } from './sky.js';

// Scene 5, "Rain, Rain!": the cloud is full and dark, Rumble the thundercloud flashes, and
// Plip and Plop jump. Plip stays in the middle: the cloud (`craft`) flies up and away and the
// meadow (`world`) comes up from below. Then the Sun comes out behind us and a rainbow stands
// opposite, as it always does. Every tap on Plip is the next trick: a jump that splashes the
// puddle, a slide down a small rainbow, and a thunder game (first the light, then the sound).
export const RAIN_LAYOUT = Object.freeze({
  plip: Object.freeze({ x: 0, z: 0, yaw: .1 }), plop: Object.freeze({ x: -2.1, z: .5, yaw: .5 }), sun: Object.freeze([-14, 60]), sunHeight: 17,
  bow: Object.freeze({ at: Object.freeze([4, -9, -52]), size: 6.5 }), depth: 30, away: Object.freeze([0, 22, -10]),
  ring: 3.5, friends: Object.freeze([20, -18, 48, -50, -82, 155, 180, -160, -139]), // the little drops round the puddle, in degrees
});
const L = RAIN_LAYOUT;
export const RAIN_STEPS = Object.freeze({ dark: [0, 2], full: [.6, 3.6], flash: 2.3, jump: [4.2, 4.9], back: [4.3, 5.7], fall: [5, 8.5], land: [8, 8.6], clear: [9.4, 11.6], bow: [9.8, 11.9], look: [10, 11.3], cheer: [12, 12.9], settle: 13.9 });
const S = RAIN_STEPS;
export const rainGround = (x, z) => (Math.hypot(x - L.plop.x, z - L.plop.z) < .9 ? 1.9 : Math.hypot(x, z) < CLOUD.radius ? 1.2 : .1);
export const RAIN_POSE = dropPose([L.plip.x, L.plip.z], { orbitGround: rainGround });
export const RAIN_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 1, 0], angle: .25, distance: 10, height: 3 }, // a dark, full cloud
    { t: 2.3, look: [-2.6, 2.4, -2], angle: .35, distance: 10, height: 1.4 }, // Rumble flashes
    { t: 4.3, look: [0, 1.4, 0], angle: .1, distance: 8.6, height: 2.4 }, // jump!
    { t: 6.4, look: [0, 1.4, 0], angle: -.25, distance: 8.8, height: 4.6 }, // the meadow comes nearer
    { t: 8.8, look: [0, 1, 0], angle: -.1, distance: 7.4, height: 1.9 }, // splash
    { t: 11, look: [.8, 2.8, -1.5], angle: .2, distance: 8.4, height: .3 }, // the rainbow
    { t: 12.7, look: [0, 1.4, 0], angle: 0, distance: 6.2, height: 1.4 },
  ],
});
const SLIDE = Object.freeze({ radius: 2.6, z: -1.9, seat: 2.6 + 5 * .17 + .085, last: 1.2, off: Object.freeze([3.6, -1.2]) });
export const TRICKS = Object.freeze({ order: Object.freeze(['splash', 'slide', 'thunder']),
  splash: Object.freeze({ end: 7.8, hops: Object.freeze([[.4, 1.1], [1.2, 2]]), crouch: [2.1, 2.4], leap: [2.6, 4.4], ring: [4.4, 6.2], friends: [4.5, 6], cheer: [5, 6.4] }),
  slide: Object.freeze({ end: 9.8, grow: [.2, 1.8], up: [2, 3.6], wave: [3.7, 4.5], turn: [4.6, 5.4], slide: [5.2, 6.7], off: [6.7, 7.3], home: [7.5, 8.7], fade: [7.4, 8.8], cheer: [8.6, 9] }),
  thunder: Object.freeze({ end: 9.2, call: [.2, .9], flashes: Object.freeze([1.1, 4.3]), claps: Object.freeze([2.5, 5]), shake: Object.freeze([[2.5, 3.4], [5, 6]]), storm: [.6, 6.4], hop: [5.1, 5.9], cheer: [7, 8.2] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  splash: view(8, { t: 2, look: [0, 1.4, 0], angle: .15, distance: 7.2, height: 1.4 }, { t: 3.6, look: [0, 2.6, 0], angle: .05, distance: 8.4, height: .4 }, { t: 5.2, look: [0, .9, 0], angle: -.1, distance: 8.4, height: 3 }),
  slide: view(10, { t: 2, look: [.3, 2.2, -1], angle: .2, distance: 9, height: 1 }, { t: 4.6, look: [.6, 3, -1.4], angle: .15, distance: 8.4, height: .6 }, { t: 7, look: [1.4, 1.5, -1], angle: -.05, distance: 8.6, height: 1.6 }),
  thunder: view(9.4, { t: 1.2, look: [-2.8, 2.6, -2.4], angle: .4, distance: 9.4, height: .8 }, { t: 5, look: [-2.4, 2.5, -2], angle: .3, distance: 9.4, height: 1 }, { t: 7.2, look: [0, 1.4, 0], angle: .1, distance: 7, height: 1.4 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createRainScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'rain'), ...RAIN_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true }), DARK = new THREE.Color(0x74809a), DAY = new THREE.Color(0xdcecf2), tint = new THREE.Color(), white = new THREE.Color(0xffffff), wash = new THREE.Color(0x8c98b4);
  const lights = setupSceneLighting(THREE, scene, { sky: 0xdcecf2, fog: [40, 112], hemisphere: [0xf4faff, 0x88a878, 2], sun: { color: 0xfff0c8, intensity: 2, position: [-4, 9, 9] } });
  const sound = createStorySound(audio), sky = createSky(THREE, scene, { top: 0x3f8fd8, mid: 0x94ccee, horizon: 0xdcecf2 }), sun = createSun(THREE, scene, { at: L.sun, height: L.sunHeight, sound });
  const world = createMeadow(THREE, scene), rain = createRain(THREE, scene, world), company = createRainFriends(THREE, world, kit, { sound }), rumble = createRumble(THREE, scene, kit, { sound });
  const craft = addGroup(THREE, scene, 'Rain cloud'), floor = createCloudFloor(THREE, craft), rings = createRings(THREE, craft, floor), many = createManyDrops(THREE, craft, floor), fluff = craft.getObjectByName('Cloud floor').material;
  const arch = addGroup(THREE, scene, 'Big rainbow', ...L.bow.at), bow = createRainbow(THREE, arch, { from: [-3, 0, 0], radius: 3, fog: false }), crown = addGroup(THREE, scene, 'Rainbow crown', L.bow.at[0], 13, L.bow.at[2]), shimmer = createReaction(() => sound('rainbow'), { duration: 3 }), crownHit = createHitBox(THREE, crown, { radius: 5, name: 'Rainbow hit area' });
  const slide = createRainbow(THREE, addGroup(THREE, scene, 'Rainbow slide'), { from: [-SLIDE.radius, 0, SLIDE.z], radius: SLIDE.radius });
  const plip = createDrop(THREE, scene, kit, 'plip', { sound }), plop = createDrop(THREE, scene, kit, 'plop', { sound }), friend = createFriend(plop, sound);
  const crowd = addGroup(THREE, scene, 'Puddle friends'), little = createLittleDrops(THREE, crowd, { count: L.friends.length, tints: [0xffffff, 0xffdcec, 0xdcffe8, 0xfff0cc, 0xe4e0ff] }), crowdHit = createHitBox(THREE, crowd, { radius: 1, name: 'Puddle friends hit area' }), hoppers = createReaction(() => sound('friends'), { duration: 3 }); crowdHit.scale.set(L.ring + .5, .6, L.ring + .5);
  const splash = createSplash(THREE, scene, { count: 110 }), sparkles = createSparkles(THREE, scene, { count: 48 });

  let storyTime = 0, passed = () => false;
  const film = createRainFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active; let next = 0, now = TRICKS.order[0], time = 0, storm = 0, hop = 0, drawn = -1;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, color, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint: color }), spray = (x, z, amount, speed, spread) => splash.emit(Object.assign(spot, { x, y: .08, z }), { amount, speed, spread, size: .09 });
  /** Play: a soft sunny shower on the meadow, with the rainbow over the hills. */
  function calm() { storm = .12; hop = 0; world.position.y = 0; craft.position.set(...L.away); floor.grow = 1; rings.arrive = many.gather = 0; Object.assign(rain, { amount: .35, pace: 1, wet: 1, burst: 0 }); sun.height = L.sunHeight; paint(1); slide.hide(); }
  /** Draws the big rainbow as far as `grow`; only when it changes. */
  function paint(grow) { if (grow === drawn) return; drawn = grow; if (grow > 0) bow.show(grow); else bow.hide(); }
  /** Dark weather 0..1, and Rumble's soft flash on top. */
  function weather() {
    const flash = rumble.light; tint.copy(white).lerp(wash, storm).lerp(white, .35 * flash); sky.tint(tint); scene.fog.color.copy(DAY).lerp(DARK, storm).lerp(white, .15 * flash); scene.background.copy(scene.fog.color);
    lights.hemisphere.intensity = lerp(2.05, 1.45, storm) + .45 * flash; lights.sun.intensity = lerp(2.1, .7, storm); fluff.color.copy(white).lerp(wash, storm);
  }
  /** The little drops at the puddle; `come(i)` 0..1 lets each one fall from the cloud. */
  function gather(come) { little.show(i => { const a = L.friends[i] * Math.PI / 180, k = come(i), up = hop * Math.max(0, Math.sin(time * 5 + i * 1.9)) ** 2; return [[Math.sin(a) * L.ring, lerp(11, .02, k * k) + .6 * up, Math.cos(a) * L.ring], .42 * Math.min(1, k * 5) + .0001, a + .12 * Math.sin(time * .9 + i)]; }); }
  function place(drop, { x, z, yaw }, { y = 0, turn = 0, ...channels } = {}) { drop.set({ x, z, yaw: yaw + turn, ...channels, y: y + .03 }); }

  function opening(t) {
    calm(); const down = smooth(part(t, S.fall)), away = smooth(part(t, S.back)), clear = smooth(part(t, S.clear)), falling = hold(t, [S.fall[0], S.land[0]], .6), air = smooth(part(t, S.jump)) * (1 - smooth(part(t, S.land))), cheer = hold(t, S.cheer, .7), arms = hold(t, [S.jump[0], S.land[0] - .2], .7), full = smooth(part(t, S.full)), look = hold(t, S.look, .8), startle = hold(t, [S.flash + .2, S.flash + 1], .5);
    storm = lerp(lerp(.55, 1, smooth(part(t, S.dark))), .12, clear); sun.height = lerp(-8, L.sunHeight, clear); paint(smooth(part(t, S.bow)));
    world.position.y = -L.depth * (1 - down); craft.position.set(0, L.away[1] * down, L.away[2] * away); craft.scale.setScalar(1 + .06 * full * (1 - away)); rings.arrive = many.gather = down < .8 ? 1 : 0; rings.join = 1; rings.jump = .5 * hold(t, S.jump, .5); rings.beat = t * 4;
    Object.assign(rain, { amount: lerp(smooth(part(t, [4, 6])), .35, clear), pace: lerp(1, .12, falling), wet: smooth(part(t, [8.2, 8.9])), burst: part(t, [S.land[1], S.land[1] + 1.4]) }); hop = cheer; if (t > 7.9) gather(i => part(t, [8 + i * .13, 8.7 + i * .13])); else little.hide();
    const bob = .12 * air * Math.sin(t * 4), thud = hold(t, [S.land[1], S.land[1] + .1], .22);
    place(plip, L.plip, { y: 1.5 * air + bob + arc(part(t, [12.2, 13]), .7), squash: .1 * full * (1 - smooth(part(t, [3.8, 4.4]))) + .1 * hold(t, [3.9, 4.1], .2) - .12 * falling + .2 * thud, turn: -.6 * hold(t, [1.6, 3.2], .7) + 2.3 * look, left: Math.max(arms, cheer, .6 * startle), right: Math.max(arms, cheer, .6 * startle, .7 * look), open: Math.max(startle, hold(t, [4.3, 8.2], .3), hold(t, [10.2, 11.2], .4), cheer), roll: .1 * falling * Math.sin(t * 2.4) });
    place(plop, L.plop, { y: 1.4 * air - bob + arc(part(t, [12.4, 13.2]), .6), squash: .08 * full * (1 - smooth(part(t, [3.8, 4.4]))) - .1 * falling + .18 * thud, turn: -.5 * hold(t, [1.7, 3.2], .7) + 1.9 * look, left: Math.max(arms, cheer), right: Math.max(arms, cheer), open: Math.max(startle, hold(t, [4.4, 8.2], .3), cheer), roll: -.1 * falling * Math.sin(t * 2.1) });
    if (passed(.2)) sound('breathe');
    if (passed(S.flash)) { rumble.strike(); sound('flash'); }
    if (passed(S.flash + .7)) sound('thunder');
    if (passed(3.7)) sound('giggle');
    if (passed(S.jump[0])) sound('flip');
    if (passed(5)) sound('rainfall');
    if (passed(S.fall[0] + .6)) sound('whoosh');
    if (passed(S.land[1])) { sound('splash'); spray(0, 0, 30, 3.4, .9); spray(L.plop.x, L.plop.z, 18, 2.6, .6); }
    if (passed(8.9)) sound('drizzle');
    if (passed(S.bow[0])) sound('rainbow');
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2, 0, 0xffe07a); }
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7); let pal = {};
    if (now === 'splash') {
      const leap = part(n, I.leap), up = arc(leap, 3.4), high = hold(n, [I.leap[0], I.leap[1] - .5], .7), thud = hold(n, [I.leap[1], I.leap[1] + .1], .22);
      place(plip, L.plip, { y: up + arc(part(n, I.hops[0]), .5) + arc(part(n, I.hops[1]), .8), squash: .2 * hold(n, I.crouch, .25) - .1 * high + .24 * thud, left: Math.max(high, cheer), right: Math.max(high, cheer), open: Math.max(hold(n, I.leap, .3), cheer) }); rain.burst = part(n, I.ring); hop = hold(n, I.friends, .5);
      pal = { y: arc(part(n, [4.6, 5.4]), .8) + arc(part(n, [5.5, 6.2]), .5), left: hold(n, [4.5, 5.8], .7), right: hold(n, [4.5, 5.8], .7), open: hold(n, [3, 6], .4) };
      for (const [, end] of I.hops) if (trick.passed(end)) { sound('plop'); spray(0, 0, 10, 2, .5); }
      if (trick.passed(I.leap[0])) sound('boing');
      if (trick.passed(I.leap[1])) { sound('splash'); sound('swell'); for (let i = 0; i < 6; i++) spray(Math.sin(i * 1.05) * .8, Math.cos(i * 1.05) * .8, 12, 4.4, .9); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else if (now === 'slide') { // up on the little rainbow, down on the other side
      slide.show(smooth(part(n, I.grow)), smooth(part(n, I.fade))); const seat = SLIDE.seat - .08, theta = SLIDE.last * part(n, I.slide) ** 1.6, up = part(n, I.up), rise = smooth(up), off = part(n, I.off), home = part(n, I.home), end = [Math.sin(SLIDE.last) * seat, Math.cos(SLIDE.last) * seat];
      let x = 0, y = seat * rise + arc(up, .7), z = SLIDE.z * rise; if (n >= I.slide[0]) { x = Math.sin(theta) * seat; y = Math.cos(theta) * seat; z = SLIDE.z; } if (n >= I.off[0]) { x = lerp(end[0], SLIDE.off[0], off); y = end[1] * (1 - off * off); z = lerp(SLIDE.z, SLIDE.off[1], smooth(off)); } if (n >= I.home[0]) { const k = smooth(home); x = SLIDE.off[0] * (1 - k); z = SLIDE.off[1] * (1 - k); y = arc(home * 2 % 1, .6) * (home < 1 ? 1 : 0); }
      const side = smooth(part(n, I.turn)) * (1 - smooth(part(n, [6.8, 7.6]))), riding = hold(n, [5, 6.8], .7), jump = hold(n, [2, 3.4], .7);
      place(plip, { x, z, yaw: L.plip.yaw }, { y, turn: (Math.PI / 2 - L.plip.yaw) * side, lean: .7 * theta * (1 - smooth(off)), wave: hold(n, I.wave, .7), left: Math.max(jump, riding, cheer), right: Math.max(jump, riding, cheer), open: Math.max(hold(n, [5, 7], .3), cheer), squash: .12 * hold(n, [1.8, 1.95], .2) + .15 * hold(n, [I.off[1], I.off[1] + .08], .2) });
      pal = { turn: -.4 * hold(n, [2, 6], .8), wave: hold(n, [3.8, 4.8], .7), left: hold(n, [5.2, 6.8], .7), right: hold(n, [5.2, 6.8], .7), open: hold(n, [3.8, 7], .4) }; hop = .6 * hold(n, [7, 8.4], .5);
      if (trick.passed(I.grow[0])) sound('rainbow');
      if (trick.passed(I.up[0])) sound('boing');
      if (trick.passed(I.wave[0])) sound('hello');
      if (trick.passed(I.slide[0])) sound('slide');
      if (trick.passed(I.off[1])) { sound('splash'); spray(SLIDE.off[0], SLIDE.off[1], 22, 3, .7); }
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2, 0, 0xffe07a); }
    } else { // the light comes first, the sound a little later
      const shake = Math.max(...I.shake.map(window => hold(n, window, .3))), call = hold(n, I.call, .7), dark = hold(n, I.storm, 1); storm = lerp(.12, .75, dark); rain.amount = lerp(.35, .8, dark); hop = hold(n, I.hop, .4);
      place(plip, L.plip, { turn: -.7 * hold(n, [.2, 6], .8), y: arc(part(n, I.hop), .9), squash: .05 * shake * Math.sin(n * 22), left: Math.max(call, .55 * shake, cheer), right: Math.max(call, .55 * shake, cheer), open: Math.max(call, shake, cheer) });
      pal = { turn: -.6 * hold(n, [.4, 6], .8), y: arc(part(n, [5.2, 6]), .8), left: Math.max(.6 * shake, cheer), right: Math.max(.6 * shake, cheer), open: Math.max(shake, cheer) };
      for (const at of I.flashes) if (trick.passed(at)) { rumble.strike(); sound('flash'); }
      for (const at of I.claps) if (trick.passed(at)) sound('thunder');
      if (trick.passed(I.call[0])) sound('hello');
      if (trick.passed(3.3) || trick.passed(6)) sound('giggle');
      if (trick.passed(I.cheer[0])) sound('cheer');
    }
    place(plop, L.plop, pal);
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime, cheer = hoppers.step(step), glow = shimmer.step(step); time += step; friend.step(step);
    if (film.playing) opening(t);
    else { storm = .12; hop = 0; if (trick.update(step) >= 0 && trick.active) work(trick.t); if (!trick.active) { place(plip, L.plip); place(plop, L.plop); } hop = Math.max(hop, cheer); gather(() => 1); }
    passed = () => false;
    friend.apply(); arch.scale.setScalar(L.bow.size * (1 + .035 * glow * Math.sin(time * 6))); sun.lit[1] = plip.pose.y + 1; weather();
    for (const thing of [plip, plop, rain, company, rumble, floor, rings, many, sun, sky, splash, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ trick, friend, hoppers, shimmer, plip, plop, rain, company, rumble, floor, rings, many, sun, sky]) thing.reset();
    splash.clear(); sparkles.clear(); next = time = 0; now = TRICKS.order[0]; drawn = -1; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.rain, tapTargets: [
    { ...targetOf(plip), cinematic: story.cinematic, onTap: story.onTap },
    { ...targetOf(plop), onTap: friend.onTap },
    { id: 'friends', object: crowd, hit: crowdHit, onTap: hoppers.onTap },
    { id: 'rainbow', object: crown, hit: crownHit, onTap: shimmer.onTap },
    ...[sun, ...rumble.targets, ...company.targets].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
