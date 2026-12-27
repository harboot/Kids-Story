import { addGroup } from '../../core/geometry.js';
import { sideFrame, wallWithHoles } from '../../core/outside.js';
import { createCountry } from './country.js';
import { createHitBox } from '../../core/story-scene.js';
import { TAU, chance, createInstances, createPropSet, createReaction, lambert, shapesOf } from './props.js';

// Leonardo's study at night, its front open (+z) behind the camera, under a ceiling.
// The window is a real opening, so the dark sky in it is the background itself, with the moon beyond.
export const STUDY = Object.freeze({ half: 8.6, back: -6.4, front: 9.5, height: 8.4 });
export const STUDY_PLACES = Object.freeze({ woodpecker: Object.freeze([-4.6, -2.4]), basin: Object.freeze([3.8, 1.2]), gears: Object.freeze([4.8, -2.8]) });
const WOOD = 0xb98250, DARK = 0x6a4428, INK = 0x4a2e22, PAPER = 0xf6e8c4;
const WINDOW = Object.freeze({ x: -2.2, y: 4.3, w: 3.6, h: 3 });
/** The windows in each side wall: { c, y, w, h } (core/outside.js). */
const SIDE_WINDOWS = Object.freeze([Object.freeze({ c: 1.8, y: 4, w: 2.3, h: 2.4 }), Object.freeze({ c: 5, y: 4, w: 2.3, h: 2.4 })]);

export function createStudy(THREE, scene, kit) {
  const room = addGroup(THREE, scene, 'Study'), own = shapesOf(THREE, kit)(room), { half: H, back: B, front: F, height: T } = STUDY;
  own.box(0x4a3020, 0, -.35, (B + F) / 2, H * 2 + .8, .4, F - B + .8); // under the planks: no sky in the gaps
  const planks = createInstances(THREE, room, 'Planks', kit.box, lambert(THREE, 0xffffff), 26 * 6);
  for (let i = 0; i < 26; i++) for (let j = 0; j < 6; j++) { const n = i * 6 + j; planks.put(n, [-H + .35 + i * .67, -.1, B + 1.4 + j * 2.8 - (i % 3) * .5], [.64, .2, 2.76]); planks.color(n, [0x8a5c36, 0x9a6a40, 0x7c5030, 0xa5744a][(n * 7 + j) % 4]); }
  // The back wall round the window.
  const wall = (x, y, w, h) => own.box(0xd8b890, x, y, B - .2, w, h, .4), left = WINDOW.x - WINDOW.w / 2, right = WINDOW.x + WINDOW.w / 2, low = WINDOW.y - WINDOW.h / 2, high = WINDOW.y + WINDOW.h / 2;
  wall((-H + left) / 2, T / 2, left + H, T); wall((right + H) / 2, T / 2, H - right, T); wall(WINDOW.x, low / 2, WINDOW.w, low); wall(WINDOW.x, (high + T) / 2, WINDOW.w, T - high);
  for (const [dx, w, h] of [[-WINDOW.w / 2, .16, WINDOW.h], [0, .08, WINDOW.h], [WINDOW.w / 2, .16, WINDOW.h]]) own.box(DARK, WINDOW.x + dx, WINDOW.y, B, w, h, .1);
  for (const dy of [-WINDOW.h / 2, .3, WINDOW.h / 2]) own.box(DARK, WINDOW.x, WINDOW.y + dy, B, WINDOW.w, dy === .3 ? .08 : .16, .14);
  for (const s of [-1, 1]) { { const x = s * (H + .2); wallWithHoles(own, 0xc8a478, 'z', { at: x, from: B, to: F, height: T, holes: SIDE_WINDOWS }); for (const hole of SIDE_WINDOWS) sideFrame(own, DARK, x, hole); } for (let z = B + .2; z < F; z += 3.2) own.box(DARK, s * (H - .06), T / 2, z, .2, T, .3); }
  own.box(DARK, 0, T - .1, B + .15, H * 2, .3, .4);
  // The ceiling with its beams, and posts that close the back corners. The camera stays below it.
  own.box(0xd8bc94, 0, T + .2, (B + F) / 2, H * 2 + .8, .2, F - B + .8);
  for (let z = B + 3.1; z < F; z += 3.1) own.box(DARK, 0, T - .02, z, H * 2, .24, .34);
  for (const s of [-1, 1]) own.box(DARK, s * (H + .1), T / 2, B - .1, .5, T, .5);
  createCountry(THREE, scene, kit, 'night', { indoor: true });
  // Shelves of notebooks and jars.
  for (const y of [2.4, 3.8, 5.2]) { own.box(DARK, 4.8, y, B + .35, 4.4, .12, .6); for (let i = 0; i < 13; i++) { const x = 2.85 + i * .32, h = .6 + .4 * chance(i + y * 7); own.box([0x8a3a3a, 0x3f5a7a, 0x6a7a4a, 0xc89a5a][(i + Math.floor(y)) % 4], x, y + .06 + h / 2, B + .35, .24, h, .42); } }
  // Drawings pinned on the wall: a bird's wing, a wheel, a flower.
  for (const [x, y, a] of [[-7.4, 3.4, .06], [-5.9, 4.5, -.08], [1.1, 4.7, .05]]) {
    const sheet = addGroup(THREE, room, 'Drawing', x, y, B + .06); sheet.rotation.z = a; const p = shapesOf(THREE, kit)(sheet); p.box(PAPER, 0, 0, 0, 1.1, .9, .02);
    for (let i = 0; i < 6; i++) p.box(0x8a5a38, -.3 + i * .08, .18 - i * .05, .02, .46 - i * .05, .022, .006).rotation.z = .5 - i * .12;
    for (let i = 0; i < 3; i++) p.box(0x8a5a38, 0, -.18 - i * .08, .02, .8 - i * .2, .014, .006);
  }
}

