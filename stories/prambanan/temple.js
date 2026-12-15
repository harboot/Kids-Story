import { addGroup } from '../../core/geometry.js';

export function createTemple(THREE, scene, kit, x, z, scale = 1, { stairScale = 1, carved = false } = {}) {
  const root = addGroup(THREE, scene, 'Prambanan-inspired temple', x, 0, z);
  root.scale.setScalar(scale);
  const { mesh, matte, box, round } = kit;
  const stone = matte(0x777678), pale = matte(0xa6a29a), ash = matte(0x8e8984);
  const shadow = matte(0x555255), recess = matte(0x35343b);
  const block = (material, x, y, z, w, h, d, parent = root) =>
    mesh(box, material, x, y, z, w, h, d, parent);
  for (const [y, width, height] of [[.14,5.26,.28],[.37,4.99,.18],[.73,4.72,.54],[1.05,4.96,.14],[1.19,4.44,.13]]) {
    block(y === .73 ? stone : ash, 0, y, 0, width, height, width);
  }
  block(stone, 0, 2.35, 0, 3.28, 2.25, 3.28);
  for (const x of [-1.54, 1.54]) for (const z of [-1.54, 1.54]) {
    block(ash, x, 2.32, z, .44, 2.16, .44);
    for (const y of [1.38, 1.62, 2.94, 3.35]) block(pale, x, y, z, .57, .12, .57);
  }
  for (const [y, width, height] of [[3.44,3.54,.15],[3.57,3.73,.14],[3.72,3.36,.17],[3.87,3.57,.12]]) {
    block(y === 3.72 ? stone : pale, 0, y, 0, width, height, width);
  }
  const doorway = new THREE.Shape().moveTo(-.56, 1.2).lineTo(.56, 1.2).lineTo(.56, 2.55)
    .quadraticCurveTo(.53, 2.87, 0,3.06).quadraticCurveTo(-.53,2.87,-.56,2.55).closePath();
  mesh(new THREE.ShapeGeometry(doorway), recess, 0, 0, 1.648, 1, 1, 1, root);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) block(i % 2 ? ash : pale, .68 * side, 1.42 + i * .34, 1.71, .18, .31, .19);
    block(pale, side * .8 * stairScale, .58, 2.84, .22, 1.14, 1.39).rotation.x = -.49;
    for (let i = 0; i < 5; i++) block(i % 2 ? ash : stone, side * .99, .69, 2.374 + (i % 2) * .013, .24, .38, .067);
  }
  for (let i = 0; i < 10; i++) {
    const y = (i + 1) * .117;
    block(i % 2 ? pale : ash, 0, y / 2, 3.47 - i * .146, 1.38 * stairScale, y, .155);
  }
  // Carved lintel and side panels catch the light without a texture.
  block(shadow, 0, 3.12, 1.698, 1.47, .31, .18);
  mesh(round, pale, 0, 3.18, 1.817, .31, .17, .12, root);
  for (const side of [-1, 1]) {
    mesh(round, shadow, .112 * side, 3.2, 1.926, .058, .044, .026, root);
    block(pale, side * .41, 3.12, 1.813, .25, .14, .14).rotation.z = side * .28;
  }
  for (let side = 0; side < 4; side++) {
    const facade = addGroup(THREE, root, 'Carved stone panels', 0, 0, 0, side * Math.PI / 2);
    if (carved) {
      // Repeating lotus-like reliefs on the plinth and above the wall niches.
      for (const [y, z, width, count] of [[.72, 2.37, 4.34, 13], [3.72, 1.69, 3.16, 11]]) {
        block(shadow, 0, y, z, width, .18, .05, facade);
        for (let i = 0; i < count; i++) {
          const x = (i - (count - 1) / 2) * width / count;
          block(i % 2 ? ash : pale, x, y, z + .034, .108, .108, .045, facade).rotation.z = Math.PI / 4;
          block(pale, x + .116, y, z + .031, .06, .03, .04, facade);
        }
      }
    }
    for (const px of [-1.045, 0, 1.045]) {
      if (side === 0 && px === 0) continue;
      block(shadow, px, 2.23, 1.651, .67, 1.43, .14, facade);
      block(ash, px, 2.18, 1.731, .42, .92, .048, facade);
      for (const dx of [-.284, .284]) block(pale, px + dx, 2.23, 1.748, .085, 1.37, .085, facade);
      mesh(round, pale, px, 2.51, 1.777, .08, .091, .048, facade);
      mesh(round, pale, px, 2.29, 1.779, .103, .163, .049, facade);
      for (let i = 0; i < 4; i++) {
        const petal = block(pale, px + (i % 2 ? .128 : -.128), 1.86 + .085 * Math.floor(i / 2), 1.775, .106, .044, .045, facade);
        petal.rotation.z = i % 2 ? -.5 : .5;
      }
      block(pale, px, 1.546, 1.749, .64, .113, .09, facade);
      block(pale, px, 2.915, 1.749, .64, .117, .09, facade);
    }
  }
  const finial = (px, y, pz, width) => {
    block(ash, px, y + width * .11, pz, width, width * .22, width);
    mesh(new THREE.CylinderGeometry(width * .31, width * .42, width * .39, 8), pale, px, y + width * .36, pz, 1, 1, 1, root);
    mesh(new THREE.ConeGeometry(width * .34, width * .64, 8), ash, px, y + width * .85, pz, 1, 1, 1, root);
  };
  for (let i = 0; i < 5; i++) {
    const width = 3.22 - i * .51, y = 3.97 + i * .54;
    block(stone, 0, y + .245, 0, width * .87, .49, width * .87);
    block(ash, 0, y + .064, 0, width, .128, width);
    block(pale, 0, y + .44, 0, width * .93, .068, width * .93);
    if (carved) {
      for (let side = 0; side < 4; side++) {
        const cornice = addGroup(THREE, root, 'Roof tier ornament', 0, y, 0, side * Math.PI / 2);
        block(shadow, 0, .25, width * .44, width * .65, .21, .055, cornice);
        for (const x of [-.22, 0, .22]) {
          block(ash, x * width, .25, width * .45, .17, .29, .12, cornice);
          block(pale, x * width, .4, width * .45, .13, .13, .12, cornice).rotation.z = Math.PI / 4;
        }
      }
    }
    for (const px of [-1, 1]) for (const pz of [-1, 1]) finial(px * width * .385, y + .12, pz * width * .385, .49 - i * .047);
  }
  finial(0, 6.62, 0, .88);
  mesh(new THREE.ConeGeometry(.22, .76, 8), pale, 0, 7.77, 0, 1, 1, 1, root);
  return root;
}

