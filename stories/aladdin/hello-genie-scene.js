import { createCloseUps } from '../../core/close-ups.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createStorySound } from './audio.js';
import { aladdinPose } from './camera.js';
import { createCharacter } from './cast.js';
import { createCavern, groundOf, turnCavern } from './cavern.js';
import { createEruption } from './eruption.js';
import { createGenie } from './genie.js';
import { createLamp } from './lamp.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { TAU, arc } from './props.js';
import { createRideCloud, createSmokePictures } from './smoke.js';
import { closeUpOf, createActor, createCuts, createWalk } from './stage.js';
import { GENIE_FILM as F, createHelloGenieFilm } from './hello-genie-watch.js';

// Scene 4, "Hello, Genie!". The film (hello-genie-watch.js): Aladdin runs for the stairs, but the
// stone door falls shut and the cave goes dark. He rubs the lamp, it hops to the floor, rattles and
// bursts open: smoke, rings, rays and stars fill the cave, and the genie rises out of it all and
// takes him up on a cloud. In play every tap on Aladdin is the next surprise: a ride on a cloud,
// pictures made of smoke, and a genie so tiny that he stands on Aladdin's hand.
const TURN = Math.PI * .75, WITHOUT = Object.freeze(['amber-tree', 'lamp-stand']);
export const GENIE_LAYOUT = Object.freeze({ aladdin: Object.freeze({ x: 0, z: 0, yaw: .1 }),
  lamp: Object.freeze([1.35, 0, -.55]), genie: Object.freeze({ hips: Object.freeze([2, 1.75, -1.8]), yaw: -.42 }), cave: turnCavern(TURN, { ruby: Object.freeze([8.2, -9.2]) }) });
const L = GENIE_LAYOUT, SIZE = .62, LAMP_YAW = 1.09, SPOUT = Object.freeze([L.lamp[0] + .16, .26, L.lamp[2] - .31]);
/** What happens when, in the film's own seconds. */
export const GENIE_STEPS = Object.freeze({
  run: [F.run + .2, F.run + 5.6], shut: [F.shut + .8, F.shut + 2.3], knock: [F.shut + 3.4, F.shut + 6.8], alone: [F.alone + .4, F.alone + 5.4], rub: [F.rub + 1, F.rub + 6.2], hop: [F.rattle + .7, F.rattle + 1.6], rattle: [F.rattle + 1.6, F.burst + 1], burst: F.burst + 1, grow: [F.burst + 2, F.burst + 5],
  wow: [F.burst + 4.6, F.burst + 7.2], laugh: [F.smile + .6, F.smile + 3.4], grin: [F.smile + 4, F.smile + 6.8], talk: [F.hello + .4, F.hello + 3.4], bow: [F.hello + 3.2, F.hello + 5.6], wave: [F.hello + 5.8, F.wish - .2], offer: [F.wish + .4, F.wish + 3.2], think: [F.wish + 2.6, F.wish + 5.8], cloud: [F.fly + .2, F.end + 2], lift: [F.fly + 1.4, F.fly + 5.4],
});
const S = GENIE_STEPS, cave = groundOf(L.cave, WITHOUT), AT_DOOR = Object.freeze({ x: .35, z: -8.5 });
export const genieGround = (x, z) => (Math.hypot(x - L.genie.hips[0], z - L.genie.hips[2]) < 1.4 ? 5 : cave(x, z));
// Further back and higher than in the other scenes, so that the genie's head is always in view.
export const GENIE_POSE = aladdinPose([L.aladdin.x, L.aladdin.z], { position: Object.freeze([.6, 2.4, 5.8]), target: Object.freeze([0, 1.95, 0]), orbitGround: genieGround });
export const TRICKS = Object.freeze({ order: Object.freeze(['ride', 'pictures', 'tiny']),
  ride: Object.freeze({ end: 8.8, cloud: [.1, 8.3], fly: [.9, 7.5], swing: [1.6, 7], cheer: [1.8, 6.4], genie: [.2, 6.8] }),
  pictures: Object.freeze({ end: 8.8, blow: [.1, 2], out: [.6, 2.2], first: [3.3, 4.2], second: [5.3, 6.2], gone: [7.4, 8.4], look: [1.2, 7.2], clap: [3.6, 7.2] }),
  tiny: Object.freeze({ end: 8.6, shrink: [.3, 1.9], palm: [.2, 6.4], wave: [2.3, 4.8], swell: [5.4, 7], laugh: [6.6, 7.9], cheer: [6.7, 7.8] }) });
