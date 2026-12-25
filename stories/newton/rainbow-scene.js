import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { isaacPose } from './camera.js';
import { metadata } from './metadata.js';
import { createMiller } from './miller.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { approach, createReaction, lambert, lerp } from './props.js';
import { RAINBOW, STUDY, createFan, createStudy, studyGround } from './study.js';

// Scene 7, "A Rainbow in the Room": Isaac sets his prism on its stand and draws the
// curtain until only one beam of sun comes in. The glass spreads it into a rainbow, a lens
// gathers it back into white, and lets it go. Every other tap on Isaac: the lens again.
export const RAINBOW_LAYOUT = Object.freeze({
  start: Object.freeze([1.8, 1.2]), put: Object.freeze([-.95, -.35]), curtain: Object.freeze([-2.3, -2.55]), watch: Object.freeze([-1.55, .25]),
  prism: Object.freeze([0, 1.38, -.7]), wall: Object.freeze([2.7, 2.1, -3.62]), lensAway: Object.freeze([2.2, 1.55, .2]), lensIn: Object.freeze([1.3, 1.73, -2.1]),
  miller: Object.freeze({ x: 2.75, z: -2.45, yaw: -.5 }),
});
const L = RAINBOW_LAYOUT, W = STUDY.window;
export const RAINBOW_STEPS = Object.freeze({ bring: [.3, 2.4], put: 2.7, over: [3, 4.4], draw: [4.6, 5.8], beam: [5.2, 6], fan: [6, 7.2], back: [7, 8.4], lens: [9, 10.2], gone: [11.6, 12.8], settle: 13.8 });
const S = RAINBOW_STEPS;
export const rainbowGround = studyGround;
export const RAINBOW_POSE = isaacPose([-.2, 1.25, -.6], { orbitGround: rainbowGround });
export const RAINBOW_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [.2, 1.3, -.4], angle: .1, distance: 6, height: 1.6 },
    { t: 2.8, look: [-.3, 1.4, -.7], angle: .18, distance: 4.4, height: 1.1 }, // the prism goes down
    { t: 5.4, look: [-2.2, 2.2, -2.8], angle: .3, distance: 5.4, height: .6 }, // the curtain
    { t: 7.4, look: [1.2, 1.7, -2], angle: -.16, distance: 5.8, height: .9 }, // a rainbow
    { t: 10.4, look: [1.6, 1.7, -2.4], angle: -.1, distance: 4.6, height: .8 }, // white again
    { t: 13, look: [-.1, 1.4, -1], angle: .04, distance: 5.8, height: 1.4 },
  ],
});
export const LENS_STORY = Object.freeze({ end: 7.5, lens: [.9, 2.2], gone: [4.6, 5.9], cheer: [6, 6.8] });
export const LENS_CINEMATIC = Object.freeze({ duration: 7.7, fromPose: true, absolute: true,
  keys: [{ t: 1.4, look: [1.4, 1.7, -2.2], angle: -.14, distance: 4.8, height: .8 }, { t: 3.8, look: [2.1, 2, -3], angle: -.05, distance: 4.4, height: .5 }, { t: 6.4, look: [.6, 1.6, -1.6], angle: .08, distance: 5.8, height: 1.1 }] });

