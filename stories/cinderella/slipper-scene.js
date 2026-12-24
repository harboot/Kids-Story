import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createCat, createMice } from './animals.js';
import { createStorySound } from './audio.js';
import { cinderellaPose } from './camera.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { PARLOUR, createParlour, parlourGround } from './parlour.js';
import { HOLD, createPerson } from './people.js';
import { TAU, arc, lerp } from './props.js';
import { addSky } from './sky.js';
import { createSlipper } from './slipper.js';

// Scene 9, "The Slipper Fits": the prince has come to the house with the glass slipper. It is
// too short for Prunella and too tight for Marigold, and twice it pops off. It fits Cinderella,
// who takes the other one out of her pocket. Every tap on her is the next of three wonders:
// the slippers dance by themselves, the mice drive a slipper as a sleigh, and for one more
// waltz she wears the ball gown.
const FACING = Object.freeze([-.93, .32]), LENGTH = Math.hypot(...FACING), HOME = Object.freeze([0, .3]), C = PARLOUR.chair, DIR = Object.freeze([Math.sin(C.yaw), Math.cos(C.yaw)]);
const before = r => Object.freeze([C.x + DIR[0] * r, C.z + DIR[1] * r]); // a spot in front of the chair
export const SLIPPER_LAYOUT = Object.freeze({
  cinderella: Object.freeze({ x: HOME[0], z: HOME[1], yaw: .12 }), prince: Object.freeze({ x: HOME[0] - FACING[0] / LENGTH * HOLD, z: HOME[1] - FACING[1] / LENGTH * HOLD, yaw: Math.atan2(...FACING) }), herald: Object.freeze({ x: 2.7, z: -5.5, yaw: -.35 }),
  stepmother: Object.freeze({ x: -4.4, z: -3.7, yaw: .9 }), prunella: Object.freeze({ x: -5.4, z: -2.4, yaw: 1.15 }), marigold: Object.freeze({ x: -3.2, z: -4.8, yaw: .65 }), cat: Object.freeze({ x: 5.6, z: -2.2, yaw: .2 }), waiting: Object.freeze([-2.5, .5]), kneeling: before(1.62), front: before(.85),
});
const L = SLIPPER_LAYOUT, FAMILY = ['stepmother', 'prunella', 'marigold'];
export const SLIPPER_STEPS = Object.freeze({ fanfare: [.05, 1.3], first: [1.3, 3.4], leave: [3.6, 4.2], away: [4.1, 6.8], come: [2.9, 4.5], sit: [4.5, 5], second: [5.1, 7], rise: [7.1, 7.7], back: [7.7, 10], no: [7.4, 8.8], walk: [7.5, 9], seat: [9, 9.5], fit: [9.5, 10.2], pocket: [10.7, 12], stand: [11.7, 12.2], home: [12.1, 13.2], settle: 13.8 });
const S = SLIPPER_STEPS;
export const slipperGround = (x, z) => ([...FAMILY, 'herald'].some(who => Math.hypot(x - L[who].x, z - L[who].z) < .75) ? 2 : Math.hypot(x - L.prince.x, z - L.prince.z) < .6 ? 2.35 : parlourGround(x, z));
export const SLIPPER_POSE = cinderellaPose(HOME, { orbitGround: slipperGround });
export const SLIPPER_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [2.1, 1.6, -4.6], angle: .1, distance: 4.4, height: .5 }, // a visitor from the palace
    { t: 1.8, look: [1.05, 1, -1.5], angle: -.45, distance: 3.9, height: .9 }, // Prunella: too short
    { t: 3.7, look: [.9, 1.3, -1.6], angle: -.4, distance: 4.5, height: .9 },
    { t: 5.4, look: [1.05, 1, -1.5], angle: -.5, distance: 3.9, height: .8 }, // Marigold: too tight
    { t: 7.3, look: [.3, 1.4, -1.4], angle: -.2, distance: 5, height: 1 },
    { t: 8.6, look: [-.1, 1.3, -.8], angle: -.1, distance: 5, height: 1 }, // may I try?
    { t: 9.9, look: [1, .9, -1.5], angle: -.55, distance: 3.6, height: .7 }, // it fits
    { t: 11.2, look: [1, 1.4, -1.5], angle: -.4, distance: 4, height: .6 }, // and here is the other one
  ],
});
/** Her wonders, in the order the taps play them. */
export const WONDERS = Object.freeze({ order: Object.freeze(['tap', 'sleigh', 'memory']),
  tap: Object.freeze({ end: 9, out: [.3, 1.1], ring: [1.1, 7.2], back: [7.2, 8.2] }),
  sleigh: Object.freeze({ end: 9.4, grow: [.3, 1.3], ring: [1.7, 7.4], shrink: [7.6, 8.4] }),
  memory: Object.freeze({ end: 9.8, change: 1.3, dance: [1.5, 7.3], restore: 7.9, thanks: [8, 9] }),
});
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  tap: view(9.2, { t: 1.4, look: [0, .9, .4], angle: .1, distance: 4.8, height: 1.5 }, { t: 4.4, look: [0, .8, .3], angle: -.15, distance: 4.9, height: 1.8 }, { t: 7.4, look: [0, 1, .3], angle: .1, distance: 4.6, height: 1.3 }),
  sleigh: view(9.6, { t: 1.5, look: [0, .9, .4], angle: .1, distance: 5, height: 1.7 }, { t: 5, look: [0, .8, .3], angle: -.12, distance: 5.2, height: 2 }, { t: 7.8, look: [0, 1.1, .3], angle: .1, distance: 4.7, height: 1.3 }),
  memory: view(10, { t: 1.5, look: [.2, 1.4, .2], angle: .12, distance: 5.2, height: 1.2 }, { t: 4.6, look: [.3, 1.4, -.1], angle: -.2, distance: 5.6, height: 1.5 }, { t: 8.2, look: [.3, 1.3, .1], angle: .1, distance: 4.9, height: 1.2 }),
});

