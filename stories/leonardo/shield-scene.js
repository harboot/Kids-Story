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
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, shapesOf } from './props.js';
import { createRico } from './rico.js';
import { createShield } from './shield.js';
import { createStudioFriends, studioFriendsGround } from './studio-friends.js';
import { DOOR, ROOM, createStudio } from './studio.js';

// Scene 2, "The Monster Shield": evening in young Leonardo's room. He dabs the last paint
// on a round shield, Father opens the door, the monster seems to wake and Father jumps.
// Then they both laugh. Every tap on Leonardo is the next: the monster roars, he paints
// some more, and a swirl of painted colours dances round him.
export const SHIELD_LAYOUT = Object.freeze({
  leonardo: Object.freeze({ x: 0, z: 0, yaw: .15 }), shield: Object.freeze({ x: 1.55, z: -.7, yaw: -.3 }),
  rico: Object.freeze({ x: -1.6, y: .46, z: .5, yaw: .7 }), piero: Object.freeze({ x: -2.3, z: -1.2, yaw: .9 }), door: Object.freeze({ x: DOOR.x, z: ROOM.back + .8 }),
});
const L = SHIELD_LAYOUT;
/** Where he stands to paint: beside the shield, facing it. */
const PAINT = Object.freeze({ x: .72, z: -.05, yaw: 2.25 });
export const SHIELD_STEPS = Object.freeze({ paint: [.4, 3.6], father: [2.4, 5.6], step: [3.8, 5.2], wake: [6, 9], jump: [6.4, 8.4], laugh: [9.2, 11.4], cheer: [11.6, 12.8], settle: 14 });
const S = SHIELD_STEPS;
export const shieldGround = (x, z) => Math.max(studioFriendsGround(x, z),
  Math.abs(x) > ROOM.half - .5 || z < ROOM.back + 1 ? ROOM.height : 0,
  Math.hypot(x - L.shield.x, z - L.shield.z) < 1.1 ? 2.5 : 0, Math.hypot(x - L.piero.x, z - L.piero.z) < .9 ? 2.4 : 0);
