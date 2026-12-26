import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';
import { createSky } from './sky.js';

// A dark peat river in the swamp forest of Central Kalimantan: two jetties, the great tree
// whose branch leans over the water, pandan along the banks, a Dayak huma betang (a long house
// on tall posts), proboscis monkeys, hornbills, a kingfisher, fish and the gentle rain.
export const RIVER = Object.freeze({
  near: 5.4, far: -9.5, deck: .45,
  jetty: Object.freeze({ x: -5.9, z: -1.9, width: 4.6, depth: 3 }), landing: Object.freeze({ x: 6.6, z: -2.2, width: 3.6, depth: 2.6 }),
  tree: Object.freeze([3.6, -6.4]), branch: Object.freeze([.6, 2.7, -4.8]), male: Object.freeze([-4.4, 3.1, -7.4]), bekantan: Object.freeze([-12, -10.6]), house: Object.freeze([10, -15]), lily: Object.freeze([3.8, 3.3]), bird: Object.freeze([-4.6, 3.6]),
});
export function riverGround(x, z) {
  const near = (px, pz, r) => Math.hypot(x - px, z - pz) < r;
  for (const pier of [RIVER.jetty, RIVER.landing]) if (Math.abs(x - pier.x) < pier.width / 2 + .4 && Math.abs(z - pier.z) < pier.depth / 2 + .4) return 2.6;
  if (near(...RIVER.tree, 2) || near(RIVER.branch[0], RIVER.branch[2], 2.4) || near(RIVER.male[0], RIVER.male[2], 2) || near(...RIVER.bekantan, 2.5) || near(...RIVER.house, 7)) return 9;
  if (near(...RIVER.lily, 1) || near(...RIVER.bird, 1)) return 1.4;
  return z > RIVER.near || z < RIVER.far ? .5 : 0;
}

