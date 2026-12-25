import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { createBubbles } from './bubbles.js';
import { isaacPose } from './camera.js';
import { metadata } from './metadata.js';
import { createMiller } from './miller.js';
import { MUSIC } from './music.js';
import { createOrchard, orchardGround } from './orchard.js';
import { createPerson } from './people.js';
import { arc, createReaction, lambert, lerp, createKit } from './props.js';
import { addSky } from './sky.js';
import { RAINBOW } from './study.js';

// Scene 10, "Under the Apple Trees": old Isaac has tea with William Stukeley in a warm
// garden and tells about the apple. Bubbles of "why?" rise round him, and one by one his memories float up into the sky: the
// little windmill, the kite, the rainbow and the planets. Every other tap on Isaac: again.
export const MEMORIES_LAYOUT = Object.freeze({
  isaac: Object.freeze({ x: 0, z: -.3, yaw: .5 }), friend: Object.freeze({ x: 2.35, z: .35, yaw: -1.15 }), table: Object.freeze([1.2, .55]),
  miller: Object.freeze({ x: -1.35, z: .75, yaw: .7 }), branch: Object.freeze([-.4, 3.2, -1.2]), ground: Object.freeze([-.55, .13, .85]),
  sky: Object.freeze({ mill: [-1, 4.7, .2], kite: [.4, 6, -.2], rainbow: [2, 4.4, -.6], planets: [2.2, 5.2, .3] }),
});
const L = MEMORIES_LAYOUT;
/** The memories float just in front of the great tree, so none hides behind it. */
export const MEMORY_SIZE = .55;
export const MEMORIES_STEPS = Object.freeze({ tell: [.6, 3], fall: [3.2, 3.95], clap: [4.2, 5.4], mill: 5.6, kite: 6.8, rainbow: 8, planets: 9.2, wave: [10.4, 12.4], settle: 13.6, why: [1.2, 3] });
const S = MEMORIES_STEPS, KINDS = Object.freeze(['mill', 'kite', 'rainbow', 'planets']);
export const memoriesGround = orchardGround;
export const MEMORIES_POSE = isaacPose([.7, 1.15, L.isaac.z], { orbitGround: memoriesGround });
export const MEMORIES_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [1, 1.2, 0], angle: .06, distance: 5.2, height: 1.2 }, // tea under the tree
    { t: 3.6, look: [0, 1, .4], angle: .16, distance: 4.6, height: 1.6 }, // plop
    { t: 6.4, look: [0, 4.6, 0], angle: .1, distance: 9, height: -2.2 }, // the memories
    { t: 9.8, look: [1.4, 4.6, -.2], angle: -.1, distance: 9, height: -2.2 },
    { t: 12.8, look: [.7, 1.8, -1], angle: .02, distance: 6.6, height: 1 },
  ],
});
export const REMEMBER_STORY = Object.freeze({ end: 8.5, away: [.3, 1.2], back: [1.6, 2.6, 3.6, 4.6], wave: [5.4, 7] });
export const REMEMBER_CINEMATIC = Object.freeze({ duration: 8.5, fromPose: true, absolute: true,
  keys: [{ t: 1.6, look: [0, 4.6, 0], angle: .1, distance: 9, height: -2.2 }, { t: 5, look: [1.4, 4.6, -.2], angle: -.1, distance: 9, height: -2.2 }, { t: 7.4, look: [.8, 1.6, -.6], angle: .02, distance: 6, height: 1 }] });