export const SHIELD_POSE = leonardoPose([0, .1, 0], { orbitGround: shieldGround, turnLimit: .75 });
export const SHIELD_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-2.4, 3.4, -6], angle: .15, distance: 7.6, height: .2 }, // evening at the window
    { t: 2.4, look: [1.4, 1.5, -.6], angle: -.3, distance: 4.4, height: 1.2 }, // the last dabs of paint
    { t: 4.4, look: [-3, 1.6, -2.4], angle: .3, distance: 6, height: 1.4 }, // Father comes in
    { t: 6.2, look: [1.5, 1.5, -.7], angle: -.25, distance: 4, height: .7 }, // the monster wakes
    { t: 8, look: [-1.2, 1.8, -.8], angle: .05, distance: 6, height: 1.1 }, // Father jumps
    { t: 10.4, look: [-.4, 1.5, -.3], angle: .15, distance: 5.6, height: 1.2 }, // they laugh
    { t: 12.6, look: [0, 1.4, 0], angle: .1, distance: 4.8, height: 1 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['roar', 'paint', 'colours']),
  roar: Object.freeze({ end: 7.6, wake: [.6, 4.6], point: [.2, 3], jump: [1.2, 3.4], cheer: [5.2, 6.4] }),
  paint: Object.freeze({ end: 8, go: [0, 1.6], paint: [1.4, 5.2], back: [4.8, 6.4], cheer: [6.4, 7.2] }),
  colours: Object.freeze({ end: 8, swirl: [.3, 6.4], turn: [1.2, 5.6], cheer: [1.8, 4], wave: [5, 6.6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  roar: view(7.8, { t: 1.6, look: [.9, 1.5, -.5], angle: -.2, distance: 4.2, height: .9 }, { t: 5, look: [-.4, 1.6, -.5], angle: .15, distance: 5.8, height: 1.1 }),
  paint: view(8.2, { t: 1.8, look: [1.1, 1.5, -.5], angle: -.35, distance: 4.2, height: 1.3 }, { t: 5, look: [1.1, 1.5, -.5], angle: -.1, distance: 4, height: 1 }),
  colours: view(8.2, { t: 1.8, look: [0, 1.8, 0], angle: .2, distance: 5.6, height: 1 }, { t: 5.6, look: [0, 1.8, 0], angle: -.25, distance: 5.6, height: 1.3 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const lerp = (a, b, k) => a + (b - a) * k;

/** His brush and palette, and the blobs of colour that fly round him. */
function createPaints(THREE, scene, kit) {
  const own = shapesOf(THREE, kit), brush = addGroup(THREE, scene, 'Paint brush'), b = own(brush);
  b.pipe(0xb98250, 0, 0, 0, .025, .025, .5, 6).rotation.x = Math.PI / 2; b.ball(0xd8452e, 0, 0, .3, .05, .05, .09);
  const blobs = [0xd8452e, 0xffc23a, 0x3f8fd8, 0x5aba4a, 0xc98ae0, 0xff8a3a, 0x6ad8d0, 0xff6aa8].map(tint => { const one = addGroup(THREE, scene, 'Colour blob'), o = own(one); o.ball(tint, 0, 0, 0, .14, .11, .14); o.ball(tint, .12, -.08, 0, .06); o.ball(tint, -.1, -.1, .04, .045); return one; });
  const hide = () => { brush.visible = false; for (const one of blobs) one.visible = false; };
  hide();
  return { brush, blobs, hide };
}

export function createShieldScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'shield'), ...SHIELD_POSE, framing: { far: FAR }, renderScene: scene, intro: SHIELD_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x2a2038, fog: [40, 100], fogColor: 0x3a2c40, hemisphere: [0xffe6c4, 0x6a4a52, 1.9], sun: { color: 0xffb870, intensity: 1.5, position: [-4, 7, 8] } });
  const sound = createStorySound(audio);
  createStudio(THREE, scene, kit);
  const friends = createStudioFriends(THREE, scene, kit, { sound });
  const boy = createPerson(THREE, scene, kit, 'painter', { ...L.leonardo, sound }), father = createPerson(THREE, scene, kit, 'piero', { ...L.piero, sound });
  const shield = createShield(THREE, scene, kit, { ...L.shield, sound });
  // Rico's stool.
  const stool = shapesOf(THREE, kit)(addGroup(THREE, scene, 'Stool', L.rico.x, 0, L.rico.z));
  stool.pipe(0x9a6a40, 0, .4, 0, .5, .5, .1, 14); for (let i = 0; i < 3; i++) stool.pipe(0x7a5030, .3 * Math.sin(i * 2.1), .18, .3 * Math.cos(i * 2.1), .06, .07, .38, 6);
  const rico = createRico(THREE, scene, kit, { ...L.rico, sound });
  const paints = createPaints(THREE, scene, kit), sparkles = createSparkles(THREE, scene, { count: 70 });
  const enter = createPathMover([[L.door.x, 0, L.door.z], [-4.4, 0, -3.6], [L.piero.x, 0, L.piero.z]]);
  const stepOut = createPathMover([[PAINT.x, 0, PAINT.z], [.45, 0, .45], [0, 0, 0]]);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = PAINT.yaw, fatherHeading = 0;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  function calm() {
    paints.hide(); friends.state.curtain = 0; shield.wake = 0; shield.painted = 1; rico.look = rico.hop = rico.copy = 0;
    Object.assign(boy.travel, { weight: 0, walk: 0, paint: 0, point: 0, cheer: 0, wave: 0, nod: 0, gaze: 0 });
    Object.assign(father.travel, { weight: 0, walk: 0, startle: 0, nod: 0, cheer: 0 });
    boy.update(0); father.update(0);
  }
  /** The brush in front of his painting hand. */
  function holdBrush(amount) {
    const yaw = boy.travel.weight ? boy.travel.yaw : L.leonardo.yaw;
    paints.brush.visible = amount > .1;
    paints.brush.position.set(boy.object.position.x + Math.sin(yaw) * .62 - Math.cos(yaw) * .28, 1.38 + .08 * Math.sin(boy.travel.paint * 9), boy.object.position.z + Math.cos(yaw) * .62 + Math.sin(yaw) * .28);
    paints.brush.rotation.set(0, yaw, 0); paints.brush.scale.setScalar(.001 + .999 * amount);
  }

  function opening(t, dt) {
    const paint = hold(t, S.paint, .6), step = smooth(part(t, S.step)), way = stepOut.progress(step);
    const facing = t < S.step[0] ? PAINT.yaw : t < S.step[1] - .4 ? way.yaw : L.leonardo.yaw;
    heading = t < S.step[0] ? PAINT.yaw : turnToward(heading, facing, dt);
    const laugh = hold(t, S.laugh, .7);
    Object.assign(boy.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading, walk: hold(t, [S.step[0], S.step[1] - .2], .4),
      paint, point: hold(t, [S.wake[0] - .2, S.wake[0] + 1.8], .7), nod: laugh, cheer: hold(t, S.cheer, .7) });
    holdBrush(paint);
    const go = enter.progress(smooth(part(t, S.father)));
    fatherHeading = t < S.father[0] ? enter.progress(.02).yaw : turnToward(fatherHeading, t < S.father[1] - .5 ? go.yaw : L.piero.yaw, dt);
    Object.assign(father.travel, { weight: 1, x: go.position[0] - .5 * hold(t, S.jump, .6), z: go.position[2], yaw: fatherHeading, walk: hold(t, [S.father[0], S.father[1] - .2], .5),
      startle: hold(t, S.jump, .6), nod: laugh, cheer: hold(t, S.cheer, .7) });
    father.object.visible = t > S.father[0] - .2;
    shield.painted = smooth(part(t, [1, 3.4])); shield.wake = hold(t, S.wake, .8);
    friends.state.curtain = hold(t, [5, 10], 1);
    rico.look = hold(t, [1, 5], .7); rico.hop = hold(t, S.jump, .5); rico.copy = hold(t, S.cheer, .6);
    if (clock.passed(.1)) sound('evening');
    if (clock.passed(.8)) sound('dab');
    if (clock.passed(S.father[0])) { sound('creak'); sound('steps'); }
    if (clock.passed(5)) sound('curtain');
    if (clock.passed(S.wake[0])) { sound('roar'); sparkle(L.shield.x, 2.1, L.shield.z, 0xbfffd0, 16); }
    if (clock.passed(S.jump[0])) sound('boo');
    if (clock.passed(S.laugh[0])) sound('giggle');
    if (clock.passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.6, 0, 0xffd23a); }
  }

  function work(n, dt) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], travel = boy.travel;
    Object.assign(travel, { weight: 1, x: 0, z: 0, yaw: L.leonardo.yaw, cheer: hold(n, I.cheer, .7) });
    Object.assign(father.travel, { weight: 1, x: L.piero.x, z: L.piero.z, yaw: L.piero.yaw });
    father.object.visible = true;
    if (now === 'roar') {
      shield.wake = hold(n, I.wake, .8); travel.point = hold(n, I.point, .7); travel.nod = hold(n, I.cheer, .6);
      father.travel.startle = hold(n, I.jump, .6); father.travel.x = L.piero.x - .4 * father.travel.startle; father.travel.nod = hold(n, I.cheer, .6);
      rico.hop = hold(n, I.jump, .5);
      if (trick.passed(I.wake[0])) { sound('roar'); sparkle(L.shield.x, 2.1, L.shield.z, 0xbfffd0, 16); }
      if (trick.passed(I.jump[0])) sound('boo');
      if (trick.passed(I.cheer[0])) sound('giggle');
    } else if (now === 'paint') { // back to the easel for a few more dabs
      const to = smooth(part(n, I.go)) * (1 - smooth(part(n, I.back))), moving = Math.max(hold(n, I.go, .4), hold(n, I.back, .4));
      const way = stepOut.progress(1 - to), want = n < I.go[1] - .4 ? way.yaw + Math.PI : n < I.back[0] ? PAINT.yaw : n < I.back[1] - .4 ? way.yaw : L.leonardo.yaw;
      heading = turnToward(heading, want, dt);
      Object.assign(travel, { x: way.position[0], z: way.position[2], yaw: heading, walk: moving, paint: hold(n, I.paint, .6) });
      holdBrush(travel.paint);
      shield.wake = .35 * hold(n, [3.6, 5.6], .7); rico.look = travel.paint;
      if (trick.passed(I.paint[0])) sound('dab');
      if (trick.passed(2.6) || trick.passed(3.8)) sparkle(L.shield.x, 1.8, L.shield.z + .3, 0xffe07a, 10);
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else { // the colours leave the pots and dance round him
      const out = hold(n, I.swirl, 1.2);
      Object.assign(travel, { yaw: L.leonardo.yaw + TAU * smooth(part(n, I.turn)), gaze: hold(n, I.cheer, .8), wave: hold(n, I.wave, .7) });
      paints.blobs.forEach((one, i) => {
        const a = i / paints.blobs.length * TAU + 1.6 * n;
        one.visible = out > .02; one.position.set(Math.sin(a) * 1.35 * out, lerp(.2, 1.7 + .5 * Math.sin(i * 2.4 + n * 2), out), Math.cos(a) * 1.35 * out); one.scale.setScalar(.001 + .999 * out);
      });
      rico.hop = hold(n, I.cheer, .7);
      if (trick.passed(I.swirl[0])) sound('flutter');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.6, 0, 0xffa8d8, 18); }
      if (trick.passed(I.wave[0])) sound('hello');
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else {
      father.object.visible = true;
      if (trick.update(step) >= 0 && trick.active) work(trick.t, step);
    }
    for (const thing of [boy, father, shield, friends, rico, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, boy, father, shield, friends, rico]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = PAINT.yaw; fatherHeading = 0; calm(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.shield, tapTargets: [
    { ...targetOf(boy), cinematic: story.cinematic, onTap: story.onTap },
    ...[father, shield, rico, ...friends.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
