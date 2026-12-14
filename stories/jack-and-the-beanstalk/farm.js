import { addGroup } from '../../core/geometry.js';
import { seededRandom } from '../../core/random.js';
import { createGroundMesh } from '../../core/terrain.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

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

function reactiveProp(id, object, hit, onSound, apply, rest) {
  const reaction = createTapReaction({ duration: 2.2, apply: t => apply(pulse(t) ** 2), rest });
  return {
    id, object, hit, onTap() { reaction.trigger(); onSound(); },
    update: reaction.update, reset: reaction.reset,
  };
}

export function createFarmSet({ THREE, scene, kit, sound }, layout) {
  const { mesh, matte, box, round, facet } = kit;
  const scenery = addGroup(THREE, scene, 'Farm scenery');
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
  const soil = matte(0xa4794f);
  for (let row = 0; row < 3; row++) {
    mesh(round, soil, 4.4 + row * .65, .015, -2.8, .34, .09, 1.24, scenery);
    for (let i = 0; i < 4; i++) {
      const plant = mesh(facet, leaves[i % leaves.length], 4.4 + row * .65, .15, -3.5 + i * .46, .2, .25, .16, scenery);
      plant.rotation.z = (i % 2 ? 1 : -1) * .5;
    }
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
  return {
    pail: tipping,
    cottage: reactiveProp('cottage', house, undefined, () => sound('door'),
      weight => { door.rotation.y = -.78 * weight; }, () => { door.rotation.y = 0; }),
    tree: reactiveProp('orchard-tree', oak, createHitBox(THREE, oak, { radius: 1.47, y: 2.6 }), () => sound('leaves'),
      weight => { crown.rotation.z = .22 * weight; }, () => { crown.rotation.z = 0; }),
  };
}
