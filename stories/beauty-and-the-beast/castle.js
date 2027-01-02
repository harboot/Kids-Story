import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { hash2 } from '../../core/terrain.js';

const TAU = Math.PI * 2;
/** The stone, trims and roofs by time of day. */
const STONE = Object.freeze([0xb4b0c8, 0xa8a4be, 0xbfbacd, 0xb0aac4]), TRIM = 0xe6dccf, ROOF = Object.freeze([0x3d4f7c, 0x46598a, 0x364770]), GOLD = 0xe2b25a;
// Each tower is [x, z, height, radius, roof height].
const TOWERS = Object.freeze([[-7.2, -.2, 9.6, 1.55, 4.6], [-3.3, .25, 8, 1.15, 3.6], [3.3, .25, 8, 1.15, 3.6], [7.2, -.2, 9.6, 1.55, 4.6], [0, -5.4, 14, 1.9, 6], [-4.6, -5, 11.6, 1.25, 4.4], [4.9, -4.8, 12.4, 1.25, 4.4]]);

/**
 * The Beast's castle, its front wall at `z`, the door in the middle: 18 wide, 20 tall. One mesh for
 * the stones, one for the lit windows, and two door leaves. `light(k)` brightens the windows,
 * `door(k)` opens the doors, `roses` lets roses climb the front.
 */