// Letters three dots wide and five high, so they read in every language.
const LETTERS = [['010', '101', '111', '101', '101'], ['110', '101', '110', '101', '110'], ['011', '100', '100', '100', '011']];
/** "ABC" in dots of ink; `backwards` as Leonardo wrote, from right to left. */
function writeLetters(THREE, parent, kit, { backwards, size, y }) {
  return LETTERS.map((rows, i) => {
    const letter = addGroup(THREE, parent, 'Ink letter', (backwards ? 1 - i : i - 1) * size * 4.2, y, 0), own = shapesOf(THREE, kit)(letter);
    rows.forEach((row, r) => [...row].forEach((dot, c) => { if (dot === '1') own.box(INK, (backwards ? 1 - c : c - 1) * size, (2 - r) * size, 0, size * .95, size * .95, .012); }));
    return letter;
  });
}
const grow = (parts, amount) => parts.forEach((part, i) => { const made = Math.max(0, Math.min(1, amount * parts.length - i)); part.visible = made > .01; part.scale.setScalar(.001 + .999 * made); });

/**
 * The big open notebook on its stand and the looking glass. `written` 0..1 fills the page
 * from right to left; `read` 0..1 shows the writing the right way round in the glass.
 */
export function createNotebook(THREE, scene, kit, { at, mirrorAt, sound = () => {} }) {
  const own = shapesOf(THREE, kit);
  const object = addGroup(THREE, scene, 'Notebook', at.x, 0, at.z, at.yaw), o = own(object);
  for (const s of [-1, 1]) o.box(DARK, s * .7, .65, -.1, .12, 1.4, .12).rotation.z = s * .12; o.box(DARK, 0, .1, -.1, 1.8, .12, .6); o.box(WOOD, 0, 1.12, .08, 2.2, .12, .4);
  const page = addGroup(THREE, object, 'Notebook page', 0, 1.82, -.02); page.rotation.x = -.16; const p = own(page);
  p.box(0x8a3a3a, 0, 0, -.05, 2.2, 1.45, .06); p.box(PAPER, -.52, 0, 0, 1.02, 1.32, .03); p.box(PAPER, .52, 0, 0, 1.02, 1.32, .03); p.box(0xc8b890, 0, 0, .02, .03, 1.32, .012);
  // A drawing of a wheel on the left page.
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; p.box(0x8a5a38, -.52 + Math.cos(a) * .3, .12 + Math.sin(a) * .3, .022, .1, .025, .006).rotation.z = a + Math.PI / 2; } for (let i = 0; i < 3; i++) p.box(0x8a5a38, -.52, .12, .022, .56, .016, .006).rotation.z = i * Math.PI / 3;
  for (let i = 0; i < 4; i++) p.box(0x8a5a38, -.52, -.34 - i * .08, .022, .7 - (i % 2) * .15, .016, .006);
  const writing = addGroup(THREE, page, 'Writing', .52, .36, .025);
  const letters = writeLetters(THREE, writing, kit, { backwards: true, size: .065, y: 0 });
  const lines = Array.from({ length: 7 }, (_, i) => { const line = addGroup(THREE, writing, 'Written line', .4, -.34 - i * .09, 0), l = own(line); let x = 0; for (let j = 0; x > -.76; j++) { const w = .05 + .08 * chance(i * 9 + j); l.box(INK, x - w / 2, .012 * Math.sin(j * 2 + i), 0, w, .022, .006); x -= w + .03; } return line; });
  const bookReact = createReaction(() => sound('paper'));
  const bookHit = createHitBox(THREE, object, { radius: 1.1, y: 1.7, name: 'Notebook hit area' });

  const glass = addGroup(THREE, scene, 'Looking glass', mirrorAt.x, 0, mirrorAt.z, mirrorAt.yaw), g = own(glass);
  for (const s of [-1, 1]) g.pipe(DARK, s * .95, .9, 0, .07, .1, 1.8, 8); g.box(DARK, 0, .1, 0, 2.2, .14, .5);
  const frame = addGroup(THREE, glass, 'Mirror frame', 0, 1.85, 0), f = own(frame);
  f.ball(0xc89a3a, 0, 0, -.03, .98, 1.12, .07); f.ball(0xbfe0ee, 0, 0, .02, .86, 1, .06); for (const [x, y] of [[-.45, .55], [-.3, .66]]) f.box(0xffffff, x, y, .09, .06, .3, .006).rotation.z = -.7;
  const mirrored = addGroup(THREE, frame, 'Mirror writing', 0, 0, .1);
  const readable = writeLetters(THREE, mirrored, kit, { backwards: false, size: .1, y: 0 });
  const glassReact = createReaction(() => sound('magic'));
  const glassHit = createHitBox(THREE, glass, { radius: 1.1, y: 1.8, name: 'Looking glass hit area' });

  const notebook = {
    written: 1, read: 0,
    targets: [
      { id: 'notebook', object, hit: bookHit, onTap: bookReact.onTap },
      { id: 'mirror', object: glass, hit: glassHit, onTap: glassReact.onTap },
    ],
    update(dt) {
      const flip = bookReact.step(dt), shine = glassReact.step(dt);
      page.rotation.y = .22 * flip * Math.sin(flip * 8);
      grow(letters, notebook.written * 1.6); grow(lines, (notebook.written - .35) / .65);
      const read = Math.max(notebook.read, shine);
      grow(readable, read); mirrored.scale.setScalar(1 + .15 * shine);
    },
    reset() { bookReact.reset(); glassReact.reset(); notebook.written = 1; notebook.read = 0; notebook.update(0); },
  };
  notebook.update(0);
  return notebook;
}

