import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createMice } from './animals.js';
import { createStorySound } from './audio.js';
import { cinderellaPose } from './camera.js';
import { FOREST, createFawn, createForest, forestGround } from './forest.js';
import { HARNESS, createGoldenCoach } from './golden-coach.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, arc, lerp } from './props.js';
import { addSky } from './sky.js';
import { createSlipper } from './slipper.js';

// Scene 8, "Only a Pumpkin": on the forest road the magic runs out. The golden coach is a
// pumpkin again, the horses are mice, and the gown is her old dress; only one glass slipper
// stays. The sun rises, and she walks home with it. Every tap on her is the next of three
// wonders: the slipper makes a rainbow, the pumpkin rolls round her with a mouse on top, and
// a fawn and three rabbits come to see her.
export const PUMPKIN_LAYOUT = Object.freeze({ cinderella: Object.freeze({ x: 0, z: .3, yaw: .12 }), landing: Object.freeze([1.35, -1.5]), slipper: Object.freeze([1.05, -.75]) });
const L = PUMPKIN_LAYOUT, K = FOREST.coach, DIR = [Math.sin(K.yaw), Math.cos(K.yaw)];
export const PUMPKIN_STEPS = Object.freeze({ ride: [-1.2, 3.8], fading: [3.2, 4.8], shrink: [4.6, 5.9], change: 5, fall: [4.7, 6], sad: [6, 7.9], look: [6.2, 7.6], lift: [8, 8.9], walk: [9.3, 11.3], sun: [7.4, 13], joy: [11.6, 13], settle: 13.8 });
const S = PUMPKIN_STEPS;
export const pumpkinGround = forestGround;
export const PUMPKIN_POSE = cinderellaPose([L.cinderella.x, L.cinderella.z], { orbitGround: pumpkinGround });
export const PUMPKIN_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [8, 2, -11.4], angle: -.35, distance: 8.4, height: .6 }, // the coach races home
    { t: 2.2, look: [4.4, 1.9, -6.2], angle: -.4, distance: 8.6, height: .8 },
    { t: 4.2, look: [2.5, 2, -2.9], angle: -.1, distance: 6.2, height: .9 }, // the magic fades
    { t: 6, look: [2, 1, -2.4], angle: -.05, distance: 5.4, height: 1.4 }, // only a pumpkin
    { t: 8.1, look: [1.2, .8, -1], angle: .1, distance: 3.6, height: 1 }, // but the slipper stays
    { t: 9.3, look: [1.1, 1.2, -1.2], angle: .15, distance: 4, height: .9 },
    { t: 11.8, look: [-.5, 1.7, -.4], angle: .3, distance: 5.6, height: .4 }, // the sun comes up
  ],
});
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
const BANDS = [0xf07a7a, 0xf6a860, 0xf8e07a, 0x8cd88c, 0x7ab8f0, 0xb894ec];

