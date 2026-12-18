import { addGroup } from '../../core/geometry.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { around, place } from './layout.js';
import { createRandom } from './moon-base.js';

// Scene 3, a small farm on a sunny morning: a grassy yard with dirt paths, a red barn
// ahead (0°), a vegetable garden, a duck pond, a chicken coop, a windmill, apple
// trees, a hay cart and rolling green hills on the horizon under a blue sky with
// soft clouds. The camera stands on the flat wooden lid of a well in the middle.
// Static parts sit straight under a few groups so mergeRigidParts merges them.
export const YARD = 20; // the flat yard round the camera
export const FARM_SPOTS = Object.freeze({
  barn: around(0, 15.5),
  cart: around(-36, 13.5),
  garden: around(48, 10),
  pumpkin: around(66, 5.6),
  cow: around(78, 8),
  pig: around(102, 7),
  pots: around(120, 8.6),
  sunflowers: around(146, 7),
  haystack: around(162, 7.5),
  horse: around(184, 10),
  sheep: around(204, 6.6),
  windmill: around(246, 17),
  chickens: around(258, 6.4),
  coop: around(266, 10.5),
  pond: { ...around(336, 8.6), radius: 2.2 },
  sun: around(220, 86, 34),
});
const smoothstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** The ground: a flat yard, rising into gentle rolling fields further out. */
export function farmGround(x, z) {
  const r = Math.hypot(x, z);
  if (r < YARD) return 0;
  const rise = smoothstep(YARD, YARD + 18, r);
  return rise * (1.2 + .8 * Math.sin(x * .09 + 1) * Math.cos(z * .08) + .4 * Math.sin(x * .2 + z * .15));
}

function createSky(THREE, scene, random) {
  const geometry = new THREE.SphereGeometry(100, 24, 12);
  const colors = [], c = new THREE.Color(), top = new THREE.Color(0x4aa6ee), horizon = new THREE.Color(0xd6f0ff), below = new THREE.Color(0x9cc8a0);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i) / 100;
    if (y < 0) c.copy(horizon).lerp(below, Math.min(1, -y * 6));
    else c.copy(horizon).lerp(top, Math.pow(y, .6));
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const sky = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  sky.name = 'Day sky';
  sky.renderOrder = -1;
  scene.add(sky);
  const sunlight = new THREE.MeshBasicMaterial({ color: 0xfff3a8, fog: false });
  const sun = addGroup(THREE, scene, 'Sun', FARM_SPOTS.sun.x, FARM_SPOTS.sun.y, FARM_SPOTS.sun.z);
  sun.lookAt(0, 1.6, 0);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(5, 24), sunlight);
  disc.name = 'Sun disc';
  sun.add(disc);
  const halo = new THREE.Mesh(new THREE.CircleGeometry(7.5, 24), new THREE.MeshBasicMaterial({ color: 0xfff8d0, fog: false, transparent: true, opacity: .35, depthWrite: false }));
  halo.name = 'Sun halo';
  halo.position.z = -.2;
  sun.add(halo);
  // Soft clouds drifting slowly round the sky.
  const clouds = addGroup(THREE, scene, 'Clouds');
  const white = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x8a9ab0, flatShading: true, fog: false });
  for (let i = 0; i < 10; i++) {
    const spot = around(i * 36 + random() * 20, 62 + random() * 20, 26 + random() * 14);
    const cloud = addGroup(THREE, clouds, `Cloud ${i + 1}`, spot.x, spot.y, spot.z, spot.yaw);
    for (let k = 0; k < 5; k++) {
      const s = 2.4 + random() * 2.2;
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), white);
      puff.position.set((k - 2) * 2.6 + random(), random() * 1.2, random() * 1.5);
      puff.scale.set(s * 1.3, s * .8, s);
      cloud.add(puff);
    }
  }
  return { sunlight, sun, clouds };
}

