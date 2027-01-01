import { createPainter } from '../../core/painter.js';
import { TAU, chance, createInstances, lambert } from './props.js';

// What fills the desert round the stone door (scene 2): the old road with its broken columns,
// boulders and thorn trees, two fire bowls that light up with the door, and a caravan that
// crosses the dunes far away. Still things are painted into one mesh.

/** The height of the sand at angle `a` and distance `r`: flat where people stand, rolling hills further out. */
export const sandHeight = (a, r) => (r < 13.5 ? 0 : (1 - Math.exp(-(r - 13.5) / 14)) * (3.4 + 2.6 * Math.sin(a * 5 + r * .07) + 1.8 * Math.sin(a * 8 - r * .12 + 1)));
export const BOWLS = Object.freeze([[-3.1, -7.1], [3.1, -7.1]]);

/** A stone with flat faces, never the same twice. */
function rock(THREE, n) {
  const shape = new THREE.IcosahedronGeometry(1, 1), at = shape.attributes.position;
  for (let i = 0; i < at.count; i++) { const x = at.getX(i), y = at.getY(i), z = at.getZ(i), k = .84 + .2 * Math.sin(x * 3.1 + n * 1.7) * Math.cos(z * 2.7 - n) + .1 * Math.sin(y * 5 + n); at.setXYZ(i, x * k, y * k, z * k); }
  shape.computeVertexNormals(); return shape;
}

