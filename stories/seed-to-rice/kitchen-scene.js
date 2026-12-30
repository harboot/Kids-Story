import { createKitchenFilm } from './kitchen-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { farmerPose } from './camera.js';
import { childView, createCharacter } from './cast.js';
import { createCrowd } from './crowd.js';
import { KITCHEN, createBubbles, createFriedRice, createKitchen, createSteamPictures, kitchenGround as roomGround } from './kitchen.js';
import { metadata } from './metadata.js';
import { arc, createInstances, lambert } from './props.js';
import { createSeeds } from './seeds.js';
import { addSky } from './sky.js';
import { createVillage } from './village.js';

// Scene 9, "Cooking the Rice": Mum and Shania wash the rice, a basket carries it to the pot,
// Pak Tani adds the water, the lid dances on the boiling pot and flies off in a cloud of
// steam. Every tap on him is the next surprise: the steam draws pictures over his head, he
// tosses fried rice higher and higher, and a bubble from the basin lifts him up. A tap on
// the pot cooks once more, with its own cinematic.
export const KITCHEN_LAYOUT = Object.freeze({
  hero: Object.freeze({ x: 0, z: 0, yaw: .12 }), pour: Object.freeze([KITCHEN.stove[0], KITCHEN.stove[1] + 1.02]),
  shania: Object.freeze({ x: -1.55, z: 1.05, yaw: .5 }), washing: Object.freeze([-2.72, -2.15]), mum: Object.freeze({ x: -1.95, z: -2.92, yaw: 0 }), grandpa: Object.freeze({ x: 5.3, z: -.9, yaw: -.75 }),
  eyes: Object.freeze({ eye: Object.freeze([-1.65, 1.36, 2.5]), look: Object.freeze([.3, 1.6, -1.6]) }), picture: Object.freeze([0, 3.75, -.7]),
});
const L = KITCHEN_LAYOUT;
export const KITCHEN_STEPS = Object.freeze({ wash: [.8, 4.1], hop: [4.4, 5.2], tip: [5.2, 5.8], rice: [5.6, 6.4], back: [6.5, 7.2], water: [6.6, 7.2], pour: [7, 8], away: [8, 8.5], lid: [8.4, 9.2], home: [8.7, 9.9], walk: [7.2, 9], dance: [9.4, 11.1], puff: 11.3, cheer: [11.9, 12.9], settle: 13.9 });
const S = KITCHEN_STEPS;
export const kitchenGround = (x, z) => ([L.mum, L.grandpa].some(one => Math.hypot(x - one.x, z - one.z) < .8) ? 2 : Math.hypot(x - L.shania.x, z - L.shania.z) < .8 ? 1.6 : roomGround(x, z));
export const KITCHEN_POSE = farmerPose([L.hero.x, L.hero.z], { orbitGround: kitchenGround, turnLimit: .85 });
export const KITCHEN_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 3.8, 3], angle: .3, distance: 13, height: 1.3 }, // the house, its chimney smoking
    { t: 2.4, look: [-2, 1.2, -2.1], angle: .15, distance: 4.4, height: 1.4 }, // washing the rice
    { t: 4.3, look: [-1.8, 1.2, -2.1], angle: .4, distance: 4, height: 1.4 },
    { t: 5.8, look: [1.1, 1.2, -1.9], angle: .95, distance: 3.9, height: 1.65 }, // into the pot
    { t: 7.8, look: [1.5, 1.2, -1.7], angle: .9, distance: 3.6, height: 1.65 },
    { t: 9.8, look: [1.4, 1.2, -1.9], angle: .45, distance: 3.9, height: 1 }, // the lid dances
    { t: 11.5, look: [1, 1.7, -1.6], angle: .3, distance: 5.2, height: .8 }, // puff
    { t: 13, look: [.1, 1.4, 0], angle: .1, distance: 5, height: 1.3 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['steam', 'toss', 'bubble']),
  steam: Object.freeze({ end: 8.6, call: [.1, 1.1], out: [.4, 1.9], fish: [3, 3.9], heart: [5, 5.9], gone: [7.2, 8.2], cheer: [5.9, 7] }),
  toss: Object.freeze({ end: 7.4, take: [.1, .6], throws: Object.freeze([Object.freeze([1.1, 1.2]), Object.freeze([2.8, 1.8]), Object.freeze([4.4, 2.5])]), put: [6, 6.5] }),
  bubble: Object.freeze({ end: 9, blow: [.2, 7.8], grow: [.9, 1.9], up: [2, 3.6], down: [5.7, 7.2], pop: 7.25, high: 1.35, wave: [3.2, 5.4], cheer: [7.4, 8.1] }) });
