import { addGroup } from '../../core/geometry.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createDryingRack, createFishLine } from './drying-fish.js';
import { createGarden, createLand, patches, spots } from './plants.js';
import { createShoreWaves } from './shore-waves.js';
import { createSky } from './sky.js';
import { createGadang, GADANG, GRANARY } from './village.js';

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

// Trees and drying fish, all clear of the houses and of the way down to the water.
const PALMS = [
  [-13.4, -4.1, 4.6], [-11.4, -3.2, 4.8], [-7.7, -12.9, 5.7], [1.64, -5.8, 4.9], [9.6, -5.6, 4.7], [10.6, -3.4, 4.25],
  [14.8, -5.15, 5.4], [-17.2, -9.3, 5.3], [-4.9, -14.3, 5.8], [5.6, -15.4, 5.2], [16.4, -15, 5.8], [19.8, -9.3, 4.75],
  [-15.8, -2.4, 5], [-19.6, -4.4, 5.6], [-23.4, -6.6, 5.2], [12.9, -2.1, 4.7], [18, -3.8, 5.5], [22.6, -5.4, 5.2], [26.4, -8.6, 5.6], [-28, -9.6, 5.8],
];
const TREES = [
  [-17.6, -6.4, 4.4], [-20.8, -12, 5], [-6, -13.8, 4.4], [8.2, -14.4, 4.8], [18.6, -12.4, 4.8], [-14.6, -15.6, 4.7],
  [3.4, -22, 5.2], [16.6, -19.6, 5.3], [-24.6, -10, 4.8], [23.4, -12, 5], [-4, -22.4, 5], [-1.4, -13.2, 4.3],
];
const RACKS = [[-7, -1.7, .15], [-9.4, -1.3, -.1], [6.7, -1.5, -.2], [9, -1.2, .12]];
const LINES = [[-6.9, -3.2, .1], [7.3, -3, -.08]];

const near = (x, from, to) => Math.min(1, Math.max(0, (Math.abs(x) - from) / (to - from)));
/** Where the sand turns to grass: closer to the water at both ends of the beach. */
const meadow = x => -5.4 + 2.6 * near(x, 5, 16) + .5 * Math.sin(x * .8);

/** The house at (x, z), counting `room` round it. */
const houseAt = (x, z, room = 0) => buildings.find(([cx, cz, scale, granary]) => {
  const { side, back, front } = granary ? GRANARY : GADANG;
  return Math.abs(x - cx) < side * scale + room && z > cz - back * scale - room && z < cz + front * scale + room;
});

export function coastGround(x, z) {
  const house = houseAt(x, z);
  return house ? (house[3] ? GRANARY : GADANG).top * house[2] : .22;
}

export function createCoast(THREE, scene, kit, { jettyPlanks = 13, jetty = true, village = true } = {}) {
  const { mesh, matte, box, round, facet } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0x58b0e0, fog: [23, 76], fogColor: 0xd8ebe8,
    hemisphere: [0xfff1d2, 0xa4ac83, 1.73],
    sun: { color: 0xffe2b4, intensity: 1.9, position: [5, 10, 6] },
  });
  // Damp sand at the water, dry sand on the beach, then the meadow the village stands on.
  const [damp, sand, pale, grass, light, deep] = [0xc9ac7c, 0xdcc290, 0xe6d0a2, 0x8caf58, 0xa3bd62, 0x64904b].map(color => new THREE.Color(color));
  const soil = new THREE.Color();
  createLand(THREE, scene, {
    left: -58, right: 58, back: -56, front: shore, columns: 116, rows: 40,
    paintAt(x, z, color) {
      const tone = patches(x, z);
      color.copy(sand).lerp(pale, tone * .7).lerp(damp, Math.max(0, 1 - (shore(x) - z) / 1.1));
      soil.copy(grass).lerp(tone > .5 ? light : deep, Math.abs(tone - .5) * 1.7).lerp(deep, .7 * Math.min(1, Math.max(0, (-z - 16) / 24)));
      color.lerp(soil, Math.min(1, Math.max(0, (meadow(x) - z + .8) / 1.8)));
    },
  });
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

  // Nothing grows inside a house or on its stairs.
  const open = (x, z, room = .3) => !village || !houseAt(x, z, room);
  const green = (x, z) => z < meadow(x) && open(x, z);
  const garden = createGarden(THREE, scene);
  garden.palms(PALMS);
  garden.trees([...TREES, ...spots(12, 54, [-46, 46, -38, -23]).map(([x, z, size]) => [x, z, 4.4 + 2 * size]),
    ...(village ? [] : spots(13, 14, [-14, 14, -21, -12]).map(([x, z, size]) => [x, z, 4 + 1.6 * size]))]);
  garden.bushes(spots(22, 44, [-28, 28, -22, -4], (x, z) => green(x, z) && open(x, z, 1) && (Math.abs(x) > 6 || z < -8)).map(([x, z, size]) => [x, z, .7 + .6 * size]));
  garden.grass(spots(32, 560, [-24, 24, -19, -2], green).map(([x, z, size]) => [x, z, .7 + .8 * size]));
  garden.ferns(spots(42, 32, [-20, 20, -14, -3], (x, z) => green(x, z) && Math.abs(x) > 5).map(([x, z, size]) => [x, z, .7 + .5 * size]));
  garden.flowers(spots(52, 100, [-19, 19, -13, -3], green).map(([x, z, size]) => [x, z, .9 + .6 * size]));
  if (village) {
    for (const [x, z, yaw] of RACKS) createDryingRack(THREE, scene, kit, { x, z, yaw });
    for (const [x, z, yaw] of LINES) createFishLine(THREE, scene, kit, { x, z, yaw, still: true });
  }
  const sky = createSky(THREE, scene, { seed: 7 });
  return time => { shoreWaves(time); sky(time); };
}
