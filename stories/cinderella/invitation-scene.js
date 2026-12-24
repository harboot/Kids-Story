import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createCat, createMice } from './animals.js';
import { createStorySound } from './audio.js';
import { cinderellaPose } from './camera.js';
import { createHorse, mount } from './horse.js';
import { createInvitation, createPretendGown } from './invitation.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, arc, lerp } from './props.js';
import { addSky } from './sky.js';
import { YARD, createYard, yardGround } from './yard.js';

// Scene 2, "The Royal Invitation": a royal messenger rides into the yard and blows his
// trumpet. The stepfamily hurries out of the door, the invitation flies to the stepmother,
// and the sisters jump for joy. Cinderella asks to come too, but her stepmother shakes her
// head. Every tap on her is the next of three wonders: a pretend ball gown, a paper bird
// made of the invitation, and a bow from the palace horse.
export const INVITATION_LAYOUT = Object.freeze({
  cinderella: Object.freeze({ x: 0, z: .4, yaw: .12 }), horse: Object.freeze({ x: 2.9, z: -.6, yaw: -1.2 }),
  stepmother: Object.freeze({ x: -2.1, z: -.2, yaw: 1.05 }), prunella: Object.freeze({ x: -3.5, z: -.6, yaw: .8 }), marigold: Object.freeze({ x: -1.2, z: -2.2, yaw: .35 }),
  cat: Object.freeze({ x: .95, z: -3.6, yaw: .2 }),
});
const L = INVITATION_LAYOUT, FAMILY = ['stepmother', 'prunella', 'marigold'];
export const INVITATION_STEPS = Object.freeze({ sweep: [-1, 1.9], ride: [0, 3.1], fanfare: [3.2, 4.9], door: 3.4, enter: [3.6, 6], show: [5.1, 6.3], give: [6.2, 7.1], joy: [7.2, 8.7], plead: [8.5, 10.2], no: [9.9, 11.5], droop: [11.2, 12.9], settle: 13.8 });
const S = INVITATION_STEPS;
export const invitationGround = (x, z) => {
  const near = ({ x: px, z: pz }, r) => Math.hypot(x - px, z - pz) < r;
  return Math.hypot(x - 3.1, z + .7) < 1.15 ? 2.7 : FAMILY.some(who => near(L[who], .8)) ? 2 : near(L.cat, 1) ? .8 : yardGround(x, z);
};
export const INVITATION_POSE = cinderellaPose([L.cinderella.x, L.cinderella.z], { orbitGround: invitationGround });
export const INVITATION_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [8, 1.6, 1.8], angle: -.5, distance: 6, height: 1.6 }, // a horse on the drive
    { t: 2, look: [4.6, 1.7, .4], angle: -.25, distance: 5.6, height: 1.2 },
    { t: 3.6, look: [2.6, 2, -.5], angle: .1, distance: 4.4, height: .7 }, // the trumpet
    { t: 5.2, look: [-1.2, 1.5, -4.2], angle: -.12, distance: 7, height: 1.2 }, // out they come
    { t: 6.6, look: [.3, 1.6, -.8], angle: .05, distance: 6.2, height: 1 }, // the letter flies
    { t: 7.8, look: [-2.6, 1.4, -.7], angle: .3, distance: 4.4, height: .7 },
    { t: 9.3, look: [-.9, 1.5, .1], angle: .15, distance: 4, height: .7 }, // may I come too?
    { t: 10.8, look: [-1.2, 1.5, 0], angle: .25, distance: 3.8, height: .7 },
    { t: 12.3, look: [0, 1.4, .4], angle: .2, distance: 3.2, height: .8 },
  ],
});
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

