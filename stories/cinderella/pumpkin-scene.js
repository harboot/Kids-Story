import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createMice } from './animals.js';
import { createStorySound } from './audio.js';
import { createPart, playCues, stride, withCloseUps } from './blocking.js';
import { cinderellaPose } from './camera.js';
import { FOREST, createFawn, createForest, forestGround } from './forest.js';
import { HARNESS, createGoldenCoach } from './golden-coach.js';
import { PUMPKIN_FILM as F, PUMPKIN_STEPS as S, createPumpkinFilm } from './pumpkin-watch.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, arc, lerp } from './props.js';
import { addSky } from './sky.js';
import { createSlipper } from './slipper.js';

// Scene 8, "Only a Pumpkin": on the forest road the magic runs out. The golden coach is a
// pumpkin again, the horses are mice, and the gown is her old dress; only one glass slipper
// stays. The sun rises, and she walks home with it (the film is in pumpkin-watch.js). Every tap on her is the next of three
// wonders: the slipper makes a rainbow, the pumpkin rolls round her with a mouse on top, and
// a fawn and three rabbits come to see her.
export const PUMPKIN_LAYOUT = Object.freeze({ cinderella: Object.freeze({ x: 0, z: .3, yaw: .12 }), landing: Object.freeze([1.35, -1.5]), slipper: Object.freeze([1.05, -.75]) });
const L = PUMPKIN_LAYOUT, K = FOREST.coach, DIR = [Math.sin(K.yaw), Math.cos(K.yaw)];
export const pumpkinGround = forestGround;
export const PUMPKIN_POSE = cinderellaPose([L.cinderella.x, L.cinderella.z], { orbitGround: pumpkinGround });
/** Her wonders, in the order the taps play them. */
export const WONDERS = Object.freeze({ order: Object.freeze(['rainbow', 'roll', 'friends']),
  rainbow: Object.freeze({ end: 9, up: [.4, 1.9], arch: [1.7, 7], down: [6.9, 8.4] }),
  roll: Object.freeze({ end: 9.6, way: [.9, 8.2], radius: 2.35 }),
  friends: Object.freeze({ end: 9.8, come: [.3, 3], meet: [3.1, 6], back: [6.4, 9.4] }),
});
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  rainbow: view(9.2, { t: 1.7, look: [0, 2.2, .2], angle: .1, distance: 6.2, height: .1 }, { t: 5, look: [0, 2.2, .2], angle: -.12, distance: 6.6, height: .1 }, { t: 7.6, look: [0, 1.7, .3], angle: .08, distance: 5, height: .7 }),
  roll: view(9.8, { t: 1.6, look: [.3, 1, 0], angle: .15, distance: 6.2, height: 2 }, { t: 5, look: [0, 1, .2], angle: -.1, distance: 6.6, height: 2.2 }, { t: 8.2, look: [.4, 1.1, -.2], angle: .1, distance: 5.6, height: 1.5 }),
  friends: view(10, { t: 1.6, look: [-1.4, 1.1, -.4], angle: .25, distance: 6, height: 1.4 }, { t: 4.2, look: [-.2, 1, .5], angle: .1, distance: 4.6, height: 1.1 }, { t: 8, look: [-.4, 1.2, .1], angle: .12, distance: 5.2, height: 1.3 }),
});
/** Close-ups of what is small or far away. */
const near = (look, angle, distance, height, more) => closeUpPlan({ look, angle, distance, height, from: PUMPKIN_POSE, ...more });
export const PUMPKIN_CLOSE_UPS = Object.freeze({
  pumpkin: near([K.x, .6, K.z], -.2, 3.3, 1.1), fawn: near([-7.4, 1, -4.6], .85, 3.5, .8), owl: near([-9, 2.7, .9], 1.5, 4, .2), sign: near([-6.4, 1.8, 5.9], 1.7, 3.4, .4), log: near([-4.6, .7, -7], .3, 3.8, 1.1), bluebells: near([7.2, .5, 6.2], -1.5, 3.3, 1.3),
  squirrel: near([9.3, 2.6, 1.5], -1.45, 3, .2), rabbits: near([5.6, .4, 4.4], -1.3, 3, 1.2), mice: near([.85, .35, 1.1], .5, 2.4, 1.2),
});
const BANDS = [0xf07a7a, 0xf6a860, 0xf8e07a, 0x8cd88c, 0x7ab8f0, 0xb894ec];

