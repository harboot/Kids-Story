// Scene 9 in AR: the teacher with an open book beside a small blackboard (user, 2026-12-23).
// A, B and C leap out of the book, dance above him and settle on the board; then 1, 2 and 3
// do the same. He points at them, and at the end they all hop back into the book. Silent
// and automatic (no taps).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { createArmReach } from './ar-bones.js';
import { createFloaters } from './ar-floaters.js';
import { LOOKS } from './cast.js';
import { createPerson } from './people.js';
import { starGeometry } from './teddy.js';

export const AR_TEACHER_HEIGHT = .9; // meters
export const AR_TEACHER_CYCLE = 42; // seconds until the program starts again
/** When A leaves the book, goes to the board; the same for 1; then when they all go home. Each next one follows a little later. */
export const AR_TEACHER_STEPS = Object.freeze({ hello: [.6, 3.8], leap: Object.freeze([4.8, 18]), land: Object.freeze([10.4, 23.6]), show: Object.freeze([[14, 17.2], [27.2, 30.4]]), cheer: [31, 34.4], home: 35.4 });
const S = AR_TEACHER_STEPS;
const NEXT = .9, LEAP = 1.3, LAND = 1.2, HOME = 1.1; // seconds between two of them, and for each flight
// In the scene's units (he is 2.1 tall).
const TEACHER = Object.freeze({ x: -.6, yaw: .12 });
export const AR_BOARD = Object.freeze({ x: .95, y: 1.58, z: -.5, width: 1.6, height: 1.12 });
const IN_AIR = .56, ON_BOARD = .37, FLAT = .3; // the size of the letters, and how thin they are on the board

