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
import { createCat, createMice } from './animals.js';
import { createStorySound } from './audio.js';
import { createPart, playCues, withCloseUps } from './blocking.js';
import { cinderellaPose } from './camera.js';
import { SLIPPER_FILM as F, SLIPPER_STEPS as S, createSlipperFilm } from './slipper-watch.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { PARLOUR, SPOTS, createParlour, parlourGround } from './parlour.js';
import { HOLD, createPerson } from './people.js';
import { TAU, arc, lerp } from './props.js';
import { addSky } from './sky.js';
import { createSlipper } from './slipper.js';

// Scene 9, "The Slipper Fits": the prince has come to the house with the glass slipper. It is
// too short for Prunella and too tight for Marigold, and twice it pops off. It fits Cinderella,
// who takes the other one out of her pocket (the film is in slipper-watch.js). Every tap on her is the next of three wonders:
// the slippers dance by themselves, the mice drive a slipper as a sleigh, and for one more
// waltz she wears the ball gown.
const FACING = Object.freeze([-.93, .32]), LENGTH = Math.hypot(...FACING), HOME = Object.freeze([0, .3]), C = PARLOUR.chair, DIR = Object.freeze([Math.sin(C.yaw), Math.cos(C.yaw)]);
const before = r => Object.freeze([C.x + DIR[0] * r, C.z + DIR[1] * r]); // a spot in front of the chair
export const SLIPPER_LAYOUT = Object.freeze({
  cinderella: Object.freeze({ x: HOME[0], z: HOME[1], yaw: .12 }), prince: Object.freeze({ x: HOME[0] - FACING[0] / LENGTH * HOLD, z: HOME[1] - FACING[1] / LENGTH * HOLD, yaw: Math.atan2(...FACING) }), herald: Object.freeze({ x: 2.7, z: -5.5, yaw: -.35 }),
  stepmother: Object.freeze({ x: -4.4, z: -3.7, yaw: .9 }), prunella: Object.freeze({ x: -5.4, z: -2.4, yaw: 1.15 }), marigold: Object.freeze({ x: -3.2, z: -4.8, yaw: .65 }), cat: Object.freeze({ x: 5.6, z: -2.2, yaw: .2 }), waiting: Object.freeze([-2.5, .5]), kneeling: before(1.62), front: before(.85),
});
const L = SLIPPER_LAYOUT, FAMILY = ['stepmother', 'prunella', 'marigold'];
export const slipperGround = (x, z) => ([...FAMILY, 'herald'].some(who => Math.hypot(x - L[who].x, z - L[who].z) < .75) ? 2 : Math.hypot(x - L.prince.x, z - L.prince.z) < .6 ? 2.35 : parlourGround(x, z));
export const SLIPPER_POSE = cinderellaPose(HOME, { orbitGround: slipperGround });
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
/** Close-ups of what is small or far away; the camera looks from the middle of the room. */
const near = (look, angle, distance, height, more) => closeUpPlan({ look, angle, distance, height, from: SLIPPER_POSE, ...more }), wall = (id, y, distance, height, side = 0) => { const [x, z] = SPOTS[id]; return near([x, y, z], Math.atan2(-x, -z) + side, distance, height); }, face = (who, side = 0, distance = 3) => near([L[who].x, 1.45, L[who].z], L[who].yaw + side, distance, .3);
export const SLIPPER_CLOSE_UPS = Object.freeze({
  herald: near([L.herald.x, 1.45, L.herald.z], .55, 3.1, .5), stepmother: face('stepmother'), prunella: face('prunella'), marigold: face('marigold'), cat: near([L.cat.x, .5, L.cat.z], -.6, 2.5, .9), mice: near([-.2, .35, 1.35], .1, 2.5, 1.2),
  chair: near([C.x, 1.1, C.z], .35, 3.2, .8), fireplace: wall('fireplace', 1.7, 3.8, .4, .45), harpsichord: wall('harpsichord', 1.3, 3.6, .9, .3), case: wall('case', 2.5, 3.2, .1), canary: wall('canary', 2, 2.7, .2), tea: wall('tea', 1.1, 2.8, 1.1), portrait: wall('portrait', 3.1, 3.4, -.2), vase: wall('vase', 1.9, 2.9, .5),
});

