import { addGroup } from '../../core/geometry.js';
import { createPainter } from './painted.js';
import { puffed } from './room-things.js';

// Rapunzel's little cottage in the faraway valley (scenes 7 and 9): field-stone walls with a
// timber frame, a turf roof in flower, a round-topped door, a window with shutters and a
// flower box, a climbing rose and a small fenced garden. It comes in parts (walls, roof,
// trim) so scene 7 can build it up; each part is one painted mesh.
const TIMBER = 0x6a4c36, TURF = [0x6d8f42, 0x7b9c4a, 0x8aa954, 0x62833c], STONE = [0xb3a78f, 0xa3977f, 0xc2b69e, 0x978c78];
const PITCH = .65, EAVE = Math.cos(PITCH), FALL = Math.sin(PITCH); // the slope of the roof

/** A flower with five petals, facing up (`flat`) or out along +z. */
export function paintFlower(painter, ball, x, y, z, size, petal, heart = 0xf6d860, flat = false) {
  for (let k = 0; k < 5; k++) {
    const a = k * 1.257, u = Math.cos(a) * size * .62, v = Math.sin(a) * size * .62;
    painter.add(ball, petal, { at: flat ? [x + u, y, z + v] : [x + u, y + v, z], scale: flat ? [size * .5, size * .22, size * .5] : [size * .5, size * .5, size * .22] });
  }
  painter.add(ball, heart, { at: flat ? [x, y + size * .14, z] : [x, y, z + size * .14], scale: [size * .34, size * .3, size * .34] });
}

