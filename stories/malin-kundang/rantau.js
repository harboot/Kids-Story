import { addGroup } from '../../core/geometry.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';

// The faraway port town (scene 4): a stone quay in golden afternoon light, plastered
// warehouses with red tiled roofs, market stalls and strings of lanterns. Nothing here
// looks like Malin's village (no gonjong roofs, no palms by the houses).
export const QUAY_EDGE = 2.1;
export const SHIP_BERTH = Object.freeze([0, 0, 4.45]);
const WAREHOUSES = [
  [-8.6, -7.2, 4.2, 3, 3.6], [-3.4, -7.8, 4.8, 3.2, 4.2], [2.2, -7.4, 4, 3, 3.4], [7.6, -7.9, 4.6, 3.4, 4.4],
  [-13.4, -5.6, 4, 3, 3.2], [12.8, -5.4, 4.2, 3, 3.6], [-6, -12.4, 5, 3.6, 4.8], [5.4, -12.8, 5.2, 3.8, 5.2],
];
export const STALLS = Object.freeze([[-4.6, -3.3, 0xc4543f], [-2.4, -3.5, 0x3f7f9c], [4.4, -3.4, 0xd9a13f], [6.6, -3.2, 0x7c5a9e]]);

/** The highest point the camera must clear at (x, z) in the port. */
export function rantauGround(x, z) {
  if (Math.abs(x - SHIP_BERTH[0]) < 6.8 && z > QUAY_EDGE && z < SHIP_BERTH[2] + 2.4) return 9.3;
  for (const [cx, cz, w, d, h] of WAREHOUSES) if (Math.abs(x - cx) < w / 2 + .6 && Math.abs(z - cz) < d / 2 + .6) return h + 1.9;
  for (const [sx, sz] of STALLS) if (Math.abs(x - sx) < 1.3 && Math.abs(z - sz) < 1) return 2.6;
  return z > QUAY_EDGE ? -.13 : .1;
}

function createWarehouse(THREE, scene, kit, [x, z, w, d, h], i) {
  const { mesh, matte, box } = kit;
  const house = addGroup(THREE, scene, 'Port warehouse', x, 0, z);
  const wall = matte(i % 2 ? 0xe8dcc3 : 0xdcc9a8), timber = matte(0x6b4b37), tile = matte(i % 3 ? 0xb5523a : 0xa2482f);
  mesh(box, wall, 0, h / 2, 0, w, h, d, house);
  mesh(box, timber, 0, .2, d / 2 + .02, w + .05, .4, .05, house);
  for (const side of [-1, 1]) mesh(box, timber, side * (w / 2 - .1), h / 2, d / 2 + .03, .16, h, .06, house);
  mesh(box, matte(0x5a3c2e), 0, 1.05, d / 2 + .04, 1.2, 2.1, .05, house);
  for (const wx of [-w / 3.2, w / 3.2]) {
    mesh(box, matte(0x4f3a33), wx, h - 1, d / 2 + .04, .62, .7, .04, house);
    mesh(box, matte(0x3f7f9c), wx, h - 1, d / 2 + .06, .7, .1, .04, house);
  }
  // Hipped tile roof: two slopes and two end triangles.
  const pitch = .62, half = d / 2 + .4, slope = half / Math.cos(pitch);
  for (const side of [-1, 1]) {
    const roof = mesh(box, tile, 0, h + Math.sin(pitch) * slope / 2, side * half / 2, w + .5, .14, slope, house);
    roof.rotation.x = side * pitch;
  }
  const ridgeY = h + Math.tan(pitch) * half;
  mesh(box, matte(0x7a3426), 0, ridgeY, 0, w + .3, .14, .2, house);
  const gable = new THREE.Shape().moveTo(-half, 0).lineTo(half, 0).lineTo(0, ridgeY - h).closePath();
  for (const side of [-1, 1]) {
    const end = mesh(new THREE.ShapeGeometry(gable), tile, side * (w / 2 + .24), h, 0, 1, 1, 1, house);
    end.rotation.y = side * Math.PI / 2;
  }
}

