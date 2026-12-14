import { addGroup } from '../../core/geometry.js';
import { seededRandom } from '../../core/random.js';
import { createGroundMesh } from '../../core/terrain.js';
import { createHitBox } from '../../core/story-scene.js';
import { reactiveProp } from './farm-activities.js';

const pathCenter = z => .62 + .3 * Math.max(0, z - 1);

function createTerrainPath(THREE) {
  const green = new THREE.Color(0x95ba61);
  const shade = new THREE.Color(0x78a452);
  const dirt = new THREE.Color(0xc59d6b);
  return createGroundMesh(THREE, {
    size: [72, 72], segments: [132, 132], name: 'Farm grass and road',
    tint(x, z, color) {
      const texture = .45 + .35 * Math.sin(x * 1.4) * Math.cos(z * .8);
      const verge = Math.cos(z * 2.1) * .12;
      const road = z > .15 ? Math.min(1, Math.max(0, 2.3 * (1.55 + verge - Math.abs(x - pathCenter(z))))) : 0;
      return color.copy(green).lerp(shade, texture).lerp(dirt, road);
    },
  });
}

function addFarmyardDecor(THREE, kit, scenery, { shed: site }) {
  const { mesh, matte, box, facet, round } = kit;
  const fieldstone = [0x9c9381, 0xb0a68d, 0xc2b49b].map(matte);
  const boards = [0xa77154, 0xb67e5a, 0xc28e67].map(matte);
  const wood = matte(0x785240), slate = matte(0x6b777a);
  const shed = addGroup(THREE, scenery, 'Grain shed', site.x, 0, site.z);
  mesh(box, fieldstone[0], 0, .09, 0, 2.04, .18, 1.53, shed);
  mesh(box, wood, 0, .83, 0, 1.94, 1.37, 1.43, shed);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      mesh(box, boards[i % 3], (i - 4) * .219, .84, .718 * side, .211, 1.35, .055, shed);
    }
    for (let i = 0; i < 6; i++) {
      mesh(box, boards[(i + 1) % 3], .975 * side, .84, (i - 2.5) * .238, .055, 1.35, .227, shed);
    }
    mesh(box, slate, side * .512, 1.73, 0, 1.18, .12, 1.82, shed).rotation.z = -.37 * side;
  }
  const gable = new THREE.Shape().moveTo(-.99, 1.49).lineTo(.99, 1.49).lineTo(0, 1.92).closePath();
  const cap = new THREE.ExtrudeGeometry(gable, { depth: 1.43, bevelEnabled: false }).translate(0, 0, -.715);
  mesh(cap, boards[0], 0, 0, 0, 1, 1, 1, shed);
  mesh(box, wood, -.18, .72, .759, .78, 1.1, .075, shed);
  mesh(box, boards[2], -.18, .72, .805, .7, .075, .044, shed).rotation.z = .58;
  mesh(round, matte(0xe1b66a), .057, .72, .822, .04, .04, .03, shed);
  mesh(box, matte(0x82a3a4), .54, 1.08, .759, .34, .27, .04, shed);
  for (let i = 0; i < 6; i++) {
    const stone = mesh(facet, fieldstone[i % 3], site.x - .16 + i * .30, .018, site.z + .97 + i * .36, .22, .055, .19, scenery);
    stone.rotation.y = i * .8;
  }
  const canvas = [0xbb9b73, 0xcdaf83].map(matte);
  for (const [x, z, scale] of [[-6.36, -2.14, 1], [-6.94, -2.21, .82], [-5.93, -2.4, .76]]) {
    const sack = addGroup(THREE, scenery, 'Grain sack', x, 0, z);
    sack.scale.setScalar(scale);
    mesh(round, canvas[0], 0, .345, 0, .245, .37, .209, sack);
    mesh(facet, canvas[1], 0, .694, 0, .12, .102, .096, sack);
    mesh(round, wood, 0, .643, 0, .112, .023, .095, sack);
  }

  const trough = addGroup(THREE, scenery, 'Stock trough', 6.33, 0, .11, .22);
  mesh(box, boards[0], 0, .19, 0, 1.29, .25, .585, trough);
  mesh(box, matte(0x7fadb0), 0, .316, 0, 1.08, .028, .42, trough);
  for (const side of [-1, 1]) {
    mesh(box, wood, 0, .36, side * .258, 1.3, .15, .09, trough);
    mesh(box, boards[1], side * .61, .36, 0, .09, .15, .52, trough);
    mesh(box, wood, side * .42, .079, 0, .12, .15, .68, trough);
  }
  const berry = matte(0xd07369);
  const greens = [0x629154, 0x789d5d, 0x8ca952].map(matte);
  for (const [x, z] of [[-6.84, 2.41], [-4.61, 5.07], [6.48, 5.11], [7.5, 1.91], [3.23, -5.3]]) {
    const bush = addGroup(THREE, scenery, 'Berry hedge', x, 0, z);
    for (let i = 0; i < 3; i++) {
      mesh(round, greens[i], (i - 1) * .31, .33 + .13 * (i % 2), 0, .38, .37, .34, bush);
      mesh(round, berry, (i - 1) * .31, .44, .27, .052, .052, .05, bush);
      mesh(round, berry, (i - 1) * .31 + .13, .31, .28, .049, .051, .048, bush);
    }
  }
  const crate = addGroup(THREE, scenery, 'Produce crates', 7.1, 0, -1.45, -.2);
  for (const [x, y, z] of [[0, .17, 0], [.66, .17, .14], [.65, .5, .15]]) {
    mesh(box, boards[1], x, y, z, .58, .33, .51, crate);
    for (const sign of [-1, 1]) {
      mesh(box, wood, x + sign * .212, y, z + .267, .068, .34, .033, crate);
      mesh(box, boards[0], x, y + .18, z + sign * .17, .59, .035, .075, crate);
    }
  }
}

