import { createCellarFilm } from './cellar-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { FAR } from '../../core/outside.js';
import { createStorySound } from './audio.js';
import { thomasPose } from './camera.js';
import { CELLAR, TABLE_TOP, cellarGround, createCellar, createLabTable } from './cellar.js';
import { createGlim } from './glim.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createKit } from './props.js';

// Scene 2, "The Cellar Laboratory": an afternoon in Port Huron about 1857. Mother reads to Al,
// he gets an idea, goes to his table of bottles and makes them bubble. Every other tap on him
// brews a new batch.
export const CELLAR_LAYOUT = Object.freeze({
  mother: Object.freeze({ x: CELLAR.chair[0], z: CELLAR.chair[1], yaw: .75 }),
  seat: Object.freeze({ x: CELLAR.stool[0], z: CELLAR.stool[1], yaw: -1.15 }),
  al: Object.freeze({ x: .45, z: .25, yaw: .7 }),
  glim: Object.freeze([-.4, 2.5, -.8]),
});
const L = CELLAR_LAYOUT;
export const CELLAR_STEPS = Object.freeze({ read: [.6, 4.4], rise: [4.6, 5.4], walk: [5.4, 7], mix: [7.1, 10], brew: [8.2, 11.6], settle: 12.6 });
const S = CELLAR_STEPS;
export const cellarSceneGround = (x, z) => Math.max(cellarGround(x, z), ...[[L.mother, 1.9], [L.al, 2.1]].map(([who, tall]) => (Math.hypot(x - who.x, z - who.z) < .65 ? tall : 0)));
export const CELLAR_POSE = thomasPose([.2, 1.15, .2], { orbitGround: cellarSceneGround, turnLimit: .8 });
export const CELLAR_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [.5, 3, -3.6], angle: .05, distance: 5.6, height: -.2 }, // the window and the afternoon sun
    { t: 2, look: [-1.6, 1.3, .3], angle: .16, distance: 4.3, height: 1 }, // Mother reads to Al
    { t: 4.4, look: [-1.3, 1.2, .5], angle: .04, distance: 4, height: 1.1 },
    { t: 7, look: [.9, 1.2, 0], angle: -.14, distance: 4.4, height: 1.2 }, // to the table
    { t: 9.2, look: [1.4, 1.7, -.1], angle: -.2, distance: 4.1, height: .9 }, // bubble, bubble!
    { t: 11, look: [0, 1.3, .1], angle: .06, distance: 5.6, height: 1.3 },
  ],
});
export const BREW = Object.freeze({ end: 4.8 });
export const BREW_CINEMATIC = Object.freeze({ duration: 5.4, fromPose: true, absolute: true,
  keys: [{ t: 1.6, look: [1.3, 1.6, 0], angle: -.18, distance: 3.9, height: 1 }, { t: 3.6, look: [1, 1.8, 0], angle: .1, distance: 4.2, height: .7 }] });

