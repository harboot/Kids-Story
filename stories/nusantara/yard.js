import { addGroup } from '../../core/geometry.js';
import { createPatternGround, distanceToPath, hash2, pickTone, waves } from '../../core/terrain.js';
import { modelAngklung, swingTubes } from './angklung.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';

// The yard of Nara and Bimo's home in the hills of West Java on a bright morning: a bamboo
// stage for the angklung players, the house on its low posts under a winged roof, a fish
// pond, bamboo groves, rice terraces climbing the hills and a wide mountain behind them.
export const YARD = Object.freeze({
  stage: Object.freeze({ x: 0, z: -4.6, width: 6.4, depth: 2.2, height: .72 }), giant: Object.freeze([-5.3, -3.1]), drums: Object.freeze([5.4, -3.1]),
  house: Object.freeze({ x: -14.6, z: -8.6, yaw: 1 }), bench: Object.freeze([-11.2, -4.6]), pond: Object.freeze([7.6, 5]), hen: Object.freeze([-6.2, 4.3]), goat: Object.freeze([-13, 5.2]), buffalo: Object.freeze([14.4, -9.4]), farmer: Object.freeze([12.4, -7.4]), kolecer: Object.freeze([13.2, 1.6]),
});
/** Flat in the yard, then terraces that climb in steps. */
export function yardHeight(x, z) {
  const r = Math.hypot(x, z), steps = Math.max(0, (r - 19) / 4.2), whole = Math.floor(steps), rise = Math.max(0, Math.min(1, (steps - whole - .62) / .38));
  return r < 19 ? 0 : Math.min(7, .85 * (whole + rise));
}
/** What the camera must clear at (x, z). */
export function yardGround(x, z) {
  const { stage: s, giant, drums, bench, house, kolecer } = YARD, near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (Math.abs(x - s.x) < s.width / 2 + .4 && Math.abs(z - s.z) < s.depth / 2 + .4) return z < s.z - .5 ? 3.7 : 2.7;
  if (near(giant, 1.3)) return 3.2;
  if (near(drums, 1.2)) return 1.9;
  if (near(bench, 1.4)) return 2;
  if (near([house.x, house.z], 5.4)) return 6.5;
  return near(kolecer, .9) ? 8 : yardHeight(x, z);
}
const PATH = [[-12, -5], [-7.5, -.6], [-3, 1.4], [0, 1.9], [3.4, 1.6], [8, -.4], [18, -3]];