export function addRapunzelCottage(THREE, scene, { x, z, yaw }) {
  const cottage = addGroup(THREE, scene, 'Rapunzel’s cottage', x, 0, z, yaw);
  const walls = addGroup(THREE, cottage, 'Cottage walls'), roof = addGroup(THREE, cottage, 'Cottage roof'), trim = addGroup(THREE, cottage, 'Cottage trim');
  const box = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.SphereGeometry(1, 7, 5), tuft = new THREE.IcosahedronGeometry(1, 0), rod = new THREE.CylinderGeometry(1, 1, 1, 8), stone = puffed(THREE, .16);

  // Walls: plaster on a frame of beams, and field stones up to the window sill.
  const w = createPainter(THREE), plaster = 0xe2d5b8, gable = new THREE.Shape();
  gable.moveTo(-1.24, 0); gable.lineTo(1.24, 0); gable.lineTo(0, .92); gable.closePath();
  w.add(box, plaster, { at: [0, 1, 0], scale: [3, 2, 2.6] }).add(new THREE.ExtrudeGeometry(gable, { depth: 3, bevelEnabled: false }).rotateY(Math.PI / 2), plaster, { at: [-1.5, 2, 0] });
  const clad = (length, face, turn, gapAt) => { // stones along one wall
    for (let row = 0; row < 4; row++) for (let u = -length / 2, k = 0; u < length / 2 - .05; k++) {
      const wide = Math.min(length / 2 - u, .25 + .13 * Math.sin(k * 2.7 + row * 1.9 + length)), mid = u + wide / 2, y = .12 + row * .215;
      u += wide;
      if (gapAt && mid > gapAt[0] && mid < gapAt[1]) continue;
      if (row === 3 && Math.sin(k * 4.1 + length) > .35) continue; // an uneven top edge
      const c = Math.cos(turn), s = Math.sin(turn);
      w.add(stone, STONE[(k * 3 + row * 2) % 4], { at: [mid * c + face * s, y, face * c - mid * s], turn: [0, turn, 0], scale: [wide - .02, .2, .11] });
    }
  };
  clad(3, 1.31, 0, [-1.02, .02]); clad(3, 1.31, Math.PI); clad(2.6, 1.51, Math.PI / 2); clad(2.6, 1.51, -Math.PI / 2);
  for (const px of [-1.47, 1.47]) for (const pz of [-1.27, 1.27]) w.add(box, TIMBER, { at: [px, 1, pz], scale: [.17, 2, .17] });
  for (const side of [-1, 1]) {
    w.add(box, TIMBER, { at: [0, 1.94, side * 1.31], scale: [3.05, .13, .07] }).add(box, TIMBER, { at: [side * 1.51, 1.96, 0], scale: [.07, .13, 2.6] });
    w.add(box, TIMBER, { at: [side * 1.51, 2.42, 0], scale: [.07, .84, .1] });
    for (const lean of [-1, 1]) w.add(box, TIMBER, { at: [side * 1.51, 1.45, lean * .78], turn: [lean * .75, 0, 0], scale: [.06, 1.05, .09] }).add(box, TIMBER, { at: [side * 1.51, 2.3, lean * .42], turn: [lean * -.9, 0, 0], scale: [.06, .7, .08] });
    w.add(box, TIMBER, { at: [side * 1.28, 1.5, 1.315], turn: [0, 0, side * .5], scale: [.09, .8, .05] });
  }
  w.mesh('Cottage stones', walls);

  // Roof: thick turf on boards, tufts in rows, flowers, and a stone chimney.
  const r = createPainter(THREE);
  for (const side of [-1, 1]) {
    r.add(box, 0x7d5c42, { at: [0, 2.44, side * .74], turn: [side * PITCH, 0, 0], scale: [3.5, .09, 1.98] });
    r.add(box, side < 0 ? 0x648540 : 0x6d8f42, { at: [0, 2.56, side * .72], turn: [side * PITCH, 0, 0], scale: [3.4, .22, 1.9] });
    for (const px of [-1.76, 1.76]) r.add(box, TIMBER, { at: [px, 2.47, side * .78], turn: [side * PITCH, 0, 0], scale: [.08, .2, 2.06] });
    for (let row = 0; row < 7; row++) for (let k = 0; k < 13; k++) {
      const down = .1 + row * .275, lift = .03 * Math.sin(k * 2.3 + row * 3.1);
      r.add(tuft, TURF[(k * 2 + row * 3) % 4], { at: [-1.58 + k * .26 + (row % 2) * .09, 3.22 - down * FALL + lift, side * down * EAVE], turn: [side * PITCH, k * 1.7, 0], scale: [.2, .1, .2] });
    }
    for (let k = 0; k < 22; k++) { // long grass hanging over the eaves
      const px = -1.66 + k * .158, tall = .17 + .07 * Math.sin(k * 2.9);
      r.add(new THREE.ConeGeometry(.045, 1, 3), TURF[k % 4], { at: [px, 2.05 - tall * .25, side * 1.6], turn: [Math.PI + side * .35, 0, .25 * Math.sin(k * 1.7)], scale: [1, tall, 1] });
    }
  }
  for (let k = 0; k < 13; k++) r.add(tuft, TURF[(k + 1) % 4], { at: [-1.62 + k * .27, 3.26, 0], turn: [0, k, 0], scale: [.21, .12, .19] });
  for (let i = 0; i < 26; i++) {
    const down = .2 + ((i * .618) % 1) * 1.5, side = i % 4 ? 1 : -1;
    r.add(rod, 0x5f8a44, { at: [-1.5 + i * .12, 3.33 - down * FALL, side * down * EAVE], scale: [.007, .16, .007] });
    paintFlower(r, ball, -1.5 + i * .12, 3.42 - down * FALL, side * down * EAVE, .055, [0xf2d060, 0xe86a8a, 0xffffff, 0xa98ae0][i % 4], i % 4 ? 0xf6d860 : 0xc8703a, true);
  }
  for (let row = 0; row < 6; row++) for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2, wide = .2;
    for (const half of [-1, 1]) r.add(stone, STONE[(row + k + (half > 0 ? 2 : 0)) % 4], { at: [.9 + Math.sin(a) * .19 + Math.cos(a) * half * .1, 2.55 + row * .17, -.4 + Math.cos(a) * .19 - Math.sin(a) * half * .1], turn: [0, a, 0], scale: [wide, .16, .1] });
  }
  r.add(box, 0x857b6c, { at: [.9, 3.56, -.4], scale: [.54, .07, .54] }).add(rod, 0xa8623f, { at: [.9, 3.68, -.4], scale: [.11, .18, .11] }).add(rod, 0x3a322c, { at: [.9, 3.775, -.4], scale: [.085, .005, .085] });
  r.mesh('Cottage turf', roof);

  // Trim: the window, the doorway, the rose, the bench and the garden.
  const t = createPainter(THREE), frame = 0x7a573c, shutter = 0x5f8f8a;
  const pane = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: 0xffd88a }));
  pane.name = 'Cottage window glass';
  pane.position.set(.75, 1.2, 1.32);
  pane.scale.set(.55, .52, .03);
  trim.add(pane);
  for (const y of [.92, 1.48]) t.add(box, frame, { at: [.75, y, 1.35], scale: [.7, .07, .08] });
  for (const px of [.44, .75, 1.06]) t.add(box, frame, { at: [px, 1.2, 1.35], scale: [px === .75 ? .035 : .07, .56, .07] });
  t.add(box, frame, { at: [.75, 1.2, 1.35], scale: [.56, .035, .05] });
  for (const px of [.26, 1.24]) {
    t.add(box, shutter, { at: [px, 1.2, 1.35], scale: [.25, .58, .035] });
    for (const y of [1.02, 1.38]) t.add(box, 0x4c7672, { at: [px, y, 1.372], scale: [.24, .045, .015] });
    for (const dx of [-.022, .022]) t.add(ball, 0xf4ecd8, { at: [px + dx, 1.215, 1.372], scale: [.03, .032, .006] });
    t.add(tuft, 0xf4ecd8, { at: [px, 1.18, 1.372], scale: [.042, .045, .006] });
  }
  t.add(box, frame, { at: [.75, .82, 1.46], scale: [.78, .14, .2] });
  for (let i = 0; i < 9; i++) { t.add(tuft, i % 2 ? 0x5f9a4a : 0x4f8a40, { at: [.43 + i * .08, .91, 1.47], scale: [.07, .07, .08] }); paintFlower(t, ball, .43 + i * .08, .98 + (i % 2) * .05, 1.53, .052, [0xe86a8a, 0xffffff, 0xf2a0b8][i % 3]); }
  for (const px of [-.99, -.01]) for (let k = 0; k < 4; k++) t.add(stone, STONE[(k + 1) % 4], { at: [px, .16 + k * .29, 1.34], scale: [.17, .27, .14] });
  for (let k = 0; k <= 6; k++) { const a = k / 6 * Math.PI; t.add(stone, STONE[k % 4], { at: [-.5 + Math.cos(a) * .5, 1.16 + Math.sin(a) * .5, 1.34], turn: [0, 0, a + Math.PI / 2], scale: [.25, .17, .14] }); }
  t.add(stone, 0xa3977f, { at: [-.5, .05, 1.66], turn: [-Math.PI / 2, 0, 0], scale: [.98, .5, .1] });
  for (let k = 0; k < 24; k++) {
    const y = .1 + k * .085, px = .13 + .09 * Math.sin(k * .9);
    t.add(rod, 0x6a5038, { at: [px, y, 1.35], turn: [0, 0, -.35 * Math.cos(k * .9)], scale: [.012, .1, .012] });
    t.add(ball, k % 2 ? 0x55803f : 0x6f974c, { at: [px + (k % 2 ? .075 : -.07), y + .03, 1.37], turn: [.3, 0, k % 2 ? .6 : -.6], scale: [.065, .035, .02] });
    if (k % 4 === 2) paintFlower(t, ball, px + .03, y + .05, 1.42, .062, k % 8 === 2 ? 0xe0607e : 0xf0a0b4, 0xf6d860);
  }
  t.add(box, 0x8a6a48, { at: [-1.6, .42, 1.9], scale: [1.2, .07, .4] }).add(box, 0x8a6a48, { at: [-1.6, .68, 1.73], turn: [-.12, 0, 0], scale: [1.2, .16, .05] });
  for (const px of [-2.1, -1.1]) t.add(box, 0x6a4a34, { at: [px, .21, 1.9], scale: [.1, .42, .32] }).add(box, 0x6a4a34, { at: [px, .56, 1.73], turn: [-.12, 0, 0], scale: [.06, .34, .05] });
  // The garden: a picket fence open at the path, lavender, daisies and cabbages in rows.
  for (let i = 0; i < 17; i++) {
    const px = -1.6 + i * .2;
    if (px > .3 && px < 1.05) continue;
    t.add(box, 0xf1e8d8, { at: [px, .27, 2.85], scale: [.085, .54, .04] }).add(new THREE.ConeGeometry(.06, .1, 4), 0xf1e8d8, { at: [px, .59, 2.85], turn: [0, Math.PI / 4, 0], scale: [1, 1, .5] });
  }
  for (const [px, wide] of [[-.66, 1.95], [1.34, .5]]) for (const y of [.18, .42]) t.add(box, 0xe4dac8, { at: [px, y, 2.825], scale: [wide, .05, .03] });
  for (let i = 0; i < 24; i++) {
    const px = -1.5 + (i % 12) * .25, pz = i < 12 ? 2.12 : 2.5, kind = (i % 12) % 4;
    if (px > .2 && px < 1.05) continue;
    t.add(tuft, kind === 1 ? 0x6fa85a : 0x5a8a44, { at: [px, .07, pz], turn: [0, i, 0], scale: [.13, .09, .13] });
    if (kind === 0) for (let k = 0; k < 5; k++) t.add(ball, 0x9a7ad0, { at: [px + .05 * Math.sin(k * 1.3), .2 + .03 * (k % 2), pz + .05 * Math.cos(k * 1.3)], scale: [.018, .075, .018] });
    else if (kind === 1) for (let k = 0; k < 5; k++) t.add(ball, 0x8fc070, { at: [px + .07 * Math.sin(k * 1.257), .12, pz + .07 * Math.cos(k * 1.257)], turn: [.5, k * 1.257, 0], scale: [.06, .07, .025] });
    else { t.add(rod, 0x5a8a44, { at: [px, .18, pz], scale: [.009, .2, .009] }); paintFlower(t, ball, px, .29, pz, .075, [0xf06a8a, 0xffffff][kind - 2], 0xf6d24a, true); }
  }
  t.mesh('Cottage joinery', trim);

  // The round-topped plank door, hinged on its left side.
  const door = addGroup(THREE, cottage, 'Cottage door', -.92, 0, 1.33), d = createPainter(THREE);
  const arch = new THREE.CylinderGeometry(.42, .42, .06, 18, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2);
  d.add(arch, 0x8a5a38, { at: [.42, 1.1, 0] }).add(box, 0x8a5a38, { at: [.42, .55, 0], scale: [.84, 1.1, .06] });
  for (const px of [.14, .28, .42, .56, .7]) d.add(box, 0x6e4630, { at: [px, .66 + .1 * (1 - Math.abs(px - .42) * 3), .032], scale: [.012, 1.3 + .2 * (1 - Math.abs(px - .42) * 3), .006] });
  for (const y of [.3, 1]) { d.add(box, 0x3f3a3a, { at: [.34, y, .04], scale: [.6, .05, .02] }); for (const px of [.1, .3, .5]) d.add(ball, 0x5a5452, { at: [px, y, .052], scale: [.016, .016, .01] }); d.add(ball, 0x3f3a3a, { at: [.64, y, .04], scale: [.045, .045, .014] }); }
  d.add(new THREE.TorusGeometry(.045, .012, 5, 12), 0xd6aa55, { at: [.72, .64, .055] }).add(ball, 0xd6aa55, { at: [.72, .69, .05], scale: [.022, .022, .02] });
  for (const dx of [-.03, .03]) d.add(ball, 0xf4ecd8, { at: [.42 + dx, 1.2, .034], scale: [.042, .045, .006] });
  d.add(tuft, 0xf4ecd8, { at: [.42, 1.15, .034], scale: [.06, .065, .006] });
  d.mesh('Plank door', door);
  return { cottage, cottageParts: { walls, roof, trim }, door, pane };
}

