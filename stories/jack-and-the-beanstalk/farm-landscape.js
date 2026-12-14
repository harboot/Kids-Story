import { seededRandom } from '../../core/random.js';

export function addFarmLandscape(THREE, kit, scenery, layout, pathCenter) {
  const { mesh, matte, facet, round } = kit;
  const random = seededRandom(317);
  const mountain = new THREE.ConeGeometry(1, 1, 6);
  const rock = [0x80939d, 0x74868d, 0x7f8eaa, 0xa191a2].map(matte);
  for (let i = 0; i < 15; i++) {
    const angle = i * Math.PI * 2 / 15 + (random() - .5) * .12;
    const distance = 34 + random() * 6, height = 12 + random() * 13;
    const peak = mesh(mountain, rock[i % rock.length], Math.cos(angle) * distance, height / 2 - 1,
      Math.sin(angle) * distance, 8 + random() * 7, height, 7 + random() * 5, scenery);
    peak.rotation.y = random() * Math.PI;
  }

  const trunk = new THREE.CylinderGeometry(.084, .17, 1.72, 7), bark = matte(0x856043);
  const leaves = [0x779b48, 0x5e8b50, 0x9eaf55].map(matte);
  for (const [x, z, scale] of [[-8, -6, 1.3], [-10, 2.9, 1.36], [-6.9, 6.8, .95], [-11, 8, 1.06],
    [-1.3, -8.2, .88], [3, -9.2, 1.15], [5.2, -7.5, .82], [9.4, -6.4, 1.34],
    [9.7, 2.7, .95], [7.7, 6.7, .9], [10.1, 8.3, 1.12], [-1.9, 9, .8]]) {
    const tree = new THREE.Group();
    tree.name = 'Orchard perimeter tree';
    tree.position.set(x, 0, z);
    tree.scale.setScalar(scale);
    scenery.add(tree);
    mesh(trunk, bark, 0, .85, 0, 1, 1, 1, tree);
    for (let i = 0; i < 5; i++) {
      const a = i * 2.38;
      mesh(round, leaves[i % leaves.length], .43 * Math.sin(a), 1.62 + .19 * i, .44 * Math.cos(a),
        .64, .67, .64, tree);
    }
  }

  // Instance blades and blooms to keep the extra ground cover in a few draw calls.
  const blockers = Object.values(layout).filter(item => item && Number.isFinite(item.x));
  const plantable = (x, z) => {
    if (z > .08 && Math.abs(x - pathCenter(z)) < 1.8) return false;
    if (Math.abs(x - layout.cottage.x) < 2.29 && Math.abs(z - layout.cottage.z) < 1.87) return false;
    if (Math.abs(x - layout.shed.x) < 1.2 && Math.abs(z - layout.shed.z) < .92) return false;
    if (Math.hypot(x - 2.7, z + 1.18) < 1.05) return false;
    return blockers.every(item => Math.hypot(x - item.x, z - item.z) > .54);
  };
  const tufts = [], blooms = [], bladeColors = [0x789e42, 0x90ac53, 0xaac265];
  const petals = [0xf2dede, 0xf6cb68, 0xc696c8, 0xe48e74];
  for (let i = 0; i < 640; i++) {
    const x = (random() - .5) * 23, z = (random() - .5) * 21;
    if (!plantable(x, z)) continue;
    const h = .09 + random() * .2, angle = random() * Math.PI * 2;
    for (let j = -1; j <= 1; j++) {
      tufts.push([x + Math.cos(angle) * j * .051, h * .58, z + Math.sin(angle) * j * .051,
        .032, h * (.76 + .17 * (j + 1)), .025, angle, .3 * j, bladeColors[(i + j + 3) % 3]]);
    }
    if (i % 4 === 0) {
      const color = petals[i % 7 % petals.length];
      for (let j = 0; j < 4; j++) {
        blooms.push([x + .038 * Math.cos(j * Math.PI / 2), h * 1.54, z + .038 * Math.sin(j * Math.PI / 2),
          .044, .031, .044, 0, 0, color]);
      }
      blooms.push([x, h * 1.56, z, .029, .029, .029, 0, 0, 0xeeb854]);
    }
  }
  const transform = new THREE.Object3D(), color = new THREE.Color();
  for (const [name, geometry, placements] of [['Grass tufts', facet, tufts], ['Meadow flowers', round, blooms]]) {
    const batch = new THREE.InstancedMesh(geometry, matte(0xffffff), placements.length);
    batch.name = name;
    placements.forEach(([x, y, z, sx, sy, sz, yaw, roll, tint], i) => {
      transform.position.set(x, y, z);
      transform.rotation.set(0, yaw, roll);
      transform.scale.set(sx, sy, sz);
      transform.updateMatrix();
      batch.setMatrixAt(i, transform.matrix);
      batch.setColorAt(i, color.setHex(tint));
    });
    scenery.add(batch);
  }
}
