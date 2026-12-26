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
import { shapesOf } from './props.js';
import { HALL, HALL_PLACES, SCAFFOLD, createHallFriends, createMural, createRefectory } from './refectory.js';
import { createRico } from './rico.js';

// Scene 6, "The Long Supper Painting": the friars' dining hall in Milan, 1495 to 1498.
// Leonardo paints on his scaffold while the sun goes over; the prior grows impatient, but
// Leonardo only looks and thinks, then the picture is there. Every tap on him is the
// next: he steps back to think, he paints the air and the picture swells, a day goes by.
export const SUPPER_LAYOUT = Object.freeze({
  leonardo: Object.freeze({ x: 0, z: 0, yaw: .15 }), rico: Object.freeze({ x: 1.8, y: .46, z: .6, yaw: -.6 }),
  matteo: Object.freeze({ x: -2.4, z: -1.9, yaw: .65 }), prior: Object.freeze({ x: 2.6, z: -1.8, yaw: -.55 }), priorFrom: Object.freeze({ x: 7.6, z: 3.6 }),
});
const L = SUPPER_LAYOUT;
export const SUPPER_STEPS = Object.freeze({ paint: [.8, 4.4], come: [2.6, 5.4], think: [4.8, 6], down: [6, 9.2], finish: [8, 10.6], cheer: [11.4, 12.8], settle: 13.8 });
const S = SUPPER_STEPS;
export const supperGround = (x, z) => Math.max(
  Math.abs(x) > HALL.half - 2.9 ? (Math.abs(x) > HALL.half - .5 ? HALL.height : 1.3) : 0, z < HALL.back + .8 ? HALL.height : 0,
  Math.abs(x - SCAFFOLD.x) < 1.6 && z < -3 ? 3.8 : 0,
  Math.hypot(x - L.prior.x, z - L.prior.z) < .9 ? 2.5 : 0, Math.hypot(x - L.matteo.x, z - L.matteo.z) < .8 ? 1.9 : 0,
  Math.hypot(x - HALL_PLACES.pots[0], z - HALL_PLACES.pots[1]) < 1.2 ? 1.4 : 0, Math.hypot(x - HALL_PLACES.candles[0], z - HALL_PLACES.candles[1]) < .9 ? 2.1 : 0);
