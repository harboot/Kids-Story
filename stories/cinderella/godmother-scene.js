import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createMice } from './animals.js';
import { createStorySound } from './audio.js';
import { cinderellaPose } from './camera.js';
import { GARDEN, createGarden, createScarecrow, gardenGround } from './garden.js';
import { HARNESS, createGoldenCoach } from './golden-coach.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, arc, lerp } from './props.js';
import { addSky } from './sky.js';

// Scene 4, "The Fairy Godmother": Cinderella kneels sadly in the pumpkin garden at night. In
// a shower of stars her godmother floats down. She swings her wand: a pumpkin swells into a
// golden coach, two mice run to it and become horses. Every tap on Cinderella is the next of
// three wonders: flying pumpkin lanterns, a float among the stars, and a dance with the scarecrow.
const [CX, CZ] = GARDEN.coach;
export const GODMOTHER_LAYOUT = Object.freeze({ cinderella: Object.freeze({ x: 0, z: .3, yaw: .12 }), godmother: Object.freeze({ x: -1.85, z: -.35, yaw: 1.05 }), coach: Object.freeze({ x: CX, z: CZ, yaw: Math.PI / 2 }), scarecrow: Object.freeze({ x: GARDEN.scarecrow[0], z: GARDEN.scarecrow[1], yaw: -.7 }) });
const L = GODMOTHER_LAYOUT;
export const GODMOTHER_STEPS = Object.freeze({ kneel: [-1, 2.3], appear: [1.5, 3.1], greet: [3.4, 5], cast: [5, 6.6], fly: [5.9, 6.6], grow: [6.6, 8.6], run: 6.9, again: [8.9, 10.3], horses: [10.1, 11.3], joy: [11.5, 12.9], settle: 13.8 });
const S = GODMOTHER_STEPS;
export const godmotherGround = (x, z) => (Math.hypot(x - L.godmother.x, z - L.godmother.z) < .8 ? 2 : gardenGround(x, z));
export const GODMOTHER_POSE = cinderellaPose([L.cinderella.x, L.cinderella.z], { orbitGround: godmotherGround });
export const GODMOTHER_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, .9, .3], angle: .35, distance: 4, height: 1.5 }, // all alone
    { t: 1.9, look: [-.9, 1.6, 0], angle: .25, distance: 4.6, height: .9 }, // a shower of stars
    { t: 4, look: [-1, 1.45, -.1], angle: .2, distance: 4, height: .7 },
    { t: 5.6, look: [-.6, 1.6, -1.2], angle: .2, distance: 5, height: 1 }, // the wand
    { t: 7.2, look: [1.1, 1.3, CZ], angle: .1, distance: 6.6, height: 1.4 }, // the pumpkin grows
    { t: 8.8, look: [2.2, 1.2, CZ], angle: -.06, distance: 6.6, height: 1.4 },
    { t: 10.8, look: [3.2, 1.3, CZ], angle: -.18, distance: 6.4, height: 1.3 }, // two mice, two horses
    { t: 12.5, look: [.7, 1.4, -1.8], angle: .08, distance: 6.6, height: 1.4 },
  ],
});
/** Her wonders, in the order the taps play them. */
export const WONDERS = Object.freeze({ order: Object.freeze(['lanterns', 'float', 'scarecrow']),
  lanterns: Object.freeze({ end: 9.2, cast: [.1, 1.5], fly: [.8, 2.6], back: [6.8, 8.8], gaze: [1, 6.8] }),
  float: Object.freeze({ end: 8.8, cast: [.1, 1.4], rise: [1, 2.6], turn: [1.6, 6.6], sink: [6.2, 7.6] }),
  scarecrow: Object.freeze({ end: 10, cast: [.1, 1.4], come: [1.1, 3], dance: [3, 7], turn: [3.1, 7], home: [7.3, 9.4] }),
});
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  lanterns: view(9.4, { t: 1.6, look: [-.6, 1.7, -.2], angle: .1, distance: 5.4, height: 1 }, { t: 4.4, look: [0, 1.7, .3], angle: -.2, distance: 5.8, height: .9 }, { t: 7.2, look: [-.4, 1.6, 0], angle: .1, distance: 5.6, height: 1.1 }),
  float: view(9, { t: 1.6, look: [0, 1.9, .3], angle: .1, distance: 5, height: .6 }, { t: 4.2, look: [0, 2.2, .3], angle: -.25, distance: 5, height: .3 }, { t: 7, look: [0, 1.6, .3], angle: 0, distance: 4.7, height: .9 }),
  scarecrow: view(10.2, { t: 1.8, look: [1.4, 1.3, -.6], angle: -.1, distance: 5.8, height: 1.2 }, { t: 4.8, look: [.6, 1.3, .3], angle: -.2, distance: 4.8, height: 1 }, { t: 7.8, look: [.9, 1.3, -.1], angle: 0, distance: 5.2, height: 1.2 }),
});