/** The woodpecker with its very long tongue, the basin of water and the model of wheels. */
export function createStudyFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const own = shapesOf(THREE, kit), P = STUDY_PLACES, set = createPropSet(THREE, scene, sound), state = { turn: 0 };
  const loose = (parent, name, x, y, z) => addGroup(THREE, parent, name, x, y, z);
  set.prop('woodpecker', 'Woodpecker', P.woodpecker, .7, { y: 1.8, radius: 1 }, 'peck', object => {
    const { pipe } = own(object); pipe(0x7a5436, 0, .9, 0, .22, .34, 1.8, 9); pipe(DARK, 0, .08, 0, .6, .66, .16, 12);
    const bird = loose(object, 'Woodpecker body', 0, 1.6, .42), b = own(bird); b.ball(0x2a2a34, 0, .1, 0, .2, .3, .2); b.ball(0xf4ead8, 0, .06, .13, .13, .2, .1); for (const s of [-1, 1]) b.ball(0x1a1a24, s * .19, .08, -.03, .05, .24, .13);
    const head = loose(bird, 'Woodpecker head', 0, .46, .03), h = own(head); h.ball(0x2a2a34, 0, 0, 0, .17); h.cone(0xd8342a, 0, .2, -.02, .09, .26, 6).rotation.x = -.4; h.cone(0x8a8a94, .27, -.02, 0, .045, .28, 6).rotation.z = -Math.PI / 2; for (const s of [-1, 1]) h.ball(0xffffff, .07, .04, s * .14, .045); for (const s of [-1, 1]) h.ball(0x1a1a24, .09, .04, s * .17, .022);
    const tongue = loose(head, 'Long tongue', .4, -.03, 0); own(tongue).pipe(0xff7a8a, .5, 0, 0, .018, .026, 1, 6).rotation.z = Math.PI / 2;
    return (k, t, phase) => { head.rotation.z = -.35 * k * Math.sin(phase * .7) ** 2; tongue.scale.set(.001 + k, 1, 1); tongue.visible = k > .02; };
  });
  set.prop('basin', 'Basin of water', P.basin, 0, { y: .9, radius: .95 }, 'splash', object => {
    const { pipe } = own(object); pipe(DARK, 0, .35, 0, .12, .3, .7, 8); pipe(0xc4673f, 0, .82, 0, .7, .45, .28, 16); pipe(0x7ac4e8, 0, .965, 0, .63, .63, .02, 20);
    const rings = [0, 1, 2].map(i => { const ring = loose(object, 'Water ring', 0, .99, 0); const mesh = kit.mesh(new THREE.TorusGeometry(.5, .018, 4, 24), lambert(THREE, 0xe8f8ff), 0, 0, 0, 1, 1, 1, ring); mesh.rotation.x = Math.PI / 2; return ring; });
    const drop = loose(object, 'Water drop', 0, 1.6, 0); own(drop).ball(0x7ac4e8, 0, 0, 0, .07, .1, .07);
    return (k, t, phase) => { rings.forEach((ring, i) => { const spread = (phase * .14 + i / 3) % 1; ring.visible = k > .02; ring.scale.setScalar(.001 + spread * k); }); drop.visible = k > .02; drop.position.y = 1 + .7 * k * Math.sin(phase * .5) ** 2; };
  });
  set.prop('gears', 'Model of wheels', P.gears, -.5, { y: 1.3, radius: 1 }, 'creak', object => {
    const { box } = own(object); box(WOOD, 0, .8, 0, 1.6, .12, .9); for (const x of [-.65, .65]) box(DARK, x, .37, 0, .1, .74, .7);
    const wheels = [[-.3, 1.4, .48, 12, 1], [.42, 1.2, .29, 8, -1.6]].map(([x, y, r, teeth, speed]) => {
      const wheel = loose(object, 'Gear', x, y, 0), g = own(wheel); g.pipe(WOOD, 0, 0, 0, r, r, .14, 16).rotation.x = Math.PI / 2;
      for (let i = 0; i < teeth; i++) { const a = i / teeth * TAU; g.box(DARK, Math.cos(a) * r, Math.sin(a) * r, 0, .14, .09, .12).rotation.z = a; }
      for (let i = 0; i < 2; i++) g.box(DARK, 0, 0, .08, r * 1.8, .06, .03).rotation.z = i * Math.PI / 2;
      return { wheel, speed };
    });
    let turn = 0;
    return (k, t, phase, dt) => { turn += dt * 2.4 * Math.max(k, state.turn); for (const { wheel, speed } of wheels) wheel.rotation.z = turn * speed; };
  });
  return { state, targets: set.targets, update(dt) { set.update(dt); }, reset() { state.turn = 0; set.reset(); } };
}