function createGround(THREE, scene) {
  const geometry = new THREE.PlaneGeometry(170, 170, 100, 100).rotateX(-Math.PI / 2);
  const position = geometry.attributes.position, colors = [], c = new THREE.Color();
  const grass = [0x7cc054, 0x86c85a, 0x72b64e, 0x8ed062];
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), z = position.getZ(i);
    position.setY(i, farmGround(x, z) - .01);
    c.set(grass[Math.floor(Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 4)]);
    // Ploughed field stripes out in the fields.
    if (Math.hypot(x, z) > 34 && Math.sin(x * .5 + z * .2) > .55) c.lerp(new THREE.Color(0xd8c060), .5);
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const ground = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  ground.name = 'Farm ground';
  scene.add(ground);
}

/** The red barn: a gambrel roof, white trim, a big door of two leaves and a hay loft. */
function createBarn(THREE, kit, scene) {
  const { mesh, matte, box } = kit;
  const barn = place(addGroup(THREE, scene, 'Barn'), FARM_SPOTS.barn);
  const red = matte(0xc8423a), white = matte(0xf4f0e6), roof = matte(0x6a5a5a), dark = matte(0x3a2a22);
  mesh(box, red, 0, 2.5, 0, 8, 5, 6, barn);
  // Gambrel ends: a steep lower slope and a gentle upper one on each side.
  for (const side of [-1, 1]) {
    mesh(box, roof, side * 3.25, 6, 0, 2.7, .25, 6.6, barn).rotation.z = side * -.86;
    mesh(box, roof, side * 1.2, 7.32, 0, 2.75, .25, 6.6, barn).rotation.z = side * -.3;
  }
  const gable = new THREE.Shape([[-4, 0], [4, 0], [2.4, 1.85], [0, 2.6], [-2.4, 1.85]].map(([x, y]) => new THREE.Vector2(x, y)));
  const end = new THREE.ExtrudeGeometry(gable, { depth: 5.9, bevelEnabled: false }).translate(0, 5, -2.95);
  mesh(end, red, 0, 0, 0, 1, 1, 1, barn);
  // Trim, the loft window with hay, and the dark doorway behind the two door leaves.
  for (const x of [-4, 4]) mesh(box, white, x, 2.5, 3.02, .25, 5, .06, barn);
  mesh(box, white, 0, 5, 3.02, 8.2, .22, .06, barn);
  mesh(box, dark, 0, 5.9, 3.02, 1.4, 1.1, .05, barn);
  mesh(box, matte(0xe8c860), 0, 5.55, 3.05, 1.2, .35, .1, barn);
  mesh(box, dark, 0, 1.8, 2.9, 3.4, 3.6, .3, barn);
  const leaves = [-1, 1].map(side => {
    const leaf = addGroup(THREE, barn, side < 0 ? 'Barn door left' : 'Barn door right', side * 1.75, 0, 3.05);
    mesh(box, red, -side * .85, 1.8, 0, 1.7, 3.6, .1, leaf);
    for (const [x, y, w, h, r] of [[-side * .85, 3.55, 1.7, .14, 0], [-side * .85, .07, 1.7, .14, 0], [-side * .05, 1.8, .14, 3.6, 0], [-side * 1.65, 1.8, .14, 3.6, 0], [-side * .85, 1.8, .14, 3.9, side * .44], [-side * .85, 1.8, .14, 3.9, -side * .44]])
      mesh(box, white, x, y, .06, w, h, .04, leaf).rotation.z = r;
    return leaf;
  });
  mesh(box, matte(0xe8c860), 0, .5, 2.6, 2.6, 1, .8, barn);
  return { barn, leaves };
}