export const SUPPER_POSE = leonardoPose([0, .1, 0], { orbitGround: supperGround, turnLimit: .75 });
export const SUPPER_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 3.4, -6.4], angle: .05, distance: 11, height: -.4 }, // the long, empty wall
    { t: 2.2, look: [-3.2, 2.8, -5], angle: .45, distance: 6.4, height: .6 }, // up on the scaffold
    { t: 4.6, look: [.4, 2.4, -3.2], angle: -.15, distance: 8, height: 1 }, // the prior arrives
    { t: 6.6, look: [-3, 2.2, -4.2], angle: .35, distance: 6.2, height: .8 }, // he only looks
    { t: 9.4, look: [0, 3, -5], angle: 0, distance: 10, height: 0 }, // there it is
    { t: 11.8, look: [0, 1.8, -.8], angle: .1, distance: 6, height: 1 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['think', 'paint', 'day']),
  think: Object.freeze({ end: 8, turn: [.2, 5.8], gaze: [1, 4.6], nod: [4.4, 6], cheer: [6.2, 7.2] }),
  paint: Object.freeze({ end: 8, turn: [.2, 5.8], paint: [1.2, 4.8], glow: [2, 5.4], cheer: [6.2, 7.2] }),
  day: Object.freeze({ end: 8, day: [.3, 6.4], gaze: [1, 4.8], cheer: [6, 7.2] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  think: view(8.2, { t: 1.8, look: [0, 2.6, -3], angle: -.3, distance: 7, height: .8 }, { t: 5.6, look: [0, 2.6, -3], angle: .3, distance: 7, height: .8 }),
  paint: view(8.2, { t: 1.8, look: [0, 3, -4.6], angle: .2, distance: 8.6, height: 0 }, { t: 5.6, look: [0, 3, -4.6], angle: -.2, distance: 8.6, height: .2 }),
  day: view(8.2, { t: 1.8, look: [-1, 2.6, -3], angle: .35, distance: 8, height: 1 }, { t: 5.6, look: [1, 2.6, -3], angle: -.35, distance: 8, height: 1 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
/** The light of dawn, noon and dusk, and of the warm afternoon the scene rests in. */
const HOURS = [
  { at: 0, sky: 0xf4b8a8, sun: 0xffb8a0, power: 1.1 }, { at: .45, sky: 0x9ed4f4, sun: 0xfff2d8, power: 1.9 },
  { at: .8, sky: 0xe8905a, sun: 0xff9a58, power: 1.2 }, { at: 1, sky: 0xf2d6a4, sun: 0xffd49a, power: 1.6 },
];

function createBrush(THREE, scene, kit) {
  const brush = addGroup(THREE, scene, 'Paint brush'), b = shapesOf(THREE, kit)(brush);
  b.pipe(0xb98250, 0, 0, 0, .025, .025, .5, 6).rotation.x = Math.PI / 2; b.ball(0x3f6ac4, 0, 0, .3, .05, .05, .09);
  brush.visible = false;
  return brush;
}

export function createSupperScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'supper'), ...SUPPER_POSE, framing: { far: FAR }, renderScene: scene, intro: SUPPER_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { sun } = setupSceneLighting(THREE, scene, { sky: HOURS[3].sky, fog: [45, 110], fogColor: HOURS[3].sky, hemisphere: [0xfff0dc, 0x8a6a58, 1.8], sun: { color: HOURS[3].sun, intensity: HOURS[3].power, position: [-5, 7, 8] } });
  const sound = createStorySound(audio);
  createRefectory(THREE, scene, kit);
  const mural = createMural(THREE, scene, kit, { sound }), friends = createHallFriends(THREE, scene, kit, { sound });
  const man = createPerson(THREE, scene, kit, 'maestro', { ...L.leonardo, sound });
  const matteo = createPerson(THREE, scene, kit, 'matteo', { ...L.matteo, sound }), prior = createPerson(THREE, scene, kit, 'prior', { ...L.prior, sound });
  const stool = shapesOf(THREE, kit)(addGroup(THREE, scene, 'Stool', L.rico.x, 0, L.rico.z));
  stool.pipe(0x9a6a40, 0, .4, 0, .48, .48, .1, 14); for (let i = 0; i < 3; i++) stool.pipe(0x7a5030, .3 * Math.sin(i * 2.1), .18, .3 * Math.cos(i * 2.1), .06, .07, .38, 6);
  const rico = createRico(THREE, scene, kit, { ...L.rico, sound });
  const brush = createBrush(THREE, scene, kit), sparkles = createSparkles(THREE, scene, { count: 70 });
  const top = { x: SCAFFOLD.x, z: SCAFFOLD.z + .2 };
  const down = createPathMover([[top.x, 0, top.z], [SCAFFOLD.x, 0, -3], [-1.6, 0, -.6], [0, 0, 0]]);
  const enter = createPathMover([[L.priorFrom.x, 0, L.priorFrom.z], [4.6, 0, .4], [L.prior.x, 0, L.prior.z]]);

  const skies = HOURS.map(hour => [new THREE.Color(hour.sky), new THREE.Color(hour.sun)]);
  /** `day` 0 is dawn and 1 the warm afternoon the scene rests in. */
  function light(day) {
    let i = 0; while (i < HOURS.length - 2 && day > HOURS[i + 1].at) i++;
    const a = HOURS[i], b = HOURS[i + 1], k = Math.max(0, Math.min(1, (day - a.at) / (b.at - a.at)));
    scene.background.copy(skies[i][0]).lerp(skies[i + 1][0], k); scene.fog.color.copy(scene.background);
    sun.color.copy(skies[i][1]).lerp(skies[i + 1][1], k); sun.intensity = a.power + (b.power - a.power) * k;
  }

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = Math.PI, turn = 0, height = 0;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.5, tint });
  const onWall = () => sparkle(0, 4, HALL.back + .8, 0xfff2a8, 22);
  const people = [man, matteo, prior];
  function calm() {
    brush.visible = false; mural.glow = 0; mural.shown = 1; friends.state.lit = 0; light(1); height = 0; rico.look = rico.hop = rico.copy = 0;
    for (const who of people) { Object.assign(who.travel, { weight: 0, walk: 0, paint: 0, point: 0, cheer: 0, wave: 0, nod: 0, gaze: 0 }); who.update(0); }
    man.object.position.y = 0;
  }
  function holdBrush(amount) {
    const yaw = man.travel.weight ? man.travel.yaw : L.leonardo.yaw;
    brush.visible = amount > .1;
    brush.position.set(man.object.position.x + Math.sin(yaw) * .66 - Math.cos(yaw) * .3, height + 1.5 + .08 * Math.sin(man.travel.paint * 9), man.object.position.z + Math.cos(yaw) * .66 + Math.sin(yaw) * .3);
    brush.rotation.set(0, yaw, 0); brush.scale.setScalar(.001 + .999 * amount);
  }
  const stand = (who, at, more) => Object.assign(who.travel, { weight: 1, x: at.x, z: at.z, yaw: at.yaw, ...more });

  function opening(t, dt) {
    const k = smooth(part(t, S.down)), way = down.progress(k);
    // On the scaffold he faces the wall; then he turns, comes down the steps and to the front.
    const want = t < S.think[0] ? Math.PI : t < S.down[0] ? 2.2 : t < S.down[1] - .5 ? way.yaw : L.leonardo.yaw;
    heading = turnToward(heading, want, dt);
    const paint = hold(t, [S.paint[0], S.paint[1] - .6], .6);
    height = SCAFFOLD.height * Math.max(0, Math.min(1, (-2.7 - way.position[2]) / 1.5));
    stand(man, { x: way.position[0], z: way.position[2], yaw: heading }, { walk: hold(t, [S.down[0], S.down[1] - .3], .3), paint, gaze: hold(t, S.think, .6), cheer: hold(t, S.cheer, .7) });
    holdBrush(paint);
    mural.shown = .56 * smooth(part(t, S.paint)) + .44 * smooth(part(t, S.finish));
    mural.glow = hold(t, [9.8, 11.4], .8);
    light(smooth(part(t, [.6, 11.6])));
    friends.state.lit = hold(t, [8.4, 11.8], .8);
    const go = enter.progress(smooth(part(t, S.come)));
    turn = t < S.come[0] ? enter.progress(.02).yaw : turnToward(turn, t < S.come[1] - .5 ? go.yaw : L.prior.yaw, dt);
    stand(prior, { x: go.position[0], z: go.position[2], yaw: turn }, { walk: hold(t, [S.come[0], S.come[1] - .3], .4), point: hold(t, [5.4, 6.8], .6), nod: hold(t, [10, 11], .6), cheer: hold(t, S.cheer, .7) });
    stand(matteo, L.matteo, { gaze: hold(t, [1, 10.6], .8), cheer: hold(t, S.cheer, .7) });
    rico.look = hold(t, [1.6, 10.4], .7); rico.hop = hold(t, [10, 11.2], .5); rico.copy = hold(t, S.cheer, .6);
    if (clock.passed(.1)) sound('morning');
    if (clock.passed(S.paint[0]) || clock.passed(2.4)) sound('dab');
    if (clock.passed(S.come[0]) || clock.passed(S.down[0])) sound('steps');
    if (clock.passed(5.4)) sound('hello');
    if (clock.passed(8.6)) sound('evening');
    if (clock.passed(S.finish[1])) { sound('angel'); onWall(); }
    if (clock.passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.8, 0, 0xffd23a); }
  }

  function work(n, dt) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7);
    stand(man, L.leonardo, { cheer }); stand(matteo, L.matteo, { cheer }); stand(prior, L.prior);
    // He turns round to his wall and back again.
    const turned = I.turn ? smooth(part(n, [I.turn[0], I.turn[0] + 1.2])) - smooth(part(n, [I.turn[1], I.turn[1] + 1.2])) : 0;
    man.travel.yaw = L.leonardo.yaw + (Math.PI - .15) * turned;
    if (now === 'think') { // he only looks, and thinks, and looks again
      man.travel.gaze = hold(n, I.gaze, .8); man.travel.nod = hold(n, I.nod, .6);
      mural.glow = .5 * hold(n, I.gaze, .8); rico.look = turned; matteo.travel.gaze = man.travel.gaze; prior.travel.nod = hold(n, [3, 5.4], .7);
      if (trick.passed(I.gaze[0])) sound('evening');
      if (trick.passed(I.nod[0])) { sound('angel'); onWall(); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else if (now === 'paint') {
      man.travel.paint = hold(n, I.paint, .6); holdBrush(man.travel.paint); mural.glow = hold(n, I.glow, .9); prior.travel.point = hold(n, [3, 4.8], .6); rico.hop = cheer;
      if (trick.passed(I.paint[0])) sound('dab');
      if (trick.passed(I.glow[0]) || trick.passed(3.8)) { sound('angel'); onWall(); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else { // one whole day, from dawn to candle light
      const through = smooth(part(n, I.day));
      light(through); friends.state.lit = hold(n, [4.4, 6], .8);
      man.travel.gaze = hold(n, I.gaze, .8); rico.look = man.travel.gaze; rico.copy = cheer; prior.travel.cheer = cheer;
      if (trick.passed(I.day[0])) sound('morning');
      if (trick.passed(2.6)) sound('dab');
      if (trick.passed(4.4)) sound('flame');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.8, 0, 0xffd23a, 18); }
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t, step);
    for (const thing of [...people, mural, friends, rico, sparkles]) thing.update(step);
    man.object.position.y = height;
  }
  function reset() {
    for (const thing of [clock, trick, ...people, mural, friends, rico]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = Math.PI; turn = 0; calm(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.supper, tapTargets: [
    { ...targetOf(man), cinematic: story.cinematic, onTap: story.onTap },
    ...[matteo, prior, mural, rico, ...friends.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
