import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { hexLid, hexRing } from './hive.js';
import { TAU, chance, createInstances, lambert } from './props.js';
import { addSky } from './sky.js';

// The night loft (scene 8): the airy lowest floor of the hanging hive. Nine wax arches stand
// open to a moonlit valley, and in the middle lies a pool of nectar that thickens into honey.
// Everything tall stays outside CLEAR; the pool and the fanning bees are low.
export const CLEAR = 9;
export const ISLAND = Object.freeze({ height: 1.3, radius: 1.35 });
export const ISLET = Object.freeze([-2.2, .9, .8, .7]);
export const POOL = Object.freeze({ radius: 4.2, level: .26, rim: .32 });
/** The side of the moon: one arch frames it. */
export const MOON = 2.9;
export const ARCHES = 9;
/** The side of pillar `i`; the workers of the night stand in front of the pillars. */
export const pillarAt = i => MOON + (i + .5) / ARCHES * TAU;
export const loftGround = (x, z) => (Math.hypot(x, z) < CLEAR ? 1.65 : 6);
const PUFFS = 60, STARS = 260, CROWD = 34, WATERY = 0xf3edb4, HONEY = 0xf79a10;

/** Set `thick` (0..1, watery nectar .. golden honey), `wind` (0..1, the bees fan) and `wave` (0..1). */
export function createLoft(THREE, scene, kit, crowdShape) {
  const { mesh, round, matte } = kit, hall = addGroup(THREE, scene, 'Night loft'), color = new THREE.Color(), night = tint => lambert(THREE, tint, { fog: false, emissive: tint, emissiveIntensity: .3 });
  const sky = addSky(THREE, scene, { top: 0x141c52, mid: 0x2f4290, horizon: 0x7a78c0, clouds: { color: 0x7d88c8, emissive: 0x2c356c } });
  const heaven = addGroup(THREE, scene, 'Starry sky'), stars = createInstances(THREE, heaven, 'Stars', new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff6d0, fog: false }), STARS);
  for (let i = 0; i < STARS; i++) { const a = i * 2.39996, up = .1 + 1.2 * chance(i) ** 1.5, band = i % 3 === 0, e = band ? .35 + .45 * Math.sin(a) + .1 * chance(i + 9) : up, r = 88; stars.put(i, [Math.sin(a) * Math.cos(e) * r, Math.sin(e) * r, Math.cos(a) * Math.cos(e) * r], .14 + .3 * chance(i + 400) ** 3); }

  // The valley: a lake under the moon, round treetops, and two rows of snowy mountains.
  const land = addGroup(THREE, scene, 'Moonlit valley', 0, -9, 0), way = (a, r, y = 0) => [Math.sin(a) * r, y, Math.cos(a) * r]; mesh(new THREE.CircleGeometry(90, 40).rotateX(-Math.PI / 2), night(0x25466a), 0, 0, 0, 1, 1, 1, land);
  const lake = mesh(new THREE.CircleGeometry(1, 30).rotateX(-Math.PI / 2), night(0x4f86c8), ...way(MOON, 42, .12), 21, 1, 15, land); lake.rotation.y = MOON; for (let i = 0; i < 7; i++) mesh(new THREE.CircleGeometry(1, 12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff0b8, fog: false }), ...way(MOON, 30 + i * 3.6, .2), 1.2 + .5 * (i % 3), 1, .55, land).rotation.y = MOON;
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + .1 * chance(i), far = i % 2, r = far ? 76 : 63, h = (far ? 31 : 21) + 9 * chance(i + 20), w = 12 + 5 * chance(i + 40), at = way(a, r); mesh(new THREE.ConeGeometry(w, h, 7), night([0x3a4c88, 0x465a9a, 0x32447c][i % 3]), at[0], h / 2 - 1, at[2], 1, 1, 1, land); mesh(new THREE.ConeGeometry(w * .32, h * .32, 7), night(0xc8d8ff), at[0], h * .84 - .9, at[2], 1.06, 1.02, 1.06, land); }
  const nearLake = (x, z) => Math.hypot(x - Math.sin(MOON) * 42, z - Math.cos(MOON) * 42) < 21, trees = []; for (let i = 0; i < 260 && trees.length < 150; i++) { const a = i * 2.39996, r = 20 + 36 * Math.sqrt(chance(i + 60)), [x, , z] = way(a, r); if (!nearLake(x, z)) trees.push([x, z, 2.4 + 2 * chance(i + 90), i]); }
  const crowns = createInstances(THREE, land, 'Night trees', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff, { fog: false, emissive: 0x0c2030 }), trees.length * 2); trees.forEach(([x, z, s, n], i) => { crowns.put(i * 2, [x, s * .8, z], [s, s * 1.2, s]); crowns.put(i * 2 + 1, [x + s * .3, s * 1.9, z - s * .2], s * .65); for (const k of [0, 1]) crowns.color(i * 2 + k, [0x2f6a66, 0x3a7a68, 0x2a5a6a, 0x46866a][(n + k) % 4]); });
  // The branch that carries the hive passes above the roof's edge, with leaves against the stars.
  for (let i = 0; i < 40; i++) { const a = MOON + .45 + i / 40 * (TAU - .9), r = 15 + 2 * chance(i + 7), at = way(a, r, 9.4 + 2 * chance(i + 17)); mesh(round, matte([0x3f8a5c, 0x327252, 0x559c62][i % 3]), ...at, 1.5, .3, .8, hall).rotation.set(.4, a + i, .5); }

  // The floor, nine pillars with arches between them, and the roof with hanging combs.
  const slabs = [], SIZE = 1; for (let row = -9; row <= 9; row++) for (let i = -9; i <= 9; i++) { const x = (i + (row & 1) / 2) * SIZE * Math.sqrt(3), z = row * SIZE * 1.5, r = Math.hypot(x, z); if (r < 13.4 && r > 3.6) slabs.push([x, z, row * 31 + i]); } mesh(new THREE.CylinderGeometry(13.9, 11, 1.6, 36), matte(0xb06a38), 0, -.86, 0, 1, 1, 1, hall);
  const floor = createInstances(THREE, hall, 'Loft slabs', hexLid(THREE, SIZE * .93, .05).rotateX(-Math.PI / 2), lambert(THREE, 0xffffff), slabs.length); slabs.forEach(([x, z, n], i) => { floor.put(i, [x, -.03, z]); floor.color(i, [0x8a5a70, 0x7a4e74, 0x9a6664, 0x6c4a78][Math.floor(chance(n) * 4)]); });
  const wax = matte(0xf0b45c), pale = matte(0xffd994); for (let i = 0; i < ARCHES; i++) { const a = pillarAt(i), b = pillarAt(i + 1), at = way(a, 12.6); for (let k = 0; k < 6; k++) mesh(round, k % 2 ? pale : wax, at[0], .5 + k * 1.25, at[2], .72 - .05 * Math.sin(k), .82, .72, hall); const curve = new THREE.CatmullRomCurve3([way(a, 12.6, 7), way(a + (b - a) * .22, 12.6, 8.6), way((a + b) / 2, 12.6, 9.3), way(a + (b - a) * .78, 12.6, 8.6), way(b, 12.6, 7)].map(p => new THREE.Vector3(...p))); mesh(new THREE.TubeGeometry(curve, 16, .42, 7), wax, 0, 0, 0, 1, 1, 1, hall); }
  mesh(new THREE.SphereGeometry(13.6, 36, 7, 0, TAU, 0, Math.PI / 2), lambert(THREE, 0x9a5c3a, { side: THREE.DoubleSide, emissive: 0x2a1408 }), 0, 9, 0, 1, .3, 1, hall).name = 'Loft roof';
  const cells = []; for (let n = 0; n < 7; n++) { const a = n / 7 * TAU + .5, comb = addGroup(THREE, hall, 'Hanging comb', ...way(a, 7.6, 9.9), a + Math.PI); mesh(new THREE.SphereGeometry(1, 14, 10), matte([0xc87a34, 0xb86c30][n % 2]), 0, 0, 0, 2.4, 2.9, .45, comb); for (let row = -4; row <= 2; row++) for (let i = -2; i <= 2; i++) { const x = (i + (row & 1) / 2) * .8, y = row * .69; if ((x / 2.2) ** 2 + (y / 2.7) ** 2 < .85) cells.push([a, x, y, n * 100 + row * 9 + i]); } }
  const rims = createInstances(THREE, hall, 'Loft cells', hexRing(THREE, .45, .3), wax, cells.length), fills = createInstances(THREE, hall, 'Loft honey', hexLid(THREE, .38, .08), lambert(THREE, 0xffffff, { emissive: 0x6a3000 }), cells.length); cells.forEach(([a, x, y, n], i) => { const yaw = a + Math.PI, put = out => [Math.sin(a) * 7.6 + Math.cos(yaw) * x + Math.sin(yaw) * out, 9.9 + y, Math.cos(a) * 7.6 - Math.sin(yaw) * x + Math.cos(yaw) * out]; rims.put(i, put(.32), 1, [0, yaw, 0]); fills.put(i, put(.38), 1, [0, yaw, 0]); fills.color(i, [0xffb52e, 0xf7941c, 0xffd04a][Math.floor(chance(n) * 3)]); });

  // The pool, its rim, Bibi's island and Titi's islet.
  mesh(new THREE.TorusGeometry(POOL.radius + .35, .34, 6, 36).rotateX(Math.PI / 2), wax, 0, .02, 0, 1, 1, 1, hall); mesh(new THREE.TorusGeometry(POOL.radius + .75, .16, 5, 36).rotateX(Math.PI / 2), pale, 0, .02, 0, 1, 1, 1, hall); for (const [x, h, z, r] of [[0, ISLAND.height, 0, ISLAND.radius], ISLET]) { mesh(new THREE.CylinderGeometry(r, r + .2, h, 6), wax, x, h / 2, z, 1, 1, 1, hall); mesh(new THREE.CylinderGeometry(r + .08, r + .08, .12, 6), pale, x, h - .05, z, 1, 1, 1, hall); }
  const RADIAL = 7, ROUND = 42, liquid = new THREE.RingGeometry(.9, POOL.radius + .1, ROUND, RADIAL).rotateX(-Math.PI / 2), points = liquid.attributes.position, look = new THREE.MeshLambertMaterial({ color: WATERY, emissive: 0x2a2408, flatShading: true, transparent: true, opacity: .95 }); look.userData.recolors = true; const pool = addGroup(THREE, hall, 'Nectar pool', 0, POOL.level, 0), surface = mesh(liquid, look, 0, 0, 0, 1, 1, 1, pool); surface.name = 'Pool surface'; surface.frustumCulled = false; const flat = Array.from({ length: points.count }, (_, i) => [Math.hypot(points.getX(i), points.getZ(i)), Math.atan2(points.getX(i), points.getZ(i))]);
  // Water leaves the nectar as steam, up and out through the arches.
  const steam = createInstances(THREE, scene, 'Steam puffs', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xeef4ff, emissive: 0x6a7090, transparent: true, opacity: .3, depthWrite: false }), PUFFS), crowd = createInstances(THREE, hall, 'Fanning crowd', crowdShape, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), CROWD);

  let time = 0, blow = 0, swell = 0;
  const place = { object: hall, pool, thick: 0, wind: 0, wave: 0,
    update(dt) {
      time += dt; blow += dt * (.12 + .2 * place.wind); swell += dt * (1.2 + 2.2 * place.wind) * (1 - .45 * place.thick); sky.update(dt); heaven.rotation.y += dt * .012;
      const high = .025 + .05 * place.wind * (1 - .4 * place.thick) + .16 * place.wave; for (let i = 0; i < flat.length; i++) { const [r, a] = flat[i]; points.setY(i, high * (Math.sin(r * 3 - swell * 2) + .5 * Math.sin(a * 3 + r + swell)) * smooth((POOL.radius + .1 - r) / .5)); } points.needsUpdate = true;
      const k = smooth(place.thick); look.color.set(WATERY).lerp(color.set(HONEY), k); look.emissive.set(0x2a2408).lerp(color.set(0x8a4600), k);
      const amount = .12 + .88 * place.wind; for (let i = 0; i < PUFFS; i++) { const u = (blow * (.7 + .5 * chance(i)) + chance(i + 30)) % 1, a = i * 2.39996 + .5 * u, r = 1.8 + 2 * chance(i + 60) + 8.5 * u ** 2.2; steam.put(i, [Math.sin(a) * r, .5 + 5.8 * Math.sqrt(u) + .15 * Math.sin(time + i), Math.cos(a) * r], .001 + (.2 + .28 * chance(i + 7)) * Math.sin(Math.PI * u) * Math.min(1, Math.max(0, amount * 1.6 - chance(i + 5)))); }
      for (let i = 0; i < CROWD; i++) { const a = (i + .5) / CROWD * TAU, r = 7.9 + .55 * (i % 2); crowd.put(i, way(a, r, .03 + .05 * Math.sin(time * 5 + i) ** 2), .8 + .12 * chance(i + 3), [-Math.PI / 2 + .1 + .05 * Math.sin(time * 9 + i), a, .06 * Math.sin(time * 2 + i * 1.7)]); }
    },
    reset() { time = blow = swell = 0; heaven.rotation.y = 0; sky.reset(); Object.assign(place, { thick: 0, wind: 0, wave: 0 }); place.update(0); } };
  place.reset();
  return place;
}
