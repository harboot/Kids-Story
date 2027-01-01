import { createSparkles } from '../../core/effects/sparkles.js';
import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { between } from '../../core/story-watch.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createMice } from './animals.js';
import { createStorySound } from './audio.js';
import { createPart, playCues, withCloseUps } from './blocking.js';
import { cinderellaPose } from './camera.js';
import { GARDEN, createGarden, createScarecrow, gardenGround } from './garden.js';
import { HARNESS, createGoldenCoach } from './golden-coach.js';
import { GODMOTHER_FILM as F, GODMOTHER_STEPS as S, createGodmotherFilm } from './godmother-watch.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, arc, lerp } from './props.js';
import { addSky } from './sky.js';

// Scene 4, "The Fairy Godmother": Cinderella kneels sadly in the pumpkin garden at night. In
// a shower of stars her godmother floats down. She swings her wand: a pumpkin swells into a
// golden coach, two mice run to it and become horses (the film is in godmother-watch.js). Every tap on Cinderella is the next of
// three wonders: flying pumpkin lanterns, a float among the stars, and a dance with the scarecrow.
const [CX, CZ] = GARDEN.coach;
export const GODMOTHER_LAYOUT = Object.freeze({ cinderella: Object.freeze({ x: 0, z: .3, yaw: .12 }), godmother: Object.freeze({ x: -1.85, z: -.35, yaw: 1.05 }), coach: Object.freeze({ x: CX, z: CZ, yaw: Math.PI / 2 }), scarecrow: Object.freeze({ x: GARDEN.scarecrow[0], z: GARDEN.scarecrow[1], yaw: -.7 }) });
const L = GODMOTHER_LAYOUT;
export const godmotherGround = (x, z) => (Math.hypot(x - L.godmother.x, z - L.godmother.z) < .8 ? 2 : gardenGround(x, z));
export const GODMOTHER_POSE = cinderellaPose([L.cinderella.x, L.cinderella.z], { orbitGround: godmotherGround });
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

/** Close-ups of what is small or far away. */
const near = (look, angle, distance, height, more) => closeUpPlan({ look, angle, distance, height, from: GODMOTHER_POSE, ...more });
export const GODMOTHER_CLOSE_UPS = Object.freeze({
  coach: near([1.1, 1.7, -7.6], .15, 5.4, 1.2, { lift: .6 }), horses: near([5, 1.2, -7.6], .6, 4.6, 1.6, { lift: 2 }), scarecrow: near([4.5, 1.2, -2.6], -.45, 3.1, .8), house: near([12.9, 3, -13], -.55, 10, .8, { lift: 1.5 }), pumpkins: near([-5.6, .6, -6.2], .3, 4, 1.7, { lift: 1.6 }),
  owl: near([9, 3.8, -6.6], -.7, 4, .2), gate: near([-9.2, 1.6, -.6], 1.35, 4.4, .6, { lift: .8 }), barrow: near([-7.3, .7, 4.5], 1.35, 3.3, 1.2, { lift: .4 }), hives: near([9.2, 1, .8], -1.1, 3.4, 1.1), bath: near([7.1, 1.1, 5.7], -.9, 3, 1.1, { lift: .3 }), cabbages: near([-.6, .4, 8.9], .6, 3.4, 1.6, { lift: .5 }), mice: near([.95, .35, 1], .5, 2.4, 1.2),
});