export function createGodmotherScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'godmother'), ...GODMOTHER_POSE, renderScene: scene, intro: GODMOTHER_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x2a3474, fog: [40, 125], fogColor: 0x4a5490, hemisphere: [0xc4ccff, 0x6a6488, 2.1], sun: { color: 0xe4e8ff, intensity: 1.5, position: [6, 11, 9] } });
  const sky = addSky(THREE, scene, { top: 0x18205a, mid: 0x36438c, horizon: 0x7a74b0, sun: { direction: [.42, .5, -.76], color: 0xfff6d4, size: 6 }, cloud: 0x7480b8, shade: 0x1c2450 });
  const sound = createStorySound(audio), garden = createGarden(THREE, scene, kit, { sound }), scarecrow = createScarecrow(THREE, scene, kit, { ...L.scarecrow, sound }), coach = createGoldenCoach(THREE, scene, kit, { ...L.coach, sound });
  const person = who => createPerson(THREE, scene, kit, who, { ...L[who], sound }), heroine = person('cinderella'), godmother = person('godmother');
  const mice = createMice(THREE, scene, kit, { sound }), sparkles = createSparkles(THREE, scene, { count: 160, fog: false });

  const home = L.cinderella, fairy = L.godmother, front = L.scarecrow, partner = { x: home.x + 1.3, z: home.z + .2 };
  const atFeet = i => { const a = .3 + i * .28, r = 1.15 + .16 * (i % 2); return { x: home.x + Math.sin(a) * r, z: home.z + Math.cos(a) * r, yaw: a + Math.PI }; };
  // The coach faces +x: its own (x, z) is the garden's (z, -x).
  const atHarness = i => (i < 2 ? { x: CX + HARNESS[i][1], z: CZ - HARNESS[i][0], yaw: Math.PI / 2 } : atFeet(i));
  const point = { x: 0, y: 0, z: 0 }, tip = new THREE.Vector3(), sparkle = (x, y, z, options) => sparkles.emit(Object.assign(point, { x, y, z }), options);
  const wandTip = () => { godmother.gear.tip.updateWorldMatrix(true, false); return godmother.gear.tip.getWorldPosition(tip); };

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !heroine.busy || reducedMotion(), onSettle() { resetTravel(heroine.travel); rest(); } });
  const longest = Math.max(...WONDERS.order.map(name => WONDERS[name].end)), wonder = createActionClock(longest, { onEnd() { resetTravel(heroine.travel); rest(); } });
  let next = 0, now = WONDERS.order[0], heading = 0, trail = 0;
  const ready = () => clock.settled && !wonder.active && !heroine.busy;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() {
      if (!ready()) { sound('hello'); return; } // she is in the middle of something: a friendly answer
      now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; heading = home.yaw; wonder.start();
    },
  };
  const hide = hidden => mice.crew.forEach(({ mouse }, i) => { mouse.visible = !(hidden && i < 2); });

  /** Everybody as they are during play: the coach and its horses stay. */
  function rest() {
    resetTravel(godmother.travel); godmother.travel.cast = .3; godmother.object.position.y = heroine.object.position.y = 0; godmother.object.visible = true; godmother.object.scale.setScalar(1);
    coach.grow = coach.awake = 1; hide(true); mice.eat = mice.dance = mice.cheer = 0; mice.speed = 3.4; mice.go(atHarness); mice.place();
    garden.lanterns.fly = 0; Object.assign(scarecrow.place, { ...front, hop: 0, dance: 0 });
  }
  /** Stars stream from the wand to a place, `k` 0..1 of the way there. */
  function stream(k, dt, [x, y, z], height = 1.4) {
    trail += dt * 60; const from = wandTip(), at = smooth(k); while (trail >= 1) { trail -= 1; sparkle(lerp(from.x, x, at), lerp(from.y, y, at) + arc(at, height), lerp(from.z, z, at), { amount: 2, spread: .3, speed: .3, size: .12, life: .8, tint: trail < .5 ? 0xffe08a : 0xf4c4ff }); }
  }

  function opening(t, dt) {
    const T = heroine.travel, F = godmother.travel, shown = smooth(span(t, S.appear)), want = t < 1.9 ? .5 : t < S.fly[1] ? -1.35 : t < S.joy[0] ? 2.75 : home.yaw;
    heading = t < .05 ? .5 : turnToward(heading, want, dt, 2.8);
    Object.assign(T, { weight: 1, x: home.x, z: home.z, yaw: heading, kneel: hold(t, S.kneel, .7), droop: hold(t, [-1, 1.7], .6), gasp: Math.max(hold(t, [2.3, 3.9], .7), hold(t, [7, 9], .7)), curtsy: hold(t, [4.2, 5], .45), hop: hold(t, S.joy, .4) });
    // Her godmother floats down out of the stars.
    godmother.object.visible = t > S.appear[0]; godmother.object.scale.setScalar(t > S.appear[0] ? Math.max(.05, smooth(span(t, [S.appear[0], S.appear[0] + .8]))) : 1); godmother.object.position.y = 1.3 * (1 - shown);
    Object.assign(F, { weight: 1, x: fairy.x, z: fairy.z, yaw: fairy.yaw + 1.45 * hold(t, [S.cast[0] - .3, S.joy[0]], .8), wave: hold(t, [2.5, 4.2], .8), cast: Math.max(.3, hold(t, S.cast, .5), hold(t, S.again, .5)), laugh: hold(t, [S.joy[0], 12.8], .6) });
    // The pumpkin, then the mice.
    coach.grow = span(t, S.grow) < 0 ? 0 : Math.min(1, span(t, S.grow)); coach.awake = Math.max(0, Math.min(1, span(t, S.horses))); hide(t > S.horses[0] + .1);
    mice.speed = 4.6; if (t < S.run) mice.go(atFeet); else mice.go(atHarness); mice.cheer = Math.max(hold(t, [2.6, 5], .4), hold(t, [S.joy[0], 13], .4));
    if (t > .9 && t < S.appear[1]) { trail += dt * 26; while (trail >= 1) { trail -= 1; const a = t * 5 + trail * 3; sparkle(fairy.x + Math.sin(a) * .7, 2.8 - 1.9 * Math.min(1, span(t, [.9, S.appear[1]])), fairy.z + Math.cos(a) * .7, { amount: 2, spread: .3, speed: .3, size: .13, life: 1.1, tint: 0xffe08a }); } }
    if (t > S.fly[0] && t < S.fly[1]) stream(span(t, S.fly), dt, [CX, 1, CZ]);
    if (t > S.horses[0] - .7 && t < S.horses[0]) stream(span(t, [S.horses[0] - .7, S.horses[0]]), dt, [CX + HARNESS[0][1], .6, CZ]);
    if (clock.passed(.05)) sound('night');
    if (clock.passed(.4)) sound('weep');
    if (clock.passed(S.appear[0] - .3)) sound('appear');
    if (clock.passed(S.greet[0])) sound('merry');
    if (clock.passed(S.cast[0] + .5) || clock.passed(S.again[0] + .4)) sound('wand');
    if (clock.passed(S.grow[0])) { sound('grow'); sparkle(CX, .9, CZ, { amount: 30, sphere: 1.6, size: .16, tint: 0xffe08a }); }
    if (clock.passed(S.grow[1] - .3)) sparkle(CX, 1.9, CZ + 1, { amount: 34, sphere: 2.2, size: .18, tint: 0xfff0b0 });
    if (clock.passed(S.run)) sound('scurry');
    if (clock.passed(S.horses[0])) { sound('poof'); for (const [hx, hz] of HARNESS) sparkle(CX + hz, .8, CZ - hx, { amount: 24, sphere: 1.8, size: .16, tint: 0xf4d8ff }); }
    if (clock.passed(S.horses[1])) sound('neigh');
    if (clock.passed(S.joy[0] + .1)) sound('hooray');
  }

  function work(n, dt) {
    const T = heroine.travel, F = godmother.travel, W = WONDERS[now]; let want = home.yaw;
    if (n >= W.end) { wonder.stop(); return; }
    F.cast = Math.max(.3, hold(n, W.cast, .5)); if (wonder.passed(W.cast[0] + .3)) sound('wand');
    if (now === 'lanterns') { // the small pumpkins glow and fly round her
      garden.lanterns.fly = n < W.back[0] ? span(n, W.fly) : 1 - span(n, W.back); garden.lanterns.round = .55 * n; T.gaze = hold(n, W.gaze, .7); T.reach = .8 * hold(n, [3.4, 6], .7); mice.cheer = hold(n, [1.6, 7.4], .5); F.laugh = hold(n, [3, 6], .7);
      if (n > .5 && n < 1.1) stream(span(n, [.5, 1.1]), dt, [GARDEN.pumpkins[0], .6, GARDEN.pumpkins[1]]);
      if (wonder.passed(W.fly[0])) sound('appear');
      if (wonder.passed(3.2)) sound('dream');
      if (wonder.passed(W.back[0])) sound('sigh');
    } else if (now === 'float') { // stars lift her off the ground for a slow turn in the air
      const up = smooth(span(n, W.rise)) * (1 - smooth(span(n, W.sink))), turned = smooth(span(n, W.turn)); heroine.object.position.y = up * (1 + .08 * Math.sin(n * 2.6)); T.waltz = .8 * hold(n, [1.4, 6.4], .7); T.gaze = .7 * hold(n, [.6, 1.6], .5); heading = want = home.yaw + TAU * turned; mice.dance = hold(n, [1.4, 6.6], .5); F.wave = hold(n, [2.6, 5], .8);
      if (up > .05) { trail += dt * 22; while (trail >= 1) { trail -= 1; const a = n * 3.4 + trail * 2; sparkle(home.x + Math.sin(a) * .95, .3 + 1.6 * ((n * .4 + trail * .3) % 1), home.z + Math.cos(a) * .95, { amount: 1, spread: .2, speed: .25, size: .13, life: 1.1, tint: trail < .5 ? 0xffe08a : 0xf4c4ff }); } }
      if (wonder.passed(W.rise[0])) sound('appear');
      if (wonder.passed(2.6)) sound('waltz');
      if (wonder.passed(W.sink[1] - .2)) sound('curtsy');
    } else { // the scarecrow wakes up, hops over and asks for a dance
      const P = scarecrow.place, there = smooth(span(n, W.come)) * (1 - smooth(span(n, W.home))), turned = smooth(span(n, W.turn)), way = Math.atan2(partner.x - front.x, partner.z - front.z), facing = Math.atan2(home.x - partner.x, home.z - partner.z);
      const swing = turned * TAU, ox = partner.x - home.x, oz = partner.z - home.z, px = home.x + ox * Math.cos(swing) + oz * Math.sin(swing), pz = home.z - ox * Math.sin(swing) + oz * Math.cos(swing);
      P.x = lerp(front.x, px, there); P.z = lerp(front.z, pz, there); P.hop = Math.max(hold(n, [W.come[0], W.come[1] - .3], .3), hold(n, [W.home[0], W.home[1] - .3], .3)); P.dance = hold(n, W.dance, .5);
      const aim = n < W.come[0] ? front.yaw : n < W.come[1] - .4 ? way : n < W.home[0] ? facing + swing : n < W.home[1] - .7 ? way + Math.PI : front.yaw; P.yaw = turnToward(P.yaw, aim, dt, 5);
      if (n > 1.4 && n < W.turn[0]) want = 1.4; else if (n >= W.turn[0] && n < W.home[0]) want = 1.4 + swing; T.waltz = .7 * hold(n, W.dance, .7); T.gasp = hold(n, [1.2, 2.6], .6); T.curtsy = hold(n, [7, 7.8], .5); mice.dance = hold(n, W.dance, .5); F.laugh = hold(n, [2, 6.4], .7);
      if (n > .5 && n < 1.1) stream(span(n, [.5, 1.1]), dt, [front.x, 1.3, front.z]);
      if (wonder.passed(W.come[0]) || wonder.passed(W.home[0])) sound('straw');
      if (wonder.passed(W.dance[0] + .1)) sound('waltz');
      if (wonder.passed(W.turn[1])) sound('curtsy');
    }
    if (now !== 'float') heading = turnToward(heading, want, dt, 2.6);
    Object.assign(T, { weight: 1, x: home.x, z: home.z, yaw: heading });
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else { const n = wonder.update(step); if (wonder.active) work(n, step); }
    for (const thing of [heroine, godmother, coach, scarecrow, mice, garden, sky, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, wonder, heroine, godmother, coach, scarecrow, garden, sky]) thing.reset();
    sparkles.clear(); next = heading = trail = 0; now = WONDERS.order[0]; rest(); hide(false); mice.go(atFeet); mice.reset(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.godmother, tapTargets: [
    { ...targetOf(heroine), cinematic: story.cinematic, onTap: story.onTap },
    ...[godmother, scarecrow, coach, coach.horses, mice, ...garden.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
