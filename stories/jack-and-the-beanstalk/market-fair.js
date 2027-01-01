import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { hash2, pickTone } from '../../core/terrain.js';
import { createMarketPerson } from './market-people.js';

// The fair of scene 2: six striped stalls with different wares, two produce wagons, strings
// of bunting between the stalls, and the crowd (market-people.js).
//   x, z, yaw, stripe, wares
const stalls = [
  [-5.3, -2.95, .72, 0xbc5a56, 'apples'], [-2.85, -6.0, .29, 0x799a74, 'bread'],
  [1.6, -7.0, -.18, 0xae785c, 'pots'], [4.88, -5.65, -.51, 0x66919b, 'cheese'],
  [6.35, .03, -.87, 0x9d799e, 'cloth'], [-5.5, 1.16, .85, 0xb68d55, 'roots'],
];
const carts = [[-5.9, 4.1, .8], [6.6, -3.0, -.54]];

export function marketFairGround(x, z) {
  if (stalls.some(([sx, sz]) => Math.hypot(x - sx, z - sz) < 1.48)) return 2.5;
  if (carts.some(([cx, cz]) => Math.hypot(x - cx, z - cz) < 1.24)) return 1.26;
  return 0;
}

/** What a stall sells, laid out on its table (y .74). */
function layOut(THREE, paint, wares, { ball, box }) {
  const cup = new THREE.CylinderGeometry(1, .78, 1, 12), each = (count, put) => { for (let k = 0; k < count; k++) put(k, hash2(k, wares.length)); };
  if (wares === 'bread') each(10, (k, h) => paint.add(ball, pickTone([0xc98a44, 0xdba55c, 0xb87434], h), { at: [-.78 + (k % 5) * .38, .82, .2 + Math.floor(k / 5) * .32], turn: [0, h * 2, 0], scale: k % 2 ? [.17, .07, .075] : [.1, .085, .1] }));
  else if (wares === 'pots') each(8, (k, h) => {
    const at = [-.76 + (k % 4) * .5, .74, .18 + Math.floor(k / 4) * .36], tall = .16 + .14 * h, color = pickTone([0xb86a44, 0x7a93a0, 0xcf9a5a, 0x6d8a66], h);
    paint.add(cup, color, { at: [at[0], at[1] + tall / 2, at[2]], scale: [.1, tall, .1] }).add(ball, color, { at: [at[0], at[1] + tall * .5, at[2]], scale: [.125, tall * .42, .125] }).add(new THREE.TorusGeometry(.085, .016, 5, 14).rotateX(Math.PI / 2), 0xf1e2c0, { at: [at[0], at[1] + tall, at[2]] });
  });
  else if (wares === 'cheese') each(7, (k, h) => paint.add(cup, pickTone([0xf0c552, 0xf6dc8c, 0xe2a83e], h), { at: [-.74 + (k % 4) * .48, .8 + (k > 3 ? .13 : 0), .28 + .12 * (k % 2)], scale: [.19 - .03 * h, .13, .19 - .03 * h] }).add(box, 0xfaf0c8, { at: [-.6 + k * .2, .79, .66], turn: [0, h * 3, 0], scale: [.11, .09, .08] }));
  else if (wares === 'cloth') each(9, (k, h) => paint.add(cup, pickTone([0xc05a6a, 0x5a86b0, 0xe0b04c, 0x6ea07c, 0x9a6aa8], h), { at: [-.8 + (k % 5) * .4, .82 + (k > 4 ? .14 : 0), .38], turn: [Math.PI / 2, 0, 0], scale: [.085, .62, .085] }));
  else {
    const fruit = wares === 'apples' ? [0xd5493c, 0xe7764a, 0x9fbb52] : [0xe58a34, 0xf1e0c4, 0xb9557a];
    for (const [n, cx] of [-.62, 0, .62].entries()) {
      paint.add(box, 0x8f6a48, { at: [cx, .8, .4], scale: [.54, .1, .6] }).add(box, 0xb08354, { at: [cx, .84, .7], scale: [.56, .07, .03] });
      each(12, (k, h) => paint.add(ball, fruit[n], { at: [cx - .18 + (k % 4) * .12, .88 + .05 * (k > 7) + .02 * h, .2 + Math.floor((k % 8) / 4) * .2 + (k > 7 ? .1 : 0)], scale: wares === 'roots' && n === 0 ? [.045, .045, .11] : [.068, .066, .068] }));
      if (wares === 'roots') each(5, k => paint.add(ball, 0x6f9a4c, { at: [cx - .18 + k * .09, .94, .12], turn: [.5, k, 0], scale: [.05, .1, .03] }));
    }
  }
}

