import { addGroup } from '../../core/geometry.js';
import { softLayer } from '../../core/sky-dome.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { hash2 } from '../../core/terrain.js';
import { createSetGround, lakeTint } from './ground.js';
import { addAlder, addHills, addReeds, addShrub, addStone, addWillow } from './flora.js';
import { leafShape } from './leaves.js';
import { addNature, scatter } from './nature.js';
import { addPools, shore } from './water.js';

// Scenes 6 and 7 share this set: a quiet lake at the edge of a forest. In late autumn
// (scene 6) the willows and alders are gold and red, leaves float on the water and thin
// mist lies over it; in winter (scene 7) the same lake is frozen, the ground is under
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

/** The lake set; `winter` freezes the water, lays snow and strips the trees. Returns { land, lake, air }. */
export function createLake(THREE, scene, kit, { winter = false } = {}) {
  const { round } = kit, lump = leafShape(THREE, kit, 'lump');
  const season = winter ? 'winter' : 'autumn', shape = [C[0], C[1], R[0], R[1]];
  const land = addGroup(THREE, scene, 'Lake shore'), surface = addGroup(THREE, scene, 'Lake surface');
  // One patterned floor: autumn grass strewn with fallen leaves (thickest under the trees)
  // and a muddy rim, or snow with blue drift shadows and an icy rim.
  createSetGround(THREE, land, { size: 110, tint: lakeTint(LAKE, winter) });
  // Still water that mirrors the sunset in the west, or pale ice, clearer in the middle.
  const rose = new THREE.Color(0xffb0a0), deep = new THREE.Color(0x6a78ac), cold = new THREE.Color(0xf4fafe);
  const water = addPools(THREE, kit, surface, [shape], winter
    ? { name: 'Ice', sides: 56, tones: [0xa9cbe2, 0xb2d2e6, 0xbcdaea, 0xc8e2f0, 0xd6eaf4, 0xe8f3f9], emissive: 0x16222c, glint: 0xffffff, glints: 16,
        tint: (tone, x, z) => tone.lerp(cold, .5 * hash2(Math.round(x * .6), Math.round(z * .6)) ** 2) }
    : { name: 'Lake', sides: 56, tones: [0x7a80b4, 0x858abc, 0x9294c4, 0xa09cc8, 0xb0a6cc, 0xc4b2cc], emissive: 0x2a1a2a, glint: 0xffdccc, glints: 34,
        tint: (tone, x, z) => tone.lerp(deep, .5 * Math.max(0, Math.min(1, (x + 2) / 10))).lerp(rose, .62 * Math.max(0, Math.min(1, (1 - x - .5 * z) / 13)) ** 1.3) });
  const lake = water.surface;
  lake.name = winter ? 'Frozen lake' : 'Lake';
  lake.position.y = .014;
  // Worn stones all along the shore.
  const stones = [];
  for (let i = 0; i < 62; i++) {
    const a = i / 62 * Math.PI * 2, h = hash2(i, 5), [x, , z] = shore(shape, a, 1.025 + .05 * h);
    if (h > .35) stones.push([x, 0, z, .18 + .24 * h, .08 + .13 * h, .15 + .16 * h, h * 9, winter ? [0xdfe6ee, 0xb9c2cc, 0xf4f7fb, 0xa7b0ba][i % 4] : [0x8d8672, 0x9a8a7c, 0x7d7a62, 0xa69484][i % 4]]);
  }
  scatter(THREE, land, lump, 'Shore stones', stones);
  const bits = [];
  if (!winter) {
    // Gold and red leaves floating on the water and lying on the grass.
    const fallen = [0xe0a33a, 0xd2702e, 0xc9b046, 0xb8502a];
    for (let i = 0; i < 70; i++) {
      const a = i * 2.39996, r = Math.sqrt((i + .5) / 70), x = C[0] + Math.sin(a) * r * (R[0] - .5), z = C[1] + Math.cos(a) * r * (R[1] - .5);
      bits.push([x, .03, z, .13, .012, .085, a, fallen[i % 4]]);
    }
    scatter(THREE, surface, round, 'Floating leaves', bits);
  } else {
    // Snow lying on the ice near the shore, and cracks that run over it.
    for (let i = 0; i < 26; i++) { const a = i * .2417, h = hash2(i, 3), [x, , z] = shore(shape, a, .9 + .07 * h); bits.push([x, .02, z, .8 + h, .05, .4 + .3 * h, -a + Math.PI / 2, 0xf8fbff]); }
    scatter(THREE, surface, round, 'Snow on the ice', bits);
    const cracks = [];
    for (let i = 0; i < 9; i++) for (let k = 0, x = C[0] + (hash2(i, 1) - .5) * 13, z = C[1] + (hash2(i, 2) - .5) * 9, a = i * 1.3; k < 4; k++) {
      const long = .5 + .6 * hash2(i, k + 7), nx = x + Math.sin(a) * long, nz = z + Math.cos(a) * long;
      cracks.push([(x + nx) / 2, .03, (z + nz) / 2, .018, .006, long, a, 0x9fbcd4]);
      [x, z] = [nx, nz]; a += (hash2(k, i) - .5) * 1.4;
    }
    scatter(THREE, surface, kit.box, 'Cracks in the ice', cracks);
  }
  // Trees round the far shores, reeds, stones, bushes, low hills.
  for (const [x, z, h, lean] of LAKE.willows) addWillow(THREE, kit, land, x, z, h, { season, lean, snow: winter });
  for (const [x, z, h] of LAKE.alders) addAlder(THREE, kit, land, x, z, h, { season, snow: winter });
  for (let i = 0; i < 14; i++) {
    const a = i * .45 - 2.4, x = C[0] + Math.sin(a) * 19, z = C[1] + Math.cos(a) * 15;
    addAlder(THREE, kit, land, x, z, 6 + (i % 3) * .7, { season, snow: winter });
  }
  LAKE.reeds.forEach(([x, z], i) => {
    addReeds(THREE, kit, land, x, z, 1.6, { count: 10, cattails: 3, dry: winter || i % 2 === 0 });
    addReeds(THREE, kit, land, x + .5, z + .3, 1.1, { count: 6, cattails: 1, dry: true });
  });
  for (const [x, z, s] of LAKE.stones) addStone(THREE, kit, land, x, z, s, { snow: winter, moss: winter ? 0xeef2f8 : 0x8a8a48 });
  for (const [x, z, s] of [[-14, 1.4, 1.1], [11, -12, 1.2], [-7, -15.6, 1.1], [12.6, -3, 1]]) addShrub(THREE, kit, land, x, z, s, winter ? 0xe8eef6 : 0xa8783a, winter ? [0xc83a3a, 0xf8fbff] : [0xd8502a, 0xe8a03a]);
  const hills = (winter ? [0xe4eaf2, 0xdce4ee, 0xe8eef6] : [0x8a7c58, 0x7e7a54, 0x8e8058]);
  const HILLS = [[-36, -22, 18, 5, 12, hills[0]], [0, -38, 26, 6, 12, hills[1]], [32, -16, 16, 5, 12, hills[2]], [32, 18, 16, 5, 12, hills[0]], [2, 34, 22, 5, 12, hills[1]], [-32, 20, 16, 5, 12, hills[2]]];
  addHills(THREE, kit, land, HILLS);
  batchStaticMeshes(THREE, land);
  const nature = addNature(THREE, scene, kit, { season, hills: HILLS, sun: winter ? null : [-1, -.55], from: 22, reach: winter ? 20 : 19, grass: winter ? 700 : 1700, open: (x, z) => !inLake(x, z, .6) });
  // Thin mist that drifts low over the water.
  const veil = softLayer(THREE, winter ? 0xf0f6ff : 0xffdce4, winter ? .14 : .2), sheet = new THREE.PlaneGeometry(1, 1);
  const mist = [[-6, -8, 11, 1.5, .2], [3, -10.4, 10, 1.4, -.1], [-10, -3, 8, 1.3, 1], [7, -6, 7, 1.2, -.8]].map(([x, z, wide, high, yaw], i) => {
    const layer = new THREE.Mesh(sheet, veil);
    layer.name = 'Lake mist';
    layer.scale.set(wide, high, 1);
    layer.position.set(x, high * .42, z);
    layer.rotation.y = yaw;
    surface.add(layer);
    return { layer, x, i };
  });
  let time = 0;
  const show = () => { water.update(winter ? time * .4 : time); for (const { layer, x, i } of mist) layer.position.x = x + .8 * Math.sin(time * .12 + i * 2); };
  show();
  /** What moves by itself: glints on the water, mist, clouds. */
  const air = { update(dt) { time += dt; show(); nature.update(dt); }, reset() { time = 0; show(); nature.reset(); } };
  return { land, lake, air };
}