export function createPumpkinScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'pumpkin'), ...PUMPKIN_POSE, renderScene: scene, intro: PUMPKIN_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x9a90c8, fog: [34, 110], fogColor: 0xc4a4b8, hemisphere: [0xffe8e0, 0x84708c, 2.1], sun: { color: 0xffd8b0, intensity: 1.7, position: [-6, 9, 8] } });
  const sky = addSky(THREE, scene, { top: 0x3c4c94, mid: 0x9a8cc4, horizon: 0xffc49a, sun: { direction: [FOREST.sun[0], .1, FOREST.sun[1]], color: 0xfff0b8, size: 6.5 }, cloud: 0xf4b8b8, shade: 0x7a5478 }), disc = scene.getObjectByName('Sun'), risen = disc.position.y;
  const sound = createStorySound(audio), forest = createForest(THREE, scene, kit, { sound }), coach = createGoldenCoach(THREE, scene, kit, { ...K, sound }), fawn = createFawn(THREE, scene, kit, { x: FOREST.fawn[0], z: FOREST.fawn[1], yaw: 1, sound }), home = L.cinderella;
  const ragged = createPerson(THREE, scene, kit, 'cinderella', { ...home, sound, broom: false }), ball = createPerson(THREE, scene, kit, 'ball', { ...home, sound }), both = [ragged, ball], mice = createMice(THREE, scene, kit, { sound }), sparkles = createSparkles(THREE, scene, { count: 160, fog: false });
  ball.joint('leftAnkle').getObjectByName('Glass slipper').visible = false; // it stayed on the palace stairs
  const slipper = addGroup(THREE, scene, 'Last slipper'); createSlipper(THREE, kit, slipper, 1.5);
  const rainbow = addGroup(THREE, scene, 'Slipper rainbow', home.x, .1, home.z - 1); BANDS.forEach((color, i) => { const band = new THREE.Mesh(new THREE.TorusGeometry(3.3 - i * .13, .065, 5, 44, Math.PI), new THREE.MeshBasicMaterial({ color, fog: false, transparent: true, opacity: .8, depthWrite: false })); band.name = 'Rainbow band'; rainbow.add(band); });
  ball.object.updateWorldMatrix(true, true); const seated = 1.43 - ball.joint('hips').getWorldPosition(new THREE.Vector3()).y; // on the coachman's seat

  const atFeet = i => { const a = .3 + i * .28, r = 1.3 + .16 * (i % 2); return { x: home.x + Math.sin(a) * r, z: home.z + Math.cos(a) * r, yaw: a + Math.PI }; };
  const hand = new THREE.Vector3(), other = new THREE.Vector3(), point = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, options) => sparkles.emit(Object.assign(point, { x, y, z }), options);
  /** From the coach's own space to the world; `back` is how far it still has to go. */
  const aboard = (x, z, back = 0) => [K.x + x * DIR[1] + (z - back) * DIR[0], K.z - x * DIR[0] + (z - back) * DIR[1]];
  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !ragged.busy || reducedMotion(), onSettle() { rest(); } });
  const longest = Math.max(...WONDERS.order.map(name => WONDERS[name].end)), wonder = createActionClock(longest, { onEnd() { rest(); } });
  let next = 0, now = WONDERS.order[0], heading = home.yaw, trail = 0, time = 0, held = 1, loft = 0, spin = 0;
  const ready = () => clock.settled && !wonder.active && !ragged.busy;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() {
      if (!ready()) { sound('hello'); return; } // she is in the middle of something: a friendly answer
      now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; heading = home.yaw; spin = 0; wonder.start();
    },
  };
  const dressed = yes => { ragged.object.visible = !yes; ball.object.visible = yes; }, dawn = k => { disc.position.y = risen - 13 * (1 - k); };
  const parkPumpkin = () => { coach.object.position.set(K.x, 0, K.z); coach.object.rotation.y = K.yaw; coach.roll = 0; };

  /** Everybody as they are during play: she hugs the slipper, the pumpkin lies by the road. */
  function rest() {
    for (const one of both) { resetTravel(one.travel); one.object.position.y = 0; } dressed(false); ragged.travel.hug = 1; held = 1; loft = 0; slipper.visible = true; rainbow.visible = false; dawn(1);
    coach.grow = coach.awake = 0; parkPumpkin(); coach.hit.position.y = .55; coach.hit.scale.setScalar(.55); forest.rabbits.gather = 0; Object.assign(fawn.place, { x: FOREST.fawn[0], z: FOREST.fawn[1], yaw: 1, walk: 0, bow: 0 });
    mice.eat = mice.dance = mice.cheer = 0; mice.speed = 3.4; mice.go(atFeet); mice.crew.forEach(({ mouse }) => { mouse.visible = true; });
  }

  function opening(t, dt) {
    const ride = 1 - (1 - Math.min(1, span(t, S.ride))) ** 2, back = 15 * (1 - ride), rolling = 1 - smooth(span(t, [2.6, 3.8])), fall = smooth(span(t, S.fall)), walked = smooth(span(t, S.walk)), [sx, sz] = aboard(0, 1.62, back), [lx, lz] = L.landing;
    coach.object.position.set(K.x - DIR[0] * back, 0, K.z - DIR[1] * back); for (const horse of coach.pair) horse.walk = rolling; for (const wheel of coach.wheels) wheel.rotation.x = -back / 1.4;
    const gone = Math.max(0, Math.min(1, span(t, S.shrink))); coach.grow = 1 - gone; coach.awake = 1 - gone;
    // She sits on the coachman's seat, floats down with the last of the magic, and lands on her knees.
    const x = lerp(lerp(sx, lx, fall), home.x, walked), z = lerp(lerp(sz, lz, fall), home.z, walked), up = seated * (1 - fall) + arc(fall, .5), walking = hold(t, [S.walk[0], S.walk[1] - .35], .35), riding = 1 - smooth(span(t, [4.6, 5.6]));
    heading = t < 4.4 ? K.yaw : turnToward(heading, t < S.look[0] ? 0 : t < S.look[1] ? .95 : t < S.walk[0] ? -.25 : t < S.walk[1] - .1 ? Math.atan2(home.x - lx, home.z - lz) : home.yaw, dt, 2.6);
    const kneel = hold(t, [5.6, S.lift[1] - .2], .6), pose = { weight: 1, x, z, yaw: heading, ride: riding, wave: hold(t, [.7, 2.2], .7), gasp: hold(t, [S.fading[0], S.fall[1] - .5], .7), kneel, droop: .85 * hold(t, S.sad, .6), walk: walking };
    for (const one of both) { Object.assign(one.travel, pose); one.object.position.y = up; } dressed(t < S.change);
    const T = ragged.travel, taken = smooth(span(t, S.lift)); held = taken; T.hug = taken; T.laugh = .5 * hold(t, S.joy, .5); slipper.visible = t > S.change;
    // Two mice were horses; the other four rode on the roof.
    mice.speed = 9; if (t < S.shrink[0] + .4) mice.go(i => { if (i < 2) { const [mx, mz] = aboard(...HARNESS[i], back); return { x: mx, z: mz, yaw: K.yaw }; } const a = i / 4 * TAU, [mx, mz] = aboard(Math.sin(a) * .42, Math.cos(a) * .42, back); return { x: mx, y: 2.95, z: mz, yaw: K.yaw }; }); else if (t < S.walk[0]) { mice.speed = 2.6; mice.go(i => { const a = -2.4 + i * .5; return { x: lx + Math.sin(a) * 1.25, z: lz + Math.cos(a) * 1.25, yaw: a + Math.PI }; }); } else { mice.speed = 3.2; mice.go(atFeet); }
    if (t < .05) mice.place(); mice.crew.forEach(({ mouse }, i) => { mouse.visible = i > 1 || t > S.shrink[1] - .5; }); mice.cheer = hold(t, S.joy, .4); dawn(smooth(span(t, S.sun)));
    if (t < 6) { trail += dt * (t > S.fading[0] ? 60 : 24); while (trail >= 1) { trail -= 1; const a = t * 9 + trail * 5, [cx, cz] = aboard(Math.sin(a) * 1.2, Math.cos(a) * 1.4 - .4, back); sparkle(cx, .6 + 2.2 * Math.abs(Math.sin(a * 1.7)), cz, { amount: 1, spread: .5, speed: .5, size: .15, life: 1.1, tint: 0xffe08a }); } }
    if (clock.passed(.05) || clock.passed(1.7)) sound('trot');
    if (clock.passed(S.fading[0])) sound('neigh');
    if (clock.passed(S.fading[0] + .7)) sound('fade');
    if (clock.passed(S.change)) sparkle(x, up + 1.1, z, { amount: 44, sphere: 2, size: .17, tint: 0xfff0b0 });
    if (clock.passed(S.shrink[1] - .4)) { sound('poof'); sparkle(K.x, .8, K.z, { amount: 34, sphere: 2, size: .17, tint: 0xffc070 }); for (const spot of HARNESS) { const [hx, hz] = aboard(...spot); sparkle(hx, .5, hz, { amount: 14, sphere: 1.4, size: .14, tint: 0xf4d8ff }); } }
    if (clock.passed(S.sad[0] + .4)) sound('sigh');
    if (clock.passed(S.lift[0] - .5)) { sound('glass'); sparkle(L.slipper[0], .2, L.slipper[1], { amount: 20, spread: .5, size: .11, tint: 0xc8f0ff }); }
    if (clock.passed(S.walk[0] + .1)) sound('steps');
    if (clock.passed(10.4)) sound('robin');
    if (clock.passed(S.joy[0])) sound('kind');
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
    const step = dt > 0 ? dt : 0, t = clock.update(step); time += step;
    if (!clock.settled) opening(t, step);
    else { const n = wonder.update(step); if (wonder.active) work(n, step); }
    for (const thing of [ragged, ball, coach, fawn, mice, forest, sky, sparkles]) thing.update(step);
    carry();
  }
  function reset() {
    for (const thing of [clock, wonder, ...both, coach, fawn, forest, sky]) thing.reset();
    sparkles.clear(); next = trail = time = spin = 0; heading = K.yaw; now = WONDERS.order[0]; rest(); mice.reset(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.pumpkin, tapTargets: [
    { ...targetOf(ragged), id: 'cinderella', cinematic: story.cinematic, onTap: story.onTap },
    ...[{ ...coach, id: 'pumpkin' }, mice, fawn, ...forest.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
