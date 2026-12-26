import { addGroup } from '../../core/geometry.js';
import { chance, createInstances, lambert, shapesOf } from './props.js';

// The vegetable garden behind Kirana's house (scene 7): the carrot bed on the left, the wash
// basin in front of Momo, more beds and the house behind, a white picket fence all round.
export const GARDEN = Object.freeze({ front: 9, back: -8.2, bed: Object.freeze({ x: -3.8, z: .25, width: 4, depth: 1.7 }) });
export const BASIN = Object.freeze({ x: 0, z: 1.68, width: 1.9, depth: .86, top: .42 });

export function createGarden(THREE, scene, kit) {
  const garden = addGroup(THREE, scene, 'Garden'), { box, ball, pipe, cone } = shapesOf(THREE, kit)(garden), flat = color => new THREE.MeshBasicMaterial({ color, fog: false }), WOOD = 0xd8a868, DARK = 0x9a6a3c, SOIL = 0x8a5a38, WHITE = 0xfffaf0, B = GARDEN.back;
  box(0x9ad46a, 0, -.55, 0, 80, 1, 80); for (let i = 0; i < 12; i++) pipe(i % 2 ? 0xf0dcb8 : 0xe4cca0, -1.5 + i * .75, -.02, -1.9 + .35 * Math.sin(i * 1.1), .42, .42, .06, 9);
  // Beds with a wooden edge; rows of leaves are instances.
  const beds = [[GARDEN.bed.x, GARDEN.bed.z, GARDEN.bed.width, GARDEN.bed.depth], [4.7, -4.7, 4.6, 1.8], [-4.6, -5, 4.6, 1.8]]; for (const [x, z, w, d] of beds) { box(SOIL, x, .07, z, w, .22, d); for (const s of [-1, 1]) { box(WOOD, x, .12, z + s * d / 2, w + .16, .3, .12); box(WOOD, x + s * w / 2, .12, z, .12, .3, d); } }
  const leaf = createInstances(THREE, garden, 'Garden leaves', new THREE.SphereGeometry(1, 7, 5).translate(0, 1, 0), lambert(THREE, 0xffffff), 230); let n = 0;
  const plant = (x, z, blades, tall, wide, tint) => { for (let i = 0; i < blades; i++, n++) { leaf.put(n, [x, .16, z], [wide, tall, wide * .4], [.55, i / blades * Math.PI * 2 + x, 0]); leaf.color(n, i % 2 ? tint : 0x68b650); } };
  for (let i = 0; i < 7; i++) if (i !== 4) plant(-5.5 + i * .62, -.3, 5, .22, .05, 0x7ed05a); for (let i = 0; i < 6; i++) plant(-6.4 + i * .72, -5.4, 6, .3, .11, 0xa8e070); for (let i = 0; i < 6; i++) plant(-6.4 + i * .72, -4.6, 6, .22, .13, i % 2 ? 0xc080c8 : 0x9adc6a); for (let i = 0; i < 6; i++) plant(2.9 + i * .72, -5.3, 7, .55, .06, 0x8ad05e);
  while (n < 230) { const a = n * 2.4, r = 8 + 5 * chance(n); leaf.put(n, [Math.sin(a) * r, -.06, Math.cos(a) * r * .75 + .5], [.06, .14, .03], [.3, a, 0]); leaf.color(n, n % 2 ? 0x7cc452 : 0x8ad05e); n++; }
  // The basin: a low wooden trough lined with blue.
  const { x: bx, z: bz, width: w, depth: d, top: t } = BASIN; box(WOOD, bx, t / 2, bz, w, t, d); box(0xc8f0fa, bx, t + .005, bz, w - .2, .03, d - .2); for (const s of [-1, 1]) { box(DARK, bx, t + .03, bz + s * (d / 2 - .04), w + .06, .08, .1); box(DARK, bx + s * (w / 2 - .04), t + .03, bz, .1, .08, d); } for (const x of [-.6, 0, .6]) box(0xb8843c, bx + x, t / 2, bz + d / 2 + .01, .06, t - .06, .02);
  // Picket fence.
  for (let i = 0; i <= 40; i++) { const x = -14 + i * .7; box(WHITE, x, .5, B, .3, 1, .08); cone(WHITE, x, 1.1, B, .19, .22, 4).rotation.y = Math.PI / 4; } for (const y of [.32, .76]) box(WHITE, 0, y, B - .07, 28.4, .12, .06); for (const s of [-1, 1]) for (let i = 1; i < 14; i++) box(WHITE, s * 12.6, .5, B + i * .9, .08, 1, .3);
  // The house with its kitchen door, and a washing line.
  box(0xfff0d0, 8.4, 1.8, B - 2.6, 7, 3.7, 4); for (const s of [-1, 1]) box(0xf2705a, 8.4, 4.4, B - 2.6 + s * 1.25, 7.8, .24, 3.2).rotation.x = s * .66; box(0x4a9f8a, 7.2, 1.35, B - .57, 1.2, 2.5, .1); box(0xffe2a0, 9.6, 2.1, B - .57, 1.5, 1.2, .1); box(WHITE, 9.6, 2.1, B - .5, .08, 1.2, .05); box(WHITE, 9.6, 2.1, B - .5, 1.5, .08, .05); pipe(0xc8705a, 10.4, 5.6, B - 2.8, .3, .32, 1.4, 8);
  for (const x of [-9.6, -5]) pipe(DARK, x, 1.4, B + .9, .07, .08, 2.8, 8); box(WHITE, -7.3, 2.62, B + .9, 4.6, .03, .03); [[-8.9, 0xffd45a], [-8, 0x4a9fd0], [-7.1, 0xf2705a], [-6.2, 0xfff2d8]].forEach(([x, tint], i) => { box(tint, x, 2.2, B + .9, .62, .8, .05); if (i % 2 === 0) for (const s of [-1, 1]) box(tint, x + s * .4, 2.42, B + .9, .26, .3, .05); });
  for (const [x, z, r, tint] of [[-17, -28, 12, 0x86c85c], [1, -34, 14, 0x9ad872], [20, -29, 12, 0x7cc05a]]) ball(tint, x, -2, z, r, r * .55, r * .6);
  for (const [x, z, r, tint] of [[-12, -11, 1.7, 0x74c25a], [-7.6, -12, 1.8, 0x8ad05e], [-2.6, -12.4, 1.7, 0x68b650], [2, -11.6, 1.5, 0x7ecb62], [15, -9, 1.7, 0x8ad05e], [-14.6, 0, 1.5, 0x7ecb62], [14.8, 1, 1.5, 0x74c25a], [-14.4, 7, 1.4, 0x8ad05e], [14.6, 7.4, 1.4, 0x68b650]]) {
    pipe(DARK, x, 1.1 * r / 1.5, z, .18, .28, 2.2 * r / 1.5, 7); for (const [dx, dy, dz, k] of [[0, 2.3, 0, 1], [-.72, 1.95, .2, .66], [.72, 2, 0, .7], [.1, 2.95, .1, .62]]) ball(tint, x + dx * r, dy * r, z + dz, r * k, r * k * .92, r * k); for (let i = 0; i < 6; i++) ball(0xf0483e, x + Math.sin(i * 2.4) * r * .9, (2.1 + .22 * (i % 4)) * r, z + r * .72, .13);
  }
  const sky = addGroup(THREE, garden, 'Sky'), puff = new THREE.SphereGeometry(1, 12, 8), white = flat(0xffffff); for (const [x, y, z, r] of [[-12, 14, -34, 2.4], [6, 17, -36, 2.7], [20, 13, -32, 2.1]]) for (const [dx, dy, k] of [[0, 0, 1], [-1.1, -.25, .7], [1.1, -.2, .75], [.4, .35, .7]]) kit.mesh(puff, white, x + dx * r, y + dy * r, z, r * k, r * k * .7, r * k * .5, sky).name = 'Cloud'; kit.mesh(puff, flat(0xffe27a), -3, 21, -38, 2.4, 2.4, 2.4, sky).name = 'Sun';
}
