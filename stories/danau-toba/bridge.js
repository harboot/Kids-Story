import { addGroup } from '../../core/geometry.js';
import { riverCenter } from './valley.js';

// The bamboo footbridge over the valley river (Scenes 8 and 9).
const bridgeZ = -3.59, bridgeX = riverCenter(bridgeZ);
export const BRIDGE = Object.freeze({ x: bridgeX, z: bridgeZ });

export function bridgeDeck(x, z) {
  if (Math.abs(z - bridgeZ) > .63) return 0;
  return .205 * Math.max(0, Math.min(1, (2.55 - Math.abs(x - bridgeX)) / .59));
}

export function buildBridge(THREE, scene, { mesh, box, matte }) {
  const bridge = addGroup(THREE, scene, 'Bamboo crossing', bridgeX, 0, bridgeZ);
  const cane = [0x9b9456, 0xb3a967, 0xa29c65].map(matte);
  const knots = matte(0xbca674), wood = matte(0x78684a), rope = matte(0xcdb787);
  const slat = new THREE.CylinderGeometry(.075, .08, 1.16, 9);
  const joint = new THREE.TorusGeometry(.078, .009, 4, 9);
  for (const z of [-.47, .47]) {
    mesh(box, wood, 0, .098, z, 4.45, .125, .11, bridge);
    for (const side of [-1, 1]) {
      mesh(new THREE.CylinderGeometry(.061, .069, .99, 9), cane[1], side * 1.76, .30, z * 1.27, 1, 1, 1, bridge);
      mesh(new THREE.TorusGeometry(.064, .013, 4, 10), rope, side * 1.76, .697, z * 1.27,
        1, 1, 1, bridge).rotation.x = Math.PI / 2;
      for (let i = 0; i < 4; i++) {
        mesh(box, rope, side * (.24 + i * .49), .67 + i * .021, z * 1.27, .53, .023, .024, bridge).rotation.z = side * .079;
      }
    }
  }
  for (let i = -12; i <= 12; i++) {
    const x = i * .177, y = .131 - Math.max(0, Math.abs(i) - 10) * .021;
    mesh(slat, cane[(i + 12) % cane.length], x, y, 0, 1, 1, 1, bridge).rotation.x = Math.PI / 2;
    for (const side of [-1, 1]) {
      const binding = mesh(joint, i % 2 ? rope : knots, x, y, side * (.36 + .045 * (Math.abs(i) % 3)), 1, 1, 1, bridge);
      binding.rotation.z = .10 * side;
    }
  }
  return bridge;
}