export function createRiver(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
  const bark = matte(0x7a5238), dark = matte(0x2a262e), cream = matte(0xfff2dc), gold = matte(0xf2c03a), red = matte(0xd8402e), wood = matte(0xa8743e), plank = matte(0xbc8a50), leafy = matte(0x3f9a50), deep = matte(0x2f7a48);
  const sky = createSky(THREE, scene, kit, { low: 0xdcf0d8, high: 0x66b0d8, sun: [-50, 48, -60], glow: 0xfff4c0, height: 32, banks: 10 });
  const wet = z => z < RIVER.near && z > RIVER.far;
  // The bed drops away from both banks, sandy in the shallows and dark green in the deep.
  const depth = (x, z) => .25 + 1.45 * Math.sin(Math.PI * (z - RIVER.far) / (RIVER.near - RIVER.far)) ** .6 + .18 * Math.sin(x * .7) * Math.sin(z * 1.3);
  scene.add(createPatternGround(THREE, { size: 130, segments: 120, jitter: .28, name: 'River and banks', height: (x, z) => (wet(z) ? -depth(x, z) : .08),
    tint(x, z, h) {
      if (wet(z)) {
        const d = depth(x, z) + .25 * (h - .5);
        return pickTone(d < .8 ? [0xd8c480, 0xc8b470, 0xb8a864] : d < 1.3 ? [0x7a9a5a, 0x6a8c54, 0x86a262] : [0x2f6458, 0x285a52, 0x3a6c5c], h);
      }
      return pickTone([0x3f8c46, 0x4a9a4c, 0x367e42, 0x5aa854], waves(x, z, 1.4) * .6 + h * .4);
    } }));
  // The water: clear enough to see how deep the river is, over stones, weeds, sunken logs and fish.
  const width = RIVER.near - RIVER.far, surface = new THREE.Mesh(new THREE.PlaneGeometry(130, width).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x4ab4b0, emissive: 0x0c3a38, transparent: true, opacity: .42, depthWrite: false }));
  surface.name = 'River water'; surface.position.set(0, -.05, (RIVER.near + RIVER.far) / 2); scene.add(surface);
  const inRiver = (i, seed) => { const x = hash2(i, seed) * 40 - 20, z = RIVER.far + .7 + (width - 1.4) * hash2(i, seed + 1); return [x, -depth(x, z), z]; };
  const stones = createInstances(THREE, scene, 'River stones', new THREE.DodecahedronGeometry(1, 0), lambert(THREE, 0x8a9484), 90), weeds = createInstances(THREE, scene, 'Water weeds', new THREE.ConeGeometry(.07, 1, 4).translate(0, .5, 0), lambert(THREE, 0x3f8a4a), 150);
  const logs = createInstances(THREE, scene, 'Sunken logs', new THREE.CylinderGeometry(.16, .22, 2.4, 7).rotateZ(Math.PI / 2), lambert(THREE, 0x5a4230), 9);
  for (let i = 0; i < 90; i++) { const [x, y, z] = inRiver(i, 41); stones.put(i, [x, y + .05, z], [.14 + .24 * hash2(i, 43), .1 + .12 * hash2(i, 44), .14 + .2 * hash2(i, 45)], [0, i, 0]); }
  for (let i = 0; i < 9; i++) { const [x, y, z] = inRiver(i, 47); logs.put(i, [x, y + .2, z], 1, [0, i * 1.9, .08]); }
  const fish = createInstances(THREE, scene, 'River fish', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xf29a4a, { emissive: 0x3a1c08 }), 22), tails = createInstances(THREE, scene, 'Fish tails', new THREE.ConeGeometry(1, 1, 3).rotateZ(-Math.PI / 2), lambert(THREE, 0xf8c070), 22);
  const swim = time => {
    for (let i = 0; i < 22; i++) { const way = i % 2 ? 1 : -1, x = (((hash2(i, 51) * 30 + way * time * (.4 + .3 * hash2(i, 52))) % 30) + 30) % 30 - 15, z = RIVER.far + 1.5 + (width - 3) * hash2(i, 53) + .3 * Math.sin(time + i), y = -.3 - .45 * hash2(i, 54); fish.put(i, [x, y, z], [.26, .09, .07]); tails.put(i, [x - way * .32, y, z], [way * .18, .2, .03], [0, .25 * Math.sin(time * 7 + i), 0]); }
    for (let i = 0; i < 150; i++) { const bunch = i % 30, [x, y, z] = inRiver(bunch, 57), a = i * 2.4; weeds.put(i, [x + .22 * Math.sin(a), y, z + .22 * Math.cos(a)], [1, .45 + .45 * hash2(i, 59), 1], [.14 * Math.sin(time * 1.4 + i), 0, .14 * Math.sin(time + i * 2)]); }
  };
  // Ripples of light drift down the river.
  const RIPPLES = 70, ripples = createInstances(THREE, scene, 'Ripples', new THREE.BoxGeometry(1, 1, 1), lambert(THREE, 0xc8f4ec, { emissive: 0x2a5a54 }), RIPPLES);
  const flow = time => { for (let i = 0; i < RIPPLES; i++) { const x = ((hash2(i, 3) * 40 + time * (.35 + .2 * hash2(i, 4))) % 40) - 20, z = RIVER.far + .8 + (RIVER.near - RIVER.far - 1.6) * hash2(i, 5); ripples.put(i, [x, -.035, z], [.35 + .7 * hash2(i, 6), .015, .045]); } };
  // Piers on stilts.
  for (const pier of [RIVER.jetty, RIVER.landing]) {
    const deck = addGroup(THREE, scene, 'Jetty', pier.x, 0, pier.z), n = Math.round(pier.width / .42);
    for (let i = 0; i < n; i++) mesh(box, i % 2 ? wood : plank, -pier.width / 2 + (i + .5) * pier.width / n, RIVER.deck - .06, 0, pier.width / n - .03, .12, pier.depth, deck);
    for (let i = 0; i <= 3; i++) for (const s of [-1, 1]) mesh(drum(.1, .11, 2.5, 7), bark, -pier.width / 2 + i * pier.width / 3, RIVER.deck - 1.05, s * (pier.depth / 2 - .1), 1, 1, 1, deck);
  }
  // The swamp forest on both banks.
  const spots = [];
  for (let i = 0; spots.length < 80 && i < 5000; i++) { const x = hash2(i, 11) * 70 - 35, z = i % 4 ? RIVER.far - 1 - 24 * hash2(i, 12) : RIVER.near + 6 + 20 * hash2(i, 12); if (Math.hypot(x - RIVER.house[0], z - RIVER.house[1]) > 8 && Math.hypot(x - RIVER.bekantan[0], z - RIVER.bekantan[1]) > 4 && spots.every(([a, b]) => Math.hypot(x - a, z - b) > 2.4)) spots.push([x, z]); }
  const N = spots.length, trunks = createInstances(THREE, scene, 'Swamp trunks', drum(.18, .34, 7, 7).translate(0, 3.5, 0), lambert(THREE, 0x8a6a50), N), crowns = createInstances(THREE, scene, 'Swamp crowns', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0x3a9450), N * 2), sunny = createInstances(THREE, scene, 'Sunny crowns', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0x78bc58), N);
  spots.forEach(([x, z], i) => { const k = .7 + .7 * hash2(i, 13), top = 6.8 * k; trunks.put(i, [x, -.1, z], k); crowns.put(i * 2, [x, top, z], [2.1 * k, 1.5 * k, 2.1 * k], [0, i, 0]); crowns.put(i * 2 + 1, [x + 1.1 * k, top - 1.1 * k, z + .5], [1.4 * k, 1 * k, 1.4 * k], [0, i, 0]); sunny.put(i, [x - .6 * k, top + 1.1 * k, z + .4], [1.3 * k, .9 * k, 1.3 * k], [0, i, 0]); });
  // More kinds of trees: coconut and sago palms, nipah at the water, bamboo, tall forest giants
  // and trees in flower. `bank(i)` gives places behind the far bank, and far off on the near one.
  const bank = (i, seed, back = 24) => {
    const across = hash2(i, seed) * 56 - 28, out = hash2(i, seed + 1);
    if (i % 4) return [across, RIVER.far - 1.2 - back * out];
    return [across, Math.abs(across) > 20 ? RIVER.near + 1.5 + 14 * out : RIVER.near + 12.5 + 14 * out];
  };
  const clear = ([x, z]) => Math.hypot(x - RIVER.house[0], z - RIVER.house[1]) > 7.5 && Math.hypot(x - RIVER.bekantan[0], z - RIVER.bekantan[1]) > 3;
  const grove = (name, geometry, color, count) => createInstances(THREE, scene, name, geometry, lambert(THREE, color), count);
  const palms = grove('Palm trunks', drum(.14, .24, 6, 7).translate(0, 3, 0), 0xa88a62, 20), fronds = grove('Palm fronds', new THREE.ConeGeometry(.3, 3, 4).scale(1, 1, .18).translate(0, 1.5, 0), 0x4aa83a, 160), nuts = grove('Palm nuts', new THREE.IcosahedronGeometry(1, 0), 0x8a5a2a, 60);
  for (let i = 0; i < 20; i++) { const spot = bank(i, 61, 14), k = clear(spot) ? .7 + .5 * hash2(i, 63) : .001, [x, z] = spot, top = 6 * k; palms.put(i, [x, 0, z], k); for (let j = 0; j < 8; j++) fronds.put(i * 8 + j, [x, top, z], k, [1.05 + .35 * (j % 2), j / 8 * TAU + i, 0]); for (let j = 0; j < 3; j++) nuts.put(i * 3 + j, [x + .25 * Math.sin(j * 2.1) * k, top - .25 * k, z + .25 * Math.cos(j * 2.1) * k], .19 * k); }
  const nipah = grove('Nipah palms', new THREE.ConeGeometry(.2, 2.6, 4).scale(1, 1, .2).translate(0, 1.3, 0), 0x7ab83a, 180);
  for (let i = 0; i < 180; i++) { const clump = i % 18 - 9, x = clump * 3.3 + 1.3 * Math.sin(clump * 5), z = RIVER.far - .9 - .8 * hash2(Math.floor(i % 18), 65); nipah.put(i, [x, 0, z], .7 + .5 * hash2(i, 66), [.2 + .5 * hash2(i, 67), i * 2.4, 0]); }
  const canes = grove('Bamboo canes', drum(.06, .08, 5.5, 6).translate(0, 2.75, 0), 0xc8c04a, 84), sprays = grove('Bamboo leaves', new THREE.IcosahedronGeometry(1, 0), 0x86c24a, 84);
  for (let i = 0; i < 84; i++) { const clump = Math.floor(i / 12), spot = [[-19, -14], [-8.5, -17.5], [-1.5, -20], [20, -13], [-23, 9], [23, 10], [3, -27]][clump], a = i * 2.4, r = .2 + .75 * hash2(i, 68), x = spot[0] + Math.sin(a) * r, z = spot[1] + Math.cos(a) * r, k = .7 + .6 * hash2(i, 69), lean = .12 + .14 * hash2(i, 70); canes.put(i, [x, 0, z], k, [lean * Math.cos(a), 0, -lean * Math.sin(a)]); sprays.put(i, [x + Math.sin(a) * lean * 5 * k, 5.4 * k, z + Math.cos(a) * lean * 5 * k], [.7, .28, .7], [0, i, 0]); }
  const boles = grove('Giant boles', drum(.3, .55, 12, 8).translate(0, 6, 0), 0xc8b8a0, 14), heads = grove('Giant crowns', new THREE.IcosahedronGeometry(1, 1), 0x2f7a3a, 42);
  for (let i = 0; i < 14; i++) { const x = -30 + i * 4.6 + 2 * hash2(i, 71), z = -23 - 13 * hash2(i, 72), k = .85 + .4 * hash2(i, 73); boles.put(i, [x, 0, z], k); [[0, 0, 0, 2.7], [-2, -.9, .5, 1.8], [1.9, -.7, .3, 2]].forEach(([dx, dy, dz, r], j) => heads.put(i * 3 + j, [x + dx * k, 12 * k + dy * k, z + dz], [r * k, r * .55 * k, r * k], [0, i + j, 0])); }
  const stems = grove('Flowering stems', drum(.13, .2, 3, 6).translate(0, 1.5, 0), 0x8a6a50, 16), blooms = [grove('Yellow blooms', new THREE.IcosahedronGeometry(1, 1), 0xf2c83a, 16), grove('Pink blooms', new THREE.IcosahedronGeometry(1, 1), 0xf08aa8, 16), grove('Young leaves', new THREE.IcosahedronGeometry(1, 1), 0x9ad04a, 16)];
  for (let i = 0; i < 16; i++) { const spot = bank(i + 30, 75, 9), k = clear(spot) ? .8 + .5 * hash2(i, 77) : .001, [x, z] = spot; stems.put(i, [x, 0, z], k); blooms.forEach((bloom, j) => bloom.put(i, [x, 3.3 * k, z], j === i % 3 ? [1.4 * k, 1.1 * k, 1.4 * k] : .001, [0, i, 0])); }
  // Pandan: fans of long leaves at the water's edge.
  const CLUMPS = 46, blades = createInstances(THREE, scene, 'Pandan', new THREE.ConeGeometry(.12, 1.6, 4).scale(1, 1, .25).translate(0, .8, 0), lambert(THREE, 0x6ab84a), CLUMPS * 8);
  const sway = time => { for (let i = 0; i < CLUMPS; i++) { const x = hash2(i, 21) * 44 - 22, z = i % 3 ? RIVER.far + .2 - .5 * hash2(i, 22) : RIVER.near + .2 + .8 * hash2(i, 22), lean = .08 * Math.sin(time * 1.2 + i); for (let j = 0; j < 8; j++) blades.put(i * 8 + j, [x, 0, z], (z > 0 ? .55 : .9) + .4 * hash2(i, j), [.55 + .3 * (j % 3) / 2 + lean, j / 8 * TAU + i, 0]); } };
  // Dragonflies over the water.
  const wings = createInstances(THREE, scene, 'Dragonflies', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0x6ae0e8, { emissive: 0x104a50 }), 18);
  const flit = time => { for (let i = 0; i < 6; i++) { const x = 9 * Math.sin(time * (.21 + .03 * i) + i * 2), z = -3 + 4.5 * Math.sin(time * (.33 + .02 * i) + i), y = .7 + .3 * Math.sin(time * 2 + i), a = time + i, beat = .06 * Math.sin(time * 30 + i); wings.put(i * 3, [x, y, z], [.04, .035, .16], [0, a, 0]); wings.put(i * 3 + 1, [x, y + beat, z], [.16, .01, .045], [0, a, 0]); wings.put(i * 3 + 2, [x, y, z + .1], .05); } };

  // The great tree and its leaning branch, where the orangutans sit.
  const [tx, tz] = RIVER.tree, [bx, by, bz] = RIVER.branch;
  prop('tree', 'Great tree', RIVER.tree, 0, { y: 2, radius: 1.3 }, 'leaves', object => {
    mesh(drum(.5, .85, 11.8, 10), bark, 0, 3.7, 0, 1, 1, 1, object); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; mesh(new THREE.ConeGeometry(.45, 3.6, 3), bark, Math.sin(a) * .7, -.1, Math.cos(a) * .7, .5, 1, 1, object).rotation.y = a; }
    const limb = new THREE.CatmullRomCurve3([[0, 2.9, 0], [bx - tx + 1.3, by - .22, bz - tz - .1], [bx - tx, by - .22, bz - tz], [bx - tx - 2.6, by - .05, bz - tz + .2]].map(p => new THREE.Vector3(...p))); mesh(new THREE.TubeGeometry(limb, 30, .2, 8), bark, 0, 0, 0, 1, 1, 1, object);
    const crown = addGroup(THREE, object, 'Tree crown', 0, 9, 0); for (const [x, y, z, r] of [[0, 1, 0, 3.4], [-2.8, .2, .6, 2.4], [2.6, .4, .2, 2.5], [-.6, 2.6, -.8, 2.3], [-4.6, -1.4, 1.4, 1.5]]) mesh(round, leafy, x, y, z, r, r * .6, r, crown);
    const vines = [-2.2, -.9, 1.2].map((x, i) => { const vine = addGroup(THREE, object, 'Vine', x, 8, .6 - i * .5); mesh(drum(.035, .045, 3 + i, 5), deep, 0, -(3 + i) / 2, 0, 1, 1, 1, vine); for (let j = 0; j < 4; j++) mesh(round, leafy, .1 * (j % 2 ? 1 : -1), -.6 - j * .65, 0, .16, .07, .1, vine); return vine; });
    return (tapped, time, phase) => { const amount = Math.max(tapped, river.rustle); crown.rotation.z = .008 * Math.sin(time) + .03 * amount * Math.sin(phase); vines.forEach((vine, i) => { vine.rotation.z = .05 * Math.sin(time * 1.1 + i) + .18 * amount * Math.sin(phase * .7 + i); }); };
  });
  // The male's own tree behind.
  const [mx, my, mz] = RIVER.male; mesh(drum(.3, .55, 11, 8), bark, mx - .7, 3.2, mz - .6); mesh(drum(.16, .2, 2.4, 7), bark, mx + .1, my - .2, mz - .1).rotation.z = Math.PI / 2; for (const [x, y, z, r] of [[-.8, 5.8, -.8, 2.2], [1, 5.2, -1.2, 1.6], [-2.4, 4.8, -.6, 1.5]]) mesh(round, leafy, mx + x, my + y - 1.4, mz + z, r, r * .6, r);
  // A young proboscis monkey family: long noses, pale bellies.
  prop('bekantan', 'Proboscis monkey', RIVER.bekantan, .6, { y: 3.2, radius: 1.6 }, 'bekantan', object => {
    mesh(drum(.22, .36, 3, 8), bark, 0, 1.3, 0, 1, 1, 1, object); mesh(drum(.14, .14, 2.6, 7), bark, 0, 2.8, .2, 1, 1, 1, object).rotation.z = Math.PI / 2; for (const x of [-1.4, 1.4]) mesh(round, leafy, x, 4.4, -.6, 1.3, .8, 1.3, object);
    const monkeys = [[-.6, 1], [.7, .65]].map(([x, k], i) => { const one = addGroup(THREE, object, 'Monkey', x, 2.95, .3), fur = matte(0xc8823a), pale = matte(0xe8d0b0); one.scale.setScalar(k * 1.3); mesh(round, fur, 0, .35, 0, .26, .36, .24, one); mesh(round, pale, 0, .28, .14, .19, .25, .14, one); const head = addGroup(THREE, one, 'Monkey head', 0, .85, .04); mesh(round, fur, 0, 0, 0, .2, .2, .19, head); mesh(round, matte(0xe0a888), 0, -.02, .13, .13, .13, .08, head); mesh(round, matte(0xd89070), 0, -.09, .24, .065, .13, .07, head); for (const s of [-1, 1]) { mesh(round, dark, s * .06, .04, .2, .025, .03, .018, head); mesh(drum(.06, .05, .5), fur, s * .26, .28, .1, 1, 1, 1, one).rotation.z = s * .35; mesh(drum(.07, .05, .4), pale, s * .15, -.02, .28, 1, 1, 1, one).rotation.x = 1.1; } const tail = addGroup(THREE, one, 'Monkey tail', 0, .1, -.2); mesh(drum(.04, .05, .9, 6), pale, 0, -.45, -.05, 1, 1, 1, tail); return { one, head, tail, i }; });
    return (amount, time, phase) => monkeys.forEach(({ one, head, tail, i }) => { one.position.y = 2.95 + .35 * amount * Math.abs(Math.sin(phase * .8 + i)); head.rotation.y = .5 * Math.sin(time * .8 + i * 2); tail.rotation.z = .25 * Math.sin(time * 1.5 + i); });
  });
  // The huma betang: one long house for many families, high on its posts (indonesia.travel).
  prop('house', 'Huma betang long house', RIVER.house, -.45, { y: 3.4, radius: 4.6 }, 'door', object => {
    for (let x = -5.4; x <= 5.4; x += 1.2) for (const z of [-1.3, 1.3]) mesh(drum(.15, .18, 2.4, 8), bark, x, 1.2, z, 1, 1, 1, object);
    mesh(box, wood, 0, 2.45, .3, 11.8, .2, 4, object); mesh(box, plank, 0, 3.45, -.2, 11.2, 1.8, 2.8, object); for (let i = 0; i < 26; i++) mesh(box, wood, -5.4 + i * .43, 3.45, 1.22, .045, 1.8, .03, object);
    for (const s of [-1, 1]) mesh(box, matte(0x8a5a3a), 0, 4.95, -.2 + s * .95, 12.4, .14, 2.4, object).rotation.x = s * .62; mesh(box, dark, 0, 5.65, -.2, 12.6, .16, .2, object);
    for (const x of [-6.3, 6.3]) for (const s of [-1, 1]) mesh(box, gold, x, 5.9, -.2 + s * .22, .14, .9, .14, object).rotation.x = s * .55;
    for (let i = 0; i < 22; i++) mesh(box, i % 3 === 0 ? red : i % 3 === 1 ? gold : dark, -5.4 + i * .515, 2.66, 2.3, .2, .2, .05, object).rotation.z = Math.PI / 4;
    for (let i = 0; i < 6; i++) mesh(box, wood, 0, 2.2 - i * .36, 2.45 + i * .28, 1.1, .1, .32, object);
    const doors = [-3.6, 0, 3.6].map((x, i) => { mesh(box, dark, x, 3.25, 1.24, .9, 1.45, .04, object); const door = addGroup(THREE, object, 'Betang door', x - .43, 2.55, 1.28); mesh(box, i === 1 ? red : leafy, .43, .7, 0, .86, 1.42, .06, door); return door; });
    return amount => doors.forEach(door => { door.rotation.y = -1.6 * amount; });
  });
  // Water lilies with a frog, and a kingfisher on its stake.
  prop('lily', 'Water lilies', RIVER.lily, 0, { y: .3, radius: 1 }, 'splash', object => {
    const pads = [[0, 0, .55], [-.7, .35, .4], [.6, .45, .36]].map(([x, z, r], i) => { const pad = addGroup(THREE, object, 'Lily pad', x, .03, z); mesh(drum(r, r, .05, 14), leafy, 0, 0, 0, 1, 1, 1, pad); if (i) for (let j = 0; j < 6; j++) mesh(round, matte(0xf8a0c8), Math.sin(j) * .1, .14, Math.cos(j) * .1, .08, .12, .08, pad); return pad; });
    const frog = addGroup(THREE, object, 'Frog', 0, .16, 0), skin = matte(0x8ad03a); mesh(round, skin, 0, .05, 0, .2, .15, .24, frog); for (const s of [-1, 1]) { mesh(round, skin, s * .1, .2, .13, .07, .07, .07, frog); mesh(round, dark, s * .1, .21, .19, .028, .032, .02, frog); mesh(round, skin, s * .2, -.04, -.05, .08, .06, .15, frog); }
    return (amount, time, phase) => { frog.position.y = .16 + .9 * amount * Math.abs(Math.sin(phase * .6)); pads.forEach((pad, i) => { pad.position.y = .03 + .015 * Math.sin(time * 1.6 + i); }); };
  });
  prop('kingfisher', 'Kingfisher', RIVER.bird, .7, { y: 1, radius: .8 }, 'hornbill', object => {
    mesh(drum(.07, .1, 3, 7), bark, 0, -.4, 0, 1, 1, 1, object); const bird = addGroup(THREE, object, 'Kingfisher body', 0, 1.24, 0), blue = matte(0x2aa0e0), orange = matte(0xf08a2e);
    mesh(round, blue, 0, 0, 0, .14, .17, .19, bird); mesh(round, orange, 0, -.05, .08, .11, .12, .13, bird); mesh(round, blue, 0, .19, .05, .12, .11, .12, bird); mesh(new THREE.ConeGeometry(.035, .28, 6).rotateX(Math.PI / 2), red, 0, .17, .28, 1, 1, 1, bird); for (const s of [-1, 1]) mesh(round, dark, s * .08, .22, .13, .02, .024, .018, bird); mesh(box, blue, 0, -.06, -.25, .09, .03, .2, bird);
    const flaps = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Kingfisher wing', s * .12, .05, -.02); mesh(round, matte(0x1a78b8), s * .03, -.05, -.04, .05, .13, .14, wing); return { wing, s }; });
    return (amount, time, phase) => { bird.position.y = 1.24 + .9 * amount * Math.abs(Math.sin(phase * .25)); flaps.forEach(({ wing, s }) => { wing.rotation.z = s * amount * (1 + .6 * Math.sin(phase * 1.6)); }); bird.rotation.y = .3 * Math.sin(time * .9); };
  });

  // Hornbills that cross the river (`flight` 0..1), and fine rain (`rain` 0..1).
  const birds = [0, 1, 2].map(i => {
    const bird = addGroup(THREE, scene, `Hornbill ${i + 1}`), black = matte(0x26242c);
    mesh(round, black, 0, 0, 0, .22, .22, .5, bird); mesh(round, black, 0, .14, .48, .15, .15, .15, bird); mesh(new THREE.ConeGeometry(.08, .46, 7).rotateX(Math.PI / 2), cream, 0, .11, .82, 1, 1, 1, bird); mesh(round, matte(0xf08a2e), 0, .24, .7, .055, .07, .18, bird); mesh(box, cream, 0, 0, -.62, .3, .04, .5, bird);
    const flaps = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Flying wing', s * .18, .05, 0); mesh(round, black, s * .55, 0, 0, .65, .045, .27, wing); mesh(round, cream, s * 1.1, 0, -.06, .25, .046, .17, wing); return { wing, s }; });
    return { bird, flaps };
  });
  const DROPS = 260, drops = createInstances(THREE, scene, 'Rain', new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: .7 }), DROPS);
  let time = 0;
  const river = {
    targets: props.targets, rain: 0, flight: 0, rustle: 0,
    update(dt) { time += Math.max(0, dt); props.update(dt); draw(); },
    reset() { time = 0; river.rain = river.flight = river.rustle = 0; props.reset(); draw(); },
  };
  const draw = () => {
    sky.draw(time); flow(time); swim(time); sway(time); flit(time);
    for (let i = 0; i < DROPS; i++) { const y = 7 - ((hash2(i, 31) * 7 + time * 7) % 7), k = hash2(i, 32) < river.rain ? 1 : .001; drops.put(i, [16 * hash2(i, 33) - 8, y, 11 * hash2(i, 34) - 8], [.015 * k, .26 * k, .015 * k]); }
    birds.forEach(({ bird, flaps }, i) => { const u = river.flight; bird.visible = u > .001 && u < .999; bird.position.set(-17 + 34 * u - i * 2.1, 5.2 + .7 * i + .4 * Math.sin(time * 3 + i), -5.5 - i * .8); bird.rotation.y = Math.PI / 2; flaps.forEach(({ wing, s }) => { wing.rotation.z = s * .55 * Math.sin(time * 6 + i); }); });
  };
  draw();
  return river;
}
