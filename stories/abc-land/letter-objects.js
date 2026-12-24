import { addGroup } from '../../core/geometry.js';
import { EYE, around, place } from './layout.js';
import { HILL } from './moon-base.js';

// The five letter look-alikes of scene 1. Each is a real thing on the Moon base,
// built in its own plane facing the camera (+z towards the child, the letter's left
// on local -x, so it never reads mirrored). `strokes` trace the letter in that plane
// (2D segments, local units) for the glowing outline drawn when it is tapped.
export const LETTER_COLORS = Object.freeze({
  A: 0xe84a4a, B: 0xf28b2c, C: 0xf5c723, D: 0x3fb85a, E: 0x3d8ee8,
  F: 0xff6fb5, G: 0xa45cf0, H: 0x5fd0ff, I: 0xa8e83a, J: 0xffc23a,
  K: 0xe8443a, L: 0xff8a1e, M: 0x2ec46a, N: 0x3a7ef0,
  O: 0xff4a4a, P: 0xb05cf0, Q: 0x2ed0a0, R: 0x3a8ef0,
  S: 0xffd23a, T: 0xff5ab8, U: 0xff3a3a, V: 0x1ed8c8,
  W: 0xff3a7a, X: 0x3ab8ff, Y: 0xffb01e, Z: 0x4ad84a,
  // Numbers (scene 7 on, user 2026-12-19): found the same way as the letters.
  1: 0xe84a4a, 2: 0xf28b2c, 3: 0xf5c723, 4: 0x3fb85a, 5: 0x3d8ee8,
  6: 0xa45cf0, 7: 0xff5ab8, 8: 0xff8a1e, 9: 0x1ec8b8, 10: 0xe8b81e,
});
// How the speech voice says each letter's name (a word every English voice reads right).
export const LETTER_NAMES = Object.freeze({ A: 'ay', B: 'bee', C: 'see', D: 'dee', E: 'ee', F: 'eff', G: 'jee', H: 'aitch', I: 'eye', J: 'jay', K: 'kay', L: 'el', M: 'em', N: 'en', O: 'oh', P: 'pee', Q: 'cue', R: 'ar', S: 'ess', T: 'tee', U: 'you', V: 'vee', W: 'double you', X: 'ex', Y: 'why', Z: 'zee',
  1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten' });
// The same names for an Indonesian voice (é keeps it from reading "be" as "bə").
export const LETTER_NAMES_ID = Object.freeze({ A: 'a', B: 'bé', C: 'cé', D: 'dé', E: 'é', F: 'ef', G: 'gé', H: 'ha', I: 'i', J: 'jé', K: 'ka', L: 'el',
  M: 'em', N: 'en', O: 'o', P: 'pé', Q: 'ki', R: 'er', S: 'es', T: 'té', U: 'u', V: 'vé', W: 'wé', X: 'eks', Y: 'yé', Z: 'zet',
  1: 'satu', 2: 'dua', 3: 'tiga', 4: 'empat', 5: 'lima', 6: 'enam', 7: 'tujuh', 8: 'delapan', 9: 'sembilan', 10: 'sepuluh' });
/** The tap id of a letter or number thing: letter-a, number-3. */
export const markId = mark => (/^\d+$/.test(mark) ? `number-${mark}` : `letter-${mark.toLowerCase()}`);
export const LETTER_LAYOUT = Object.freeze({
  A: around(25, 13.2),
  B: around(95, 10),
  C: around(145, 70, 43.7),
  D: { ...around(215, 17), y: HILL.top - .2 },
  E: around(285, 11),
});

const WHITE = 0xe9ecf3, GREY = 0x9aa3b5, DARK = 0x4b5266, ORANGE = 0xf07a2e, WINDOW = 0x79d2ff, PANEL = 0x23479c;

/** Points along an ellipse arc (radians), for strokes. */
export function arc(cx, cy, rx, ry, from, to, steps) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = from + (to - from) * i / steps;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
}
export const segments = points => points.slice(1).map((p, i) => [...points[i], ...p]);

/** A: an A-frame moon house. Two leaning white walls, a walkway with round windows as the bar. */
function buildA(THREE, kit, group) {
  const { mesh, matte, box, round } = kit;
  const lean = Math.atan2(2, 4.5), wall = Math.hypot(2, 4.5);
  for (const side of [-1, 1]) {
    const slab = mesh(box, matte(WHITE), side * 1, 2.25, 0, .7, wall + .3, 2.6, group);
    slab.rotation.z = side * lean;
    mesh(box, matte(ORANGE), side * 1.02, 2.25, 1.31, .74, wall + .1, .05, group).rotation.z = side * lean;
  }
  mesh(box, matte(GREY), 0, 4.55, 0, .9, .35, 2.7, group);
  // The hole above the bar is a recessed glass gable; below the bar an open porch.
  const glass = new THREE.MeshLambertMaterial({ color: 0x2d4f7a, emissive: 0x0a1a30, flatShading: true });
  const gable = new THREE.Shape([new THREE.Vector2(-.75, 2.2), new THREE.Vector2(.75, 2.2), new THREE.Vector2(0, 3.9)]);
  const pane = new THREE.Mesh(new THREE.ShapeGeometry(gable), glass);
  pane.name = 'A house gable';
  pane.position.z = -.9;
  group.add(pane);
  mesh(box, matte(DARK), 0, 1, -1.1, 2.6, 2, .1, group);
  const door = addGroup(THREE, group, 'A house door', 0, .75, -1);
  mesh(new THREE.CylinderGeometry(.55, .55, .1, 14), matte(GREY), 0, 0, 0, 1, 1, 1, door).rotation.x = Math.PI / 2;
  mesh(round, matte(ORANGE), .32, 0, .07, .07, .07, .07, door);
  // The bar: a walkway joining the walls, with a row of round windows.
  mesh(box, matte(GREY), 0, 1.9, .25, 2.2, .55, 2.1, group);
  const lights = new THREE.MeshLambertMaterial({ color: WINDOW, emissive: 0x000000, flatShading: true });
  for (const x of [-.6, 0, .6]) mesh(new THREE.CylinderGeometry(.17, .17, .06, 10), lights, x, 1.9, 1.31, 1, 1, 1, group).rotation.x = Math.PI / 2;
  return {
    lights,
    strokes: [[-2, 0, 0, 4.6], [0, 4.6, 2, 0], [-1.2, 1.9, 1.2, 1.9]],
    front: 1.5, center: [0, 2.3],
  };
}

/** B: an oxygen tank tower. A ladder mast on the left, two half tanks on its right. */
function buildB(THREE, kit, group) {
  const { mesh, matte, box, round } = kit;
  mesh(box, matte(GREY), -1, 2.5, 0, .5, 5, .5, group);
  for (let y = .4; y < 5; y += .45) mesh(box, matte(DARK), -1, y, .28, .42, .06, .06, group);
  const tank = (cy, r, color, name) => {
    const half = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1.6, 18, 1, false, 0, Math.PI), new THREE.MeshLambertMaterial({ color, flatShading: true }));
    half.name = name;
    half.position.set(-1, cy, 0);
    half.rotation.x = Math.PI / 2;
    group.add(half);
    mesh(new THREE.TorusGeometry(r, .06, 4, 18, Math.PI), matte(ORANGE), -1, cy, .81, 1, 1, 1, group).rotation.z = -Math.PI / 2;
    return half;
  };
  tank(1.35, 1.35, WHITE, 'Lower tank');
  tank(3.85, 1.15, 0xcfe9ff, 'Upper tank');
  const valve = addGroup(THREE, group, 'Tank valve', -.6, 5.05, 0);
  mesh(box, matte(GREY), 0, 0, 0, .18, .2, .18, valve);
  mesh(round, matte(0xe84a4a), 0, .16, 0, .14, .06, .14, valve);
  const steam = new THREE.MeshLambertMaterial({ color: 0xf2f5fb, transparent: true, opacity: 0, depthWrite: false });
  const puffs = [0, 1, 2, 3].map(i => {
    const puff = mesh(round, steam, -.6, 5.3, 0, .3, .3, .3, group);
    puff.name = `Steam ${i + 1}`;
    return puff;
  });
  return {
    steam, puffs,
    strokes: [[-1, 0, -1, 5], ...segments(arc(-1, 1.35, 1.35, 1.35, -Math.PI / 2, Math.PI / 2, 10)),
      ...segments(arc(-1, 3.85, 1.15, 1.15, -Math.PI / 2, Math.PI / 2, 10))],
    front: 1, center: [0, 2.5],
  };
}

