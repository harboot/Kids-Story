import { createSparkles } from '../../core/effects/sparkles.js';
import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { between } from '../../core/story-watch.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createCat, createMice } from './animals.js';
import { createStorySound } from './audio.js';
import { createPart, playCues, stride, withCloseUps } from './blocking.js';
import { cinderellaPose } from './camera.js';
import { createHorse, mount } from './horse.js';
import { createInvitation, createPretendGown } from './invitation.js';
import { INVITATION_FILM as F, INVITATION_STEPS, createInvitationFilm } from './invitation-watch.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, arc, lerp } from './props.js';
import { addSky } from './sky.js';
import { YARD, createYard, yardGround } from './yard.js';

// Scene 2, "The Royal Invitation": a royal messenger rides into the yard and blows his
// trumpet; the stepfamily hurries out, the invitation flies to the stepmother, and the sisters
// jump for joy. Cinderella asks to come too, but her stepmother shakes her head; only the
// palace horse bows to her (the film is in invitation-watch.js). Every tap on her is the next of three wonders: a pretend ball gown, a paper bird
// made of the invitation, and a bow from the palace horse.
export const INVITATION_LAYOUT = Object.freeze({
  cinderella: Object.freeze({ x: 0, z: .4, yaw: .12 }), horse: Object.freeze({ x: 2.9, z: -.6, yaw: -1.2 }),
  stepmother: Object.freeze({ x: -2.1, z: -.2, yaw: 1.05 }), prunella: Object.freeze({ x: -3.5, z: -.6, yaw: .8 }), marigold: Object.freeze({ x: -1.2, z: -2.2, yaw: .35 }),
  cat: Object.freeze({ x: .95, z: -3.6, yaw: .2 }),
});
const S = INVITATION_STEPS, L = INVITATION_LAYOUT, FAMILY = ['stepmother', 'prunella', 'marigold'];
export const invitationGround = (x, z) => {
  const near = ({ x: px, z: pz }, r) => Math.hypot(x - px, z - pz) < r;
  return Math.hypot(x - 3.1, z + .7) < 1.15 ? 2.7 : FAMILY.some(who => near(L[who], .8)) ? 2 : near(L.cat, 1) ? .8 : yardGround(x, z);
};
export const INVITATION_POSE = cinderellaPose([L.cinderella.x, L.cinderella.z], { orbitGround: invitationGround });
/** Her wonders, in the order the taps play them. */
export const WONDERS = Object.freeze({ order: Object.freeze(['gown', 'letter', 'bow']),
  gown: Object.freeze({ end: 9.4, fly: [.2, 2.2], wear: [2.2, 2.9], dance: [2.8, 6.5], turn: [2.9, 6.5], off: [6.9, 7.5], back: [7.5, 9.2] }),
  letter: Object.freeze({ end: 9, fold: [.2, .9], away: [.9, 1.9], land: [4, 4.8], leave: [5.8, 6.6], home: [7.3, 8.3], unfold: [8.3, 8.9] }),
  bow: Object.freeze({ end: 7.4, bow: [.6, 3.4], curtsy: [2.2, 3.7], stroke: [4.2, 6.2] }),
});
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  gown: view(9.6, { t: 1.6, look: [-.4, 1.9, .6], angle: .1, distance: 5.6, height: 1 }, { t: 4.4, look: [0, 1.3, .4], angle: -.2, distance: 4.4, height: 1 }, { t: 7.2, look: [0, 1.5, .4], angle: .1, distance: 5, height: 1.1 }),
  letter: view(9.2, { t: 1.4, look: [-.8, 1.7, .1], angle: .2, distance: 4.6, height: .7 }, { t: 3.2, look: [0, 1.9, .4], angle: .1, distance: 4.9, height: .6 }, { t: 5.2, look: [0, 1.6, .5], angle: .15, distance: 3.6, height: .7 }, { t: 7.6, look: [-.7, 1.6, .2], angle: .2, distance: 4.7, height: .8 }),
  bow: view(7.6, { t: 1.6, look: [1.2, 1.4, 0], angle: -.1, distance: 5, height: .8 }, { t: 5, look: [.8, 1.5, .1], angle: -.2, distance: 4.2, height: .7 }),
});

