import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { hash2 } from '../../core/terrain.js';
import { addReeds } from './flora.js';
import { lakeGround } from './lake.js';
import { leafShape } from './leaves.js';

// Scene 7's extras on the frozen lake set (lake.js with `winter`): the farmer's
// cottage on the south-east shore with a glowing yellow window and a smoking chimney,
// its snowy fence and woodpile, a snowman and a snowy bush where a fox hides.
export const WINTER = Object.freeze({
  house: { x: 10.8, z: 13.2, yaw: -2.4, scale: 1.28 },
  snowman: { x: -1.4, z: 8.4 },
  bush: { x: 8.4, z: 2.6 },
  fence: [[6.4, 9.6], [8.6, 7.4]],
  // Snowy fir trees (the only green in the white), a bird feeder on a post, frozen reeds
  // by the duckling's spot, and fox tracks from the bush to the ice.
  firs: [[-3.4, 10.6, 4.4], [13.8, 8.2, 4.8], [-7.8, 9.4, 4.2], [4.6, 13.8, 4.6], [16.2, 14.6, 5]],
  feeder: { x: -6.2, z: 2.4 },
  reeds: [[-4.4, 2.8], [7.6, .2]],
  tracks: [[7.6, 2.4], [4.4, 2]],
});
const W = WINTER;

/** The height the camera must clear at (x, z). */
export function winterGround(x, z) {
  const H = W.house;
  if (Math.hypot(x - H.x, z - H.z) < 4.6 * H.scale) return 6 * H.scale;
  if (Math.hypot(x - W.snowman.x, z - W.snowman.z) < 1) return 1.9;
  if (Math.hypot(x - W.bush.x, z - W.bush.z) < 1.2) return 1.2;
  for (const [fx, fz, h] of W.firs) if (Math.hypot(x - fx, z - fz) < 1.8) return h;
  if (Math.hypot(x - W.feeder.x, z - W.feeder.z) < .8) return 1.8;
  for (const [rx, rz] of W.reeds) if (Math.hypot(x - rx, z - rz) < .9) return 1.5;
  return lakeGround(x, z);
}

const WOOD = [0x8a6440, 0x7d5a3a, 0x966e48], SNOW = [0xf8fbff, 0xeef3fa, 0xffffff], STONES = [0x9aa0a8, 0xb0b4ba, 0x868c96];
const pick = (list, n) => list[Math.floor(hash2(n, 11) * list.length)];

