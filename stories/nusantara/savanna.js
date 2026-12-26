import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, createReaction, lambert } from './props.js';
import { createHitBox } from '../../core/story-scene.js';
import { createSky } from './sky.js';
import { createVolcanoGeometry, volcanoMaterial } from './volcano.js';

// The dry island of Komodo: golden savanna and round hills, lontar palms with their fan leaves,
// a tamarind tree, a ranger's stilt hut, a blue bay with a pink beach and a boat, Timor deer.
export const SAVANNA = Object.freeze({ tree: Object.freeze([-4, -5.6]), hut: Object.freeze([-9.6, -6.6]), bay: Object.freeze([7.5, -8]), boat: Object.freeze([11.5, -13]), palms: Object.freeze([Object.freeze([-7.2, 2.6]), Object.freeze([9.6, -3.4]), Object.freeze([1.4, -11.5])]), deer: Object.freeze([Object.freeze([-1.8, -8.6]), Object.freeze([.6, -9.2])]) });
/** Round bays with pale crescent beaches, as seen from the hills of Padar: [x, z, radius, sand]. */
export const BAYS = Object.freeze([[-19, -27, 8.5, 0xf4ecd8], [17, -31, 10, 0xf0b4a8], [-2, -45, 9, 0x8a8a90]].map(bay => Object.freeze(bay)));
const shore = (x, z) => Math.min(...BAYS.map(([px, pz, r]) => Math.hypot(x - px, z - pz) - r));
export const wet = (x, z) => x > SAVANNA.bay[0] && z < SAVANNA.bay[1] || z < -52 || shore(x, z) < 0;
/** The ridges, [x, z, foot radius, height, kind]. */
const HILLS = Object.freeze([[-27, -13, 9, 7, 0], [-33, -36, 12, 12, 2], [-9, -29, 7, 6.5, 1], [-3, -30, 6, 5, 0], [3, -27, 6.5, 6, 0], [9, -40, 8, 8, 1], [4, -60, 10, 9, 1], [-14, -41, 9, 9, 0],
  [31, -22, 8, 7, 0], [33, -45, 12, 14, 2], [26, -50, 9, 9, 1], [-31, 1, 8, 5, 1], [-26, -50, 11, 10, 1], [-7, -18, 4, 2.6, 0], [46, -34, 9, 8, 0]].map(spot => Object.freeze(spot)));
/** Where the dragons of the island lie, walk and wrestle, [x, z, radius]: kept free of plants. */
export const DENS = Object.freeze([[6.8, 1.2, 2.6], [-6.6, -10.6, 2.8], [-.6, -13.4, 3.8], [-9, -14.6, 3.2], [11.8, -5.8, 2.4], [7, -5.6, 2.8]].map(spot => Object.freeze(spot)));
export function savannaGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (near(SAVANNA.tree, 2.6)) return 5;
  if (near(SAVANNA.hut, 2.6)) return 4.6;
  if (SAVANNA.palms.some(spot => near(spot, 2))) return 6;
  if (SAVANNA.deer.some(spot => near(spot, 1.2))) return 2;
  return wet(x, z) ? -.15 : 0;
}

