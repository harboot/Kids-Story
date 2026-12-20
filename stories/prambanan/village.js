import { addGroup } from '../../core/geometry.js';

export function createWoodenHouse(THREE, scene, kit, x, z, scale, yaw, variant) {
  const house = addGroup(THREE, scene, 'Wooden village house', x, 0, z, yaw);
  house.scale.setScalar(scale);
  const { mesh, box, matte } = kit;
  const wood = [0xb38965, 0x9d6950, 0xc49769].map(matte);
  const beam = matte(0x654936), tile = matte(variant ? 0x985541 : 0xae6a47);
  const seam = matte(0x895339), shade = matte(0x514039);
  mesh(box, beam, 0, .16, 0, 3.1, .32, 2.14, house);
  mesh(box, wood[variant], 0, .98, 0, 3, 1.44, 2, house);
  for (let i = -5; i <= 5; i++) {
    mesh(box, wood[(i + 6) % 3], i * .265, .98, 1.011, .25, 1.41, .037, house);
  }
  for (const px of [-1.44, 1.44]) for (const pz of [-1.02, 1.02]) {
    mesh(box, beam, px, .92, pz, .13, 1.68, .12, house);
  }
  mesh(box, shade, 0, .91, 1.038, .53, 1.17, .038, house);
  for (const px of [-.96,.96]) {
    mesh(box, beam, px, 1.145, 1.042, .57, .53, .056, house);
    for (const offset of [-.147,.147]) mesh(box, wood[0], px + offset, 1.145, 1.078, .24, .453, .028, house);
  }
  for (const [y,z,w] of [[.153,1.19,.82],[.072,1.43,.96]]) mesh(box, wood[0], 0, y, z, w, y * 2, .30, house);
  const gable = new THREE.Shape().moveTo(-1.48,1.7).lineTo(1.48,1.7).lineTo(0,2.65).closePath();
  const shape = new THREE.ShapeGeometry(gable);
  mesh(shape, wood[0], 0, 0, 1.005, 1, 1, 1, house);
  mesh(shape, wood[0], 0, 0, -1.005, 1, 1, 1, house).rotation.y = Math.PI;
  for (const side of [-1,1]) {
    const roof = addGroup(THREE, house, 'Tiled village roof', .84 * side, 2.18, 0);
    roof.rotation.z = -.58 * side;
    mesh(box, tile, 0,0,0,2.06,.13,2.56,roof);
    for (let i = 0; i < 7; i++) mesh(box, seam, -.87 + i * .283, .076, 0, .038,.031,2.58,roof);
    for (const z of [-1.27,1.27]) mesh(box, beam, 0, -.034,z, 2.07,.092,.104,roof);
  }
  mesh(box, seam, 0, 2.744, 0, .139, .102, 2.62, house);
  return house;
}

export function addForest(THREE, scene, kit) {
  const forest = addGroup(THREE, scene, 'Forest around the village');
  const { mesh, matte, round, facet } = kit;
  const trunk = new THREE.CylinderGeometry(.085,.19,1,7);
  const bark = matte(0x66533c), greens = [0x567548,0x64864c,0x4d704b,0x7c9256].map(matte);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 14; i++) {
    const x = -26 + 4.02*i + 1.23*Math.sin(i*2.17+row);
    const z = -15.5 - row*4.1 + .78*Math.sin(i*1.78);
    const h = 3.2 + (i*7 % 9)*.24 + row*.16;
    mesh(trunk,bark,x,h*.47,z,1,h,1,forest);
    for (let j = 0; j < 3; j++) {
      const a = j * 2.1 + i;
      mesh(j === 1 ? facet : round,greens[(i+j+row)%4],x+.82*Math.cos(a),h+j*.37,z+.84*Math.sin(a),
        1.42+.13*(i%4),1.01+.13*j,1.53,forest);
    }
  }
  return forest;
}

export function addVillageGarden(THREE, scene, kit) {
  const beds = addGroup(THREE, scene, 'Village shrubs and wildflowers');
  const { mesh, round, facet, matte } = kit;
  const leaves = [0x658048, 0x849952, 0x567646].map(matte);
  const petals = [0xd889a2, 0xf3d188, 0xf2e6c4, 0xa28dc1].map(matte);
  const gold = matte(0xe0a85a);
  const edges = [[-5.3,3.7],[-6.45,2.23],[-7.1,-.3],[-3.8,-2.43],[-7.65,-5.75],
    [-2.45,-7.75],[-7.7,-8],[-11,-4.8],[-13.3,-3.2],[-12.1,1.05],[-10.1,5.4],
    [2.52,-2.63],[3.14,5.55],[4.43,6.5],[5.61,-7.8],[8.8,-8.72],[12.55,-7],[-.8,-6.45]];
  edges.forEach(([x,z], i) => {
    for (let j = 0; j < 3; j++) {
      mesh(round, leaves[(j+i)%3], x + (j-1)*.38,.21+.075*j,z + Math.sin(i+j)*.28,.42,.28+j*.04,.37,beds);
    }
    for (let j = 0; j < 7; j++) {
      const a = j * 2.4, h = .11 + .048 * (j % 4);
      const px = x + .59 * Math.cos(a), pz = z + .61 * Math.sin(a);
      mesh(facet, leaves[0], px,h*.55,pz,.022,h,.025,beds);
      for (let k = 0; k < 4; k++) {
        const angle = k * Math.PI / 2;
        mesh(round, petals[(i+j)%4], px+.041*Math.cos(angle),h+.04,pz+.041*Math.sin(angle),.046,.029,.046,beds);
      }
      mesh(round,gold,px,h+.057,pz,.03,.024,.03,beds);
    }
  });
}

export const riceYard = { x: -8, z: 4.65 };
export const riceYardHouse = [-9.1, -2.71, 1.1, .18, 0];

export function createRiceYard(THREE, scene, kit) {
  const { mesh, matte, box, round, facet } = kit;
  // The packed earth of the yard is painted in the scene's floor (dawnTint).
  const wood = matte(0x966746), rim = matte(0xb28a60), shade = matte(0x5d4340);
  const trough = addGroup(THREE,scene,'Wooden lesung',riceYard.x,0,riceYard.z);
  mesh(box,wood,0,.24,0,2.83,.43,.72,trough);
  mesh(box,shade,0,.466,0,2.57,.033,.48,trough);
  for (const side of [-1,1]) {
    mesh(box,rim,0,.51,side*.312,2.88,.15,.133,trough);
    mesh(box,rim,side*1.31,.51,0,.304,.15,.731,trough);
    mesh(box,wood,side*.96,.087,0,.24,.171,.87,trough);
  }
  const grain = matte(0xf0cd84);
  for (let i=0;i<30;i++) {
    mesh(facet,grain,1.1*Math.sin(i*1.92),.495 + (i%3)*.013,.213*Math.cos(i*1.38),.051,.022,.036,trough);
  }
  const pestles = [-.75,.75].map(x => {
    const root = addGroup(THREE,trough,'Rice pestle',x,.83,0);
    mesh(new THREE.CylinderGeometry(.048,.062,1.07,8),wood,0,.15,0,1,1,1,root);
    mesh(round,rim,0,.685,0,.053,.067,.059,root);
    return root;
  });

  return { trough, pestles };
}