export function createSlipperScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'slipper'), ...SLIPPER_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  scene.userData.renderProfile = 'interior';
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0xbfe4f6, fog: [45, 120], fogColor: 0xd8ecf0, hemisphere: [0xfff6e4, 0xb48a6c, 2.3], sun: { color: 0xffecc4, intensity: 1.6, position: [-4, 8, 9] } });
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
  const hand = new THREE.Vector3(), foot = new THREE.Vector3(), point = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, options) => sparkles.emit(Object.assign(point, { x, y, z }), options), wristOf = (one, name, into) => { const joint = one.joint(name); joint.updateWorldMatrix(true, false); return joint.getWorldPosition(into); };
  const place = (x, z, angle) => { for (const [one, s] of [[heroine, .5], [ball, .5], [prince, -.5]]) Object.assign(one.travel, { weight: 1, x: x + Math.sin(angle) * HOLD * s, z: z + Math.cos(angle) * HOLD * s }); };
  const headings = { her: home.yaw, his: L.prince.yaw }, face = (her, his) => { headings.her = heroine.travel.yaw = ball.travel.yaw = her; headings.his = prince.travel.yaw = his; };
  const longest = Math.max(...WONDERS.order.map(name => WONDERS[name].end)), wonder = createActionClock(longest, { onEnd() { rest(); } });
  let storyTime = 0, passed = () => false;
  const film = createSlipperFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  // Who stands and walks where in the film.
  const closeUps = createCloseUps(), spot = who => ({ x: L[who].x, z: L[who].z, yaw: L[who].yaw }), [FX, FZ] = L.front, [KX, KZ] = L.kneeling, [WX, WZ] = L.waiting, chairYaw = C.yaw + Math.PI;
  const parts = {
    prince: createPart([{ at: 0, x: -.1, z: -10, yaw: 0 }, { at: S.arrive[0], to: S.arrive[1], x: -.3, z: -4.1, yaw: -.2 }, { at: F.family, x: KX, z: KZ, yaw: -1.1 }, { at: F.first, yaw: chairYaw }, { at: F.tight + 3.4, yaw: -1.3 }, { at: S.seat[0], yaw: chairYaw }, { at: F.found + 2.4, to: F.found + 3.9, x: L.prince.x, z: L.prince.z, yaw: L.prince.yaw }], { turn: 2.4 }),
    cinderella: createPart([{ at: 0, x: WX, z: WZ, yaw: 1.7 }, { at: F.come + .3, yaw: 1.9 }, { at: S.walk[0], to: S.walk[1], x: FX, z: FZ, via: [[-.7, -.9]], yaw: C.yaw }, { at: S.home[0], to: S.home[1], x: home.x, z: home.z, via: [[.1, -.9]], yaw: L.prince.yaw + Math.PI }]),
    stepmother: createPart([{ at: 0, ...spot('stepmother') }, { at: S.block[0], to: S.block[1], x: -1.3, z: -.15, via: [[-2.6, -2.2]], yaw: -1.06 }, { at: S.aside[0], to: S.aside[1], ...spot('stepmother'), via: [[-2.6, -2.2]] }]),
    prunella: createPart([{ at: 0, ...spot('prunella') }, { at: F.first, x: FX, z: FZ, yaw: C.yaw }, { at: S.away[0], to: S.away[1], ...spot('prunella'), via: [[-1.2, -.7], [-3.4, -1.3]] }]),
    marigold: createPart([{ at: 0, ...spot('marigold') }, { at: F.second, x: FX, z: FZ, yaw: C.yaw }, { at: S.back[0], to: S.back[1], ...spot('marigold'), via: [[-.4, -1.9], [-1.6, -3.2]] }]),
  };
  let shadows = null, next = 0, now = WONDERS.order[0], time = 0, trail = 0;
  const ready = () => !film.playing && !wonder.active && !heroine.busy && !closeUps.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() {
      if (!ready()) { sound('hello'); return; } // she is in the middle of something: a friendly answer
      now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; headings.her = home.yaw; headings.his = L.prince.yaw; wonder.start(); closeUps.block(WONDER_CINEMATICS[now].duration);
    },
  };
  const dressed = gown => { ball.object.visible = gown; heroine.object.visible = !gown; }, wear = (left, right) => { worn[0].visible = left; worn[1].visible = right; };

  /** Everybody as they are during play: she wears both slippers, the prince beside her. */
  function rest() {
    for (const one of people) { resetTravel(one.travel); one.object.position.y = 0; } dressed(false); wear(true, true); for (const one of loose) { one.visible = false; one.scale.setScalar(1); } cat.awake = 0;
    prunella.travel.fan = .7; stepmother.travel.hips = .8; mice.eat = mice.dance = mice.cheer = 0; mice.speed = 3.4; mice.go(atFeet);
  }
  /** Puts someone between the spot in front of the chair (0) and its seat (1). */
  const seatAt = (one, k, [fx, fz]) => { Object.assign(one.travel, { weight: 1, x: lerp(fx, C.x + DIR[0] * .08, k), z: lerp(fz, C.z + DIR[1] * .08, k), ride: k }); one.object.position.y = (drops.get(one) ?? 0) * k; };

  const CUES = [
    [.3, () => sound('fanfare')], [1.6, () => sound('steps')], [F.family + .5, () => sound('hooray')], [S.sit[1] - .2, () => sound('flop')], [S.first[0] + .5, () => sound('squeeze')], [S.first[0] + 2.6, () => sound('squeeze')], [S.first[1], () => sound('pop')], [F.pop + 1.9, () => sound('hmph')],
    [S.sitToo[1] - .2, () => sound('flop')], [S.second[0] + .5, () => sound('squeeze')], [S.second[0] + 2.6, () => sound('squeeze')], [S.second[1], () => sound('pop')], [F.no + .4, () => sound('hello')], [S.no[0], () => sound('no')], [F.come + .5, () => sound('curtsy')], [S.walk[0] + .2, () => sound('steps')],
    [S.fit[1], () => { sound('fits'); sparkle(FX, .35, FZ + .1, { amount: 40, sphere: 1.6, size: .15, tint: 0xc8f0ff }); }], [S.pocket[0] + .3, () => sound('glass')], [S.pocket[0] + .8, () => sparkle(FX - .2, 1.2, FZ, { amount: 20, spread: .6, size: .12, tint: 0xfff0b0 })], [S.pocket[1], () => { sound('fits'); sparkle(FX, .35, FZ + .1, { amount: 26, sphere: 1.3, size: .13, tint: 0xc8f0ff }); }],
    [F.found + .8, () => sound('hooray')], [F.found + 4.6, () => { sound('applause'); sparkle(.4, 2, .1, { amount: 40, sphere: 2, size: .15, tint: 0xfff0b0 }); }], [F.found + 6, () => sound('fanfare')],
  ];
  function act(t, dt) {
    const during = (a, b, edge = .6) => between(t, a, b, edge), sits = ([a, b], [c, d]) => smooth(span(t, [a, b])) * (1 - smooth(span(t, [c, d])));
    for (const one of people) { resetTravel(one.travel); one.object.position.y = 0; }
    /** Walks their part, sitting on the chair as far as `k`. */
    const play = (one, k = 0) => { const { x, z, yaw, walk } = parts[one.id].move(t, dt); seatAt(one, k, [x, z]); Object.assign(one.travel, { yaw, walk }); return one.travel; };
    const wonderful = during(S.fit[1], F.found + 2), seated = sits(S.seat, S.stand), P = play(prince), H = play(heroine, seated), M = play(marigold, sits(S.sitToo, S.rise)), Pr = play(prunella, sits(S.sit, S.leave)), T = play(stepmother), hands = .85 * during(...S.hands, .9);
    // The prince shows the slipper, kneels for each of them, and stands up when he has found her.
    const kneel = Math.max(hold(t, [F.first - .2, F.tight + 2.6], .8), hold(t, [S.seat[0], F.found + 1], .8));
    Object.assign(P, { kneel, offer: (.65 + .25 * kneel) * (1 - smooth(span(t, [S.fit[1], S.fit[1] + .6]))) + .6 * during(S.pocket[1] - 1.6, F.found, .5), talk: during(F.come + .4, F.come + 2.2, .3) + during(F.found + .4, F.found + 2, .3), nod: .7 * during(F.come + .4, F.come + 1.8), wow: during(S.pocket[0] + .6, S.pocket[1]), joy: during(F.come, F.end + 1), bow: .5 * during(F.found + 1.2, F.found + 2.3, .5), lead: hands });
    Object.assign(H, { look: .5 * during(F.pop, F.second) + .5 * during(F.tight, F.no), lean: .4 * during(F.pop + .2, F.second) * (1 - seated), plead: during(F.no + .3, F.no + 2.4, .5), talk: during(F.no + .4, F.no + 2, .3), sad: during(S.no[0] + .3, F.come), droop: .5 * during(S.no[0] + .5, F.come + .2), joy: during(F.come, F.end + 1), curtsy: .8 * during(F.come + .9, F.come + 2.3, .5), laugh: .6 * during(S.fit[1] + .4, F.pocket, .5), show: during(S.pocket[0], S.pocket[1] - .6, .5), waltz: hands });
    Object.assign(Pr, { hop: .5 * during(F.family + .6, F.family + 2.2, .4), point: .8 * during(F.family + 2.6, F.family + 4.6, .5), cross: during(S.first[0], F.second + 2), lean: .5 * during(S.first[0], S.first[1] - .2), gasp: Math.max(during(S.first[1] + .1, S.leave[0], .4), wonderful), hips: .7 * during(S.away[0] + .3, S.away[1], .4), fan: .7 * Math.max(during(S.away[1], S.fit[1]), 0), clap: .7 * during(F.found + 3, F.end + 1) });
    Object.assign(M, { wave: during(F.family + .8, F.family + 2.8, .5), laugh: .6 * during(F.family + 3.2, F.first, .5), cross: during(S.second[0], S.second[1]), lean: .5 * during(S.second[0], S.second[1] - .2), gasp: Math.max(during(S.second[1] + .1, S.rise[0], .4), wonderful), sad: during(S.rise[0], F.come), hop: .5 * during(F.found + 3, F.end + 1, .5), joy: during(F.found + 2, F.end + 1) });
    Object.assign(T, { hips: .8 * Math.max(during(-1, S.block[0]), during(F.no + .6, S.no[0] - .2, .4)), nod: .6 * during(F.family + 1, F.first), cross: during(S.block[0], F.come + .6), wag: during(...S.no, .6), talk: during(...S.no, .3), gasp: Math.max(during(F.come + .2, S.aside[0] + .6, .4), wonderful), clap: .5 * during(F.found + 4, F.end + 1), joy: during(F.found + 3, F.end + 1) });
    Object.assign(herald.travel, { weight: 0, trumpet: Math.max(during(.2, 3.6), during(F.found + 5.8, F.end - 1)), bow: .6 * during(4, 5.6), wave: during(F.found + 2, F.found + 4.6) });
    wear(t > S.fit[1], t > S.pocket[1]); found.visible = t <= S.fit[1]; kept.visible = t > S.pocket[0] && t <= S.pocket[1]; cat.awake = during(F.pop, F.end + 1);
    mice.speed = t < .2 ? 20 : 2.8; mice.go(t < S.walk[0] ? near(WX, WZ) : t < S.home[0] ? near(FX - .5, FZ + .2) : atFeet); mice.cheer = Math.max(during(S.fit[1], F.pocket, .4), during(F.found + 1, F.end + 1, .4));
    playCues(CUES, passed);
  }

  /** Where the prince's slipper is in the opening: in his hand, on a foot, or in the air. */
  function carry(t) {
    wristOf(prince, 'leftWrist', hand); const yaw = prince.object.rotation.y; hand.x += .12 * Math.sin(yaw); hand.y += .05; hand.z += .12 * Math.cos(yaw); found.position.copy(hand); found.rotation.set(0, C.yaw, 0);
    for (const [one, [on, off], fits] of [[prunella, S.first], [marigold, S.second], [heroine, S.fit, true]]) {
      if (t < on || t > off + .75) continue; const k = smooth(span(t, [on, on + .9])), fly = fits ? 0 : Math.max(0, Math.min(1, span(t, [off, off + .7]))), push = fits ? 0 : .05 * Math.sin((t - on) * 6) * k * (1 - fly); wristOf(one, 'leftAnkle', foot); foot.x += DIR[0] * (fits ? .05 : .2 + push); foot.y += fits ? -.05 : .02; foot.z += DIR[1] * (fits ? .05 : .2 + push);
      const on2 = k * (1 - smooth(fly)); found.position.lerpVectors(hand, foot, on2); found.position.y += arc(fly, 1.5); found.rotation.set(-TAU * fly, C.yaw, (fits ? 0 : .2) * Math.sin((t - on) * 5) * k * (1 - fly));
    }
    if (kept.visible) { wristOf(heroine, 'rightWrist', hand); const y = heroine.object.rotation.y; kept.position.set(hand.x + .1 * Math.sin(y), hand.y + .12, hand.z + .1 * Math.cos(y)); kept.rotation.set(0, y + .9, 0); kept.scale.setScalar(Math.max(.02, smooth(span(t, [S.pocket[0], S.pocket[0] + .5])))); const down = smooth(span(t, [S.pocket[1] - 1.5, S.pocket[1] - .2])); if (down > 0) { wristOf(heroine, 'rightAnkle', foot); foot.x += DIR[0] * .05; foot.y -= .05; foot.z += DIR[1] * .05; kept.position.lerp(foot, down); kept.position.x += DIR[0] * arc(down, .35); kept.position.z += DIR[1] * arc(down, .35); kept.rotation.y = lerp(y + .9, C.yaw, down); } }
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
    const step = dt > 0 ? dt : 0; time += step;
    if (film.playing) { act(storyTime, step); passed = () => false; }
    else { const n = wonder.update(step); if (wonder.active) work(n, step); }
    closeUps.update(step);
    for (const thing of [...people, mice, cat, room, sky, sparkles]) thing.update(step);
    if (film.playing) carry(storyTime);
    shadows?.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [wonder, closeUps, ...Object.values(parts), ...people, cat, room, sky]) thing.reset(); shadows?.reset();
    sparkles.clear(); next = time = trail = 0; now = WONDERS.order[0]; Object.assign(headings, { her: home.yaw, his: L.prince.yaw }); rest(); mice.reset(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeColoredParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, sun, { center: [0, -1], half: 7, height: .5, intensity: .5, keep: node => node.parent !== scene && node.parent?.name !== 'Countryside' });
  const target = withCloseUps(closeUps, SLIPPER_CLOSE_UPS, () => film.playing || wonder.active);
  return Object.assign(template.complete({ update, reset, music: MUSIC.slipper, tapTargets: [
    { id: 'cinderella', object: heroine.object, hit: heroine.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[prince, herald, ...family, mice, cat, ...room.targets].map(target),
  ].map(toTapTarget) }), { watch: film });
}
