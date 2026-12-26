import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { FAR } from '../../core/outside.js';
import { createStorySound } from './audio.js';
import { leonardoPose } from './camera.js';
import { LOGGIA, LOGGIA_PLACES, createLoggia, createLoggiaFriends } from './loggia.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createPortrait } from './portrait.js';
import { TAU, shapesOf } from './props.js';
import { createRico } from './rico.js';

// Scene 8, "The Smiling Lady": a loggia in Florence, about 1503. Lisa sits, a lute plays,
// a jester juggles and Leonardo paints; her painted smile widens. Every tap on him is the
// next: the smile grows, the lute plays a song, the jester juggles high.
export const SMILE_LAYOUT = Object.freeze({
  leonardo: Object.freeze({ x: 0, z: 0, yaw: .15 }), rico: Object.freeze({ x: -1.5, y: .46, z: .9, yaw: .7 }),
  lisa: Object.freeze({ x: -2.3, z: -1.4, yaw: .55 }), painting: Object.freeze({ x: 1.85, z: -1, yaw: -.35 }),
  musician: Object.freeze({ x: -4.4, z: -3.2, yaw: .7 }), jester: Object.freeze({ x: 4.2, z: -2.6, yaw: -.6 }),
});
const L = SMILE_LAYOUT;
/** Where he stands to paint: beside the panel, facing it. */
const PAINT = Object.freeze({ x: .75, z: -.25, yaw: 2.2 });
export const SMILE_STEPS = Object.freeze({ paint: [1.4, 6.8], juggle: [5, 10.4], step: [7.2, 9], smile: [8.4, 11.6], cheer: [11.6, 12.8], settle: 13.8 });
const S = SMILE_STEPS;
export const smileGround = (x, z) => Math.max(
  Math.abs(x) > LOGGIA.half - .6 || z < LOGGIA.back + 1 ? 7.8 : 0,
  Math.hypot(x - L.painting.x, z - L.painting.z) < 1.2 ? 3.1 : 0, Math.hypot(x - L.lisa.x, z - L.lisa.z) < 1.1 ? 2.1 : 0,
  Math.hypot(x - L.musician.x, z - L.musician.z) < 1 ? 2.5 : 0, Math.hypot(x - L.jester.x, z - L.jester.z) < 1 ? 3 : 0);
