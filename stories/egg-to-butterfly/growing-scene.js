import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createGrowingFilm } from './growing-watch.js';
import { milaPose } from './camera.js';
import { MILA, createCaterpillar } from './caterpillar.js';
import { addCritters, addOtto } from './critters.js';
import { ROUND } from './feast-scene.js';
import { groundAt } from './garden.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { CANE, SPOTS, SQUASH_TOP, addPatchLife, addSquash, createPatch, patchGround } from './patch.js';
import { arc, createPropSet, createReaction } from './props.js';
import { addSky } from './sky.js';

// Scene 4, "A Bigger Coat": golden evening in the vegetable patch. Round Mila creeps out on a
// bamboo cane; her skin pinches, she sits very still, and then the old skin opens and a big,
// stripy Mila wriggles out of it. Two caterpillars play this: `young`, who becomes the empty
// skin, and `mila`. Every tap on her is the next wonder: her bands change colour one after
// the other, a blossom falls on her head as a hat, and she rolls along the cane as a wheel.
export const SIZE = 1.22, LONG = 3.3;
const RIDE = CANE.y + CANE.r + .29, trackAt = x => [x, RIDE, .05 * Math.sin(x * 1.3)];
const FROM = -3.3, TO = 3.6, HOME_X = 2.75, OLD_X = -.35, MIDDLE = Object.freeze([1.5, CANE.y + .85, .1]);
export const GROWING_LAYOUT = Object.freeze({ middle: MIDDLE, oldX: OLD_X, homeX: HOME_X });
const L = GROWING_LAYOUT;
export const GROWING_STEPS = Object.freeze({ come: [.1, 1.9], tight: [2, 3.6], still: [3.7, 5.3], split: 5.3, head: [5.4, 6.6], out: [6.5, 9.2], shake: [9.3, 10.9], proud: [10.9, 12], cheer: [12, 13.1], settle: 13.9 });
const S = GROWING_STEPS;
export const growingGround = patchGround;
export const GROWING_POSE = milaPose(MIDDLE, { position: Object.freeze([MIDDLE[0] + .5, MIDDLE[1] + .35, MIDDLE[2] + 5]), orbitGround: growingGround });
const Y = MIDDLE[1];
export const GROWING_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [.6, Y + .6, -3], angle: .55, distance: 8.4, height: 2.4 }, // the patch in the evening sun
    { t: 2.2, look: [-.9, Y - .2, .1], angle: .15, distance: 3.8, height: .5 }, // her skin is too small
    { t: 4.6, look: [-.8, Y - .2, .1], angle: -.15, distance: 3.1, height: .25 }, // very still
    { t: 6.4, look: [-.1, Y - .1, .2], angle: .1, distance: 3.2, height: .3 }, // crack!
    { t: 8.8, look: [1.3, Y - .1, .1], angle: .45, distance: 4.3, height: .8 },
    { t: 11.4, look: [1.6, Y + .05, .1], angle: -.05, distance: 4.1, height: .1 }, // look at me
  ],
});
export const WONDERS = Object.freeze({ order: Object.freeze(['colours', 'hat', 'wheel']),
  colours: Object.freeze({ end: 6.6, on: [.3, 2], off: [4.4, 6] }),
  hat: Object.freeze({ end: 7, fall: [.3, 1.7], dance: [1.9, 5], fly: [5.2, 6.7] }),
  wheel: Object.freeze({ end: 7.6, curl: [.2, 6.2], roll: [1.4, 6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  colours: view(6.8, { t: 1.6, look: [1.45, Y, .1], angle: -.4, distance: 4, height: .5 }, { t: 4.8, look: [1.45, Y, .1], angle: .45, distance: 4, height: .6 }),
  hat: view(7.2, { t: 1.6, look: [2.1, Y + .5, .2], angle: .1, distance: 3.8, height: .3 }, { t: 5, look: [2, Y + .4, .2], angle: -.25, distance: 3.9, height: .2 }),
  wheel: view(7.8, { t: 1.4, look: [1.45, Y, .1], angle: 0, distance: 4.6, height: .4 }, { t: 5.8, look: [1.35, Y, .1], angle: .2, distance: 4.7, height: .5 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window))), lerp = (a, b, k) => a + (b - a) * k;
const WHEEL = .62, WHEEL_X = 1.45; // radius of the wheel she makes, and where it rolls to and fro

export function createGrowingScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'growing'), ...GROWING_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xf8d8a4, fog: [36, 118], fogColor: 0xfbdcae, hemisphere: [0xffeccc, 0xa88a5c, 2.1], sun: { color: 0xffc27a, intensity: 2.5, position: [-9, 7, 7] } });
  const sky = addSky(THREE, scene, { top: 0x5a86d0, mid: 0xf6c49a, horizon: 0xffd27a, sun: { direction: [.5, .2, -.8], color: 0xffe9a8, size: 7 }, clouds: { color: 0xffe2c8, emissive: 0x8a5a4a } });
  const sound = createStorySound(audio), patch = createPatch(THREE, scene, kit);
  const track = new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => new THREE.Vector3(...trackAt(FROM + (TO - FROM) * i / 8))), false, 'centripetal'), full = track.getLength(), lengthAt = x => (x - FROM) / (TO - FROM) * full;
  const mila = createCaterpillar(THREE, scene, kit, track, { onTop: true, grown: true, size: SIZE, lift: [-.35, .8, .4] });
  const young = createCaterpillar(THREE, scene, createSceneKit(THREE, scene, { flatShading: true }), track, { name: 'Old skin', onTop: true, stripes: true, lift: [-.25, .62, .3] }); // colours of its own, so it can fade
  const home = lengthAt(HOME_X), old = lengthAt(OLD_X);

  const set = createPropSet(THREE, scene, sound), nudge = createReaction(() => sound('hello'), { duration: 1.8 });
  addSquash(THREE, scene, kit); addOtto(THREE, set, kit, [SPOTS.squash[0], groundAt(...SPOTS.squash) + SQUASH_TOP - .04, SPOTS.squash[1]], .5);
  addCritters(THREE, set, kit, ['grasshopper', 'ants']); addPatchLife(THREE, set, kit);

  // The squash blossom that becomes her hat.
  const hat = addGroup(THREE, scene, 'Blossom hat'), petal = kit.matte(0xffb02e); kit.mesh(new THREE.ConeGeometry(.3, .5, 10, 1, true).translate(0, .3, 0), new THREE.MeshLambertMaterial({ color: 0xffa01e, flatShading: true, side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, hat);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; kit.mesh(kit.round, petal, Math.sin(a) * .42, .04, Math.cos(a) * .42, .2, .045, .28, hat).rotation.set(.35, a, 0, 'YXZ'); } kit.mesh(kit.round, kit.matte(0x6aa84a), 0, .58, 0, .12, .12, .12, hat);
  const sparkles = createSparkles(THREE, scene, { count: 60 }), spot = { x: 0, y: 0, z: 0 }, sparkle = ([x, y, z], tint, amount = 14) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount, spread: 1.2, tint }); };

  let next = 0, now = WONDERS.order[0], joy = 0, wheelX = 0;
  mila.curl.at = (u, target) => { const a = (1 - u) * 5.5 + .6 - (wheelX - WHEEL_X) / (WHEEL + .33); target.set(wheelX + Math.cos(a) * WHEEL, CANE.y + CANE.r + .36 + WHEEL + Math.sin(a) * WHEEL, .1); };
  let storyTime = 0, elapsed = 0, passed = () => false;
  const film = createGrowingFilm({ y: Y, resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const wonder = createActionClock(Math.max(...WONDERS.order.map(key => WONDERS[key].end)), { onEnd: calm });
  function calm() { joy = 0; wheelX = WHEEL_X; Object.assign(mila, { head: home, long: LONG, chew: 0, bounce: null, look: 0, rear: 1, fat: 1, paint: null, sleep: 0 }); Object.assign(mila.curl, { weight: 0, turn: 0 }); hat.visible = false; }
  /** The empty skin: small, pale and wrinkled at the end of the cane. */
  function skin(k) { Object.assign(young, { head: lerp(old, lengthAt(-2), k), long: lerp(MILA.length, 1.25, k), fat: lerp(ROUND, .62, k), rear: 0, look: 0, chew: 0, bounce: null, sleep: 1 }); young.hollow(k); }
  function settled() { calm(); mila.object.visible = true; skin(1); }
  const ready = () => !film.playing && !wonder.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() { if (!ready()) { nudge.onTap(); return; } now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; wonder.start(); },
  };

  function opening(t) {
    if (t < S.split) {
      const pinch = hold(t, S.tight, .4);
      young.hollow(0); Object.assign(young, { head: lerp(lengthAt(-1.3), old, smooth(part(t, S.come))), long: lerp(1.9, MILA.length, smooth(part(t, S.come))), fat: ROUND + .16 * pinch * Math.sin((t - 2) * 5) + .1 * smooth(part(t, S.still)), rear: .5 * hold(t, [1.6, 3.7], .6), look: .4 * pinch * Math.sin((t - 2) * 2.6), chew: 0, bounce: null, sleep: smooth(part(t, [3.7, 4.5])) });
    } else skin(smooth(part(t, [S.split, S.out[1]])));
    mila.object.visible = t >= S.split;
    const head = smooth(part(t, S.head)), out = smooth(part(t, S.out)), big = smooth(part(t, [S.out[0] + .8, S.shake[1]]));
    Object.assign(mila, { head: old + .12 + .5 * head + (home - old - .62) * out, long: 1.5 + .4 * head + (LONG - 1.9) * out, fat: .72 + .28 * big, rear: .35 * head * (1 - out) + smooth(part(t, [S.shake[0], S.proud[0] + .6])), look: .35 * hold(t, [6.4, 6.8], .4) - .4 * hold(t, [S.proud[0], 11.4], .5), chew: 0, sleep: 1 - smooth(part(t, [5.9, 6.5])), paint: null });
    const shake = hold(t, S.shake, .5); mila.bounce = shake > 0 ? back => .13 * shake * Math.sin(back * 7 - t * 7) : null; // she shakes herself out
    joy = hold(t, S.cheer, .6);
    if (passed(.2)) sound('crawl');
    if (passed(S.tight[0] + .1)) sound('tight');
    if (passed(S.still[0] + .1)) sound('hush');
    if (passed(S.split)) { sound('split'); sparkle([OLD_X, Y, .4], 0xfff0b0, 18); }
    if (passed(S.out[0])) sound('wriggle');
    if (passed(S.shake[0])) sound('flap');
    if (passed(S.proud[0])) { sound('proud'); sparkle([MIDDLE[0] + .6, Y + .5, .4], 0xffd84a, 18); }
    if (passed(S.cheer[0] + .2)) sound('giggle');
  }

  const tint = new THREE.Color();
  function work(n) {
    const I = WONDERS[now];
    if (n >= I.end) { wonder.stop(); return; }
    if (now === 'colours') {
      const on = part(n, I.on) * 1.4, off = part(n, I.off) * 1.4;
      mila.paint = (u, color) => { const back = 1 - u, k = smooth((on - back) / .4) * (1 - smooth((off - back) / .4)); if (k > 0) color.lerp(tint.setHSL(((back * .8 - n * .12) % 1 + 1) % 1, .92, .6), k); };
      mila.look = .35 * hold(n, [1.4, 4.4], .8) * Math.sin((n - 1.4) * 1.9); joy = hold(n, [1.6, 4.6], .7);
      if (wonder.passed(I.on[0])) sound('paint');
      if (wonder.passed(I.on[1])) sparkle([MIDDLE[0], Y + .3, .4], 0xff9ae0, 18);
      if (wonder.passed(I.off[0])) sound('shimmer');
    } else if (now === 'hat') {
      const dance = hold(n, I.dance, .6), fall = part(n, I.fall), fly = part(n, I.fly);
      mila.bounce = dance > 0 ? back => .2 * dance * Math.sin(n * 5 - back * 3) : null; mila.look = .3 * dance * Math.sin(n * 2.5); joy = hold(n, [2.2, 5], .7);
      hat.visible = n > I.fall[0] && fly < 1; // it follows her head in update()
      hat.userData.up = 4.2 * (1 - smooth(fall)) + 3.4 * fly * fly; hat.userData.side = .5 * Math.sin(fall * 7) * (1 - fall) + 1.8 * fly * Math.sin(fly * 3); hat.userData.size = Math.min(1, fall * 5) * (1 - smooth((fly - .6) / .4));
      if (wonder.passed(I.fall[0])) sound('breeze');
      if (wonder.passed(I.fall[1])) { sound('pop'); sparkle([2.4, Y + .9, .5], 0xffd84a, 10); }
      if (wonder.passed(I.dance[0] + .3)) sound('giggle');
      if (wonder.passed(I.fly[0])) sound('flutter');
    } else {
      const u = part(n, I.roll); wheelX = WHEEL_X + 1.3 * Math.sin(smooth(u) * Math.PI * 2);
      mila.curl.weight = hold(n, I.curl, 1.2); mila.curl.turn = -(wheelX - WHEEL_X) / (WHEEL + .33) * smooth(mila.curl.weight); mila.rear = 1 - smooth(mila.curl.weight); joy = hold(n, [1.6, 5.6], .7);
      if (wonder.passed(I.curl[0])) sound('inflate');
      if (wonder.passed(I.roll[0])) sound('tumble');
      if (wonder.passed(I.roll[1])) sound('giggle');
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step), touched = nudge.step(step);
    if (film.playing) opening(t); else { const n = wonder.update(step); if (wonder.active) work(n); else if (n >= 0) calm(); }
    passed = () => false;
    const look = mila.look; mila.look += .3 * touched * Math.sin(t * 2.5); young.object.position.y = .06 * (young.fat - 1);
    for (const thing of [patch, mila, young, sky, sparkles]) thing.update(step);
    mila.look = look;
    if (hat.visible) { const { x, y, z } = mila.headGroup.position, { up, side, size } = hat.userData; hat.position.set(x + side, y + .4 + up, z - .02); hat.rotation.z = mila.headGroup.rotation.z + side * .5; hat.scale.setScalar(Math.max(.01, size)); }
    set.update(step, joy);
  }
  function resetPose() {
    storyTime = elapsed = 0; passed = () => false;
    for (const thing of [ wonder, patch, mila, young, sky, nudge, set]) thing.reset();
    sparkles.clear(); next = 0; now = WONDERS.order[0]; calm(); mila.update(0); if (!film.playing) settled(); update(0);
  }
  Object.assign(hat.userData, { up: 0, side: 0, size: 1 });
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.growing, tapTargets: [
    { id: 'mila', object: mila.object, hit: mila.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...set.targets,
  ].map(toTapTarget) }), watch: film };
}