export function createInvitationScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'invitation'), ...INVITATION_POSE, renderScene: scene, intro: INVITATION_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xbfe4f4, fog: [50, 125], fogColor: 0xdff0ee, hemisphere: [0xf4faff, 0x9aa868, 2.1], sun: { color: 0xfff0cc, intensity: 1.9, position: [6, 12, 9] } });
  const sky = addSky(THREE, scene, { top: 0x4aa0e4, mid: 0xa4d8f4, horizon: 0xeaf6ee, sun: { direction: [.55, .72, .3], color: 0xfff6cc, size: 6 }, shade: 0x8a949c });
  const sound = createStorySound(audio), yard = createYard(THREE, scene, kit, { sound });
  const person = (who, home = L[who]) => createPerson(THREE, scene, kit, who, { ...home, sound });
  const heroine = person('cinderella'), family = FAMILY.map(who => person(who)), [stepmother, prunella, marigold] = family, herald = person('herald', { x: 0, z: 0, yaw: 0 });
  const horse = createHorse(THREE, scene, kit, { ...L.horse, sound }); mount(THREE, horse.saddle, herald);
  const mice = createMice(THREE, scene, kit, { sound }), cat = createCat(THREE, scene, kit, { ...L.cat, sound });
  const letter = createInvitation(THREE, scene, kit), home = L.cinderella, spot = [home.x, home.z], gown = createPretendGown(THREE, scene, kit, heroine, [YARD.washing[0] + .6, 1.9, YARD.washing[1] - .6]), sparkles = createSparkles(THREE, scene, { count: 60 });

  const drive = createPathMover([[15.5, 0, 4.4], [10, 0, 2.7], [5.5, 0, .5], [L.horse.x, 0, L.horse.z]]);
  // Out of the door, down the steps, to their places. The house is solid: indoors they are hidden.
  const [dx, dz] = YARD.door, onSteps = z => .48 * smooth((-6.6 - z) / 1.1);
  const entrances = family.map((who, i) => { const { x, z } = L[who.id]; return { who, late: i * .28, yaw: 0, path: createPathMover([[dx, 0, dz - .7 - .15 * i], [dx, 0, dz + 1.6], [lerp(dx, x, .6), 0, lerp(dz, z, .62)], [x, 0, z]]) }; });
  const atFeet = i => { const a = .35 + i * .2, r = 1.25 + .2 * (i % 2); return { x: home.x + Math.sin(a) * r, z: home.z + Math.cos(a) * r, yaw: a + Math.PI * .6 }; };
  const hiding = i => ({ x: -1.5 + .3 * i, z: 3.1 + .16 * (i % 2), yaw: Math.PI });
  const point = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, options) => sparkles.emit(Object.assign(point, { x, y, z }), options);

  /** Where a person's right hand (or left, for her) holds the letter, in the world. */
  const held = { from: new THREE.Vector3(), to: new THREE.Vector3(), last: new THREE.Vector3() };
  const inHand = (who, side, out) => { const wrist = who.joint(`${side}Wrist`); wrist.updateWorldMatrix(true, false); return wrist.localToWorld(out.set(0, -.1, .05)); };

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !heroine.busy || reducedMotion(), onSettle: settled });
  const longest = Math.max(...WONDERS.order.map(name => WONDERS[name].end));
  const wonder = createActionClock(longest, { onEnd() { resetTravel(heroine.travel); rest(); } });
  let next = 0, now = WONDERS.order[0], heading = 0, birdYaw = 0;
  const ready = () => clock.settled && !wonder.active && !heroine.busy;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() {
      if (!ready()) { sound('hello'); return; } // she is in the middle of something: a friendly answer
      now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; heading = home.yaw; wonder.start();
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

  function opening(t, dt) {
    const T = heroine.travel, trot = smooth(span(t, S.ride) * .5 + .5) * 2 - 1, ridden = drive.progress(Math.max(0, trot));
    const want = t < 1.7 ? .3 : t < 6.5 ? 1.15 : t < S.droop[1] ? -1.2 : home.yaw; heading = t < .05 ? .3 : turnToward(heading, want, dt, 2.6);
    Object.assign(T, { weight: 1, x: home.x, z: home.z, yaw: heading, sweep: hold(t, S.sweep, .5), curtsy: hold(t, [4.7, 5.6], .5), gasp: hold(t, [2.2, 3.7], .7), plead: hold(t, S.plead, .6), droop: hold(t, S.droop, .6) });
    // The messenger trots up the drive and blows his trumpet.
    horse.object.position.set(ridden.position[0], 0, ridden.position[2]); horse.object.rotation.y = t < .05 ? ridden.yaw : turnToward(horse.object.rotation.y, t > S.ride[1] - .6 ? L.horse.yaw : ridden.yaw, dt, 2);
    horse.walk = 1 - smooth((t - S.ride[1] + .6) / .7); horse.low = hold(t, [S.fanfare[0] - .4, S.fanfare[1]], .5); horse.look = t > S.settle - 2 ? .3 : 0;
    Object.assign(herald.travel, { trumpet: hold(t, S.fanfare, .5), show: hold(t, [S.show[0], S.give[0] + .2], .5) });
    // The stepfamily hurries out.
    yard.house.door = hold(t, [S.door, S.enter[1] - .6], .6);
    for (const entrance of entrances) {
      const { who, late, path } = entrance, window = [S.enter[0] + late, S.enter[1] + late], { position: [x, , z], yaw } = path.progress(smooth(span(t, window)));
      entrance.yaw = t < .05 ? 0 : turnToward(entrance.yaw, t < window[1] - .5 ? yaw : L[who.id].yaw, dt, 3.2); who.object.position.y = onSteps(z);
      Object.assign(who.travel, { weight: 1, x, z, yaw: entrance.yaw, walk: hold(t, [window[0], window[1] - .35], .3) });
    }
    prunella.travel.clap = marigold.travel.clap = hold(t, S.joy, .5); prunella.travel.hop = marigold.travel.hop = hold(t, S.joy, .4); prunella.travel.fan = hold(t, [S.no[0], 12.8], .6); marigold.travel.laugh = hold(t, [S.no[0] + .5, 12.4], .6);
    stepmother.travel.show = smooth((t - S.give[0]) / .6); stepmother.travel.wag = hold(t, S.no, .6);
    if (t < S.ride[1]) mice.go(hiding); else mice.go(atFeet); mice.cheer = hold(t, [4.4, 6.4], .4); cat.awake = hold(t, [1, 12], .4);
    if (clock.passed(.05)) { sound('trot'); sound('morning'); }
    if (clock.passed(S.ride[1] - .3)) sound('neigh');
    if (clock.passed(S.fanfare[0] + .15)) sound('fanfare');
    if (clock.passed(S.door)) sound('door');
    if (clock.passed(S.enter[0] + .5)) sound('heels');
    if (clock.passed(S.show[0] + .1)) sound('hear');
    if (clock.passed(S.give[0])) sound('whoosh');
    if (clock.passed(S.give[1])) { sound('kind'); sparkle(L.stepmother.x + .4, 1.5, L.stepmother.z + .3, { amount: 14, spread: .6, tint: 0xffe08a }); }
    if (clock.passed(S.joy[0])) sound('joy');
    if (clock.passed(S.plead[0] + .2)) sound('plead');
    if (clock.passed(S.no[0] + .3)) sound('no');
    if (clock.passed(S.droop[0] + .3)) sound('sigh');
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
    if (!clock.settled) {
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
    const step = dt > 0 ? dt : 0, t = clock.update(step); let n = -1;
    if (!clock.settled) opening(t, step);
    else { n = wonder.update(step); if (wonder.active) work(n, step); }
    for (const thing of [horse, heroine, ...family, herald, mice, cat, yard, sky, gown, sparkles]) thing.update(step);
    carry(t, n, step);
  }
  function reset() {
    for (const thing of [clock, wonder, horse, heroine, ...family, herald, cat, yard, sky, letter, gown]) thing.reset();
    sparkles.clear(); next = heading = birdYaw = 0; now = WONDERS.order[0]; rest(); mice.go(hiding); mice.reset();
    for (const entrance of entrances) entrance.yaw = 0;
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.invitation, tapTargets: [
    { ...targetOf(heroine), cinematic: story.cinematic, onTap: story.onTap },
    ...[...family, herald, horse, mice, cat, ...yard.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
