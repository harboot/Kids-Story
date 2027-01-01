import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { seededRandom } from '../../core/random.js';
import { hash2, pickTone } from '../../core/terrain.js';
import { leafBall, leafy } from './farm-land.js';

/** What years of cooking left in the giant's kitchen: beams, pans, herbs, crumbs, soot, sacks and cobwebs. */
export function dressWornKitchen(THREE, kit, room) {
  const { box, round, facet } = kit, random = seededRandom(786), TIMBER = 0x5b4138, WOOD = 0x8b6044, CREAM = 0xd5c3a0;
  const roof = addGroup(THREE, room, 'Kitchen plank ceiling'), planks = createPainter(THREE);
  for (let i = -9; i <= 9; i++) planks.add(box, pickTone([0x7a5c4e, 0x866657, 0x8f6f5d], hash2(i, 2)), { at: [i * 1.02, 7.95, -.09], scale: [.99, .2, 14.3] });
  planks.mesh('Ceiling planks', roof, { flatShading: true });
  for (const z of [-6.38, -3.41, -.41, 2.57, 5.6]) {
    const beam = addGroup(THREE, roof, 'Exposed ceiling beam', 0, 7.6, z), wood = createPainter(THREE);
    for (let k = -4; k <= 4; k++) wood.add(box, pickTone([0x5b4138, 0x664a3f], hash2(k, z)), { at: [k * 2.05, 0, 0], scale: [2.07, .42 + .03 * hash2(z, k), .36] });
    for (const side of [-1, 1]) wood.add(box, 0x6d4f42, { at: [side * 8.7, -.55, 0], turn: [0, 0, side * -.7], scale: [.16, 1.5, .28] });
    wood.mesh('Beam', beam, { flatShading: true });
  }
  // Pans, ladles and bunches of herbs hang from the beams.
  const ball = leafBall(THREE, 0), greens = leafy([0x78944c, 0x92a95e, 0x6a7f45]);
  const hooks = [[-4.39, -2.8, 0], [3.89, -2.8, 1], [-5.54, 2.58, 1], [5.34, 2.58, 0], [-2.5, -5.6, 2], [6.9, -1.9, 2]].map(([x, z, kind], n) => {
    const hook = addGroup(THREE, roof, 'Hanging cookware', x, 7.5, z), paint = createPainter(THREE), copper = n % 2 ? 0xb9795a : 0x8f8a74;
    paint.add(box, TIMBER, { at: [0, -.8, 0], scale: [.04, 1.6, .04] }).add(new THREE.TorusGeometry(.13, .03, 6, 14), 0x6d6a72, { at: [0, -1.7, 0] });
    if (kind === 2) for (let k = 0; k < 16; k++) paint.add(ball, greens, { at: [Math.sin(k * 2.4) * .22 * (k / 16 + .3), -1.85 - k * .055, Math.cos(k * 2.4) * .2 * (k / 16 + .3)], scale: [.11, .17, .11] });
    else {
      paint.add(box, WOOD, { at: [0, -2.12, 0], scale: [.1, .62, .06] }).add(new THREE.CylinderGeometry(.44, .36, .16, 18), copper, { at: [0, -2.78, .02], turn: [Math.PI / 2, 0, 0] }).add(new THREE.CylinderGeometry(.38, .38, .02, 18), 0x6b584e, { at: [0, -2.78, .105], turn: [Math.PI / 2, 0, 0] });
      if (kind) paint.add(box, 0xa9a6b0, { at: [.3, -2.2, 0], scale: [.05, 1, .04] }).add(round, 0xa9a6b0, { at: [.3, -2.78, .03], scale: [.14, .12, .1] });
    }
    paint.mesh('Pan', hook, { flatShading: true });
    return hook;
  });

  // Crumbs, pea pods and a few spills on the floor; soot over the hearth.
  const wear = createPainter(THREE), blot = new THREE.CircleGeometry(1, 9).rotateX(-Math.PI / 2);
  for (const [x, z] of [[-5.25, -2.32], [-3.87, 3.2], [-2.0, 4.9], [2.6, 1.41], [4.78, 4.1], [5.29, -2.15], [7.64, .39]]) {
    for (let i = 0; i < 3; i++) wear.add(blot, pickTone([0x9c8a78, 0xa08c74, 0x93836f], random()), { at: [x + (random() - .5) * .9, .012 + i * .003, z + (random() - .5) * 1.1], turn: [0, random() * 3, 0], scale: [.2 + random() * .3, 1, .13 + random() * .25] });
    for (let i = 0; i < 6; i++) wear.add(facet, pickTone([0xe2bd7c, 0xc98f50, 0x9dbb5e, CREAM], random()), { at: [x + (random() - .5) * 1.7, .04, z + (random() - .5) * 1.7], turn: [random(), random() * 3, 0], scale: [.05 + random() * .06, .035, .05] });
  }
  for (const [x, z, flip] of [[-7.49, -3.84, 1], [8.1, -1.1, 0], [7.9, 2.35, 1], [-7.6, 2.6, 0]]) {
    wear.add(box, TIMBER, { at: [x, .24, z], scale: [1.2, .47, .86] });
    for (let k = -2; k <= 2; k++) wear.add(box, pickTone([WOOD, 0x9c7050], hash2(k, x)), { at: [x + k * .235, .25, z + .44], scale: [.2, .5, .05] });
    wear.add(round, CREAM, { at: [x - .2, .86, z - .05], scale: [.38, .46, .33] }).add(round, CREAM, { at: [x - .2, 1.33, z - .05], scale: [.14, .11, .14] }).add(new THREE.TorusGeometry(.11, .025, 5, 12), 0xa8543f, { at: [x - .2, 1.26, z - .05], turn: [Math.PI / 2, 0, 0] });
    for (let k = 0; k < 4; k++) wear.add(round, flip ? 0xd9843c : 0xb98a5c, { at: [x + .3 + Math.sin(k * 2) * .13, .6 + (k > 2 ? .2 : 0), z + Math.cos(k * 2) * .15], scale: [.16, .14, .15] });
  }
  wear.mesh('Crumbs, sacks and crates', room, { flatShading: true });
  const webs = createPainter(THREE);
  for (const [x, z, direction] of [[-8.91, -6.32, 1], [8.92, -6.32, -1]]) {
    for (let i = 0; i < 5; i++) { const a = i * .37; webs.add(box, 0xcfc4bd, { at: [x + direction * Math.cos(a) * .58, 7.3 - Math.sin(a) * .58, z], turn: [0, 0, -a * direction], scale: [1.16, .012, .013] }); }
    for (const radius of [.36, .64, .94]) for (let i = 0; i < 4; i++) { const a = (i + .5) * .37; webs.add(box, 0xcfc4bd, { at: [x + direction * Math.cos(a) * radius, 7.3 - Math.sin(a) * radius, z + .004], turn: [0, 0, direction * (Math.PI / 2 - a)], scale: [radius * .368, .012, .013] }); }
  }
  webs.mesh('Ceiling cobwebs', room);
  return { update(time) { hooks.forEach((hook, i) => { hook.rotation.z = .018 * Math.sin(time * .9 + i * 1.7); }); } };
}