export function addDesertLand(THREE, parent) {
  const paint = createPainter(THREE), cube = new THREE.BoxGeometry(1, 1, 1), rocks = [0, 1, 2, 3].map(n => rock(THREE, n)), drum = new THREE.CylinderGeometry(.95, 1, 1, 14), stem = new THREE.CylinderGeometry(.6, 1, 1, 7).translate(0, .5, 0), blade = new THREE.ConeGeometry(.5, 1, 4).translate(0, .5, 0), crown = new THREE.IcosahedronGeometry(1, 1);
  const RED = [0xc86a44, 0xb4563c, 0xd87a4c, 0xe08a54], PALE = [0xf0c898, 0xe4b484, 0xf6d8ac];
  const layered = (low, high) => (x, y) => (Math.sin(y * 7) > .2 ? high : low);
  const spot = (a, r) => [Math.sin(a) * r, sandHeight(a, r) - .05, Math.cos(a) * r];

  // The old road: worn slabs from the camp to the door, half under the sand.
  for (let i = 0; i < 26; i++) { const v = i / 25, x = 6.2 * (1 - v) ** 2 + .9 * (chance(i) - .5), z = 9.2 - 15.4 * v + .5 * (chance(i + 50) - .5); if (Math.hypot(x, z) > 1.1) paint.add(cube, PALE[i % 3], { at: [x, -.012, z], turn: [0, chance(i + 9) * 3, 0], scale: [.55 + .5 * chance(i + 3), .05, .45 + .3 * chance(i + 7)] }); }
  // Two broad steps in front of the door.
  for (const [z, wide, high] of [[-7.35, 5.6, .03], [-7.75, 5, .055]]) paint.add(cube, PALE[high > .04 ? 0 : 1], { at: [0, high / 2, z], scale: [wide, high, .62] });
  // Broken columns along the road, some still standing, one fallen.
  const column = (x, z, high, n) => {
    paint.add(cube, PALE[1], { at: [x, .12, z], turn: [0, n, 0], scale: [1, .24, 1] });
    for (let y = .24, i = 0; y < high; y += .52, i++) paint.add(drum, PALE[(n + i) % 3], { at: [x + .05 * (chance(n * 5 + i) - .5), y + .25, z + .05 * (chance(n * 9 + i) - .5)], turn: [0, i, 0], scale: [.34, .5, .34] });
  };
  column(-5.6, -4, 2.5, 1); column(5.6, -3.6, 1.4, 2); column(-9.6, 8.2, 1.9, 3); column(7.6, 9, 3, 4); column(11.6, 1.4, 2.2, 5);
  for (let i = 0; i < 3; i++) paint.add(drum, PALE[i], { at: [-7.3 + i * .62, .3, 6.4 + .1 * i], turn: [0, .2, Math.PI / 2 - .06], scale: [.34, .56, .34] });
  // Boulders at the foot of the cliff and scattered over the sand.
  const stones = [[-5.3, -8.2, 1], [-7.2, -7.9, .7], [5.5, -8.3, .9], [7.7, -8, 1.1], [-10.8, -8.6, 1.3], [11.4, -8.4, 1.2], [-4.4, -7.6, .45], [4.7, -7.5, .4], [-11.8, .8, .9], [12.2, -3.4, 1], [-3, 12.6, .8], [8.8, 12, 1], [-11, 11.4, 1.2], [1.9, 13.2, .5]];
  stones.forEach(([x, z, s], i) => paint.add(rocks[i % 4], layered(RED[i % 4], RED[(i + 1) % 4]), { at: [x, s * .3, z], turn: [0, i * 1.7, 0], scale: [s * 1.1, s * .8, s] }));
  for (let i = 0; i < 34; i++) { const a = i * 2.39996 + .4, r = 17 + 42 * ((i * .618) % 1), s = .8 + 2.4 * chance(i + 20), [x, y, z] = spot(a, r); if (z < -9 && Math.abs(x) < 12) continue; paint.add(rocks[i % 4], layered(RED[i % 4], RED[(i + 1) % 4]), { at: [x, y + s * .25, z], turn: [0, i, 0], scale: [s, s * (.7 + .8 * chance(i)), s * .9] }); }
  // Thorn trees with flat crowns, and dry bushes.
  const tree = (x, y, z, s, n) => {
    paint.add(stem, 0x8a5c3c, { at: [x, y, z], turn: [0, n, .12], scale: [.17 * s, 1.5 * s, .17 * s] });
    for (let i = 0; i < 3; i++) { const a = n + i * TAU / 3; paint.add(stem, 0x8a5c3c, { at: [x - .18 * s, y + 1.35 * s, z], turn: [.75, a, 0], scale: [.08 * s, 1.15 * s, .08 * s] }); paint.add(crown, i % 2 ? 0x8fb04a : 0x769c40, { at: [x - .18 * s + Math.sin(a) * .85 * s, y + (2.25 + .14 * i) * s, z + Math.cos(a) * .85 * s], turn: [0, a, 0], scale: [1.05 * s, .32 * s, .9 * s] }); }
    paint.add(crown, 0x9cba52, { at: [x - .1 * s, y + 2.62 * s, z], scale: [1.1 * s, .3 * s, 1 * s] });
  };
  tree(-12.6, 0, -4.4, 1.15, 0); tree(12.9, 0, 7.4, 1.2, 2); tree(-7.4, 0, 12.4, 1, 4);
  for (let i = 0; i < 16; i++) { const a = i * 2.39996 + 2, r = 19 + 34 * ((i * .618 + .3) % 1), [x, y, z] = spot(a, r); if (z > -11 || Math.abs(x) > 16) tree(x, y, z, 1.1 + .7 * chance(i + 4), i); }
  for (let i = 0; i < 46; i++) { const near = i < 18, a = i * 2.39996 + 1, r = near ? 10.9 + 2.5 * chance(i) : 15 + 30 * ((i * .618) % 1), [x, y, z] = spot(a, r), s = .5 + .5 * chance(i + 12); if (z < -7 && Math.abs(x) < 12) continue; for (let n = 0; n < 7; n++) paint.add(blade, [0xb8a050, 0x98a048, 0xd0b060][(i + n) % 3], { at: [x, y, z], turn: [.3 + .5 * chance(i * 7 + n), n / 7 * TAU, 0], scale: [.09 * s, (.6 + .5 * chance(i + n)) * s, .09 * s] }); }
  // The stands of the two fire bowls.
  for (const [x, z] of BOWLS) { paint.add(cube, PALE[0], { at: [x, .1, z], scale: [.72, .2, .72] }); paint.add(stem, PALE[1], { at: [x, .2, z], scale: [.24, .95, .24] }); paint.add(new THREE.CylinderGeometry(.46, .2, .3, 14, 1), 0xc8863a, { at: [x, 1.26, z] }); paint.add(new THREE.TorusGeometry(.45, .045, 6, 18).rotateX(Math.PI / 2), 0xffc93c, { at: [x, 1.41, z] }); }
  paint.mesh('Desert land', parent, { flatShading: true });

  // Flames in the bowls: `lit` 0..1.
  const many = 7, flames = createInstances(THREE, parent, 'Bowl flames', new THREE.ConeGeometry(.16, .62, 7).translate(0, .28, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), many * 2);
  for (let i = 0; i < many * 2; i++) flames.color(i, [0xffe07a, 0xffa030, 0xf4702c][i % many % 3]);
  // The caravan: seven laden camels on a far dune, one after the other.
  const cream = 0xe0b078, beast = createPainter(THREE), ball = new THREE.IcosahedronGeometry(1, 1);
  beast.add(ball, cream, { at: [0, 1.5, 0], scale: [.42, .46, .85] }).add(ball, cream, { at: [0, 1.95, -.05], scale: [.28, .42, .34] }).add(stem, cream, { at: [0, 1.5, .65], turn: [.55, 0, 0], scale: [.2, .95, .2] }).add(ball, cream, { at: [0, 2.35, 1.3], scale: [.17, .17, .3] });
  for (const s of [-1, 1]) { beast.add(cube, 0xc8444a, { at: [s * .46, 1.5, -.05], scale: [.28, .5, .6] }); beast.add(cube, 0xffc93c, { at: [s * .47, 1.5, -.05], scale: [.3, .1, .62] }); }
  const camels = createInstances(THREE, parent, 'Caravan', beast.geometry(), lambert(THREE, 0xffffff, { vertexColors: true }), 7), legs = createInstances(THREE, parent, 'Caravan legs', new THREE.CylinderGeometry(.08, .06, 1.3, 5).translate(0, -.65, 0), lambert(THREE, 0xd09c64), 28);
  let time = 0;
  const land = {
    lit: 0,
    update(dt) {
      time += dt;
      for (let b = 0; b < 2; b++) for (let i = 0; i < many; i++) { const a = i / 6 * TAU, r = i === 6 ? 0 : .2, k = Math.max(.0001, land.lit); flames.put(b * many + i, [BOWLS[b][0] + Math.sin(a) * r, 1.34, BOWLS[b][1] + Math.cos(a) * r], [k, k * ((i === 6 ? 1.5 : 1) + .25 * Math.sin(time * 6 + i * 1.7 + b)), k], [.12 * Math.sin(time * 3 + i), a, 0]); }
      for (let i = 0; i < 7; i++) {
        const a = .5 + time * .006 - i * .085, r = 33, yaw = a + Math.PI / 2, step = time * 2.6 + i, y = sandHeight(a, r) + .04 * Math.sin(step * 2), at = (dx, dy, dz) => [Math.sin(a) * r + (dx * Math.cos(yaw) + dz * Math.sin(yaw)) * 1.3, y + dy * 1.3, Math.cos(a) * r + (-dx * Math.sin(yaw) + dz * Math.cos(yaw)) * 1.3];
        camels.put(i, at(0, 0, 0), 1.3, [0, yaw, .03 * Math.sin(step)]);
        for (let n = 0; n < 4; n++) legs.put(i * 4 + n, at(n % 2 ? .2 : -.2, 1.3, n < 2 ? .5 : -.5), 1.3, [.3 * Math.sin(step + (n === 0 || n === 3 ? 0 : Math.PI)), yaw, 0]);
      }
    },
    reset() { time = 0; land.lit = 0; land.update(0); },
  };
  return land;
}