/** The farmer's cottage with its yard: everything still is painted into a few meshes. Returns { house, smoke }. */
export function createWinterFarm(THREE, scene, kit) {
  const { box, round } = kit, H = W.house, pole = new THREE.CylinderGeometry(1, 1, 1, 9), cone = new THREE.ConeGeometry(1, 1, 8), lump = leafShape(THREE, kit, 'lump');
  const house = addGroup(THREE, scene, 'Farmhouse', H.x, 0, H.z, H.yaw);
  house.scale.setScalar(H.scale);
  const paint = createPainter(THREE), put = (shape, color, x, y, z, sx, sy, sz, turn = [0, 0, 0]) => paint.add(shape, color, { at: [x, y, z], scale: [sx, sy, sz], turn });
  // Log walls on a stone foot, crossed at the corners.
  for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, k = Math.floor(i / 2); put(lump, pick(STONES, i), -2.4 + k * .4, .14, side * 1.8, .25, .19, .16); }
  for (let i = 0; i < 11; i++) {
    const y = .38 + i * .25;
    for (const side of [-1, 1]) { put(pole, pick(WOOD, i * 3 + side), 0, y, side * 1.72, .14, 5.3, .14, [0, 0, Math.PI / 2]); put(pole, pick(WOOD, i * 5 + side), side * 2.42, y + .06, 0, .14, 3.9, .14, [Math.PI / 2, 0, 0]); }
  }
  put(box, 0xe2c89c, 0, 1.6, 0, 4.8, 2.8, 3.36);
  // The gables and a steep roof under thick snow that hangs over the eaves, with icicles.
  const gable = new THREE.BufferGeometry();
  gable.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -2, 0, 1.75, 0, 0, 0, 2, 0, 0, 2, 0, 1.75, 0, 0, 0, -2], 3));
  gable.computeVertexNormals();
  for (const side of [-1, 1]) { put(gable, 0xb88d5c, side * 2.4, 3, 0, 1, 1, 1); put(round, 0xffd98a, side * 2.42, 3.55, 0, .03, .18, .18); }
  const slope = .73, long = 2.75;
  for (const side of [-1, 1]) {
    const tilt = [side * slope, 0, 0], out = (d, up) => [3.88 - Math.sin(slope) * d + Math.cos(slope) * up, side * (Math.cos(slope) * d + Math.sin(slope) * up)];
    const [by, bz] = out(1.4, 0), [sy, sz] = out(1.36, .17);
    put(box, 0x7a5040, 0, by + .9, bz, 5.9, .12, long, tilt);
    put(box, SNOW[0], 0, sy + .9, sz, 6, .24, long + .06, tilt);
    for (let i = 0; i < 9; i++) { const [y, z] = out(2.62, .1 + .04 * hash2(i, 2)); put(round, pick(SNOW, i), -2.7 + i * .675, y + .9, z, .42, .17, .22); }
    for (let i = 0; i < 15; i++) { const [y, z] = out(2.74, 0), h = .18 + .3 * hash2(i, 9); put(cone, 0xd2e8f6, -2.8 + i * .4, y + .86 - h / 2, z, .035, h, .035, [Math.PI, 0, 0]); }
  }
  put(pole, SNOW[2], 0, 4.86, 0, .2, 6, .2, [0, 0, Math.PI / 2]);
  for (let i = 0; i < 18; i++) put(lump, pick([0x9a7a6c, 0x8a6a5c, 0xa88878], i), 1.4 + (i % 3 - 1) * .2, 4 + Math.floor(i / 3) * .24, -.4 + (Math.floor(i / 3) % 2 ? .1 : -.1), .2, .15, .3);
  put(round, SNOW[0], 1.4, 5.42, -.4, .42, .12, .4);
  // Windows with shutters and boxes of fir, a door with a wreath under a little porch.
  for (const x of [-1.5, 1.45]) {
    for (const [dx, w, h] of [[0, 1.04, .1], [0, .05, .86]]) put(box, 0x5e4230, x, h < .2 ? 2.14 : 1.7, 1.9, w, h, .07);
    for (const [y, h] of [[1.7, .05], [1.26, .1]]) put(box, 0x5e4230, x, y, 1.9, 1.04, h, .07);
    for (const side of [-1, 1]) { put(box, 0x5e4230, x + side * .49, 1.7, 1.9, .08, .9, .07); put(box, 0x4f7d78, x + side * .74, 1.7, 1.89, .38, .92, .06); put(round, 0xf6e2b0, x + side * .74, 1.78, 1.92, .07, .08, .02); }
    put(round, SNOW[0], x, 1.34, 1.98, .55, .08, .13);
  }
  put(box, 0x5e4230, 0, 1.02, 1.86, 1.06, 2.06, .08);
  for (let i = 0; i < 4; i++) put(box, i % 2 ? 0xa84a3a : 0xb85644, -.345 + i * .23, .98, 1.91, .22, 1.9, .05);
  put(round, 0xe8c060, .32, .95, 1.96, .045, .045, .045);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; put(round, i % 3 ? 0x3e6a4a : 0x2f5a40, Math.sin(a) * .2, 1.45 + Math.cos(a) * .2, 1.96, .08, .08, .05); if (i % 4 === 0) put(round, 0xd8402e, Math.sin(a) * .2, 1.45 + Math.cos(a) * .2, 2.02, .03, .03, .03); }
  for (const side of [-1, 1]) { put(pole, 0x6a4a34, side * .82, 1.15, 2.72, .07, 2.3, .07); put(box, 0x7a5040, side * .46, 2.56, 2.3, 1.08, .08, 1.15, [0, 0, -side * .5]); put(box, SNOW[0], side * .46, 2.66, 2.3, 1.1, .13, 1.2, [0, 0, -side * .5]); }
  put(box, 0xa8a49c, 0, .08, 2.35, 1.7, .16, 1);
  // A woodpile under the eaves, a barrel, drifts round the walls.
  for (let i = 0; i < 14; i++) { const row = Math.floor(i / 5), y = .18 + row * .25, z = -1.1 + (i % 5) * .27 + (row % 2) * .13; put(pole, pick(WOOD, i), -2.95, y, z, .125, .75, .125, [0, 0, Math.PI / 2]); put(pole, 0xdcb884, -2.95, y, z, .095, .765, .095, [0, 0, Math.PI / 2]); }
  put(round, SNOW[0], -2.95, .86, -.55, .45, .13, .8);
  put(pole, 0x8a6440, 2.1, .4, 2.15, .28, .8, .28); for (const y of [.2, .6]) put(pole, 0x4a4a52, 2.1, y, 2.15, .29, .05, .29);
  put(round, SNOW[0], 2.1, .82, 2.15, .29, .1, .29);
  for (const [x, z, w, d] of [[-2, 2.1, 1.3, .5], [2.9, 1.3, .8, .9], [0, -2, 3, .7], [-2.9, 1.3, .6, .8]]) put(round, pick(SNOW, x), x, .02, z, w, .26, d);
  paint.mesh('House walls', house);
  const glow = new THREE.MeshBasicMaterial({ color: 0xffd25a });
  for (const x of [-1.5, 1.45]) kit.mesh(box, glow, x, 1.7, 1.86, .9, .84, .04, house).name = 'Lit window';
  const light = new THREE.PointLight(0xffc060, 6, 9, 2);
  light.position.set(0, 1.8, 3.1);
  house.add(light);

  // Round the lake: a snowy fence with a lantern, fir trees, the fox's bush, a bird feeder.
  const yard = createPainter(THREE), set = (shape, color, x, y, z, sx, sy, sz, turn = [0, 0, 0]) => yard.add(shape, color, { at: [x, y, z], scale: [sx, sy, sz], turn });
  const [[ax, az], [bx, bz]] = W.fence, way = Math.atan2(bx - ax, bz - az), span = Math.hypot(bx - ax, bz - az);
  for (let i = 0; i < 4; i++) { const k = i / 3, x = ax + (bx - ax) * k, z = az + (bz - az) * k; set(box, 0x7a6250, x, .55, z, .13, 1.15, .13, [0, way, .03 * (i % 2)]); set(round, SNOW[0], x, 1.15, z, .13, .08, .13); }
  for (const y of [.42, .85]) { set(box, 0x8a705c, (ax + bx) / 2, y, (az + bz) / 2, .07, .12, span, [0, way, 0]); set(box, SNOW[0], (ax + bx) / 2, y + .085, (az + bz) / 2, .1, .06, span, [0, way, 0]); }
  set(box, 0x6a4a34, ax, .85, az, .12, 1.7, .12);
  for (const y of [1.72, 2.06]) set(box, 0x3a3436, ax, y, az, .28, .05, .28);
  for (const [dx, dz] of [[-.11, -.11], [.11, -.11], [-.11, .11], [.11, .11]]) set(box, 0x3a3436, ax + dx, 1.89, az + dz, .03, .32, .03);
  set(new THREE.ConeGeometry(.21, .16, 4), 0x3a3436, ax, 2.16, az, 1, 1, 1, [0, Math.PI / 4, 0]); set(round, SNOW[0], ax, 2.2, az, .15, .07, .15);
  kit.mesh(box, glow, ax, 1.89, az, .17, .26, .17, scene).name = 'Lantern light';
  const skirt = firTier(THREE);
  W.firs.forEach(([x, z, h], n) => {
    const s = h / 4.4;
    set(pole, 0x5a4030, x, .4 * s, z, .15 * s, .9 * s, .15 * s);
    for (let k = 0; k < 5; k++) {
      const y = (.55 + k * .72) * s, r = (1.5 - k * .27) * s, turn = [0, n + k * .9, 0];
      set(skirt, [0x2f5a44, 0x376650, 0x2b523f][k % 3], x, y, z, r, 1.05 * s, r, turn);
      set(skirt, pick(SNOW, n + k), x, y + .17 * s, z, r * .84, .92 * s, r * .84, [0, n + k * .9 + .2, 0]);
    }
    set(cone, SNOW[0], x, 4.3 * s, z, .16 * s, .5 * s, .16 * s);
  });
  for (let i = 0; i < 15; i++) { const a = i * 2.4, r = .68 * Math.sqrt((i + .5) / 15); set(lump, [0x4a6a4a, 0x3f5f44, 0x587a54][i % 3], W.bush.x + Math.sin(a) * r, .34 + .3 * (1 - r), W.bush.z + Math.cos(a) * r, .34, .3, .34); }
  for (let i = 0; i < 14; i++) { const a = i * 1.7, r = .72 + .1 * hash2(i, 4); set(round, 0xd03a32, W.bush.x + Math.sin(a) * r, .38 + .3 * hash2(i, 6), W.bush.z + Math.cos(a) * r, .05, .05, .05); }
  for (const [dx, dz, r] of [[0, 0, .6], [-.35, .2, .36], [.35, -.15, .38]]) set(round, SNOW[0], W.bush.x + dx, .86 - .16 * Math.hypot(dx, dz), W.bush.z + dz, r, .18, r * .9);
  const F = W.feeder;
  set(pole, 0x6a4a34, F.x, .75, F.z, .05, 1.5, .05);
  set(box, 0xa87a50, F.x, 1.52, F.z, .74, .05, .54, [0, .5, 0]); set(round, 0xd8b060, F.x, 1.55, F.z, .2, .04, .15);
  for (const side of [-1, 1]) { set(box, 0x8a5a3a, F.x + side * .19 * Math.cos(.5), 1.96, F.z - side * .19 * Math.sin(.5), .48, .05, .64, [0, .5, -side * .6]); set(box, SNOW[0], F.x + side * .19 * Math.cos(.5), 2.02, F.z - side * .19 * Math.sin(.5), .46, .08, .66, [0, .5, -side * .6]); set(pole, 0x6a4a34, F.x + side * .3 * Math.cos(.5), 1.7, F.z - side * .3 * Math.sin(.5), .02, .36, .02); }
  // Snow heaped along the shore and the fox's tracks down to the ice.
  for (let i = 0; i < 16; i++) { const x = -9 + i * 1.3, z = 3.9 + 1.4 * Math.sin(i * 1.9); if (Math.abs(x - 1) > 2.2) set(round, pick(SNOW, i), x, -.02, z + (x > 2 ? .8 : 0), .9 + .5 * hash2(i, 1), .16, .5); }
  const [[t0x, t0z], [t1x, t1z]] = W.tracks, a = Math.atan2(t1x - t0x, t1z - t0z);
  for (let i = 0; i < 11; i++) { const k = i / 10, side = i % 2 ? .1 : -.1; for (const [u, v, r] of [[0, 0, .055], [-.05, .07, .022], [0, .085, .022], [.05, .07, .022]]) { const sx = side + u; set(round, 0xbccadc, t0x + (t1x - t0x) * k + Math.cos(a) * sx + Math.sin(a) * v, .004, t0z + (t1z - t0z) * k - Math.sin(a) * sx + Math.cos(a) * v, r, .008, r * 1.2); } }
  yard.mesh('Winter yard', scene);
  for (const [x, z] of W.reeds) addReeds(THREE, kit, scene, x, z, 1.1, { count: 7, color: 0xb8a878, cattails: 2, dry: true });

  // The chimney's smoke: soft puffs that rise and fade at a steady pace.
  const smoke = addGroup(THREE, house, 'Chimney smoke', 1.4, 5.5, -.4);
  const puffs = Array.from({ length: 6 }, (_, i) => {
    const puff = kit.mesh(lump, new THREE.MeshBasicMaterial({ color: 0xe8ecf2, transparent: true, opacity: .7, depthWrite: false }), 0, 0, 0, .3, .3, .3, smoke);
    puff.name = 'Smoke puff';
    return { puff, phase: i / 6 };
  });
  return { house, smoke(time) {
    for (const { puff, phase } of puffs) {
      const rise = (time * .16 + phase) % 1;
      puff.position.set(.35 * Math.sin(rise * 3 + phase * 5) + .5 * rise, rise * 3.2, -.6 * rise);
      puff.rotation.y = time * .2 + phase * 6;
      puff.scale.setScalar(.2 + .55 * rise);
      puff.material.opacity = .65 * (1 - rise) * Math.min(1, rise * 8);
    }
  } };
}