/** A tap on the rice pot. */
export const MACHINE = Object.freeze({ end: 8, lid: [.3, 1.1], sink: [.2, .9], fire: [.6, 5], dance: [1.4, 4.2], puff: 4.4, clap: [5, 6.8] });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  steam: view(8.8, { t: 1.8, look: [0, 2.6, -.4], angle: .15, distance: 6.4, height: -.3 }, { t: 6.6, look: [0, 2.6, -.4], angle: -.15, distance: 6.4, height: -.3 }),
  toss: view(7.6, { t: 1, look: [0, 1.7, .2], angle: -.3, distance: 4.8, height: .6 }, { t: 4.4, look: [0, 2.1, .2], angle: .2, distance: 5.4, height: .4 }, { t: 6, look: [0, 2.1, .2], angle: .2, distance: 5.4, height: .4 }),
  bubble: view(9.2, { t: 1.8, look: [0, 1.5, 0], angle: -.2, distance: 5.4, height: .8 }, { t: 3.8, look: [0, 2.5, 0], angle: .1, distance: 6, height: .1 }, { t: 5.6, look: [0, 2.5, 0], angle: .3, distance: 6, height: .1 }, { t: 7.4, look: [0, 1.5, 0], angle: .15, distance: 5.2, height: .9 }),
});
export const MACHINE_CINEMATIC = view(8.2, { t: 1.2, look: [1.4, 1.1, -1.9], angle: .4, distance: 3.8, height: 1.1 }, { t: 4, look: [1.5, 1.1, -1.9], angle: .6, distance: 3.6, height: .9 }, { t: 5, look: [1.1, 1.7, -1.7], angle: .35, distance: 5, height: .7 }, { t: 6.6, look: [1.1, 1.3, -1.7], angle: .3, distance: 4.4, height: 1.3 });
const DONE = Object.freeze({ rice: 1, water: 1, cooked: 1, fire: .35, dance: 0, steam: .55, lid: 0, puff: -1, bounce: 0 }), lerp = (a, b, k) => a + (b - a) * k, part = (t, window) => Math.max(0, Math.min(1, span(t, window))), mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