export function createSavanna(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
  const wood = matte(0x9a6a3a), dark = matte(0x6a4a30), thatch = matte(0xb8904a), leafy = matte(0x5a8a3a), deep = matte(0x476e30), dry = matte(0x8aa040), white = matte(0xfaf4e4), red = matte(0xd8503e), black = matte(0x26242c);
  const sky = createSky(THREE, scene, kit, { low: 0xfce8c0, high: 0x4a90d8, sun: [34, 40, -80], glow: 0xfff0b0, rise: .48, height: 26, banks: 8 });
  scene.add(createPatternGround(THREE, { size: 130, segments: 120, jitter: .18, name: 'Savanna and bay', height: (x, z) => (wet(x, z) ? -.9 : 0),
    tint(x, z, h) {
      if (wet(x, z)) return pickTone(shore(x, z) > -2 ? [0x58c8c8, 0x6ad4cc, 0x48b8cc] : [0x2a90c0, 0x35a0c8, 0x2484b8], waves(x * .6, z, 1.2) * .6 + h * .3);
      const bay = BAYS.find(([px, pz, r]) => Math.hypot(x - px, z - pz) < r + 1.5);
      if (bay) return pickTone([bay[3], bay[3], 0xd8cca8], h);
      if (x > SAVANNA.bay[0] - 1.3 && z < SAVANNA.bay[1] + 1.3) return pickTone([0xf0a8a0, 0xf4bcb0, 0xe89c98], h);
      if (Math.hypot(x - 2, (z + 3) * 1.8) < 5.5) return pickTone([0xd8b878, 0xe0c488, 0xd0ac6c], h);
      return pickTone(z < -15 ? [0x8aa048, 0x769440, 0xb0a850, 0x687f38] : [0xd8b850, 0xc8a844, 0xb8b04c, 0x94a446], waves(x, z, 1.4) * .55 + h * .45);
    } }));
  const water = mesh(new THREE.PlaneGeometry(130, 130).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x40b8d8, transparent: true, opacity: .55, depthWrite: false }), 0, -.14, 0); water.name = 'Sea';
  // Sharp green ridges folding down to the bays, the highest like a crown of rock.
  const ash = volcanoMaterial(THREE);
  HILLS.forEach(([x, z, base, height, kind], i) => {
    const hill = new THREE.Mesh(createVolcanoGeometry(THREE, { base, top: base * .08, height, depth: 0, ridges: 7 + i % 4, seed: i + 2, floor: kind === 2 ? 0x6a6a58 : 0x9a9a50,
      tints: [[0xb8a858, 0x55682e, 0xc8b468], [0x8a9c48, 0x3f5c2c, 0xa8a858], [0x8a8468, 0x3f5434, 0x9a9488]][kind] }), ash);
    hill.name = 'Hill'; hill.position.set(x, -.2, z); hill.rotation.y = i * 1.3; hill.scale.set(1, 1, .7 + .2 * hash2(i, 3)); scene.add(hill);
  });
  // Far islands across the strait.
  for (const [x, z, r, h] of [[-44, -68, 16, 10], [-14, -76, 20, 8], [22, -72, 14, 12], [50, -60, 16, 9]]) mesh(new THREE.ConeGeometry(1, 1, 9), matte(0x8a9ab0), x, h / 2 - .4, z, r, h, r * .6);
  SAVANNA.palms.forEach((spot, i) => prop(`lontar-${i + 1}`, `Lontar palm ${i + 1}`, spot, i * 2, { y: 3.4, radius: 1.4 }, 'leaves', object => {
    mesh(drum(.17, .26, 4.6), dark, 0, 2.3, 0, 1, 1, 1, object); for (let k = 0; k < 9; k++) mesh(new THREE.TorusGeometry(.22 - k * .005, .03, 4, 10).rotateX(Math.PI / 2), wood, 0, .5 + k * .46, 0, 1, 1, 1, object);
    const crown = addGroup(THREE, object, 'Lontar crown', 0, 4.7, 0); mesh(round, deep, 0, 0, 0, .55, .5, .55, crown); for (let k = 0; k < 11; k++) { const a = k / 11 * TAU, fan = addGroup(THREE, crown, 'Fan leaf', Math.sin(a) * .7, .35 * Math.sin(k * 2.4), Math.cos(a) * .7, a); mesh(new THREE.CircleGeometry(.85, 7, Math.PI * .15, Math.PI * .7), new THREE.MeshLambertMaterial({ color: k % 2 ? 0x6a9a3a : 0x8aa848, side: THREE.DoubleSide, flatShading: true }), 0, -.5, .1, 1, 1.2, 1, fan).rotation.x = .5; }
    return (amount, time, phase) => { crown.rotation.z = .03 * Math.sin(time * 1.1 + i) + .09 * amount * Math.sin(phase); };
  }));
  prop('tamarind', 'Tamarind tree', SAVANNA.tree, 0, { y: 2.2, radius: 1.4 }, 'leaves', object => {
    mesh(drum(.3, .48, 2.9, 9), wood, 0, 1.45, 0, 1, 1, 1, object); for (const s of [-1, 1]) mesh(drum(.12, .2, 1.6), wood, s * .7, 2.9, 0, 1, 1, 1, object).rotation.z = -s * .9;
    const crown = addGroup(THREE, object, 'Tamarind crown', 0, 3.6, -.2); for (const [x, y, z, r] of [[0, .3, 0, 1.3], [-1.3, -.1, .1, .95], [1.35, 0, 0, 1], [.3, .9, -.2, .9]]) mesh(round, leafy, x, y, z, r, r * .6, r, crown); for (let j = 0; j < 14; j++) mesh(drum(.045, .045, .34, 5), dark, 2 * hash2(j, 3) * 1.6 - 1.6, -.22 - .14 * hash2(j, 5), 1.2 * hash2(j, 7) - .4, 1, 1, 1, crown).rotation.z = hash2(j, 9) - .5;
    return (amount, time, phase) => { crown.rotation.z = .015 * Math.sin(time * 1.2) + .05 * amount * Math.sin(phase); };
  });
  prop('hut', 'Ranger hut', SAVANNA.hut, .55, { y: 1.8, radius: 1.8 }, 'knock', object => {
    for (const px of [-1.3, 1.3]) for (const pz of [-.9, .9]) mesh(drum(.1, .1, 1.2), dark, px, .6, pz, 1, 1, 1, object); mesh(box, wood, 0, 1.25, 0, 3.1, .14, 2.3, object); mesh(box, matte(0xc87a4a), 0, 2.05, -.25, 2.7, 1.45, 1.5, object);
    mesh(new THREE.ConeGeometry(2.35, 1.3, 4).rotateY(Math.PI / 4), thatch, 0, 3.4, 0, 1.1, 1, .85, object); mesh(box, black, .5, 1.95, .52, .6, 1.1, .04, object); mesh(box, white, -.65, 2.15, .52, .55, .5, .04, object); for (let k = 0; k < 4; k++) mesh(box, wood, .5, 1.05 - k * .28, 1.25 + k * .24, .8, .08, .26, object);
    const flag = addGroup(THREE, object, 'Hut flag', 1.55, 3.1, .9); mesh(drum(.03, .03, 1.5, 5), white, 0, 0, 0, 1, 1, 1, flag); mesh(box, red, .28, .6, 0, .5, .16, .03, flag); mesh(box, white, .28, .44, 0, .5, .16, .03, flag);
    return (amount, time) => { flag.rotation.y = .3 * Math.sin(time * 2.6) + amount * Math.sin(time * 9) * .3; };
  });
  prop('boat', 'Wooden boat', SAVANNA.boat, -.6, { y: .8, radius: 1.8 }, 'klotok', object => {
    const hull = addGroup(THREE, object, 'Boat hull'); mesh(box, white, 0, .15, 0, 3.4, .5, 1.3, hull); mesh(box, matte(0x2a6a9a), 0, .02, 0, 3.45, .16, 1.34, hull); for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(.68, 1.1, 4).rotateX(Math.PI / 4), white, s * 2.2, .16, 0, 1, .7, 1, hull).rotation.z = -s * Math.PI / 2; mesh(box, red, -.5, .95, 0, 1.6, .7, 1, hull); mesh(drum(.05, .05, 2.2, 5), dark, .9, 1.4, 0, 1, 1, 1, hull);
    return (amount, time) => { hull.position.y = .06 * Math.sin(time * 1.6) + .1 * amount * Math.sin(time * 7); hull.rotation.z = .03 * Math.sin(time * 1.1); };
  });
  // Two Timor deer; `trot` 0..1 takes them across the hills and back.
  const deer = SAVANNA.deer.map(([x, z], i) => {
    const object = addGroup(THREE, scene, `Deer ${i + 1}`, x, 0, z, .5 - i), coat = matte(i ? 0xa8743e : 0x8a5c30), pale = matte(0xe8d0a8);
    object.scale.setScalar(i ? .92 : 1.1); mesh(round, coat, 0, 1, 0, .3, .34, .62, object); mesh(round, pale, 0, .88, .05, .24, .22, .5, object); mesh(round, white, 0, 1.05, -.6, .12, .15, .07, object);
    const neck = addGroup(THREE, object, 'Deer neck', 0, 1.15, .45); mesh(drum(.11, .17, .66), coat, 0, .26, .1, 1, 1, 1, neck).rotation.x = .4; const head = addGroup(THREE, neck, 'Deer head', 0, .6, .25); mesh(round, coat, 0, 0, .08, .15, .14, .24, head); mesh(round, black, 0, -.02, .31, .06, .05, .04, head); for (const s of [-1, 1]) { mesh(round, black, s * .11, .04, .17, .03, .035, .03, head); mesh(round, pale, s * .18, .14, -.04, .1, .05, .03, head); if (!i) { mesh(drum(.025, .035, .42, 5), dark, s * .09, .32, -.02, 1, 1, 1, head).rotation.z = -s * .35; mesh(drum(.018, .025, .2, 5), dark, s * .2, .38, .03, 1, 1, 1, head).rotation.z = -s * 1.1; } }
    const legs = [[-1, .38], [1, .38], [-1, -.38], [1, -.38]].map(([s, pz], k) => { const leg = addGroup(THREE, object, 'Deer leg', s * .18, .86, pz); mesh(drum(.075, .045, .84, 6), coat, 0, -.42, 0, 1, 1, 1, leg); mesh(round, black, 0, -.83, .02, .06, .04, .08, leg); return { leg, phase: k === 0 || k === 3 ? 0 : Math.PI }; });
    const react = createReaction(() => sound('deer'), { duration: 2.4 }), id = `deer-${i + 1}`, target = { id, object, hit: createHitBox(THREE, object, { y: 1.1, radius: .8, name: `Deer ${i + 1} hit area` }), onTap: react.onTap };
    return { object, neck, head, legs, react, target, x, z, yaw: .5 - i };
  });
  const tufts = createInstances(THREE, scene, 'Dry grass', new THREE.ConeGeometry(.5, 1, 4).translate(0, .5, 0), lambert(THREE, 0xc8b048), 760), rocks = createInstances(THREE, scene, 'Pink pebbles', new THREE.DodecahedronGeometry(1, 0), lambert(THREE, 0xd89890), 50), flies = createInstances(THREE, scene, 'Butterflies', new THREE.CircleGeometry(.13, 4), new THREE.MeshLambertMaterial({ color: 0xffd040, side: THREE.DoubleSide }), 16), eagles = createInstances(THREE, scene, 'Sea eagles', new THREE.CircleGeometry(.6, 3).scale(1, .3, 1).rotateX(-Math.PI / 2).translate(.45, 0, 0), new THREE.MeshLambertMaterial({ color: 0x6a4a30, side: THREE.DoubleSide }), 6);
  for (let i = 0; i < 760; i++) { const x = -24 + 46 * hash2(i, 2), z = -22 + 28 * hash2(i, 4), clear = Math.hypot(x, (z + 1.5) * 1.3) < 6.5 || wet(x + 1.5, z - 1.5), k = clear ? .001 : 1; tufts.put(i, [x, 0, z], [.22 * k, (.25 + .4 * hash2(i, 6)) * k, .22 * k], [0, i, (hash2(i, 8) - .5) * .3]); }
  for (let i = 0; i < 50; i++) rocks.put(i, [SAVANNA.bay[0] - 1.1 + 9 * hash2(i, 12), .03, SAVANNA.bay[1] + 1.1 * hash2(i, 13)], [.11, .06, .09], [0, i, 0]);
  // Green tufts, scrub, small trees, flowers and dark rocks, thick everywhere but on the paths.
  const many = (name, geometry, color, count) => createInstances(THREE, scene, name, geometry, lambert(THREE, color), count);
  const scatter = (count, seed, width, near, far, put) => {
    for (let i = 0, n = 0; n < count && i < count * 6; i++) {
      const x = -width / 2 + width * hash2(i, seed), z = far + (near - far) * hash2(i, seed + 1);
      const clear = Math.hypot(x, (z + 1.5) * 1.3) < 7.2 || wet(x, z) || shore(x, z) < 1.6 || wet(x + 1.5, z - 1.5) || DENS.some(([px, pz, r]) => Math.hypot(x - px, z - pz) < r);
      if (!clear) put(n++, x, z);
    }
  };
  const blade = new THREE.ConeGeometry(.5, 1, 4).translate(0, .5, 0), lump = new THREE.IcosahedronGeometry(1, 1);
  const green = many('Green grass', blade, 0x7a9a3c, 600), scrub = many('Scrub', lump, 0x557a32, 260), olive = many('Olive scrub', lump, 0x8a8a3c, 160);
  const trunks = many('Small tree trunks', new THREE.CylinderGeometry(.6, 1, 1, 5).translate(0, .5, 0), 0x6a4a30, 90), crowns = many('Small tree crowns', lump, 0x44682c, 270);
  const stones = many('Dark rocks', new THREE.DodecahedronGeometry(1, 0), 0x6a5e50, 110), blooms = many('Flowers', new THREE.OctahedronGeometry(1), 0xf4e0f0, 160);
  scatter(600, 31, 50, 8, -34, (i, x, z) => green.put(i, [x, 0, z], [.24, .22 + .34 * hash2(i, 33), .24], [0, i, (hash2(i, 34) - .5) * .4]));
  scatter(260, 41, 58, 4, -48, (i, x, z) => { const k = .25 + .45 * hash2(i, 43); scrub.put(i, [x, k * .5, z], [k, k * .75, k], [0, i, 0]); });
  scatter(160, 51, 44, 6, -30, (i, x, z) => { const k = .18 + .28 * hash2(i, 53); olive.put(i, [x, k * .5, z], [k, k * .65, k], [0, i, 0]); });
  scatter(90, 61, 56, -8, -46, (i, x, z) => { const h = .9 + 1.2 * hash2(i, 63); trunks.put(i, [x, 0, z], [.12, h, .12]); for (let k = 0; k < 3; k++) crowns.put(i * 3 + k, [x + (k - 1) * .42, h + (k === 1 ? .28 : 0), z + (k % 2) * .2], [.55, .36, .55], [0, i + k, 0]); });
  scatter(110, 71, 40, 6, -28, (i, x, z) => { const k = .12 + .4 * hash2(i, 73) ** 2; stones.put(i, [x, k * .3, z], [k * 1.3, k * .7, k], [0, i, .2]); });
  scatter(160, 81, 30, 6, -14, (i, x, z) => blooms.put(i, [x, .14 + .1 * hash2(i, 83), z], .06, [0, i, 0]));
  // Forest all round (user, 2026-12-27): thick wherever the child can turn to, open only
  // where the people stand and the dragons walk.
  const boles = many('Forest trunks', new THREE.CylinderGeometry(.6, 1, 1, 7).translate(0, .5, 0), 0x6e4e32, 460), leaves = many('Forest crowns', new THREE.DodecahedronGeometry(1, 0), 0x3f6a2a, 1380), young = many('Forest saplings', new THREE.DodecahedronGeometry(1, 0), 0x5c8c34, 420);
  const open = (x, z) => {
    const dx = x + 2.85, dz = z + 1.29, ahead = dx * .92 - dz * .39, aside = dx * .39 + dz * .92; // from where the child stands
    return Math.hypot(dx, dz) < 4.5 || ahead > -1 && ahead < 15 && Math.abs(aside) < 3.5 + ahead * .45 || Math.hypot(x + 6.8, z + 1.6) < 2.6 ||
      wet(x, z) || shore(x, z) < 1.2 || DENS.some(([px, pz, r]) => Math.hypot(x - px, z - pz) < r + .4) || [SAVANNA.tree, SAVANNA.hut, ...SAVANNA.palms, ...SAVANNA.deer].some(([px, pz]) => Math.hypot(x - px, z - pz) < 2.8);
  };
  for (let i = 0, n = 0; n < 460 && i < 4000; i++) {
    const a = hash2(i, 91) * TAU, r = 6 + 34 * Math.sqrt(hash2(i, 92)), x = Math.sin(a) * r - 2.85, z = Math.cos(a) * r - 1.29;
    if (open(x, z)) continue;
    const h = 1.6 + 2.2 * hash2(i, 93), w = .75 + .7 * hash2(i, 94);
    boles.put(n, [x, 0, z], [.16, h, .16]);
    for (let k = 0; k < 3; k++) leaves.put(n * 3 + k, [x + (k - 1) * w * .7, h + (k === 1 ? w * .55 : .1), z + (k % 2) * w * .35], [w, w * .7, w], [0, i + k, 0]);
    n++;
  }
  scatter(420, 95, 66, 30, -30, (i, x, z) => { const k = .3 + .5 * hash2(i, 96); young.put(i, [x, k * .5, z], [k, open(x, z) ? .001 : k * .75, k], [0, i, 0]); });
  let time = 0;
  const savanna = {
    targets: [...props.targets, ...deer.map(one => one.target)], trot: 0,
    update(dt) { const step = Math.max(0, dt); time += step; props.update(step); for (const one of deer) one.amount = one.react.step(step); draw(); },
    reset() { time = 0; savanna.trot = 0; props.reset(); for (const one of deer) { one.react.reset(); one.amount = 0; } draw(); },
  };
  function draw() {
    sky.draw(time);
    deer.forEach((one, i) => {
      const { object, neck, legs, x, z, yaw } = one, u = savanna.trot, way = Math.sin(Math.PI * u), going = u > .001 && u < .999, turned = Math.max(0, Math.min(1, way * 3)), heading = (u < .5 ? Math.PI / 2 : Math.PI * 1.5);
      object.position.set(x + 6.5 * way, (going ? .16 * Math.abs(Math.sin(time * 9 + i)) * turned : 0) + .35 * (one.amount ?? 0) * Math.abs(Math.sin(time * 6)), z);
      object.rotation.y = yaw + ((u < .5 ? heading : heading - Math.PI * 2) - yaw) * Math.max(0, Math.min(1, way * 1.6));
      for (const { leg, phase } of legs) leg.rotation.x = .55 * Math.sin(time * 9 + phase) * turned;
      const graze = (.5 + .5 * Math.sin(time * .5 + i * 2)) * (1 - turned) * (1 - (one.amount ?? 0)); neck.rotation.x = .9 * graze;
    });
    for (let i = 0; i < 8; i++) { const a = time * (.4 + .04 * i) + i * 2, at = [-6 + i * 1.8 + Math.sin(a), 1 + .5 * Math.sin(a * 2 + i), -6 + (i % 3) * 2.6 + Math.cos(a) * .8], beat = .9 * Math.abs(Math.sin(time * 9 + i)); flies.put(i * 2, at, 1, [beat, a, 0]); flies.put(i * 2 + 1, at, 1, [-beat, a, 0]); }
    for (let i = 0; i < 3; i++) { const a = time * (.14 + .02 * i) + i * 2.1, r = 8 + i * 2, at = [2 + Math.sin(a) * r, 10 + i + .4 * Math.sin(time + i), -16 + Math.cos(a) * r * .5], beat = .3 * Math.sin(time * 2.4 + i); eagles.put(i * 2, at, 1, [0, a, beat]); eagles.put(i * 2 + 1, at, [-1, 1, 1], [0, a, -beat]); }
  }
  draw();
  return savanna;
}