export function createSlipperScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'slipper'), ...SLIPPER_POSE, renderScene: scene, intro: SLIPPER_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xbfe4f6, fog: [45, 120], fogColor: 0xd8ecf0, hemisphere: [0xfff6e4, 0xb48a6c, 2.3], sun: { color: 0xffecc4, intensity: 1.6, position: [-4, 8, 9] } });
  const sky = addSky(THREE, scene, { top: 0x5aa8e0, mid: 0x9cd0f0, horizon: 0xe4f4f8, cloud: 0xffffff, shade: 0x9aa4ac });
  const sound = createStorySound(audio), room = createParlour(THREE, scene, kit, { sound }), person = (who, home = L[who], options = {}) => createPerson(THREE, scene, kit, who, { ...home, sound, ...options });
  const heroine = person('cinderella', L.cinderella, { broom: false }), ball = person('ball', L.cinderella), prince = person('prince'), herald = person('herald'), family = FAMILY.map(who => person(who)), [stepmother, prunella, marigold] = family, people = [heroine, ball, prince, herald, ...family], both = [heroine, ball];
  const mice = createMice(THREE, scene, kit, { sound }), cat = createCat(THREE, scene, kit, { ...L.cat, sound }), sparkles = createSparkles(THREE, scene, { count: 130, fog: false });
  prunella.joint('leftAnkle').scale.set(1, 1, 1.5); marigold.joint('leftAnkle').scale.set(1.5, 1.2, 1.1); // the slipper has no chance
  // The prince's slipper, the one from her pocket, and the pair on her feet.
  const loose = ['Glass slipper from the stairs', 'Slipper from her pocket'].map(name => { const one = addGroup(THREE, scene, name); createSlipper(THREE, kit, one, 1.5); return one; }), [found, kept] = loose;
  const worn = ['leftAnkle', 'rightAnkle'].map(name => { const joint = heroine.joint(name), k = heroine.height / 1.82, one = createSlipper(THREE, kit, joint, k * 1.12); one.name = 'Worn slipper'; one.position.set(0, -.085 * k, .045 * k); return one; });
  const hips = one => { one.object.updateWorldMatrix(true, true); return one.joint('hips').getWorldPosition(new THREE.Vector3()).y; }, drops = new Map([heroine, prunella, marigold].map(one => [one, C.seat + .1 - hips(one)]));

  const home = L.cinderella, middle = [(home.x + L.prince.x) / 2, (home.z + L.prince.z) / 2];
  const near = (x, z) => i => { const a = -1.9 + i * .36, r = 1.05 + .16 * (i % 2); return { x: x + Math.sin(a) * r, z: z + Math.cos(a) * r, yaw: a + Math.PI }; }, atFeet = i => { const a = -.95 + i * .22, r = 1.2 + .16 * (i % 2); return { x: home.x + Math.sin(a) * r, z: home.z + Math.cos(a) * r, yaw: a + Math.PI }; };
  const hand = new THREE.Vector3(), foot = new THREE.Vector3(), point = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, options) => sparkles.emit(Object.assign(point, { x, y, z }), options), spot = (one, name, into) => { const joint = one.joint(name); joint.updateWorldMatrix(true, false); return joint.getWorldPosition(into); };
  const place = (x, z, angle) => { for (const [one, s] of [[heroine, .5], [ball, .5], [prince, -.5]]) Object.assign(one.travel, { weight: 1, x: x + Math.sin(angle) * HOLD * s, z: z + Math.cos(angle) * HOLD * s }); };
  const headings = { her: home.yaw, his: L.prince.yaw, prunella: C.yaw, marigold: L.marigold.yaw }, turn = (who, want, dt, speed = 3.6) => (headings[who] = turnToward(headings[who], want, dt, speed)), face = (her, his) => { headings.her = heroine.travel.yaw = ball.travel.yaw = her; headings.his = prince.travel.yaw = his; };
  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !heroine.busy || reducedMotion(), onSettle() { rest(); } });
  const longest = Math.max(...WONDERS.order.map(name => WONDERS[name].end)), wonder = createActionClock(longest, { onEnd() { rest(); } });
  let next = 0, now = WONDERS.order[0], time = 0, trail = 0;
  const ready = () => clock.settled && !wonder.active && !heroine.busy;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() {
      if (!ready()) { sound('hello'); return; } // she is in the middle of something: a friendly answer
      now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; headings.her = home.yaw; headings.his = L.prince.yaw; wonder.start();
    },
  };
  const dressed = gown => { ball.object.visible = gown; heroine.object.visible = !gown; }, wear = (left, right) => { worn[0].visible = left; worn[1].visible = right; };

  /** Everybody as they are during play: she wears both slippers, the prince beside her. */
  function rest() {
    for (const one of people) { resetTravel(one.travel); one.object.position.y = 0; } dressed(false); wear(true, true); for (const one of loose) { one.visible = false; one.scale.setScalar(1); }
    prunella.travel.fan = .7; stepmother.travel.hips = .8; mice.eat = mice.dance = mice.cheer = 0; mice.speed = 3.4; mice.go(atFeet);
  }
  /** Puts someone between the spot in front of the chair (0) and its seat (1). */
  const seatAt = (one, k, [fx, fz]) => { Object.assign(one.travel, { weight: 1, x: lerp(fx, C.x + DIR[0] * .08, k), z: lerp(fz, C.z + DIR[1] * .08, k), ride: k }); one.object.position.y = drops.get(one) * k; };
  /** A walk through `points` at progress k (0..1): [x, z, yaw]. */
  const along = (points, k) => { const n = points.length - 1, i = Math.min(n - 1, Math.floor(k * n)), u = k * n - i, [a, b] = [points[i], points[i + 1]]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[0] - a[0], b[1] - a[1])]; };
  const at = who => [L[who].x, L[who].z], from = Object.freeze({ prunella: [L.front, [-1.2, -.6], [-3.4, -1.2], at('prunella')], marigold: [at('marigold'), [-1.4, -3.1], [-.4, -1.7], L.front], marigoldBack: [L.front, [-.4, -1.9], [-1.6, -3.2], at('marigold')] });

  function opening(t, dt) {
    const H = heroine.travel, Pr = prunella.travel, M = marigold.travel, P = prince.travel;
    herald.travel.trumpet = hold(t, S.fanfare, .5); herald.travel.wave = hold(t, [10.4, 12], .7);
    // Prunella sits already and pushes; then she stamps away.
    const p = 1 - smooth(span(t, S.leave)), pw = smooth(span(t, S.away)), [px, pz, pyaw] = along(from.prunella, Math.min(.9999, Math.max(0, pw))); seatAt(prunella, p, p > 0 ? L.front : [px, pz]);
    Object.assign(Pr, { yaw: t < .05 ? (headings.prunella = C.yaw) : turn('prunella', t < S.away[0] ? C.yaw : t < S.away[1] - .2 ? pyaw : L.prunella.yaw, dt), walk: hold(t, [S.away[0], S.away[1] - .4], .3), fan: .7 * hold(t, [S.away[1], 20], .7), gasp: Math.max(hold(t, [3.2, 3.8], .5), hold(t, [10, 12.4], .7)), point: hold(t, [1.6, 2.9], .6) });
    // Marigold runs to the chair, tugs, and has to give up too.
    const comes = smooth(span(t, S.come)), goes = smooth(span(t, S.back)), m = smooth(span(t, S.sit)) * (1 - smooth(span(t, S.rise))), [mx, mz, myaw] = goes > 0 ? along(from.marigoldBack, Math.min(.9999, goes)) : along(from.marigold, Math.min(.9999, Math.max(0, comes))); seatAt(marigold, m, [mx, mz]);
    Object.assign(M, { yaw: t < .05 ? (headings.marigold = L.marigold.yaw) : turn('marigold', t < S.come[0] ? L.marigold.yaw : t < S.come[1] - .4 ? myaw : t < S.back[0] ? C.yaw : t < S.back[1] - .2 ? myaw : L.marigold.yaw, dt, 4.4), walk: Math.max(hold(t, [S.come[0], S.come[1] - .3], .3), hold(t, [S.back[0], S.back[1] - .4], .3)), hop: .5 * hold(t, [1.6, 2.6], .4), point: hold(t, [5.3, 6.3], .6), gasp: Math.max(hold(t, [6.8, 7.3], .5), hold(t, [10.1, 12.4], .7)) });
    // Cinderella waits by the side, is called, sits down, and stands up as the one he looked for.
    const w = smooth(span(t, S.walk)), s = smooth(span(t, S.seat)) * (1 - smooth(span(t, S.stand))), h = smooth(span(t, S.home)), [wx, wz] = L.waiting, [fx, fz] = L.front, there = h > 0 ? [lerp(fx, home.x, h) - .35 * Math.sin(Math.PI * h), lerp(fz, home.z, h)] : [lerp(wx, fx, w) + .15 * Math.sin(Math.PI * w), lerp(wz, fz, w)]; seatAt(heroine, s, there);
    const pocket = hold(t, S.pocket, .5); Object.assign(H, { yaw: t < .05 ? (headings.her = 1.7) : turn('her', t < S.walk[0] ? 1.7 : t < S.walk[1] - .5 ? Math.atan2(fx - wx, fz - wz) : t < S.home[0] ? C.yaw : t < S.home[1] - .45 ? Math.atan2(home.x - fx, home.z - fz) : home.yaw, dt, 3.4), walk: Math.max(hold(t, [S.walk[0], S.walk[1] - .35], .3), .8 * hold(t, [S.home[0], S.home[1] - .35], .3)), show: pocket, laugh: .7 * hold(t, [10.2, 11.4], .5), curtsy: hold(t, [6.9, 7.5], .4) });
    // The prince kneels at the chair; at the end he stands beside her.
    const up = smooth(span(t, [12.2, 13.1])), kneel = 1 - smooth(span(t, [11.6, 12.3])); Object.assign(P, { weight: 1, x: lerp(L.kneeling[0], L.prince.x, up), z: lerp(L.kneeling[1], L.prince.z, up), yaw: t < .05 ? (headings.his = C.yaw + Math.PI) : turn('his', t < 11.9 ? C.yaw + Math.PI + (t > 7.4 && t < 8.7 ? .75 : 0) : L.prince.yaw, dt, 2.6), kneel, offer: .9 * kneel });
    Object.assign(stepmother.travel, { hips: Math.max(.8 * (1 - hold(t, [S.no[0] - .4, S.no[1]], .5) - hold(t, [9.9, 12.6], .5)), 0), wag: hold(t, S.no, .6), gasp: hold(t, [10.1, 12.4], .7) });
    wear(t > S.fit[1], t > S.pocket[1] + .3); found.visible = t <= S.fit[1]; kept.visible = t > S.pocket[0] && t <= S.pocket[1] + .3;
    mice.speed = 3.4; mice.go(t < S.walk[0] ? near(wx, wz) : t < S.home[0] ? near(fx - .3, fz + .1) : atFeet); mice.cheer = hold(t, [S.fit[1], 12], .4);
    if (clock.passed(.05)) sound('fanfare');
    if (clock.passed(1.9) || clock.passed(5.6)) sound('squeeze');
    if (clock.passed(S.first[1]) || clock.passed(S.second[1])) sound('pop');
    if (clock.passed(3.8)) sound('hmph');
    if (clock.passed(4.6)) sound('flop');
    if (clock.passed(S.no[0])) sound('no');
    if (clock.passed(S.walk[0] + .4)) sound('steps');
    if (clock.passed(S.fit[1])) { sound('fits'); sparkle(L.front[0], .3, L.front[1], { amount: 40, sphere: 1.6, size: .15, tint: 0xc8f0ff }); }
    if (clock.passed(S.pocket[0] + .3)) sound('glass');
    if (clock.passed(S.pocket[0] + .6)) sparkle(L.front[0] - .2, 1.35, L.front[1], { amount: 20, spread: .6, size: .12, tint: 0xfff0b0 });
    if (clock.passed(12.2)) sound('hooray');
  }

  /** Where the prince's slipper is in the opening: in his hand, on a foot, or in the air. */
  function carry(t) {
    spot(prince, 'leftWrist', hand); const yaw = prince.object.rotation.y; hand.x += .12 * Math.sin(yaw); hand.y += .05; hand.z += .12 * Math.cos(yaw); found.position.copy(hand); found.rotation.set(0, C.yaw, 0);
    for (const [one, [on, off], fits] of [[prunella, S.first], [marigold, S.second], [heroine, S.fit, true]]) {
      if (t < on || t > off + .75) continue; const k = smooth(span(t, [on, on + .55])), fly = fits ? 0 : Math.max(0, Math.min(1, span(t, [off, off + .7]))), push = fits ? 0 : .05 * Math.sin((t - on) * 11) * k * (1 - fly); spot(one, 'leftAnkle', foot); foot.x += DIR[0] * (fits ? .05 : .2 + push); foot.y += fits ? -.05 : .02; foot.z += DIR[1] * (fits ? .05 : .2 + push);
      const on2 = k * (1 - smooth(fly)); found.position.lerpVectors(hand, foot, on2); found.position.y += arc(fly, 1.5); found.rotation.set(-TAU * fly, C.yaw, (fits ? 0 : .2) * Math.sin((t - on) * 9) * k * (1 - fly));
    }
    if (kept.visible) { spot(heroine, 'rightWrist', hand); const y = heroine.object.rotation.y; kept.position.set(hand.x + .1 * Math.sin(y), hand.y + .12, hand.z + .1 * Math.cos(y)); kept.rotation.set(0, y + .9, 0); kept.scale.setScalar(Math.max(.02, hold(t, [S.pocket[0], S.pocket[1] - .1], .4))); }
  }

  function work(n, dt) {
    const H = heroine.travel, P = prince.travel, W = WONDERS[now]; let want = home.yaw;
    if (n >= W.end) { wonder.stop(); return; }
    if (now !== 'memory') place(middle[0], middle[1], L.prince.yaw);
    if (now === 'tap') { // the slippers slip off and dance a step dance round her
      const out = smooth(span(n, W.out)) * (1 - smooth(span(n, W.back))), away = n > W.out[0] && n < W.back[1], turned = TAU * smooth(span(n, W.ring)), beat = n * 5.2; wear(!away, !away);
      loose.forEach((one, i) => { one.visible = away; const s = i ? 1 : -1, a = home.yaw + turned, r = 1.25 * out, side = .16 * s, hop = Math.max(0, Math.sin(beat + (i ? Math.PI : 0))) * out; one.position.set(home.x + Math.sin(a) * r + Math.cos(a) * side, .09 + .34 * hop, home.z + Math.cos(a) * r - Math.sin(a) * side); one.rotation.set(-.4 * hop, a + .5 * s * Math.sin(beat * .5) * out, 0); one.scale.setScalar(1 + .25 * out); });
      H.clap = hold(n, [1.6, 6.4], .7); H.gasp = hold(n, [.3, 1], .5); P.clap = hold(n, [2.2, 6.6], .7); mice.dance = hold(n, [1.2, 7], .5); marigold.travel.hop = .8 * hold(n, [2.4, 6.4], .5); prunella.travel.fan = .7;
      for (let i = 0; i < 10; i++) if (wonder.passed(1.3 + i * .6)) { sound('tapping'); sparkle(found.position.x, .15, found.position.z, { amount: 6, spread: .4, size: .1, tint: 0xc8f0ff }); }
      if (wonder.passed(W.back[1])) sound('curtsy');
    } else if (now === 'sleigh') { // four mice in front, one on board
      const k = smooth(span(n, W.ring)), a = .55 + TAU * k, r = 1.95, big = smooth(span(n, W.grow)) * (1 - smooth(span(n, W.shrink))), x = home.x + Math.sin(a) * r, z = home.z + Math.cos(a) * r; found.visible = big > .01; found.position.set(x, .07 + .16 * big + .03 * Math.sin(n * 13) * hold(n, W.ring, .3), z); found.rotation.set(0, a + Math.PI / 2, 0); found.scale.setScalar(Math.max(.02, 2.5 * big));
      const aboard = n > W.grow[1] - .1 && n < W.shrink[0]; mice.speed = 6; if (n < W.shrink[0]) mice.go(i => { if (i === 5) return aboard ? { x: x - .1 * Math.cos(a), y: .34, z: z + .1 * Math.sin(a), yaw: a + Math.PI / 2 } : { x: x + .5, z: z + .4, yaw: a }; const row = i === 4 ? 2 : i >> 1, b = a + .36 + row * .2, q = r + (i === 4 ? 0 : i % 2 ? .15 : -.15); return { x: home.x + Math.sin(b) * q, z: home.z + Math.cos(b) * q, yaw: b + Math.PI / 2 }; }); else { mice.speed = 3.6; mice.go(atFeet); }
      want = home.yaw + .4 * Math.sin(a) * hold(n, W.ring, .6); H.laugh = hold(n, [2, 6.6], .7); H.wave = hold(n, [3, 5.6], .8); P.laugh = hold(n, [3, 6], .7); stepmother.travel.gasp = hold(n, [2.2, 5], .7); marigold.travel.laugh = hold(n, [3, 6], .7); prunella.travel.fan = .7;
      if (wonder.passed(W.grow[0])) { sound('grow'); sparkle(x, .3, z, { amount: 24, sphere: 1.3, size: .13, tint: 0xc8f0ff }); }
      if (wonder.passed(W.ring[0]) || wonder.passed(4.4)) sound('sleigh');
      if (wonder.passed(W.shrink[0])) sound('squeak');
    } else { // for one more waltz she wears the gown
      const turned = smooth(span(n, W.dance)), base = L.prince.yaw, way = turned * TAU, dancing = n >= W.dance[0] && n < W.dance[1], held = hold(n, [.7, W.dance[1] - .1], .6), a = base + 2 * TAU * turned; place(middle[0] - .8 * Math.sin(way), middle[1] + .45 * (1 - Math.cos(way)), a); dressed(n > W.change && n < W.restore);
      if (dancing) face(a + Math.PI, a); else { want = n > W.thanks[1] - .3 ? home.yaw : base + Math.PI; }
      for (const one of both) Object.assign(one.travel, { waltz: held, curtsy: hold(n, W.thanks, .4) }); P.lead = held; P.bow = hold(n, W.thanks, .4); mice.dance = hold(n, [1.6, 7], .5); for (const one of family) one.travel.gasp = hold(n, [1.4, 3.6], .7); prunella.travel.fan = 0; herald.travel.trumpet = hold(n, [4.4, 6], .6);
      if (n > .3 && n < W.change + .3 || n > W.restore - .7 && n < W.restore + .1) { trail += dt * 44; while (trail >= 1) { trail -= 1; const b = n * 7 + trail * 2, [cx, cz] = [H.x, H.z]; sparkle(cx + Math.sin(b), .2 + 1.9 * ((n * .9 + trail * .3) % 1), cz + Math.cos(b), { amount: 2, spread: .25, speed: .3, size: .13, life: .9, tint: 0xffe08a }); } }
      if (wonder.passed(.3)) sound('spin');
      if (wonder.passed(W.change)) { sound('gown'); sparkle(H.x, 1.1, H.z, { amount: 44, sphere: 2, size: .16, tint: 0xfff0b0 }); }
      if (wonder.passed(W.dance[0] + .6) || wonder.passed(4.6)) sound('waltz');
      if (wonder.passed(W.restore)) sparkle(H.x, 1.1, H.z, { amount: 34, sphere: 1.8, size: .15, tint: 0xfff0b0 });
      if (wonder.passed(W.thanks[0])) sound('applause');
      if (dancing) return;
    }
    face(turnToward(headings.her, want, dt, 3.6), turnToward(headings.his, L.prince.yaw, dt, 2.6));
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step), playing = clock.settled; time += step;
    if (!playing) opening(t, step);
    else { const n = wonder.update(step); if (wonder.active) work(n, step); }
    for (const thing of [...people, mice, cat, room, sky, sparkles]) thing.update(step);
    if (!playing) carry(t);
  }
  function reset() {
    for (const thing of [clock, wonder, ...people, cat, room, sky]) thing.reset();
    sparkles.clear(); next = time = trail = 0; now = WONDERS.order[0]; Object.assign(headings, { her: home.yaw, his: L.prince.yaw, prunella: C.yaw, marigold: L.marigold.yaw }); rest(); mice.reset(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.slipper, tapTargets: [
    { ...targetOf(heroine), id: 'cinderella', cinematic: story.cinematic, onTap: story.onTap },
    ...[prince, herald, ...family, mice, cat, ...room.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
