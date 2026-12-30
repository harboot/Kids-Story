import { createSparkles } from '../../core/effects/sparkles.js';
import { createSplash } from '../../core/effects/splash.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createRainFilm } from './rain-watch.js';
import { beakAt, createBird } from './bird.js';
import { milaPose } from './camera.js';
import { createCaterpillar } from './caterpillar.js';
import { addOtto } from './critters.js';
import { SIZE } from './growing-scene.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { TAU, createPropSet, createReaction } from './props.js';
import { BRANCH, LEAF, PERCH, POT, SPOTS, addPuddleLife, branchAt, createPuddle, rainGround } from './puddle.js';
import { addSky } from './sky.js';

// Scene 5, "Hide from the Bird": rain over the garden puddle. Mila strolls along a mossy
// branch, a drop lands on her head, and a big shadow glides over the water. She hurries under
// a round leaf and keeps very still while a hungry bird looks for her. A fat raindrop rolls
// off the leaf onto its beak: it shakes itself and flies to a dry flowerpot, and the rainbow
// comes out. Every tap on her is the next wonder: a trip in a paper boat, a disguise as a
// flower, and a slide over a little rainbow.
export const LONG = 3.3;
const RIDE = BRANCH.r + .29, trackAt = x => [x, branchAt(x) + RIDE, .05 * Math.sin(x * 1.3)];
const FROM = -3.4, TO = 2.6, HOME_X = 1.85, STROLL = Object.freeze([-1.6, -.7]), MIDDLE = Object.freeze([.75, 4.2, .1]);
export const RAIN_LAYOUT = Object.freeze({ middle: MIDDLE, homeX: HOME_X, perch: PERCH, pot: POT });
const L = RAIN_LAYOUT;
export const RAIN_STEPS = Object.freeze({ stroll: [.1, 1.8], plop: 1.9, up: [2, 3.2], shadow: [2.3, 4.3], run: [3.3, 5.2], fly: [4.5, 6.4], still: [5.3, 10.2], search: [6.5, 8.9], roll: [8.3, 9.1], drop: 9.45, shake: [9.5, 10.5], leave: [10.5, 12.5], sun: [10.3, 12.6], cheer: [11.9, 13.2], settle: 13.9 });
const S = RAIN_STEPS;
export { rainGround };
export const RAIN_POSE = milaPose(MIDDLE, { position: Object.freeze([MIDDLE[0] + .5, MIDDLE[1] + .3, MIDDLE[2] + 5]), orbitGround: rainGround });
const Y = MIDDLE[1];
export const RAIN_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-.6, Y - .5, -1], angle: -.2, distance: 5.8, height: 1.2 }, // rain on the puddle
    { t: 2, look: [-1.3, Y - .3, .1], angle: -.1, distance: 3.9, height: .5 }, // plop!
    { t: 3.6, look: [-.6, Y - 1.2, -.4], angle: .1, distance: 5.2, height: 2 }, // a shadow on the water
    { t: 5.4, look: [.7, Y - .2, .1], angle: .2, distance: 4.6, height: .5 }, // quick, under the leaf
    { t: 7.4, look: [.6, Y + .1, -1.2], angle: .12, distance: 5.8, height: .3 }, // it is looking for her
    { t: 9.4, look: [.5, Y + .1, -1.6], angle: -.12, distance: 5.8, height: .4 },
    { t: 11.6, look: [0, Y + .3, -.4], angle: .3, distance: 5.6, height: .2 }, // the rainbow
  ],
});
export const WONDERS = Object.freeze({ order: Object.freeze(['boat', 'flower', 'slide']),
  boat: Object.freeze({ end: 9.4, aboard: [.3, 7.5], sail: [2, 7.2] }),
  flower: Object.freeze({ end: 6.8, dress: [.3, 5.7], freeze: [1.4, 4.4] }),
  slide: Object.freeze({ end: 8, bow: [.2, 6.6], on: [.5, 6.1], ride: [2.1, 5.8] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  boat: view(9.6, { t: 1.9, look: [.6, 1.7, 1.7], angle: .1, distance: 4.7, height: 2.6 }, { t: 4.8, look: [.6, 1.5, 1.8], angle: -.3, distance: 4.7, height: 2.8 }, { t: 7.4, look: [.6, 1.9, 1.7], angle: .15, distance: 4.7, height: 2.5 }),
  flower: view(7, { t: 1.6, look: [1.2, Y + .2, .2], angle: .1, distance: 3.9, height: .2 }, { t: 4.4, look: [.6, Y + .1, 0], angle: .35, distance: 5, height: .3 }),
  slide: view(8.2, { t: 2, look: [0, Y + .4, .6], angle: -.15, distance: 4.9, height: .1 }, { t: 6, look: [.4, Y + .4, .6], angle: .25, distance: 4.9, height: .1 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window))), lerp = (a, b, k) => a + (b - a) * k;
const ARCH = Object.freeze({ x: -.1, y: branchAt(-.1) + .15, z: .95, rx: 2.1, ry: 1.45 });
const LAKE = Object.freeze({ x: .7, z: 2.55, rx: 1.75, rz: .95 });

export function createRainScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'rain'), ...RAIN_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true }), { mesh, round, matte } = kit;
  const lights = setupSceneLighting(THREE, scene, { sky: 0xa8c4d4, fog: [30, 112], fogColor: 0xc4dae0, hemisphere: [0xf0f8ff, 0x7c9c78, 2.3], sun: { color: 0xfff2d0, intensity: 2.2, position: [7, 11, 6] } });
  const sky = addSky(THREE, scene, { top: 0x4a9ce4, mid: 0xa4d8f4, horizon: 0xf4f2dc, clouds: { color: 0xffffff, emissive: 0x8a9098 } });
  const dome = scene.getObjectByName('Sky dome').material, clouds = scene.getObjectByName('Cloud puffs').material, sound = createStorySound(audio), place = createPuddle(THREE, scene, kit);
  const track = new THREE.CatmullRomCurve3(Array.from({ length: 11 }, (_, i) => new THREE.Vector3(...trackAt(FROM + (TO - FROM) * i / 10))), false, 'centripetal'), full = track.getLength(), lengthAt = x => (x - FROM) / (TO - FROM) * full, home = lengthAt(HOME_X);
  const mila = createCaterpillar(THREE, scene, kit, track, { onTop: true, grown: true, size: SIZE, lift: [-.35, .8, .4] }), bird = createBird(THREE, scene, kit);

  const set = createPropSet(THREE, scene, sound), nudge = createReaction(() => sound('hello'), { duration: 1.8 }), birdTap = createReaction(() => sound('shakeOff'), { duration: 2.6 });
  addOtto(THREE, set, kit, [SPOTS.otto[0], .3, SPOTS.otto[1]], .5); addPuddleLife(THREE, set, kit);

  // The bird's shadow on the water, and the fat raindrop.
  const shade = addGroup(THREE, scene, 'Bird shadow', 0, .06, 0), grey = new THREE.MeshBasicMaterial({ color: 0x1c3444, transparent: true, opacity: .42, depthWrite: false }), flat = new THREE.CircleGeometry(1, 18).rotateX(-Math.PI / 2);
  for (const [i, [x, z, w, d, turn]] of [[0, 0, .8, 1.35, 0], [0, -1.7, .5, .8, 0], [-1.6, .1, 1.5, .6, .25], [1.6, .1, 1.5, .6, -.25]].entries()) mesh(flat, grey, x, i * .012, z, w, 1, d, shade).rotation.y = turn;
  const fat = addGroup(THREE, scene, 'Big raindrop'); mesh(new THREE.IcosahedronGeometry(.36, 2), new THREE.MeshLambertMaterial({ color: 0xc8f0ff, emissive: 0x3a7a98 }), 0, 0, 0, 1, 1, 1, fat); mesh(round, matte(0xffffff), -.13, .16, .24, .06, .08, .05, fat);
  // The paper boat, her petals and the little rainbow.
  const boat = addGroup(THREE, scene, 'Paper boat'), paper = new THREE.MeshLambertMaterial({ color: 0xfffaf0, emissive: 0x3a3a34, flatShading: true, side: THREE.DoubleSide }), hull = [];
  for (const s of [-1, 1]) { const bow = [0, .78, 1.75], stern = [0, .78, -1.75], keel = [[0, 0, .85], [0, 0, -.85]], wall = [[s * .72, .6, .5], [s * .72, .6, -.5]]; hull.push(bow, keel[0], wall[0], wall[0], keel[0], keel[1], wall[0], keel[1], wall[1], wall[1], keel[1], stern); }
  const hullShape = new THREE.BufferGeometry(); hullShape.setAttribute('position', new THREE.Float32BufferAttribute(hull.flat(), 3)); hullShape.computeVertexNormals(); mesh(hullShape, paper, 0, -.12, 0, 1, 1, 1, boat);
  mesh(new THREE.CylinderGeometry(.03, .03, 1.5, 5), matte(0xc8a070), 0, 1.1, -1.25, 1, 1, 1, boat); mesh(new THREE.ConeGeometry(.36, .7, 3).rotateZ(-Math.PI / 2), matte(0xff6a7a), .34, 1.6, -1.25, 1, .8, .12, boat);
  const petals = addGroup(THREE, scene, 'Petal collar'); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; mesh(round, matte(i % 2 ? 0xff9ccc : 0xffc4e0), Math.sin(a) * .74, Math.cos(a) * .74, -.12, .23, .46, .07, petals).rotation.z = -a; }
  const arch = addGroup(THREE, scene, 'Little rainbow', ARCH.x, ARCH.y, ARCH.z); [0xff6a6a, 0xffa04a, 0xffe45a, 0x6ad87a, 0x5ab4ff, 0xa88aff].forEach((tint, i) => mesh(new THREE.TorusGeometry(ARCH.rx - i * .13, .075, 6, 40, Math.PI), new THREE.MeshLambertMaterial({ color: tint, emissive: new THREE.Color(tint).multiplyScalar(.35) }), 0, 0, 0, 1, ARCH.ry / ARCH.rx, 2.6, arch));
  const splash = createSplash(THREE, scene, { count: 60 }), sparkles = createSparkles(THREE, scene, { count: 60 }), spot = { x: 0, y: 0, z: 0 }, put = ([x, y, z]) => Object.assign(spot, { x, y, z });
  const sparkle = (at, tint, amount = 14) => sparkles.emit(put(at), { amount, spread: 1.2, tint }), wet = (at, amount = 18) => splash.emit(put(at), { amount, speed: 2.6, spread: .7, size: .08 });

  let next = 0, now = WONDERS.order[0], joy = 0, sail = 0, ride = 0;
  const lake = (a, target) => target.set(LAKE.x + Math.sin(a) * LAKE.rx, .16, LAKE.z + Math.cos(a) * LAKE.rz), heading = a => Math.atan2(Math.cos(a) * LAKE.rx, -Math.sin(a) * LAKE.rz);
  /** In the boat she sits in a soft S, with her head up at the bow. */
  const seat = (u, target) => { const yaw = boat.rotation.y, along = -1 + 1.75 * u, side = .16 * Math.sin(u * 7) * (1 - u), up = .55 + .85 * smooth((u - .55) / .45); return target.set(boat.position.x + Math.sin(yaw) * along + Math.cos(yaw) * side, boat.position.y + up, boat.position.z + Math.cos(yaw) * along - Math.sin(yaw) * side); };
  /** The way over the little rainbow; `s` runs from 0 at its left foot to PI at its right one. */
  const overBow = (s, target) => { const up = ARCH.y + .02, c = Math.max(0, Math.min(Math.PI, s)), past = s - c; return target.set(ARCH.x - Math.cos(c) * (ARCH.rx + .36) + past * 1.8, up + Math.sin(c) * (ARCH.ry + .36) + .33 * Math.min(1, Math.abs(past) * 3), ARCH.z * (1 - .8 * Math.min(1, Math.abs(past)))); };
  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createRainFilm({ y: Y, resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const wonder = createActionClock(Math.max(...WONDERS.order.map(key => WONDERS[key].end)), { onEnd: calm });
  mila.curl.at = (u, target) => (now === 'boat' ? seat(u, target) : overBow(ride - (1 - u) * 1.35, target));
  function float() { lake(sail, boat.position); boat.rotation.y = heading(sail); }
  function birdRest() { Object.assign(bird, { wings: 0, lean: 0, look: 0, tilt: 0, shake: 0, open: 0 }); bird.object.visible = true; bird.object.position.set(...POT); bird.object.rotation.y = Math.atan2(-POT[0], -POT[2]); }
  function calm() {
    joy = sail = ride = 0; float(); birdRest();
    Object.assign(mila, { head: home, long: LONG, chew: 0, bounce: null, look: 0, rear: 1, fat: 1, paint: null, sleep: 0 }); Object.assign(mila.curl, { weight: 0, turn: 0 });
    Object.assign(place, { rain: .1, weather: 1, dip: 0, rainbow: 1 }); shade.visible = fat.visible = petals.visible = arch.visible = false;
  }
  const ready = () => !film.playing && !wonder.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() { if (!ready()) { nudge.onTap(); return; } now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; wonder.start(); },
  };

  // The bird's two flights: to the stone in the puddle, and off to the flowerpot.
  const curve = points => new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), false, 'centripetal');
  const comes = curve([[-25, 19, -30], [-11, 12, -17], [-3, 6, -9.6], PERCH]), leaves = curve([PERCH, [-1.4, 4.4, -8.2], [-5.6, 7.4, -11.4], POT]), beak = beakAt(PERCH), POT_YAW = Math.atan2(-POT[0], -POT[2]);
  const rimX = beak[0] - LEAF.x, rimZ = beak[2] - LEAF.z, rimR = Math.hypot(rimX, rimZ), RIM = [LEAF.x + rimX / rimR * LEAF.radius, LEAF.y - .3, LEAF.z + rimZ / rimR * LEAF.radius];
  function flight(t) {
    const come = part(t, S.fly), go = part(t, S.leave), looking = hold(t, S.search, .7);
    bird.object.visible = t > S.fly[0];
    if (go > 0) { leaves.getPointAt(smooth(go), bird.object.position); bird.object.rotation.y = -1.7 * hold(go, [0, .5], .42) + POT_YAW * smooth((go - .35) / .65); }
    else { comes.getPointAt(1 - (1 - come) ** 2, bird.object.position); bird.object.rotation.y = .75 * (1 - smooth(come)); }
    bird.wings = go > 0 ? hold(t, [S.leave[0], S.leave[1] - .4], .5) : 1 - smooth((come - .75) / .25);
    bird.lean = hold(t, [S.search[0] + .5, S.drop + .35], .7); bird.look = .5 * looking * Math.sin((t - S.search[0]) * 2.7); bird.tilt = .22 * looking * Math.sin((t - S.search[0]) * 1.9); bird.shake = hold(t, S.shake, .3); bird.open = hold(t, [S.drop, S.drop + 1], .2);
  }
  function opening(t) {
    const run = smooth(part(t, S.run)), sun = smooth(part(t, S.sun)), still = hold(t, S.still, .7), up = hold(t, S.up, .5), cheer = smooth(part(t, [10.4, 11.6]));
    Object.assign(place, { rain: lerp(.4 + .6 * smooth(t / 2), .1, sun), weather: sun, rainbow: sun, dip: hold(t, [S.roll[0], S.roll[1] + .5], .4) });
    Object.assign(mila, { head: lerp(lerp(lengthAt(STROLL[0]), lengthAt(STROLL[1]), smooth(part(t, S.stroll))), home, run), long: LONG - .7 * still, rear: .55 * up + cheer, look: -.3 * up + .35 * cheer * hold(t, [11, 12.6], .6), fat: 1 + .06 * still, sleep: smooth(part(t, [6.8, 7.3])) - smooth(part(t, [9.9, 10.4])), bounce: null, chew: 0, paint: null });
    const hurry = hold(t, S.run, .5), shiver = hold(t, S.search, .5); mila.bounce = back => .07 * hurry * Math.sin(back * 9 - t * 14) + .012 * shiver * Math.sin(back * 20 + t * 30);
    flight(t); joy = hold(t, S.cheer, .6); sail = 0; float();
    const glide = part(t, S.shadow); shade.visible = glide > 0 && glide < 1; shade.position.x = lerp(-8.5, 8.5, glide); shade.position.z = lerp(-2.6, 2.4, glide); shade.rotation.y = 1.28; shade.scale.setScalar(.7 + .35 * Math.sin(Math.PI * glide));
    // The fat drop: first a small one on her head, then the big one over the leaf onto the beak.
    const small = part(t, [S.plop - .45, S.plop]), roll = smooth(part(t, S.roll)), fall = part(t, [S.roll[1], S.drop]);
    fat.visible = (small > 0 && small < 1) || (roll > 0 && fall < 1);
    if (t < S.up[1]) { const { x, y, z } = mila.headGroup.position; fat.position.set(x, y + .5 + 5 * (1 - small * small), z); fat.scale.setScalar(.7); }
    else { fat.position.set(lerp(lerp(LEAF.x, RIM[0], roll), beak[0], fall), lerp(lerp(LEAF.y + .3, RIM[1], roll * roll), beak[1] + .3, fall * fall), lerp(lerp(LEAF.z, RIM[2], roll), beak[2], fall)); fat.scale.setScalar(smooth(roll * 5)); }
    if (passed(.15)) sound('downpour');
    if (passed(S.plop)) { sound('drip'); const { x, y, z } = mila.headGroup.position; wet([x, y + .35, z], 10); }
    if (passed(S.shadow[0])) sound('shadow');
    if (passed(S.run[0])) sound('crawl');
    if (passed(S.fly[0] + .3)) sound('flap');
    if (passed(S.search[0] + .3)) sound('peep');
    if (passed(S.drop)) { sound('splash'); wet(beak, 26); }
    if (passed(S.shake[0] + .15)) sound('shakeOff');
    if (passed(S.leave[0])) sound('flap');
    if (passed(S.sun[0] + .6)) sound('rainbow');
    if (passed(S.cheer[0])) { sound('giggle'); sparkle([HOME_X, Y + .4, .4], 0xffe48a, 18); }
  }

  function work(n) {
    const I = WONDERS[now];
    if (n >= I.end) { wonder.stop(); return; }
    if (now === 'boat') {
      const aboard = hold(n, I.aboard, 1.7); sail = TAU * 2 * smooth(part(n, I.sail)); float(); boat.rotation.z = .07 * Math.sin(n * 2.4) * smooth(aboard); boat.position.y += .05 * Math.sin(n * 3) * smooth(aboard);
      mila.curl.weight = aboard; mila.rear = 1 - smooth(aboard); joy = hold(n, [2, 7], .7);
      if (wonder.passed(I.aboard[0])) sound('boing');
      if (wonder.passed(1.9)) { sound('splash'); wet([boat.position.x, .1, boat.position.z], 20); }
      if (wonder.passed(I.sail[0] + .5)) sound('sail');
      if (wonder.passed(I.sail[1])) sound('giggle');
    } else if (now === 'flower') {
      const dress = hold(n, I.dress, .8), freeze = hold(n, I.freeze, .6), size = smooth(dress);
      petals.visible = size > .01; petals.scale.setScalar(Math.max(.01, size)); petals.userData.spin = .9 * (1 - size) + .12 * Math.sin(n * 1.6);
      mila.sleep = freeze; mila.look = .18 * freeze * Math.sin(n * 1.6); mila.bounce = back => .05 * freeze * Math.sin(n * 1.6 - back * 2);
      bird.lean = .8 * freeze; bird.tilt = .4 * freeze * Math.sin(n * 1.5); bird.look = -.2 * freeze; joy = hold(n, [4.5, 6], .6); // the bird is puzzled
      if (wonder.passed(I.dress[0])) { sound('pop'); sparkle([HOME_X, Y + .4, .5], 0xff9ccc, 12); }
      if (wonder.passed(I.freeze[0] + .4)) sound('peep');
      if (wonder.passed(4.6)) sound('giggle');
    } else {
      const grown = smooth(hold(n, I.bow, .9)); arch.visible = grown > .01; arch.scale.setScalar(Math.max(.01, grown));
      ride = lerp(.1, Math.PI + .1, smooth(part(n, I.ride))); mila.curl.weight = hold(n, I.on, 1.6); mila.rear = 1 - smooth(mila.curl.weight); joy = hold(n, [2.4, 6], .7);
      if (wonder.passed(I.bow[0])) sound('rainbow');
      if (wonder.passed(I.ride[0])) sound('crawl');
      if (wonder.passed(3.9)) { sound('slide'); sparkle([ARCH.x, ARCH.y + ARCH.ry + .3, ARCH.z], 0xffe45a, 16); }
      if (wonder.passed(I.ride[1])) sound('giggle');
    }
  }

  const STORM = new THREE.Color(0x7f8da0), CLOUD = new THREE.Color(0x8c98aa), WHITE = new THREE.Color(0xffffff), GLOOM = new THREE.Color(0x3e4854), SHINE = new THREE.Color(0x8a9098), MIST = new THREE.Color(0x8ea2b0), HAZE = new THREE.Color(0xdcecec);
  function light(k) { dome.color.copy(STORM).lerp(WHITE, k); clouds.color.copy(CLOUD).lerp(WHITE, k); clouds.emissive.copy(GLOOM).lerp(SHINE, k); scene.fog.color.copy(MIST).lerp(HAZE, k); lights.hemisphere.intensity = 1.75 + .6 * k; lights.sun.intensity = .7 + 1.6 * k; }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step), touched = nudge.step(step), wake = birdTap.step(step);
    if (film.playing) opening(t); else { const n = wonder.update(step); if (wonder.active) work(n); else if (n >= 0) calm(); }
    passed = () => false;
    const look = mila.look, { shake, open } = bird; mila.look += .3 * touched * Math.sin(t * 2.5); bird.shake = Math.max(shake, wake); bird.open = Math.max(open, wake * .6);
    light(place.weather);
    for (const thing of [place, mila, bird, sky, sparkles, splash]) thing.update(step);
    mila.look = look; Object.assign(bird, { shake, open });
    if (petals.visible) { petals.position.copy(mila.headGroup.position); petals.rotation.copy(mila.headGroup.rotation); petals.rotation.z += petals.userData.spin; }
    set.update(step, joy);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [ wonder, place, mila, bird, sky, nudge, birdTap, set]) thing.reset();
    sparkles.clear(); splash.clear(); next = 0; now = WONDERS.order[0]; calm(); if (film.playing) opening(0); mila.update(0); update(0);
  }
  petals.userData.spin = 0;
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.rain, tapTargets: [
    { id: 'mila', object: mila.object, hit: mila.hit, cinematic: story.cinematic, onTap: story.onTap },
    { id: 'bird', object: bird.object, hit: bird.hit, onTap: birdTap.onTap },
    ...set.targets,
  ].map(toTapTarget) }), watch: film };
}
