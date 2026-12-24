import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { aladdinPose } from './camera.js';
import { createCharacter } from './cast.js';
import { createCavern, groundOf, turnCavern } from './cavern.js';
import { createGenie } from './genie.js';
import { createLamp } from './lamp.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { TAU, arc } from './props.js';
import { createRideCloud, createSmokePictures } from './smoke.js';

// Scene 4, "Hello, Genie!": Aladdin runs for the stairs, but the stone door falls shut and the
// cave goes dark. He rubs the lamp, it hops to the floor, and the genie rises out of it. Every
// tap on Aladdin is the next surprise: a ride on a cloud, pictures made of smoke, and a genie
// so tiny that he stands on Aladdin's hand.
const TURN = Math.PI * .75, WITHOUT = Object.freeze(['amber-tree', 'lamp-stand']);
export const GENIE_LAYOUT = Object.freeze({ aladdin: Object.freeze({ x: 0, z: 0, yaw: .1 }), way: Object.freeze([[-.4, 6.4], [-.3, 3], [0, 0]]),
  lamp: Object.freeze([1.35, 0, -.55]), genie: Object.freeze({ hips: Object.freeze([2, 1.75, -1.8]), yaw: -.42 }), cave: turnCavern(TURN, { ruby: Object.freeze([8.2, -9.2]) }) });
const L = GENIE_LAYOUT, SIZE = .62, LAMP_YAW = 1.09, SPOUT = Object.freeze([L.lamp[0] + .16, .26, L.lamp[2] - .31]);
export const GENIE_STEPS = Object.freeze({
  run: [0, 2.1], shut: [1, 2.2], gasp: [2.2, 3.5], rub: [4, 6.5], hop: [6.4, 7.1], grow: [7, 8.9], wow: [8.3, 9.9], bow: [9.6, 10.9], wave: [11, 12.9], hello: [11.3, 12.8], settle: 13.6,
});
const S = GENIE_STEPS, cave = groundOf(L.cave, WITHOUT);
export const genieGround = (x, z) => (Math.hypot(x - L.genie.hips[0], z - L.genie.hips[2]) < 1.4 ? 5 : cave(x, z));
// Further back and higher than in the other scenes, so that the genie's head is always in view.
export const GENIE_POSE = aladdinPose([L.aladdin.x, L.aladdin.z], { position: Object.freeze([.6, 2.4, 5.8]), target: Object.freeze([0, 1.95, 0]), orbitGround: genieGround });
export const GENIE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 2.8, -8], angle: .05, distance: 12, height: 1.4 }, // daylight at the top of the stairs
    { t: 2.2, look: [0, 2.6, -6], angle: .08, distance: 9.4, height: .7 }, // the door falls
    { t: 4, look: [0, 1.5, 0], angle: -.15, distance: 4.8, height: .8 },
    { t: 6.2, look: [.1, 1.4, 0], angle: -.05, distance: 4, height: .7 }, // he rubs the lamp
    { t: 7.3, look: [1, 1.1, -.6], angle: -.12, distance: 5.6, height: .7 },
    { t: 9.1, look: [1, 2.4, -.8], angle: -.12, distance: 7, height: -.4 }, // hello, genie!
    { t: 11.8, look: [.8, 2.2, -.6], angle: .1, distance: 6.6, height: .1 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['ride', 'pictures', 'tiny']),
  ride: Object.freeze({ end: 8.8, cloud: [.1, 8.3], fly: [.9, 7.5], swing: [1.6, 7], cheer: [1.8, 6.4], genie: [.2, 6.8] }),
  pictures: Object.freeze({ end: 8.8, blow: [.1, 2], out: [.6, 2.2], first: [3.3, 4.2], second: [5.3, 6.2], gone: [7.4, 8.4], look: [1.2, 7.2], clap: [3.6, 7.2] }),
  tiny: Object.freeze({ end: 8.6, shrink: [.3, 1.9], palm: [.2, 6.4], wave: [2.3, 4.8], swell: [5.4, 7], laugh: [6.6, 7.9], cheer: [6.7, 7.8] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  ride: view(9, { t: 2, look: [.4, 2.3, -.4], angle: -.15, distance: 6.8, height: -.3 }, { t: 6, look: [.4, 2.3, -.4], angle: .15, distance: 6.8, height: 0 }),
  pictures: view(9, { t: 1.6, look: [0, 2.4, -.8], angle: .12, distance: 7.4, height: -.3 }, { t: 6.6, look: [0, 2.4, -.8], angle: -.1, distance: 7.2, height: -.3 }),
  tiny: view(8.8, { t: 2, look: [-.1, 1.6, .2], angle: -.12, distance: 3.6, height: .5 }, { t: 4.9, look: [-.1, 1.6, .2], angle: .12, distance: 3.6, height: .4 }, { t: 6.9, look: [.8, 2.2, -.6], angle: 0, distance: 6.8, height: 0 }),
});
const PICTURE_AT = [-1.45, 3.15, -.9], part = (t, window) => Math.max(0, Math.min(1, span(t, window))), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