export function createYard(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), basic = color => new THREE.MeshBasicMaterial({ color, fog: false });
  const cane = matte(0xd8b050), caneGreen = matte(0x7ab04a), dark = matte(0x6a4428), wood = matte(0x9a6238), woven = matte(0xe8cc90), wovenDark = matte(0xcca868), white = matte(0xfff8ea), red = matte(0xd8403a), thatch = matte(0x7a5a48), stone = matte(0x9aa09a);
  // The sky: a blue dome, the morning sun and slow clouds.
  const geometry = new THREE.SphereGeometry(110, 24, 18), at = geometry.attributes.position, colors = [], low = new THREE.Color(0xfff0d0), high = new THREE.Color(0x4aa8e4), c = new THREE.Color();
  for (let i = 0; i < at.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, at.getY(i) / 110 / .5))); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); dome.name = 'Sky'; dome.renderOrder = -2; scene.add(dome);
  mesh(new THREE.CircleGeometry(5, 28), basic(0xfff4c4), 52, 40, -72).lookAt(0, 0, 0);
  const puffs = [], clouds = createInstances(THREE, scene, 'Clouds', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x9aa4ac, flatShading: true, fog: false }), 72);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .4 * hash2(i, 3), r = 68 + 14 * hash2(i, 5), y = 24 + 20 * hash2(i, 7); for (let j = 0; j < 6; j++) puffs.push([a, r, y, (j - 2.5) * 3.3, (j % 2) * 1.6 + 1.2 * hash2(i, j), 2.6 + 2.2 * hash2(i + 9, j)]); }
  const blow = time => puffs.forEach(([a, r, y, along, up, size], i) => { const now = a + time * .006, x = Math.sin(now) * r + Math.cos(now) * along, z = Math.cos(now) * r - Math.sin(now) * along; clouds.put(i, [x, y + up, z], [size * 1.3, size * .72, size]); });

  scene.add(createPatternGround(THREE, { size: 150, segments: 120, jitter: .25, name: 'Yard', height: yardHeight,
    tint(x, z, h) {
      const r = Math.hypot(x, z), [px, pz] = YARD.pond, pond = Math.hypot((x - px) / 1.25, z - pz);
      if (pond < 2.3) return pickTone([0x4ab4c4, 0x58c0cc, 0x42a8bc], h);
      if (r > 19) { // rice terraces: green, gold and shining water, with a bank at each step
        const steps = (r - 19) / 4.2, whole = Math.floor(steps); if (steps - whole > .6) return pickTone([0x6a8a3a, 0x5e7e34], h);
        const plot = hash2(whole + 7, Math.floor((Math.atan2(x, z) + 4) * (3 + whole)));
        return pickTone(plot > .8 ? [0x8accd0, 0x9ad8d8] : plot > .55 ? [0xe4c850, 0xd8bc48] : plot > .28 ? [0x7cc44c, 0x8ace58] : [0x58a844, 0x64b44c], (Math.abs(Math.floor(r * 1.4)) % 2) * .5 + h * .4);
      }
      if (distanceToPath(PATH, x, z) < .85) return pickTone([0xd8b882, 0xcead78, 0xe2c48e], h);
      if (r < 5.4) return pickTone([0xd6bc84, 0xb8c070, 0xc8be7c, 0xa4c264], waves(x, z, 1.8) * .7 + h * .3); // trodden earth and grass before the stage
      return pickTone([0x6cba4c, 0x7cc858, 0x60ac46, 0x8cd068], waves(x, z, 1.5) * .6 + h * .4);
    } }));
  const [px, pz] = YARD.pond;
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, s = .2 + .14 * hash2(i, 61); mesh(round, i % 3 ? stone : matte(0xb4b8ae), px + Math.sin(a) * 2.95, .06, pz + Math.cos(a) * 2.36, s * 1.3, s * .8, s, scene).rotation.y = i; }

  // Grass and flowers that nod in the breeze.
  const spots = [];
  for (let i = 0; spots.length < 300; i++) { const a = hash2(i, 21) * TAU, r = 5.6 + 12.6 * Math.sqrt(hash2(i, 22)), x = Math.sin(a) * r, z = Math.cos(a) * r; if (distanceToPath(PATH, x, z) > 1.1 && Math.hypot((x - px) / 1.25, z - pz) > 2.8) spots.push([x, z]); }
  const grass = createInstances(THREE, scene, 'Grass', new THREE.ConeGeometry(.08, .5, 4).translate(0, .25, 0), lambert(THREE, 0x4e9e40), 190), blooms = createInstances(THREE, scene, 'Flowers', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xf4604a), 60), stars = createInstances(THREE, scene, 'White flowers', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xfff4e4), 50), hearts = createInstances(THREE, scene, 'Flower hearts', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xf6c83a), 110);
  const nod = time => spots.forEach(([x, z], i) => {
    const lean = .14 * Math.sin(time * 1.8 + x * .5 + z * .3);
    if (i < 190) { grass.put(i, [x, 0, z], .7 + .7 * hash2(i, 31), [lean, hash2(i, 32) * 6, 0]); return; }
    const j = i - 190, y = .28 + .16 * hash2(i, 33); (j < 60 ? blooms : stars).put(j < 60 ? j : j - 60, [x + lean * .3, y, z], [.13, .06, .13]); hearts.put(j, [x + lean * .3, y + .05, z], .05);
  });
  // Rice plants on the lowest terraces, and butterflies.
  const rice = createInstances(THREE, scene, 'Rice plants', new THREE.ConeGeometry(.16, .75, 5).translate(0, .35, 0), lambert(THREE, 0x86cc50), 260);
  for (let i = 0; i < 260; i++) { const a = i / 130 * TAU + .02 * hash2(i, 42), r = 20 + (i % 2) * 4.2 + (Math.floor(i / 2) % 2) * 1.1; rice.put(i, [Math.sin(a) * r, yardHeight(Math.sin(a) * r, Math.cos(a) * r), Math.cos(a) * r], .8 + .5 * hash2(i, 43), [0, i, .1]); }
  const wings = createInstances(THREE, scene, 'Butterflies', new THREE.CircleGeometry(.13, 6).scale(1, 1.3, 1).rotateX(-Math.PI / 2).translate(.12, 0, 0), new THREE.MeshLambertMaterial({ color: 0xffb03a, side: THREE.DoubleSide, flatShading: true }), 16);
  const flit = time => { for (let i = 0; i < 8; i++) { const a = time * (.18 + .06 * hash2(i, 51)) + i * 1.3, r = 6.2 + 3 * hash2(i, 52), x = Math.sin(a) * r, z = Math.cos(a) * r, y = 1 + .8 * hash2(i, 53) + .3 * Math.sin(time * 1.7 + i), beat = .75 * Math.sin(time * 9 + i); wings.put(i * 2, [x, y, z], 1, [0, a, beat]); wings.put(i * 2 + 1, [x, y, z], [-1, 1, 1], [0, a, -beat]); } };

  // Far away: hills, a wide flat-topped mountain, palms and village houses.
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + .15, r = 74 + 8 * hash2(i, 41); mesh(round, matte([0x6ab08a, 0x7abc94, 0x5ea282][i % 3]), Math.sin(a) * r, 2, Math.cos(a) * r, 17, 9 + 8 * hash2(i, 44), 12); }
  mesh(drum(13, 40, 27, 14), matte(0x7a9ac0), -16, 10, -94, 1, 1, .6); mesh(drum(12.4, 14.6, 2.6, 14), matte(0x9ab4d0), -16, 23, -94, 1, 1, .6); mesh(round, matte(0x8aa8c8), 22, 5, -96, 24, 19, 14);
  const trunks = createInstances(THREE, scene, 'Palm trunks', drum(.12, .2, 5, 6).translate(0, 2.5, 0), lambert(THREE, 0x9a7a54), 26), fronds = createInstances(THREE, scene, 'Palm leaves', new THREE.ConeGeometry(.3, 2.4, 4).rotateX(Math.PI / 2).translate(0, 0, 1.1).scale(1, .25, 1), lambert(THREE, 0x4aa04a), 26 * 8);
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + .3 * hash2(i, 71), r = 24 + 24 * hash2(i, 72), x = Math.sin(a) * r, z = Math.cos(a) * r, y = yardHeight(x, z), s = .8 + .5 * hash2(i, 73); trunks.put(i, [x, y, z], s, [.06, i, .05]); for (let j = 0; j < 8; j++) fronds.put(i * 8 + j, [x, y + 5 * s, z], s, [.35 + .15 * (j % 2), j / 8 * TAU + i, 0]); }
  for (const [x, z, yaw] of [[24, -23, -.8], [31, -12, -1.2], [-27, -24, .8], [-34, 2, 1.5], [22, 27, -2.4], [-19, 30, 2.6]]) { const home = addGroup(THREE, scene, 'Village house', x, yardHeight(x, z), z, yaw); mesh(box, woven, 0, 1.5, 0, 4, 2.2, 3.2, home); mesh(box, dark, 0, 1.3, 1.62, .9, 1.7, .06, home); winged(home, 2.6, 4.6, 3.6, .8); }

  /** The winged roof of a Sundanese house: steep over the ridge, then low wings lifted at the ends. */
  function winged(parent, y, w, d, s = 1) {
    for (const side of [-1, 1]) { mesh(box, thatch, side * w * .2, y + .72 * s, 0, w * .53, .18, d + .5, parent).rotation.z = -side * .72; mesh(box, matte(0x8e6a54), side * w * .56, y + .02, 0, w * .4, .15, d + .3, parent).rotation.z = side * .14; }
    mesh(box, dark, 0, y + .78 * s + w * .17, 0, .2, .2, d + .9, parent); for (const end of [-1, 1]) for (const side of [-1, 1]) mesh(box, dark, side * .16, y + 1.02 * s + w * .17, end * (d / 2 + .4), .08, .62, .08, parent).rotation.z = side * -.42;
    for (const end of [-1, 1]) mesh(new THREE.CylinderGeometry(.62, .62, .08, 3).rotateX(-Math.PI / 2), wovenDark, 0, y + .32 * s, end * (d / 2 - .05), w * .46, 1.15 * s, 1, parent);
  }
  // Home: woven bamboo walls on low posts, a porch, shutters and potted plants.
  const h = YARD.house;
  prop('house', 'Home', [h.x, h.z], h.yaw, { y: 2.6, radius: 3.4 }, 'door', object => {
    for (const x of [-2.4, 0, 2.4]) for (const z of [-1.7, 1.7, 3]) { mesh(drum(.13, .15, .8, 8), wood, x, .4, z, 1, 1, 1, object); mesh(box, stone, x, .06, z, .5, .14, .5, object); }
    mesh(box, wood, 0, .84, .6, 5.6, .14, 5.2, object); mesh(box, woven, 0, 2.1, -.1, 5.1, 2.5, 3.6, object); for (let i = 0; i < 9; i++) mesh(box, wovenDark, -2.4 + i * .6, 2.1, 1.71, .05, 2.5, .03, object); for (const y of [1.3, 2.1, 2.9]) mesh(box, wovenDark, 0, y, 1.71, 5.1, .05, .03, object);
    mesh(box, dark, 0, 1.85, 1.73, 1.05, 1.95, .04, object); for (const x of [-2.4, 2.4]) mesh(drum(.07, .07, 2.4, 7), cane, x, 2.1, 3, 1, 1, 1, object); for (const s of [-1, 1]) { mesh(box, cane, s * 1.65, 1.35, 3, 1.5, .06, .06, object); for (let i = 0; i < 6; i++) mesh(box, cane, s * (.98 + i * .27), 1.12, 3, .04, .45, .04, object); }
    for (const [y, z] of [[.6, 3.35], [.3, 3.75]]) mesh(box, wood, 0, y, z, 1.3, .1, .42, object); mesh(box, thatch, 0, 3.32, 2.65, 5.9, .12, 1.6, object).rotation.x = .16; const roof = addGroup(THREE, object, 'Home roof'); winged(roof, 3.45, 6.2, 4, 1);
    const leaf = addGroup(THREE, object, 'Home door', -.48, .92, 1.78); mesh(box, matte(0x5a9a8a), .48, .92, 0, .95, 1.84, .06, leaf); mesh(round, matte(0xf2c03a), .84, .92, .06, .05, .05, .05, leaf);
    const shutters = [-1.6, 1.6].flatMap(x => { mesh(box, dark, x, 2.2, 1.73, .9, .95, .04, object); return [-1, 1].map(s => { const one = addGroup(THREE, object, 'Shutter', x + s * .45, 2.2, 1.78); mesh(box, matte(0x5a9a8a), -s * .22, 0, 0, .43, .95, .05, one); for (const y of [-.25, 0, .25]) mesh(box, matte(0x7abcaa), -s * .22, y, .03, .32, .05, .02, one); return { one, s }; }); });
    for (const [x, tint] of [[-2.1, 0xf4604a], [-1.4, 0xfff0e0], [2, 0xf6c83a]]) { mesh(drum(.2, .15, .32, 9), matte(0xc8683e), x, 1.07, 2.6, 1, 1, 1, object); mesh(round, caneGreen, x, 1.4, 2.6, .28, .26, .28, object); for (let i = 0; i < 4; i++) mesh(round, matte(tint), x + .2 * Math.sin(i * 1.7), 1.5 + .06 * i, 2.6 + .2 * Math.cos(i * 1.7), .07, .07, .07, object); }
    return (amount, time) => { leaf.rotation.y = -1.7 * amount; for (const { one, s } of shutters) one.rotation.y = s * (.5 + .05 * Math.sin(time * .9) + 1.4 * amount); };
  });
  const [bx, bz] = YARD.bench, bench = addGroup(THREE, scene, 'Bench', bx, 0, bz, 1.25); mesh(box, cane, 0, .44, 0, 1.9, .08, .7, bench); for (const x of [-.8, .8]) for (const z of [-.26, .26]) mesh(drum(.05, .05, .42, 7), dark, x, .21, z, 1, 1, 1, bench); mesh(drum(.12, .09, .12, 10), white, .65, .54, .05, 1, 1, 1, bench); mesh(drum(.26, .2, .08, 12), wovenDark, -.65, .52, .05, 1, 1, 1, bench); for (let i = 0; i < 4; i++) mesh(round, matte(0xe8a03a), -.65 + .1 * Math.sin(i * 1.6), .6, .05 + .1 * Math.cos(i * 1.6), .06, .05, .06, bench);

  // The stage of bamboo, with an arch and little red and white flags.
  const s = YARD.stage, stage = addGroup(THREE, scene, 'Stage', s.x, 0, s.z);
  for (let i = 0; i < 22; i++) mesh(drum(.15, .15, s.depth, 7).rotateX(Math.PI / 2), i % 2 ? cane : matte(0xe4c068), -s.width / 2 + .15 + i * .29, s.height - .1, 0, 1, .68, 1, stage);
  for (const x of [-3, -1.5, 0, 1.5, 3]) for (const z of [-.95, .95]) mesh(drum(.08, .09, .62, 7), dark, x, .31, z, 1, 1, 1, stage); mesh(box, woven, 0, .36, .98, s.width - .2, .42, .04, stage); for (let i = 0; i < 9; i++) mesh(box, i % 2 ? red : matte(0x2a9a9a), -2.8 + i * .7, .36, 1.01, .34, .34, .02, stage).rotation.z = Math.PI / 4;
  mesh(box, wood, 0, .16, 1.3, 1.5, .32, .5, stage);
  for (const x of [-3.05, 3.05]) { mesh(drum(.08, .1, 3.3, 8), caneGreen, x, 1.65, -.95, 1, 1, 1, stage); for (const y of [.9, 1.7, 2.5]) mesh(drum(.105, .105, .05, 8), cane, x, y, -.95, 1, 1, 1, stage); }
  const arch = new THREE.CatmullRomCurve3([[-3.05, 3.2], [-1.6, 3.55], [0, 3.68], [1.6, 3.55], [3.05, 3.2]].map(([x, y]) => new THREE.Vector3(x, y, -.95))); mesh(new THREE.TubeGeometry(arch, 24, .07, 6), caneGreen, 0, 0, 0, 1, 1, 1, stage);
  const flags = createInstances(THREE, scene, 'Red halves', box, lambert(THREE, 0xd8302e), 19), halves = createInstances(THREE, scene, 'White halves', box, lambert(THREE, 0xffffff), 19), spot = new THREE.Vector3();
  const wave = time => { for (let i = 0; i < 19; i++) { arch.getPoint((i + .5) / 19, spot); const swing = .28 * Math.sin(time * 2 + i * .7), x = s.x + spot.x, y = spot.y - .08, z = s.z + spot.z; flags.put(i, [x, y - .08 * Math.cos(swing), z + .08 * Math.sin(-swing)], [.24, .13, .02], [swing, 0, 0]); halves.put(i, [x, y - .21 * Math.cos(swing), z + .21 * Math.sin(-swing)], [.24, .13, .02], [swing, 0, 0]); } };

  // A giant angklung on one side; kendang drums and a gong on the other.
  prop('giant-angklung', 'Giant angklung', YARD.giant, .7, { y: 1.5, radius: 1.35 }, 'song', object => {
    for (const x of [-.95, .95]) { mesh(box, wood, x, .1, 0, .2, .2, 1.1, object); mesh(drum(.07, .08, 2.7, 8), dark, x * 1.02, 1.4, 0, 1, 1, 1, object); } mesh(drum(.07, .07, 2.4, 8).rotateZ(Math.PI / 2), dark, 0, 2.72, 0, 1, 1, 1, object);
    const frame = addGroup(THREE, object, 'Giant angklung frame', 0, .22, 0), tubes = modelAngklung(THREE, frame, kit, { size: 2.45, tubes: 2, ribbon: 0x2a9a9a });
    return (amount, time, phase) => { frame.position.x = .1 * amount * Math.sin(phase * 1.5); frame.rotation.z = .05 * amount * Math.sin(phase * 1.5); swingTubes(tubes, .08 + amount, phase * 1.5 + time * .8); };
  });
  prop('kendang', 'Kendang drums', YARD.drums, -.7, { y: .8, radius: 1.1 }, 'drums', object => {
    const skins = []; for (const [x, z, r, l, tilt] of [[-.35, .3, .26, .95, .35], [.42, .45, .17, .6, .3]]) { const one = addGroup(THREE, object, 'Kendang', x, .5, z); one.rotation.x = tilt; mesh(drum(r, r * .8, l, 12).rotateX(Math.PI / 2), wood, 0, 0, 0, 1, 1, 1, one); for (let i = 0; i < 6; i++) mesh(box, white, Math.sin(i / 6 * TAU) * r * .97, Math.cos(i / 6 * TAU) * r * .97, 0, .025, .025, l, one); const skin = addGroup(THREE, one, 'Drum skin', 0, 0, l / 2); mesh(drum(r * 1.04, r * 1.04, .05, 14).rotateX(Math.PI / 2), white, 0, 0, 0, 1, 1, 1, skin); mesh(drum(r * .45, r * .45, .02, 12).rotateX(Math.PI / 2), dark, 0, 0, .035, 1, 1, 1, skin); skins.push(skin); mesh(box, dark, x, .16, z, .5, .3, .4, object); }
    for (const x of [-.8, .8]) mesh(drum(.06, .07, 1.7, 7), red, x, .85, -.45, 1, 1, 1, object); mesh(box, red, 0, 1.68, -.45, 1.9, .1, .12, object); const gong = addGroup(THREE, object, 'Gong', 0, 1.62, -.45); mesh(drum(.44, .44, .1, 20).rotateX(Math.PI / 2), matte(0xd8a030), 0, -.6, 0, 1, 1, 1, gong); mesh(round, matte(0xf2c860), 0, -.6, .06, .13, .13, .08, gong); for (const x of [-.25, .25]) mesh(box, dark, x, -.14, 0, .02, .28, .02, gong);
    return (amount, time, phase) => { gong.rotation.x = .04 * Math.sin(time * 1.2) + .3 * amount * Math.sin(phase * .6); skins.forEach((skin, i) => skin.scale.setScalar(1 + .09 * amount * Math.max(0, Math.sin(phase * 1.6 + i * Math.PI)))); };
  });

  // Bamboo groves; the nearest one can be tapped.
  const groves = [[11.6, -13.2], [-16.8, .8], [-9.5, -14.6], [3.6, -16], [16.4, 6.8], [-11.5, 13], [4.5, 16.6], [-3, -17.4], [13.4, 13]], canes = createInstances(THREE, scene, 'Bamboo canes', drum(.07, .1, 7, 6).translate(0, 3.5, 0), lambert(THREE, 0x86b850), groves.length * 9), tufts = createInstances(THREE, scene, 'Bamboo leaves', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0x6ab048), groves.length * 27);
  const rustle = { gust: 0 };
  const sway = time => groves.forEach(([gx, gz], g) => { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + g, r = .3 + .9 * hash2(i, g), lean = .1 + .1 * hash2(g, i), t = lean + .025 * Math.sin(time * 1.1 + g + i * .4) + (g ? 0 : .07 * rustle.gust * Math.sin(time * 3 + i * .5)), k = .85 + .35 * hash2(i + 4, g), x = gx + Math.sin(a) * r, z = gz + Math.cos(a) * r; canes.put(g * 9 + i, [x, 0, z], k, [t, a, 0]); for (let j = 0; j < 3; j++) { const y = (3.9 + j * 1.5) * k, o = Math.sin(t) * y; tufts.put((g * 9 + i) * 3 + j, [x + Math.sin(a) * (o + .3), Math.cos(t) * y, z + Math.cos(a) * (o + .3)], [.75 - j * .1, .55, .75 - j * .1], [i, j, 0]); } } });
  prop('bamboo', 'Bamboo grove', groves[0], 0, { y: 3.6, radius: 2.4 }, 'leaves', object => { for (let i = 0; i < 4; i++) mesh(new THREE.ConeGeometry(.16, .7, 7), matte(0xa87a44), Math.sin(i * 1.7) * 1.7, .3, Math.cos(i * 1.7) * 1.7, 1, 1, 1, object); return amount => { rustle.gust = amount; }; });
  // The kolecer, a bamboo propeller on a tall pole.
  prop('kolecer', 'Kolecer', YARD.kolecer, -1.5, { y: 6, radius: 1.8 }, 'kolecer', object => {
    mesh(drum(.07, .12, 6.4, 7), cane, 0, 3.2, 0, 1, 1, 1, object); const hub = addGroup(THREE, object, 'Kolecer hub', 0, 6.3, .2), blade = new THREE.Mesh(new THREE.BoxGeometry(3.2, .2, .05), matte(0xe8c868)), tips = new THREE.Mesh(new THREE.BoxGeometry(3.24, .22, .04).translate(0, 0, .01), matte(0xd8503e)); blade.name = 'Kolecer blade'; tips.name = 'Kolecer tips'; tips.scale.set(1, .4, 1.4); hub.add(blade, tips); mesh(round, red, 0, 0, .08, .13, .13, .13, hub); mesh(box, cane, 0, 0, -.7, .06, .06, 1.2, hub); mesh(box, red, 0, .1, -1.3, .03, .5, .5, hub);
    let turned = 0, last = 0; return (amount, time) => { const dt = Math.max(0, Math.min(.1, time - last)); last = time; turned = time ? turned + dt * (2.6 + 7 * amount) : 0; blade.rotation.z = tips.rotation.z = turned; hub.rotation.y = .18 * Math.sin(time * .4); };
  });

  // Animals.
  prop('hen', 'Hen', YARD.hen, .9, { y: .5, radius: .9 }, 'hen', object => {
    const bird = (x, z, size, tint, isHen) => { const one = addGroup(THREE, object, isHen ? 'Mother hen' : 'Chick', x, 0, z), body = addGroup(THREE, one, 'Hen body', 0, .4 * size, 0), feather = matte(tint); mesh(round, feather, 0, 0, 0, .24 * size, .24 * size, .32 * size, body); if (isHen) { mesh(round, dark, 0, .2, -.32, .07, .24, .16, body); for (const k of [-1, 1]) mesh(round, matte(0x9a5228), k * .22, .02, -.02, .06, .16, .22, body); } const head = addGroup(THREE, body, 'Hen head', 0, .26 * size, .24 * size); mesh(round, feather, 0, 0, 0, .12 * size, .13 * size, .12 * size, head); mesh(new THREE.ConeGeometry(.04 * size, .11 * size, 5).rotateX(Math.PI / 2), matte(0xf2a83a), 0, -.01, .14 * size, 1, 1, 1, head); for (const k of [-1, 1]) { mesh(round, dark, k * .07 * size, .03 * size, .085 * size, .02 * size, .024 * size, .014 * size, head); mesh(drum(.018 * size, .018 * size, .22 * size, 5), matte(0xf2a83a), k * .08 * size, .1 * size, 0, 1, 1, 1, one); } if (isHen) for (let i = 0; i < 3; i++) mesh(round, red, 0, .14 - i * .02, .05 - i * .05, .025, .05, .035, head); return { one, head, x, z }; };
    const birds = [bird(0, 0, 1.15, 0xc87438, true), bird(.6, .35, .5, 0xffdc5a), bird(.15, .7, .5, 0xffe47a), bird(-.5, .45, .5, 0xffd44a), bird(-.65, -.1, .5, 0xffe06a)];
    return (amount, time, phase) => birds.forEach(({ one, head }, i) => { head.rotation.x = .45 + .45 * Math.sin(time * 1.6 + i * 1.7) * (1 - amount); one.position.y = .22 * amount * Math.abs(Math.sin(phase * .8 + i)); one.rotation.y = .5 * Math.sin(time * .5 + i * 2); });
  });
  prop('fish', 'Fish pond', YARD.pond, 0, { y: .3, radius: 1.9 }, 'splash', object => {
    const fish = [[0xf4793b, 1.5], [0xfff0e0, 1.1], [0xf2c03a, 1.8], [0xe8503e, .8]].map(([tint, r], i) => { const one = addGroup(THREE, object, 'Fish'); mesh(round, matte(tint), 0, 0, 0, .12, .13, .3, one); mesh(round, white, 0, .03, .1, .1, .1, .1, one); const tail = addGroup(THREE, one, 'Fish tail', 0, 0, -.27); mesh(new THREE.ConeGeometry(.14, .24, 4).rotateX(Math.PI / 2).scale(.35, 1.2, 1), matte(tint), 0, 0, -.08, 1, 1, 1, tail); for (const k of [-1, 1]) mesh(round, dark, k * .09, .04, .2, .02, .025, .02, one); return { one, tail, r, i }; });
    for (const [x, z, r] of [[1.4, -.8, .42], [1.9, -.2, .3], [-1.7, .9, .4], [-1.2, -1.2, .33]]) { mesh(drum(r, r, .03, 9), caneGreen, x, .07, z, 1, 1, 1, object); if (r > .35) for (let i = 0; i < 6; i++) mesh(round, matte(0xffb8d0), x + .1 * Math.sin(i), .16, z + .1 * Math.cos(i), .05, .11, .05, object).rotation.z = .4 * Math.sin(i * 2); }
    return (amount, time) => fish.forEach(({ one, tail, r, i }) => { const a = time * (.4 + i * .06) + i * 1.7, jump = amount * Math.max(0, Math.sin(time * 3.2 + i * 1.6)); one.position.set(Math.sin(a) * r * 1.2, .06 + 1.1 * jump, Math.cos(a) * r * .85); one.rotation.set(0, a + Math.PI / 2, 0); tail.rotation.y = .4 * Math.sin(time * 6 + i); });
  });
  const beast = (object, { hide, belly, size, horns, beard }) => {
    const body = addGroup(THREE, object, 'Beast body'), H = matte(hide), B = matte(belly); body.scale.setScalar(size);
    mesh(round, H, 0, 1, 0, .48, .48, .92, body); mesh(round, B, 0, .8, .05, .36, .32, .7, body); for (const x of [-.27, .27]) for (const z of [-.58, .58]) { mesh(drum(.1, .08, .75, 7), H, x, .4, z, 1, 1, 1, body); mesh(drum(.09, .1, .1, 7), dark, x, .06, z, 1, 1, 1, body); }
    const head = addGroup(THREE, body, 'Beast head', 0, 1.3, .88); mesh(round, H, 0, 0, .15, .23, .25, .34, head); mesh(round, B, 0, -.09, .42, .16, .13, .12, head); for (const k of [-1, 1]) { mesh(round, dark, k * .16, .08, .32, .034, .045, .03, head); mesh(round, H, k * .32, .02, .02, .16, .06, .08, head); const horn = mesh(new THREE.TorusGeometry(horns ? .34 : .14, horns ? .055 : .035, 6, 10, Math.PI * .7), matte(horns ? 0x5a5450 : 0xe8d8b0), k * (horns ? .3 : .12), .2, 0, 1, 1, 1, head); horn.rotation.set(horns ? -.9 : -1.4, k * .4, k > 0 ? -.6 : Math.PI - 1.6); } if (beard) mesh(new THREE.ConeGeometry(.06, .24, 5), white, 0, -.3, .4, 1, 1, 1, head).rotation.x = Math.PI;
    const tail = addGroup(THREE, body, 'Beast tail', 0, 1.2, -.88); mesh(drum(.03, .03, horns ? .7 : .25, 5), H, 0, horns ? -.34 : .1, -.05, 1, 1, 1, tail); return { body, head, tail };
  };
  prop('goat', 'Goat', YARD.goat, 1.8, { y: .9, radius: 1.15 }, 'goat', object => { const { head, tail, body } = beast(object, { hide: 0xfff4e0, belly: 0xe8c89a, size: .92, beard: true }); return (amount, time, phase) => { head.rotation.x = .3 + .22 * Math.sin(time * .9) - .6 * amount; head.rotation.z = .1 * Math.sin(time * 1.4); tail.rotation.z = .4 * Math.sin(time * 5); body.position.y = .3 * amount * Math.abs(Math.sin(phase * .8)); }; });
  prop('buffalo', 'Water buffalo', YARD.buffalo, -.9, { y: 1.3, radius: 1.6 }, 'moo', object => {
    const { head, tail, body } = beast(object, { hide: 0x7a7482, belly: 0x948e9a, size: 1.35, horns: true }), bird = addGroup(THREE, body, 'Egret', 0, 1.48, -.3); mesh(round, white, 0, .2, 0, .1, .11, .18, bird); mesh(drum(.03, .04, .3, 6), white, 0, .38, .13, 1, 1, 1, bird).rotation.x = .3; mesh(round, white, 0, .54, .18, .07, .06, .08, bird); mesh(new THREE.ConeGeometry(.02, .16, 5).rotateX(Math.PI / 2), matte(0xf2a83a), 0, .53, .31, 1, 1, 1, bird);
    return (amount, time, phase) => { head.rotation.x = .35 + .1 * Math.sin(time * .8) - .75 * amount; tail.rotation.z = .35 * Math.sin(time * 1.8); bird.position.y = 1.48 + .5 * amount * Math.abs(Math.sin(phase * .5)); bird.rotation.y = .5 * Math.sin(time * .7); };
  });

  let time = 0;
  const draw = () => { blow(time); nod(time); flit(time); wave(time); sway(time); };
  draw();
  return { targets: props.targets, update(dt) { time += Math.max(0, dt); props.update(dt); draw(); }, reset() { time = 0; props.reset(); draw(); } };
}