/** Camera moments of the things that stand far off or are small. */
const C = L.cave, tree = (id, more) => closeUpOf(C[id], { y: 2.8, distance: 5, height: -.4, ...more });
export const GENIE_CLOSE_UPS = Object.freeze({
  'ruby-tree': tree('ruby'), 'sapphire-tree': tree('sapphire'), 'emerald-tree': tree('emerald'), 'pearl-tree': tree('pearl'), 'stone-door': closeUpOf(C.entrance, { y: 2.6, distance: 5.6, height: .2, side: -.02 }),
  'treasure-chest': closeUpOf(C.chest, { y: .8, distance: 3, height: 1 }), geode: closeUpOf(C.geode, { y: .7, distance: 2.9, height: .9 }), 'crystal-pool': closeUpOf(C.pool, { y: .6, distance: 3.9, height: 1.4 }), 'glow-mushrooms': closeUpOf(C.mushrooms, { y: .9, distance: 3.4, height: .7 }),
  'crystal-organ': closeUpOf(C.organ, { y: 1.1, distance: 3.8, height: .6 }), bats: closeUpOf(C.bats, { y: 2.6, distance: 3.9, height: -.3 }),
});
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  ride: view(9, { t: 2, look: [.4, 2.3, -.4], angle: -.15, distance: 6.8, height: -.3 }, { t: 6, look: [.4, 2.3, -.4], angle: .15, distance: 6.8, height: 0 }),
  pictures: view(9, { t: 1.6, look: [0, 2.4, -.8], angle: .12, distance: 7.4, height: -.3 }, { t: 6.6, look: [0, 2.4, -.8], angle: -.1, distance: 7.2, height: -.3 }),
  tiny: view(8.8, { t: 2, look: [-.1, 1.6, .2], angle: -.12, distance: 3.6, height: .5 }, { t: 4.9, look: [-.1, 1.6, .2], angle: .12, distance: 3.6, height: .4 }, { t: 6.9, look: [.8, 2.2, -.6], angle: 0, distance: 6.8, height: 0 }),
});
// Bursts of sparks round the genie: seconds after the lamp opens, the place and the colour.
const ROCKETS = Object.freeze([[.6, .2, 3.4, -2.6, 0xff9ae0], [1.1, 3.8, 3.6, -2.2, 0x8ae8ff], [1.6, -1.6, 4.2, -3, 0xffe07a], [2.1, 2.2, 5, -2.8, 0xc8a0ff], [2.6, 4.6, 4.4, -3, 0xffb45a], [3.1, .4, 4.8, -3, 0x9affb0]]);
const PICTURE_AT = [-1.45, 3.15, -.9], part = (t, window) => Math.max(0, Math.min(1, span(t, window))), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

