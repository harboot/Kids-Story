import { addGroup } from '../../core/geometry.js';
import { hash2, pickTone } from '../../core/terrain.js';

// The two houses of scenes 1 and 10. Both keep to the blocks that `gardenGround` keeps the
// camera out of: the cottage 4.2 x 3.6 and 4.6 tall, the witch's house 5.2 x 4.8 and 7.5 tall.

/** A solid triangle under a roof: `width` along x, `depth` along z, `height` up from y = 0. */
function gable(THREE, width, height, depth) {
  const w = width / 2, d = depth / 2;
  const p = [[-w, 0, d], [-w, height, 0], [-w, 0, -d], [w, 0, d], [w, 0, -d], [w, height, 0]];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([0, 1, 2, 3, 4, 5].flatMap(i => p[i]), 3));
  geometry.computeVertexNormals();
  return geometry;
}

export function addCottage(THREE, kit, parent, { x, z, yaw }) {
  const { mesh, matte, box, round } = kit;
  const cottage = addGroup(THREE, parent, 'Thatched cottage', x, 0, z, yaw);
  const plaster = matte(0xf0e4cb), timber = matte(0x5e4434), stone = [matte(0x9a8f82), matte(0x857b70), matte(0xaaa091)];
  mesh(box, plaster, 0, 1.15, 0, 3.4, 2.3, 2.8, cottage);
  mesh(gable(THREE, 3.39, 1.28, 2.8), plaster, 0, 2.3, 0, 1, 1, 1, cottage);
  // A footing of field stones.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) if (side < 0 || Math.abs(-1.5 + i * .375 + .6) > .5) mesh(box, stone[i % 3], -1.5 + i * .375, .14, side * 1.42, .35, .24 + hash2(i, side) * .08, .1, cottage);
    for (let i = 0; i < 7; i++) mesh(box, stone[(i + 1) % 3], side * 1.72, .14, -1.2 + i * .4, .1, .24 + hash2(side, i) * .08, .37, cottage);
  }
  // Timber framing: posts, beams, and braces at the corners and in the gables.
  const beam = (px, py, pz, sx, sy, sz, turn = 0, axis = 'z') => { mesh(box, timber, px, py, pz, sx, sy, sz, cottage).rotation[axis] = turn; };
  for (const face of [-1, 1]) {
    for (const px of [-1.66, -.1, .42, 1.66]) beam(px, 1.2, face * 1.41, .11, 2.2, .05);
    beam(0, 2.25, face * 1.42, 3.44, .12, .06);
    for (const side of [-1, 1]) beam(side * 1.38, 1.85, face * 1.415, .08, .85, .04, side * .62);
    for (const pz of [-1.37, 0, 1.37]) beam(face * 1.71, 1.2, pz, .05, 2.2, .11);
    beam(face * 1.71, 2.25, 0, .06, .12, 2.84);
    beam(face * 1.71, 2.72, 0, .05, .95, .1);
    for (const side of [-1, 1]) beam(face * 1.71, 1.8, side * .72, .04, 1.1, .08, side * .75, 'x');
  }
  // A thick thatch in five courses on each side, every course of uneven bundles of straw.
  const straws = [0xb98f4c, 0xc79d57, 0xd3ab64, 0xa98245];
  for (const side of [-1, 1]) for (let row = 0; row < 5; row++) {
    const s = -.84 + row * .43; // along the slope, from the eave up
    for (let k = 0; k < 11; k++) {
      const h = hash2(k + row * 11, side * 3), long = .62 + h * .12;
      const bundle = mesh(box, matte(pickTone(straws, h)), -1.8 + k * .36, 2.99 + s * .659, side * (.8 - s * .752), .355, .2, long, cottage);
      bundle.rotation.x = side * .66; // flatter than the roof, so each course lies over the one below
    }
  }
  for (let k = 0; k < 9; k++) mesh(round, matte(pickTone(straws, hash2(k, 5))), -1.72 + k * .43, 3.64, 0, .27, .15, .3, cottage);
  for (const pz of [-.2, .2]) mesh(box, matte(0x8a6636), 0, 3.72, pz, 3.8, .03, .03, cottage);
  // The chimney, built of stones, with a pot.
  for (let r = 0; r < 5; r++) for (let k = 0; k < 4; k++) mesh(box, stone[(r + k) % 3], 1.1 + (k % 2 ? 1 : -1) * .11, 3.15 + r * .22, -.5 + (k > 1 ? 1 : -1) * .11, .215, .2, .215, cottage);
  mesh(box, stone[1], 1.1, 4.22, -.5, .52, .08, .52, cottage);
  mesh(new THREE.CylinderGeometry(.1, .13, .2, 8), matte(0xb5694a), 1.1, 4.36, -.5, 1, 1, 1, cottage);
  // The door: planks with iron bands under a little porch roof, and a step.
  for (let k = 0; k < 4; k++) mesh(box, matte(k % 2 ? 0x6f4d36 : 0x7c5840), -.89 + k * .19, .82, 1.44, .18, 1.5, .05, cottage);
  for (const py of [.4, 1.25]) mesh(box, matte(0x3f3a3c), -.6, py, 1.475, .72, .05, .02, cottage);
  mesh(round, matte(0xd6aa55), -.34, .82, 1.49, .03, .03, .03, cottage);
  for (const side of [-1, 1]) mesh(box, timber, -.6 + side * .44, .82, 1.45, .1, 1.64, .1, cottage);
  mesh(box, timber, -.6, 1.67, 1.45, .98, .1, .12, cottage);
  for (let k = 0; k < 5; k++) mesh(box, matte(pickTone(straws, hash2(k, 8))), -1.02 + k * .21, 1.83, 1.58, .205, .1, .42, cottage).rotation.x = .5;
  mesh(box, stone[2], -.6, .05, 1.7, 1, .1, .4, cottage);
  // A lit window with shutters and a flower box.
  const glow = new THREE.MeshBasicMaterial({ color: 0xffd27a });
  mesh(box, glow, .98, 1.35, 1.42, .6, .6, .05, cottage);
  for (const [w, h, px, py] of [[.05, .66, .98, 1.35], [.66, .05, .98, 1.35], [.72, .07, .98, 1.68], [.07, .66, .66, 1.35], [.07, .66, 1.3, 1.35]]) mesh(box, timber, px, py, 1.455, w, h, .05, cottage);
  for (const side of [-1, 1]) {
    mesh(box, matte(0x5f8a7a), .98 + side * .46, 1.35, 1.46, .24, .68, .04, cottage);
    for (const py of [1.16, 1.54]) mesh(box, matte(0x4a7064), .98 + side * .46, py, 1.485, .2, .04, .02, cottage);
  }
  mesh(box, matte(0x8a5a40), .98, .97, 1.56, .86, .14, .2, cottage);
  for (let i = 0; i < 6; i++) {
    mesh(round, matte(0x5f8f48), .64 + i * .135, 1.06, 1.57, .08, .06, .08, cottage);
    mesh(round, matte([0xe56b6b, 0xf0d070, 0xe58fb0, 0xf6f2ea][i % 4]), .64 + i * .135, 1.13 + (i % 2) * .03, 1.6, .055, .055, .055, cottage);
  }
  // Two lit windows in the gables, and a climbing rose beside the door.
  for (const side of [-1, 1]) {
    mesh(box, glow, side * 1.705, 1.35, -.68, .05, .5, .44, cottage);
    mesh(box, timber, side * 1.73, 1.35, -.68, .04, .54, .05, cottage);
    mesh(box, timber, side * 1.73, 1.35, -.68, .04, .05, .48, cottage);
  }
  for (let i = 0; i < 16; i++) {
    const h = hash2(i, 21), up = i / 15;
    mesh(round, matte(i % 2 ? 0x55803f : 0x6a9448), -1.3 + .14 * Math.sin(i * 1.7), .2 + up * 1.9, 1.48, .13 - up * .03, .12, .07, cottage);
    if (i % 2) mesh(round, matte(h < .5 ? 0xd8566c : 0xf0a0b0), -1.3 + .16 * Math.cos(i * 2.3), .25 + up * 1.9, 1.55, .05, .05, .035, cottage);
  }
  return cottage;
}

