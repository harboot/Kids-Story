import { addGroup } from '../../core/geometry.js';
import { seededRandom } from '../../core/random.js';

export function addMarketClutter(THREE, scene, kit) {
  const clutter = addGroup(THREE, scene, 'Weathered market clutter');
  const { mesh, matte, box, facet, round } = kit;
  const random = seededRandom(726);
  const wood = [0x8a684e, 0x9d7756, 0xa78564].map(matte);
  const braces = matte(0x645044), hay = [0xb79a4e, 0xcdac59, 0xa58c4f].map(matte);
  const paper = [0xd2c3a0, 0xadab8e, 0xc5a288].map(matte);
  const waste = [0x9a6e44, 0x718452, 0xa69461, 0x927458].map(matte);
  const log = new THREE.CylinderGeometry(.106, .15, 1, 7).rotateZ(Math.PI / 2);

  // Stacks hug the stalls, with room for the cinematic path down the middle.
  for (const [x, z, yaw, count] of [[-5.19, -.86, .22, 3], [-6.31, -2.32, -.24, 2], [-4.37, -5.62, .19, 3],
    [-1.23, -6.77, -.12, 2], [2.99, -5.83, .24, 3], [5.45, -4.08, -.29, 2], [6.84, 1.63, .27, 3],
    [-5.07, 3.44, -.31, 2], [4.98, 3.45, .18, 2]]) {
    const stack = addGroup(THREE, clutter, 'Used wooden crate stack', x, 0, z, yaw);
    for (let i = 0; i < count; i++) {
      const y = .224 + i * .448, dx = i % 2 ? .085 : 0;
      mesh(box, wood[i % 3], dx, y, 0, .65, .447, .54, stack);
      for (const side of [-1, 1]) {
        mesh(box, braces, dx + .248 * side, y, .278, .07, .437, .026, stack);
        mesh(box, wood[(i + 1) % 3], dx, y + side * .078, .275, .61, .022, .024, stack);
        mesh(box, braces, dx + .331 * side, y, 0, .025, .434, .061, stack);
      }
    }
  }
  for (const [x, z, yaw, count] of [[-6.3, 5.1, .34, 3], [6.88, 4.94, -.56, 3], [7.57, -2.26, -.12, 2],
    [-6.7, -5.41, .95, 2], [4.1, -7.14, -.33, 2]]) {
    const stack = addGroup(THREE, clutter, 'Ragged hay bales', x, 0, z, yaw);
    for (let i = 0; i < count; i++) {
      const px = i === 1 ? .45 : i === 2 ? .08 : -.38, y = i === 2 ? .57 : .19;
      mesh(box, hay[i % 3], px, y, 0, .72, .38, .54, stack).rotation.y = i * .16;
      for (const side of [-1, 1]) mesh(box, braces, px + .19 * side, y, 0, .032, .39, .56, stack);
    }
    for (let i = 0; i < 9; i++) {
      const straw = mesh(box, hay[i % 3], x + (random() - .5) * 1.91, .02, z + (random() - .5) * 1.38,
        .21 + random() * .16, .016, .035, clutter);
      straw.rotation.y = random() * Math.PI;
    }
  }

  // Keep debris low and outside the cow's turning route.
  for (const [x, z] of [[-4.6, -.12], [-3.86, 4.9], [4.87, 4.92], [6.45, -1.37], [-4.12, -4.18], [2.2, -4.52], [3.95, 1.13]]) {
    for (let i = 0; i < 8; i++) {
      const rx = x + (random() - .5) * 1.67, rz = z + (random() - .5) * 1.35;
      const scrap = mesh(i % 3 ? facet : round, i % 3 ? paper[i % paper.length] : waste[i % waste.length],
        rx, .029, rz, .078 + random() * .11, .024 + random() * .031, .09 + random() * .075, clutter);
      scrap.rotation.y = random() * Math.PI;
    }
  }
  for (const [x, z] of [[-7.18, .25], [-5.87, 6.32], [7.61, 2.41], [5.44, 5.97], [-6.95, -4.13]]) {
    for (let i = 0; i < 6; i++) {
      const offcut = mesh(i % 3 ? box : log, wood[i % 3], x + (random() - .5) * 1.38,
        .049 + (i % 3 ? 0 : .05), z + (random() - .5) * 1.15, .24 + random() * .61, i % 3 ? .075 : .76,
        i % 3 ? .133 : .77, clutter);
      offcut.rotation.y = random() * Math.PI;
    }
  }
}