export function createRainbowScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'rainbow'), ...RAINBOW_POSE, renderScene: scene, intro: RAINBOW_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x1e1a34, fog: [40, 100], fogColor: 0x1e1a34, hemisphere: [0xc8c0f0, 0x6a4a3a, 1.35], sun: { color: 0xffdcb0, intensity: .9, position: [4, 8, 9] } });
  const sound = createStorySound(audio), study = createStudy(THREE, scene, kit, { sound });
  const isaac = createPerson(THREE, scene, kit, 'home', { x: L.start[0], z: L.start[1], sound });
  const miller = createMiller(THREE, scene, kit, { ...L.miller, sound });
  const { mesh, box, round, matte } = kit, drum = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n);
  const thing = (id, name, cue, y, radius, build) => {
    const object = addGroup(THREE, scene, name), body = addGroup(THREE, object, `${name} parts`), react = createReaction(() => sound(cue));
    build(body);
    let time = 0;
    return { id, object, hit: createHitBox(THREE, object, { y, radius, name: `${name} hit area` }), onTap: react.onTap,
      update(dt) { const amount = react.step(dt); time += dt; body.rotation.y = .7 * amount * Math.sin(time * 4); body.position.y = .08 * amount * Math.sin(time * 6) ** 2; },
      reset() { react.reset(); time = 0; this.update(0); } };
  };
  // The prism: a three-cornered bar of glass.
  const prism = thing('prism', 'Prism', 'prism', 0, .4, body => {
    const glass = lambert(THREE, 0xd8f4ff, { transparent: true, opacity: .75, emissive: 0x405870 });
    mesh(drum(.17, .17, .42, 3), glass, 0, 0, 0, 1, 1, 1, body);
    for (const y of [-.23, .23]) mesh(drum(.19, .19, .04, 3), matte(0xe6b440), 0, y, 0, 1, 1, 1, body);
  });
  const lens = thing('lens', 'Lens', 'prism', 0, .45, body => {
    mesh(new THREE.TorusGeometry(.33, .04, 8, 28), matte(0xe6b440), 0, 0, 0, 1, 1, 1, body);
    mesh(new THREE.SphereGeometry(.31, 20, 12), lambert(THREE, 0xe4f8ff, { transparent: true, opacity: .35, emissive: 0x405060 }), 0, 0, 0, 1, 1, .2, body);
    mesh(drum(.025, .025, 1.3, 8), matte(0x6a4428), 0, -1, 0, 1, 1, 1, body);
  });
  lens.object.rotation.y = -.7;
  // The curtain: it gathers beside the window, or hangs across it but for one slit.
  const curtain = thing('curtain', 'Curtain', 'curtain', 2.6, 1, body => {
    const cloth = addGroup(THREE, body, 'Curtain cloth');
    for (let i = 0; i < 8; i++) mesh(drum(.16, .2, 2.4, 8), matte(i % 2 ? 0x8a2e46 : 0x9c3a54), i * .25, 2.55, 0, 1, 1, .5, cloth);
  });
  curtain.object.position.set(W.x, 0, STUDY.back + .2);
  const cloth = curtain.object.getObjectByName('Curtain cloth');
  const shut = k => { cloth.position.x = lerp(W.width / 2 + .3, -W.width / 2 - .1, k); cloth.scale.x = lerp(.3, 1, k); };

  // The light: one white beam to the prism, the rainbow to the wall, or gathered by the lens.
  const hole = [W.x + W.width / 2 - .05, W.y, STUDY.back + .3];
  const beam = createFan(THREE, scene, 'Sunbeam', hole, [L.prism[0], L.prism[1] + .07, L.prism[2]], [L.prism[0], L.prism[1] - .07, L.prism[2]], 0xfff6cc, .7);
  const fan = addGroup(THREE, scene, 'Rainbow', ...L.prism), gathered = addGroup(THREE, scene, 'Gathered light', ...L.prism), origin = [0, 0, 0];
  const rel = point => point.map((v, i) => v - L.prism[i]), wall = rel(L.wall), glass = rel(L.lensIn);
  RAINBOW.forEach((color, i) => {
    const top = 1 - i * .27, x = wall[0] - .45 + i * .15;
    createFan(THREE, fan, `Ray ${i + 1}`, origin, [x, wall[1] + top, wall[2]], [x + .15, wall[1] + top - .27, wall[2]], color, .5);
    mesh(box, lambert(THREE, color, { emissive: new THREE.Color(color).multiplyScalar(.6).getHex() }), x + .08, wall[1] + top - .13, wall[2] - .03, .5, .27, .02, fan);
    createFan(THREE, gathered, `Gathered ray ${i + 1}`, origin, [glass[0], glass[1] + .24 - i * .07, glass[2]], [glass[0], glass[1] + .17 - i * .07, glass[2]], color, .55);
  });
  createFan(THREE, gathered, 'White again', glass, [wall[0], wall[1] + .3, wall[2]], [wall[0], wall[1] - .3, wall[2]], 0xffffff, .75);
  mesh(round, matte(0xffffff, { emissive: 0xc8c8b0 }), wall[0], wall[1], wall[2] - .02, .34, .34, .03, gathered);
  // The colours fall on Miller too: little bright hoops slide over the mouse.
  const tint = addGroup(THREE, scene, 'Miller colours', L.miller.x, 0, L.miller.z);
  const hoops = RAINBOW.map((color, i) => { const hoop = addGroup(THREE, tint, 'Colour hoop', 0, .12 + i * .1, 0); mesh(new THREE.TorusGeometry(.34 - i * .022, .018, 5, 24).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .75 }), 0, 0, 0, 1, 1, 1, hoop); return hoop; });

  const way = (a, b) => createPathMover([[a[0], 0, a[1]], [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2 + .3], [b[0], 0, b[1]]]);
  const paths = { bring: way(L.start, L.put), over: way(L.put, L.curtain), back: way(L.curtain, L.watch) };
  const sparkles = createSparkles(THREE, scene, { count: 60 }), point = { x: 0, y: 0, z: 0 }, left = new THREE.Vector3(), right = new THREE.Vector3();
  const sparkle = (x, y, z, color, amount = 10) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1, tint: color });
  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !isaac.busy || reducedMotion(), onSettle() { rest(); light(1, 1, 1, 0); } });
  const again = createActionClock(LENS_STORY.end, { onEnd() { rest(); light(1, 1, 1, 0); } });
  const story = createStoryTap({ plan: LENS_CINEMATIC, ready: () => clock.settled && !again.active && !isaac.busy, playing: () => again.active,
    start: () => again.start(), react: () => isaac.onTap() });
  let heading = 0, holding = false, held = 0, arms = 0, time = 0;

  /** The curtain (0 open, 1 drawn), the beam, the rainbow and the lens (0 away, 1 in the light), each 0..1. */
  function light(drawn, sun, spread, k) {
    shut(drawn);
    const show = (group, amount) => { group.visible = amount > .001; group.scale.setScalar(Math.max(.001, amount)); };
    show(beam, sun); show(fan, spread * (1 - smooth(span(k, [.7, 1])))); show(gathered, spread * smooth(span(k, [.7, 1])));
    study.motes.visible = sun > .9;
    tint.visible = spread * (1 - k) > .05;
    hoops.forEach((hoop, i) => { hoop.scale.setScalar(Math.max(.001, spread * (1 - k) * (1 + .12 * Math.sin(time * 4 - i)))); });
    const e = smooth(k);
    lens.object.position.set(lerp(L.lensAway[0], L.lensIn[0], e), lerp(L.lensAway[1], L.lensIn[1], e), lerp(L.lensAway[2], L.lensIn[2], e));
  }
  /** As play goes on: Isaac by his table, the rainbow on the wall. */
  function rest() {
    resetTravel(isaac.travel); miller.cheer = 0;
    if (!clock.settled) return;
    heading = .95;
    Object.assign(isaac.travel, { weight: 1, x: L.watch[0], z: L.watch[1], yaw: heading });
    holding = false; arms = held = 0;
  }
  function walk(path, t, [a, b], dt, then) {
    const at = path.progress(smooth(Math.max(0, Math.min(1, span(t, [a, b])))));
    heading = turnToward(heading, t > a && t < b - .2 ? at.yaw : then, dt, 4.5);
    Object.assign(isaac.travel, { x: at.position[0], z: at.position[2], yaw: heading, walk: hold(t, [a, b - .05], .3) });
  }

  function opening(t, dt) {
    const T = isaac.travel;
    Object.assign(T, { weight: 1, reach: hold(t, [S.draw[0] - .3, S.draw[1]], .5), point: hold(t, [8.6, 10.6], .7), clap: hold(t, [11.8, 13.4], .6) });
    if (t < S.over[0]) walk(paths.bring, t, S.bring, dt, 1.9);
    else if (t < S.back[0]) walk(paths.over, t, S.over, dt, -2.5);
    else walk(paths.back, t, S.back, dt, .95);
    holding = t < S.put;
    T.carry = smooth(arms = approach(arms, holding ? 1 : 0, 3 * dt));
    light(smooth(span(t, S.draw)), smooth(span(t, S.beam)), smooth(span(t, S.fan)), smooth(span(t, S.lens)) * (1 - smooth(span(t, S.gone))));
    miller.cheer = hold(t, [6.6, 9], .7) + hold(t, [12, 13.6], .5);
    if (clock.passed(S.bring[0])) sound('steps');
    if (clock.passed(S.put)) sound('prism');
    if (clock.passed(S.draw[0])) sound('curtain');
    if (clock.passed(S.fan[0])) { sound('wonder'); sparkle(L.prism[0], L.prism[1] + .2, L.prism[2], 0xffffff, 14); }
    if (clock.passed(S.lens[1])) { sound('prism'); sparkle(L.wall[0], L.wall[1], L.wall[2] + .3, 0xffffff, 14); }
    if (clock.passed(S.gone[1])) { sound('giggle'); sparkle(L.miller.x, 1.2, L.miller.z, 0xffd040); }
  }

  function work(n, dt) {
    const N = LENS_STORY, T = isaac.travel;
    Object.assign(T, { weight: 1, x: L.watch[0], z: L.watch[1], yaw: heading, point: hold(n, [.5, 5.4], .7), clap: hold(n, N.cheer, .5) });
    light(1, 1, 1, smooth(span(n, N.lens)) * (1 - smooth(span(n, N.gone))));
    miller.cheer = hold(n, [5.4, 6.8], .6);
    if (again.passed(N.lens[0])) sound('prism');
    if (again.passed(N.lens[1])) { sound('wonder'); sparkle(L.wall[0], L.wall[1], L.wall[2] + .3, 0xffffff, 14); }
    if (again.passed(N.cheer[0])) { sound('cheer'); sparkle(L.miller.x, 1.2, L.miller.z, 0xffd040); }
  }

  /** The prism: in his hands, then on its stand. */
  function place(dt) {
    isaac.object.updateWorldMatrix(true, true);
    isaac.joint('leftWrist').getWorldPosition(left); isaac.joint('rightWrist').getWorldPosition(right); left.add(right).multiplyScalar(.5);
    held = approach(held, holding ? 1 : 0, 3 * dt); const e = smooth(held);
    prism.object.position.set(lerp(L.prism[0], left.x, e), lerp(L.prism[1], left.y + .05, e), lerp(L.prism[2], left.z, e));
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    time += step;
    if (!clock.settled) opening(t, step);
    else { const n = again.update(step); if (again.active) work(n, step); else { rest(); light(1, 1, 1, 0); } }
    for (const each of [isaac, miller, study, sparkles, prism, lens, curtain]) each.update(step);
    place(step);
  }
  function reset() {
    for (const each of [clock, again, story, isaac, miller, study, prism, lens, curtain]) each.reset();
    sparkles.clear(); time = 0; heading = -.6; holding = true; arms = held = 1; rest();
    Object.assign(isaac.travel, { weight: 1, x: L.start[0], z: L.start[1], yaw: heading, carry: 1 });
    light(0, 0, 0, 0);
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.rainbow, tapTargets: [
    { ...targetOf(isaac), id: 'isaac', cinematic: story.cinematic, onTap: story.onTap },
    ...[miller, prism, lens, curtain, ...study.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
