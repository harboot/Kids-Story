import { addGroup } from '../../core/geometry.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createShoreWaves } from './shore-waves.js';
import { createGadang } from './village.js';

const shore = x => 1.51 + .38 * Math.sin(x * .34);
const buildings = [
  [-3.65, -9, 1.48], [-9.15, -5.9, .94, true],
  [5.6, -9.8, 1.12], [-12.6, -11, 1.12],
  [13.1, -11.4, 1.06], [.25, -17.2, 1.12],
  [-8.65, -18.2, 1.06], [10.5, -19.3, 1.18],
];
const backdrop = [
  [-43, -44, 12, 10], [-25, -42, 15, 14], [-5, -48, 16, 16], [15, -46, 15, 13], [38, -48, 20, 17],
  [-36, -30, 11, 6.7], [-19, -32, 12, 8.6], [3, -34, 16, 8], [25, -32, 14, 9.4], [42, -33, 12, 7.7],
];

export function coastGround(x, z) {
  for (const [cx, cz, scale, granary] of buildings) {
    if (Math.abs(x - cx) < (granary ? 1.45 : 3.6) * scale && Math.abs(z - cz) < 2.1 * scale) {
      return (granary ? 4.27 : 5.32) * scale;
    }
  }
  return .22;
}

export function createCoast(THREE, scene, kit, { jettyPlanks = 13, jetty = true, village = true } = {}) {
  const { mesh, matte, box, round, facet } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0xb8dfed, fog: [23, 76], fogColor: 0xc6e3e7,
    hemisphere: [0xfff1d2, 0xa4ac83, 1.73],
    sun: { color: 0xffe2b4, intensity: 1.9, position: [5, 10, 6] },
  });
  const land = new THREE.Shape().moveTo(-58, -56).lineTo(58, -56);
  for (let x = 58; x >= -58; x--) land.lineTo(x, shore(x));
  land.closePath();
  const landGeo = new THREE.ShapeGeometry(land).rotateX(Math.PI / 2);
  // ShapeGeometry lies in XY. Put the positive shape Y toward the sea (+Z).
  const sand = new THREE.MeshLambertMaterial({ color: 0xdcc290, side: THREE.DoubleSide });
  mesh(landGeo, sand, 0, 0, 0, 1, 1, 1);
  mesh(box, matte(0x4b9eab), 0, -.23, 9, 120, .2, 100);
  const mountains = addGroup(THREE, scene, 'Distant coastal mountains');
  for (const [x, z, width, height] of backdrop) {
    mesh(round, matte(z < -38 ? 0x819ba5 : 0x78979a), x, -.45, z, width, height, width * .67, mountains);
    mesh(facet, matte(z < -38 ? 0x8ba0a9 : 0x819da0), x - width * .24, -.5, z + 2, width * .72, height * .77, width * .45, mountains);
  }
  const shoreWaves = createShoreWaves(THREE, scene, shore);

  if (village) for (const building of buildings) createGadang(THREE, scene, kit, ...building);
  const wood = [0x97674a, 0xb18358, 0x895943].map(matte);
  const dock = addGroup(THREE, scene, 'Timber jetty');
  dock.visible = jetty;
  if (jetty) for (let i = 0; i < jettyPlanks; i++) mesh(box, wood[i % 3], .68, .144, 1.47 + i * .198, 1.4, .15, .189, dock);
  if (jetty) for (const x of [.08, 1.27]) for (const z of [1.5, 2.66, 3.83]) {
    mesh(box, wood[2], x, .10, z, .13, .54, .13, dock);
  }

  for (const [x, z, h] of [[-13.4, -4.1, 4.6], [-9.45, -4.3, 4.8], [-7.7, -9.7, 5.7], [1.64, -5.8, 4.9],
    [7.5, -4.3, 4.5], [10.25, -3.55, 4.25], [14.8, -5.15, 5.4], [-17.2, -9.3, 5.3],
    [-4.7, -17, 5.8], [4.2, -17.1, 5.2], [15.9, -13.4, 5.8], [19.8, -9.3, 4.75]]) {
    const palm = addGroup(THREE, scene, 'Coconut palm', x, 0, z);
    mesh(new THREE.CylinderGeometry(.11, .18, h, 8), wood[0], 0, h * .49, 0, 1, 1, 1, palm).rotation.z = -.085;
    for (let i = 0; i < 7; i++) {
      const frond = addGroup(THREE, palm, 'Palm frond', .15, h, 0, i * .897);
      mesh(facet, matte(i % 2 ? 0x678e48 : 0x7b9f4e), .72, -.04, 0, .94, .103, .215, frond).rotation.z = -.22;
    }
    mesh(round, matte(0x77613d), .15, h - .2, 0, .23, .21, .22, palm);
  }
  const grove = addGroup(THREE, scene, 'Village shade trees');
  const foliage = [0x507754, 0x658949, 0x799650].map(matte);
  for (const [x, z, h] of [[-15,-8,3.7],[-11,-11,4.2],[-5.8,-10.2,3.4],[-.7,-8.6,4.1],
    [4.7,-10,3.8],[8.4,-10.9,4.4],[17.2,-8.8,4.3],[-14.2,-16,4.1],[2.9,-21,4.7],[13.8,-19.3,4.8]]) {
    mesh(new THREE.CylinderGeometry(.12, .25, h, 7), wood[2], x, h * .49, z, 1, 1, 1, grove);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      mesh(round, foliage[i % 3], x + .77 * Math.cos(a), h - .25 + i * .22, z + .78 * Math.sin(a),
        1.21, 1.11 + .06 * i, 1.18, grove);
    }
  }
  return shoreWaves;
}