export function createHelloGenieScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'hello-genie'), ...GENIE_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0x2c2468, fog: [18, 62], fogColor: 0x5a48a8, hemisphere: [0xf4ecff, 0x8064c0, 2.1], sun: { color: 0xffdcb0, intensity: 1.8, position: [-3, 9, 8] } });
  const lamps = []; scene.traverse(node => { if (node.isLight) lamps.push([node, node.intensity]); }); const brightness = k => { for (const [one, full] of lamps) one.intensity = full * k; };
  const sound = createStorySound(audio), cavern = createCavern(THREE, scene, kit, { sound, layout: L.cave, turn: TURN, without: WITHOUT, closing: true }), hero = createCharacter(THREE, scene, kit, 'aladdin', { ...L.aladdin, sound }), genie = createGenie(THREE, scene, kit, { sound });
  const lamp = createLamp(THREE, scene, kit), eruption = createEruption(THREE, scene, SPOUT, [L.genie.hips[0], 0, L.genie.hips[2]]), cloud = createRideCloud(THREE, scene), pictures = createSmokePictures(THREE, scene); lamp.scale.setScalar(SIZE);
  const sparkles = createSparkles(THREE, scene, { count: 260, name: 'Genie sparkles' }), spot = new THREE.Vector3(), sparkle = (x, y, z, tint, amount = 16) => sparkles.emit(spot.set(x, y, z), { amount, spread: 1, speed: .9, size: .12, life: 1.3, tint }), rocket = (x, y, z, tint) => sparkles.emit(spot.set(x, y, z), { amount: 34, sphere: 2.6, size: .13, life: 1.2, tint });
  const right = new THREE.Vector3(), left = new THREE.Vector3(), floor = new THREE.Vector3(...L.lamp), held = new THREE.Vector3();
  let heading = 0, next = 0, now = TRICKS.order[0], down = 0, both = 0, shake = 0, rattle = 0, jets = 0, burst = -1, size = 1, flash = 0, tiny = 0, height = 0;

  let time = 0, before = 0, shadows = null;
  const film = createHelloGenieFilm({ at: seconds => { time = seconds; }, start() { resetPose(); } });
  const cuts = createCuts(() => film), actor = createActor(hero, { speed: 3.2 }), closeUps = createCloseUps(), run = createWalk([[-.5, 7.6], [-.4, 4.6], [.1, 1.3]], S.run);
  const trick = createActionClock(Math.max(...TRICKS.order.map(name => TRICKS[name].end)), { onEnd() { resetTravel(hero.travel); rest(); } });
  const ready = () => !film.playing && !trick.active && !hero.busy && !closeUps.active;
  const hide = () => { cloud.show(0); pictures.show(0); tiny = height = shake = rattle = jets = flash = 0; burst = -1; for (const name of Object.keys(genie.pose)) genie.pose[name] = 0; genie.look = [0, 0]; };
  /** In Play: the door is shut, the lamp stands on the floor and the genie floats over it. */
  function rest() { hide(); down = 1; both = 0; cavern.door = 1; cavern.lights.fill(.35); genie.grow = 1; brightness(1); }

  /** The trees of the cave light up one after the other, in waves, while the genie comes out. */
  const party = (n, from, power) => { for (let i = 0; i < cavern.lights.length; i++) cavern.lights[i] = from + power * (.5 + .5 * Math.sin(n * 7 - i * 1.3)); };

  /** The film at `t` seconds: where he is, what the lamp, the genie and the cave do. */
  function act(t, dt) {
    const cut = cuts.cut(t), passed = at => before < at && t >= at, on = (a, b, edge = .7) => between(t, a, b, edge), home = L.aladdin, P = genie.pose, TO_GENIE = 1.25;
    const dark = smooth(span(t, S.shut)) * (1 - smooth(span(t, [S.burst, S.grow[1]])));
    let his; cloud.show(0); height = 0;
    if (t < F.shut) his = { ...run.at(t), carry: 1, joy: .9, look: .3 * Math.sin(t * 1.4) };
    else if (t < F.alone) his = { ...AT_DOOR, x: AT_DOOR.x - .2 * on(...S.knock), yaw: Math.PI, carry: 1 - on(...S.knock, .8), call: .9 * on(...S.knock, .8), gasp: on(S.shut[0] + .3, S.knock[0] + .6), lookUp: .5 * on(S.shut[0], F.alone), sad: on(S.knock[1] - 1, F.alone + 1), walk: .3 * on(S.shut[1] - .3, S.shut[1] + .6, .3) };
    else if (t < F.rub) his = { ...home, yaw: .15, carry: 1, crouch: .8 * on(S.alone[0], F.rub + .2, 1.1), sad: on(F.alone - 1, F.alone + 5.4, .9), look: -.45 * on(F.alone + 1.4, F.alone + 3) + .45 * on(F.alone + 3, F.alone + 4.8), gasp: .3 * on(F.alone + 5.4, F.rub + 1) };
    else if (t < F.rattle) his = { ...home, yaw: home.yaw, carry: 1 - smooth(span(t, [S.rub[0] - .6, S.rub[0] + .3])), rub: on(...S.rub, .7), joy: .5 * on(S.rub[0] + 1.6, F.rattle + 1) };
    else if (t < F.burst) his = { ...home, yaw: t < S.hop[0] ? home.yaw : 1.1, gasp: on(S.hop[0], F.burst + 1, .4), call: .9 * on(S.rattle[0] + 1, F.burst + 1, .8), rub: t < S.hop[0] + .7 ? 1 - smooth(span(t, [S.hop[0], S.hop[0] + .7])) : 0, crouch: .2 * on(S.rattle[0], F.burst + 1) };
    else if (t < F.smile) his = { ...home, x: -.35 * smooth(span(t, [S.burst, S.burst + 1])), walk: .4 * on(S.burst, S.burst + 1, .4), yaw: TO_GENIE, gasp: on(F.burst - 1, S.wow[0]), call: on(F.burst - 1, S.grow[0]), lookUp: on(S.grow[0], F.smile + 1), cheer: on(...S.wow, .8), joy: on(S.wow[0], F.smile + 1) };
    else if (t < F.hello) his = { ...home, x: -.1, yaw: TO_GENIE, lookUp: .9, clap: on(S.laugh[0] + 1, S.laugh[1] + 1.6), joy: 1 };
    else if (t < F.wish) his = { ...home, yaw: t < S.wave[0] ? TO_GENIE : .8, lookUp: .7, bow: .5 * on(S.bow[0] + .5, S.bow[1]), wave: on(S.wave[0], F.wish + .2, .6), joy: 1 };
    else if (t < F.fly) his = { ...home, yaw: t < S.think[1] ? .75 : TO_GENIE, think: on(...S.think, .8), lookUp: .5 * on(F.wish - 1, S.think[0]), look: .3 * on(S.think[0], S.think[1]), joy: on(S.think[1] - .5, F.fly + 1), cheer: on(S.think[1], F.fly + .2, .6) };
    else { const up = smooth(span(t, S.lift)), a = (t - S.lift[0]) * .9; his = { x: .25 * Math.sin(a) * up, z: 0, yaw: .1 + .45 * Math.cos(a) * up, joy: 1, cheer: on(S.lift[0] + .8, F.end + 1, .9), lookUp: .3 * up }; height = 1.45 * up + .07 * Math.sin(a * 2) * up; cloud.show(on(...S.cloud, .8), t, [his.x, height + .1, 0], .25 * Math.cos(a) * up); }
    actor.pose(his, dt, cut);

    down = part(t, S.hop); both = 1; shake = on(S.rub[0] + 1.4, S.hop[0] + .2); rattle = on(...S.rattle, .5); jets = on(S.rattle[0] + .6, S.burst + .5, .5); burst = t - S.burst; flash = on(S.burst, S.grow[1], .4); genie.grow = part(t, S.grow);
    P.cheer = on(S.grow[1] - .7, F.smile + .2, .6) + on(F.fly + 4.4, F.end + 1); P.laugh = on(...S.laugh, .6); P.wave = on(S.grin[0], S.grin[1], .6) + on(...S.wave, .5); P.bow = on(...S.bow, .7); P.talk = on(...S.talk, .3) + on(S.offer[0], S.offer[1] - .3, .3); P.offer = on(...S.offer, .7) + .9 * on(F.fly, F.fly + 4.4); P.think = on(...S.think, .7);
    genie.look = t < F.hello ? [0, -.1] : t < F.fly ? [-.55, -.5] : [-.6, -.5 + .5 * part(t, S.lift)];
    cavern.door = part(t, S.shut) ** 2; party(t, .35 * (1 - .6 * dark), 1.1 * flash + .5 * on(F.fly + 1, F.end + 1)); brightness(1 - .42 * dark + .3 * flash * (.5 + .5 * Math.sin(t * 6)));
    for (const at of [S.run[0], S.run[0] + 2.6]) if (passed(at)) sound('steps');
    if (passed(S.shut[0])) sound('rumble');
    if (passed(S.shut[1] - .1)) sound('slam');
    if (passed(S.shut[0] + .6) || passed(S.hop[0])) sound('gasp');
    if (passed(S.knock[0] + .5)) sound('shout');
    if (passed(S.knock[0] + 1.9)) sound('echo');
    if (passed(S.rub[0] + .3) || passed(S.rub[0] + 2.8)) sound('rub');
    if (passed(S.rub[1] - 1.4)) { sound('lampbell'); sparkle(held.x, held.y + .3, held.z, 0xffe07a); }
    if (passed(S.rattle[0] + .1) || passed(S.rattle[0] + 2.2)) sound('rattle');
    if (passed(S.burst)) { sound('boom'); rocket(...SPOUT, 0xffe07a); }
    if (passed(S.grow[0])) sound('genie');
    ROCKETS.forEach(([at, x, y, z, tint], i) => { if (passed(S.burst + at)) { rocket(x, y, z, tint); if (i % 2 === 0) sound('puff'); } });
    if (passed(S.grow[1])) sparkle(2, 3.4, -1.6, 0xffe07a, 26);
    if (passed(S.laugh[0]) || passed(S.offer[0])) sound('hoho');
    if (passed(S.bow[0])) sound('fanfare');
    if (passed(S.wave[0])) sound('hello');
    if (passed(S.cloud[0])) sound('puff');
    if (passed(S.lift[0])) { sound('ride'); sparkle(0, 1, 0, 0xffe07a, 24); }
    if (passed(S.lift[1] - .6)) { sound('cheer'); rocket(.4, 4.6, -2.6, 0xff9ae0); rocket(3.8, 4.4, -2.6, 0x8ae8ff); }
    before = t;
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
      burst = n - I.swell[0]; size = .7; flash = hold(n, [I.swell[0], I.swell[1]], .4); party(n, .35, 1.1 * flash);
      if (trick.passed(I.swell[0])) { sound('swell'); sound('boom'); }
      if (trick.passed(I.swell[1])) { sound('hoho'); sparkle(2, 3.4, -1.6, 0xffe07a, 26); }
    }
    heading = turnToward(heading, want, dt, 3); T.yaw = heading;
  }

  /** The lamp in his hands or on the floor, and the genie over it or on his hand. */
  function place(time) {
    hero.object.position.y = height; hero.object.updateWorldMatrix(true, true); hero.joint('rightWrist').getWorldPosition(right); hero.joint('leftWrist').getWorldPosition(left);
    const yaw = hero.object.rotation.y, sx = Math.sin(yaw), cx = Math.cos(yaw); held.copy(right).lerp(left, .5 * both).add(spot.set(sx * .1, both ? -.04 : .06, cx * .1));
    const k = smooth(down); lamp.position.lerpVectors(held, floor, k); lamp.position.y += arc(k, .6) + .1 * rattle * Math.abs(Math.sin(time * 13)); lamp.rotation.set(.1 * rattle * Math.sin(time * 17), yaw + (LAMP_YAW - yaw) * k, (.09 * shake + .16 * rattle) * Math.sin(time * 21));
    eruption.jets(jets, time); eruption.show(burst, time, size);
    const m = smooth(tiny); genie.hips = mix(L.genie.hips, [held.x, held.y + .16, held.z], m); genie.hips[1] += .8 * Math.sin(Math.PI * m); genie.size = 1 - .8 * m; genie.yaw = L.genie.yaw + TAU * m; genie.smoke = 1 - m; genie.spout = SPOUT;
  }

  let clock = 0;
  function update(dt) {
    const step = dt > 0 ? dt : 0; clock += step;
    if (film.playing) act(time, step); else { const n = trick.update(step); if (trick.active) perform(n, step); }
    hero.update(step); place(clock); genie.update(step); cavern.update(step); sparkles.update(step); closeUps.update(step); shadows?.update(step);
  }
  function resetPose() {
    time = before = 0;
    size = 1;
    for (const thing of [trick, closeUps, cuts, hero, genie, cavern]) thing.reset();
    actor.release(); shadows?.reset();
    sparkles.clear(); clock = heading = next = down = 0; now = TRICKS.order[0]; rest(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  const near = target => { // a tap on a thing far off brings the camera to it first
    const plan = GENIE_CLOSE_UPS[target.id]; if (!plan) return target;
    const close = closeUps.target(plan, target.onTap); return { ...target, onTap: close.onTap, cinematic: () => (film.playing || trick.active ? null : close.cinematic()) };
  };
  reset();
  mergeColoredParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, sun, { center: [.6, -.4], half: 8, intensity: .5, keep: node => !/cave|stone teeth/i.test(node.name) });
  return Object.assign(template.complete({ update, reset, music: MUSIC['hello-genie'], tapTargets: [
    { ...targetOf(hero), cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
      onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.aladdin.yaw; trick.start(); closeUps.block(TRICK_CINEMATICS[now].duration); } },
    ...[genie, ...cavern.targets].map(one => near(targetOf(one))),
  ].map(toTapTarget) }), { watch: film });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
