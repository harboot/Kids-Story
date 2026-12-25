import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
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
import { arc, createReaction, lambert, lerp, createKit } from './props.js';
import { createStudy, studyGround } from './study.js';

// Scene 9, "The Big Question": Edmond Halley calls on Isaac and asks how the planets move.
// Little planets circle over the table, Isaac writes, the press stamps and out comes a
// great big book. Every other tap on Isaac: round go the planets and the press once more.
export const QUESTION_LAYOUT = Object.freeze({
  isaac: Object.freeze({ x: -2.15, z: .1, yaw: .9 }), door: Object.freeze([3.9, 2.6]), halley: Object.freeze([2.3, .25]),
  press: Object.freeze([-2.9, -2.1]), orrery: Object.freeze([0, 3.75, -.9]), inkwell: Object.freeze([-1.3, 1.22, -.2]),
  bed: Object.freeze([-2.9, 1.02, -2.1]), book: Object.freeze([.25, 1.13, -.65]), miller: Object.freeze({ x: 2.7, z: -1.5, yaw: -.7 }),
});
const L = QUESTION_LAYOUT;
export const QUESTION_STEPS = Object.freeze({ enter: [.3, 2.6], ask: [2.8, 4.6], planets: [3.4, 4.6], think: [4.6, 5.8], write: [6, 8.4], press: [8.4, 10.4], book: [10.4, 11.8], cheer: [11.8, 13.2], settle: 13.8 });
const S = QUESTION_STEPS;
export const ORRERY_SIZE = 2.1, BOOK_SIZE = 2.3;
export const questionGround = (x, z) => Math.max(studyGround(x, z), Math.abs(x) < 1.8 && Math.abs(z + .7) < 1 ? 2.2 : 0, Math.hypot(x - L.press[0], z - L.press[1]) < 1.1 ? 2.8 : 0);
export const QUESTION_POSE = isaacPose([-.25, 1.3, -.3], { orbitGround: questionGround });
export const QUESTION_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [1.6, 1.4, .4], angle: -.18, distance: 6, height: 1.4 }, // knock knock
    { t: 3, look: [.2, 1.5, -.3], angle: .02, distance: 5.4, height: 1.2 },
    { t: 4.8, look: [0, 3.4, -.9], angle: .08, distance: 6.2, height: -.6 }, // the planets
    { t: 7, look: [-.4, 1.3, -.6], angle: .25, distance: 4, height: 1.4 }, // writing
    { t: 9.4, look: [-2.5, 1.5, -1.8], angle: .34, distance: 4.4, height: 1.2 }, // the press
    { t: 12, look: [0, 1.4, -.5], angle: .04, distance: 5.6, height: 1.3 },
  ],
});
export const ORBIT_STORY = Object.freeze({ end: 8, whirl: [.4, 6], press: [2.2, 4.2], page: [4.2, 6.6], wave: [5.6, 6.8] });
export const ORBIT_CINEMATIC = Object.freeze({ duration: 8, fromPose: true, absolute: true,
  keys: [{ t: 1.2, look: [0, 3.4, -.9], angle: .08, distance: 6.2, height: -.6 }, { t: 3.2, look: [-2.4, 1.5, -1.8], angle: .32, distance: 4.4, height: 1.2 }, { t: 5.2, look: [-.8, 2.7, -1.1], angle: .2, distance: 6, height: .1 }, { t: 7.2, look: [-.2, 1.4, -.4], angle: .03, distance: 5.4, height: 1.3 }] });