/** C: the ringed planet's little crescent moon, its dark side lost in the sky. */
function buildC(THREE, kit, group) {
  const R = 8, d = .45, r = .85;
  const x = (1 - r * r + d * d) / (2 * d), y = Math.sqrt(1 - x * x);
  const outer = Math.atan2(y, x), inner = Math.atan2(y, x - d);
  const shape = new THREE.Shape();
  shape.absarc(0, 0, R, outer, Math.PI * 2 - outer, false);
  shape.absarc(d * R, 0, r * R, -inner, inner, true);
  const glow = new THREE.MeshLambertMaterial({ color: 0xfff0b0, emissive: 0xb89a40, flatShading: true, fog: false });
  const crescent = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 1.2, bevelEnabled: false, curveSegments: 18 }), glow);
  crescent.name = 'Crescent moon';
  group.add(crescent);
  const pit = kit.matte(0xd8c27a);
  for (const [px, py, s] of [[-6.2, 1.5, .8], [-5, -3.2, .6], [-6.4, -1.4, .45]]) kit.mesh(kit.round, pit, px, py, 1.15, s, s, .15, group);
  return {
    glow,
    strokes: segments(arc(0, 0, R * .78, R * .78, outer * .9, Math.PI * 2 - outer * .9, 16)),
    front: 1.6, center: [-R * .4, 0], width: .9, hitRadius: 8.5,
  };
}