export function createKitchenScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'kitchen'), ...KITCHEN_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true }), { mesh, matte } = kit;
  setupSceneLighting(THREE, scene, { sky: 0xffe2b8, fog: [40, 112], fogColor: 0xffecd0, hemisphere: [0xfff0d8, 0xc89870, 2.4], sun: { color: 0xffe0a8, intensity: 1.9, position: [6, 9, 9] } });
  const sky = addSky(THREE, scene, { top: 0x6ab0e4, mid: 0xffd8a0, horizon: 0xffecc8, sun: { direction: [-.6, .3, -.7], color: 0xfff0b0, size: 6 } });
  const sound = createStorySound(audio), village = createVillage(THREE, scene, kit, { yard: 13 }), kitchen = createKitchen(THREE, scene, kit, { sound }), { cooker, wash } = kitchen;
  const person = who => createCharacter(THREE, scene, kit, who, { ...L[who === 'pak-tani' ? 'hero' : who], sound }), hero = person('pak-tani'), shania = person('shania'), mum = person('mum'), grandpa = person('grandpa'), crowd = [shania, mum, grandpa]; grandpa.object.position.y = -.3;
  { const chair = addGroup(THREE, scene, 'Chair', L.grandpa.x, 0, L.grandpa.z, L.grandpa.yaw), put = (tint, ...rest) => mesh(kit.box, matte(tint), ...rest, chair); put(0xc8905c, 0, .36, -.05, .7, .1, .66); put(0xe8553c, 0, .425, -.05, .6, .05, .56); put(0xc8905c, 0, .9, -.36, .7, .9, .08); for (const s of [-1, 1]) for (const z of [-.3, .2]) put(0x7a4c2a, s * .28, .16, z, .08, .32, .08); }
  // The basket that carries the washed rice, and the water jug.
  const basket = addGroup(THREE, scene, 'Rice basket'), load = mesh(kit.round, lambert(THREE, 0xffffff, { emissive: 0x505058 }), 0, .2, 0, .27, .11, .27, basket); load.name = 'Basket rice'; mesh(new THREE.CylinderGeometry(.32, .2, .26, 16, 1, true), lambert(THREE, 0xd8a45c, { side: THREE.DoubleSide }), 0, .13, 0, 1, 1, 1, basket); mesh(new THREE.CylinderGeometry(.2, .2, .03, 16), matte(0xb87c40), 0, .015, 0, 1, 1, 1, basket); mesh(new THREE.TorusGeometry(.32, .03, 6, 18).rotateX(Math.PI / 2), matte(0xe8553c), 0, .26, 0, 1, 1, 1, basket);
  const jug = addGroup(THREE, scene, 'Water jug'); jug.rotation.order = 'YXZ'; mesh(new THREE.CylinderGeometry(.17, .25, .3, 16, 1, true), lambert(THREE, 0x4a9ae0, { side: THREE.DoubleSide }), 0, .38, 0, 1, 1, 1, jug); mesh(kit.round, matte(0x4a9ae0), 0, .18, 0, .27, .2, .27, jug); mesh(new THREE.TorusGeometry(.175, .028, 6, 18).rotateX(Math.PI / 2), matte(0xfffaf0), 0, .53, 0, 1, 1, 1, jug); for (let i = 0; i < 6; i++) mesh(kit.round, matte(0xffffff), Math.sin(i * 1.047) * .265, .2, Math.cos(i * 1.047) * .265, .04, .05, .04, jug);
  const grains = createSeeds(THREE, scene, { count: 90, color: 0xffffff, emissive: 0x606068 }), drops = createInstances(THREE, scene, 'Poured water', new THREE.IcosahedronGeometry(.05, 1).scale(.8, 1.4, .8), lambert(THREE, 0x8adcf8, { emissive: 0x2a6a80 }), 60);
  const steam = createSteamPictures(THREE, scene, L.picture), pan = createFriedRice(THREE, scene, kit), bubbles = createBubbles(THREE, scene), sparkles = createSparkles(THREE, scene, { count: 56 });

  const [wx, wz] = L.washing, girlHome = createPathMover([[wx, 0, wz], [-2.95, 0, -.8], [L.shania.x, 0, L.shania.z]]), homeward = createPathMover([[L.pour[0], 0, L.pour[1]], [.9, 0, -.35], [L.hero.x, 0, L.hero.z]]);
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1, tint });
  let storyTime = 0, passed = () => false;
  const film = createKitchenFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(MACHINE.end, ...TRICKS.order.map(key => TRICKS[key].end)), { onEnd() { resetTravel(hero.travel); rest(); Object.assign(cooker, DONE); } });
  const ready = () => !film.playing && !trick.active && !hero.busy, together = createCrowd(crowd), { ask, join } = together, everybody = amount => { for (const one of crowd) ask(one, 'cheer', amount); };
  let next = 0, now = TRICKS.order[0], heading = 0, girlHeading = 0, time = 0, falling = 0, wet = 0, lift = 0;
  function rest() { steam.hide(); pan.hide(); bubbles.hide(); lift = 0; }
  function settled() { Object.assign(cooker, DONE); Object.assign(wash, { amount: 0, full: 0 }); falling = wet = 0; jug.visible = false; place(basket, COUNTER, 0); load.visible = false; rest(); }
  const COUNTER = Object.freeze([-1.2, KITCHEN.top + .02, -2.42]), place = (thing, at, size = 1) => { thing.position.set(...at); thing.scale.setScalar(Math.max(.001, size || 1)); };
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.hero.yaw; trick.start(); },
  };
  const machine = { cinematic: () => (ready() ? MACHINE_CINEMATIC : null), onTap() { if (!ready()) { sound('lid'); return; } now = 'machine'; heading = L.hero.yaw; trick.start(); } };

  /** The pot boils: lid on, dance, and at `puff` the lid jumps and glides back to the counter. */
  function boil(t, I) { const since = t - I.puff; cooker.lid = since < 0 ? part(t, I.lid) : 1 - part(since, [.4, 1.6]); cooker.dance = hold(t, I.dance, .2); cooker.puff = since; cooker.steam = Math.max(.6 * cooker.dance, DONE.steam * part(since, [.3, 1.6])); if (since > -.4) cooker.cooked = smooth(part(since, [-.4, .5])); cooker.bounce = hold(t, [I.puff + .5, I.puff + 1.8], .5); }

  function opening(t, dt) {
    const T = hero.travel, home = homeward.progress(smooth(part(t, S.home))), [x, , z] = home.position, want = t < 4 ? -2.5 : t < S.home[0] ? Math.PI : t < S.home[1] - .4 ? home.yaw : t < 11.6 ? 2.5 : L.hero.yaw; heading = t < .05 ? -2.5 : turnToward(heading, want, dt, 4);
    Object.assign(T, { weight: 1, x, z, yaw: heading, walk: hold(t, [S.home[0], S.home[1] - .35], .3), carry: hold(t, [-1, S.away[0] + .1], .5), clap: hold(t, [9.8, 10.9], .5), cheer: hold(t, S.cheer, .69) });
    // The jug in his arms, tipped over the pot.
    const k = smooth(part(t, S.water)) * (1 - smooth(part(t, S.away))), out = .52, high = 1 + .42 * k, size = 1 - smooth(part(t, S.away)); jug.visible = size > .01; place(jug, [T.x + Math.sin(heading) * out, high, T.z + Math.cos(heading) * out], size); jug.rotation.set(1.75 * k, heading, 0); wet = hold(t, S.pour, .2); cooker.water = part(t, [S.pour[0] + .3, S.pour[1]]);
    // Washed in the basin, carried by the basket, poured into the pot.
    wash.amount = hold(t, S.wash, .4); const lifted = part(t, [S.hop[0] - .5, S.hop[0]]), way = part(t, S.hop), away = part(t, S.back), from = [KITCHEN.basin[0], KITCHEN.top + .25, KITCHEN.basin[1]], over = [KITCHEN.stove[0] - .5, 1.5, KITCHEN.stove[1]]; wash.full = 1 - smooth(lifted);
    const rise = smooth(part(t, [S.hop[0] - .8, S.hop[0] - .1])), at = away > 0 ? mix(over, COUNTER, smooth(away)) : way > 0 ? mix(from, over, smooth(way)) : mix(COUNTER, from, rise); at[1] += arc(way, .5) + arc(away, .4) + (way > 0 ? 0 : arc(rise, .4)); place(basket, at); basket.rotation.z = -2 * smooth(part(t, S.tip)) * (1 - smooth(away)); load.visible = lifted > .02 && t < S.rice[1]; load.scale.set(.27 * Math.max(.02, lifted), .11 * lifted * (1 - .8 * part(t, S.rice)) + .001, .27 * Math.max(.02, lifted)); falling = hold(t, S.rice, .2); cooker.rice = part(t, [S.rice[0] + .3, S.rice[1]]);
    const path = girlHome.progress(smooth(part(t, S.walk))), [gx, , gz] = path.position; girlHeading = t < .05 ? 1.6 : turnToward(girlHeading, t < S.walk[0] ? 1.6 : t < S.walk[1] - .3 ? path.yaw : t < 12 ? 2.3 : L.shania.yaw, dt, 3.6);
    Object.assign(shania.travel, { weight: 1, x: gx, z: gz, yaw: girlHeading, walk: hold(t, [S.walk[0], S.walk[1] - .4], .3), carry: hold(t, S.wash, .5), nod: .5 * hold(t, S.wash, .5) }); Object.assign(mum.travel, { weight: 1, x: L.mum.x, z: L.mum.z, yaw: L.mum.yaw, carry: hold(t, S.wash, .5), nod: .5 * hold(t, S.wash, .5) });
    if (t < S.puff - .5) { cooker.lid = part(t, S.lid); cooker.dance = hold(t, S.dance, .2); cooker.steam = .6 * cooker.dance; cooker.fire = smooth(part(t, [8.2, 9.2])); cooker.puff = -1; } else { boil(t, S); cooker.fire = lerp(1, DONE.fire, smooth(part(t, [S.puff + .6, 13.4]))); }
    ask(shania, 'clap', hold(t, [4.6, 6.2], .6)); ask(mum, 'clap', hold(t, [5.8, 7], .6)); ask(grandpa, 'wave', hold(t, [.6, 2.2], .7)); ask(shania, 'clap', hold(t, [9.6, 10.9], .6)); ask(grandpa, 'clap', hold(t, [9.8, 11], .6)); everybody(hold(t, S.cheer, .6));
    if (passed(.1)) sound('morning');
    if (passed(S.wash[0] + .4) || passed(S.wash[0] + 2)) sound('wash');
    if (passed(S.hop[0])) sound('whoosh');
    if (passed(S.rice[0])) sound('whitepour');
    if (passed(S.pour[0])) sound('water');
    if (passed(S.walk[0] + .1) || passed(S.home[0] + .1)) sound('steps');
    if (passed(S.dance[0])) { sound('bubbling'); sound('lid'); }
    if (passed(S.puff)) { sound('puff'); sparkle(KITCHEN.stove[0], 1.8, KITCHEN.stove[1], 0xffe07a, 20); }
    if (passed(S.cheer[0])) sound('cheer');
  }

  function work(n, dt) {
    const T = hero.travel, I = now === 'machine' ? MACHINE : TRICKS[now], home = L.hero; let want = home.yaw;
    if (n >= I.end) { trick.stop(); return; }
    if (now === 'steam') {
      if (n < I.call[1]) want = 1.2;
      steam.show(part(n, I.out) * (1 - part(n, I.gone)), smooth(part(n, I.fish)) + smooth(part(n, I.heart)), n); cooker.steam = lerp(DONE.steam, 1, hold(n, [.2, 7], .6)); T.palm = hold(n, I.call, .5); T.brim = hold(n, [2.2, 4.4], .6); T.cheer = hold(n, I.cheer, .69); ask(shania, 'cheer', hold(n, [2, 3.6], .6)); ask(mum, 'clap', hold(n, [3.6, 5], .6)); ask(shania, 'clap', hold(n, [4, 5.2], .5)); everybody(hold(n, I.cheer, .6));
      if (trick.passed(I.out[0])) sound('puff');
      if (trick.passed(I.fish[0]) || trick.passed(I.heart[0])) sound('whoosh');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 3.4, 0, 0xffb0c0, 18); }
    } else if (now === 'toss') {
      const size = smooth(part(n, I.take)) * (1 - smooth(part(n, I.put))); let up = 0; for (const [start] of I.throws) up += .22 * hold(n, [start - .1, start + .1], .22); T.carry = hold(n, [I.take[0], I.put[0]], .5); T.cheer = hold(n, [6.5, 6.75], .5); pan.show(size, n, I.throws, [home.x + Math.sin(heading) * .62, 1.14 + up, home.z + Math.cos(heading) * .62], heading);
      ask(shania, 'cheer', hold(n, [4.6, 5.8], .6)); ask(shania, 'clap', hold(n, [1.4, 3.6], .6)); ask(mum, 'clap', hold(n, [3, 5.6], .6)); ask(grandpa, 'clap', hold(n, [3, 5.6], .6)); everybody(hold(n, [6.2, 6.9], .5));
      for (const [start] of I.throws) { if (trick.passed(start)) sound('whoosh'); if (trick.passed(start + 1.2)) sound('sizzle'); }
      if (trick.passed(6.2)) { sound('cheer'); sparkle(0, 2.2, .4, 0xffe07a); }
    } else if (now === 'bubble') {
      lift = I.high * smooth(part(n, I.up)) * (1 - smooth(part(n, I.down))); const big = smooth(part(n, I.grow)) * (n < I.pop ? 1 : 0); bubbles.show(hold(n, I.blow, .8), n, big, [home.x, 1.2 + lift, home.z]); wash.amount = .8 * hold(n, I.blow, .6); T.wave = hold(n, I.wave, .7); T.cheer = hold(n, I.cheer, .6); want = home.yaw + .5 * hold(n, [2.4, 6.4], 1) * Math.sin((n - 2.4) * .9);
      ask(shania, 'wave', hold(n, [3.4, 5.4], .7)); ask(mum, 'cheer', hold(n, [2.4, 4], .6)); ask(grandpa, 'wave', hold(n, [3.6, 5.6], .7)); everybody(hold(n, I.cheer, .6));
      if (trick.passed(.3) || trick.passed(4.4)) sound('bubbles');
      if (trick.passed(I.up[0])) sound('rainbow');
      if (trick.passed(I.pop)) { sound('pop'); for (const s of [-1, 1]) sparkle(s * .8, 1.4, .3, 0xa8e8ff, 14); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else {
      if (n < I.end - 1.2) want = 1.9;
      if (n < I.puff - .4) { cooker.cooked = 1 - smooth(part(n, I.sink)); cooker.lid = part(n, I.lid); cooker.dance = hold(n, I.dance, .2); cooker.steam = Math.max(DONE.steam * (1 - part(n, I.sink)), .6 * cooker.dance); cooker.puff = -1; } else boil(n, I);
      cooker.fire = lerp(DONE.fire, 1, hold(n, I.fire, .6)); T.clap = hold(n, I.clap, .6); ask(shania, 'cheer', hold(n, [I.puff + .1, I.puff + 1.4], .5)); ask(mum, 'cheer', hold(n, [I.puff + .2, I.puff + 1.6], .5)); ask(shania, 'clap', hold(n, [2, 3.8], .5)); ask(grandpa, 'clap', hold(n, I.clap, .6));
      if (trick.passed(I.lid[1])) sound('ding');
      if (trick.passed(I.dance[0])) { sound('bubbling'); sound('lid'); }
      if (trick.passed(I.puff)) { sound('puff'); sparkle(KITCHEN.stove[0], 1.8, KITCHEN.stove[1], 0xffe07a, 20); }
      if (trick.passed(I.clap[0])) sound('cheer');
    }
    heading = turnToward(heading, want, dt, 3); Object.assign(T, { weight: 1, x: home.x, z: home.z, yaw: heading });
  }

  /** Water from the jug's mouth down into the pot. */
  function stream() {
    drops.mesh.visible = wet > .01; if (!drops.mesh.visible) return;
    const a = jug.rotation.x, yaw = jug.rotation.y, { x, y, z } = jug.position, from = [x + Math.sin(yaw) * Math.sin(a) * .54, y + Math.cos(a) * .54, z + Math.cos(yaw) * Math.sin(a) * .54], to = [KITCHEN.stove[0], .62, KITCHEN.stove[1]];
    for (let i = 0; i < 60; i++) { const u = (time * 1.6 + i / 60) % 1; drops.put(i, [lerp(from[0], to[0], u) + .03 * Math.sin(i * 2.4), lerp(from[1], to[1], u * u), lerp(from[2], to[2], u) + .03 * Math.cos(i * 2.4)], wet); }
  }
  function update(dt) {
    const frame = dt > 0 ? dt : 0, t = storyTime; time += frame;
    if (film.playing) opening(t, frame); else { const n = trick.update(frame); if (trick.active) work(n, frame); else wash.amount = 0; }
    passed = () => false;
    join(frame); grandpa.travel.sit = 1;
    for (const thing of [hero, ...crowd, kitchen, village, sky, sparkles]) thing.update(frame);
    hero.object.position.y = lift; stream();
    const tip = basket.rotation.z, { x, y, z } = basket.position; grains.pour(falling, [x - Math.sin(tip) * .26, y + Math.cos(tip) * .26, z], [KITCHEN.stove[0], .6, KITCHEN.stove[1]], time);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ trick, hero, ...crowd, together, kitchen, village, sky]) thing.reset();
    sparkles.clear(); next = heading = girlHeading = time = falling = wet = 0; now = TRICKS.order[0]; basket.rotation.set(0, 0, 0); rest(); grains.hide(); if (!film.playing) settled(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { humanView: childView(shania, L.eyes), ...template.complete({ update, reset, music: MUSIC.kitchen, tapTargets: [
    { ...targetOf(hero), cinematic: story.cinematic, onTap: story.onTap }, { id: 'cooker', object: cooker.object, hit: kitchen.cookerHit, ...machine }, ...[...crowd, ...kitchen.targets].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
