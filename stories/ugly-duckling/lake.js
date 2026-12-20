import { addGroup } from '../../core/geometry.js';
import { addAlder, addHills, addReeds, addStone, addWillow } from './flora.js';

// Scenes 5 and 6 share this set: a quiet lake at the edge of a forest. In late autumn
// (scene 5) the willows and alders are gold and red, leaves float on the water and thin
// mist lies over it; in winter (scene 6) the same lake is frozen, the ground is under
// snow and the trees are bare. The lake opens to the west-north-west, where the sun sets.
export const LAKE = Object.freeze({
  center: [-2, -5], radius: [11, 8],
  // Trees on the far shores, clear of the cameras on the south-east of the lake.
  willows: [[-12.4, 1.6, 6.2, .2], [-14.6, -9.4, 6.6, -.15], [4.6, -14.6, 6, .1], [9.6, -9.2, 5.8, -.2]],
  alders: [[-8.6, 5.2, 6], [-11, 3.6, 5.4], [-5.4, 6.6, 5.8], [-15.6, -4, 6.2], [-9, -15.4, 6.4], [-2, -16, 5.8],
    [2.6, -16.6, 6.4], [8.4, -14, 6], [12.4, -6, 5.6], [-17, -12, 6.6], [-16, 5.4, 6], [13.2, -11.4, 6.2]],
  reeds: [[-9.6, 1.4], [-11.8, -2.4], [7.4, -9.6], [-3.6, -12.8], [8.8, -2.8], [-12, -7.4]],
  stones: [[-7.2, 2.6, .5], [6.8, -10.8, .55], [-12.6, -5.6, .6], [9.6, -5.4, .45], [-4.2, -12.6, .5]],
  driftwood: { x: -6.6, z: -6.8, yaw: .9 },
  deer: { x: -6.6, z: 4 },
});
const C = LAKE.center, R = LAKE.radius;
export const inLake = (x, z, grow = 0) => ((x - C[0]) / (R[0] + grow)) ** 2 + ((z - C[1]) / (R[1] + grow)) ** 2 < 1;

/** The height the camera must clear at (x, z). */
export function lakeGround(x, z) {
  for (const [tx, tz, h] of [...LAKE.willows, ...LAKE.alders]) if (Math.hypot(x - tx, z - tz) < 2.2) return h;
  for (const [rx, rz] of LAKE.reeds) if (Math.hypot(x - rx, z - rz) < 1) return 1.8;
  if (Math.hypot(x - LAKE.deer.x, z - LAKE.deer.z) < 1.2) return 1.8;
  if (Math.hypot(x - LAKE.driftwood.x, z - LAKE.driftwood.z) < 1.4) return .5;
  return inLake(x, z) ? .02 : 0;
}

/** The lake set; `winter` freezes the water, lays snow and strips the trees. */
export function createLake(THREE, scene, kit, { winter = false } = {}) {
  const { mesh, matte, box, round } = kit;
  const season = winter ? 'winter' : 'autumn';
  const land = addGroup(THREE, scene, 'Lake shore');
  mesh(box, matte(winter ? 0xeef2f8 : 0x8a8a52), 0, -.19, 0, 110, .35, 110, land);
  // Patches of fallen leaves (or drifts of snow) on the shore.
  const patch = winter ? [0xf8faff, 0xe2e8f2] : [0xc8862e, 0xa8a04a, 0xb8602a];
  for (let i = 0; i < 18; i++) {
    const a = i * 2.2, r = 13 + (i % 5) * 2;
    mesh(round, matte(patch[i % patch.length]), C[0] + Math.sin(a) * r, .006, C[1] + Math.cos(a) * r, 1.6, .03, 1.1, land);
  }
  // The water (or ice) on a muddy, stony rim.
  const disc = new THREE.CylinderGeometry(1, 1, .02, 28);
  mesh(disc, matte(winter ? 0xd6dee8 : 0x6e6044), C[0], .004, C[1], R[0] + .6, 1, R[1] + .6, land);
  const water = winter
    ? new THREE.MeshLambertMaterial({ color: 0xc8e2f0, emissive: 0x1a2a3a })
    : new THREE.MeshLambertMaterial({ color: 0x8a90b8, emissive: 0x3a2030 });
  const lake = mesh(disc, water, C[0], .014, C[1], R[0], 1, R[1], land);
  lake.name = winter ? 'Frozen lake' : 'Lake';
  // The sunset's path across the water, or cracks and scuffs in the ice.
  const glint = new THREE.MeshBasicMaterial({ color: winter ? 0xf4fbff : 0xffd0c0 });
  for (let i = 0; i < 14; i++) {
    const x = C[0] - 8 + i * .7, z = C[1] - 1.8 + (i % 4) * .4 + i * .16;
    mesh(box, glint, x, .028, z, winter ? .9 : .6, .01, .04, land).rotation.y = winter ? i * .7 : -.45;
  }
  if (!winter) {
    // Leaves floating on the water.
    const fallen = [0xe0a33a, 0xd2702e, 0xc9b046, 0xb8502a];
    for (let i = 0; i < 30; i++) {
      const a = i * 2.4, r = 1.5 + (i % 9) * .95, x = C[0] + Math.sin(a) * r * 1.2, z = C[1] + Math.cos(a) * r * .8;
      if (!inLake(x, z, -.5)) continue;
      mesh(round, matte(fallen[i % 4]), x, .03, z, .14, .015, .09, land).rotation.y = a;
    }
  } else {
    // Snow lying on the ice near the shore.
    for (let i = 0; i < 10; i++) {
      const a = i * .63;
      mesh(round, matte(0xf8fbff), C[0] + Math.sin(a) * (R[0] - .8), .03, C[1] + Math.cos(a) * (R[1] - .6), 1.4, .05, .7, land).rotation.y = a;
    }
  }
  // Trees round the far shores, reeds, stones, low hills.
  for (const [x, z, h, lean] of LAKE.willows) addWillow(THREE, kit, land, x, z, h, { season, lean, snow: winter });
  for (const [x, z, h] of LAKE.alders) addAlder(THREE, kit, land, x, z, h, { season, snow: winter });
  for (let i = 0; i < 14; i++) {
    const a = i * .45 - 2.4, x = C[0] + Math.sin(a) * 19, z = C[1] + Math.cos(a) * 15;
    addAlder(THREE, kit, land, x, z, 6 + (i % 3) * .7, { season, snow: winter });
  }
  LAKE.reeds.forEach(([x, z], i) => addReeds(THREE, kit, land, x, z, 1.6, { count: 8, cattails: 2, dry: winter || i % 2 === 0 }));
  for (const [x, z, s] of LAKE.stones) addStone(kit, land, x, z, s, { snow: winter, moss: winter ? 0xeef2f8 : 0x8a8a48 });
  const hills = winter ? [0xe4eaf2, 0xdce4ee, 0xe8eef6] : [0x8a7c58, 0x7e7a54, 0x8e8058];
  addHills(kit, land, [[-36, -22, 18, 5, 12, hills[0]], [0, -38, 26, 6, 12, hills[1]], [32, -16, 16, 5, 12, hills[2]],
    [32, 18, 16, 5, 12, hills[0]], [2, 34, 22, 5, 12, hills[1]], [-32, 20, 16, 5, 12, hills[2]]]);
  return { land, lake };
}
