import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { hash2, pickTone } from '../../core/terrain.js';
import { leafBall, leafy } from './farm-land.js';

// Jack's cottage (scenes 1, 3, 8, 9 and 10): plaster between oak beams on a footing of field
// stones, a bowed tiled roof, a crooked chimney that smokes, a climbing rose by the door.
// What never moves is one painted mesh; the door, the window glass and the smoke are not.

/** `layout.cottage` is its place and size. Returns the parts that move. */
export function createCottage(THREE, kit, parent, { x, z, width, depth }, { glassColor = 0x7eb0b6 } = {}) {
  const { mesh, matte, box, round } = kit, house = addGroup(THREE, parent, 'Farm cottage', x, 0, z), paint = createPainter(THREE);
  const oak = 0x7b5040, darkOak = 0x694334, front = depth / 2, run = width / 2, rise = 1.25, slope = Math.atan2(rise, run);
  const plaster = (px, py, pz) => pickTone([0xf3d08a, 0xf8d994, 0xfbe2a6], .5 + .5 * Math.sin(px * 3 + py * 5 + pz * 4));
  paint.add(new THREE.BoxGeometry(width, 2.15, depth, 6, 4, 5), plaster, { at: [0, 1.23, 0] });
  const gable = new THREE.Shape().moveTo(-run, 2.3).lineTo(0, 3.55).lineTo(run, 2.3).closePath();
  paint.add(new THREE.ExtrudeGeometry(gable, { depth, bevelEnabled: false }).translate(0, 0, -front), 0xf8d994);

  // The footing: field stones laid in two courses.
  const stone = new THREE.IcosahedronGeometry(1, 1), stones = [0x9b9583, 0xaba48f, 0x8b8777, 0xb5ab95];
  paint.add(box, 0x857f70, { at: [0, .12, 0], scale: [width + .12, .24, depth + .12] });
  for (const course of [0, 1]) for (let k = 0; k < 56; k++) {
    const along = (k + course * .5) / 56 * 2 * (width + depth), side = along < width ? 0 : along < width + depth ? 1 : along < 2 * width + depth ? 2 : 3;
    const t = [along, along - width, along - width - depth, along - 2 * width - depth][side], h = hash2(k, course + 2);
    const at = [[t - run, front + .07], [run + .07, front - t], [run - t, -front - .07], [-run - .07, t - front]][side];
    paint.add(stone, pickTone(stones, h), { at: [at[0], .09 + course * .15, at[1]], turn: [0, h * 6, 0], scale: [.15 + .04 * h, .09, .12 + .03 * h] });
  }

  // Oak framing: posts, sills, braces and a gable with its king post.
  const beam = (px, py, pz, sx, sy, sz, roll = 0, color = oak) => paint.add(box, color, { at: [px, py, pz], turn: [0, 0, roll], scale: [sx, sy, sz] });
  for (const face of [-1, 1]) {
    const fz = face * (front + .03);
    for (const px of [-run + .06, run - .06]) beam(px, 1.25, fz, .15, 2.1, .1);
    beam(0, 2.24, fz, width + .1, .15, .12, 0, darkOak);
    beam(0, .32, fz, width, .1, .09);
    for (const side of [-1, 1]) {
      beam(side * (run - .28), 2, fz, .09, .58, .07, side * .78);
      beam(side * run * .5, 2.86, fz, .1, 1.24, .08, side * 1.02);
      beam(side * .45, 2.62, fz, .09, .62, .07, side * .5);
    }
    beam(0, 2.86, fz, .13, 1.2, .1);
    beam(0, 2.72, fz + face * .005, 1.9, .1, .08);
  }
  for (const side of [-1, 1]) {
    for (const pz of [-front + .06, -.52, .52, front - .06]) paint.add(box, oak, { at: [side * (run + .025), 1.25, pz], scale: [.09, 2.1, .13] });
    paint.add(box, darkOak, { at: [side * (run + .03), 2.24, 0], scale: [.1, .14, depth + .1] });
  }

  // The roof: overlapping tiles, each row a little over the next, sagging softly in the middle.
  const tiles = [0xb85f45, 0xca7150, 0xa75141, 0xc26a4a, 0xb0573f], tile = new THREE.BoxGeometry(1, 1, 1);
  const along = Math.hypot(rise, run) + .42, deep = depth + .62;
  for (const side of [-1, 1]) {
    paint.add(box, 0x7a4636, { at: [side * (run + .18) / 2, 3.55 - (run + .18) / 2 * Math.tan(slope) + .03, 0], turn: [0, 0, -side * slope], scale: [along, .09, deep - .06] });
    for (let row = 0; row < 8; row++) for (let n = 0; n < 12; n++) {
      const d = .12 + row / 8 * (along - .1), pz = (n - 5.5) * deep / 12 + (row % 2 - .5) * .08, h = hash2(row * 3 + side, n), sag = -.045 * Math.cos(pz / deep * Math.PI);
      const px = side * d * Math.cos(slope), py = 3.66 - d * Math.sin(slope) + sag;
      paint.add(tile, tiles[Math.floor(h * 5)], { at: [px, py, pz], turn: [0, (h - .5) * .05, -side * (slope - .06)], scale: [along / 8 + .09, .06, deep / 12 - .015] });
    }
    // Barge boards along the eaves of each gable.
    for (const face of [-1, 1]) paint.add(box, darkOak, { at: [side * (run + .1) / 2, 3.59 - (run + .1) / 2 * Math.tan(slope), face * (deep / 2 - .02)], turn: [0, 0, -side * slope], scale: [along - .04, .17, .06] });
  }
  for (let n = 0; n < 11; n++) paint.add(new THREE.CylinderGeometry(.11, .12, .4, 7, 1, false, 0, Math.PI), pickTone(tiles, hash2(n, 4)), { at: [0, 3.68 - .045 * Math.cos((n - 5) / 11 * Math.PI), (n - 5) * deep / 11], turn: [Math.PI / 2, 0, 0] });

  // The chimney: rough courses of stone, a slab and a clay pot.
  for (let row = 0; row < 7; row++) for (let k = 0; k < 4; k++) {
    const h = hash2(row, k + 5), a = k * Math.PI / 2 + row * .8;
    paint.add(box, pickTone([0x956f65, 0xa57f6f, 0x866259, 0xb08c78], h), { at: [-.98 + Math.sin(a) * .1, 2.56 + row * .215, -.7 + Math.cos(a) * .1], scale: [.33 + .05 * h, .2, .36] });
  }
  paint.add(box, 0x877575, { at: [-.98, 4.1, -.7], scale: [.58, .1, .6] }).add(new THREE.CylinderGeometry(.11, .14, .26, 9), 0xc0694a, { at: [-.98, 4.27, -.7] });

  // Windows: frames, shutters with heart-shaped holes, sills with flower boxes.
  const windows = addGroup(THREE, house, 'Cottage windows'), glass = matte(glassColor), frames = createPainter(THREE);
  const leaves = leafBall(THREE, 0), green = leafy([0x5f8f47, 0x76a851, 0x9cc763]), petals = [0xe86a6a, 0xf6c658, 0xf2a0b6, 0xffffff];
  glass.userData.recolors = true;
  const pane = (px, pz, yaw, w, h) => {
    const at = (dx, dy, dz) => [px + dx * Math.cos(yaw) + dz * Math.sin(yaw), 1.36 + dy, pz - dx * Math.sin(yaw) + dz * Math.cos(yaw)], part = (shape, color, offset, scale, roll = 0) => frames.add(shape, color, { at: at(...offset), turn: [0, yaw, roll], scale });
    for (const side of [-1, 1]) {
      part(box, 0x80533b, [side * (w / 2 + .04), 0, .03], [.09, h + .16, .12]);
      part(box, 0x80533b, [0, side * (h / 2 + .04), .03], [w + .2, .09, .13]);
    }
    part(box, 0xf3e6c8, [0, 0, .065], [.04, h, .035]);
    part(box, 0xf3e6c8, [0, .05, .065], [w, .04, .035]);
    part(box, 0x8d5c40, [0, -h / 2 - .09, .12], [w + .3, .06, .24]);
    const light = mesh(box, glass, ...at(0, 0, .03), w, h, .04, windows);
    light.rotation.y = yaw;
    return part;
  };
  for (const face of [-1, 1]) for (const side of [-1, 1]) {
    const part = pane(side * 1.17, face * (front + .01), face > 0 ? 0 : Math.PI, .55, .58);
    for (const hinge of [-1, 1]) {
      for (let k = 0; k < 3; k++) part(box, k === 1 ? 0x3d7268 : 0x457c71, [hinge * .46 + (k - 1) * .083, 0, .055], [.079, .72, .045]);
      for (const y of [-.24, .24]) part(box, 0x36665d, [hinge * .46, y, .084], [.24, .045, .02]);
      part(stone, 0xf3d98a, [hinge * .46, .05, .08], [.028, .034, .012]);
    }
    part(box, 0x9a6847, [0, -.47, .17], [.74, .17, .2]);
    for (let k = 0; k < 6; k++) part(leaves, green, [-.3 + k * .12, -.35 + .03 * (k % 2), .18 + .03 * (k % 3 - 1)], [.085, .085, .085]);
    for (let k = 0; k < 7; k++) part(stone, petals[(k + side + 1) % 4], [-.3 + k * .1, -.28 + .045 * (k % 2), .22 + .025 * (k % 3)], [.042, .038, .042]);
  }
  for (const side of [-1, 1]) pane(side * (run + .01), 0, side * Math.PI / 2, .68, .56);
  frames.mesh('Window frames', windows, { flatShading: true });

  // The way in: a round-headed frame, a worn step, a lamp, a horseshoe and the climbing rose.
  const dx = -.46, door = addGroup(THREE, house, 'Door hinge', dx, .26, front + .08), boards = createPainter(THREE);
  paint.add(box, 0x3e2c2a, { at: [0, .99, front + .03], scale: [.94, 1.5, .06] });
  for (const side of [-1, 1]) paint.add(box, darkOak, { at: [side * .52, 1.02, front + .07], scale: [.13, 1.62, .17] });
  paint.add(box, darkOak, { at: [0, 1.83, front + .07], scale: [1.2, .15, .19] })
    .add(new THREE.TorusGeometry(.07, .018, 5, 10, Math.PI * 1.5), 0x9aa3a6, { at: [0, 1.83, front + .175], turn: [0, 0, Math.PI * .75 + Math.PI] })
    .add(box, 0xb4a18c, { at: [0, .1, front + .3], scale: [1.2, .2, .56] }).add(box, 0xc2b09a, { at: [0, .05, front + .62], scale: [1.4, .1, .34] });
  for (let i = 0; i < 5; i++) boards.add(box, i % 2 ? 0x457c71 : 0x548979, { at: [.09 + i * .18, .71, .03], scale: [.172, 1.43 - .04 * Math.abs(i - 2), .07] });
  for (const y of [.3, 1.14]) boards.add(box, 0x4a4544, { at: [.34, y, .075], scale: [.62, .055, .02] }).add(stone, 0x4a4544, { at: [.66, y, .075], scale: [.045, .05, .014] });
  boards.add(stone, 0xe4b33c, { at: [.79, .72, .105], scale: [.05, .05, .045] }).add(box, 0x3a3532, { at: [.79, .62, .07], scale: [.03, .05, .012] });
  boards.mesh('Door boards', door, { flatShading: true });
  paint.add(box, 0x4a4544, { at: [.74, 1.66, front + .14], scale: [.03, .03, .2] }).add(new THREE.CylinderGeometry(.055, .07, .15, 6), 0xf4d489, { at: [.74, 1.54, front + .23] }).add(new THREE.ConeGeometry(.095, .08, 6), 0x4a4544, { at: [.74, 1.65, front + .23] });
  const stem = [[-.72, .1], [-.76, .5], [-.68, .95], [-.74, 1.4], [-.62, 1.8], [-.3, 1.98], [.08, 2.02], [.45, 1.99]];
  for (let k = 1; k < stem.length; k++) {
    const [[ax, ay], [bx, by]] = [stem[k - 1], stem[k]], length = Math.hypot(bx - ax, by - ay);
    paint.add(box, 0x7a5a3c, { at: [(ax + bx) / 2, (ay + by) / 2, front + .12], turn: [0, 0, Math.atan2(by - ay, bx - ax)], scale: [length + .02, .035, .035] });
    for (let n = 0; n < 4; n++) {
      const t = n / 4, h = hash2(k, n), rx = ax + (bx - ax) * t + (h - .5) * .2, ry = ay + (by - ay) * t + (hash2(n, k) - .5) * .14;
      paint.add(leaves, green, { at: [rx, ry, front + .14], turn: [h * 6, 0, h], scale: [.1, .085, .07] });
      if (n % 2) paint.add(stone, h > .5 ? 0xf08a9c : 0xf9c2c8, { at: [rx + .05, ry + .03, front + .215], scale: [.05, .05, .04] });
    }
  }
  paint.mesh('Cottage walls', house, { flatShading: true });

  // Smoke: soft puffs that rise, swell and thin out, over and over.
  const puff = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: .5, depthWrite: false });
  const smoke = Array.from({ length: 5 }, (_, i) => { const one = mesh(round, puff, 0, 0, 0, .1, .1, .1, addGroup(THREE, parent, 'Chimney smoke', x - .98, 4.4, z - .7)); one.name = 'Smoke puff'; return one; });
  const drawSmoke = time => smoke.forEach((one, i) => {
    const t = (time * .12 + i / 5) % 1, size = Math.sin(Math.PI * Math.min(1, t * 1.06)) * (.1 + .26 * t);
    one.position.set(.5 * t * t + .07 * Math.sin(t * 9 + i), 1.9 * t, .12 * Math.sin(t * 5 + i * 2));
    one.scale.setScalar(Math.max(.001, size));
  });
  drawSmoke(0);
  return { house, door, windows, glass, drawSmoke };
}
