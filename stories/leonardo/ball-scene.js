import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { FAR } from '../../core/outside.js';
import { createStorySound } from './audio.js';
import { leonardoPose } from './camera.js';
import { HOIST_PLACES, createHoist, createSquareFriends } from './hoist.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { DOME, createPiazza } from './piazza.js';
import { TAU, shapesOf } from './props.js';
import { createRico } from './rico.js';

// Scene 4, "The Golden Ball": a morning in Florence, 1471. Marco turns the winch, the
// giant golden ball goes up past the dome and onto the lantern, the bell rings and
// Leonardo draws the machine that did it. Every tap on him is the next: the ball comes
// down a little and goes up again, his drawing of wheels comes alive, the town cheers.
export const BALL_LAYOUT = Object.freeze({
  leonardo: Object.freeze({ x: 0, z: 0, yaw: .15 }), rico: Object.freeze({ x: -1.6, y: .72, z: .6, yaw: .7 }),
  master: Object.freeze({ x: 2.2, z: -2, yaw: -.3 }), nina: Object.freeze({ x: -2.6, z: -1.2, yaw: .5 }),
  marco: Object.freeze({ around: HOIST_PLACES.winch, radius: 1.45, angle: .6 }),
});
const L = BALL_LAYOUT;
export const BALL_STEPS = Object.freeze({ wind: [1.4, 9.4], rise: [1.6, 9.8], look: [.8, 7.6], draw: [8, 11], cheer: [10.8, 12.4], settle: 13.8 });
const S = BALL_STEPS;
export const ballGround = (x, z) => Math.max(
  z < DOME.z + DOME.radius + .4 && Math.abs(x) < 5.4 ? DOME.top : 0, Math.abs(x) > 9 ? 7 : 0, Math.hypot(x - 8, z + 11) < 2 ? 10 : 0,
  Math.hypot(x - L.marco.around[0], z - L.marco.around[1]) < 2 ? 2.4 : 0, Math.hypot(x - HOIST_PLACES.gears[0], z - HOIST_PLACES.gears[1]) < 1.4 ? 2.2 : 0,
  Math.hypot(x - L.master.x, z - L.master.z) < .9 ? 2.5 : 0, Math.hypot(x - L.nina.x, z - L.nina.z) < .8 ? 1.8 : 0);
