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
import { COURT, createCourtyard } from './courtyard.js';
import { HORSE_PLACES, createHorses } from './horses.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, shapesOf } from './props.js';
import { createRico } from './rico.js';

// Scene 5, "The Giant Horse": Milan, about 1493. Leonardo draws a real horse first, then
// goes to his horse of clay, as tall as a house, and gives it its head. Children run up
// to its feet. Every tap on him is the next: the real horse poses for a drawing, the clay
// horse seems to come alive, the children race round and cheer.
export const HORSE_LAYOUT = Object.freeze({
  leonardo: Object.freeze({ x: 0, z: 0, yaw: .15 }), rico: Object.freeze({ x: -1.7, y: .66, z: .7, yaw: .7 }),
  study: Object.freeze({ x: 1.9, z: -1.1, yaw: 1.9 }), work: Object.freeze({ x: -.3, z: -3.6, yaw: -2.55 }),
  nina: Object.freeze({ x: -3.3, z: -3.2, yaw: .6 }), paolo: Object.freeze({ x: 1.1, z: -4.4, yaw: -.2 }),
});
const L = HORSE_LAYOUT;
export const HORSE_STEPS = Object.freeze({ study: [1.6, 5], go: [5, 6.6], make: [6.6, 9.4], back: [9.6, 11.2], run: [7.4, 10], cheer: [11.4, 12.8], settle: 13.8 });
const S = HORSE_STEPS;
export const horseGround = (x, z) => Math.max(
  Math.abs(x) > COURT.half - .8 || z < COURT.back + .8 ? 8 : 0,
  Math.hypot(x - HORSE_PLACES.giant[0], z - HORSE_PLACES.giant[1]) < 3.8 ? 7.4 : 0,
  Math.hypot(x - HORSE_PLACES.steed[0], z - HORSE_PLACES.steed[1]) < 1.8 ? 3.2 : 0,
  Math.hypot(x - HORSE_PLACES.ladder[0], z - HORSE_PLACES.ladder[1]) < 1.1 ? 4.2 : 0,
  Math.hypot(x - HORSE_PLACES.drawings[0], z - HORSE_PLACES.drawings[1]) < 1.2 ? 1.3 : 0);