export const SMILE_POSE = leonardoPose([0, .1, 0], { orbitGround: smileGround, turnLimit: .75 });
export const SMILE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 2, -12], angle: .12, distance: 14, height: 2.4 }, // the river and the hills
    { t: 2.4, look: [-2.6, 1.5, -1.8], angle: .2, distance: 5.4, height: .8 }, // Lisa and the lute
    { t: 5, look: [1.6, 1.8, -.9], angle: -.35, distance: 4.4, height: .7 }, // stroke by stroke
    { t: 7.6, look: [2.6, 1.7, -2], angle: -.25, distance: 6, height: 1.1 }, // the jester
    { t: 9.8, look: [1.85, 2, -1], angle: -.35, distance: 3, height: .2 }, // is her smile bigger?
    { t: 12.2, look: [0, 1.6, -.6], angle: .05, distance: 6, height: 1 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['smile', 'music', 'juggle']),
  smile: Object.freeze({ end: 8, smile: [.6, 5.4], point: [.4, 3.6], cheer: [5.8, 7.2] }),
  music: Object.freeze({ end: 8, play: [.3, 6], nod: [1, 5.4], turn: [1.2, 5.4], cheer: [6, 7.2] }),
  juggle: Object.freeze({ end: 8, juggle: [.4, 5.6], cheer: [5.8, 7.2], wave: [1, 4.4] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  smile: view(8.2, { t: 1.8, look: [1.85, 2, -1], angle: -.35, distance: 3.2, height: .2 }, { t: 5.4, look: [1.85, 2, -1], angle: -.25, distance: 3, height: .2 }),
  music: view(8.2, { t: 1.8, look: [-2.8, 1.6, -2], angle: .25, distance: 6, height: 1 }, { t: 5.6, look: [-2.8, 1.6, -2], angle: -.05, distance: 6, height: 1.2 }),
  juggle: view(8.2, { t: 1.8, look: [3, 2.2, -1.8], angle: -.3, distance: 6.4, height: .6 }, { t: 5.6, look: [3, 2.2, -1.8], angle: -.05, distance: 6.4, height: 1 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

/** The brush, the lute, the jester's balls and the notes of the song. */
function createBits(THREE, scene, kit) {
  const own = shapesOf(THREE, kit), brush = addGroup(THREE, scene, 'Paint brush'), b = own(brush);
  b.pipe(0xb98250, 0, 0, 0, .025, .025, .5, 6).rotation.x = Math.PI / 2; b.ball(0xc8606a, 0, 0, .3, .05, .05, .09);
  const balls = [0xffd23a, 0x3f6ac4, 0xd8443a].map(tint => { const one = addGroup(THREE, scene, 'Juggling ball'); own(one).ball(tint, 0, 0, 0, .13); return one; });
  const notes = Array.from({ length: 6 }, (_, i) => { const note = addGroup(THREE, scene, 'Music note'), n = own(note), tint = [0x3f6ac4, 0xd8443a, 0x3f8a4a][i % 3]; n.ball(tint, 0, 0, 0, .1, .075, .05); n.box(tint, .09, .18, 0, .025, .36, .025); n.box(tint, .15, .33, 0, .13, .06, .025); return note; });
  const hide = () => { brush.visible = false; for (const one of [...balls, ...notes]) one.visible = false; };
  hide();
  const at = L.jester, hand = [at.x + Math.sin(at.yaw) * .55, at.z + Math.cos(at.yaw) * .55], side = [Math.cos(at.yaw), -Math.sin(at.yaw)];
  return { brush, hide,
    juggle(amount, n) { balls.forEach((ball, i) => { const a = (n * .9 + i / 3) % 1, across = (a - .5) * .9; ball.visible = amount > .05; ball.position.set(hand[0] + side[0] * across, 1.3 + amount * 1.5 * 4 * a * (1 - a), hand[1] + side[1] * across); ball.scale.setScalar(.001 + .999 * amount); }); },
    song(amount, n) { notes.forEach((note, i) => { const a = (n * .32 + i / 6) % 1; note.visible = amount > .05; note.position.set(L.musician.x + .5 + 1.9 * a, 1.7 + 1.5 * a + .15 * Math.sin(n * 3 + i), L.musician.z + .7 + .8 * a); note.scale.setScalar(.001 + amount * Math.sin(a * Math.PI)); }); },
  };
}

export function createSmileScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'smile'), ...SMILE_POSE, framing: { far: FAR }, renderScene: scene, intro: SMILE_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xbfe0ee, fog: [45, 110], fogColor: 0xd8e4dc, hemisphere: [0xfff4e0, 0x9a7458, 1.9], sun: { color: 0xffdca8, intensity: 1.8, position: [-6, 8, 8] } });
  const sound = createStorySound(audio);
  createLoggia(THREE, scene, kit);
  const friends = createLoggiaFriends(THREE, scene, kit, { sound });
  const man = createPerson(THREE, scene, kit, 'maestro', { ...L.leonardo, sound });
  const lisa = createPerson(THREE, scene, kit, 'lisa', { ...L.lisa, sound }), musician = createPerson(THREE, scene, kit, 'musician', { ...L.musician, sound }), jester = createPerson(THREE, scene, kit, 'jester', { ...L.jester, sound });
  lisa.seated = true;
  // Her chair and the folds of her long skirt.
  const chair = shapesOf(THREE, kit)(addGroup(THREE, scene, 'Chair', L.lisa.x, 0, L.lisa.z, L.lisa.yaw));
  chair.box(0x8a3a4a, 0, .52, -.12, .95, .14, .8); for (const x of [-.4, .4]) for (const z of [-.45, .22]) chair.box(0x6a4428, x, .23, z, .09, .46, .09); chair.box(0x6a4428, 0, 1.15, -.55, .95, 1.2, .1); chair.ball(0xc89a3a, 0, 1.8, -.55, .12);
  chair.pipe(0x34493c, 0, .34, .5, .3, .52, .68, 12);
  // The lute in the player's arms.
  const lute = shapesOf(THREE, kit)(addGroup(THREE, musician.object, 'Lute', 0, 1.18, .42));
  lute.ball(0xc08a4c, -.12, 0, 0, .3, .24, .13); lute.ball(0x4a2e22, -.12, 0, .13, .08, .08, .02); lute.box(0x6a4428, .34, .1, .02, .6, .08, .06).rotation.z = .3;
  const stool = shapesOf(THREE, kit)(addGroup(THREE, scene, 'Stool', L.rico.x, 0, L.rico.z));
  stool.pipe(0x9a6a40, 0, .4, 0, .48, .48, .1, 14); for (let i = 0; i < 3; i++) stool.pipe(0x7a5030, .3 * Math.sin(i * 2.1), .18, .3 * Math.cos(i * 2.1), .06, .07, .38, 6);
  const rico = createRico(THREE, scene, kit, { ...L.rico, sound });
  const painting = createPortrait(THREE, scene, kit, { ...L.painting, sound });
  const bits = createBits(THREE, scene, kit), sparkles = createSparkles(THREE, scene, { count: 70 });
  const stepOut = createPathMover([[PAINT.x, 0, PAINT.z], [.4, 0, .35], [0, 0, 0]]);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = PAINT.yaw;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  const onSmile = () => sparkle(L.painting.x - .1, 2, L.painting.z + .4, 0xfff2a8, 18);
  const people = [man, lisa, musician, jester];
  function calm() {
    bits.hide(); painting.smile = 0; painting.painted = 1; friends.state.pounce = 0; rico.look = rico.hop = rico.copy = 0;
    for (const who of people) Object.assign(who.travel, { weight: 0, walk: 0, paint: 0, draw: 0, point: 0, cheer: 0, wave: 0, nod: 0, gaze: 0 });
    lisa.travel.draw = .7; musician.travel.draw = .8;
    for (const who of people) who.update(0);
  }
  function holdBrush(amount) {
    const yaw = man.travel.weight ? man.travel.yaw : L.leonardo.yaw;
    bits.brush.visible = amount > .1;
    bits.brush.position.set(man.object.position.x + Math.sin(yaw) * .66 - Math.cos(yaw) * .3, 1.5 + .08 * Math.sin(man.travel.paint * 9), man.object.position.z + Math.cos(yaw) * .66 + Math.sin(yaw) * .3);
    bits.brush.rotation.set(0, yaw, 0); bits.brush.scale.setScalar(.001 + .999 * amount);
  }
  const stand = (who, at, more) => Object.assign(who.travel, { weight: 1, x: at.x, z: at.z, yaw: at.yaw, ...more });
  /** Lisa keeps her hands folded, the player holds the lute. */
  const atRest = () => { stand(lisa, L.lisa, { draw: .7 }); stand(musician, L.musician, { draw: .8 }); stand(jester, L.jester, { draw: 0 }); };

  function opening(t, dt) {
    const paint = hold(t, [S.paint[0], S.paint[1] - .6], .6), way = stepOut.progress(smooth(part(t, S.step)));
    heading = t < S.step[0] ? PAINT.yaw : turnToward(heading, t < S.step[1] - .4 ? way.yaw : L.leonardo.yaw, dt);
    atRest();
    stand(man, { x: way.position[0], z: way.position[2], yaw: heading }, { walk: hold(t, [S.step[0], S.step[1] - .3], .4), paint, point: hold(t, [9.6, 10.8], .6), cheer: hold(t, S.cheer, .7) });
    holdBrush(paint);
    painting.painted = smooth(part(t, S.paint)); painting.smile = hold(t, S.smile, 1.2);
    bits.song(hold(t, [1, 11], .8), t);
    const juggling = hold(t, S.juggle, .8); jester.travel.draw = juggling; bits.juggle(juggling, t);
    lisa.travel.nod = hold(t, [3, 4.2], .6); jester.travel.cheer = musician.travel.cheer = 0;
    friends.state.pounce = hold(t, [S.juggle[0] + 1, S.juggle[1] - 1], .6);
    rico.look = hold(t, [1.6, 11], .7); rico.hop = hold(t, [9.8, 11], .5); rico.copy = hold(t, S.cheer, .6);
    if (clock.passed(.1) || clock.passed(3.4) || clock.passed(6.8)) sound('lute');
    if (clock.passed(S.paint[0]) || clock.passed(4)) sound('dab');
    if (clock.passed(S.juggle[0]) || clock.passed(7.6)) sound('jingle');
    if (clock.passed(5.8)) sound('meow');
    if (clock.passed(S.smile[0])) { sound('angel'); onSmile(); }
    if (clock.passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.8, 0, 0xffd23a); }
  }

  function work(n, dt) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7);
    atRest(); stand(man, L.leonardo, { cheer });
    if (now === 'smile') { // look at her smile
      painting.smile = hold(n, I.smile, 1.2); man.travel.point = hold(n, I.point, .7); rico.look = painting.smile; rico.hop = cheer; lisa.travel.nod = hold(n, [3, 5.2], .7);
      if (trick.passed(I.smile[0])) { sound('angel'); onSmile(); }
      if (trick.passed(3)) { sound('magic'); onSmile(); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else if (now === 'music') {
      bits.song(hold(n, I.play, .8), n); lisa.travel.nod = musician.travel.nod = hold(n, I.nod, .7);
      man.travel.yaw = L.leonardo.yaw + TAU * smooth(part(n, I.turn)); rico.copy = hold(n, I.nod, .7);
      if (trick.passed(I.play[0]) || trick.passed(2.4) || trick.passed(4.5)) sound('lute');
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else {
      const juggling = hold(n, I.juggle, .8); jester.travel.draw = juggling; bits.juggle(juggling, n); friends.state.pounce = hold(n, [1.4, 4.8], .6);
      jester.travel.cheer = hold(n, [6, 7.1], .7); man.travel.wave = hold(n, I.wave, .7); rico.hop = rico.copy = cheer;
      if (trick.passed(I.juggle[0]) || trick.passed(2.6) || trick.passed(4.4)) sound('jingle');
      if (trick.passed(1.6)) sound('meow');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(3.6, 3, -2.2, 0xffd23a, 18); }
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t, step);
    for (const thing of [...people, painting, friends, rico, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, ...people, painting, friends, rico]) thing.reset();
    lisa.seated = true; sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = PAINT.yaw; calm(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.smile, tapTargets: [
    { ...targetOf(man), cinematic: story.cinematic, onTap: story.onTap },
    ...[lisa, musician, jester, painting, rico, ...friends.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
