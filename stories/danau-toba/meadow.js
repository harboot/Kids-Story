import { addGroup } from '../../core/geometry.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { grassBlade } from './river-terrain.js';

// Scene 4: a sunny path through tall alang-alang grass with one big banyan tree
// (thick trunk, hanging aerial roots, a wide canopy). Rice terraces and the hills
// show only far away.
export const BANYAN = Object.freeze({ x: -.3, z: -1.9, trunk: .62, canopy: 3.4 });
export const SEAT = Object.freeze({ x: .35, z: -.55, yaw: .15 });
export const MEADOW_PATH = Object.freeze([[6.2, 0, 2.4], [3.6, 0, 1.2], [1.6, 0, .1], [SEAT.x, 0, SEAT.z]]);

/** The camera clears the banyan trunk and its low roots. */
export const meadowGround = (x, z) => (Math.hypot(x - BANYAN.x, z - BANYAN.z) < BANYAN.trunk + .9 ? 4.6 : 0);

export function createMeadow(THREE, scene, kit) {
  const { mesh, round, box, facet, matte } = kit;
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xa9d8ef, fog: [24, 70], fogColor: 0xc6e2e8,
    hemisphere: [0xfff6d8, 0x8f9a55, 1.6],
    sun: { color: 0xfff0c8, intensity: 2.25, position: [3, 15, 6] },
  });
  mesh(new THREE.CylinderGeometry(50, 50, .2, 40), matte(0x9fa65a), 0, -.1, 0, 1, 1, 1).name = 'Meadow ground';
  // The worn path.
  const dirt = matte(0xc0a473);
  for (let i = 0; i < 16; i++) {
    const t = i / 15, x = 9 - t * 9.2, z = 3.6 - t * 4.1 + .4 * Math.sin(t * 5);
    mesh(box, dirt, x, .012, z, 1.1, .02, .9).rotation.y = .5 + .3 * Math.sin(t * 4);
  }
  for (let i = 0; i < 10; i++) {
    const t = i / 9;
    mesh(box, dirt, -t * 9, .012, -.6 - t * 3.2, 1, .02, .85).rotation.y = .35;
  }

  // The banyan.
  const tree = addGroup(THREE, scene, 'Banyan tree', BANYAN.x, 0, BANYAN.z);
  const bark = [0x7a6249, 0x6a5440, 0x8a7055].map(matte);
  mesh(new THREE.CylinderGeometry(BANYAN.trunk * .8, BANYAN.trunk * 1.25, 3.2, 9), bark[0], 0, 1.6, 0, 1, 1, 1, tree);
  for (let i = 0; i < 7; i++) {
    const angle = i * Math.PI * 2 / 7 + .3;
    const buttress = mesh(box, bark[i % 3], Math.cos(angle) * .7, .28, Math.sin(angle) * .7, .26, .56, 1.0, tree);
    buttress.rotation.y = -angle;
    buttress.rotation.x = .5;
  }
  for (let i = 0; i < 5; i++) {
    const angle = i * 1.25 + .4;
    const branch = mesh(box, bark[(i + 1) % 3], Math.cos(angle) * 1.2, 3.25, Math.sin(angle) * 1.2, .22, .22, 2.6, tree);
    branch.rotation.y = -angle + Math.PI / 2;
    branch.rotation.x = -.25;
  }
  const canopy = [0x3f6b3a, 0x4a7a40, 0x5a8a48, 0x2f5a33].map(matte);
  for (let i = 0; i < 11; i++) {
    const angle = i * 2.4, radius = i ? 1.4 + (i % 3) * .75 : 0;
    mesh(round, canopy[i % 4], Math.cos(angle) * radius, 4.1 + (i % 2) * .55, Math.sin(angle) * radius, 1.6, .95, 1.5, tree);
  }
  const rootMaterial = matte(0x8d7a5f);
  for (let i = 0; i < 16; i++) {
    const angle = i * 2.2, radius = 1.3 + (i % 4) * .55, length = 1.6 + (i % 3) * .5;
    mesh(box, rootMaterial, Math.cos(angle) * radius, 3.6 - length / 2, Math.sin(angle) * radius, .035, length, .035, tree);
  }
  // A smooth root and a flat stone make a seat in the shade.
  mesh(round, matte(0x9a968a), SEAT.x - .02, .14, SEAT.z - .18, .42, .2, .36);

  // Tall alang-alang grass round the clearing.
  const blade = grassBlade(THREE);
  const grass = [0xb9b56a, 0xa3a85a, 0xc8bf78, 0x8f9a4e].map(color => new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }));
  for (let i = 0; i < 150; i++) {
    const angle = i * 2.39996, radius = 4.2 + (i * 37 % 100) / 100 * 9;
    const x = Math.cos(angle) * radius, z = Math.sin(angle) * radius - .5;
    if (Math.abs(z - (3.6 - (9 - x) / 9.2 * 4.1)) < .9 && x > 0) continue;
    for (let j = 0; j < 3; j++) mesh(blade, grass[(i + j) % 4], x + j * .09, 0, z + (j % 2) * .07, .16, .7 + (i + j) % 4 * .18, .2).rotation.y = i + j * 2;
    if (i % 7 === 0) mesh(round, matte(0xf4efe0), x, .95, z, .08, .14, .08);
  }
  for (let i = 0; i < 40; i++) {
    const angle = i * 2.4, radius = 1.6 + (i * 13 % 10) * .25;
    mesh(blade, grass[i % 4], Math.cos(angle) * radius + .3, 0, Math.sin(angle) * radius - .5, .1, .32 + (i % 3) * .08, .14).rotation.y = i;
  }
  // Far terraces and hills.
  const field = [0x7aa457, 0x93b866, 0x6c9850].map(matte);
  for (let i = 0; i < 6; i++) mesh(box, field[i % 3], -10 + i * 1.1, .25 + i * .5, -22 - i * 1.6, 12, .5, 2.2);
  for (let i = 0; i < 6; i++) mesh(box, field[(i + 1) % 3], 14 + i * .5, .25 + i * .45, -16 - i * 1.5, 9, .5, 2);
  for (let i = 0; i < 9; i++) mesh(round, matte(i % 2 ? 0x7f9c8a : 0x8aa595), -42 + i * 11, -.1, -38 - i % 3 * 4, 12, 9 + i % 4 * 2.5, 11);
  for (let i = 0; i < 6; i++) mesh(round, matte(i % 2 ? 0x86a28f : 0x93ac9b), -30 + i * 13, -.1, 34 + i % 2 * 4, 11, 7 + i % 3 * 2, 10);
  const trunk = matte(0x75543b), leaves = [0x537e42, 0x6c964b].map(matte);
  for (let i = 0; i < 10; i++) {
    const angle = i * .63 + 1, radius = 15 + (i % 3) * 2.5;
    const x = Math.cos(angle) * radius, z = Math.sin(angle) * radius;
    mesh(box, trunk, x, 1.1, z, .25, 2.2, .24);
    mesh(round, leaves[i % 2], x, 2.6, z, 1.2, 1.3, 1.1);
  }
  return lights;
}

/** A little bird that hops along a low banyan root and chirps. */
export function createBanyanBird(THREE, scene, kit) {
  const { mesh, round, facet, matte } = kit;
  const perch = addGroup(THREE, scene, 'Banyan bird perch', BANYAN.x + 1.15, 1.25, BANYAN.z + .8);
  mesh(kit.box, matte(0x8d7a5f), 0, -.03, 0, .9, .05, .05, perch);
  const bird = addGroup(THREE, perch, 'Banyan bird');
  mesh(round, matte(0xd7863e), 0, .08, 0, .09, .08, .13, bird);
  mesh(round, matte(0x5a4a3a), 0, .16, .07, .065, .06, .06, bird);
  mesh(facet, matte(0xf0c04a), 0, .155, .14, .02, .02, .05, bird);
  const tail = mesh(facet, matte(0x5a4a3a), 0, .1, -.15, .05, .03, .1, bird);
  tail.name = 'Banyan bird tail';
  return { perch, bird, tail };
}