export function castle(THREE, scene, kit, z, { roses = false, snow = false } = {}) {
  const keep = addGroup(THREE, scene, 'Moonstone castle', 0, 0, z), paint = createPainter(THREE), lit = createPainter(THREE), cube = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.IcosahedronGeometry(1, 0), block = (x, y, w, h, d, at, tone) => paint.add(cube, tone ?? STONE[Math.floor(hash2(x * 7.3, y * 5.1) * 4)], { at, scale: [w, h, d] });
  // Walls of big blocks, in courses, with battlements.
  const wall = (x0, x1, height, front, deep) => {
    paint.add(cube, STONE[1], { at: [(x0 + x1) / 2, height / 2, front - deep / 2 - .06], scale: [x1 - x0, height, deep] });
    for (let y = 0, j = 0; y < height - .1; y += .8, j++) for (let x = x0 - (j % 2) * .6, i = 0; x < x1; x += 1.2, i++) { const a = Math.max(x0, x), b = Math.min(x1, x + 1.2); if (b - a > .2 && !(Math.abs((a + b) / 2) < 1.9 && y < 3.6 && front > -.5)) block(i + x0, j, b - a - .05, .75, .12, [(a + b) / 2, y + .4, front - .02]); }
    paint.add(cube, TRIM, { at: [(x0 + x1) / 2, height + .07, front - deep / 2], scale: [x1 - x0 + .1, .16, deep + .3] });
    for (let x = x0 + .4; x < x1; x += .95) paint.add(cube, snow ? 0xf8fbff : STONE[2], { at: [x, height + .42, front + .02], scale: [.5, .55, .32] });
  };
  wall(-7, 7, 5.6, 0, 4); wall(-4.8, 4.8, 9, -3.6, 3.4);
  paint.add(cube, ROOF[0], { at: [0, 9.6, -5.3], turn: [Math.PI / 4, 0, 0], scale: [9.5, 2.6, 2.6] });
  const shaft = new THREE.CylinderGeometry(1, 1.14, 1, 14, 6), cone = new THREE.ConeGeometry(1, 1, 14, 5), ring = new THREE.CylinderGeometry(1, 1, 1, 14), corbel = new THREE.CylinderGeometry(1.24, 1, 1, 14);
  const pane = (x, y, zz, turn, w = .42, h = .9) => { lit.add(cube, 0xffd98e, { at: [x, y, zz], turn: [0, turn, 0], scale: [w, h, .1] }); const c = Math.cos(turn), s = Math.sin(turn), near = out => [x + s * out, 0, zz + c * out], [fx, , fz] = near(.02); for (const [dx, dy, sw, sh] of [[0, h / 2 + .06, w + .22, .13], [0, -h / 2 - .05, w + .28, .12], [-w / 2 - .05, 0, .1, h], [w / 2 + .05, 0, .1, h], [0, 0, .045, h]]) paint.add(cube, dx || dy ? TRIM : 0x5d566e, { at: [fx + c * dx, y + dy, fz - s * dx], turn: [0, turn, 0], scale: [sw, sh, .16] }); };
  for (const [x, tz, h, r, top] of TOWERS) {
    paint.add(shaft, (px, py, pz) => STONE[Math.floor(hash2(Math.round(Math.atan2(px, pz) * 2.2), Math.round(py * 6)) * 4)], { at: [x, h / 2, tz], scale: [r, h, r] });
    for (const [y, out] of [[.35, 1.22], [h * .52, 1.08]]) paint.add(ring, TRIM, { at: [x, y, tz], scale: [r * out, .2, r * out] });
    paint.add(corbel, TRIM, { at: [x, h - .05, tz], scale: [r, .6, r] }); paint.add(ring, STONE[2], { at: [x, h + .45, tz], scale: [r * 1.24, .6, r * 1.24] });
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; paint.add(cube, STONE[i % 4], { at: [x + Math.sin(a) * r * 1.2, h + .95, tz + Math.cos(a) * r * 1.2], turn: [0, a, 0], scale: [r * .42, .42, .22] }); }
    paint.add(cone, (px, py) => (snow && py > -.1 ? 0xf8fbff : ROOF[Math.floor((py + .5) * 9.9) % 3]), { at: [x, h + .8 + top / 2, tz], scale: [r * 1.28, top, r * 1.28] });
    paint.add(ball, GOLD, { at: [x, h + .9 + top, tz], scale: [.15, .2, .15] }); paint.add(cube, GOLD, { at: [x, h + 1.4 + top, tz], scale: [.05, 1, .05] }); paint.add(cube, 0xc2486a, { at: [x + .42, h + 1.68 + top, tz], scale: [.8, .4, .035] });
    for (let y = 2.5, j = 0; y < h - 1; y += 2.3, j++) for (const a of [-1.1, 0, 1.1]) if (tz > -4 || y > 8.6) pane(x + Math.sin(a + (j % 2) * .3) * r * 1.05, y, tz + Math.cos(a + (j % 2) * .3) * r * 1.05, a + (j % 2) * .3);
  }
  for (const s of [-1, 1]) { pane(s * 5.2, 3.5, .05, 0, .7, 1.5); pane(s * 1.9, 7, -3.55, 0, .6, 1.3); pane(s * 3.6, 7, -3.55, 0, .6, 1.3); }
  // The porch: an arch of wedges round the doors, a rose window above, broad steps and two lamps.
  for (let i = 0; i < 11; i++) { const a = (i + .5) / 11 * Math.PI; paint.add(cube, i % 2 ? TRIM : STONE[2], { at: [Math.cos(a) * 1.78, 2.2 + Math.sin(a) * 1.78, .2], turn: [0, 0, a], scale: [.5, .56, .6] }); }
  for (const s of [-1, 1]) for (let y = 0; y < 3; y++) block(s, y, .5, .7, .6, [s * 1.78, .38 + y * .74, .2], y % 2 ? TRIM : STONE[2]);
  lit.add(new THREE.CircleGeometry(.82, 20), 0xffc9a0, { at: [0, 5, .1] }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; lit.add(ball, i % 2 ? 0xff9fa6 : 0xffe39c, { at: [Math.sin(a) * .5, 5 + Math.cos(a) * .5, .1], scale: [.2, .2, .05] }); paint.add(cube, TRIM, { at: [Math.sin(a + .39) * .45, 5 + Math.cos(a + .39) * .45, .16], turn: [0, 0, -a - .39], scale: [.05, .9, .06] }); }
  paint.add(new THREE.TorusGeometry(.9, .11, 6, 24), GOLD, { at: [0, 5, .14] });
  for (let i = 0; i < 4; i++) paint.add(cube, i % 2 ? 0xd6ccc2 : TRIM, { at: [0, .16 - i * .05, .7 + i * .42], scale: [4 + i * .5, .1, .46] });
  for (const s of [-1, 1]) { paint.add(cube, 0x39435e, { at: [s * 2.55, 2.5, .3], scale: [.12, .5, .5] }); lit.add(cube, 0xffe6a8, { at: [s * 2.55, 2.5, .62], scale: [.28, .42, .28] }); paint.add(new THREE.ConeGeometry(.26, .24, 4), 0x39435e, { at: [s * 2.55, 2.84, .62], turn: [0, Math.PI / 4, 0] }); }
  if (roses) for (let i = 0; i < 120; i++) { const s = i % 2 ? 1 : -1, y = 4.6 * hash2(i, 31) ** 1.3, x = s * (2.5 + 4 * hash2(i, 32) * (1 - y / 8)); paint.add(ball, [0x3f7552, 0x5a9460][i % 4 >> 1], { at: [x, y, .12], scale: [.3, .24, .14] }); if (i % 3 === 0) paint.add(ball, [0xd8405f, 0xf28a96][i % 2], { at: [x + .05, y + .06, .27], scale: [.12, .11, .09] }); }
  paint.mesh('Castle walls', keep, { flatShading: true });
  const glow = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xffa64a, emissiveIntensity: .55 }), windows = new THREE.Mesh(lit.geometry(), glow); windows.name = 'Castle windows'; keep.add(windows);
  // Behind the doors waits a warm light.
  const gleam = createPainter(THREE).add(new THREE.PlaneGeometry(3, 2.25), 0xffffff, { at: [0, 1.12, .03] }).add(new THREE.CircleGeometry(1.5, 20), 0xffffff, { at: [0, 2.2, .025] });
  const hall = new THREE.Mesh(gleam.geometry(), new THREE.MeshBasicMaterial({ color: 0xffc873 })); hall.name = 'Castle hall light'; keep.add(hall);
  const leaves = [-1, 1].map(s => {
    const leaf = addGroup(THREE, keep, `Castle door ${s}`, s * 1.52, 0, .16), wood = createPainter(THREE), shape = new THREE.Shape(); shape.moveTo(0, 0); shape.lineTo(-s * 1.51, 0); shape.lineTo(-s * 1.51, 3.72); for (let i = 1; i <= 8; i++) { const a = Math.PI / 2 * (1 - i / 8); shape.lineTo(-s * (1.52 - Math.cos(a) * 1.52), 2.2 + Math.sin(a) * 1.52); } shape.closePath();
    wood.add(new THREE.ExtrudeGeometry(shape, { depth: .12, bevelEnabled: false }), 0x7a4f58); for (const y of [.5, 1.4, 2.3]) wood.add(cube, GOLD, { at: [-s * .72, y, .15], scale: [1.3, .09, .05] }); for (let i = 1; i < 5; i++) wood.add(cube, 0x643f4a, { at: [-s * i * .3, 1.2, .13], scale: [.035, 2.4, .02] });
    wood.add(new THREE.TorusGeometry(.13, .03, 6, 14), GOLD, { at: [-s * 1.27, 1.45, .2] }); wood.mesh('Door wood', leaf, { flatShading: true }); leaf.children[0].material.side = THREE.DoubleSide;
    return { leaf, s };
  });
  return { object: keep, light(k) { glow.emissiveIntensity = .55 + .75 * k; }, door(k) { for (const { leaf, s } of leaves) leaf.rotation.y = -s * 1.75 * k; } };
}