export function createHelloGenieScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'hello-genie'), ...GENIE_POSE, renderScene: scene, intro: GENIE_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x2c2468, fog: [18, 62], fogColor: 0x5a48a8, hemisphere: [0xf4ecff, 0x8064c0, 2.1], sun: { color: 0xffdcb0, intensity: 1.8, position: [-3, 9, 8] } });
  const lamps = []; scene.traverse(node => { if (node.isLight) lamps.push([node, node.intensity]); }); const brightness = k => { for (const [one, full] of lamps) one.intensity = full * k; };
  const sound = createStorySound(audio), cavern = createCavern(THREE, scene, kit, { sound, layout: L.cave, turn: TURN, without: WITHOUT, closing: true }), hero = createCharacter(THREE, scene, kit, 'aladdin', { ...L.aladdin, sound }), genie = createGenie(THREE, scene, kit, { sound });
  const lamp = createLamp(THREE, scene, kit), cloud = createRideCloud(THREE, scene), pictures = createSmokePictures(THREE, scene); lamp.scale.setScalar(SIZE);
  const sparkles = createSparkles(THREE, scene, { count: 90, name: 'Genie sparkles' }), spot = new THREE.Vector3(), sparkle = (x, y, z, tint, amount = 16) => sparkles.emit(spot.set(x, y, z), { amount, spread: 1, speed: .9, size: .12, life: 1.3, tint });
  const way = createPathMover(L.way.map(([x, z]) => [x, 0, z])), right = new THREE.Vector3(), left = new THREE.Vector3(), floor = new THREE.Vector3(...L.lamp), held = new THREE.Vector3();
  let heading = 0, next = 0, now = TRICKS.order[0], down = 0, both = 0, shake = 0, tiny = 0, height = 0;

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !hero.busy, onSettle() { resetTravel(hero.travel); rest(); } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(name => TRICKS[name].end)), { onEnd() { resetTravel(hero.travel); rest(); } });
  const ready = () => clock.settled && !trick.active && !hero.busy;
  const hide = () => { cloud.show(0); pictures.show(0); tiny = height = shake = 0; for (const name of Object.keys(genie.pose)) genie.pose[name] = 0; };
  /** After the opening: the door is shut, the lamp stands on the floor and the genie floats over it. */
  function rest() { hide(); down = 1; both = 0; cavern.door = 1; cavern.lights.fill(.35); genie.grow = 1; brightness(1); }

  function opening(t, dt) {
    const T = hero.travel, first = way.progress(smooth(span(t, S.run))), [x, , z] = first.position, dark = smooth(span(t, S.shut)) * (1 - smooth(span(t, S.grow)));
    heading = t < .05 ? first.yaw : turnToward(heading, t < S.gasp[1] - .2 ? Math.PI : t < S.hop[0] + .2 ? L.aladdin.yaw : t < S.hello[0] - .2 ? 1.35 : t < S.hello[1] - .5 ? .7 : L.aladdin.yaw, dt, 3.6);
    Object.assign(T, { weight: 1, x, z, yaw: heading, walk: hold(t, [S.run[0], S.run[1] - .4], .35), call: .9 * hold(t, S.gasp, .5), rub: hold(t, S.rub, .6), lookUp: .7 * hold(t, [S.grow[0] + .5, S.bow[1]], .7), cheer: hold(t, S.wow, .7), wave: hold(t, S.hello, .69) });
    down = part(t, S.hop); both = 1; shake = hold(t, [S.rub[0] + 1, S.hop[0] + .2], .7); genie.grow = part(t, S.grow); genie.pose.cheer = hold(t, [S.grow[1] - .7, S.wow[1]], .6); genie.pose.bow = hold(t, S.bow, .5); genie.pose.wave = hold(t, S.wave, .6);
    cavern.door = part(t, S.shut) ** 2; cavern.lights.fill(.35 * (1 - .6 * dark)); brightness(1 - .42 * dark);
    if (clock.passed(.1)) sound('steps');
    if (clock.passed(S.shut[0])) sound('rumble');
    if (clock.passed(S.shut[1] - .1)) sound('slam');
    if (clock.passed(S.gasp[0] + .3)) sound('gasp');
    if (clock.passed(S.rub[0] + .4)) sound('rub');
    if (clock.passed(S.hop[0])) { sound('lampbell'); sparkle(held.x, held.y + .3, held.z, 0xffe07a); }
    if (clock.passed(S.grow[0])) sound('genie');
    if (clock.passed(S.grow[0] + .6)) sparkle(1.9, 1.6, -1.4, 0xd8a0ff, 26);
    if (clock.passed(S.grow[1])) { sound('hoho'); sparkle(2, 3.4, -1.6, 0xffe07a, 26); }
    if (clock.passed(S.wave[0])) sound('fanfare');
    if (clock.passed(S.hello[0])) sound('hello');
  }

  function perform(n, dt) {
    const I = TRICKS[now], T = hero.travel, home = L.aladdin, P = genie.pose; if (n >= I.end) { trick.stop(); return; }
    let want = home.yaw; Object.assign(T, { weight: 1, x: home.x, z: home.z });
    if (now === 'ride') { // up on the cloud, and in wide loops in front of the genie
      const long = I.swing[1] - I.swing[0], u = smooth(span(n, I.swing)), a = u * TAU * 2, wide = hold(n, I.swing, 1), speed = Math.cos(a) * wide * 4 * Math.PI / long;
      height = 1.35 * smooth(hold(n, I.fly, 1)) + .16 * Math.sin(a * 2) * wide; T.x = -.35 * wide + 1.05 * Math.sin(a) * wide; T.z = .35 * Math.sin(a * 2) * wide; want = .1 + .8 * Math.cos(a) * wide;
      T.cheer = hold(n, I.cheer, .7); P.offer = hold(n, I.genie, .7); cloud.show(hold(n, I.cloud, .6), n, [T.x, height + .1, T.z], speed);
      if (trick.passed(I.cloud[0])) sound('puff');
      if (trick.passed(I.fly[0])) sound('ride');
      if (trick.passed(4.2)) { sound('cheer'); sparkle(T.x, height + 2, T.z, 0xffe07a, 20); }
    } else if (now === 'pictures') {
      want = -.55 * hold(n, I.look, .6) + home.yaw; T.lookUp = .55 * hold(n, I.look, .7); T.clap = hold(n, I.clap, .69); P.blow = hold(n, I.blow, .5); P.laugh = hold(n, [6.3, 8.2], .6);
      pictures.show(part(n, I.out) * (1 - part(n, I.gone)), part(n, I.first) + part(n, I.second), n, genie.mouth, PICTURE_AT);
      if (trick.passed(I.out[0])) sound('whoosh');
      if (trick.passed(I.out[1]) || trick.passed(I.first[0] + .5) || trick.passed(I.second[0] + .5)) { sound('puff'); sparkle(...PICTURE_AT, n < 3 ? 0xffe07a : 0xffb0e0); }
      if (trick.passed(6.3)) sound('hoho');
    } else {
      tiny = part(n, I.shrink) * (1 - part(n, I.swell)); T.palm = hold(n, I.palm, .6); T.nod = .5 * hold(n, [2.6, 4.4], .35); T.cheer = hold(n, I.cheer, .69); P.wave = hold(n, I.wave, .5); P.laugh = hold(n, I.laugh, .5);
      if (trick.passed(I.shrink[0])) sound('shrink');
      if (trick.passed(I.shrink[1])) { sound('puff'); sparkle(held.x, held.y + .3, held.z, 0xffe07a, 12); }
      if (trick.passed(I.swell[0])) sound('swell');
      if (trick.passed(I.swell[1])) { sound('hoho'); sparkle(2, 3.4, -1.6, 0xffe07a, 26); }
    }
    heading = turnToward(heading, want, dt, 3); T.yaw = heading;
  }

  /** The lamp in his hands or on the floor, and the genie over it or on his hand. */
  function place(time) {
    hero.object.position.y = height; hero.object.updateWorldMatrix(true, true); hero.joint('rightWrist').getWorldPosition(right); hero.joint('leftWrist').getWorldPosition(left);
    const yaw = hero.object.rotation.y, sx = Math.sin(yaw), cx = Math.cos(yaw); held.copy(right).lerp(left, .5 * both).add(spot.set(sx * .1, both ? -.04 : .06, cx * .1));
    const k = smooth(down); lamp.position.lerpVectors(held, floor, k); lamp.position.y += arc(k, .6); lamp.rotation.set(0, yaw + (LAMP_YAW - yaw) * k, .09 * shake * Math.sin(time * 21));
    const m = smooth(tiny); genie.hips = mix(L.genie.hips, [held.x, held.y + .16, held.z], m); genie.hips[1] += .8 * Math.sin(Math.PI * m); genie.size = 1 - .8 * m; genie.yaw = L.genie.yaw + TAU * m; genie.smoke = 1 - m; genie.spout = SPOUT;
  }

  let time = 0;
  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step); time += step;
    if (!clock.settled) opening(t, step); else { const n = trick.update(step); if (trick.active) perform(n, step); }
    hero.update(step); place(time); genie.update(step); cavern.update(step); sparkles.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, hero, genie, cavern]) thing.reset();
    sparkles.clear(); time = heading = next = down = 0; now = TRICKS.order[0]; hide(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC['hello-genie'], tapTargets: [
    { ...targetOf(hero), cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
      onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.aladdin.yaw; trick.start(); } },
    ...[genie, ...cavern.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
