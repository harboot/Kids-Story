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
import { leonardoPose } from './camera.js';
import { HILL_PLACES, createHillFriends, friendsGround } from './hills-friends.js';
import { createHills, hillAt } from './hills.js';
import { createKiteBird } from './kite.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, lerp, shapesOf } from './props.js';
import { createRico } from './rico.js';
import { createSky } from './sky.js';

// Scene 1, "The Boy in the Hills": a kite circles over the olive hills of Vinci. Little
// Leonardo runs up from his grandfather's bench, points at it, spreads his arms like wings
// and then draws it in his book. Every tap on Leonardo is the next game: flying like the
// kite, drawing a bird that comes to life, and a swirl of butterflies.
export const HILLS_LAYOUT = Object.freeze({
  leonardo: Object.freeze({ x: 0, z: 0, yaw: .1 }), antonio: Object.freeze({ x: -9.2, z: 2, yaw: Math.PI / 2 }),
  francesco: Object.freeze({ x: 9, z: 2.4, yaw: -1.3 }), rico: Object.freeze({ x: 1.7, y: .28, z: 1.1, yaw: -.7 }), start: Object.freeze({ x: -7.2, z: 2.6 }),
});
const L = HILLS_LAYOUT;
export const HILLS_STEPS = Object.freeze({ walk: [2.6, 5.8], point: [6.2, 8.2], glide: [8.4, 10.2], draw: [10.4, 12.2], cheer: [12.3, 13.2], settle: 14 });
const S = HILLS_STEPS;
export const hillsGround = (x, z) => Math.max(hillAt(x, z), friendsGround(x, z),
  Math.hypot(x - L.antonio.x, z - L.antonio.z) < .9 ? 2 : 0, Math.hypot(x - L.francesco.x, z - L.francesco.z) < .9 ? 2.3 : 0);