export function createPendopo(THREE, scene, kit, x, z) {
  const hall = addGroup(THREE, scene, 'Timber pendopo', x, 0, z);
  const { matte, mesh, box } = kit;
  const brick = matte(0xa8694a), timber = matte(0x674737), gold = matte(0xc09353);
  mesh(box, brick, 0, .16, 0, 5.45, .32, 3.62, hall);
  for (const px of [-2.29, 0, 2.29]) for (const pz of [-1.39, 1.39]) {
    mesh(box, timber, px, 1.57, pz, .1, 2.59, .13, hall);
    for (const y of [.39, 2.68]) mesh(box, gold, px, y, pz, .21, .14, .23, hall);
  }
  const roof = matte(0x985340), tile = matte(0xb37051);
  for (const [width, depth, height, y] of [[6.06,4.24,.77,3.12],[4.19,3.04,.96,3.88]]) {
    const shape = new THREE.CylinderGeometry(.49, 1, height, 4, 1);
    shape.rotateY(Math.PI / 4);
    mesh(shape, roof, 0, y, 0, width / Math.SQRT2, 1, depth / Math.SQRT2, hall);
    mesh(box, tile, 0, y - height / 2, 0, width, .083, depth, hall);
  }
  mesh(box, timber, 0, 4.365, 0, 2.05, .102, 1.44, hall);
  return hall;
}

export function createUnfinishedStone(THREE, scene, kit) {
  const { mesh, matte, box } = kit;
  const block = addGroup(THREE,scene,'Unfinished temple stone',3.37,.16,-.41);
  mesh(box,matte(0x837f87),0,0,0,.73,.31,.64,block);
  mesh(box,matte(0x99929a),0,.168,0,.67,.049,.56,block);
  return block;
}
