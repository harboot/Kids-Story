import { addGroup } from '../../core/geometry.js';
import { hash2, pickTone } from '../../core/terrain.js';
import { createPainter } from './painted.js';
import { leafGeometry } from './garden-props.js';
import { cloth, drape } from '../../core/cloth.js';

// The stone tower itself (scenes 2, 4 and 8): courses of cut stone on a mossy foot, a wider
// room at the top on corbels, one arched window with shutters and flowers, a shingled roof
// that flares at the eave, and ivy. No door anywhere. Sizes come from `T` (tower.js).
const TAU = Math.PI * 2;
const STONES = [0x8d877e, 0x9a9388, 0xa79f93, 0xb3aa9c, 0xa08f80], TRIM = 0x837c72, WOOD = 0x7a5638;
const SLATES = [0x4b4766, 0x565273, 0x625d82, 0x6d688c], IVY = [0x3c6634, 0x4a783e, 0x5b8a48, 0x6f9a52];

export function addTower(THREE, parent, kit, T, { windowLight, roomGlow }) {
  const tower = addGroup(THREE, parent, 'Stone tower', T.x, 0, T.z);
  const box = new THREE.BoxGeometry(1, 1, 1), rock = new THREE.IcosahedronGeometry(1, 0), ball = new THREE.IcosahedronGeometry(1, 1);
  const walls = createPainter(THREE);
  const around = (shape, color, a, r, y, scale, tilt = 0) => walls.add(shape, color, { at: [Math.sin(a) * r, y, Math.cos(a) * r], turn: [tilt, a, 0], scale });
  const ring = (low, high, r0, r1, color, sides = 20) => walls.add(new THREE.CylinderGeometry(r1, r0, high - low, sides), color, { at: [0, (low + high) / 2, 0] });
  const radius = y => T.radius * (1 - .08 * y / T.height);

  // The shaft: dark mortar behind courses of stones, each a little in or out of line.
  ring(0, T.height, T.radius - .04, T.radius * .92 - .04, 0x6f6a63);
  const courses = 19, high = T.height / courses;
  for (let row = 0; row < courses; row++) {
    const y = (row + .5) * high, count = 14, r = radius(y);
    for (let i = 0; i < count; i++) {
      const h = hash2(row * 7 + 1, i), a = (i + (row % 2) * .5 + (h - .5) * .12) / count * TAU;
      const tone = row < 2 && h < .5 ? 0x7f8a68 : pickTone(STONES, hash2(i, row * 3 + 2));
      around(box, tone, a, r - .03 + h * .035, y, [TAU * r / count * (.9 + h * .06), high * .9, .13]);
    }
  }
  // Narrow slits let light in on the way up; string courses tie the wall.
  for (const [a, y] of [[1.9, 3.1], [-1.2, 4.6], [3.1, 6], [.95, 6.3]]) {
    around(box, TRIM, a, radius(y) + .015, y, [.34, .84, .14]);
    around(box, 0x2e2a30, a, radius(y) + .05, y, [.13, .62, .1]);
    around(box, TRIM, a, radius(y) + .05, y - .45, [.42, .08, .2]);
  }
  for (const y of [2.42, 5.22]) ring(y - .07, y + .07, radius(y) + .09, radius(y) + .07, TRIM);
  // Corbels carry the wider room.
  ring(T.height - .22, T.height + .12, T.radius * .95, T.roomRadius - .06, 0x746d64);
  for (let i = 0; i < 16; i++) {
    const a = (i + .5) / 16 * TAU;
    around(box, TRIM, a, T.radius + .1, T.height - .3, [.2, .34, .3], -.25);
    around(box, 0x958d81, a, T.radius + .2, T.height - .07, [.24, .16, .34]);
  }
  ring(T.height + .1, T.height + .4, T.roomRadius + .05, T.roomRadius + .05, TRIM);

  // The room's wall: blocks in courses with one gap in front for the window.
  const segments = 14, r = T.roomRadius - .12, wide = TAU * T.roomRadius / segments;
  for (let i = 0; i < segments; i++) {
    const a = (i + .5) / segments * TAU, front = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .5;
    const low = T.height + .35, rows = front ? [[low, T.sill - .02], [T.lintel - .04, T.top]] : Array.from({ length: 5 }, (_, k) => [low + (T.top - low) * k / 5, low + (T.top - low) * (k + 1) / 5]);
    if (!front) around(box, 0x6f6a63, a, r - .02, (low + T.top) / 2, [wide, T.top - low, .18]);
    rows.forEach(([from, to], k) => {
      const h = hash2(i + 3, k * 5 + 1), cut = front ? .5 : .3 + h * .4;
      for (const [x0, x1, n] of [[0, cut, 0], [cut, 1, 1]]) around(box, pickTone(STONES, hash2(i * 2 + n, k + 9)), a + (x0 + x1 - 1) / 2 * wide / T.roomRadius, r + .02 + h * .025, (from + to) / 2, [(x1 - x0) * wide * .96, (to - from) * .94, .24]);
    });
  }
  // The window: jambs, a round arch of wedge stones and a sill on two brackets.
  const front = x => Math.sqrt(Math.max(0, (r + .05) ** 2 - x * x));
  for (const side of [-1, 1]) {
    for (let k = 0; k < 4; k++) walls.add(box, k % 2 ? 0xc0b6a6 : 0xb0a696, { at: [side * .83, T.sill + .14 + k * .3, front(.83) + .03], turn: [0, side * .42, 0], scale: [.2 + (k % 2) * .07, .28, .34] });
    walls.add(box, STONES[2], { at: [side * .7, T.lintel - .1, front(.7)], turn: [0, side * .36, 0], scale: [.36, .24, .24] });
    walls.add(box, TRIM, { at: [side * .5, T.sill - .24, T.roomRadius + .05], scale: [.16, .28, .24] });
  }
  for (let i = 0; i < 9; i++) {
    const a = (i / 8 - .5) * Math.PI, x = Math.sin(a) * .8;
    walls.add(box, i === 4 ? 0xcabfae : i % 2 ? 0xc0b6a6 : 0xb0a696, { at: [x, T.sill + 1.24 + Math.cos(a) * .5, front(x) + .04], turn: [0, x * .5, -a * .86], scale: [.2, i === 4 ? .34 : .26, .34] });
  }
  walls.add(box, 0xbab09f, { at: [0, T.sill - .05, T.roomRadius + .02], scale: [1.7, .12, .46] });

  // The roof: rows of slates on a cone that flares at the eave, with a lead cap and a ball.
  const rise = 3.5, roofAt = v => .07 + (T.roomRadius + .48) * (.72 * (1 - v) + .28 * (1 - v) ** 3), rows = 15;
  ring(T.top - .02, T.top + .12, T.roomRadius + .2, T.roomRadius + .34, 0x5a4634);
  walls.add(new THREE.LatheGeometry(Array.from({ length: 9 }, (_, i) => new THREE.Vector2(roofAt(i / 8) - .03, T.top + .1 + rise * i / 8)), 20), 0x403c58);
  for (let row = 0; row < rows; row++) {
    const v = row / rows, r0 = roofAt(v), r1 = roofAt(v + 1 / rows), y0 = T.top + .08 + rise * v, h = rise / rows, count = Math.max(7, Math.round(r0 * 11));
    for (let i = 0; i < count; i++) {
      const a = (i + (row % 2) * .5) / count * TAU, n = hash2(i, row + 4);
      around(box, n < .06 ? 0x6d7a5c : pickTone(SLATES, n), a, (r0 + r1) / 2 + .035, y0 + h * .5 - n * .03, [TAU * r0 / count * .94, Math.hypot(h, r0 - r1) * 1.25, .05], -Math.atan2(r0 - r1, h));
    }
  }
  walls.add(new THREE.ConeGeometry(.2, .5, 10), 0x3c394c, { at: [0, T.top + rise + .05, 0] });
  walls.add(box, 0x3a3530, { at: [0, T.top + rise + .5, 0], scale: [.045, .8, .045] });
  walls.add(ball, 0xd8b04a, { at: [0, T.top + rise + .93, 0], scale: [.075, .075, .075] });
  // Mossy boulders settle round the foot.
  for (let i = 0; i < 22; i++) {
    const a = i / 22 * TAU + .1, h = hash2(i, 21), size = .13 + .16 * h;
    if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .5) continue; // the braid comes down here
    around(rock, pickTone(STONES, h), a, T.radius + .1 + h * .12, size * .45, [size * 1.3, size, size]);
    around(ball, h < .5 ? 0x6d8d58 : 0x5d7d4a, a + .1, T.radius + .1, size * .9, [size * .9, .07, size * .7]);
  }
  walls.mesh('Tower stones', tower, { flatShading: true });

  const flag = addGroup(THREE, tower, 'Tower flag', 0, T.top + rise + .74, 0);
  const pennant = new THREE.BufferGeometry();
  pennant.setAttribute('position', new THREE.Float32BufferAttribute([0, .14, 0, .34, .1, .03, .62, .12, 0, .48, .01, .01, .6, -.1, 0, .34, -.09, .03, 0, -.13, 0], 3));
  pennant.setIndex([0, 6, 1, 1, 6, 5, 1, 5, 3, 1, 3, 2, 3, 5, 4]);
  pennant.computeVertexNormals();
  kit.mesh(pennant, cloth(THREE, kit, 0xc8524a), .02, 0, 0, 1, 1, 1, flag);

  // Shutters, flower boxes either side of the braid, and the room behind.
  const wood = createPainter(THREE);
  for (const side of [-1, 1]) {
    const shutter = (dx, y, scale, color, out = 0) => {
      const a = side * .78, x = Math.sin(a) * (r + .2), z = Math.cos(a) * (r + .2);
      wood.add(box, color, { at: [x + Math.cos(a) * dx + Math.sin(a) * out, y, z - Math.sin(a) * dx + Math.cos(a) * out], turn: [0, a, 0], scale });
    };
    for (let k = -1; k <= 1; k++) shutter(k * .17, T.sill + .66, [.16, 1.36 - Math.abs(k) * .04, .05], k ? 0x5f7f5a : 0x6a8b62);
    for (const y of [.25, 1.08]) shutter(0, T.sill + y, [.5, .09, .04], 0x4d6a4a, .04);
    wood.add(box, WOOD, { at: [side * .5, T.sill - .06, T.roomRadius + .3], scale: [.56, .18, .22] });
    wood.add(box, 0x4a3a2c, { at: [side * .5, T.sill + .03, T.roomRadius + .3], scale: [.5, .03, .16] });
    for (let i = 0; i < 9; i++) {
      const x = side * (.27 + i * .057), h = hash2(i, side + 8), y = T.sill + .1 + h * .07, z = T.roomRadius + .27 + (i % 3) * .035;
      wood.add(ball, pickTone(IVY, h), { at: [x, y - .05, z], scale: [.06, .05, .06] });
      wood.add(ball, [0xe86a7a, 0xf6d465, 0xfff3e6][i % 3], { at: [x, y + .01, z + .02], scale: [.042, .032, .042] });
      if (i % 2) wood.add(ball, pickTone(IVY, h), { at: [x, T.sill - .13 - h * .16, T.roomRadius + .43], scale: [.045, .09 + h * .08, .025] });
    }
  }
  wood.add(new THREE.CylinderGeometry(T.roomRadius - .3, T.roomRadius - .3, .1, 14), 0x6a5444, { at: [0, T.height + .38, 0] });
  // A shelf with books and a jar against the back wall, and a beam under the ceiling.
  const back = -T.roomRadius + .62;
  wood.add(box, WOOD, { at: [-.68, T.sill + .7, back], scale: [.74, .06, .22] });
  for (let i = 0; i < 5; i++) wood.add(box, [0x4f6aa0, 0xc8524a, 0x6f9a58, 0xd8b46a, 0x8a5a8a][i], { at: [-.95 + i * .11, T.sill + .83 - (i % 2) * .015, back], turn: [0, 0, i === 4 ? -.25 : 0], scale: [.085, .22, .15] });
  wood.add(ball, 0x8ab4c8, { at: [-.4, T.sill + .8, back], scale: [.06, .08, .06] });
  wood.add(box, 0x5a4230, { at: [0, T.top - .18, .2], scale: [T.roomRadius * 1.6, .14, .16] });
  wood.mesh('Tower woodwork', tower, { flatShading: true });
  kit.mesh(new THREE.CylinderGeometry(T.roomRadius - .3, T.roomRadius - .3, T.top - T.height - .4, 14, 1, true),
    new THREE.MeshBasicMaterial({ color: roomGlow, side: THREE.BackSide }), 0, (T.height + .4 + T.top) / 2, 0, 1, 1, 1, tower).name = 'Tower room glow';
  kit.mesh(box, new THREE.MeshBasicMaterial({ color: windowLight }), .45, T.sill + .85, -T.roomRadius + .5, .6, .9, .05, tower);
  for (const side of [-1, 1]) {
    const curtain = drape(THREE, [[-.72, .17, .05], [-.1, .09, .04], [.02, .07, .035], [.35, .13, .05], [.72, .17, .05]], { segments: 18, folds: 6, amp: .22, taper: false });
    kit.mesh(curtain, cloth(THREE, kit, 0xb8545a), side * .66, T.sill + .82, T.roomRadius - .46, 1, 1, 1, tower);
    kit.mesh(kit.box, kit.matte(0xe0b85a), side * .66, T.sill + .8, T.roomRadius - .42, .17, .045, .1, tower);
  }

  // Ivy climbs two sides in winding stems, thinning out toward the top.
  const ivy = createPainter(THREE), leaf = leafGeometry(THREE);
  for (const [base, top, count] of [[2.35, 7, 120], [-2.05, 5.4, 90], [1.25, 2.9, 44], [-.95, 1.8, 26]]) for (let i = 0; i < count; i++) {
    const v = (i / count) ** 1.25, y = .1 + v * top, spread = .55 * (1 - v) + .12, h = hash2(i, top * 10), n = hash2(top * 10, i);
    const a = base + .22 * Math.sin(y * 1.7 + base) + (h - .5) * spread * 2, size = .62 + .5 * n;
    if (i % 5 === 0) ivy.add(box, 0x5c4a36, { at: [Math.sin(a) * (radius(y) + .05), y, Math.cos(a) * (radius(y) + .05)], turn: [0, a, (h - .5)], scale: [.03, .4, .03] });
    ivy.add(leaf, pickTone(IVY, h * .7 + v * .3), { at: [Math.sin(a) * (radius(y) + .08), y, Math.cos(a) * (radius(y) + .08)], turn: [1.15 + n * .4, a, (n - .5) * 1.2], scale: [size * 1.35, size, size] });
  }
  ivy.mesh('Tower ivy', tower, { side: THREE.DoubleSide });
  return { tower, flag };
}