export const HILLS_POSE = leonardoPose([0, 0, 0], { orbitGround: hillsGround });
export const HILLS_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 4.5, -18], angle: .2, distance: 10, height: 2 }, // the village on its hill
    { t: 2.4, look: [-2, 4, -5], angle: .45, distance: 9.5, height: .6 }, // a kite circles
    { t: 4, look: [-4.4, 1.1, 1.8], angle: .5, distance: 5.4, height: 1.8 }, // here comes a boy
    { t: 6, look: [-.6, 1.4, 0], angle: .12, distance: 5.2, height: 1.4 },
    { t: 7.8, look: [0, 2.4, -.6], angle: -.14, distance: 6, height: .3 }, // look, up there!
    { t: 9.8, look: [0, 1.7, 0], angle: .16, distance: 5.4, height: 1.1 }, // wings of his own
    { t: 11.3, look: [0, 1.4, 0], angle: -.1, distance: 4.2, height: 1.4 }, // and he draws it
    { t: 12.8, look: [0, 1.2, 0], angle: .1, distance: 4.6, height: 1 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['fly', 'draw', 'butterflies']),
  fly: Object.freeze({ end: 8, glide: [.2, 6], round: [.8, 5.8], bird: [.4, 6.6], cheer: [6.4, 7.2] }),
  draw: Object.freeze({ end: 8, draw: [.2, 3.2], rise: [2.6, 6.8], point: [3.6, 5.6], cheer: [6.2, 7.2] }),
  butterflies: Object.freeze({ end: 8, swirl: [.3, 6.4], turn: [1.2, 5.6], cheer: [2, 4], wave: [5, 6.6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  fly: view(8.2, { t: 1.8, look: [0, 2.2, 0], angle: .2, distance: 6.4, height: 1.2 }, { t: 5.6, look: [0, 2.2, 0], angle: -.3, distance: 6.6, height: 1 }),
  draw: view(8.2, { t: 1.8, look: [0, 1.4, 0], angle: .2, distance: 4.2, height: 1.3 }, { t: 5, look: [0, 2.4, 0], angle: -.2, distance: 5.6, height: .6 }),
  butterflies: view(8.2, { t: 1.8, look: [0, 1.6, 0], angle: .2, distance: 5, height: 1.2 }, { t: 5.6, look: [0, 1.6, 0], angle: -.25, distance: 5.4, height: 1.4 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

/** His little book with a bird drawn in it, and the drawn bird that grows and flaps away. */
function createSketch(THREE, scene, kit) {
  const own = shapesOf(THREE, kit), book = addGroup(THREE, scene, 'Little book'), b = own(book);
  b.box(0x8a4a2e, 0, 0, 0, .56, .42, .04); b.box(0xfff4dc, -.13, 0, .03, .25, .37, .02); b.box(0xfff4dc, .13, 0, .03, .25, .37, .02);
  for (const s of [-1, 1]) b.box(0x5a3a2a, s * .12, .02, .045, .17, .025, .008).rotation.z = -s * .35; b.ball(0x5a3a2a, 0, -.02, .045, .03, .06, .008);
  const page = addGroup(THREE, scene, 'Drawn bird'), p = own(page);
  p.box(0xfff4dc, 0, 0, -.04, 1.5, 1.05, .03); p.box(0xe8d0a0, 0, 0, -.07, 1.62, 1.17, .02);
  p.ball(0x6a3a22, 0, -.05, .01, .12, .2, .02); p.ball(0x6a3a22, 0, .2, .01, .09, .09, .02);
  const wings = [-1, 1].map(s => { const wing = addGroup(THREE, page, 'Drawn wing', s * .08, 0, .02), w = own(wing); w.ball(0x8a4a2a, s * .26, .03, 0, .3, .09, .015); w.ball(0x6a3a22, s * .5, .08, 0, .17, .045, .015); return { wing, s }; });
  const hide = () => { book.visible = page.visible = false; };
  hide();
  return { book, page, wings, hide };
}

export function createHillsScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'hills'), ...HILLS_POSE, renderScene: scene, intro: HILLS_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xcfeafa, fog: [42, 118], fogColor: 0xd8ecf4, hemisphere: [0xf6fbff, 0x7a8a52, 2.1], sun: { color: 0xffedc4, intensity: 2.1, position: [-6, 10, 8] } });
  const sound = createStorySound(audio), sky = createSky(THREE, scene);
  const hills = createHills(THREE, scene, kit, { keep: [...Object.values(HILL_PLACES).map(([x, z]) => [x, z, 1.6]), [L.antonio.x, L.antonio.z, 1.2], [L.francesco.x, L.francesco.z, 1.2], [L.rico.x, L.rico.z, .9], [L.start.x, L.start.z, 1.2], [0, 0, 1.6]] });
  const friends = createHillFriends(THREE, scene, kit, { sound });
  const boy = createPerson(THREE, scene, kit, 'leonardo', { ...L.leonardo, sound });
  const grandfather = createPerson(THREE, scene, kit, 'antonio', { ...L.antonio, sound }), uncle = createPerson(THREE, scene, kit, 'francesco', { ...L.francesco, sound });
  grandfather.seated = true;
  // Rico's flat rock.
  const rock = shapesOf(THREE, kit)(addGroup(THREE, scene, 'Flat rock', L.rico.x, 0, L.rico.z, .4));
  rock.ball(0xb0a494, 0, .08, 0, .75, .22, .6); rock.ball(0x9a8e80, .5, .05, .3, .3, .14, .26);
  const rico = createRico(THREE, scene, kit, { ...L.rico, sound });
  const bird = createKiteBird(THREE, scene, kit, { sound });
  const sketch = createSketch(THREE, scene, kit), sparkles = createSparkles(THREE, scene, { count: 70 });
  const run = createPathMover([[L.start.x, 0, L.start.z], [-4.8, 0, 2.2], [-2.2, 0, 1.3], [0, 0, 0]]);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = 0, air = 0, swoop = 0;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  /** The kite wheels high over the meadow; `swoop` 0..1 brings it down to circle close. */
  function wheel(dt) {
    air += dt * (.42 + .5 * swoop);
    const r = lerp(8.5, 2.6, swoop), y = lerp(6.4, 3.2, swoop) + .35 * Math.sin(air * 2.2);
    bird.object.position.set(Math.sin(air) * r, y, Math.cos(air) * r - 2 * (1 - swoop));
    bird.object.rotation.set(0, air + Math.PI / 2, -.25);
  }
  function calm() {
    sketch.hide(); resetTravel(boy.travel); boy.update(0);
    friends.state.swirl = 0; swoop = 0; rico.look = rico.hop = rico.copy = 0; bird.flap = 0;
  }
  /** The book in front of him, wherever he faces. */
  function holdBook(amount) {
    const yaw = boy.travel.weight ? boy.travel.yaw : L.leonardo.yaw;
    sketch.book.visible = amount > .05;
    sketch.book.position.set(boy.object.position.x + Math.sin(yaw) * .46, .98, boy.object.position.z + Math.cos(yaw) * .46);
    sketch.book.rotation.set(-.6, yaw, 0, 'YXZ'); sketch.book.scale.setScalar(.001 + .999 * amount);
  }

  function opening(t, dt) {
    const way = run.progress(smooth(part(t, S.walk))), moving = hold(t, [S.walk[0], S.walk[1] - .2], .4);
    const facing = t < S.walk[0] ? Math.atan2(run.progress(.05).position[0] - L.start.x, 0) : t < S.walk[1] - .5 ? way.yaw : L.leonardo.yaw;
    heading = t < S.walk[0] ? facing : turnToward(heading, facing, dt);
    const glide = hold(t, S.glide, .8), draw = hold(t, S.draw, .8);
    Object.assign(boy.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading + glide * .5 * Math.sin((t - S.glide[0]) * 2.4),
      walk: moving, point: hold(t, S.point, .8), gaze: hold(t, [S.point[0], S.glide[1]], .8), glide, draw, cheer: hold(t, S.cheer, .7) });
    swoop = smooth(part(t, [7, 9])) - smooth(part(t, [10.2, 12.2]));
    bird.flap = hold(t, [1.4, 3], .6);
    rico.look = hold(t, [6.4, 10.4], .7); rico.copy = hold(t, [8.8, 10.2], .7); rico.hop = hold(t, S.cheer, .6);
    holdBook(draw);
    if (clock.passed(.1)) sound('morning');
    if (clock.passed(1.6)) sound('kite');
    if (clock.passed(S.walk[0])) sound('steps');
    if (clock.passed(S.point[0])) sound('hello');
    if (clock.passed(S.glide[0])) sound('glide');
    if (clock.passed(S.draw[0])) sound('draw');
    if (clock.passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.4, 0, 0xffd23a); }
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], travel = boy.travel;
    Object.assign(travel, { weight: 1, x: 0, z: 0, yaw: L.leonardo.yaw, cheer: hold(n, I.cheer, .7) });
    if (now === 'fly') { // arms out, round he goes, and the kite comes down to fly with him
      const a = TAU * smooth(part(n, I.round)), out = hold(n, I.round, 1);
      Object.assign(travel, { glide: hold(n, I.glide, .8), x: 1.1 * out * Math.sin(a), z: .7 * out * (Math.cos(a) - 1),
        yaw: L.leonardo.yaw + a, walk: .7 * out });
      swoop = hold(n, I.bird, 1.4); rico.copy = rico.look = hold(n, I.glide, .8);
      if (trick.passed(I.glide[0])) sound('glide');
      if (trick.passed(2.4)) sound('kite');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.6, 0, 0xffd23a); }
    } else if (now === 'draw') { // he draws a bird, and the page lifts and beats its wings
      const draw = hold(n, I.draw, .8), up = hold(n, I.rise, .9);
      Object.assign(travel, { draw, point: hold(n, I.point, .8), gaze: hold(n, I.point, .8) });
      holdBook(draw);
      sketch.page.visible = up > .02; sketch.page.position.set(.25 * Math.sin(n * 1.2) * up, lerp(1.1, 3, up), lerp(.6, -.2, up));
      sketch.page.scale.setScalar(.001 + .999 * up); sketch.page.rotation.set(0, .2 * Math.sin(n), .08 * Math.sin(n * 1.7));
      for (const { wing, s } of sketch.wings) wing.rotation.z = s * .5 * Math.sin(n * 7) * up;
      rico.look = up;
      if (trick.passed(I.draw[0])) sound('draw');
      if (trick.passed(I.rise[0])) { sound('magic'); sparkle(0, 2.4, 0, 0xfff2a8, 20); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else { // the butterflies cross the meadow and dance round him
      friends.state.swirl = hold(n, I.swirl, 1.2);
      Object.assign(travel, { yaw: L.leonardo.yaw + TAU * smooth(part(n, I.turn)), gaze: hold(n, I.cheer, .8), wave: hold(n, I.wave, .7) });
      rico.hop = hold(n, I.cheer, .7);
      if (trick.passed(I.swirl[0])) sound('flutter');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.4, 0, 0xffa8d8, 18); }
      if (trick.passed(I.wave[0])) sound('hello');
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t);
    wheel(step);
    for (const thing of [boy, grandfather, uncle, friends, rico, bird, hills, sky, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, boy, grandfather, uncle, friends, rico, bird, hills, sky]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = 0; air = 1.2; calm(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.hills, tapTargets: [
    { ...targetOf(boy), cinematic: story.cinematic, onTap: story.onTap },
    ...[grandfather, uncle, rico, bird, ...friends.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