export function createMarketFair(context) {
  const { THREE, scene } = context, box = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.IcosahedronGeometry(1, 1);
  const decor = addGroup(THREE, scene, 'Market stalls and wagons'), people = [], shared = {}, CREAM = 0xfff0cf, WOOD = 0x87614c, LIGHT = 0xc39366;
  const awnings = stalls.map(([x, z, yaw, stripe, wares], i) => {
    const stall = addGroup(THREE, decor, `Striped market stall ${i + 1}`, x, 0, z, yaw), paint = createPainter(THREE);
    for (let k = 0; k < 6; k++) paint.add(box, k % 2 ? LIGHT : 0xb58658, { at: [-.82 + k * .328, .7, .38], scale: [.32, .07, .8] });
    for (let k = 0; k < 9; k++) paint.add(box, k % 2 ? 0xb58658 : 0xa97b50, { at: [-.84 + k * .21, .36, .72], scale: [.2, .62, .05] });
    // A cloth hangs over the front of the table in points.
    for (let k = 0; k < 7; k++) paint.add(new THREE.ConeGeometry(.155, .3, 4, 1).rotateX(Math.PI), k % 2 ? CREAM : stripe, { at: [-.84 + k * .28, .58, .76], scale: [1, 1, .12] });
    for (const side of [-1, 1]) for (const end of [-1, 1]) paint.add(box, WOOD, { at: [side * .95, 1.06 + end * -.06, end * .68], scale: [.085, 2.12 - end * .12, .085] });
    for (const side of [-1, 1]) paint.add(box, WOOD, { at: [side * .78, 1.9, .68], turn: [0, 0, side * .8], scale: [.06, .46, .06] });
    layOut(THREE, paint, wares, { ball, box });
    paint.mesh('Stall', stall, { flatShading: true });
    // The awning: striped cloth that sags between its beams, with a scalloped edge.
    const awning = addGroup(THREE, stall, 'Striped awning', 0, 2.2, -.72), roof = createPainter(THREE);
    for (let k = 0; k < 9; k++) {
      const color = k % 2 ? CREAM : stripe, sx = (k - 4) * .24;
      for (let row = 0; row < 5; row++) roof.add(box, color, { at: [sx, -.03 * row - .05 * Math.sin(row / 4 * Math.PI), .18 + row * .36], turn: [0, .17 * 0, 0], scale: [.242, .035, .38] });
      roof.add(new THREE.CylinderGeometry(.121, .121, .03, 10, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), color, { at: [sx, -.2, 1.84] }).add(box, color, { at: [sx, -.16, 1.84], scale: [.242, .1, .03] });
    }
    roof.mesh('Awning cloth', awning, { flatShading: true });
    people.push(createMarketPerson(context, shared, i, { x: x - .16 * Math.sin(yaw), z: z - .16 * Math.cos(yaw), yaw, vendor: true }));
    return awning;
  });

  for (const [x, z, yaw] of carts) {
    const wagon = addGroup(THREE, decor, 'Produce wagon', x, 0, z, yaw), paint = createPainter(THREE);
    for (let k = 0; k < 5; k++) paint.add(box, k % 2 ? LIGHT : 0xb58658, { at: [-.43 + k * .215, .5, 0], scale: [.21, .07, 1.4] });
    for (const side of [-1, 1]) {
      for (const y of [.62, .78]) paint.add(box, y > .7 ? LIGHT : 0xa97b50, { at: [side * .54, y, 0], turn: [0, 0, side * -.12], scale: [.045, .13, 1.44] });
      for (const end of [-.62, 0, .62]) paint.add(box, WOOD, { at: [side * .57, .68, end], turn: [0, 0, side * -.12], scale: [.05, .4, .06] });
      paint.add(box, WOOD, { at: [side * .34, .44, 1.05], turn: [0, -.12, 0], scale: [.06, .06, 1] }).add(new THREE.TorusGeometry(.35, .042, 6, 18), 0x6a4a3a, { at: [side * .63, .39, -.1], turn: [0, Math.PI / 2, 0] }).add(ball, 0x6a4a3a, { at: [side * .63, .39, -.1], scale: [.09, .09, .09] });
      for (let k = 0; k < 4; k++) paint.add(box, LIGHT, { at: [side * .63, .39, -.1], turn: [k * Math.PI / 4, 0, 0], scale: [.04, .68, .04] });
    }
    for (let k = 0; k < 11; k++) { // pumpkins and cabbages
      const h = hash2(k, x), px = -.3 + (k % 3) * .3, pz = -.46 + Math.floor(k / 3) * .32;
      if (k % 2) for (let n = 0; n < 6; n++) paint.add(ball, n % 2 ? 0xe8842a : 0xd9741f, { at: [px + .07 * Math.cos(n * 1.047), .68 + .06 * h, pz + .07 * Math.sin(n * 1.047)], scale: [.09, .12, .09] });
      else paint.add(ball, 0x9cc26c, { at: [px, .68, pz], scale: [.13, .12, .13] }).add(ball, 0x7fab55, { at: [px + .05, .65, pz + .05], scale: [.14, .09, .13] });
    }
    paint.mesh('Loaded wagon', wagon, { flatShading: true });
  }

  // Bunting from stall to stall, above everyone's heads.
  const line = createPainter(THREE), flag = new THREE.ConeGeometry(.13, .26, 3).rotateX(Math.PI).scale(1, 1, .12), colors = [0xd8584a, 0xf1c252, 0x5a9aa8, 0xfff0cf, 0x86ad58], posts = [5, 0, 1, 2, 3, 4].map(i => stalls[i]);
  for (let n = 1; n < posts.length; n++) {
    const [[ax, az], [bx, bz]] = [posts[n - 1], posts[n]], count = Math.round(Math.hypot(bx - ax, bz - az) / .34), yaw = Math.atan2(-(bz - az), bx - ax);
    for (let k = 1; k < count; k++) {
      const t = k / count, sag = 3 - .55 * Math.sin(Math.PI * t);
      line.add(flag, colors[(k + n) % 5], { at: [ax + (bx - ax) * t, sag - .13, az + (bz - az) * t], turn: [0, yaw, .05 * Math.sin(k * 3)] }).add(box, 0xe9dcc0, { at: [ax + (bx - ax) * (t - .5 / count), sag + .005, az + (bz - az) * (t - .5 / count)], turn: [0, yaw, -.55 * Math.PI * Math.cos(Math.PI * t) / Math.hypot(bx - ax, bz - az)], scale: [.36, .012, .012] });
    }
  }
  for (const [x, z] of posts) line.add(box, WOOD, { at: [x, 2.6, z], scale: [.05, .9, .05] });
  line.mesh('Market bunting', addGroup(THREE, decor, 'Bunting'), { flatShading: true });

  const shoppers = [[-3.15, -2.8, -1.38], [-4, 2.06, -.9], [-.66, -4.85, 2.94],
    [3.44, -4.17, .84], [4.96, 1.58, 2.16],
    [-3.46, .53, -1.02], [-4.52, -.87, .78], [-2.58, -4.61, 2.4], [-1.63, -3.29, -1.87],
    [.88, -4.24, .6], [5.36, -.72, .94], [3.29, 2.53, -1.05], [4.33, 3.65, 2.32]];
  shoppers.forEach(([x, z, yaw], n) => { const i = stalls.length + n; people.push(createMarketPerson(context, shared, i, { x, z, yaw, vendor: false, walks: i % 2 === 0 })); });

  let time = 0;
  const pose = dt => {
    for (const actor of people) actor.update(dt, time);
    awnings.forEach((awning, i) => { awning.rotation.x = .012 * Math.sin(time * 1.3 + i * 2); });
  };
  pose(0);
  return {
    people,
    update(dt) { time += dt; pose(dt); },
    reset() { time = 0; for (const actor of people) actor.reset(); pose(0); },
  };
}