/** One tier of a fir, 1 wide and 1 high: a cone whose hem hangs in points. */
function firTier(THREE) {
  const count = 9, out = [], hem = i => { const a = i / (count * 2) * Math.PI * 2, far = i % 2 ? .78 : 1; return [Math.sin(a) * far, i % 2 ? .14 : 0, Math.cos(a) * far]; };
  for (let i = 0; i < count * 2; i++) out.push(0, 1, 0, ...hem(i), ...hem(i + 1), 0, .22, 0, ...hem(i + 1), ...hem(i));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
  geometry.computeVertexNormals();
  return geometry;
}

/** A snowman: three balls, coal eyes and a smile, a carrot nose, a striped scarf, twig arms with mittens and a hat. */
export function createSnowman(THREE, scene, kit) {
  const man = addGroup(THREE, scene, 'Snowman', W.snowman.x, 0, W.snowman.z, -2.6), lump = new THREE.IcosahedronGeometry(1, 2), round = kit.round, pole = new THREE.CylinderGeometry(1, 1, 1, 12), twig = new THREE.CylinderGeometry(.6, 1, 1, 6), ring = new THREE.TorusGeometry(1, .25, 6, 16);
  const shade = (x, y) => (y < -.55 ? 0xd6e0ee : y < 0 ? 0xeaf0f8 : 0xfbfdff);
  const base = createPainter(THREE).add(lump, shade, { at: [0, .46, 0], scale: [.6, .53, .6] }).add(round, 0xf4f8fd, { at: [0, .02, 0], scale: [.85, .1, .8] });
  base.mesh('Snowman foot', man);
  const top = addGroup(THREE, man, 'Snowman top', 0, .9, 0), body = createPainter(THREE).add(lump, shade, { at: [0, .22, 0], scale: [.43, .4, .43] });
  for (const y of [.08, .24, .4]) body.add(round, 0x2c2a30, { at: [0, y, .41 - .5 * (y - .24) ** 2], scale: [.045, .045, .03] });
  for (const side of [-1, 1]) {
    body.add(twig, 0x6a4a34, { at: [side * .6, .36, .04], turn: [0, 0, side * -1.1], scale: [.03, .58, .03] });
    for (const k of [-1, 1]) body.add(twig, 0x6a4a34, { at: [side * (.86 + .02 * k), .55 + .04 * k, .04], turn: [0, 0, side * (-.9 + k * .5)], scale: [.016, .2, .016] });
    body.add(round, 0xc83a32, { at: [side * .84, .5, .04], scale: [.085, .1, .065] });
  }
  body.add(ring, 0x3d7ab8, { at: [0, .6, 0], turn: [Math.PI / 2, 0, 0], scale: [.26, .26, .32] });
  for (let i = 0; i < 4; i++) body.add(kit.box, i % 2 ? 0xf4ecd8 : 0x3d7ab8, { at: [.16, .5 - i * .1, .33 + .012 * i], turn: [-.12, .3, .1], scale: [.14, .1, .04] });
  body.mesh('Snowman middle', top);
  const head = addGroup(THREE, top, 'Snowman head', 0, .84, 0), face = createPainter(THREE).add(lump, shade, { scale: [.31, .29, .31] });
  for (const side of [-1, 1]) face.add(round, 0x2c2a30, { at: [side * .105, .07, .275], scale: [.036, .042, .026] }).add(round, 0xf6b8b8, { at: [side * .17, -.04, .245], scale: [.05, .035, .02] });
  for (let i = 0; i < 5; i++) { const a = (i - 2) * .32; face.add(round, 0x2c2a30, { at: [Math.sin(a) * .16, -.06 - Math.cos(a) * .07, .27 - .03 * Math.abs(i - 2) / 2], scale: [.02, .02, .016] }); }
  face.add(new THREE.ConeGeometry(1, 1, 8), 0xe87a2a, { at: [0, .01, .42], turn: [Math.PI / 2, 0, 0], scale: [.048, .3, .048] });
  face.add(pole, 0x3a3640, { at: [0, .39, -.01], scale: [.2, .28, .2] }).add(pole, 0x3a3640, { at: [0, .25, -.01], scale: [.31, .035, .31] }).add(pole, 0xc83a32, { at: [0, .3, -.01], scale: [.205, .06, .205] }).add(round, 0xf8fbff, { at: [0, .53, -.01], scale: [.19, .04, .19] });
  face.mesh('Snowman face', head);
  return { man, top, head };
}