const oval = (cx, cy, rx, ry, from, to, n = 9) => Array.from({ length: n + 1 }, (_, i) => { const a = from + (to - from) * i / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const UP = Math.PI / 2;
/** The lines of each letter and number, one unit high round its middle. */
export const GLYPHS = Object.freeze({
  A: [[[-.36, -.5], [0, .5], [.36, -.5]], [[-.22, -.12], [.22, -.12]]],
  B: [[[-.28, -.5], [-.28, .5], ...oval(0, .26, .26, .24, UP, -UP, 7), [-.28, .02]], [[0, .02], ...oval(.02, -.24, .3, .26, UP, -UP, 7), [-.28, -.5]]],
  C: [oval(.06, 0, .4, .5, .85, Math.PI * 2 - .85, 12)],
  1: [[[-.2, .26], [.02, .5], [.02, -.5]], [[-.22, -.5], [.26, -.5]]],
  2: [[...oval(0, .2, .31, .3, 2.95, -.55, 9), [-.33, -.5], [.35, -.5]]],
  3: [[...oval(-.02, .25, .29, .25, 2.6, -UP, 8), ...oval(-.02, -.25, .33, .25, UP, -2.7, 9)]],
});
const COLORS = [0xff5a4a, 0xffc83a, 0x4ab8f0, 0x5ac86a, 0xff8ab8, 0xa07af0];

/** A chunky letter: round bars with round corners. */
function createGlyph(THREE, parent, name, color) {
  const object = addGroup(THREE, parent, `AR ${name}`), body = addGroup(THREE, object, 'AR glyph body'), material = new THREE.MeshLambertMaterial({ color, emissive: new THREE.Color(color).multiplyScalar(.25) });
  const bar = new THREE.CylinderGeometry(.095, .095, 1, 10), corner = new THREE.SphereGeometry(.095, 10, 7);
  for (const line of GLYPHS[name]) line.forEach(([x, y], i) => {
    const end = new THREE.Mesh(corner, material);
    end.position.set(x, y, 0);
    body.add(end);
    if (!i) return;
    const [fromX, fromY] = line[i - 1], length = Math.hypot(x - fromX, y - fromY);
    if (length < 1e-6) return;
    const piece = new THREE.Mesh(bar, material);
    piece.position.set((x + fromX) / 2, (y + fromY) / 2, 0);
    piece.rotation.z = Math.atan2(y - fromY, x - fromX) - UP;
    piece.scale.y = length;
    body.add(piece);
  });
  return object;
}

function createBoard(THREE, parent, { mesh, box, matte }) {
  const object = addGroup(THREE, parent, 'AR blackboard', AR_BOARD.x, 0, AR_BOARD.z), wood = matte(0xc89058), { y, width, height } = AR_BOARD;
  mesh(box, matte(0x2f6a52), 0, y, 0, width, height, .05, object);
  for (const s of [-1, 1]) { mesh(box, wood, 0, y + s * (height / 2 + .03), .005, width + .14, .08, .09, object); mesh(box, wood, s * (width / 2 + .03), y, .005, .08, height, .09, object); }
  mesh(box, wood, 0, y - height / 2 - .06, .08, width, .03, .14, object); // the ledge with chalk
  for (const [x, color] of [[-.4, 0xffffff], [-.2, 0xffe07a], [.35, 0xff9ac8]]) mesh(box, matte(color), x, y - height / 2 - .03, .1, .13, .03, .03, object);
  const legs = height / 2 + .05;
  for (const s of [-1, 1]) mesh(box, wood, s * .62, (y - legs) / 2, 0, .08, y - legs, .07, object);
  mesh(box, wood, 0, .34, 0, 1.2, .06, .05, object);
  for (const s of [-1, 1]) mesh(box, wood, s * .62, .03, 0, .1, .06, .6, object); // feet
  return object;
}

export function createTeacherAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group();
  object.name = 'AR Teacher';
  const figure = addGroup(THREE, object, 'AR lesson', 0, 0, 0); // the scene's units, the feet at 0
  const kit = createSceneKit(THREE, figure, { flatShading: true });
  createBoard(THREE, figure, kit);
  const teacher = createPerson(THREE, figure, kit, LOOKS.teacher, { x: TEACHER.x, yaw: TEACHER.yaw });
  // The invisible story tap target must not affect the AR size.
  teacher.hit.removeFromParent();
  teacher.hit.geometry.dispose();
  teacher.hit.material.dispose();
  teacher.gear.holding = 'book';
  const book = teacher.object.getObjectByName('Story book'), pages = new THREE.Vector3();

  const glyphs = ['A', 'B', 'C', '1', '2', '3'].map((name, i) => {
    const row = Math.floor(i / 3), column = i % 3;
    return { object: createGlyph(THREE, figure, name, COLORS[i]), name, i,
      leap: S.leap[row] + column * NEXT, land: S.land[row] + column * NEXT, home: S.home + i * .5,
      air: [TEACHER.x + (column - 1) * .72, 2.72 + (column === 1 ? .22 : 0), .3],
      board: [AR_BOARD.x + (column - 1) * .48, AR_BOARD.y + (row ? -.27 : .27), AR_BOARD.z + .06] };
  });
  const stars = createFloaters(THREE, figure, { name: 'AR lesson stars', count: 20, colors: [0xffd23a, 0xffffff, 0x6cc8ff], geometry: starGeometry(THREE, 2, .4),
    material: new THREE.MeshLambertMaterial({ emissive: 0x403418, flatShading: true }) });

  const scale = AR_TEACHER_HEIGHT / LOOKS.teacher.height;
  figure.scale.setScalar(scale);
  figure.position.x = -.2 * scale; // the middle of teacher and board above the chosen spot
  createSoftShadow(THREE, figure, { radius: .64, opacity: .55, x: TEACHER.x, z: .08, y: .003 / scale, name: 'AR teacher shadow' });
  createSoftShadow(THREE, figure, { radius: [1.05, .5], opacity: .5, x: AR_BOARD.x, z: AR_BOARD.z, y: .005 / scale, name: 'AR blackboard shadow' });

  const reach = createArmReach(THREE, figure, teacher), lerp = (a, b, k) => a + (b - a) * k, place = new THREE.Vector3(), spot = [0, 0, 0];
  let clock = 0;
  function update(dt) {
    const before = clock;
    clock = (clock + dt) % AR_TEACHER_CYCLE;
    const t = clock, calm = reducedMotion() ? .3 : 1, passed = at => before < at && t >= at;
    const hello = hold(t, [S.hello[0], S.hello[1] - 1], 1), cheer = hold(t, [S.cheer[0], S.cheer[1] - 1], 1);
    const shows = S.show.map(([from, to]) => hold(t, [from, to - .8], .8)), show = Math.max(...shows);
    const dance = Math.max(...S.leap.map((from, row) => hold(t, [from + .3, S.land[row] + 1.6], .9)));
    teacher.travel.carry = .95; // the open book on his arms
    teacher.update(dt);
    const head = teacher.joint('head');
    head.rotation.x += -.3 * dance * (1 - show);
    head.rotation.y += .7 * show;
    figure.updateWorldMatrix(true, true);
    // His left hand lets go of the book to wave, to point at the board and to cheer.
    const { x } = TEACHER, swing = Math.sin(t * 6), up = Math.max(hello, cheer);
    reach('left', [x + .55 + .12 * swing, 2.05, .2], up);
    shows.forEach((amount, row) => {
      const column = Math.max(0, Math.min(2, span(t, [S.show[row][0] + .5, S.show[row][1] - .9]) * 2)), [bx, by, bz] = glyphs[row * 3].board;
      reach('left', [bx + column * .48, by, bz], amount);
    });

    figure.worldToLocal(book.getWorldPosition(pages));
    pages.y += .06;
    for (const { object: glyph, i, leap, land, home, air, board } of glyphs) {
      const out = smooth(span(t, [leap, leap + LEAP])), down = smooth(span(t, [land, land + LAND])), back = smooth(span(t, [home, home + HOME]));
      const wobble = out * (1 - down) * calm, joy = down * (1 - back) * cheer * calm;
      const arc = .35 * Math.sin(Math.PI * out) * (1 - down) + .3 * Math.sin(Math.PI * down) + .7 * Math.sin(Math.PI * back);
      const from = [pages.x, pages.y, pages.z];
      for (let k = 0; k < 3; k++) spot[k] = lerp(lerp(lerp(from[k], air[k], out), board[k], down), from[k], back);
      glyph.position.set(spot[0] + .05 * wobble * Math.sin(t * 2.2 + i), spot[1] + arc + .09 * wobble * Math.sin(t * 5 + i * 2) + .03 * joy * Math.abs(Math.sin(t * 7 + i)), spot[2]);
      glyph.rotation.set(0, .45 * wobble * Math.sin(t * 2.6 + i) + Math.PI * 2 * calm * (calm === 1 ? smooth(span(t, [leap + .1, leap + LEAP])) + back : 0), .16 * wobble * Math.sin(t * 5 + i) + .12 * joy * Math.sin(t * 9 + i));
      const size = Math.min(smooth(out * 2.2), smooth((1 - back) * 2.2)) * lerp(lerp(IN_AIR, ON_BOARD, down), .45, back);
      glyph.visible = size > .01;
      glyph.scale.set(Math.max(.01, size), Math.max(.01, size), Math.max(.01, size * lerp(1, FLAT, down * (1 - back))));
      if (passed(leap + .25) || passed(home + HOME - .1)) for (let n = 0; n < 2; n++) stars.emit(pages, { size: .06, life: 1.5, rise: .45, out: .4 });
      if (passed(land + LAND)) { place.set(...board); stars.emit(place, { size: .06, life: 1.3, rise: .3, out: .35 }); }
    }
    stars.update(dt);
  }
  update(0);
  mergeRigidParts(THREE, figure);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update }; // teacher and board face the viewer
}