export const HORSE_POSE = leonardoPose([0, 0, 0], { orbitGround: horseGround, turnLimit: 1 });
export const HORSE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-1.8, 4.6, -6.4], angle: .15, distance: 12, height: -2.2 }, // as tall as a house
    { t: 2.4, look: [2.3, 1.6, -1.4], angle: -.25, distance: 6, height: 1 }, // the real horse
    { t: 4.6, look: [2.3, 1.6, -1.4], angle: .1, distance: 5.2, height: .8 },
    { t: 7, look: [-.8, 3, -5], angle: .1, distance: 9.5, height: .4 }, // at work on the clay
    { t: 9.2, look: [-1.2, 3.6, -5.8], angle: -.25, distance: 10.5, height: -.8 },
    { t: 11.6, look: [0, 1.7, -.8], angle: .1, distance: 6, height: 1 }, // all done
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['study', 'alive', 'children']),
  study: Object.freeze({ end: 8, draw: [.4, 5.6], nod: [1.2, 5], page: [2, 5.6], cheer: [6.2, 7.2] }),
  alive: Object.freeze({ end: 8, alive: [.6, 5.6], point: [.4, 4], cheer: [5.6, 7] }),
  children: Object.freeze({ end: 8, run: [.4, 5.8], cheer: [5.6, 7.1], wave: [1, 4.6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  study: view(8.2, { t: 1.8, look: [2, 1.7, -1.2], angle: -.2, distance: 5.6, height: 1 }, { t: 5.8, look: [2, 1.7, -1.2], angle: .15, distance: 5.4, height: .9 }),
  alive: view(8.2, { t: 1.8, look: [-1.4, 3.8, -5.6], angle: .2, distance: 11, height: -1 }, { t: 5.4, look: [-1.4, 3.8, -5.6], angle: -.2, distance: 11, height: -.4 }),
  children: view(8.2, { t: 1.8, look: [-1, 1.4, -3], angle: -.15, distance: 8.5, height: 2 }, { t: 5.4, look: [-1, 1.4, -3], angle: .2, distance: 8, height: 1.8 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

/** His book, and the horse he draws, which floats up to be seen. */
function createSketch(THREE, scene, kit) {
  const own = shapesOf(THREE, kit), book = addGroup(THREE, scene, 'Sketch book'), b = own(book);
  b.box(0xf6e8c4, 0, 0, 0, .46, .34, .03); b.box(0x8a5a38, 0, 0, -.025, .5, .38, .02); b.box(0x5a3a2a, 0, 0, .02, .012, .32, .004);
  const page = addGroup(THREE, scene, 'Horse drawing', 1.7, 2.6, -.8, -.15), p = own(page), INK = 0x8a5a38;
  p.box(0xf6e8c4, 0, 0, -.03, 1.35, 1.05, .03); p.ball(INK, -.05, -.05, 0, .34, .18, .012); p.ball(INK, .34, .2, 0, .1, .23, .012).rotation.z = -.55; p.ball(INK, .5, .34, 0, .15, .09, .012).rotation.z = -.5; p.ball(INK, -.43, -.04, 0, .06, .2, .012).rotation.z = -.5;
  for (const [x, a] of [[-.27, -.1], [-.13, .15], [.12, -.1], [.3, .7]]) p.box(INK, x, -.29, 0, .045, .28, .012).rotation.z = a;
  const hide = () => { book.visible = page.visible = false; };
  hide();
  return { book, page, hide, show(amount) { page.visible = amount > .02; page.scale.setScalar(.001 + .999 * amount); page.position.y = 2.1 + .5 * amount; } };
}

export function createHorseScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'horse'), ...HORSE_POSE, framing: { far: FAR }, renderScene: scene, intro: HORSE_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xf8d8a0, fog: [45, 110], fogColor: 0xf6dcb0, hemisphere: [0xfff0d8, 0x9a6a48, 1.9], sun: { color: 0xffcc88, intensity: 1.9, position: [-7, 7, 8] } });
  const sound = createStorySound(audio);
  createCourtyard(THREE, scene, kit);
  const horses = createHorses(THREE, scene, kit, { sound });
  const man = createPerson(THREE, scene, kit, 'maestro', { ...L.leonardo, sound });
  const nina = createPerson(THREE, scene, kit, 'nina', { ...L.nina, sound }), paolo = createPerson(THREE, scene, kit, 'paolo', { ...L.paolo, sound });
  // Rico sits on an upturned bucket.
  const bucket = shapesOf(THREE, kit)(addGroup(THREE, scene, 'Bucket', L.rico.x, 0, L.rico.z));
  bucket.pipe(0x8a8a94, 0, .33, 0, .34, .44, .66, 12); bucket.pipe(0x5a5a62, 0, .66, 0, .36, .36, .05, 12);
  const rico = createRico(THREE, scene, kit, { ...L.rico, sound });
  const sketch = createSketch(THREE, scene, kit), sparkles = createSparkles(THREE, scene, { count: 70 });
  const walk = (from, via, to) => createPathMover([[from.x, 0, from.z], via, [to.x, 0, to.z]]);
  const toWork = walk(L.study, [.8, 0, -2.4], L.work), home = walk(L.work, [.4, 0, -1.6], L.leonardo);
  // The children run in from the sides.
  const ninaIn = walk({ x: -7.5, z: -.8 }, [-5, 0, -2.4], L.nina), paoloIn = walk({ x: 7, z: -6.6 }, [3.6, 0, -5.4], L.paolo);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = L.study.yaw, turns = [0, 0];
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.6, tint });
  const onHorse = () => sparkle(-.2, 6.2, -5.4, 0xfff2a8, 22);
  const people = [man, nina, paolo];
  function calm() {
    sketch.hide(); Object.assign(horses.state, { made: 1, alive: 0, nod: 0 }); rico.look = rico.hop = rico.copy = 0;
    for (const who of people) { Object.assign(who.travel, { weight: 0, walk: 0, draw: 0, paint: 0, point: 0, cheer: 0, wave: 0, nod: 0, gaze: 0 }); who.update(0); }
  }
  function holdBook(amount) {
    const yaw = man.travel.weight ? man.travel.yaw : L.leonardo.yaw;
    sketch.book.visible = amount > .1;
    sketch.book.position.set(man.object.position.x + Math.sin(yaw) * .62, 1.24, man.object.position.z + Math.cos(yaw) * .62);
    sketch.book.rotation.set(-.6, yaw, 0, 'YXZ'); sketch.book.scale.setScalar(.001 + .999 * amount);
  }
  const stand = (who, at, more) => Object.assign(who.travel, { weight: 1, x: at.x, z: at.z, yaw: at.yaw, ...more });

  function opening(t, dt) {
    // Draw the real horse, walk to the clay one, give it its head, step back to the front.
    let at = L.study, want = L.study.yaw, moving = 0;
    if (t >= S.back[0]) { const way = home.progress(smooth(part(t, S.back))); at = { x: way.position[0], z: way.position[2] }; want = t < S.back[1] - .4 ? way.yaw : L.leonardo.yaw; moving = hold(t, [S.back[0], S.back[1] - .3], .3); }
    else if (t >= S.go[0]) { const way = toWork.progress(smooth(part(t, S.go))); at = { x: way.position[0], z: way.position[2] }; want = t < S.go[1] - .4 ? way.yaw : L.work.yaw; moving = hold(t, [S.go[0], S.go[1] - .3], .3); }
    heading = turnToward(heading, want, dt);
    const draw = hold(t, [S.study[0], S.study[1] - .6], .6);
    stand(man, { x: at.x, z: at.z, yaw: heading }, { walk: moving, draw, paint: hold(t, [S.make[0], S.make[1] - .7], .6), cheer: hold(t, S.cheer, .7) });
    holdBook(draw);
    sketch.show(hold(t, [2.6, 4.2], .7));
    horses.state.nod = hold(t, [2, 4.2], .7);
    horses.state.made = smooth(part(t, S.make));
    horses.state.alive = hold(t, [9.4, 10.2], .7);
    [[nina, ninaIn, L.nina], [paolo, paoloIn, L.paolo]].forEach(([child, path, place], i) => {
      const way = path.progress(smooth(part(t, S.run)));
      turns[i] = t < S.run[0] ? path.progress(.02).yaw : turnToward(turns[i], t < S.run[1] - .5 ? way.yaw : place.yaw, dt);
      stand(child, { x: way.position[0], z: way.position[2], yaw: turns[i] }, { walk: hold(t, [S.run[0], S.run[1] - .3], .4), gaze: hold(t, [10, 11], .6), cheer: hold(t, S.cheer, .7) });
    });
    rico.look = hold(t, [2, 10], .7); rico.hop = hold(t, [9.8, 11], .5); rico.copy = hold(t, S.cheer, .6);
    if (clock.passed(.1)) { sound('morning'); sound('snort'); }
    if (clock.passed(S.study[0])) sound('draw');
    if (clock.passed(3)) sound('neigh');
    if (clock.passed(S.go[0]) || clock.passed(S.run[0])) sound('steps');
    if (clock.passed(S.make[0]) || clock.passed(8)) sound('clay');
    if (clock.passed(S.make[1])) { sound('magic'); onHorse(); }
    if (clock.passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.8, 0, 0xffd23a); }
  }

  /** A child skips once round a small ring that begins and ends where they stand. */
  function skip(child, place, k, moving, side) {
    const r = .9, a0 = place.yaw - side * Math.PI / 2, a = a0 + side * TAU * k;
    Object.assign(child.travel, { x: place.x - r * Math.sin(a0) + r * Math.sin(a), z: place.z - r * Math.cos(a0) + r * Math.cos(a), yaw: a + side * Math.PI / 2, walk: moving });
  }

  function work(n, dt) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7);
    stand(man, L.leonardo, { cheer }); stand(nina, L.nina, { cheer }); stand(paolo, L.paolo, { cheer });
    if (now === 'study') { // he turns to his model and draws it
      const turned = smooth(part(n, [.2, 1.4])) - smooth(part(n, [5.6, 6.8])), draw = hold(n, I.draw, .6);
      man.travel.yaw = L.leonardo.yaw + 1.5 * turned; man.travel.draw = draw; holdBook(draw);
      sketch.show(hold(n, I.page, .8)); horses.state.nod = hold(n, I.nod, .8); rico.look = draw;
      if (trick.passed(I.draw[0])) sound('draw');
      if (trick.passed(I.nod[0])) sound('neigh');
      if (trick.passed(I.page[0])) { sound('magic'); sparkle(1.7, 2.6, -.5, 0xfff2a8); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else if (now === 'alive') { // for a moment the clay horse seems to come alive
      horses.state.alive = hold(n, I.alive, .9); man.travel.point = hold(n, I.point, .7);
      nina.travel.gaze = paolo.travel.gaze = hold(n, I.point, .7); rico.look = horses.state.alive; rico.hop = cheer;
      if (trick.passed(I.alive[0])) { sound('neigh'); onHorse(); }
      if (trick.passed(2.8)) { sound('neigh'); sound('magic'); onHorse(); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else { // the children skip round and cheer
      const k = smooth(part(n, I.run)), moving = hold(n, [I.run[0], I.run[1] - .6], .5);
      skip(nina, L.nina, k, moving, 1); skip(paolo, L.paolo, k, moving, -1);
      man.travel.wave = hold(n, I.wave, .7); rico.hop = rico.copy = cheer;
      if (trick.passed(I.run[0])) sound('steps');
      if (trick.passed(2.6)) sound('hello');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(-1, 2.6, -2.4, 0xffd23a, 18); }
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t, step);
    for (const thing of [...people, horses, rico, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, ...people, horses, rico]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = L.study.yaw; turns = [0, 0]; calm(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.horse, tapTargets: [
    { ...targetOf(man), cinematic: story.cinematic, onTap: story.onTap },
    ...[nina, paolo, rico, ...horses.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
