import { createSparkles } from '../../core/effects/sparkles.js';
import { createSplash } from '../../core/effects/splash.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createHomeFilm } from './home-watch.js';
import { createFoam } from './bathroom-friends.js';
import { dropPose } from './camera.js';
import { GATE, HALL_WATER, HOME, createCoast, flowAt } from './coast.js';
import { createDrop, createLittleDrops } from './drop.js';
import { BURSTS, EVENING_PLACES, createEveningFriends, createLittleCloud, createRideDolphin, createWaterworksShow } from './evening-friends.js';
import { createFriend } from './friend.js';
import { createKitchen } from './kitchen.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { TAU, arc, createReaction, lerp } from './props.js';
import { createSeaLife } from './sea-life.js';
import { createSea } from './sea.js';
import { createSky, createSun } from './sky.js';

// Scene 10, "Home to the Sea": a child drinks a glass of water and washes both hands. Plip
// whirls down the drain with the washing water, little cleaners eat the dirt, and the river
// carries Plip to the evening sea, where the pink shell finds its family. Plip stays in the
// middle; `courseAt` says where in the world Plip is. The tricks: the whole journey once more
// (vapour, cloud, rain), a ride on a dolphin, and fireworks of water.
export const HOME_LAYOUT = Object.freeze({
  plip: Object.freeze({ x: 0, z: 0, yaw: .1 }), plop: Object.freeze({ x: -2.1, z: .5, yaw: .5 }), sun: Object.freeze([-4, -66]), sunHeight: 7.5,
  ring: 3.6, friends: Object.freeze([112, 136, 160, -176, -152, -128]),
  life: Object.freeze({ turtle: Object.freeze([-4.3, -2.8]), dolphins: Object.freeze([8.6, -10.8]), whale: Object.freeze([-22, -17]), sailboat: Object.freeze([12, -26]), lighthouse: Object.freeze([26, -9]), buoy: Object.freeze([-14, -5]) }),
});
const L = HOME_LAYOUT, FLOAT = .2;
export const HOME_STEPS = Object.freeze({ lift: [.2, 1], sip: [.9, 1.9], lower: [1.8, 2.4], flow: [2.4, 4], wash: [2.2, 3], dry: [4, 4.6], whirl: [3.3, 4.5], fall: [4.4, 6.1], clean: [6.4, 7.8], ride: [6.2, 11], shell: [11.1, 12.2], cheer: [12.3, 13.1], settle: 13.9 });
const S = HOME_STEPS, part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
/** Where in the world Plip is at time t of the opening: [x, y, z]; the sea at the end is the origin. */
export function courseAt(t) {
  if (t < S.ride[0]) return [0, lerp(HOME[1], HALL_WATER, smooth(part(t, S.fall))), HOME[2]];
  const z = HOME[2] * (1 - smooth(part(t, S.ride))); return [0, flowAt(z), z];
}
const BULK = [[EVENING_PLACES.shells, 1.5, 1.05], [L.life.turtle, 1.1, .8], [[L.plop.x, L.plop.z], .9, 1.7], [EVENING_PLACES.child, 3, 5], [EVENING_PLACES.seahorse, 1.6, 3], [EVENING_PLACES.starfish, 1.9, 2.8], [L.life.dolphins, 3, 1.6]];
export const homeGround = (x, z) => BULK.reduce((top, [[a, b], r, height]) => (Math.hypot(x - a, z - b) < r ? Math.max(top, height) : top), .45);
export const HOME_POSE = dropPose([L.plip.x, L.plip.z], { orbitGround: homeGround });
export const HOME_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-.4, 4, -3], angle: .1, distance: 12, height: .9 }, // the child and the glass
    { t: 2.6, look: [.2, 3.2, -1], angle: -.06, distance: 10.6, height: 1.6 }, // soap and water
    { t: 4.2, look: [0, 1.2, 0], angle: 0, distance: 9.6, height: 2.6 }, // round and round
    { t: 5.6, look: [0, 1.2, 0], angle: .04, distance: 9.4, height: 1.4 }, // down the pipe
    { t: 7.4, look: [0, 1.2, 0], angle: .12, distance: 8.2, height: 1.9 }, // the little cleaners
    { t: 9.4, look: [0, 1.6, 0], angle: -.08, distance: 8.2, height: 1.9 }, // the sea ahead
    { t: 11.4, look: [.8, 1.2, 0], angle: .12, distance: 6.8, height: 1.7 }, // the shell goes home
    { t: 12.8, look: [0, 1.5, 0], angle: .05, distance: 6.2, height: 1.4 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['cycle', 'ride', 'fireworks']),
  cycle: Object.freeze({ end: 10, beam: [.3, 2.8], turn: [.9, 2.1], rise: [1.6, 4], high: 4.1, cloud: [3, 4.4], drop: [4.8, 5.6], rain: [5.2, 7.6], fall: [6.3, 7.5], gone: [7.6, 8.8], cheer: [8.2, 9] }),
  ride: Object.freeze({ end: 9, come: [.3, 1.5], ride: [1.5, 6.1], go: [6.4, 7.5], radius: 2.7, seat: .42, leap: 1.1, cheer: [7.4, 8.1] }),
  fireworks: Object.freeze({ end: 9.6, crouch: [.3, .7], up: [.8, 2], high: 4.6, bursts: [2, 3.1, 4.2], last: 1.9, back: [5.6, 6], fall: [6, 7.3], cheer: [7.8, 8.6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  cycle: view(10.2, { t: 1.6, look: [0, 1.6, 0], angle: .15, distance: 6.6, height: 1.2 }, { t: 4.6, look: [0, 3.8, 0], angle: -.12, distance: 9.4, height: .2 }, { t: 7.6, look: [0, 2, 0], angle: .05, distance: 8, height: 1.2 }),
  ride: view(9.2, { t: 1.8, look: [0, 1.2, -1], angle: .15, distance: 8, height: 2 }, { t: 5, look: [0, 1.4, -2], angle: -.2, distance: 9.4, height: 2.2 }),
  fireworks: view(9.8, { t: 1.8, look: [0, 3.6, 0], angle: .08, distance: 9.4, height: .4 }, { t: 5.2, look: [0, 3.9, 0], angle: -.1, distance: 10, height: .3 }, { t: 7.6, look: [0, 1.5, 0], angle: 0, distance: 7.4, height: 1.4 }),
});

export function createHomeScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'home'), ...HOME_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xffcc9c, fog: [44, 112], hemisphere: [0xfff0e4, 0xa888a8, 2.05], sun: { color: 0xffdcb0, intensity: 1.7, position: [4, 9, 8] } });
  const back = new THREE.DirectionalLight(0xff9c58, 1.1); back.position.set(L.sun[0], 12, L.sun[1]); scene.add(back); // the evening Sun behind the drops
  const sound = createStorySound(audio), sky = createSky(THREE, scene, { top: 0x6c74d8, mid: 0xffa48c, horizon: 0xffe09c }), sun = createSun(THREE, scene, { at: L.sun, height: L.sunHeight, sound }); sky.tint(new THREE.Color(0xffdcd0));
  const world = addGroup(THREE, scene, 'Evening world'), sea = createSea(THREE, world, { sunAt: L.sun, shallows: [[0, 14, 10], [20, 14, 10], [-20, 14, 10], [...L.life.lighthouse, 8]] }); world.getObjectByName('Sea').material.color.set(0xffd4dc);
  const life = createSeaLife(THREE, world, kit, sea, { sound, places: L.life }), friends = createEveningFriends(THREE, world, kit, sea, { sound }), { state } = friends, coast = createCoast(THREE, world, kit), kitchen = createKitchen(THREE, world, kit, HOME);
  const plip = createDrop(THREE, scene, kit, 'plip', { sound }), plop = createDrop(THREE, scene, kit, 'plop', { sound }), friend = createFriend(plop, sound), foam = createFoam(THREE, scene);
  const crowd = addGroup(THREE, scene, 'Sea friends'), little = createLittleDrops(THREE, crowd, { count: L.friends.length, tints: [0xffffff, 0xffdcec, 0xdcffe8, 0xfff0cc, 0xe4e0ff] }), crowdHit = createHitBox(THREE, crowd, { radius: 1, name: 'Sea friends hit area' }), hoppers = createReaction(() => sound('friends'), { duration: 3 }); crowdHit.position.set(.2, .3, 2.9); crowdHit.scale.set(3.4, .7, 1.4);
  const dolphin = createRideDolphin(THREE, scene, kit), cloud = createLittleCloud(THREE, scene, kit), show = createWaterworksShow(THREE, scene), splash = createSplash(THREE, scene, { count: 100 }), sparkles = createSparkles(THREE, scene, { count: 60 });

  let storyTime = 0, passed = () => false;
  const film = createHomeFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active; let next = 0, now = TRICKS.order[0], time = 0, hop = 0;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint }), spray = (x, z, amount = 16, speed = 2.8) => splash.emit(Object.assign(spot, { x, y: .1, z }), { amount, speed, spread: .8, size: .09 });
  /** The rooms are only there while the drops are in them. */
  function rooms(inKitchen, inHall) { kitchen.object.visible = inKitchen; coast.hall.visible = inHall; }
  /** Play: at home in the evening sea. */
  function calm() { world.position.set(0, 0, 0); rooms(false, false); sun.beam = hop = 0; state.home = 1; cloud.rest(); foam.rest(); dolphin.hide(); show.hide(); }
  function gather(come) { little.show(i => { const a = L.friends[i] * Math.PI / 180, x = Math.sin(a) * L.ring, z = Math.cos(a) * L.ring, k = smooth(come(i)), up = hop * Math.max(0, Math.sin(time * 5 + i * 1.9)) ** 2; return [[x, lerp(-1.4, sea.wave(x, z) - .08, k) + .6 * up, z], .42, a + .12 * Math.sin(time * .9 + i)]; }); }
  /** A drop at (x, z) that floats on the sea (`salt` 1) or on still water (0); `y` on top of that, `still` stops the bobbing. */
  function float(drop, { x, z, yaw }, { y = 0, turn = 0, lean = 0, roll = 0, still = 0, salt = 1, ...channels } = {}) {
    const [tip, side] = sea.slope(x, z), k = salt * (1 - still), bob = (1 - salt) * (1 - still) * Math.sin(time * 1.8 + x);
    drop.set({ x, z, yaw: yaw + turn, shell: 0, ...channels, y: y + lerp(.02, sea.wave(x, z) - FLOAT, k) + .05 * bob, lean: lean + .6 * tip * k, roll: roll + .6 * side * k + .03 * bob });
  }

  function opening(t) {
    calm(); const [cx, cy, cz] = courseAt(t), wash = smooth(part(t, S.wash)) * (1 - smooth(part(t, S.dry))), whirl = hold(t, S.whirl, .6), falling = hold(t, S.fall, .8), ride = hold(t, [7.2, 10.2], .9), cheer = hold(t, S.cheer, .7), salt = smooth(part(t, [9.6, 11])), mud = .45 * smooth(part(t, [2.8, 3.8])) * (1 - smooth(part(t, S.clean))), spin = TAU * 2 * smooth(part(t, [3.2, 6])), away = part(t, S.shell), give = hold(t, [11, 12], .7);
    world.position.set(-cx, -cy, -cz); rooms(t < S.fall[1] + .3, cz > GATE - 14); state.home = away; foam.whirl = whirl * (1 - smooth(part(t, [4.4, 4.8]))); hop = cheer;
    kitchen.pose({ drink: smooth(part(t, S.lift)) * (1 - smooth(part(t, S.lower))), sip: part(t, S.sip), wash, flow: hold(t, S.flow, .4), smile: hold(t, [2, 4.4], .5) }); if (t > 10.8) gather(i => part(t, [11 + i * .1, 11.8 + i * .1])); else little.hide();
    float(plip, L.plip, { salt, still: falling, mud, turn: spin, shell: away > 0 ? 0 : 1, wave: hold(t, [.6, 1.6], .7), left: Math.max(.6 * whirl, falling, ride, cheer, .7 * give), right: Math.max(.6 * whirl, falling, ride, cheer), roll: .13 * ride * Math.sin(t * 3), lean: .12 * ride, squash: -.12 * hold(t, [4.7, 5.8], .4) + .16 * hold(t, [6.1, 6.2], .22), y: arc(part(t, [8.6, 9.5]), .7) + arc(part(t, [12.4, 13.2]), .8), open: Math.max(hold(t, [3.4, 6], .4), ride, cheer) });
    float(plop, L.plop, { salt, still: falling, mud, turn: spin, wave: hold(t, [1, 2], .7), left: Math.max(falling, ride, cheer), right: Math.max(falling, ride, cheer), roll: -.13 * ride * Math.sin(t * 2.7), lean: .12 * ride, squash: -.1 * hold(t, [4.7, 5.8], .4), y: 1.9 * hold(t, [4.6, 5.8], .5) + arc(part(t, [8.8, 9.7]), .6) + arc(part(t, [12.6, 13.4]), .6), open: Math.max(hold(t, [3.6, 6.2], .4), ride, cheer) });
    const narrow = 1 - hold(t, [4.5, 6], .6); plop.pose.x *= narrow; plop.pose.z *= narrow; // one above the other in the pipe
    if (passed(S.sip[0])) sound('drink');
    if (passed(S.flow[0])) sound('tap');
    if (passed(3)) sound('bubbles');
    if (passed(S.whirl[0] + .6)) sound('swell');
    if (passed(S.fall[0])) sound('gulp');
    if (passed(5)) sound('pipes');
    if (passed(S.fall[1])) { sound('splash'); spray(0, 0, 22, 3); }
    if (passed(S.clean[0])) sound('cleaners');
    if (passed(S.clean[1])) { sound('shine'); sparkle(0, 1.6, 0, 0xffffff, 20); sparkle(L.plop.x, 1.2, L.plop.z, 0xc8f2ff); }
    if (passed(8.4)) sound('giggle');
    if (passed(9.6)) sound('waves');
    if (passed(S.shell[0])) { sound('shells'); sparkle(.2, 1.7, .5, 0xffb0d0, 10); }
    if (passed(S.shell[1])) { sound('homecoming'); sparkle(EVENING_PLACES.shells[0], .8, EVENING_PLACES.shells[1], 0xffe07a); }
    if (passed(S.cheer[0])) sound('cheer');
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7); let pal = {};
    if (now === 'cycle') { // sea, vapour, cloud, rain, sea: the whole journey in ten seconds
      const vapour = smooth(part(n, I.turn)) * (1 - smooth(part(n, I.drop))), fall = part(n, I.fall), y = I.high * smooth(part(n, I.rise)) * (1 - fall * fall), rising = hold(n, [1.8, 3.8], .8), falling = hold(n, I.fall, .7);
      sun.beam = hold(n, I.beam, .8); cloud.grow = smooth(part(n, I.cloud)) * (1 - smooth(part(n, I.gone))); cloud.rain = hold(n, I.rain, .4);
      float(plip, L.plip, { y, vapour, still: hold(n, [1.7, 7.5], .6), warm: .8 * hold(n, [.6, 1.8], .8), turn: TAU * smooth(part(n, I.rise)), left: Math.max(.5 * rising, falling, cheer), right: Math.max(.5 * rising, falling, cheer), open: Math.max(rising, falling, cheer), squash: .18 * hold(n, [I.fall[1], I.fall[1] + .1], .22) });
      pal = { turn: .6 * hold(n, [1.6, 6.8], .8), open: hold(n, [2, 7], .4), left: hold(n, [5.4, 7], .8), right: hold(n, [5.4, 7], .8), y: arc(part(n, [8.2, 8.9]), .5) }; hop = .6 * hold(n, [7.8, 9.2], .4);
      if (trick.passed(I.beam[0])) sound('warm');
      if (trick.passed(I.turn[0])) { sound('vapour'); sparkle(0, 1.4, 0, 0xffe07a); }
      if (trick.passed(I.cloud[0])) sound('cloudy');
      if (trick.passed(I.rain[0])) sound('drizzle');
      if (trick.passed(I.fall[1])) { sound('splash'); spray(0, 0, 26, 3.4); }
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2, 0, 0xffe07a); }
    } else if (now === 'ride') { // round in a ring on the back of a dolphin, with two leaps
      const u = smooth(part(n, I.ride)), a = TAU * u, x = I.radius * Math.sin(a), z = I.radius * (Math.cos(a) - 1), leap = I.leap * Math.sin(TAU * u) ** 2, up = smooth(part(n, I.come)) * (1 - smooth(part(n, I.go))), riding = hold(n, I.ride, .8), low = sea.wave(x, z), y = low - 2.6 + 2.45 * up + leap;
      if (n > I.come[0] && n < I.go[1]) dolphin.put(x, y, z, a + Math.PI / 2 + L.plip.yaw, -.5 * Math.sin(2 * TAU * u) * riding, up * Math.sin(n * 6)); else dolphin.hide();
      float(plip, { x, z, yaw: L.plip.yaw + a }, { y: up * (I.seat + .05) + leap, roll: -.14 * riding, left: Math.max(.6 * riding, cheer), right: Math.max(.6 * riding, cheer), open: Math.max(hold(n, [1.4, 6.4], .4), cheer), squash: .06 * up });
      pal = { turn: .7 * hold(n, [1.8, 6], .9), left: hold(n, [2.4, 5.4], .7), right: hold(n, [2.4, 5.4], .7), open: hold(n, [2, 6], .4), y: arc(part(n, [6.2, 6.9]), .5) }; hop = .7 * riding;
      if (trick.passed(I.come[0] + .3)) { sound('dolphin'); spray(0, 0, 14); }
      if (trick.passed(2.8) || trick.passed(4.6)) sound('giggle');
      for (const at of [2.6, 3.8, 5]) if (trick.passed(at)) spray(x, z, 14);
      if (trick.passed(I.go[0])) sound('splash');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2, 0, 0xffe07a); }
    } else { // up like a rocket, and down as a shower of stars
      const rise = part(n, I.up), fall = part(n, I.fall), size = 1 - smooth(part(n, [I.up[1] - .1, I.up[1] + .15])) + smooth(part(n, I.back)), flying = hold(n, [1.2, 2], .7), falling = hold(n, I.fall, .7);
      I.bursts.forEach((at, i) => show.show(i, (n - at) / I.last));
      float(plip, L.plip, { y: I.high * (1 - (1 - rise) ** 2) * (1 - fall * fall), size: Math.max(.001, size), still: hold(n, [.9, 7.2], .5), left: Math.max(flying, falling, cheer), right: Math.max(flying, falling, cheer), open: Math.max(hold(n, [.8, 2], .3), falling, cheer), squash: .24 * hold(n, I.crouch, .3) - .14 * hold(n, [1, 1.7], .3) + .18 * hold(n, [I.fall[1], I.fall[1] + .1], .22) });
      pal = { turn: .6 * hold(n, [1.4, 6.6], .8), lean: -.16 * hold(n, [2, 6], .8), open: hold(n, [1.8, 6.4], .4), left: hold(n, [2.6, 5.4], .8), right: hold(n, [2.6, 5.4], .8), y: arc(part(n, [7.6, 8.3]), .5) }; hop = .5 * hold(n, [2.4, 6], .4);
      if (trick.passed(I.up[0])) { sound('rocket'); spray(0, 0, 20, 3.2); }
      I.bursts.forEach((at, i) => { if (trick.passed(at)) { sound('fireworks'); const [x, y, z] = BURSTS[i]; sparkle(x, y, z, 0xffffff, 10); } });
      if (trick.passed(I.back[0])) sound('join');
      if (trick.passed(I.fall[1])) { sound('splash'); spray(0, 0, 26, 3.4); }
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2, 0, 0xffe07a); }
    }
    float(plop, L.plop, pal);
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime, cheer = hoppers.step(step); time += step; friend.step(step);
    if (film.playing) opening(t);
    else { hop = 0; if (trick.update(step) >= 0 && trick.active) work(trick.t); if (!trick.active) { float(plip, L.plip); float(plop, L.plop); } hop = Math.max(hop, cheer); gather(() => 1); }
    passed = () => false;
    friend.apply(); sun.lit[1] = plip.pose.y + 1;
    for (const thing of [plip, plop, sun, sky, sea, life, friends, coast, kitchen, cloud, foam, splash, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ trick, friend, hoppers, plip, plop, sun, sky, sea, life, friends, coast, kitchen, cloud, foam]) thing.reset();
    splash.clear(); sparkles.clear(); next = time = 0; now = TRICKS.order[0]; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.home, tapTargets: [
    { ...targetOf(plip), cinematic: story.cinematic, onTap: story.onTap },
    { ...targetOf(plop), onTap: friend.onTap },
    { id: 'friends', object: crowd, hit: crowdHit, onTap: hoppers.onTap },
    ...[sun, ...life.targets, ...friends.targets].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