/** Close-ups of what is small or far away. */
const near = (look, angle, distance, height, more) => closeUpPlan({ look, angle, distance, height, from: INVITATION_POSE, ...more });
export const INVITATION_CLOSE_UPS = Object.freeze({
  house: near([-1.6, 3.4, -8], .12, 6.4, .6), well: near([-8.4, 1.3, -3.9], 1, 4.2, 1.1, { lift: 1.8 }), tree: near([-8.8, 2.3, 1.6], 1.35, 4.6, .6), washing: near([-6.4, 1.4, 6.4], 1.35, 3.8, .7, { lift: .6 }), dovecote: near([10.2, 2.9, -3.6], -.6, 4.3, .5),
  topiary: near([5.3, 1.3, -7.2], -.1, 4, .9, { lift: 2.3 }), pumpkins: near([-1.9, .5, 9.4], .55, 3.6, 1.6, { lift: .5 }), geese: near([4.6, .4, 9.2], -.5, 3.8, 1.6, { lift: .5 }), 'flower-cart': near([8.9, .9, 6.2], -.9, 3.6, 1.2), cat: near([.95, .5, -3.5], .1, 2.7, 1), mice: near([.9, .35, 1.2], .5, 2.5, 1.2),
});

export function createInvitationScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'invitation'), ...INVITATION_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  scene.userData.renderProfile = 'daylight';
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0xbfe4f4, fog: [50, 125], fogColor: 0xdff0ee, hemisphere: [0xf4faff, 0x9aa868, 2.1], sun: { color: 0xfff0cc, intensity: 1.9, position: [5, 9, 8] } });
  const sky = addSky(THREE, scene, { top: 0x4aa0e4, mid: 0xa4d8f4, horizon: 0xeaf6ee, sun: { direction: [.55, .72, .3], color: 0xfff6cc, size: 6 }, shade: 0x8a949c });
  const home = L.cinderella, sound = createStorySound(audio), yard = createYard(THREE, scene, kit, { sound });
  const person = (who, home = L[who]) => createPerson(THREE, scene, kit, who, { ...home, sound });
  const heroine = person('cinderella'), family = FAMILY.map(who => person(who)), [stepmother, prunella, marigold] = family, herald = person('herald', { x: 0, z: 0, yaw: 0 });
  const horse = createHorse(THREE, scene, kit, { ...L.horse, sound }); mount(THREE, horse.saddle, herald);
  const mice = createMice(THREE, scene, kit, { sound }), cat = createCat(THREE, scene, kit, { ...L.cat, sound });
  const letter = createInvitation(THREE, scene, kit), spot = [home.x, home.z], gown = createPretendGown(THREE, scene, kit, heroine, [YARD.washing[0] + .6, 1.9, YARD.washing[1] - .6]), sparkles = createSparkles(THREE, scene, { count: 60 });

  const drive = createPathMover([[15.5, 0, 4.4], [10, 0, 2.7], [5.5, 0, .5], [L.horse.x, 0, L.horse.z]]);
  // Out of the door, down the steps, to their places. The house is solid: indoors they are hidden.
  const [dx, dz] = YARD.door, onSteps = z => .48 * smooth((-6.6 - z) / 1.1);
  const entrances = family.map((who, i) => { const { x, z } = L[who.id]; return { who, late: i * .5, yaw: 0, path: createPathMover([[dx, 0, dz - .7 - .15 * i], [dx, 0, dz + 1.6], [lerp(dx, x, .6), 0, lerp(dz, z, .62)], [x, 0, z]]) }; });
  const part = createPart([{ at: 0, x: home.x, z: home.z, yaw: .5 }, { at: F.ride + 1.5, yaw: 1.2 }, { at: F.family + .6, yaw: -2.2 }, { at: F.family + 4.5, yaw: -1.1 }, { at: F.read, yaw: 1.1 }, { at: S.give[0], yaw: -1.2 }, { at: S.near[0], to: S.near[1], x: home.x - 1.08, z: home.z + .37, yaw: -1.15 }, { at: S.back[0], to: S.back[1], x: home.x, z: home.z, yaw: .35 }, { at: F.hope + 1, yaw: 1.05 }, { at: F.end - 1.4, yaw: .6 }]);
  const atFeet = i => { const a = .35 + i * .2, r = 1.25 + .2 * (i % 2); return { x: home.x + Math.sin(a) * r, z: home.z + Math.cos(a) * r, yaw: a + Math.PI * .6 }; };
  const hiding = i => ({ x: -1.5 + .3 * i, z: 3.1 + .16 * (i % 2), yaw: Math.PI });
  const point = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, options) => sparkles.emit(Object.assign(point, { x, y, z }), options);

  /** Where a person's right hand (or left, for her) holds the letter, in the world. */
  const held = { from: new THREE.Vector3(), to: new THREE.Vector3(), last: new THREE.Vector3() };
  const inHand = (who, side, out) => { const wrist = who.joint(`${side}Wrist`); wrist.updateWorldMatrix(true, false); return wrist.localToWorld(out.set(0, -.1, .05)); };

  let storyTime = 0, passed = () => false;
  const film = createInvitationFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const longest = Math.max(...WONDERS.order.map(name => WONDERS[name].end));
  const wonder = createActionClock(longest, { onEnd() { resetTravel(heroine.travel); rest(); } });
  let next = 0, now = WONDERS.order[0], heading = 0, birdYaw = 0, stroke = 0, shadows = null;
  const closeUps = createCloseUps();
  const ready = () => !film.playing && !wonder.active && !heroine.busy && !closeUps.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() {
      if (!ready()) { sound('hello'); return; } // she is in the middle of something: a friendly answer
      now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; heading = home.yaw; wonder.start(); closeUps.block(WONDER_CINEMATICS[now].duration);
    },
  };

  /** Everybody as they are during play: the stepmother keeps the invitation in her hand. */
  function rest() {
    for (const one of [...family, herald]) resetTravel(one.travel); stepmother.travel.show = herald.travel.ride = 1;
    mice.eat = mice.dance = mice.cheer = 0; mice.speed = 3.4; mice.go(atFeet); cat.awake = 0;
    horse.walk = horse.bow = horse.low = 0; horse.look = .3; letter.bird = 0; gown.show(0, 0, spot);
  }
  function settled() {
    resetTravel(heroine.travel); rest(); if (!mice.arrived) mice.place(); yard.house.door = 0;
    for (const { who } of entrances) who.object.position.y = 0;
    horse.object.position.set(L.horse.x, 0, L.horse.z); horse.object.rotation.y = L.horse.yaw;
  }

  const CUES = [
    [.05, () => sound('morning')], [.5, () => sound('broom')], [3.4, () => sound('broom')], [F.ride + .1, () => sound('trot')], [F.ride + 3.2, () => sound('trot')], [S.ride[1] - .2, () => sound('neigh')],
    [S.fanfare[0] + .3, () => sound('fanfare')], [S.fanfare[0] + 2.3, () => sound('fanfare')], [S.door + .1, () => sound('door')], [S.enter[0] + 1, () => sound('heels')], [S.enter[0] + 3, () => sound('heels')],
    [S.show[0] + .2, () => sound('hear')], [S.show[0] + 2.2, () => sound('hear')], [S.give[0], () => sound('whoosh')], [S.give[1], () => { sound('kind'); sparkle(L.stepmother.x + .4, 1.5, L.stepmother.z + .3, { amount: 14, spread: .6, tint: 0xffe08a }); }],
    [S.joy[0], () => sound('joy')], [S.joy[0] + 2, () => sound('joy')], [F.wish + 1.2, () => { sound('dream'); sparkle(0, 1.6, .6, { amount: 12, spread: .8, tint: 0xffe08a }); }], [S.near[0], () => sound('steps')], [S.plead[0] + .2, () => sound('plead')],
    [S.no[0] + .3, () => sound('no')], [S.no[0] + 2.4, () => sound('no')], [F.sad + .3, () => sound('sigh')], [S.bow[0], () => sound('snort')], [S.curtsy[0], () => sound('curtsy')], [S.curtsy[0] + 1.6, () => sound('kind')],
  ];
  function act(t, dt) {
    const T = heroine.travel, during = (a, b, edge = .7) => between(t, a, b, edge), her = part.move(t, dt), ridden = drive.progress(stride(span(t, S.ride)));
    Object.assign(T, { weight: 1, ...her, sweep: hold(t, S.sweep, .6), wave: during(F.fanfare - 2.5, F.fanfare - .2, .6), gasp: during(F.fanfare + 1.2, F.fanfare + 4, .6), look: .35 * during(F.family + 5, F.read, .6) - .3 * during(F.wish + 3.5, F.ask, 1),
      wow: during(F.read + .8, F.letter, .8), joy: Math.max(during(0, F.ride + 1), during(F.wish, F.ask + 1), during(S.curtsy[0] - .8, F.end + 1)), gaze: .35 * during(F.wish + 1, F.wish + 4.5, 1.1), lean: .35 * during(F.ask + 2.2, F.no, .7), plead: hold(t, S.plead, .6), talk: during(S.plead[0], S.plead[1] - .6, .3),
      sad: during(S.no[0] + .8, S.bow[1]), droop: .75 * hold(t, S.droop, .9), offer: 0, curtsy: hold(t, S.curtsy, .8) });
    const beat = Math.sign(Math.cos(heroine.swing * .55)); if (beat !== stroke && T.sweep > .6) sparkle(her.x + Math.sin(her.yaw) * .8, .12, her.z + Math.cos(her.yaw) * .8, { amount: 5, spread: .3, speed: .5, size: .07, life: 1, tint: 0xe6cc9c }); stroke = beat;
    // The messenger trots up the drive, blows his trumpet and reads what the prince wrote.
    horse.object.position.set(ridden.position[0], 0, ridden.position[2]); horse.object.rotation.y = t < F.ride ? ridden.yaw : turnToward(horse.object.rotation.y, t > S.ride[1] - .8 ? L.horse.yaw : ridden.yaw, dt, 2);
    horse.walk = hold(t, [S.ride[0], S.ride[1] - .3], .6); horse.low = hold(t, [S.fanfare[0] - .4, S.fanfare[1]], .5); horse.bow = hold(t, S.bow, .9); horse.look = .3 * during(S.show[0], F.hope, 1) - .2 * during(F.hope, F.end + 1, .8);
    Object.assign(herald.travel, { trumpet: hold(t, S.fanfare, .5), show: hold(t, [S.show[0], S.give[0] + .3], .5), talk: during(S.show[0] + .4, F.letter, .3), look: -.4 * during(F.family + 1, F.read, .8), joy: during(F.hope, F.end + 1), nod: during(F.read + 3.4, F.letter, .5), point: 0 });
    // The stepfamily hurries out.
    yard.house.door = hold(t, [S.door - .2, S.enter[1] - 1], .7);
    for (const entrance of entrances) {
      const { who, late, path } = entrance, window = [S.enter[0] + late, S.enter[1] - 1 + late], { position: [x, , z], yaw } = path.progress(stride(span(t, window))), there = t > window[1] - .5;
      entrance.yaw = t < S.enter[0] ? 0 : turnToward(entrance.yaw, there ? (t > F.read && t < S.give[1] ? 1.15 : L[who.id].yaw) : yaw, dt, 3.2); who.object.position.y = onSteps(z);
      Object.assign(who.travel, { weight: 1, x, z, yaw: entrance.yaw, walk: hold(t, [window[0], window[1] - .3], .35), wow: during(F.read + 1, F.letter + .6, .5), joy: 0 });
    }
    for (const sister of [prunella, marigold]) { const first = sister === prunella; Object.assign(sister.travel, { clap: during(S.joy[0], S.joy[1] - (first ? 1.6 : 0), .5), cheer: first ? during(S.joy[1] - 2, S.joy[1], .6) : 0, hop: hold(t, S.joy, .4), laugh: first ? 0 : during(S.no[0] + 1.6, F.sad, .6), fan: first ? during(S.no[0], F.sad, .7) : during(F.hope, F.end + 1, .8), gasp: first ? during(S.bow[0] + .6, F.end + 1, .7) : 0, look: first ? .2 : 0 }); }
    Object.assign(stepmother.travel, { show: smooth((t - S.give[0]) / .8), joy: during(S.give[1], F.ask), cross: during(F.ask + 3, F.sad + 1), wag: hold(t, S.no, .6), talk: during(...S.no, .3), hips: during(F.hope, F.end + 1, .8), look: -.25 * during(F.letter + 4, F.wish, .7) });
    if (t < F.fanfare) mice.go(hiding); else mice.go(atFeet); mice.cheer = Math.max(during(F.fanfare + 1, F.family, .5), during(S.curtsy[0], F.end + 1, .5)); cat.awake = during(F.ride, F.sad);
    playCues(CUES, passed);
  }

  function work(n, dt) {
    const T = heroine.travel, W = WONDERS[now]; let want = home.yaw, x = home.x, z = home.z;
    if (n >= W.end) { wonder.stop(); return; }
    if (now === 'gown') { // two doves bring a sheet, and it is a ball gown for a dance
      const turned = smooth(span(n, W.turn)), wearing = n < W.off[0] ? span(n, W.wear) : 1 - span(n, W.off);
      gown.show(n < W.off[0] ? span(n, W.fly) : 1 - span(n, W.back), wearing, spot); T.gaze = Math.max(hold(n, [.5, 2], .6), hold(n, [W.off[1], 8.6], .6)); T.waltz = hold(n, W.dance, .7);
      heading = want = home.yaw + 2 * TAU * turned; x += .2 * Math.sin(TAU * 2 * turned) * T.waltz; z += .1 * (Math.cos(TAU * 2 * turned) - 1) * T.waltz;
      mice.dance = hold(n, W.dance, .5); prunella.travel.gasp = hold(n, [2.8, 5], .7); marigold.travel.gasp = hold(n, [3.2, 5.4], .7); herald.travel.wave = hold(n, [3.6, 6], .8); cat.awake = hold(n, [1, 8], .5);
      if (wonder.passed(.2) || wonder.passed(W.back[0])) sound('flutter');
      if (wonder.passed(W.wear[0])) { sound('dream'); sparkle(home.x, 1, home.z, { amount: 22, ring: .8, tint: 0xffe08a }); }
      if (wonder.passed(W.dance[0] + .3)) sound('waltz');
      if (wonder.passed(4.6)) sparkle(home.x, .4, home.z, { amount: 12, ring: 1.2, tint: 0xf8b4c8 });
      if (wonder.passed(W.off[0])) sound('sigh');
    } else if (now === 'letter') { // the invitation comes to her after all, as a paper bird
      letter.bird = Math.min(span(n, W.fold), 1 - span(n, W.unfold)); want = n < W.home[0] ? .25 : home.yaw; T.gaze = Math.max(hold(n, [1.1, 3.6], .6), hold(n, [6, 7.6], .6)); T.offer = hold(n, [W.land[0] - .5, W.leave[0]], .6);
      stepmother.travel.show = 1; stepmother.travel.gasp = hold(n, [1, 3.4], .7); prunella.travel.point = hold(n, [1.6, 3.6], .7); marigold.travel.gasp = hold(n, [2, 4], .7); mice.cheer = hold(n, [1.6, 7], .5); cat.awake = hold(n, [1, 8], .5);
      if (wonder.passed(W.fold[0]) || wonder.passed(W.unfold[0])) sound('paper');
      if (wonder.passed(W.away[0]) || wonder.passed(W.leave[0])) sound('flutter');
      if (wonder.passed(W.land[1])) { sound('kind'); sparkle(home.x + .4, 1.4, home.z + .6, { amount: 14, spread: .5, tint: 0xffe08a }); }
    } else { // the palace horse knows a princess when it sees one
      want = n < W.stroke[1] ? 1.05 : home.yaw; horse.bow = hold(n, W.bow, .8); horse.look = 0; herald.travel.wave = hold(n, [1.2, 3.6], .8); T.curtsy = hold(n, W.curtsy, .5); T.reach = .55 * hold(n, W.stroke, .7);
      prunella.travel.gasp = hold(n, [1.4, 3.8], .7); stepmother.travel.gasp = hold(n, [1.8, 4], .7); marigold.travel.fan = hold(n, [2, 5], .7); mice.cheer = hold(n, [1.2, 5.6], .5); cat.awake = hold(n, [.8, 6], .5);
      if (wonder.passed(W.bow[0])) sound('snort');
      if (wonder.passed(W.curtsy[0])) sound('curtsy');
      if (wonder.passed(W.stroke[0] + .5)) { sound('neigh'); sparkle(1.3, 2, .2, { amount: 14, spread: .6, tint: 0xf8b4c8 }); }
    }
    if (now !== 'gown') heading = turnToward(heading, want, dt, 2.6);
    Object.assign(T, { weight: 1, x, z, yaw: heading });
  }

  /** Puts the letter in the hand that has it, or on its way, once the people have moved. */
  function carry(t, n, dt) {
    const p = letter.object.position, last = held.last.copy(p); let yaw = stepmother.object.rotation.y - .5;
    if (film.playing) {
      const k = span(t, S.give), soft = smooth(k); letter.object.visible = t > S.show[0];
      inHand(herald, 'right', held.from); inHand(stepmother, 'right', held.to); p.lerpVectors(held.from, held.to, soft); p.y += arc(soft, .9);
      yaw = lerp(horse.object.rotation.y + .6, yaw, soft); birdYaw = yaw; letter.object.rotation.set(0, yaw, k > 0 && k < 1 ? -TAU * soft : 0); letter.object.scale.setScalar(Math.max(.02, smooth((t - S.show[0]) / .3)));
    } else {
      letter.object.visible = true; letter.object.scale.setScalar(1); inHand(stepmother, 'right', p);
      if (wonder.active && now === 'letter' && n > WONDERS.letter.away[0] && n < WONDERS.letter.home[1]) {
        const W = WONDERS.letter, a = -Math.PI / 2 + (n - W.away[0]) * 2.1, out = smooth(span(n, W.away)) * (1 - smooth(span(n, W.home))), perched = hold(n, [W.land[0], W.leave[0]], W.land[1] - W.land[0]);
        held.to.set(home.x + Math.sin(a) * 1.15, 2.6 + .18 * Math.sin(a * 1.7), home.z + Math.cos(a) * 1.15); inHand(heroine, 'left', held.from); held.from.y += .08; held.to.lerp(held.from, perched); p.lerp(held.to, out);
        const vx = p.x - last.x, vz = p.z - last.z; birdYaw = turnToward(birdYaw, perched > .6 ? heading + Math.PI : Math.hypot(vx, vz) > .004 ? Math.atan2(vx, vz) : birdYaw, dt, 4.5);
      } else birdYaw = turnToward(birdYaw, yaw, dt, 4.5);
      letter.object.rotation.set(0, birdYaw, 0);
    }
    letter.update(dt);
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0; let n = -1;
    if (film.playing) { act(storyTime, step); passed = () => false; }
    else { n = wonder.update(step); if (wonder.active) work(n, step); }
    closeUps.update(step);
    for (const thing of [horse, heroine, ...family, herald, mice, cat, yard, sky, gown, sparkles]) thing.update(step);
    carry(storyTime, n, step); shadows?.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [wonder, closeUps, part, horse, heroine, ...family, herald, cat, yard, sky, letter, gown]) thing.reset();
    shadows?.reset(); sparkles.clear(); next = stroke = heading = birdYaw = 0; now = WONDERS.order[0]; settled();
    if (film.playing) mice.go(hiding);
    mice.reset();
    for (const entrance of entrances) entrance.yaw = 0;
    update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeColoredParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, sun, { center: [.4, -1], half: 8.5 });
  const target = withCloseUps(closeUps, INVITATION_CLOSE_UPS, () => film.playing || wonder.active);
  return Object.assign(template.complete({ update, reset, music: MUSIC.invitation, tapTargets: [
    { id: heroine.id, object: heroine.object, hit: heroine.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[...family, herald, horse, mice, cat, ...yard.targets].map(target),
  ].map(toTapTarget) }), { watch: film });
}