/** A round apple tree (this story's own kind): a short trunk, a round crown and apples. */
function addAppleTree(THREE, kit, parent, x, z, size, random) {
  const { mesh, matte, facet, round } = kit;
  const y = farmGround(x, z);
  mesh(new THREE.CylinderGeometry(.2 * size, .3 * size, 2 * size, 7), matte(0x8a5a3a), x, y + size, z, 1, 1, 1, parent);
  const leaf = matte(random() < .5 ? 0x4ea044 : 0x5aac4a);
  mesh(facet, leaf, x, y + 2.8 * size, z, 1.6 * size, 1.4 * size, 1.6 * size, parent).rotation.y = random() * 6;
  mesh(facet, leaf, x + .7 * size, y + 2.4 * size, z + .3 * size, 1 * size, .9 * size, 1 * size, parent);
  for (let k = 0; k < 5; k++) {
    const a = random() * 6.3;
    mesh(round, matte(0xe0403a), x + Math.cos(a) * 1.3 * size, y + (2.4 + random()) * size, z + Math.sin(a) * 1.3 * size, .13 * size, .13 * size, .13 * size, parent);
  }
}

export function createFarmSet(THREE, scene, kit) {
  const { mesh, matte, box, round, facet } = kit;
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0x8fd3ff, fog: [45, 120], fogColor: 0xcfeaff,
    hemisphere: [0xffffff, 0x6a8a4a, 2],
    sun: { color: 0xfff2d6, intensity: 2.2, position: [-8, 14, 10] },
  });
  const random = createRandom(41);
  const sky = createSky(THREE, scene, random);
  createGround(THREE, scene);

  // The well under the camera: a ring of stones and a flat wooden lid.
  const well = addGroup(THREE, scene, 'Well');
  mesh(new THREE.CylinderGeometry(1.2, 1.3, .5, 14), matte(0x9a9a94), 0, .25, 0, 1, 1, 1, well);
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2;
    mesh(facet, matte(i % 2 ? 0x8a8a84 : 0xaaa8a0), Math.cos(a) * 1.26, .25, Math.sin(a) * 1.26, .22, .2, .26, well).rotation.y = -a;
  }
  mesh(new THREE.CylinderGeometry(1.15, 1.15, .1, 14), matte(0xb88a52), 0, .55, 0, 1, 1, 1, well);
  for (const x of [-.6, -.2, .2, .6]) mesh(box, matte(0xa07844), x, .61, 0, .04, .02, 2, well);

  const barn = createBarn(THREE, kit, scene);

  // Dirt paths: from the well to the barn and to the gate.
  const paths = addGroup(THREE, scene, 'Dirt paths');
  const dirt = matte(0xb89468), dirtDark = matte(0xa88458);
  for (const [angle, to] of [[0, 12.4], [300, 8.6], [184, 9]]) for (let d = 1.8; d < to; d += .8) {
    const spot = around(angle + Math.sin(d * .5) * 3, d);
    mesh(round, d % 1.6 < .8 ? dirt : dirtDark, spot.x, .005, spot.z, .8, .02, .6, paths).rotation.y = spot.yaw + random() * .4;
  }

  // The vegetable garden: rows of soil with cabbages and carrots, round the scarecrow.
  const garden = place(addGroup(THREE, scene, 'Vegetable garden'), FARM_SPOTS.garden);
  for (let row = 0; row < 4; row++) {
    const z = 1.6 - row * 1.2;
    mesh(box, matte(0x8a6440), 0, .06, z, 7, .12, .6, garden);
    for (let k = 0; k < 8; k++) {
      const x = -3.1 + k * .88;
      if (row === 1 && Math.abs(x + .9) < 1) continue; // the scarecrow stands here
      if (row % 2) mesh(round, matte(0x6ab04a), x, .26, z, .22, .18, .22, garden);
      else {
        mesh(new THREE.ConeGeometry(.06, .22, 4), matte(0xf07a2e), x, .12, z, 1, 1, 1, garden).rotation.x = Math.PI;
        mesh(new THREE.ConeGeometry(.1, .3, 4), matte(0x5aa040), x, .32, z, 1, 1, 1, garden);
      }
    }
  }

  // Apple trees round the yard, hay bales, the hay cart and the flower pots.
  const scenery = addGroup(THREE, scene, 'Farm scenery');
  for (let i = 0; i < 16; i++) {
    const angle = i / 16 * 360 + random() * 10;
    if (angle < 14 || angle > 346 || (angle > 210 && angle < 230)) continue; // the barn and the view to the twin hills
    const spot = around(angle, 17 + random() * 8);
    addAppleTree(THREE, kit, scenery, spot.x, spot.z, 1 + random() * .4, random);
  }
  for (let i = 0; i < 14; i++) {
    const spot = around(random() * 360, 28 + random() * 18);
    if (Math.abs(((Math.atan2(spot.x, -spot.z) * 180 / Math.PI + 360) % 360) - 220) < 14) continue;
    addAppleTree(THREE, kit, scenery, spot.x, spot.z, 1.3 + random() * .5, random);
  }
  const hay = matte(0xe8c860), hayDark = matte(0xd4b048);
  for (const [angle, d] of [[-12, 11], [12, 11.5], [-40, 9], [228, 10.5]]) {
    const spot = around(angle, d);
    mesh(box, hay, spot.x, .4, spot.z, 1.3, .8, .8, scenery).rotation.y = spot.yaw + .3;
    mesh(box, hayDark, spot.x, .4, spot.z, 1.32, .1, .82, scenery).rotation.y = spot.yaw + .3;
  }
  const pots = place(addGroup(THREE, scene, 'Flower pots'), FARM_SPOTS.pots);
  for (const [x, z, s, color] of [[-1.4, .2, .9, 0xff6a8a], [1.6, -.3, .8, 0xffd84a], [2.4, .5, .6, 0x9a7aff]]) {
    mesh(new THREE.CylinderGeometry(.3 * s, .22 * s, .4 * s, 8), matte(0xc8703a), x, .2 * s, z, 1, 1, 1, pots);
    for (let k = 0; k < 3; k++) mesh(round, matte(color), x + (k - 1) * .12 * s, .5 * s, z, .1 * s, .1 * s, .1 * s, pots);
  }

  // Low horizon hills all round (rounded ones; the letter M is the only pointed pair).
  const hills = addGroup(THREE, scene, 'Horizon hills');
  for (let i = 0; i < 18; i++) {
    const angle = i / 18 * 360 + random() * 10;
    if (Math.abs(angle - 220) < 16) continue;
    const spot = around(angle, 55 + random() * 20), size = 12 + random() * 10;
    mesh(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), matte(i % 2 ? 0x6aae4e : 0x5ea046), spot.x, farmGround(spot.x, spot.z) - .5, spot.z, size, 4 + random() * 5, size * .7, hills).rotation.y = random() * 6;
  }

  // The chicken coop, the paddock fence by the horse, the regular fence beside the gate.
  const coop = place(addGroup(THREE, scene, 'Chicken coop'), FARM_SPOTS.coop);
  for (const [x, z] of [[-.8, -.6], [.8, -.6], [-.8, .6], [.8, .6]]) mesh(box, matte(0x8a5a3a), x, .35, z, .12, .7, .12, coop);
  mesh(box, matte(0xf0d8a0), 0, 1.2, 0, 2, 1.1, 1.6, coop);
  for (const side of [-1, 1]) mesh(box, matte(0xc8423a), side * .55, 2, 0, 1.3, .12, 1.9, coop).rotation.z = side * -.6;
  mesh(box, matte(0x3a2a22), 0, 1.1, .81, .45, .5, .02, coop);
  mesh(box, matte(0xa07844), 0, .4, 1.4, .4, .05, 1.3, coop).rotation.x = .6;
  const fences = addGroup(THREE, scene, 'Farm fences');
  const wood = matte(0xa07844), rail = matte(0xb88a52);
  const fenceArc = (from, to, d) => {
    for (let a = from; a <= to + .01; a += 6) {
      const spot = around(a, d);
      mesh(box, wood, spot.x, .55, spot.z, .14, 1.1, .14, fences);
      if (a + 6 > to + .01) break;
      const next = around(a + 6, d), mid = around(a + 3, d), length = Math.hypot(next.x - spot.x, next.z - spot.z);
      for (const y of [.45, .85]) mesh(box, rail, mid.x, y, mid.z, length, .1, .06, fences).rotation.y = mid.yaw;
    }
  };
  fenceArc(264, 291, 9); fenceArc(309, 324, 9); fenceArc(168, 198, 12.5);

  // The windmill with its turning blades.
  const windmill = place(addGroup(THREE, scene, 'Windmill'), FARM_SPOTS.windmill);
  mesh(new THREE.CylinderGeometry(.8, 1.4, 6, 8), matte(0xf2ece0), 0, 3, 0, 1, 1, 1, windmill);
  mesh(new THREE.ConeGeometry(1.1, 1.4, 8), matte(0xc8423a), 0, 6.7, 0, 1, 1, 1, windmill);
  mesh(box, matte(0x6a4a30), 0, .8, 1.2, .8, 1.4, .1, windmill);
  const blades = addGroup(THREE, windmill, 'Windmill blades', 0, 5.6, 1.05);
  mesh(round, matte(0x6a4a30), 0, 0, 0, .25, .25, .25, blades);
  for (let k = 0; k < 4; k++) {
    const arm = addGroup(THREE, blades, `Windmill arm ${k + 1}`, 0, 0, 0);
    arm.rotation.z = k * Math.PI / 2;
    mesh(box, matte(0x8a6a4a), 0, 1.6, 0, .1, 3.2, .08, arm);
    mesh(box, matte(0xf4f0e6), .3, 2, .02, .5, 2.2, .03, arm);
  }

  // The duck pond.
  const pond = place(addGroup(THREE, scene, 'Duck pond'), FARM_SPOTS.pond);
  mesh(new THREE.CylinderGeometry(FARM_SPOTS.pond.radius, FARM_SPOTS.pond.radius, .04, 20), new THREE.MeshLambertMaterial({ color: 0x5ab0e8, emissive: 0x16466a, flatShading: true }), 0, .04, 0, 1, 1, 1, pond);
  for (let i = 0; i < 18; i++) {
    const a = i / 18 * Math.PI * 2, s = .18 + random() * .2;
    mesh(facet, matte(i % 2 ? 0x9a9a94 : 0x8a8a84), Math.cos(a) * (FARM_SPOTS.pond.radius + .1), .07, Math.sin(a) * (FARM_SPOTS.pond.radius + .1), s * 1.3, s * .6, s, pond).rotation.y = random() * 6;
  }
  for (let i = 0; i < 8; i++) {
    const a = 3.8 + i * .2, d = FARM_SPOTS.pond.radius + .25, h = .6 + random() * .5;
    mesh(new THREE.CylinderGeometry(.025, .03, h, 4), matte(0x6c9a4a), Math.cos(a) * d, h / 2, Math.sin(a) * d, 1, 1, 1, pond);
  }

  // The haystack the alien hides in: a hollow round of hay.
  const haystack = place(addGroup(THREE, scene, 'Haystack'), FARM_SPOTS.haystack);
  const hollow = new THREE.MeshLambertMaterial({ color: 0xe8c860, flatShading: true, side: THREE.DoubleSide });
  mesh(new THREE.CylinderGeometry(.62, .85, .8, 10, 1, true), hollow, 0, .4, 0, 1, 1, 1, haystack);
  mesh(new THREE.TorusGeometry(.64, .12, 4, 12), hayDark, 0, .8, 0, 1, 1, 1, haystack).rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(.6, .6, .01, 10), matte(0x6a5020), 0, .02, 0, 1, 1, 1, haystack);
  for (let k = 0; k < 6; k++) {
    const a = k * 1.05;
    mesh(box, hay, Math.cos(a) * .9, .05, Math.sin(a) * .9, .4, .04, .06, haystack).rotation.y = a;
  }
  return { lights, sky, barn, well, windmill, blades, pond, haystack };
}