export function createQuestionScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'question'), ...QUESTION_POSE, renderScene: scene, intro: QUESTION_INTRO });
  const kit = createKit(THREE, scene);
  setupSceneLighting(THREE, scene, { sky: 0x2a2438, fog: [40, 100], fogColor: 0x2a2438, hemisphere: [0xffe8d0, 0x7a5a42, 1.9], sun: { color: 0xffd8a0, intensity: 1.4, position: [4, 8, 9] } });
  const sound = createStorySound(audio), study = createStudy(THREE, scene, kit, { sound, wide: true });
  study.motes.visible = false;
  const isaac = createPerson(THREE, scene, kit, 'scholar', { ...L.isaac, sound });
  const halley = createPerson(THREE, scene, kit, 'halley', { x: L.door[0], z: L.door[1], sound });
  const miller = createMiller(THREE, scene, kit, { ...L.miller, sound });
  const { mesh, box, round, matte } = kit, drum = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n);
  const wood = matte(0x8a5a34), dark = matte(0x4e3424), iron = matte(0x3f3d46), paper = matte(0xfaf0dc), leather = matte(0x8a2e2a), gold = lambert(THREE, 0xe6b440, { emissive: 0x4a3000 });
  const thing = (id, name, cue, position, y, radius, build) => {
    const object = addGroup(THREE, scene, name, ...position), body = addGroup(THREE, object, `${name} parts`), react = createReaction(() => sound(cue));
    const turn = build(body);
    let time = 0;
    return { id, object, hit: createHitBox(THREE, object, { y, radius, name: `${name} hit area` }), onTap: react.onTap,
      update(dt) { const amount = react.step(dt); time += dt; body.position.y = .12 * amount * Math.sin(time * 6) ** 2; turn?.(dt, amount, time); },
      reset() { react.reset(); time = 0; turn?.(0, 0, 0); body.position.y = 0; } };
  };

  // The planets going round the sun on their oval paths.
  let spin = 0, hurry = 0, stamped = 0;
  const stamp = k => { stamped = k; };
  const orrery = thing('orrery', 'Planet paths', 'spinner', L.orrery, 0, 1.6, body => {
    body.scale.setScalar(ORRERY_SIZE);
    mesh(new THREE.IcosahedronGeometry(1, 1), matte(0xffd050, { emissive: 0xd09020 }), -.12, 0, 0, .17, .17, .17, body);
    const planets = [[.38, 0x9ab0c0, .065], [.6, 0xe8b070, .09], [.84, 0x5a9ae0, .095], [1.1, 0xd8603a, .08]].map(([r, tint, size], i) => {
      mesh(new THREE.TorusGeometry(r, .008, 4, 48).rotateX(Math.PI / 2), matte(0xfff0b0, { emissive: 0x807040 }), 0, 0, 0, 1, 1, .72, body);
      const planet = addGroup(THREE, body, `Little planet ${i + 1}`); mesh(new THREE.IcosahedronGeometry(1, 1), matte(tint, { emissive: new THREE.Color(tint).multiplyScalar(.35).getHex() }), 0, 0, 0, size, size, size, planet);
      return { planet, r };
    });
    const place = () => planets.forEach(({ planet, r }, i) => { const a = spin * (1.5 - i * .28) + i * 1.7; planet.position.set(Math.cos(a) * r, 0, Math.sin(a) * r * .72); });
    place();
    return (dt, amount) => { spin = dt ? spin + dt * (.7 + 2 * Math.max(amount, hurry)) : 0; place(); };
  });
  // The printing press.
  const press = thing('press', 'Printing press', 'press', [L.press[0], 0, L.press[1]], 1.4, 1, body => {
    for (const x of [-.75, .75]) { mesh(box, wood, x, 1.3, 0, .18, 2.6, .3, body); mesh(box, dark, x, .08, 0, .3, .16, 1, body); }
    mesh(box, wood, 0, 2.5, 0, 1.7, .24, .36, body); mesh(box, wood, 0, 1.75, 0, 1.55, .14, .3, body); mesh(box, wood, 0, .86, 0, 1.45, .14, .8, body);
    mesh(box, iron, 0, .95, 0, 1, .05, .62, body); mesh(box, paper, 0, .985, 0, .8, .014, .5, body);
    const platen = addGroup(THREE, body, 'Press platen', 0, 1.45, 0); mesh(box, iron, 0, 0, 0, .9, .14, .56, platen); mesh(drum(.07, .07, .75), iron, 0, .42, 0, 1, 1, 1, platen);
    for (let i = 0; i < 4; i++) mesh(new THREE.TorusGeometry(.085, .018, 5, 14).rotateX(Math.PI / 2), gold, 0, .22 + i * .11, 0, 1, 1, 1, platen);
    const bar = addGroup(THREE, body, 'Press bar', 0, 2.05, 0); mesh(box, dark, .5, 0, .12, 1.1, .08, .08, bar); mesh(round, dark, 1.08, 0, .12, .09, .09, .09, bar);
    return (dt, amount, time) => { const k = Math.max(stamped, amount * Math.sin(time * 5) ** 2); platen.position.y = 1.45 - .38 * k; bar.rotation.y = -.9 * k; };
  });
  // The great big book.
  const book = thing('book', 'Great book', 'page', L.bed, .2, 1, body => {
    body.scale.setScalar(BOOK_SIZE);
    for (const y of [0, .2]) mesh(box, leather, 0, y, 0, .72, .05, .52, body);
    mesh(box, paper, .015, .1, 0, .68, .16, .49, body); mesh(box, leather, -.35, .1, 0, .05, .24, .52, body);
    for (const [x, z] of [[.3, .2], [.3, -.2], [-.28, .2], [-.28, -.2]]) mesh(box, gold, x, .235, z, .09, .016, .09, body);
    mesh(round, gold, 0, .235, 0, .12, .014, .12, body);
  });
  // The quill.
  const quill = thing('quill', 'Quill', 'page', L.inkwell, .1, .35, body => {
    mesh(drum(.008, .012, .46, 5), dark, 0, .12, 0, 1, 1, 1, body); const feather = addGroup(THREE, body, 'Feather', 0, .28, 0); mesh(new THREE.ConeGeometry(.06, .34, 4), paper, 0, 0, 0, 1, 1, .25, feather);
  });
  // The written pages piling up, and one that flies from the press.
  const pile = addGroup(THREE, scene, 'Written pages', -1.15, .99, -1.15);
  for (let i = 0; i < 12; i++) mesh(box, paper, .03 * Math.sin(i * 2.4), i * .016, .02 * Math.cos(i * 1.7), .44, .012, .34, pile).rotation.y = .12 * Math.sin(i * 3);
  const page = addGroup(THREE, scene, 'Flying page', ...L.bed);
  mesh(box, paper, 0, 0, 0, .55, .012, .4, page); for (let i = 0; i < 4; i++) mesh(box, iron, 0, .012, -.12 + i * .08, .4, .006, .018, page);

  const walkIn = createPathMover([[L.door[0], 0, L.door[1]], [3.1, 0, .9], [L.halley[0], 0, L.halley[1]]]);
  const sparkles = createSparkles(THREE, scene, { count: 60 }), point = { x: 0, y: 0, z: 0 }, hand = new THREE.Vector3();
  const sparkle = (x, y, z, color, amount = 10) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1, tint: color });
  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !isaac.busy && !halley.busy || reducedMotion(), onSettle() { rest(); finished(); } });
  const whirl = createActionClock(ORBIT_STORY.end, { onEnd() { rest(); finished(); } });
  const story = createStoryTap({ plan: ORBIT_CINEMATIC, ready: () => clock.settled && !whirl.active && !isaac.busy, playing: () => whirl.active,
    start: () => whirl.start(), react: () => isaac.onTap() });
  let heading = 0;

  const show = (group, k) => { group.visible = k > .001; group.scale.setScalar(Math.max(.001, k)); };
  /** As play goes on: the book on the table, the planets small and calm, no page in the air. */
  function finished() {
    hurry = 0; stamp(0); show(orrery.object, 1); show(pile, 1); show(page, 0); show(book.object, 1);
    book.object.position.set(...L.book); quill.object.position.set(...L.inkwell); quill.object.rotation.z = -.35;
  }
  function rest() {
    resetTravel(isaac.travel); resetTravel(halley.travel); miller.cheer = 0;
    Object.assign(isaac.travel, { weight: 1, ...L.isaac });
    if (!clock.settled) return;
    heading = -1.15;
    Object.assign(halley.travel, { weight: 1, x: L.halley[0], z: L.halley[1], yaw: heading });
  }

  function opening(t, dt) {
    const at = walkIn.progress(smooth(Math.max(0, Math.min(1, span(t, S.enter)))));
    heading = turnToward(heading, t < S.enter[1] - .3 ? at.yaw : -1.15, dt, 4);
    Object.assign(halley.travel, { weight: 1, x: at.position[0], z: at.position[2], yaw: heading, walk: hold(t, [S.enter[0], S.enter[1] - .05], .3),
      wave: hold(t, [2.4, 3.4], .4), point: hold(t, [S.ask[0] + .5, S.ask[1]], .5), clap: hold(t, S.cheer, .5) });
    const write = hold(t, S.write, .5);
    Object.assign(isaac.travel, { weight: 1, ...L.isaac, think: hold(t, S.think, .5), lean: write, reach: write, point: hold(t, [10.8, 12], .5), cheer: hold(t, [12.2, 13.1], .4) });
    show(orrery.object, smooth(span(t, S.planets)));
    show(pile, smooth(span(t, S.write)));
    stamp(hold(t, [S.press[0] + .3, S.press[0] + .7], .3) + hold(t, [S.press[0] + 1.3, S.press[0] + 1.7], .3));
    show(page, 0);
    // The book comes off the press and sails over to the table.
    const u = smooth(span(t, S.book));
    show(book.object, smooth(Math.max(0, Math.min(1, (t - S.press[1] + .5) / .6))) * lerp(.45, 1, u));
    book.object.position.set(lerp(L.bed[0], L.book[0], u), lerp(L.bed[1], L.book[1], u) + arc(u, 1.1), lerp(L.bed[2], L.book[2], u));
    miller.cheer = hold(t, [3.6, 5.4], .6) + hold(t, [11.6, 13.4], .6);
    if (clock.passed(S.enter[0])) sound('steps');
    if (clock.passed(S.ask[0])) sound('hello');
    if (clock.passed(S.planets[0])) sound('wonder');
    if (clock.passed(S.write[0]) || clock.passed(S.write[0] + 1.1)) sound('page');
    if (clock.passed(S.press[0] + .3) || clock.passed(S.press[0] + 1.3)) sound('press');
    if (clock.passed(S.book[0])) { sound('wonder'); sparkle(L.bed[0], 1.5, L.bed[2] + .3, 0xffe07a, 14); }
    if (clock.passed(S.book[1])) { sound('cheer'); sparkle(L.book[0], 1.5, L.book[2], 0xfff0b0, 16); }
  }

  function work(n, dt) {
    const W = ORBIT_STORY;
    Object.assign(halley.travel, { weight: 1, x: L.halley[0], z: L.halley[1], yaw: heading, clap: hold(n, W.wave, .5) });
    Object.assign(isaac.travel, { weight: 1, ...L.isaac, point: hold(n, [.4, 2.6], .6), wave: hold(n, W.wave, .5) });
    hurry = hold(n, W.whirl, .8);
    orrery.object.scale.setScalar(1 + .12 * hurry);
    stamp(hold(n, [W.press[0] + .3, W.press[0] + .7], .3) + hold(n, [W.press[0] + 1.3, W.press[0] + 1.7], .3));
    const u = smooth(Math.max(0, Math.min(1, span(n, W.page))));
    show(page, smooth(Math.max(0, Math.min(1, Math.min((n - W.page[0]) / .3, (W.page[1] + .5 - n) / .5)))));
    page.position.set(lerp(L.bed[0], -1.2, u), lerp(L.bed[1], 2.9, u) + arc(u, .5), lerp(L.bed[2], -1.4, u));
    page.rotation.set(.9 * Math.sin(u * Math.PI), .5 * Math.sin(u * 5), .4 * Math.sin(u * 7));
    miller.cheer = hold(n, [1, 7], .6);
    if (whirl.passed(W.whirl[0])) sound('spinner');
    if (whirl.passed(W.press[0] + .3) || whirl.passed(W.press[0] + 1.3)) sound('press');
    if (whirl.passed(W.page[0])) sound('page');
    if (whirl.passed(W.wave[0])) { sound('cheer'); sparkle(L.orrery[0], L.orrery[1], L.orrery[2] + .5, 0xfff0b0, 16); }
  }

  /** While he writes, the quill goes to his hand. */
  function write(t) {
    if (clock.settled) return;
    const k = hold(t, S.write, .5);
    isaac.object.updateWorldMatrix(true, true); isaac.joint('leftWrist').getWorldPosition(hand);
    quill.object.position.set(lerp(L.inkwell[0], hand.x + .03 * Math.sin(t * 13) * k, k), lerp(L.inkwell[1], hand.y, k), lerp(L.inkwell[2], hand.z, k));
    quill.object.rotation.z = -.35 - .25 * k;
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else { const n = whirl.update(step); if (whirl.active) work(n, step); else { rest(); finished(); } }
    for (const each of [isaac, halley, miller, study, sparkles, orrery, press, book, quill]) each.update(step);
    write(t);
  }
  function reset() {
    for (const each of [clock, whirl, story, isaac, halley, miller, study, orrery, press, book, quill]) each.reset();
    sparkles.clear(); heading = -2; finished(); rest();
    Object.assign(halley.travel, { weight: 1, x: L.door[0], z: L.door[1], yaw: heading });
    show(orrery.object, 0); show(pile, 0); show(book.object, 0); book.object.position.set(...L.bed);
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.question, tapTargets: [
    { ...targetOf(isaac), id: 'isaac', cinematic: story.cinematic, onTap: story.onTap },
    ...[halley, miller, orrery, press, book, quill, ...study.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
