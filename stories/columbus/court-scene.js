import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { christopherPose } from './camera.js';
import { COURT_PLACES, createCourtFriends } from './court-friends.js';
import { HALL, createCourtHall } from './court.js';
import { createCrowd, crowdGround } from './crowd.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { shapesOf } from './props.js';
import { COURT_FOLK } from './townsfolk.js';

// Scene 4, "No, No, Yes!" (1492): Christopher bows before Queen Isabella and King Ferdinand.
// They shake their heads; he turns sadly to go; they call him back and say yes, and the
// trumpets sound. Every tap on him is the next: a grand bow, the agreement, the fanfare.
export const COURT_LAYOUT = Object.freeze({
  christopher: Object.freeze({ x: 0, z: 0, yaw: .1 }), king: Object.freeze({ x: -1.5, z: -5.1 }), queen: Object.freeze({ x: 1.5, z: -5.1 }),
});
const L = COURT_LAYOUT;
export const COURT_STEPS = Object.freeze({ come: [.8, 3], bow: [3.2, 4.4], no: [4.6, 6.2], leave: [6.4, 7.8], call: [7.6, 8.8], back: [8.6, 9.8], yes: [9.6, 11.4], turn: 11.2, cheer: [11.6, 12.9], settle: 13.8 });
const S = COURT_STEPS;
const folkGround = crowdGround(COURT_FOLK);
export const courtGround = (x, z) => Math.max(folkGround(x, z), Math.abs(x) > HALL.half - .7 || z < HALL.back + 1 ? HALL.height : 0, z < -4 && Math.abs(x) < 3.2 ? 3.6 : 0,
  ...Object.values(COURT_PLACES).map(([px, pz]) => (Math.hypot(x - px, z - pz) < 1 ? 2 : 0)));