export function createCellarScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'cellar'), ...CELLAR_POSE, framing: { far: FAR }, renderScene: scene });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  setupSceneLighting(THREE, scene, { sky: 0x9ad0f4, fog: [42, 100], fogColor: 0xe8e0d0, hemisphere: [0xfff2e0, 0x8a6a54, 2.1], sun: { color: 0xffe4b8, intensity: 1.6, position: [3, 7, 9] } });
  const room = createCellar(THREE, scene, kit, { sound }), table = createLabTable(THREE, scene, kit, { sound });
  seats(THREE, scene, kit);
  const al = createPerson(THREE, scene, kit, 'student', { ...L.al, sound }), mother = createPerson(THREE, scene, kit, 'mother', { ...L.mother, sitting: true, sound });
  const family = [al, mother], reading = storybook(THREE, mother.object, kit);
  const glim = createGlim(THREE, scene, kit, { x: L.glim[0], y: L.glim[1], z: L.glim[2], sound });
  const sparkles = createSparkles(THREE, scene, { count: 50 }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint, amount = 10) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1, tint });
  const path = createPathMover([[L.seat.x, 0, L.seat.z], [-.2, 0, .9], [L.al.x, 0, L.al.z]]);

  let storyTime = 0, passed = () => false;
  const film = createCellarFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const brew = createActionClock(BREW.end, { onEnd: calm });
  const story = createStoryTap({ plan: BREW_CINEMATIC, ready: () => !film.playing && !brew.active && !al.busy, playing: () => brew.active, start: () => brew.start(), react: () => al.onTap() });
  let heading = L.seat.yaw;

  /** Where play starts: Al at his table, Mother in her chair with the book. */
  function calm() {
    for (const who of family) resetTravel(who.travel);
    mother.travel.book = 1; table.brew = 0; glim.bright = 0;
  }
  function opening(t, dt) {
    const up = smooth(span(t, S.rise)), way = path.progress(smooth(span(t, S.walk)));
    const want = t < S.walk[0] ? L.seat.yaw : t < S.walk[1] - .5 ? way.yaw : L.al.yaw;
    heading = t < .05 ? L.seat.yaw : turnToward(heading, want, dt, 3);
    Object.assign(al.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading, sit: 1 - up, walk: hold(t, [S.walk[0], S.walk[1] - .1], .3),
      lean: .5 * hold(t, [1.4, 3.2], .8), think: hold(t, [3, 4.6], .7), mix: hold(t, S.mix, .7), cheer: hold(t, [10.2, 11.8], .7) });
    Object.assign(mother.travel, { book: 1 - hold(t, [9.6, 11.8], .7), clap: hold(t, [10, 11.8], .7), point: .6 * hold(t, [1.6, 2.8], .6) });
    table.brew = hold(t, S.brew, .9); glim.bright = hold(t, [3.4, 5], .5);
    if (passed(.2)) sound('chirp');
    if (passed(S.read[0])) sound('page');
    if (passed(2.6)) sound('page');
    if (passed(3.4)) { sound('glow'); sparkle(L.glim[0], L.glim[1], L.glim[2], 0xfff27a, 12); }
    if (passed(S.walk[0])) sound('steps');
    if (passed(S.mix[0] + .3)) sound('clink');
    if (passed(S.brew[0])) { sound('bubble'); sound('fizz'); sparkle(CELLAR.table[0], TABLE_TOP + .8, CELLAR.table[1], 0xa8e8ff, 14); }
    if (passed(10.4)) sound('giggle');
  }
  function brewing(n) {
    Object.assign(al.travel, { mix: hold(n, [.1, 2.2], .7), cheer: hold(n, [2.8, 4], .7) });
    Object.assign(mother.travel, { book: 1 - hold(n, [2.2, 4], .7), clap: hold(n, [2.6, 4], .7) });
    table.brew = hold(n, [.8, 4], .8); glim.bright = hold(n, [1.6, 3.6], .6);
    if (brew.passed(.3)) sound('clink');
    if (brew.passed(1)) { sound('bubble'); sound('fizz'); sparkle(CELLAR.table[0], TABLE_TOP + .9, CELLAR.table[1], 0xffc0e8, 14); }
    if (brew.passed(3)) sound('giggle');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime;
    if (film.playing) opening(t, step);
    else { const n = brew.update(step); if (brew.active) brewing(n); }
    passed = () => false;
    reading.position.y = .95 + .03 * mother.travel.clap;
    reading.visible = mother.travel.book > .35;
    for (const thing of [...family, table, glim, room, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ brew, story, ...family, table, glim, room]) thing.reset();
    heading = L.seat.yaw; sparkles.clear(); calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({ update, reset, music: MUSIC.cellar, tapTargets: [
    { ...targetOf(al), cinematic: story.cinematic, onTap: story.onTap },
    ...[mother, table, glim, ...room.targets].map(targetOf),
  ].map(toTapTarget) }), { watch: film });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });

/** The open book in Mother's hands. */
function storybook(THREE, parent, kit) {
  const { mesh, box, matte } = kit, book = addGroup(THREE, parent, 'Story book', 0, .95, .5);
  book.rotation.x = -.7;
  for (const s of [-1, 1]) { const half = addGroup(THREE, book, 'Story book half'); half.rotation.y = -s * .25; mesh(box, matte(0x3f6a9a), s * .15, 0, 0, .3, .36, .03, half); mesh(box, matte(0xfaf4e4), s * .14, 0, .025, .26, .32, .025, half); }
  return book;
}
/** Mother's chair and Al's stool, on a braided rug. */
function seats(THREE, scene, kit) {
  const { mesh, box, round, matte } = kit, wood = matte(0x7a4c2c), red = matte(0xb8443c), drum = (a, b, h, n = 24) => new THREE.CylinderGeometry(a, b, h, n);
  [[1.9, 0x8a3a44], [1.6, 0xd8a848], [1.2, 0x3f6478], [.7, 0xe8d8b0]].forEach(([r, tint], i) => mesh(drum(r, r + .03, .02), matte(tint), -1.55, .012 + i * .012, .5, 1, 1, .7));
  const chair = addGroup(THREE, scene, 'Chair', CELLAR.chair[0], 0, CELLAR.chair[1], L.mother.yaw);
  mesh(box, wood, 0, .47, -.08, .9, .09, .74, chair); mesh(box, red, 0, .525, -.08, .78, .04, .64, chair); mesh(box, wood, 0, 1.6, -.52, .92, .16, .08, chair);
  for (let i = 0; i < 5; i++) mesh(box, wood, -.34 + i * .17, 1.05, -.47, .05, 1.1, .05, chair);
  for (const x of [-.38, .38]) for (const z of [-.38, .22]) mesh(box, wood, x, .23, z, .07, .46, .07, chair);
  const stool = addGroup(THREE, scene, 'Stool', CELLAR.stool[0], 0, CELLAR.stool[1]);
  mesh(drum(.34, .34, .1, 16), wood, 0, .4, -.02, 1, 1, 1, stool); for (let i = 0; i < 3; i++) mesh(round, wood, .22 * Math.sin(i * 2.1), .2, .22 * Math.cos(i * 2.1), .05, .2, .05, stool);
}