export function createGodmotherScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'godmother'), ...GODMOTHER_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  scene.userData.renderProfile = 'night';
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0x2a3474, fog: [40, 125], fogColor: 0x4a5490, hemisphere: [0xc4ccff, 0x6a6488, 2.1], sun: { color: 0xe4e8ff, intensity: 1.5, position: [6, 11, 9] } });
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

  const longest = Math.max(...WONDERS.order.map(name => WONDERS[name].end)), wonder = createActionClock(longest, { onEnd() { resetTravel(heroine.travel); rest(); } });
  let storyTime = 0, passed = () => false;
  const film = createGodmotherFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const closeUps = createCloseUps();
  const part = createPart([{ at: 0, x: -1.5, z: 2.1, yaw: 2.4 }, { at: 0, to: 2.3, x: home.x, z: home.z, yaw: .45 }, { at: F.appear + 2, yaw: -1.2 }, { at: F.cast, yaw: -1.35 }, { at: S.fly[0], yaw: 2.85 }, { at: F.grow, x: 1.5, z: -3.7, yaw: 3.1 }, { at: F.admire, x: -1.2, z: -5.6, yaw: 2.4 }, { at: F.mice, yaw: 1.5 }, { at: F.joy, x: home.x, z: home.z, yaw: -.55 }, { at: F.dress, yaw: -.75 }, { at: S.dress[0], yaw: .1 }]);
  let next = 0, now = WONDERS.order[0], heading = 0, trail = 0, moonlight = null;
  const ready = () => !film.playing && !wonder.active && !heroine.busy && !closeUps.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() {
      if (!ready()) { sound('hello'); return; } // she is in the middle of something: a friendly answer
      now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; heading = home.yaw; wonder.start(); closeUps.block(WONDER_CINEMATICS[now].duration);
    },
  };
  const hide = hidden => mice.crew.forEach(({ mouse }, i) => { mouse.visible = !(hidden && i < 2); });

  /** Everybody as they are during play: the coach and its horses stay. */
  function rest() {
    resetTravel(godmother.travel); godmother.travel.cast = .3; godmother.object.position.y = heroine.object.position.y = 0; godmother.object.visible = true; godmother.object.scale.setScalar(1);
    coach.grow = coach.awake = 1; hide(true); mice.eat = mice.dance = mice.cheer = 0; mice.speed = 3.4; mice.go(atHarness); mice.place();
    garden.lanterns.fly = 0; Object.assign(scarecrow.place, { ...front, hop: 0, dance: 0 });
  }
  let turnedTo = fairy.yaw; const turned = (want, dt) => (turnedTo = turnToward(turnedTo, want, dt, 2));
  /** Stars stream from the wand to a place, `k` 0..1 of the way there. */
  function stream(k, dt, [x, y, z], height = 1.4) {
    trail += dt * 60; const from = wandTip(), at = smooth(k); while (trail >= 1) { trail -= 1; sparkle(lerp(from.x, x, at), lerp(from.y, y, at) + arc(at, height), lerp(from.z, z, at), { amount: 2, spread: .3, speed: .3, size: .12, life: .8, tint: trail < .5 ? 0xffe08a : 0xf4c4ff }); }
  }

  const CUES = [
    [.05, () => sound('night')], [1.4, () => sound('weep')], [S.appear[0] - .2, () => sound('appear')], [S.appear[1] - .3, () => sound('kind')], [F.greet + .6, () => sound('merry')], [F.promise + .5, () => sound('merry')], [S.cast[0] + .8, () => sound('wand')], [S.fly[0], () => sound('dream')],
    [S.grow[0], () => { sound('grow'); sparkle(CX, .9, CZ, { amount: 30, sphere: 1.6, size: .16, tint: 0xffe08a }); }], [S.grow[0] + 2.2, () => sparkle(CX, 1.5, CZ + .6, { amount: 30, sphere: 1.9, size: .17, tint: 0xf4d8ff })], [S.grow[1] - .3, () => { sound('hooray'); sparkle(CX, 1.9, CZ + 1, { amount: 34, sphere: 2.2, size: .18, tint: 0xfff0b0 }); }],
    [F.admire + 1, () => sound('glass')], [F.admire + 3, () => sparkle(CX, 2.9, CZ + .5, { amount: 16, sphere: 1.2, size: .13, tint: 0xffe08a })], [S.run, () => sound('scurry')], [S.run + 2.2, () => sound('scurry')], [S.run + 4.2, () => sound('squeak')], [S.horses[0] - 1, () => sound('wand')],
    [S.horses[0], () => { sound('poof'); for (const [hx, hz] of HARNESS) sparkle(CX + hz, .8, CZ - hx, { amount: 24, sphere: 1.8, size: .16, tint: 0xf4d8ff }); }], [S.horses[1], () => sound('neigh')], [S.horses[1] + 1.8, () => sound('snort')], [S.joy[0], () => sound('hooray')], [S.joy[0] + 2.4, () => sound('merry')], [F.dress + .6, () => sound('kind')], [S.dress[0] + .3, () => sound('sigh')],
  ];
  function act(t, dt) {
    const T = heroine.travel, G = godmother.travel, during = (a, b, edge = .7) => between(t, a, b, edge), shown = smooth(span(t, S.appear)); heroine.broomAway = true;
    Object.assign(T, { weight: 1, ...part.move(t, dt), kneel: hold(t, S.kneel, 1), droop: Math.max(during(.6, F.appear + 1.4), .7 * hold(t, S.dress, .8)), sad: Math.max(during(-1, F.appear + 1.6), during(S.dress[0], F.end + 1)), plead: 0, gasp: Math.max(during(F.appear + 2.6, F.greet + .5), during(S.grow[0] + .6, S.grow[1]), during(S.horses[0], S.horses[1])),
      wow: during(F.appear + 1.6, F.mice), gaze: .3 * during(F.appear + 1.6, F.appear + 4.4), curtsy: during(F.promise + 2.4, F.promise + 4.8, .7), joy: during(F.promise + 1, S.dress[0]), hop: hold(t, S.joy, .4), cheer: during(S.joy[0], S.joy[1], .6), clap: during(F.admire, F.mice), talk: during(F.dress + .5, S.dress[0], .3), look: .25 * during(F.greet + 1, F.promise, .8) });
    // Her godmother floats down out of the stars.
    godmother.object.visible = t > S.appear[0]; godmother.object.scale.setScalar(t > S.appear[0] ? Math.max(.05, smooth(span(t, [S.appear[0], S.appear[0] + 1.2]))) : 1); godmother.object.position.y = 1.5 * (1 - shown);
    Object.assign(G, { weight: 1, x: fairy.x, z: fairy.z, yaw: turned(t < S.cast[0] || t > F.joy ? fairy.yaw : fairy.yaw + 1.45, dt), wave: during(F.appear + 4.4, F.greet, .7), talk: during(F.greet + .5, F.greet + 4, .3) + during(F.promise + .4, F.promise + 3.6, .3), lean: .5 * during(F.greet + .4, F.promise, .9), offer: .8 * during(F.greet + 1, F.promise - .4, .8), nod: during(F.promise + .6, F.promise + 3, .5),
      reach: .5 * during(F.promise + .5, F.cast - .5, .8), cast: Math.max(.3, hold(t, S.cast, .6), during(S.horses[0] - 1.6, S.horses[0] + .6, .6)), laugh: during(S.joy[0], S.joy[1], .6), joy: 1, hips: 0, look: -.3 * during(S.dress[0], F.end + 1, .7) });
    // The pumpkin, then the mice.
    coach.grow = Math.max(0, Math.min(1, span(t, S.grow))); coach.awake = Math.max(0, Math.min(1, span(t, S.horses))); hide(t > S.horses[0] + .1);
    mice.speed = 1.75; if (t < S.run) mice.go(atFeet); else mice.go(atHarness); mice.cheer = Math.max(during(F.appear + 3.6, F.promise, .5), during(F.joy, F.dress, .5)); mice.dance = during(S.joy[0], S.joy[1], .5);
    if (t > S.appear[0] - 1 && t < S.appear[1]) { trail += dt * 26; while (trail >= 1) { trail -= 1; const a = t * 5 + trail * 3; sparkle(fairy.x + Math.sin(a) * .7, 3 - 2.1 * Math.max(0, Math.min(1, span(t, [S.appear[0] - 1, S.appear[1]]))), fairy.z + Math.cos(a) * .7, { amount: 2, spread: .3, speed: .3, size: .13, life: 1.1, tint: 0xffe08a }); } }
    if (t > S.fly[0] && t < S.fly[1]) stream(span(t, S.fly), dt, [CX, 1, CZ]);
    if (t > S.horses[0] - 1.2 && t < S.horses[0]) { trail += dt * 40; while (trail >= 1) { trail -= 1; const u = span(t, [S.horses[0] - 1.2, S.horses[0]]), a = t * 9 + trail * 3; sparkle(CX + HARNESS[0][1] + Math.sin(a) * 1.1, 2.6 - 2 * u, CZ + Math.cos(a) * 1.1, { amount: 2, spread: .3, speed: .3, size: .13, life: .9, tint: 0xf4c4ff }); } }
    playCues(CUES, passed);
  }

  function work(n, dt) {
    const T = heroine.travel, G = godmother.travel, W = WONDERS[now]; let want = home.yaw;
    if (n >= W.end) { wonder.stop(); return; }
    G.cast = Math.max(.3, hold(n, W.cast, .5)); if (wonder.passed(W.cast[0] + .3)) sound('wand');
    if (now === 'lanterns') { // the small pumpkins glow and fly round her
      garden.lanterns.fly = n < W.back[0] ? span(n, W.fly) : 1 - span(n, W.back); garden.lanterns.round = .55 * n; T.gaze = hold(n, W.gaze, .7); T.reach = .8 * hold(n, [3.4, 6], .7); mice.cheer = hold(n, [1.6, 7.4], .5); G.laugh = hold(n, [3, 6], .7);
      if (n > .5 && n < 1.1) stream(span(n, [.5, 1.1]), dt, [GARDEN.pumpkins[0], .6, GARDEN.pumpkins[1]]);
      if (wonder.passed(W.fly[0])) sound('appear');
      if (wonder.passed(3.2)) sound('dream');
      if (wonder.passed(W.back[0])) sound('sigh');
    } else if (now === 'float') { // stars lift her off the ground for a slow turn in the air
      const up = smooth(span(n, W.rise)) * (1 - smooth(span(n, W.sink))), turned = smooth(span(n, W.turn)); heroine.object.position.y = up * (1 + .08 * Math.sin(n * 2.6)); T.waltz = .8 * hold(n, [1.4, 6.4], .7); T.gaze = .7 * hold(n, [.6, 1.6], .5); heading = want = home.yaw + TAU * turned; mice.dance = hold(n, [1.4, 6.6], .5); G.wave = hold(n, [2.6, 5], .8);
      if (up > .05) { trail += dt * 22; while (trail >= 1) { trail -= 1; const a = n * 3.4 + trail * 2; sparkle(home.x + Math.sin(a) * .95, .3 + 1.6 * ((n * .4 + trail * .3) % 1), home.z + Math.cos(a) * .95, { amount: 1, spread: .2, speed: .25, size: .13, life: 1.1, tint: trail < .5 ? 0xffe08a : 0xf4c4ff }); } }
      if (wonder.passed(W.rise[0])) sound('appear');
      if (wonder.passed(2.6)) sound('waltz');
      if (wonder.passed(W.sink[1] - .2)) sound('curtsy');
    } else { // the scarecrow wakes up, hops over and asks for a dance
      const P = scarecrow.place, there = smooth(span(n, W.come)) * (1 - smooth(span(n, W.home))), turned = smooth(span(n, W.turn)), way = Math.atan2(partner.x - front.x, partner.z - front.z), facing = Math.atan2(home.x - partner.x, home.z - partner.z);
      const swing = turned * TAU, ox = partner.x - home.x, oz = partner.z - home.z, px = home.x + ox * Math.cos(swing) + oz * Math.sin(swing), pz = home.z - ox * Math.sin(swing) + oz * Math.cos(swing);
      P.x = lerp(front.x, px, there); P.z = lerp(front.z, pz, there); P.hop = Math.max(hold(n, [W.come[0], W.come[1] - .3], .3), hold(n, [W.home[0], W.home[1] - .3], .3)); P.dance = hold(n, W.dance, .5);
      const aim = n < W.come[0] ? front.yaw : n < W.come[1] - .4 ? way : n < W.home[0] ? facing + swing : n < W.home[1] - .7 ? way + Math.PI : front.yaw; P.yaw = turnToward(P.yaw, aim, dt, 5);
      if (n > 1.4 && n < W.turn[0]) want = 1.4; else if (n >= W.turn[0] && n < W.home[0]) want = 1.4 + swing; T.waltz = .7 * hold(n, W.dance, .7); T.gasp = hold(n, [1.2, 2.6], .6); T.curtsy = hold(n, [7, 7.8], .5); mice.dance = hold(n, W.dance, .5); G.laugh = hold(n, [2, 6.4], .7);
      if (n > .5 && n < 1.1) stream(span(n, [.5, 1.1]), dt, [front.x, 1.3, front.z]);
      if (wonder.passed(W.come[0]) || wonder.passed(W.home[0])) sound('straw');
      if (wonder.passed(W.dance[0] + .1)) sound('waltz');
      if (wonder.passed(W.turn[1])) sound('curtsy');
    }
    if (now !== 'float') heading = turnToward(heading, want, dt, 2.6);
    Object.assign(T, { weight: 1, x: home.x, z: home.z, yaw: heading });
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0;
    if (film.playing) { act(storyTime, step); passed = () => false; }
    else { const n = wonder.update(step); if (wonder.active) work(n, step); }
    closeUps.update(step);
    for (const thing of [heroine, godmother, coach, scarecrow, mice, garden, sky, sparkles]) thing.update(step);
    moonlight?.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    turnedTo = fairy.yaw;
    for (const thing of [wonder, closeUps, part, heroine, godmother, coach, scarecrow, garden, sky]) thing.reset();
    moonlight?.reset(); sparkles.clear(); next = heading = trail = 0; now = WONDERS.order[0]; rest(); if (film.playing) { hide(false); mice.go(atFeet); } mice.reset(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeColoredParts(THREE, scene);
  moonlight = createSunShadows({ THREE, scene }, sun, { center: [1, -3], half: 9, intensity: .5 });
  const target = withCloseUps(closeUps, GODMOTHER_CLOSE_UPS, () => film.playing || wonder.active);
  return Object.assign(template.complete({ update, reset, music: MUSIC.godmother, tapTargets: [
    { id: heroine.id, object: heroine.object, hit: heroine.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[godmother, scarecrow, coach, coach.horses, mice, ...garden.targets].map(target),
  ].map(toTapTarget) }), { watch: film });
}