export function createMemoriesScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'memories'), ...MEMORIES_POSE, renderScene: scene, intro: MEMORIES_INTRO });
  const kit = createKit(THREE, scene);
  setupSceneLighting(THREE, scene, { sky: 0xbfe0fa, fog: [46, 112], fogColor: 0xf4ecd0, hemisphere: [0xfffaf0, 0x8a9a5a, 2.1], sun: { color: 0xffe0b0, intensity: 2.1, position: [6, 9, 8] } });
  const sound = createStorySound(audio), sky = addSky(THREE, scene, { top: 0x5fa6e8, mid: 0xbcdef8, horizon: 0xfff0c8, sun: { direction: [.75, .4, -.55], color: 0xffeca0, size: 6 }, cloud: 0xffffff, shade: 0xa0a8b0 });
  const orchard = createOrchard(THREE, scene, kit, { sound, day: true });
  const isaac = createPerson(THREE, scene, kit, 'elder', { x: L.isaac.x, z: L.isaac.z, sound }), friend = createPerson(THREE, scene, kit, 'stukeley', { x: L.friend.x, z: L.friend.z, sound });
  const miller = createMiller(THREE, scene, kit, { ...L.miller, sound });
  const { mesh, box, round, matte } = kit, drum = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n);
  const wood = matte(0x8a5a34), dark = matte(0x4e3424), china = matte(0xf4f4ff), paper = tint => matte(tint, { emissive: new THREE.Color(tint).multiplyScalar(.25).getHex() });

  // The tea table, his friend's stool and Isaac's walking stick.
  const [tx, tz] = L.table;
  mesh(drum(.52, .52, .07, 20), wood, tx, .72, tz); mesh(drum(.07, .1, .7, 8), dark, tx, .36, tz); mesh(drum(.3, .34, .06, 14), dark, tx, .03, tz);
  mesh(round, china, tx, .9, tz - .08, .16, .15, .16); mesh(new THREE.ConeGeometry(.04, .24, 6), china, tx + .2, .92, tz - .08).rotation.z = -.9; mesh(round, matte(0x3a5a8a), tx, 1.05, tz - .08, .035, .035, .035);
  for (const [dx, dz] of [[-.28, .14], [.28, .18]]) { mesh(drum(.085, .06, .11, 10), china, tx + dx, .815, tz + dz); mesh(drum(.12, .12, .012, 14), china, tx + dx, .762, tz + dz); }
  mesh(drum(.36, .36, .09, 14), wood, L.friend.x, .42, L.friend.z); for (let i = 0; i < 3; i++) mesh(drum(.045, .055, .4, 7), dark, L.friend.x + Math.sin(i * 2.1) * .24, .2, L.friend.z + Math.cos(i * 2.1) * .24);
  mesh(drum(.028, .028, 1.15, 7), dark, -.62, .58, -.1).rotation.z = -.12; mesh(round, matte(0xe6b440), -.69, 1.17, -.1, .06, .06, .06);

  // The apple that falls once more.
  const apple = addGroup(THREE, scene, 'Fallen apple'), appleBody = addGroup(THREE, apple, 'Fallen apple body'), bite = createReaction(() => sound('plop'));
  mesh(round, matte(0xe04a38, { emissive: 0x301008 }), 0, 0, 0, .14, .13, .14, appleBody); mesh(box, dark, 0, .15, 0, .02, .09, .02, appleBody);
  const appleTarget = { id: 'apple', object: apple, hit: createHitBox(THREE, apple, { y: 0, radius: .4, name: 'Apple hit area' }), onTap: bite.onTap };

  // The memories in the sky: each pops up, floats and dances when tapped.
  const memory = (id, name, cue, build) => {
    const object = addGroup(THREE, scene, name, ...L.sky[id]), view = addGroup(THREE, object, `${name} view`), turn = build(view), react = createReaction(() => sound(cue));
    let time = 0, size = 0;
    return { id, object, view, hit: createHitBox(THREE, object, { y: 0, radius: 1.4, name: `${name} hit area` }), onTap: react.onTap,
      size(k) { size = k; },
      update(dt) { const amount = react.step(dt); time += dt; view.visible = size > .001; view.scale.setScalar(Math.max(.001, size * MEMORY_SIZE) * (1 + .18 * amount * Math.sin(time * 5) ** 2)); view.position.y = .18 * Math.sin(time * 1.1 + object.position.x); turn(dt, amount, time); },
      reset() { react.reset(); time = size = 0; turn(0, 0, 0); this.update(0); } };
  };
  const mill = memory('mill', 'Windmill memory', 'whirl', view => {
    mesh(drum(.34, .6, 1.5, 8), paper(0xb07a48), 0, -.45, 0, 1, 1, 1, view); mesh(new THREE.ConeGeometry(.46, .5, 8), paper(0xc4523c), 0, .55, 0, 1, 1, 1, view);
    const sails = addGroup(THREE, view, 'Memory sails', 0, .25, .5);
    for (let i = 0; i < 4; i++) { const arm = addGroup(THREE, sails, 'Memory sail'); arm.rotation.z = i * Math.PI / 2; mesh(box, dark, 0, .6, 0, .07, 1.2, .05, arm); mesh(box, paper(0xfaf0dc), .18, .72, -.02, .28, .9, .02, arm); }
    let turn = 0;
    return (dt, amount) => { turn = dt ? turn + dt * (.8 + 3 * amount) : 0; sails.rotation.z = -turn; };
  });
  const kite = memory('kite', 'Kite memory', 'kite', view => {
    const sheet = addGroup(THREE, view, 'Memory kite');
    for (const [x, y, tint, sx, sy] of [[0, .28, 0xd8604a, 1, 1], [0, -.34, 0xf2c14e, 1, 1.5]]) { const half = mesh(new THREE.OctahedronGeometry(1, 0), paper(tint), x, y, 0, .62 * sx, .42 * sy, .04, sheet); half.name = 'Kite half'; }
    for (let i = 0; i < 5; i++) mesh(new THREE.OctahedronGeometry(1, 0), paper(i % 2 ? 0x5a8ab8 : 0xd8604a), .16 * Math.sin(i * 1.7), -1.15 - i * .26, 0, .14, .07, .03, sheet);
    mesh(box, paper(0xffd060), .55, -.6, 0, .24, .34, .24, sheet);
    return (dt, amount, time) => { sheet.rotation.z = .12 * Math.sin(time * 1.3) + .4 * amount * Math.sin(time * 4); };
  });
  const rainbow = memory('rainbow', 'Rainbow memory', 'wonder', view => {
    RAINBOW.forEach((color, i) => mesh(new THREE.TorusGeometry(2.3 - i * .17, .09, 5, 40, Math.PI), paper(color), 0, -.9, 0, 1, 1, 1, view));
    for (const s of [-1, 1]) for (const [dx, dy, r] of [[0, 0, .42], [.35, -.08, .3], [-.35, -.1, .28]]) mesh(round, paper(0xffffff), s * 1.8 + dx, -.9 + dy, .1, r, r * .75, r * .6, view);
    return () => {};
  });
  const planets = memory('planets', 'Planet memory', 'spinner', view => {
    mesh(new THREE.IcosahedronGeometry(1, 1), paper(0xffc830), 0, 0, 0, .34, .34, .34, view);
    const balls = [[.8, 0x5a9ae0, .16], [1.35, 0xd8603a, .2]].map(([r, tint, s], i) => { mesh(new THREE.TorusGeometry(r, .018, 4, 40), paper(0xfff0b0), 0, 0, 0, 1, .5, 1, view); const ball = addGroup(THREE, view, `Memory planet ${i + 1}`); mesh(new THREE.IcosahedronGeometry(1, 1), paper(tint), 0, 0, 0, s, s, s, ball); return { ball, r }; });
    let turn = 0;
    const place = () => balls.forEach(({ ball, r }, i) => { const a = turn * (1.2 - .4 * i) + i * 2.5; ball.position.set(Math.cos(a) * r, Math.sin(a) * r * .5, .12); });
    place();
    return (dt, amount) => { turn = dt ? turn + dt * (.6 + 2.5 * amount) : 0; place(); };
  });
  const memories = [mill, kite, rainbow, planets];

  const why = createBubbles(THREE, scene, { x: L.isaac.x, z: L.isaac.z });
  let asking = 0;
  const sparkles = createSparkles(THREE, scene, { count: 70 }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, color, amount = 10) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1, tint: color });
  const pop = (t, at) => { const u = Math.max(0, Math.min(1, (t - at) / .8)); return smooth(u) + .18 * Math.sin(Math.PI * u); };
  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !isaac.busy && !friend.busy || reducedMotion(), onSettle() { rest(); finished(); } });
  const again = createActionClock(REMEMBER_STORY.end, { onEnd() { rest(); finished(); } });
  const story = createStoryTap({ plan: REMEMBER_CINEMATIC, ready: () => clock.settled && !again.active && !isaac.busy, playing: () => again.active,
    start: () => { again.start(); why.burst(); }, react: () => { isaac.onTap(); why.burst(); } });

  /** As play goes on: tea, the apple on the grass and every memory in the sky. */
  function finished() { asking = 1; for (const each of memories) each.size(1); apple.position.set(...L.ground); }
  function rest() {
    resetTravel(isaac.travel); resetTravel(friend.travel); miller.cheer = 0;
    Object.assign(isaac.travel, { weight: 1, ...L.isaac, sit: 1 });
    Object.assign(friend.travel, { weight: 1, ...L.friend, sit: 1 });
  }
  const remember = (at, color) => { sound('wonder'); sparkle(at[0], at[1], at[2] + 1, color, 14); };

  function opening(t) {
    rest();
    Object.assign(isaac.travel, { point: hold(t, S.tell, .6), gaze: hold(t, [1, 3], .6) + hold(t, [6, 9.8], .8), wave: hold(t, S.wave, .6) });
    Object.assign(friend.travel, { clap: hold(t, S.clap, .5), gaze: hold(t, [6.2, 9.8], .8), wave: hold(t, [10.8, 12.4], .5) });
    const u = Math.max(0, Math.min(1, span(t, S.fall)));
    apple.position.set(lerp(L.branch[0], L.ground[0], u), lerp(L.branch[1], L.ground[1], u * u) + arc(span(t, [S.fall[1], S.fall[1] + .35]), .22), lerp(L.branch[2], L.ground[2], u));
    for (const [i, each] of memories.entries()) each.size(pop(t, S[KINDS[i]]));
    miller.cheer = hold(t, [4.2, 5.6], .5) + hold(t, [9.6, 12.4], .7);
    asking = smooth(Math.max(0, Math.min(1, span(t, S.why))));
    if (clock.passed(S.why[0])) sound('wonder');
    if (clock.passed(S.tell[0])) sound('hello');
    if (clock.passed(S.fall[1])) { sound('plop'); sparkle(L.ground[0], .3, L.ground[2], 0xffe07a); }
    if (clock.passed(S.clap[0])) sound('giggle');
    for (const kind of KINDS) if (clock.passed(S[kind])) remember(L.sky[kind], 0xfff0b0);
    if (clock.passed(S.wave[0])) sound('cheer');
  }

  function work(n) {
    const R = REMEMBER_STORY;
    rest();
    Object.assign(isaac.travel, { gaze: hold(n, [.4, 5.2], .8), wave: hold(n, R.wave, .5) });
    Object.assign(friend.travel, { gaze: hold(n, [.8, 5.2], .8), clap: hold(n, R.wave, .5) });
    for (const [i, each] of memories.entries()) { const gone = smooth(Math.max(0, Math.min(1, span(n, R.away)))); each.size(n < R.back[i] ? 1 - gone : pop(n, R.back[i])); }
    miller.cheer = hold(n, [2, 6.8], .6);
    for (const [i, kind] of KINDS.entries()) if (again.passed(R.back[i])) remember(L.sky[kind], 0xfff0b0);
    if (again.passed(R.wave[0])) sound('cheer');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t);
    else { const n = again.update(step); if (again.active) work(n); else { rest(); finished(); } }
    const tapped = bite.step(step);
    appleBody.position.y = .3 * tapped * Math.abs(Math.sin(tapped * 10)); appleBody.rotation.z = .5 * tapped;
    for (const each of [isaac, friend, miller, orchard, sky, sparkles, ...memories]) each.update(step);
    why.update(step, asking);
  }
  function reset() {
    for (const each of [clock, again, story, isaac, friend, miller, orchard, sky, ...memories]) each.reset();
    bite.reset(); why.reset(); asking = 0; sparkles.clear(); rest(); apple.position.set(...L.branch);
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.memories, tapTargets: [
    { ...targetOf(isaac), id: 'isaac', cinematic: story.cinematic, onTap: story.onTap },
    ...[friend, miller, appleTarget, ...memories, ...orchard.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