/** An old stone well with a shingled roof, a windlass and a bucket on its rope. */
export function addStoneWell(THREE, scene, x, z, yaw = .4) {
  const well = addGroup(THREE, scene, 'Well', x, 0, z, yaw), p = createPainter(THREE), stone = puffed(THREE, .14), box = new THREE.BoxGeometry(1, 1, 1), rod = new THREE.CylinderGeometry(1, 1, 1, 10), ball = new THREE.SphereGeometry(1, 7, 5), WOOD = 0x7a5a3e;
  for (let row = 0; row < 3; row++) for (let k = 0; k < 12; k++) {
    const a = (k + (row % 2) / 2) / 12 * Math.PI * 2;
    p.add(stone, STONE[(k * 3 + row) % 4], { at: [Math.sin(a) * .56, .1 + row * .18, Math.cos(a) * .56], turn: [0, a, 0], scale: [.3, .175, .16] });
    if (row === 2) p.add(stone, 0xc2b69e, { at: [Math.sin(a) * .56, .59, Math.cos(a) * .56], turn: [0, a, 0], scale: [.31, .08, .24] });
  }
  p.add(new THREE.CylinderGeometry(.48, .48, .56, 18, 1, true), 0x6b6255, { at: [0, .3, 0] }).add(new THREE.CircleGeometry(.48, 18), 0x3f6f8c, { at: [0, .38, 0], turn: [-Math.PI / 2, 0, 0] }).add(new THREE.CircleGeometry(.2, 12), 0x6a9fb8, { at: [-.1, .385, .08], turn: [-Math.PI / 2, 0, 0], scale: [1, .5, 1] });
  for (const side of [-1, 1]) p.add(box, WOOD, { at: [side * .58, .98, 0], scale: [.09, .95, .09] }).add(box, WOOD, { at: [side * .58, 1.44, 0], scale: [.07, .07, .74] });
  p.add(rod, 0x8a6a48, { at: [0, 1.2, 0], turn: [0, 0, Math.PI / 2], scale: [.055, 1.2, .055] }).add(box, 0x5e4434, { at: [.72, 1.1, 0], scale: [.03, .24, .04] }).add(rod, 0x5e4434, { at: [.8, 1, 0], turn: [0, 0, Math.PI / 2], scale: [.022, .16, .022] });
  for (let i = 0; i < 5; i++) p.add(new THREE.TorusGeometry(.062, .012, 4, 10), 0xc8bfa8, { at: [-.06 + i * .028, 1.2, 0], turn: [0, Math.PI / 2, 0] });
  for (const side of [-1, 1]) for (let row = 0; row < 4; row++) for (let k = 0; k < 6; k++) p.add(box, [0xa8523a, 0xb96245, 0x974831][(k + row * 2) % 3], { at: [-.625 + k * .25, 1.92 - row * .115, side * (.06 + row * .125)], turn: [side * .74, 0, 0], scale: [.235, .03, .2] });
  p.add(rod, 0x8a4430, { at: [0, 1.96, 0], turn: [0, 0, Math.PI / 2], scale: [.04, 1.54, .04] });
  for (let i = 0; i < 9; i++) p.add(ball, i % 2 ? 0x7a9a50 : 0x6d8f48, { at: [Math.sin(i * 2.1) * .68, .06 + .1 * (i % 3), Math.cos(i * 2.1) * .68], scale: [.1, .07, .1] });
  p.mesh('Well stones', well, { side: THREE.DoubleSide });
  const bucket = addGroup(THREE, well, 'Well bucket', 0, .85, 0), b = createPainter(THREE);
  b.add(new THREE.CylinderGeometry(.11, .085, .18, 12), 0x9a7650).add(new THREE.CircleGeometry(.098, 12), 0x6ab0cc, { at: [0, .092, 0], turn: [-Math.PI / 2, 0, 0] });
  for (const y of [-.05, .05]) b.add(new THREE.TorusGeometry(.1, .009, 4, 14), 0x4a4440, { at: [0, y, 0], turn: [Math.PI / 2, 0, 0], scale: [1 + y, 1 + y, 1] });
  b.add(new THREE.TorusGeometry(.1, .008, 4, 12, Math.PI), 0x4a4440, { at: [0, .09, 0] }).add(box, 0xc8bfa8, { at: [0, .28, 0], scale: [.018, .2, .018] });
  b.mesh('Bucket', bucket);
  return { well, bucket };
}