export const BALL_POSE = leonardoPose([0, 0, 0], { orbitGround: ballGround, turnLimit: 1 });
export const BALL_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 8, -12], angle: .12, distance: 17, height: -2.5 }, // the great dome
    { t: 2, look: [-1.8, 2, -5], angle: .35, distance: 8, height: .9 }, // heave ho at the winch
    { t: 4.6, look: [0, 5, -8.4], angle: .05, distance: 13, height: -1.8 }, // up it goes
    { t: 7.4, look: [0, 10, -10], angle: -.2, distance: 16, height: -5 },
    { t: 9.8, look: [0, 10.5, -13], angle: -.05, distance: 15, height: -4 }, // onto the lantern
    { t: 11.8, look: [0, 1.4, 0], angle: .1, distance: 5, height: 1 }, // Leonardo's drawing
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['hoist', 'machine', 'bells']),
  hoist: Object.freeze({ end: 8, down: [.4, 3], up: [3.4, 6.2], point: [.3, 6], cheer: [6.2, 7.2] }),
  machine: Object.freeze({ end: 8, draw: [.3, 3], page: [1.4, 6.2], cheer: [6.2, 7.2] }),
  bells: Object.freeze({ end: 8, ring: [.4, 5.8], turn: [1, 5.4], cheer: [1.2, 5.6], wave: [6, 7.2] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  hoist: view(8.2, { t: 1.6, look: [0, 8, -10], angle: .1, distance: 14, height: -4 }, { t: 6, look: [0, 9.5, -12], angle: -.15, distance: 15, height: -4 }),
  machine: view(8.2, { t: 1.8, look: [.5, 1.6, 0], angle: .1, distance: 4.8, height: .7 }, { t: 5.8, look: [.7, 1.8, 0], angle: -.15, distance: 4.6, height: .5 }),
  bells: view(8.2, { t: 1.8, look: [2.5, 4.5, -7], angle: -.1, distance: 12, height: -1.5 }, { t: 5.6, look: [0, 1.8, 0], angle: .2, distance: 6, height: 1.2 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

/** His little book, and the big drawing of the machine that floats up beside him. */
function createDrawing(THREE, scene, kit) {
  const own = shapesOf(THREE, kit), book = addGroup(THREE, scene, 'Sketch book'), b = own(book);
  b.box(0xf6e8c4, 0, 0, 0, .46, .34, .03); b.box(0x8a5a38, 0, 0, -.025, .5, .38, .02); b.box(0x5a3a2a, 0, 0, .02, .012, .32, .004);
  const page = addGroup(THREE, scene, 'Machine drawing', 1.35, 1.9, .2, -.2), p = own(page), INK = 0x8a5a38;
  p.box(0xf6e8c4, 0, 0, -.03, 1.35, 1.05, .03); p.box(INK, 0, -.38, 0, 1.05, .035, .01); p.box(INK, .42, -.02, 0, .035, .72, .01); p.box(INK, .14, .34, 0, .6, .035, .01); p.box(INK, -.16, .15, 0, .02, .36, .01); p.ball(0xe0a02a, -.16, -.08, 0, .11, .11, .015);
  const wheels = [[-.3, -.2, .2, 1], [.08, -.22, .14, -1.5]].map(([x, y, r, speed]) => {
    const wheel = addGroup(THREE, page, 'Drawn wheel', x, y, .02), w = own(wheel);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; w.box(INK, Math.cos(a) * r, Math.sin(a) * r, 0, .065, .03, .008).rotation.z = a; }
    for (let i = 0; i < 2; i++) w.box(INK, 0, 0, 0, r * 1.8, .018, .008).rotation.z = i * Math.PI / 2;
    return { wheel, speed };
  });
  let turn = 0;
  const hide = () => { book.visible = page.visible = false; turn = 0; };
  hide();
  return { book, page, hide,
    show(amount, dt) { page.visible = amount > .02; page.scale.setScalar(.001 + .999 * amount); page.position.y = 1.5 + .45 * amount; turn += dt * 2.5 * amount; for (const { wheel, speed } of wheels) wheel.rotation.z = turn * speed; } };
}

export function createBallScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'ball'), ...BALL_POSE, framing: { far: FAR }, renderScene: scene, intro: BALL_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x9ed4f4, fog: [45, 110], fogColor: 0xcfe4f0, hemisphere: [0xfff6e8, 0x9a7a5a, 2], sun: { color: 0xffedc4, intensity: 1.8, position: [-5, 10, 8] } });
  const sound = createStorySound(audio);
  createPiazza(THREE, scene, kit);
  const hoist = createHoist(THREE, scene, kit, { sound }), friends = createSquareFriends(THREE, scene, kit, { sound });
  const home = { x: L.marco.around[0] + L.marco.radius * Math.sin(L.marco.angle), z: L.marco.around[1] + L.marco.radius * Math.cos(L.marco.angle), yaw: L.marco.angle + Math.PI / 2 };
  const boy = createPerson(THREE, scene, kit, 'apprentice', { ...L.leonardo, sound });
  const master = createPerson(THREE, scene, kit, 'verrocchio', { ...L.master, sound }), marco = createPerson(THREE, scene, kit, 'marco', { ...home, sound }), nina = createPerson(THREE, scene, kit, 'nina', { ...L.nina, sound });
  // Rico's barrel.
  const barrel = shapesOf(THREE, kit)(addGroup(THREE, scene, 'Barrel', L.rico.x, 0, L.rico.z));
  barrel.pipe(0xa8703e, 0, .36, 0, .42, .42, .72, 12); for (const y of [.14, .58]) barrel.pipe(0x5a5a62, 0, y, 0, .44, .44, .06, 12);
  const rico = createRico(THREE, scene, kit, { ...L.rico, sound });
  const drawing = createDrawing(THREE, scene, kit), sparkles = createSparkles(THREE, scene, { count: 70 });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active;
  let next = 0, now = TRICKS.order[0];
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.4, tint });
  const onTop = () => sparkle(0, DOME.top + 1.4, DOME.z + 1.2, 0xfff2a8, 22);
  const people = [boy, master, marco, nina];
  function calm() {
    drawing.hide(); hoist.state.rise = 1; friends.state.wind = friends.state.ring = 0; rico.look = rico.hop = rico.copy = 0;
    for (const who of people) { Object.assign(who.travel, { weight: 0, walk: 0, draw: 0, point: 0, cheer: 0, wave: 0, nod: 0, gaze: 0 }); who.update(0); }
  }
  /** The book in front of him while he draws. */
  function holdBook(amount) {
    const yaw = boy.travel.weight ? boy.travel.yaw : L.leonardo.yaw;
    drawing.book.visible = amount > .1;
    drawing.book.position.set(boy.object.position.x + Math.sin(yaw) * .6, 1.22, boy.object.position.z + Math.cos(yaw) * .6);
    drawing.book.rotation.set(-.6, yaw, 0, 'YXZ'); drawing.book.scale.setScalar(.001 + .999 * amount);
  }
  const stand = (who, at, more) => Object.assign(who.travel, { weight: 1, x: at.x, z: at.z, yaw: at.yaw, ...more });
  /** Marco pushes the winch bar round, once, and ends where he began. */
  function push(k, walking) {
    const a = L.marco.angle + TAU * k;
    Object.assign(marco.travel, { weight: 1, x: L.marco.around[0] + L.marco.radius * Math.sin(a), z: L.marco.around[1] + L.marco.radius * Math.cos(a), yaw: a + Math.PI / 2, walk: walking });
    hoist.state.turn = TAU * k;
  }

  function opening(t, dt) {
    const wind = smooth(part(t, S.wind)), pulling = hold(t, [S.wind[0], S.wind[1] - .4], .5), draw = hold(t, S.draw, .7);
    hoist.state.rise = smooth(part(t, S.rise)); friends.state.wind = pulling; friends.state.ring = hold(t, [9.8, 11.6], .8);
    push(wind, pulling);
    // Leonardo turns to watch the ball, then turns back and draws what he saw.
    const turned = smooth(part(t, [S.look[0], S.look[0] + 1.2])) - smooth(part(t, [S.look[1], S.look[1] + 1.2]));
    stand(boy, { ...L.leonardo, yaw: L.leonardo.yaw + (Math.PI - .35) * turned }, { point: hold(t, [3, 6], .8), draw, cheer: hold(t, S.cheer, .7) });
    holdBook(draw);
    stand(master, L.master, { point: hold(t, [1.6, 3.6], .7), nod: hold(t, [9.8, 10.4], .6), cheer: hold(t, S.cheer, .7) });
    stand(nina, L.nina, { gaze: hold(t, [2, 9.6], .8), cheer: hold(t, S.cheer, .7) });
    drawing.show(hold(t, [8.8, 11.6], .8), dt);
    rico.look = hold(t, [2, 9.4], .7); rico.hop = hold(t, [10, 11.2], .5); rico.copy = hold(t, S.cheer, .6);
    if (clock.passed(.1)) sound('morning');
    if (clock.passed(S.wind[0]) || clock.passed(3.6) || clock.passed(5.8) || clock.passed(7.8)) sound('heave');
    if (clock.passed(2.6) || clock.passed(6.8)) sound('creak');
    if (clock.passed(S.draw[0])) sound('draw');
    if (clock.passed(S.rise[1])) { sound('chime'); onTop(); }
    if (clock.passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.7, 0, 0xffd23a); }
  }

  function work(n, dt) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7);
    stand(boy, L.leonardo, { cheer }); stand(master, L.master); stand(marco, home); stand(nina, L.nina, { cheer });
    if (now === 'hoist') { // down a little, and heave it up again
      const down = smooth(part(n, I.down)), up = smooth(part(n, I.up)), moving = hold(n, [I.down[0], I.up[1] - .6], .5);
      hoist.state.rise = 1 - .7 * down + .7 * up; friends.state.wind = moving;
      push(-.5 * down + .5 * up, moving);
      boy.travel.point = hold(n, I.point, .7); rico.look = hold(n, I.point, .7);
      if (trick.passed(I.down[0])) sound('creak');
      if (trick.passed(I.up[0])) sound('heave');
      if (trick.passed(I.up[1])) { sound('chime'); onTop(); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else if (now === 'machine') { // the drawing of his wheels comes alive
      const draw = hold(n, I.draw, .7), show = hold(n, I.page, .9);
      boy.travel.draw = draw; holdBook(draw); drawing.show(show, dt); friends.state.wind = show;
      master.travel.nod = hold(n, [3, 5.6], .7); rico.look = show; rico.hop = cheer;
      if (trick.passed(I.draw[0])) sound('draw');
      if (trick.passed(I.page[0])) { sound('magic'); sparkle(1.35, 2, .5, 0xfff2a8); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else { // the bell rings and everybody cheers
      friends.state.ring = hold(n, I.ring, .8);
      boy.travel.yaw = L.leonardo.yaw + TAU * smooth(part(n, I.turn)); boy.travel.wave = hold(n, I.wave, .7);
      master.travel.cheer = nina.travel.cheer = cheer; rico.hop = rico.copy = cheer;
      if (trick.passed(I.ring[0])) { sound('chime'); sparkle(8, 8, -9.6, 0xfff2a8, 18); }
      if (trick.passed(2.8)) { sound('chime'); onTop(); }
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.7, 0, 0xffd23a, 18); }
      if (trick.passed(I.wave[0])) sound('hello');
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t, step);
    for (const thing of [...people, hoist, friends, rico, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, ...people, hoist, friends, rico]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; calm(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.ball, tapTargets: [
    { ...targetOf(boy), cinematic: story.cinematic, onTap: story.onTap },
    ...[master, marco, nina, rico, ...hoist.targets, ...friends.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