export const COURT_POSE = christopherPose([0, .15, 0], { orbitGround: courtGround, turnLimit: .75 });
export const COURT_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 3, -6], angle: .2, distance: 9.4, height: 1.4 }, // the great hall
    { t: 3, look: [0, 1.4, -2.6], angle: .25, distance: 6, height: 1.8 }, // he bows
    { t: 5.4, look: [0, 2.2, -4.8], angle: -.1, distance: 4.8, height: .5 }, // no, no
    { t: 7.4, look: [.2, 1.4, -.4], angle: -.3, distance: 4.8, height: 1 }, // sadly away
    { t: 10.2, look: [0, 2, -3.4], angle: .15, distance: 7, height: 1.4 }, // yes!
    { t: 12.2, look: [0, 1.5, 0], angle: .1, distance: 5, height: 1 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['bow', 'scroll', 'fanfare']),
  bow: Object.freeze({ end: 7.4, turn: [0, 5.2], bow: [1, 3.4], nod: [3, 5], cheer: [5.8, 6.6] }),
  scroll: Object.freeze({ end: 7.6, show: [.5, 5.4], cheer: [5.9, 6.8] }),
  fanfare: Object.freeze({ end: 7.6, wave: [.6, 3.6], play: [.8, 5.6], cheer: [4.2, 6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  bow: view(7.6, { t: 1.6, look: [0, 1.5, -2], angle: .65, distance: 6.4, height: 1.4 }, { t: 5, look: [0, 1.8, -2.4], angle: .4, distance: 6.6, height: 1.6 }),
  scroll: view(7.8, { t: 1.6, look: [0, 1.6, 0], angle: .2, distance: 4.8, height: .7 }, { t: 5.2, look: [0, 1.6, 0], angle: -.2, distance: 4.6, height: .8 }),
  fanfare: view(7.8, { t: 1.8, look: [0, 2.2, -2], angle: .2, distance: 9, height: 1.6 }, { t: 5.4, look: [0, 2.2, -2], angle: -.2, distance: 8.6, height: 1.8 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

/** The signed agreement he holds up, rolling open. */
function createAgreement(THREE, scene, kit) {
  const scroll = addGroup(THREE, scene, 'Agreement'), sheet = addGroup(THREE, scroll, 'Agreement sheet'), s = shapesOf(THREE, kit)(sheet);
  s.box(0xfff0d0, 0, 0, 0, .9, 1.05, .03); for (let i = 0; i < 6; i++) s.box(0x2a1f22, 0, .34 - i * .11, .025, .64 - (i % 2) * .12, .025, .006); s.ball(0xa8262e, .2, -.38, .03, .11, .11, .04);
  const rolls = [.55, -.55].map(y => { const roll = addGroup(THREE, scroll, 'Agreement roll', 0, y, 0); shapesOf(THREE, kit)(roll).pipe(0xe8cc90, 0, 0, 0, .08, .08, 1.02, 8).rotation.z = Math.PI / 2; return roll; });
  const show = amount => { scroll.visible = amount > .01; sheet.scale.y = .001 + amount; rolls[0].position.y = .55 * amount; rolls[1].position.y = -.55 * amount; };
  show(0);
  return { scroll, show };
}

export function createCourtScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'court'), ...COURT_POSE, renderScene: scene, intro: COURT_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x2a2038, hemisphere: [0xfff2dc, 0x9a6a4a, 2.1], sun: { color: 0xffe0ac, intensity: 1.8, position: [-3, 9, 7] } });
  const sound = createStorySound(audio);
  createCourtHall(THREE, scene, kit);
  const friends = createCourtFriends(THREE, scene, kit, { sound });
  const man = createPerson(THREE, scene, kit, 'mapman', { ...L.christopher, sound });
  const king = createPerson(THREE, scene, kit, 'king', { ...L.king, sound }), queen = createPerson(THREE, scene, kit, 'queen', { ...L.queen, sound });
  for (const royal of [king, queen]) { royal.seated = true; royal.object.position.y = .42; }
  const crowd = createCrowd(THREE, scene, kit, COURT_FOLK, { sound });
  const agreement = createAgreement(THREE, scene, kit), sparkles = createSparkles(THREE, scene, { count: 60 });
  const come = createPathMover([[2.6, 0, .9], [.8, 0, -.8], [0, 0, -2]]), leave = createPathMover([[0, 0, -2], [0, 0, -.4]]), back = createPathMover([[0, 0, -.4], [0, 0, 0]]);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = -2;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  function calm() {
    for (const who of [man, king, queen]) resetTravel(who.travel);
    man.update(0); agreement.show(0);
  }

  function opening(t, dt) {
    const way = t < S.leave[0] ? come.progress(smooth(part(t, S.come))) : t < S.back[0] ? leave.progress(smooth(part(t, S.leave))) : back.progress(smooth(part(t, S.back)));
    const walking = hold(t, [S.come[0], S.come[1] - .3], .3) + hold(t, [S.leave[0] + .2, S.leave[1] - .3], .3);
    // To the thrones, away towards us, round to them again, and at last to us.
    const facing = t < S.come[1] - .3 ? way.yaw : t < S.leave[0] ? Math.PI : t < S.call[0] + .6 ? 0 : t < S.turn ? Math.PI : L.christopher.yaw;
    heading = turnToward(heading, facing, dt);
    Object.assign(man.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading, walk: walking,
      bow: hold(t, S.bow, .5) + .35 * hold(t, [S.leave[0], S.leave[1] - .4], .5), cheer: hold(t, S.cheer, .7) });
    for (const royal of [king, queen]) Object.assign(royal.travel, { no: hold(t, S.no, .5), wave: royal === queen ? hold(t, S.call, .7) : 0, nod: hold(t, S.yes, .5) });
    if (clock.passed(.1)) sound('court');
    if (clock.passed(S.come[0]) || clock.passed(S.leave[0])) sound('steps');
    if (clock.passed(S.bow[0])) sound('bow');
    if (clock.passed(S.no[0])) sound('no');
    if (clock.passed(S.call[0])) sound('hello');
    if (clock.passed(S.yes[0])) { sound('yes'); sparkle(0, 3.6, -5, 0xffe07a, 20); }
    if (clock.passed(S.yes[0] + .5)) sound('fanfare');
    if (clock.passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.8, 0, 0xffd23a); }
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .6), travel = man.travel;
    Object.assign(travel, { weight: 1, x: 0, z: 0, yaw: L.christopher.yaw, cheer });
    if (now === 'bow') { // a grand bow, and two royal nods
      const back = smooth(part(n, [I.turn[0], I.turn[0] + 1])) * (1 - smooth(part(n, [I.turn[1], I.turn[1] + 1])));
      Object.assign(travel, { yaw: L.christopher.yaw + (Math.PI - L.christopher.yaw) * back, bow: hold(n, I.bow, .7) });
      king.travel.nod = queen.travel.nod = hold(n, I.nod, .5);
      if (trick.passed(I.bow[0])) sound('bow');
      if (trick.passed(I.nod[0])) { sound('yes'); sparkle(0, 3.6, -5, 0xffe07a); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else if (now === 'scroll') { // here it is, signed and sealed
      const up = hold(n, I.show, .9);
      travel.lift = .62 * up;
      agreement.show(up);
      agreement.scroll.position.set(Math.sin(L.christopher.yaw) * .82, 1.62, Math.cos(L.christopher.yaw) * .82); agreement.scroll.rotation.y = L.christopher.yaw;
      if (trick.passed(I.show[0])) sound('scroll');
      if (trick.passed(2)) sparkle(0, 2.4, 1, 0xfff0a0);
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else { // blow the trumpets!
      travel.wave = hold(n, I.wave, .7);
      queen.travel.wave = king.travel.wave = hold(n, I.play, .7);
      if (trick.passed(I.play[0]) || trick.passed(3.4)) { sound('fanfare'); for (const x of [-4, 4]) sparkle(x, 3, -3, 0xffd23a, 16); }
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.8, 0, 0xffd23a); }
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t);
    for (const thing of [man, king, queen, crowd, friends, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, man, king, queen, crowd, friends]) thing.reset();
    for (const royal of [king, queen]) royal.object.position.y = .42;
    sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = -2; calm(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const plain = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
  return template.complete({ update, reset, music: MUSIC.court, tapTargets: [
    { id: 'christopher', object: man.object, hit: man.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[king, queen, ...crowd.targets, ...friends.targets].map(plain),
  ].map(toTapTarget) });
}