/** D: a radio telescope dish seen from the side: its rim is the stem, its bowl the curve. */
function buildD(THREE, kit, group) {
  const { mesh, matte, box, round } = kit;
  mesh(box, matte(GREY), .4, .3, -.6, 1.6, .6, 1.2, group);
  mesh(box, matte(DARK), .9, 1.5, -.9, .3, 1.8, .3, group);
  const dish = addGroup(THREE, group, 'Telescope dish', 0, 2.8, 0);
  const bowl = mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), matte(WHITE), 0, 0, 0, 2.2, 2, 2.2, dish);
  bowl.rotation.z = -Math.PI / 2;
  const rim = mesh(new THREE.TorusGeometry(2.2, .2, 5, 24), matte(GREY), 0, 0, 0, 1, 1, 1, dish);
  rim.rotation.y = Math.PI / 2;
  mesh(new THREE.TorusGeometry(1.6, .06, 3, 18), matte(ORANGE), 1.4, 0, 0, 1, 1, 1, dish).rotation.y = Math.PI / 2;
  const light = new THREE.MeshLambertMaterial({ color: 0x8cff9a, emissive: 0x000000, flatShading: true });
  mesh(round, light, 0, 2.35, 0, .16, .16, .16, dish).name = 'Dish light';
  return {
    dish, light,
    strokes: [[0, .6, 0, 5], ...segments(arc(0, 2.8, 2, 2.2, -Math.PI / 2, Math.PI / 2, 12))],
    front: 2.4, center: [.8, 2.8],
  };
}

/** E: a solar panel tower: a mast on the left and three panels reaching right. */
function buildE(THREE, kit, group) {
  const { mesh, matte, box } = kit;
  mesh(box, matte(GREY), -1, 2.3, 0, .45, 4.6, .45, group);
  mesh(box, matte(DARK), -1, .1, 0, 1, .2, 1, group);
  const panels = [[4.25, 2.6], [2.35, 2.1], [.5, 2.6]].map(([y, width], i) => {
    const pivot = addGroup(THREE, group, `Solar panel ${i + 1}`, -.78 + width / 2, y, 0);
    mesh(box, matte(PANEL), 0, 0, 0, width, .7, .12, pivot);
    for (let k = 1; k < 4; k++) mesh(box, matte(0x6f95e8), -width / 2 + width * k / 4, 0, .07, .03, .66, .02, pivot);
    mesh(box, matte(0x6f95e8), 0, 0, .07, width - .06, .03, .02, pivot);
    return pivot;
  });
  return {
    panels,
    strokes: [[-1, .15, -1, 4.6], [-1, 4.25, 1.8, 4.25], [-1, 2.35, 1.3, 2.35], [-1, .5, 1.8, .5]],
    front: .5, center: [.2, 2.4],
  };
}

const BUILDERS = { A: buildA, B: buildB, C: buildC, D: buildD, E: buildE };

/**
 * Builds a scene's letter objects in place; each turns to face the camera. Scene 1's
 * by default; another scene passes its own `builders` and `layout` (forest-letters.js).
 */
export function createLetterObjects(THREE, scene, kit, { builders = BUILDERS, layout = LETTER_LAYOUT } = {}) {
  return Object.entries(builders).map(([letter, build]) => {
    const spot = layout[letter];
    const group = place(addGroup(THREE, scene, `Letter ${letter}`), spot);
    if (letter === 'C') { group.lookAt(0, EYE, 0); }
    const parts = build(THREE, kit, group);
    const distance = Math.hypot(spot.x, spot.y - EYE, spot.z);
    return { letter, group, spot, distance, ...parts };
  });
}