export function createFarmSet({ THREE, scene, kit, sound }, layout, { interactiveWindow = false } = {}) {
  const { mesh, matte, box, round, facet } = kit;
  const scenery = addGroup(THREE, scene, 'Farm scenery');
  addFarmyardDecor(THREE, kit, scenery, layout);
  scene.add(createTerrainPath(THREE));
  const random = seededRandom(21);
  const plaster = matte(0xf8d994), beam = matte(0x7b5040), fence = matte(0xbb8a55);
  const roof = [0xb85f45, 0xca7150, 0xa75141].map(matte);
  const leaves = [0x7da543, 0x60914b, 0xaac04f].map(matte);

  const { x, z, width, depth } = layout.cottage;
  const house = addGroup(THREE, scenery, 'Farm cottage', x, 0, z);
  mesh(box, matte(0x9b9583), 0, .13, 0, width + .2, .26, depth + .2, house);
  mesh(box, plaster, 0, 1.23, 0, width, 2.15, depth, house);
  const gable = new THREE.Shape();
  gable.moveTo(-width / 2, 2.3);
  gable.lineTo(0, 3.55);
  gable.lineTo(width / 2, 2.3);
  gable.closePath();
  const gableShape = new THREE.ExtrudeGeometry(gable, { depth, bevelEnabled: false }).translate(0, 0, -depth / 2);
  mesh(gableShape, plaster, 0, 0, 0, 1, 1, 1, house);
  const rise = 1.25, run = width / 2;
  const slope = Math.atan2(rise, run);
  for (const side of [-1, 1]) {
    const roofHalf = addGroup(THREE, house, 'Roof slope', side * run / 2, 2.99, 0);
    roofHalf.rotation.z = -side * slope;
    mesh(box, roof[2], 0, 0, 0, Math.hypot(rise, run) + .38, .15, depth + .59, roofHalf);
    for (let row = 0; row < 5; row++) {
      for (let tile = 0; tile < 8; tile++) {
        const bz = (tile - 3.5) * .47 + (row % 2) * .07;
        mesh(box, roof[(row + tile) % roof.length], (row - 2) * .47, .085, bz,
          .49, .115, .46, roofHalf);
      }
    }
    for (const cx of [-1.9, 1.9]) mesh(box, beam, cx, 1.22, side * depth / 2, .12, 2.15, .075, house);
    mesh(box, beam, 0, 2.14, side * depth / 2 + side * .035, width, .12, .1, house);
  }
  mesh(box, matte(0x956f65), -.98, 3.12, -.7, .43, 1.65, .5, house);
  mesh(box, matte(0x877575), -.98, 3.96, -.7, .56, .13, .59, house);
  const glass = matte(0x7eb0b6), shutter = matte(0x457c71), trim = matte(0x80533b);
  const window = addGroup(THREE, house, 'Cottage windows');
  for (const face of [-1, 1]) {
    for (const side of [-1, 1]) {
      const wz = face * (depth / 2 + .035), wx = side * 1.17;
      mesh(box, trim, wx, 1.36, wz, .70, .74, .11, window);
      mesh(box, glass, wx, 1.36, wz + face * .06, .55, .58, .04, window);
      mesh(box, trim, wx, 1.36, wz + face * .086, .05, .6, .04, window);
      mesh(box, trim, wx, 1.36, wz + face * .086, .58, .05, .04, window);
      for (const hinge of [-1, 1]) mesh(box, shutter, wx + hinge * .46, 1.36, wz, .25, .72, .12, window);
    }
  }
  for (const side of [-1, 1]) {
    mesh(box, trim, side * width / 2, 1.35, 0, .1, .74, .9, window);
    mesh(box, glass, side * (width / 2 + .06), 1.35, 0, .06, .56, .68, window);
    mesh(box, trim, side * (width / 2 + .104), 1.35, 0, .04, .57, .06, window);
  }
  const door = addGroup(THREE, house, 'Door hinge', -.46, .26, depth / 2 + .08);
  mesh(box, matte(0x3e2c2a), 0, .96, depth / 2 + .06, .94, 1.56, .06, house);
  for (let i = 0; i < 5; i++) mesh(box, i % 2 ? shutter : matte(0x548979), .09 + i * .18, .71, .035, .175, 1.43, .075, door);
  mesh(round, matte(0xe4b33c), .75, .72, .102, .067, .067, .05, door);
  mesh(box, matte(0xb4a18c), 0, .12, depth / 2 + .28, 1.16, .24, .54, house);

  const pail = addGroup(THREE, scene, 'Empty milk pail', layout.pail.x, 0, layout.pail.z);
  mesh(box, fence, 0, .08, 0, .57, .16, .53, pail);
  const bucket = addGroup(THREE, pail, 'Pail tilt', 0, .19, 0);
  const metal = matte(0x8d9899);
  const inside = new THREE.MeshLambertMaterial({ color: 0x7c898a, side: THREE.DoubleSide, flatShading: true });
  mesh(new THREE.CylinderGeometry(.237, .178, .34, 12, 1, true), inside, 0, .17, 0, 1, 1, 1, bucket);
  mesh(new THREE.CylinderGeometry(.18, .175, .039, 12), metal, 0, .02, 0, 1, 1, 1, bucket);
  mesh(new THREE.TorusGeometry(.237, .021, 6, 18), metal, 0, .34, 0, 1, 1, 1, bucket).rotation.x = Math.PI / 2;
  mesh(new THREE.TorusGeometry(.24, .012, 5, 14, Math.PI), matte(0x5a6265), 0, .28, 0, 1, 1, 1, bucket).rotation.x = -.55;

  // The open gate lines up with the dirt path and the walk to market.
  const gateZ = 4.3, gateX = pathCenter(gateZ);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const px = gateX + side * (1.67 + i * 1.09);
      mesh(box, beam, px, .38, gateZ, .13, .76, .13, scenery);
      if (i < 3) for (const y of [.29, .57]) mesh(box, fence, px + side * .55, y, gateZ, 1.1, .10, .075, scenery);
    }
  }
  const oak = addGroup(THREE, scenery, 'Orchard tree', layout.tree.x, 0, layout.tree.z);
  mesh(new THREE.CylinderGeometry(.12, .22, 2.34, 8), beam, 0, 1.17, 0, 1, 1, 1, oak);
  const crown = addGroup(THREE, oak, 'Moving foliage', 0, 2.15, 0);
  for (let i = 0; i < 7; i++) {
    const a = i * 2.399;
    mesh(round, leaves[i % leaves.length], Math.sin(a) * .73, .28 + i % 3 * .35, Math.cos(a) * .64, .84, .85, .87, crown);
    mesh(round, matte(0xe47744), Math.sin(a) * 1.02, .24, Math.cos(a) * .99, .108, .115, .1, crown);
  }
  for (let i = 0; i < 14; i++) {
    const a = i * Math.PI / 7;
    const distance = 19 + random() * 8;
    mesh(round, leaves[i % leaves.length], Math.sin(a) * distance, -.9, Math.cos(a) * distance, 7 + random() * 5, 2.6 + random() * 3, 7, scenery);
  }
  // Cluster the small static details around farm structures and the gate edges.
  const hay = [0xd0a64f, 0xe1bd68, 0xb88640].map(matte);
  for (const [x, y, z, yaw] of [[5.5, .21, 2.63, .14], [6.24, .21, 2.78, -.18], [5.91, .62, 2.7, .23], [-3.41, .2, 5.38, -.3]]) {
    const bale = addGroup(THREE, scenery, 'Hay bale', x, y, z, yaw);
    mesh(box, hay[0], 0, 0, 0, .73, .41, .53, bale);
    for (const side of [-1, 1]) mesh(box, hay[2], .21 * side, 0, 0, .049, .431, .547, bale);
    for (let i = 0; i < 4; i++) {
      mesh(box, hay[i % 2], 0, -.128 + i * .071, .272, .69, .016, .02, bale);
    }
  }
  const log = new THREE.CylinderGeometry(.105, .116, .59, 8).rotateX(Math.PI / 2);
  const grain = new THREE.CircleGeometry(.095, 8);
  for (const [i, [dx, y]] of [[-.26, .12], [0, .12], [.26, .12], [-.13, .31], [.13, .31], [0, .49]].entries()) {
    mesh(log, beam, .71 + dx, y, -3.93 + (i % 2) * .05, 1, 1, 1, scenery);
    mesh(grain, fence, .71 + dx, y, -3.623 + (i % 2) * .05, 1, 1, 1, scenery);
  }
  const barrel = new THREE.CylinderGeometry(.24, .22, .62, 12);
  const hoop = new THREE.CylinderGeometry(.247, .247, .052, 12, 1, true);
  for (const [x, z] of [[-.11, -1.18], [.53, -2.29], [-3.83, -4.88]]) {
    mesh(barrel, fence, x, .31, z, 1, 1, 1, scenery);
    for (const y of [.18, .47]) mesh(hoop, beam, x, y, z, 1, 1, 1, scenery);
  }
  const stone = [0xaaa492, 0xbdb198, 0x9c9e88].map(matte);
  for (let i = 0; i < 14; i++) {
    const px = -6.3 + i * .38, pz = -5.4 + Math.sin(i * .6) * .2;
    for (const row of [0, 1]) {
      mesh(round, stone[(i + row) % 3], px + row * .13, .12 + row * .19, pz, .25, .146, .28, scenery);
    }
  }
  for (const [px, pz] of [[-3.55, -1.31], [-.64, -1.31], [3.38, 3.83], [-1.78, 3.93]]) {
    mesh(box, beam, px, .16, pz, .62, .3, .31, scenery);
    for (let i = -1; i <= 1; i++) {
      mesh(facet, leaves[(i + 1) % 3], px + i * .18, .32, pz, .084, .12, .075, scenery);
      mesh(round, matte(i === 0 ? 0xf0c168 : 0xd48b8e), px + i * .18, .42, pz, .071, .058, .066, scenery);
    }
  }
  for (const [x, z] of [[-5.6, -7.4], [-8, -.5], [8.6, -.8], [7.8, -7.2]]) {
    const tree = addGroup(THREE, scenery, 'Distant orchard tree', x, 0, z);
    mesh(new THREE.CylinderGeometry(.09, .15, 1.83, 7), beam, 0, .91, 0, 1, 1, 1, tree);
    mesh(round, leaves[0], -.31, 1.85, 0, .67, .86, .72, tree);
    mesh(round, leaves[1], .32, 2, -.07, .66, .85, .67, tree);
    mesh(round, leaves[2], 0, 2.33, 0, .59, .73, .67, tree);
  }
  const cream = matte(0xfff0c1), lilac = matte(0xbb9bd4), pollen = matte(0xeeb448);
  for (let i = 0; i < 58; i++) {
    const px = (random() - .5) * 16, pz = (random() - .5) * 16;
    if (Math.abs(px - pathCenter(pz)) < 1.55 || (Math.abs(px - x) < width * .59 && Math.abs(pz - z) < depth * .64)) continue;
    const stem = .17 + random() * .2;
    mesh(facet, leaves[i % leaves.length], px, stem * .4, pz, .055, stem, .06, scenery).rotation.z = .22;
    if (i % 3) {
      mesh(facet, i % 2 ? cream : lilac, px, stem, pz, .085, .05, .08, scenery);
      mesh(facet, pollen, px, stem + .04, pz, .029, .03, .029, scenery);
    }
  }
  const cloud = matte(0xfff8e8);
  for (const [cx, cy, cz] of [[-10, 8, -20], [8, 9, -25], [23, 10, -6], [-22, 9, 8], [7, 10, 22]]) {
    for (let i = -1; i <= 1; i++) mesh(round, cloud, cx + i * 1.65, cy + .5 * (1 - Math.abs(i)), cz, 2, .83, 1.24, scenery);
  }

  const tipping = reactiveProp('pail', pail, createHitBox(THREE, pail, { radius: .36, y: .38 }),
    () => sound('pail'), weight => { bucket.rotation.x = .82 * weight; }, () => { bucket.rotation.x = 0; });
  const windowTarget = interactiveWindow
    ? reactiveProp('cottage-window', window, undefined, () => sound('windowLight'),
      amount => { glass.emissive.setHex(0xf5c36b); glass.emissiveIntensity = amount * .68; },
      () => { glass.emissiveIntensity = 0; })
    : null;
  return {
    window: windowTarget,
    pail: tipping,
    cottage: reactiveProp('cottage', house, undefined, () => sound('door'),
      weight => { door.rotation.y = -.78 * weight; }, () => { door.rotation.y = 0; }),
    tree: reactiveProp('orchard-tree', oak, createHitBox(THREE, oak, { radius: 1.47, y: 2.6 }), () => sound('leaves'),
      weight => { crown.rotation.z = .22 * weight; }, () => { crown.rotation.z = 0; }),
  };
}