function createStall(THREE, scene, kit, [x, z, color], i) {
  const { mesh, matte, box, round } = kit;
  const stall = addGroup(THREE, scene, 'Market stall', x, 0, z, i % 2 ? .1 : -.1);
  const post = matte(0x7a5a40);
  for (const px of [-.95, .95]) for (const pz of [-.6, .6]) mesh(box, post, px, 1.05, pz, .08, 2.1, .08, stall);
  mesh(box, matte(0xa5794f), 0, .78, .1, 2, .1, 1.1, stall);
  const canopy = addGroup(THREE, stall, 'Stall canopy', 0, 2.15, 0);
  const cloth = new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, flatShading: true });
  for (const side of [-1, 1]) mesh(box, cloth, 0, .12, side * .34, 2.2, .04, .74, canopy).rotation.x = side * .32;
  for (let k = 0; k < 4; k++) mesh(round, matte([0xd98c3a, 0x9d3d2f, 0xe5c062, 0x6e8b3d][(k + i) % 4]), -.6 + k * .4, .92, .2, .16, .1, .16, stall);
  return { stall, canopy };
}

export function createRantauSet(THREE, scene, kit) {
  const { mesh, matte, box, round, facet } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0xf2cf9c, fog: [24, 80], fogColor: 0xefd3a8,
    hemisphere: [0xffe7c4, 0xa48d6c, 1.7],
    sun: { color: 0xffc27a, intensity: 2, position: [-9, 6, 5] },
  });
  // Stone quay paved in two tones, its edge, the harbour water and a far breakwater.
  mesh(box, matte(0xc9b293), 0, -.3, -20 + QUAY_EDGE / 2, 120, .6, 40 + QUAY_EDGE);
  const pave = [0xbea887, 0xd2bc9b].map(matte);
  for (let i = -9; i <= 9; i++) for (let j = 0; j < 4; j++) {
    if ((i + j) % 2) mesh(box, pave[j % 2], i * 1.2, .005, QUAY_EDGE - .6 - j * 1.2, 1.18, .01, 1.18);
  }
  mesh(box, matte(0x8f7d66), 0, -.25, QUAY_EDGE, 120, .62, .3);
  for (let i = -12; i <= 12; i++) mesh(box, matte(0x5f4b3c), i * 2.2, .25, QUAY_EDGE - .1, .22, .5, .22);
  mesh(box, matte(0x3f8a9a), 0, -.23, QUAY_EDGE + 50, 160, .2, 100);
  const wall = addGroup(THREE, scene, 'Harbour breakwater');
  for (let i = 0; i < 14; i++) mesh(facet, matte(i % 2 ? 0x8a8478 : 0x9a9386), -26 + i * 4, .1, 24 + Math.sin(i) * 1.5, 2.6, 1, 1.6, wall);
  mesh(new THREE.CylinderGeometry(.6, .9, 4.5, 8), matte(0xe8dcc3), 26, 2.2, 23, 1, 1, 1, wall);
  mesh(new THREE.CylinderGeometry(.9, .6, .8, 8), matte(0xb5523a), 26, 4.8, 23, 1, 1, 1, wall);
  // Distant ships at anchor and hills behind the town.
  for (const [x, z, s] of [[-18, 15, 1], [15, 17, .8], [-6, 30, .9]]) {
    const far = addGroup(THREE, scene, 'Ship at anchor', x, 0, z);
    far.scale.setScalar(s);
    mesh(round, matte(0x6b4430), 0, .2, 0, 2.6, .5, .7, far);
    mesh(new THREE.CylinderGeometry(.05, .08, 4, 6), matte(0x4a3329), 0, 2.2, 0, 1, 1, 1, far);
    mesh(box, matte(0xf1dcb5), -.6, 2.6, 0, 1.4, 2.2, .04, far);
  }
  for (const [x, z, w, h] of [[-34, -34, 18, 10], [-10, -38, 20, 13], [16, -36, 18, 11], [40, -32, 16, 9]]) {
    mesh(round, matte(0xb59a7f), x, -.4, z, w, h, w * .6);
  }
  WAREHOUSES.forEach((spec, i) => createWarehouse(THREE, scene, kit, spec, i));
  const stalls = STALLS.map((spec, i) => createStall(THREE, scene, kit, spec, i));
  // Rope bollards and barrels along the quay.
  for (const x of [-6.2, -3.4, 3.8, 6.4]) {
    mesh(new THREE.CylinderGeometry(.15, .2, .5, 8), matte(0x4c3f38), x, .25, QUAY_EDGE - .35, 1, 1, 1);
  }
  for (const [x, z] of [[-6.8, -1.2], [-7.3, -.6], [7.8, -1.6], [8.4, -.9], [8, -2.2]]) {
    mesh(new THREE.CylinderGeometry(.3, .27, .7, 10), matte(0x8c6242), x, .35, z, 1, 1, 1);
  }
  return { stalls };
}