export function addWitchHouse(THREE, kit, parent, { x, z }) {
  const { mesh, matte, box, round } = kit;
  const house = addGroup(THREE, parent, 'Witch’s stone house', x, 0, z);
  const stones = [0x8e8794, 0x827b8a, 0x9a93a0, 0x777080], slates = [0x4e4a63, 0x58546e, 0x464259], lit = new THREE.MeshBasicMaterial({ color: 0xffc862 });
  const timber = matte(0x4f3a33), frame = matte(0x5f586a);
  mesh(box, matte(stones[0]), 0, 2.2, 0, 3.6, 4.4, 3.2, house);
  // Blocks that stand a little proud of the walls, and big corner stones.
  for (const side of [-1, 1]) for (let i = 0; i < 15; i++) {
    const h = hash2(i, side), u = hash2(side, i + 4);
    mesh(box, matte(pickTone(stones, h)), -1.5 + u * 3, .3 + (i % 8) * .52, side * 1.61, .42 + h * .2, .26, .05, house);
    mesh(box, matte(pickTone(stones, u)), side * 1.81, .3 + (i % 8) * .52, -1.3 + h * 2.6, .05, .26, .42 + u * .2, house);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let r = 0; r < 11; r++) mesh(box, matte(stones[(r + sx + 1) % 4]), sx * 1.76, .2 + r * .4, sz * 1.56, r % 2 ? .42 : .26, .36, r % 2 ? .26 : .42, house);
  // A steep slate roof in courses that flares at the eaves, with a crooked tip.
  for (let r = 0; r < 7; r++) {
    const low = 2.95 * (1 - r / 7) ** .9, high = 2.95 * (1 - (r + 1) / 7) ** .9;
    const course = mesh(new THREE.CylinderGeometry(high + .04, low + .1, .47, 4, 1, r === 0 ? false : true), matte(slates[r % 3]), .018 * r * r * .3, 4.55 + r * .42, 0, 1, 1, .9, house);
    course.rotation.y = Math.PI / 4;
  }
  mesh(new THREE.CylinderGeometry(.02, .035, .5, 5), matte(0x3a3648), .16, 7.25, 0, 1, 1, 1, house).rotation.z = -.15;
  // A round turret at the front corner, with its own pointed roof.
  mesh(new THREE.CylinderGeometry(.62, .68, 4.9, 12), matte(stones[2]), 1.72, 2.45, 1.45, 1, 1, 1, house);
  for (const y of [1.6, 3.3, 4.85]) mesh(new THREE.CylinderGeometry(.68, .71, .12, 12), matte(stones[3]), 1.72, y, 1.45, 1, 1, 1, house);
  for (let r = 0; r < 4; r++) mesh(new THREE.CylinderGeometry(.84 * (1 - (r + 1) / 4) + .01, .84 * (1 - r / 4) + .05, .5, 12), matte(slates[(r + 1) % 3]), 1.72, 5.14 + r * .46, 1.45, 1, 1, 1, house);
  for (const [y, a] of [[2.4, .2], [4.1, -.5]]) {
    const pane = addGroup(THREE, house, 'Turret window', 1.72 + Math.sin(a) * .645, y, 1.45 + Math.cos(a) * .645, a);
    mesh(box, lit, 0, 0, 0, .2, .46, .05, pane);
    mesh(box, frame, 0, 0, .03, .03, .5, .03, pane);
    mesh(box, frame, 0, -.27, .03, .32, .07, .1, pane);
  }
  // The crooked chimney, the round window, two windows below, and the arched door.
  for (let r = 0; r < 6; r++) mesh(box, matte(stones[r % 4]), -1.05 - r * .025, 5.4 + r * .31, .35, .46, .29, .46, house).rotation.z = .07 * r - .1;
  const disc = (radius, depth, material, px, py, pz) => { mesh(new THREE.CylinderGeometry(radius, radius, depth, 16), material, px, py, pz, 1, 1, 1, house).rotation.x = Math.PI / 2; };
  disc(.5, .07, frame, -.25, 3.35, 1.62);
  disc(.41, .09, lit, -.25, 3.35, 1.63);
  for (const [w, h] of [[.05, .84], [.84, .05]]) mesh(box, frame, -.25, 3.35, 1.685, w, h, .03, house);
  for (const px of [-1.2]) {
    mesh(box, lit, px, 1.55, 1.61, .5, .62, .06, house);
    for (const [w, h, py] of [[.05, .66, 1.55], [.56, .05, 1.55], [.66, .09, 1.2], [.62, .09, 1.9]]) mesh(box, frame, px, py, 1.65, w, h, .06, house);
  }
  mesh(box, timber, 0, .85, 1.62, .86, 1.7, .07, house);
  disc(.43, .07, timber, 0, 1.7, 1.62);
  for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI; mesh(box, matte(stones[i % 4]), Math.cos(a) * .52, 1.72 + Math.sin(a) * .52, 1.65, .2, .17, .12, house).rotation.z = a; }
  for (const side of [-1, 1]) for (let r = 0; r < 5; r++) mesh(box, matte(stones[(r + 2) % 4]), side * .53, .2 + r * .32, 1.65, .18, .29, .12, house);
  for (const py of [.5, 1.35]) mesh(box, matte(0x2f2a30), 0, py, 1.665, .78, .05, .02, house);
  mesh(round, matte(0xc9a050), .28, .95, 1.68, .035, .035, .035, house);
  for (let r = 0; r < 2; r++) mesh(box, matte(stones[2 - r]), 0, .05 + r * .09, 1.95 - r * .14, 1.2 - r * .2, .1, .4, house);
  // Ivy up the wall and herbs at its foot.
  for (let i = 0; i < 26; i++) {
    const h = hash2(i, 33), up = i / 25;
    mesh(round, matte(pickTone([0x3d6436, 0x4a7540, 0x5a8648], h)), -1.55 + (h - .3) * .8 * (1 - up * .6), .25 + up * 3.9, 1.64, .2, .19, .08, house);
  }
  for (let i = 0; i < 5; i++) mesh(round, matte(i % 2 ? 0x6f9a58 : 0x8aa86a), -1.5 + i * .22, .16, 1.9, .2, .18, .18, house);
  return house;
}

/** A small far-off cottage: lit windows under a thatched roof. */
export function addFarCottage(THREE, kit, parent, [x, z, s, yaw], y = 0) {
  const { mesh, matte, box } = kit;
  const house = addGroup(THREE, parent, 'Far cottage', x, y, z, yaw);
  house.scale.setScalar(s);
  mesh(box, matte(0xeadfc8), 0, .9, 0, 2.8, 1.8, 2, house);
  mesh(gable(THREE, 2.79, 1.1, 2), matte(0xeadfc8), 0, 1.8, 0, 1, 1, 1, house);
  for (const side of [-1, 1]) mesh(box, matte(side < 0 ? 0xc39a55 : 0xa98245), 0, 2.4, side * .62, 3.2, .2, 1.75, house).rotation.x = side * .83;
  mesh(box, matte(0x8a7a6c), .8, 2.9, -.3, .34, 1, .34, house);
  const lit = kit.farGlow ??= new THREE.MeshBasicMaterial({ color: 0xffd27a });
  for (const px of [-.8, .8]) mesh(box, lit, px, 1.05, 1.01, .42, .44, .03, house);
  mesh(box, matte(0x6b4a34), 0, .65, 1.01, .5, 1.3, .04, house);
  return house;
}