export function createPumpkinScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'pumpkin'), ...PUMPKIN_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  scene.userData.renderProfile = 'daylight';
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0x9a90c8, fog: [34, 110], fogColor: 0xc4a4b8, hemisphere: [0xffe8e0, 0x84708c, 2.1], sun: { color: 0xffd8b0, intensity: 1.7, position: [-6, 9, 8] } });
  const sky = addSky(THREE, scene, { top: 0x3c4c94, mid: 0x9a8cc4, horizon: 0xffc49a, sun: { direction: [FOREST.sun[0], .1, FOREST.sun[1]], color: 0xfff0b8, size: 6.5 }, cloud: 0xf4b8b8, shade: 0x7a5478 }), disc = scene.getObjectByName('Sun'), risen = disc.position.y;
  const sound = createStorySound(audio), forest = createForest(THREE, scene, kit, { sound }), coach = createGoldenCoach(THREE, scene, kit, { ...K, sound }), fawn = createFawn(THREE, scene, kit, { x: FOREST.fawn[0], z: FOREST.fawn[1], yaw: 1, sound }), home = L.cinderella;
  const ragged = createPerson(THREE, scene, kit, 'cinderella', { ...home, sound, broom: false }), ball = createPerson(THREE, scene, kit, 'ball', { ...home, sound }), both = [ragged, ball], mice = createMice(THREE, scene, kit, { sound }), sparkles = createSparkles(THREE, scene, { count: 160, fog: false });
  ball.joint('leftAnkle').getObjectByName('Glass slipper').visible = false; // it stayed on the palace stairs
  const slipper = addGroup(THREE, scene, 'Last slipper'); createSlipper(THREE, kit, slipper, 1.5);
  const rainbow = addGroup(THREE, scene, 'Slipper rainbow', home.x, .1, home.z - 1); BANDS.forEach((color, i) => { const band = new THREE.Mesh(new THREE.TorusGeometry(3.3 - i * .13, .065, 5, 44, Math.PI), new THREE.MeshBasicMaterial({ color, fog: false, transparent: true, opacity: .8, depthWrite: false })); band.name = 'Rainbow band'; rainbow.add(band); });
  ball.object.updateWorldMatrix(true, true); const seated = 1.43 - ball.joint('hips').getWorldPosition(new THREE.Vector3()).y; // on the coachman's seat

  const atFeet = i => { const a = .3 + i * .28, r = 1.0 + .12 * (i % 2); return { x: home.x + Math.sin(a) * r, z: home.z + Math.cos(a) * r, yaw: a + Math.PI }; };
  const hand = new THREE.Vector3(), other = new THREE.Vector3(), point = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, options) => sparkles.emit(Object.assign(point, { x, y, z }), options);
  /** From the coach's own space to the world; `back` is how far it still has to go. */
  const aboard = (x, z, back = 0) => [K.x + x * DIR[1] + (z - back) * DIR[0], K.z - x * DIR[0] + (z - back) * DIR[1]];
  const longest = Math.max(...WONDERS.order.map(name => WONDERS[name].end)), wonder = createActionClock(longest, { onEnd() { rest(); } });
  let storyTime = 0, passed = () => false;
  const film = createPumpkinFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const closeUps = createCloseUps(), [LX, LZ] = L.landing, toSun = Math.atan2(...FOREST.sun);
  const part = createPart([{ at: 0, x: LX, z: LZ, yaw: 0 }, { at: F.find, yaw: -.5 }, { at: F.lift + 3, yaw: .2 }, { at: F.sun, yaw: toSun + .35 }, { at: F.fawn, x: home.x, z: home.z, yaw: -1.1 }, { at: F.home, x: .9, z: -.5, yaw: .5 }, { at: S.walk[0], to: S.walk[1], x: -4.6, z: 4.4 }]);
  let next = 0, now = WONDERS.order[0], heading = home.yaw, trail = 0, time = 0, held = 1, loft = 0, spin = 0, shadows = null;
  const ready = () => !film.playing && !wonder.active && !ragged.busy && !closeUps.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() {
      if (!ready()) { sound('hello'); return; } // she is in the middle of something: a friendly answer
      now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; heading = home.yaw; spin = 0; wonder.start(); closeUps.block(WONDER_CINEMATICS[now].duration);
    },
  };
  const dressed = yes => { ragged.object.visible = !yes; ball.object.visible = yes; }, dawn = k => { disc.position.y = risen - 13 * (1 - k); forest.light = k; };
  const parkPumpkin = () => { coach.object.position.set(K.x, 0, K.z); coach.object.rotation.y = K.yaw; coach.roll = 0; };

  /** Everybody as they are during play: she hugs the slipper, the pumpkin lies by the road. */
  function rest() {
    for (const one of both) { resetTravel(one.travel); one.object.position.y = 0; } dressed(false); ragged.travel.hug = 1; held = 1; loft = 0; slipper.visible = true; rainbow.visible = false; dawn(1);
    coach.grow = coach.awake = 0; parkPumpkin(); coach.hit.position.y = .55; coach.hit.scale.setScalar(.55); forest.rabbits.gather = 0; Object.assign(fawn.place, { x: FOREST.fawn[0], z: FOREST.fawn[1], yaw: 1, walk: 0, bow: 0 });
    mice.eat = mice.dance = mice.cheer = 0; mice.speed = 3.4; mice.go(atFeet); mice.crew.forEach(({ mouse }) => { mouse.visible = true; });
  }

  const WAY = 26, CUES = [ // the coach comes from far down the road
    [.05, () => sound('trot')], [2.6, () => sound('trot')], [5.2, () => sound('trot')], [S.fading[0] + .2, () => sound('fade')], [S.fading[0] + 2.4, () => sound('neigh')], [S.shrink[0], () => sound('fade')],
    [S.change, () => sparkle(...spotOf, { amount: 50, sphere: 2, size: .17, tint: 0xfff0b0 })], [S.shrink[1] - .5, () => { sound('poof'); sparkle(K.x, .8, K.z, { amount: 34, sphere: 2, size: .17, tint: 0xffc070 }); for (const spot of HARNESS) { const [hx, hz] = aboard(...spot); sparkle(hx, .5, hz, { amount: 14, sphere: 1.4, size: .14, tint: 0xf4d8ff }); } }],
    [F.mice + .5, () => sound('squeak')], [F.mice + 2.6, () => sound('scurry')], [F.dress + 1.4, () => sound('oh')], [F.sad + .6, () => sound('sigh')], [F.find + .4, () => { sound('glass'); sparkle(L.slipper[0], .2, L.slipper[1], { amount: 22, spread: .5, size: .1, tint: 0xc8f0ff }); }], [F.find + 3, () => sparkle(L.slipper[0], .2, L.slipper[1], { amount: 12, spread: .4, size: .09, tint: 0xffffff })],
    [S.lift[1], () => { sound('glass'); sparkle(LX, 1.1, LZ + .4, { amount: 16, spread: .6, size: .11, tint: 0xc8f0ff }); }], [F.sun + .4, () => sound('robin')], [F.sun + 3, () => sound('dream')], [S.come[0], () => sound('fawn')], [S.come[1], () => sound('rabbits')], [S.come[1] + 1, () => sound('kind')], [S.walk[0], () => sound('steps')], [S.walk[0] + 2.4, () => sound('robin')], [S.walk[0] + 4.4, () => sound('squeak')],
  ], spotOf = [LX, 1.1, LZ];
  function act(t, dt) {
    const during = (a, b, edge = .7) => between(t, a, b, edge), back = WAY * (1 - stride(span(t, S.ride), .3)), rolling = back > .02 ? Math.min(1, back / 2.5) : 0, fall = smooth(span(t, S.fall)), [sx, sz] = aboard(0, 1.62, back);
    coach.object.position.set(K.x - DIR[0] * back, 0, K.z - DIR[1] * back); for (const horse of coach.pair) horse.walk = rolling; for (const wheel of coach.wheels) wheel.rotation.x = -back / 1.4;
    const gone = Math.max(0, Math.min(1, span(t, S.shrink))), flicker = .035 * during(S.fading[0], S.shrink[0], .4) * (1 + Math.sin(t * 11)); coach.grow = 1 - Math.max(gone, flicker); coach.awake = 1 - gone;
    // She sits on the coachman's seat, floats down with the last of the magic, and lands on her knees.
    const side = part.move(t, dt), on = t < S.fall[1]; heading = t < S.fall[0] ? K.yaw : on ? turnToward(heading, 0, dt, 2.6) : side.yaw;
    const x = on ? lerp(sx, LX, fall) : side.x, z = on ? lerp(sz, LZ, fall) : side.z, up = on ? seated * (1 - fall) + arc(fall, .5) : 0, pose = {
      weight: 1, x, z, yaw: heading, walk: on ? 0 : side.walk, ride: 1 - smooth(span(t, [S.fall[0], S.fall[0] + 1.2])), kneel: hold(t, S.kneel, .8), wave: during(1, 4, .7), joy: during(-1, S.fading[0]) + during(F.lift + 1.6, F.end + 1), gasp: Math.max(during(S.fading[0] + .4, S.fading[0] + 2.8, .6), during(S.shrink[0], S.fall[1] - .3, .5)), wow: during(S.fading[0], F.mice) + during(F.find + 1.4, S.lift[1]), look: -.5 * during(S.fading[0] + 2.6, F.shrink, .6),
      sad: during(F.mice, F.find + 1.4), droop: Math.max(.55 * during(F.dress + .6, F.sad, .8), .85 * during(F.sad, F.find + .8, .8)), lean: .5 * during(F.find + 1, S.lift[1] + .4, .8), talk: during(F.sad + .5, F.sad + 2, .3) + during(F.home + .2, F.home + 2.4, .3), nod: during(F.home + .4, F.home + 2, .5), gaze: .3 * during(F.sun + 1, F.fawn - .3, .9),
    };
    for (const one of both) { resetTravel(one.travel); Object.assign(one.travel, pose); one.object.position.y = up; } dressed(t < S.change); spotOf[0] = x; spotOf[1] = up + 1.1; spotOf[2] = z;
    const taken = smooth(span(t, S.lift)); held = taken; ragged.travel.hug = taken; slipper.visible = t > S.change;
    // Two mice were horses; the other four rode on the roof.
    mice.speed = 9; if (t < S.shrink[0] + .6) mice.go(i => { if (i < 2) { const [mx, mz] = aboard(...HARNESS[i], back); return { x: mx, z: mz, yaw: K.yaw }; } const a = i / 4 * TAU, [mx, mz] = aboard(Math.sin(a) * .42, Math.cos(a) * .42, back); return { x: mx, y: 2.95, z: mz, yaw: K.yaw }; });
    else if (t < F.sun) { mice.speed = 2.6; mice.go(i => { if (i < 2) return { x: i ? 2 : .45, z: -.35, yaw: i ? -.5 : .5 }; const a = -2.4 + i * .62; return { x: LX + Math.sin(a) * 1.35, z: LZ + Math.cos(a) * 1.35, yaw: a + Math.PI }; }); }
    else if (t < F.home) mice.go(atFeet); else { mice.speed = 2.4; mice.go(i => ({ x: side.x + .75 + .3 * (i % 3), z: side.z - .5 - .32 * (i >> 1) + .5 * (i % 2), yaw: -.8 })); }
    if (t < S.shrink[0]) mice.place(); mice.crew.forEach(({ mouse }, i) => { mouse.visible = i > 1 || t > S.shrink[1] - .5; }); mice.cheer = Math.max(during(F.lift + 2, F.sun, .4), during(F.fawn + 3, F.home, .4)); dawn(smooth(span(t, S.sun)));
    // A fawn and the rabbits come out of the trees.
    const k = smooth(span(t, S.come)); if (t >= F.fawn - .1) { Object.assign(fawn.place, { x: lerp(-4.6, -1.2, k), z: lerp(-2.4, .7, k), walk: hold(t, [S.come[0], S.come[1] - .3], .3), bow: .7 * during(S.come[1] + .4, F.home, .7), yaw: t < F.fawn + .05 ? .83 : turnToward(fawn.place.yaw, t < S.come[1] - .4 ? .83 : t < F.home ? 1.8 : -.7, dt, 3) }); } forest.rabbits.gather = Math.max(0, Math.min(1, span(t, [F.fawn - 1.2, F.fawn + 1.6]))) * (1 - Math.max(0, Math.min(1, span(t, [F.home - .6, F.home + 2]))));
    if (t < S.shrink[1]) { trail += dt * (t > S.fading[0] ? 44 : 20); while (trail >= 1) { trail -= 1; const a = t * 9 + trail * 5, [cx, cz] = aboard(Math.sin(a) * 1.2, Math.cos(a) * 1.4 - .4, back); sparkle(cx, .6 + 2.2 * Math.abs(Math.sin(a * 1.7)), cz, { amount: 1, spread: .5, speed: .5, size: .15, life: 1.1, tint: 0xffe08a }); } }
    playCues(CUES, passed);
  }

  function work(n, dt) {
    const T = ragged.travel, W = WONDERS[now]; let want = home.yaw, hugging = 1;
    if (n >= W.end) { wonder.stop(); return; }
    if (now === 'rainbow') { // the first light shines through the slipper
      loft = smooth(span(n, W.up)) * (1 - smooth(span(n, W.down))); hugging = 1 - hold(n, [W.up[0], W.down[1] - .5], .6); spin = 2 * TAU * smooth(span(n, [W.up[0], W.down[1]])); const arch = hold(n, W.arch, 1.1); rainbow.visible = arch > .01; rainbow.scale.setScalar(Math.max(.01, arch)); for (const band of rainbow.children) band.material.opacity = .8 * arch;
      T.gaze = .8 * hold(n, [1, 6.8], .7); T.reach = .8 * hold(n, [2.2, 5.6], .8); mice.cheer = hold(n, [1.8, 7], .5);
      if (n > 1.8 && n < 6.8) { trail += dt * 22; while (trail >= 1) { trail -= 1; const a = Math.PI * ((n * .37 + trail * .4) % 1), i = Math.floor(n * 9) % 6; sparkle(home.x + Math.cos(a) * 3, .1 + Math.sin(a) * 3, home.z - .9, { amount: 1, spread: .3, speed: .3, size: .13, life: 1, tint: BANDS[i] }); } }
      if (wonder.passed(W.up[0])) sound('glass');
      if (wonder.passed(W.arch[0])) sound('rainbow');
      if (wonder.passed(4.4)) sound('robin');
    } else if (now === 'roll') { // once round her and back to its place, a mouse on top
      const k = smooth(span(n, W.way)), start = Math.atan2(K.x - home.x, K.z - home.z), far = Math.hypot(K.x - home.x, K.z - home.z), a = start - TAU * k, near = smooth(k * 5) * smooth((1 - k) * 5), r = lerp(far, W.radius, near), px = home.x + Math.sin(a) * r, pz = home.z + Math.cos(a) * r, was = coach.object.position, turn = k > .001 && k < .999 ? Math.atan2(px - was.x, pz - was.z) : null;
      if (turn !== null && Math.hypot(px - was.x, pz - was.z) > 1e-4) coach.object.rotation.y = turnToward(coach.object.rotation.y, turn, dt, 5); else if (k >= .999) coach.object.rotation.y = turnToward(coach.object.rotation.y, K.yaw, dt, 5); coach.object.position.set(px, 0, pz); coach.roll = 3 * TAU * k;
      mice.speed = 8; mice.go(i => { if (i === 2) return { x: px, y: k > .97 ? 0 : n > .5 ? .98 : 0, z: pz, yaw: a - Math.PI / 2 }; const b = a + .5 + i * .16; return n < W.way[0] - .3 || k > .97 ? atFeet(i) : { x: home.x + Math.sin(b) * r, z: home.z + Math.cos(b) * r, yaw: b - Math.PI / 2 }; }); if (n < W.way[0] || k > .97) mice.speed = 5.5;
      want = home.yaw + .5 * Math.sin(a - home.yaw) * hold(n, W.way, .6); T.laugh = hold(n, [2, 6.4], .7); T.hop = .8 * hold(n, [3, 6], .5);
      if (wonder.passed(W.way[0]) || wonder.passed(3) || wonder.passed(5.2)) sound('roll');
      if (wonder.passed(2)) sound('squeak');
      if (wonder.passed(W.way[1] - .3)) { sound('hooray'); sparkle(K.x, .6, K.z, { amount: 24, sphere: 1.4, size: .14, tint: 0xffc070 }); }
    } else { // a fawn and three rabbits come out of the trees
      const come = smooth(span(n, W.come)), back = smooth(span(n, W.back)), k = come * (1 - back), F = fawn.place, moving = Math.max(hold(n, [W.come[0], W.come[1] - .4], .4), hold(n, [W.back[0], W.back[1] - .4], .4)), there = [-1.15, .75], away = Math.atan2(FOREST.fawn[0] - there[0], FOREST.fawn[1] - there[1]);
      F.x = lerp(FOREST.fawn[0], there[0], k); F.z = lerp(FOREST.fawn[1], there[1], k); F.walk = moving; F.bow = .8 * hold(n, [3.4, 5.6], .7); F.yaw = turnToward(F.yaw, n < W.come[1] - .3 ? away + Math.PI : n < W.back[0] - .5 ? 1.95 : n < W.back[1] - .5 ? away : 1, dt, 3.4);
      forest.rabbits.gather = Math.max(0, Math.min(1, span(n, [.6, 3.2]))) * (1 - Math.max(0, Math.min(1, span(n, W.back)))); want = n > .4 && n < 6.4 ? -.75 : home.yaw; hugging = 1 - .45 * hold(n, [3, 5.8], .6); T.kneel = hold(n, [2.9, 5.6], .7); T.laugh = .6 * hold(n, [4, 5.8], .6); mice.go(i => { const a = 3.6 + i * .3; return n > .5 && n < 7 ? { x: home.x + Math.sin(a) * 1.5, z: home.z + Math.cos(a) * 1.5, yaw: a + Math.PI } : atFeet(i); });
      if (wonder.passed(W.come[0] + .1)) sound('fawn');
      if (wonder.passed(1.2) || wonder.passed(W.back[0] + .4)) sound('rabbits');
      if (wonder.passed(W.meet[0] + .4)) { sound('kind'); sparkle(-.6, 1.2, .8, { amount: 22, spread: .9, size: .12, tint: 0xf8b4d4 }); }
    }
    T.hug = hugging; heading = turnToward(heading, want, dt, 2.6); Object.assign(T, { weight: 1, x: home.x, z: home.z, yaw: heading });
  }
  /** The slipper: on the road, in her hands, or high over her head in the light. */
  function carry() {
    const [right, left] = ['rightWrist', 'leftWrist'].map(name => ragged.joint(name)), yaw = ragged.object.rotation.y, [gx, gz] = L.slipper; right.updateWorldMatrix(true, false); left.updateWorldMatrix(true, false); right.getWorldPosition(hand); hand.lerp(left.getWorldPosition(other), .5); hand.x += .13 * Math.sin(yaw); hand.y += .06; hand.z += .13 * Math.cos(yaw);
    slipper.position.set(lerp(lerp(gx, hand.x, held), home.x, loft), lerp(lerp(.08, hand.y, held), 3.05 + .06 * Math.sin(time * 2), loft), lerp(lerp(gz, hand.z, held), home.z, loft)); slipper.rotation.set(0, lerp(.6, yaw + .9, held) + spin, 0); slipper.scale.setScalar(1 + .7 * loft);
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0; time += step;
    if (film.playing) { act(storyTime, step); passed = () => false; }
    else { const n = wonder.update(step); if (wonder.active) work(n, step); }
    closeUps.update(step);
    for (const thing of [ragged, ball, coach, fawn, mice, forest, sky, sparkles]) thing.update(step);
    carry(); shadows?.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [wonder, closeUps, part, ...both, coach, fawn, forest, sky]) thing.reset();
    shadows?.reset(); sparkles.clear(); next = trail = time = spin = 0; heading = K.yaw; now = WONDERS.order[0]; rest(); mice.reset(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeColoredParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, sun, { center: [.5, -1.5], half: 8, intensity: .5 });
  const target = withCloseUps(closeUps, PUMPKIN_CLOSE_UPS, () => film.playing || wonder.active);
  return Object.assign(template.complete({ update, reset, music: MUSIC.pumpkin, tapTargets: [
    { id: 'cinderella', object: ragged.object, hit: ragged.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[{ ...coach, id: 'pumpkin' }, mice, fawn, ...forest.targets].map(target),
  ].map(toTapTarget) }), { watch: film });
}
