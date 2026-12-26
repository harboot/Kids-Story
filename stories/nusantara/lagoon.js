import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';

// Under the sea of Raja Ampat: a wide reef of many corals, a rocky shore that climbs gently up
// to the land, karst islands standing on the sea bed, fish everywhere, a turtle, clownfish,
// jellyfish, and far above the bright surface with the hulls of boats. Plankton glows at night.
export const LAGOON = Object.freeze({
  surface: 10, bed: 0, turtle: Object.freeze([5.4, 2.2, -10.5]), anemone: Object.freeze([-3.6, .6, -10]), clam: Object.freeze([3.4, -3.4]),
  // The karst islands: [x, z, radius].
  karst: Object.freeze([[15, -24, 3.6], [23, -8, 3], [-3, -38, 4], [10, -46, 3.4], [-16, -34, 3.6], [27, -34, 5], [19, 14, 3.2], [-12, 20, 3]].map(spot => Object.freeze(spot))),
});
const smoothstep = u => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); };
/** The sea bed, and the shore that climbs from it on the left and far behind, without a step. */
export function bedHeight(x, z) {
  const up = Math.max(0, -x - 9) * .62 + Math.max(0, -z - 34) * .2 * smoothstep((8 - x) / 12);
  return Math.min(12.6, up);
}
export function lagoonGround(x, z) {
  if (LAGOON.karst.some(([px, pz, r]) => Math.hypot(x - px, z - pz) < r + .8)) return 13;
  return bedHeight(x, z);
}

export function createLagoon(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props, B = LAGOON.bed, W = LAGOON.surface;
  const drum = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
  const wood = matte(0x8a5a30), rock = matte(0x7a7c78), white = matte(0xfaf8ee), red = matte(0xd8402e), black = matte(0x1c1c24);
  scene.add(createPatternGround(THREE, { size: 170, segments: 150, jitter: .2, name: 'Sea bed and shore', height: (x, z) => bedHeight(x, z) + (bedHeight(x, z) > 0 ? .25 * hash2(Math.round(x), Math.round(z)) : 0),
    tint(x, z, h) {
      const high = bedHeight(x, z);
      if (high > W + 1) return pickTone([0x58a858, 0x68b460, 0x4c984c], h);
      if (high > W - 1.2) return pickTone([0xf6e8c0, 0xf0dcac, 0xfaeecc], h);
      if (high > 0) return pickTone([0xc8c4a0, 0xb8b498, 0xd8d0a8, 0xa8a890], waves(x, z, 1.3) * .5 + h * .5);
      return pickTone([0xd8d4ac, 0xc8cca8, 0xe4dcb4, 0x9ab8a0], waves(x * .7, z, 1.6) * .6 + h * .4);
    } }));
  const water = mesh(new THREE.PlaneGeometry(170, 170).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x9ae8f4, transparent: true, opacity: .34, depthWrite: false, side: THREE.DoubleSide, fog: false }), 0, W, 0); water.name = 'Sea surface';
  const tints = [0xf06a80, 0xf2a83a, 0xb878e0, 0xf2e060, 0x58c8a0, 0xf08050, 0x60a8f0], tint = new THREE.Color();
  const many = (name, geometry, color, count, material = lambert(THREE, color)) => createInstances(THREE, scene, name, geometry, material, count);
  const paint = (instances, i, hex) => instances.mesh.setColorAt(i, tint.setHex(hex));
  /** A spot on the sea bed or up the shore; `near` 1 keeps it close to the swimmers. */
  const spot = (i, seed, width = 44, from = 8, to = -34) => { const x = -width / 2 + width * hash2(i, seed), z = to + (from - to) * hash2(i, seed + 1); return [x, bedHeight(x, z), z]; };
  const lump = new THREE.IcosahedronGeometry(1, 1), stone = new THREE.DodecahedronGeometry(1, 0), stalk = new THREE.ConeGeometry(.5, 1, 5).translate(0, .5, 0);
  // Coral gardens: branches, brain domes, flat tables, tube sponges and sea fans, in clumps.
  const branches = many('Branch coral', stalk, 0xffffff, 1100), domes = many('Brain coral', lump, 0xffffff, 230), tables = many('Table coral', new THREE.CylinderGeometry(1, .7, .16, 9), 0xffffff, 110);
  const stems = many('Table coral stems', drum(.16, .26, 1, 6), 0x9a8a78, 110), tubes = many('Tube sponges', new THREE.CylinderGeometry(.6, .42, 1, 7, 1, true).translate(0, .5, 0), 0xffffff, 260, lambert(THREE, 0xffffff, { side: THREE.DoubleSide })), fans = many('Sea fans', new THREE.CircleGeometry(1, 9, 0, Math.PI), 0xffffff, 140, lambert(THREE, 0xffffff, { side: THREE.DoubleSide }));
  for (let i = 0; i < 1100; i++) { const clump = Math.floor(i / 5), [x, , z] = spot(clump, 3), a = i * 2.4; paint(branches, i, tints[clump % 7]); branches.put(i, [x + .28 * Math.sin(a), bedHeight(x, z), z + .28 * Math.cos(a)], [.2, .4 + .8 * hash2(i, 7), .2], [.45 * Math.cos(a), 0, -.45 * Math.sin(a)]); }
  for (let i = 0; i < 230; i++) { const [x, y, z] = spot(i, 13), r = .22 + .55 * hash2(i, 15) ** 2; paint(domes, i, tints[(i + 2) % 7]); domes.put(i, [x, y + r * .3, z], [r, r * .65, r]); }
  for (let i = 0; i < 110; i++) { const [x, y, z] = spot(i, 23, 48, 6, -36), r = .35 + .7 * hash2(i, 25), h = .3 + .6 * hash2(i, 26); paint(tables, i, tints[(i * 3) % 7]); tables.put(i, [x, y + h, z], [r, 1, r], [.1 * (hash2(i, 27) - .5), i, 0]); stems.put(i, [x, y + h / 2, z], [1, h, 1]); }
  for (let i = 0; i < 260; i++) { const clump = Math.floor(i / 4), [x, , z] = spot(clump, 33), a = i * 1.7; paint(tubes, i, tints[(clump + 3) % 7]); tubes.put(i, [x + .22 * Math.sin(a), bedHeight(x, z), z + .22 * Math.cos(a)], [.2, .4 + .9 * hash2(i, 35), .2], [.2 * Math.cos(a), 0, -.2 * Math.sin(a)]); }
  for (let i = 0; i < 140; i++) { const [x, y, z] = spot(i, 43, 46, 6, -36), r = .35 + .55 * hash2(i, 45); paint(fans, i, tints[(i + 4) % 7]); fans.put(i, [x, y, z], [r, r * 1.2, r], [0, (hash2(i, 46) - .5) * 1.6, 0]); }
  const starfish = many('Starfish', new THREE.ConeGeometry(.26, .1, 5), 0xffffff, 90), urchins = many('Sea urchins', new THREE.IcosahedronGeometry(1, 0), 0x2a2238, 60), spines = many('Urchin spines', new THREE.OctahedronGeometry(1), 0x1c1830, 180);
  for (let i = 0; i < 90; i++) { const [x, y, z] = spot(i, 53, 34, 6, -24); paint(starfish, i, [0xf07030, 0x3a78e0, 0xe84a6a][i % 3]); starfish.put(i, [x, y + .09, z], 1, [0, i, 0]); }
  for (let i = 0; i < 60; i++) { const [x, y, z] = spot(i, 63, 30, 4, -22); urchins.put(i, [x, y + .14, z], .13); for (let k = 0; k < 3; k++) spines.put(i * 3 + k, [x, y + .14, z], [.02, .34, .02], [k * 1.05 - 1, i + k, (k - 1) * .8]); }
  // Rocks all the way up the shore, small and large, and boulders at the water's edge.
  const pebbles = many('Shore rocks', stone, 0x8a8880, 700), boulders = many('Shore boulders', stone, 0x6e706a, 160);
  for (let i = 0; i < 700; i++) { const x = -34 + 26 * hash2(i, 71), z = -44 + 62 * hash2(i, 72), k = .15 + .5 * hash2(i, 73) ** 2; pebbles.put(i, [x, bedHeight(x, z) + k * .3, z], [k * 1.3, k * .8, k], [0, i, .3]); }
  for (let i = 0; i < 160; i++) { const z = -44 + 62 * hash2(i, 81), x = i < 90 ? -30 + 8 * hash2(i, 82) : -22 + 13 * hash2(i, 82), k = .6 + 1.3 * hash2(i, 83) ** 2; boulders.put(i, [x, bedHeight(x, z) + k * .25, z], [k * 1.2, k * .75, k], [.2, i, .15]); }
  const green = many('Shore trees', lump, 0x3f8a48, 260), trunks = many('Shore trunks', drum(.6, 1, 1, 6), 0x6a4a30, 90);
  for (let i = 0; i < 90; i++) { const x = -46 + 14 * hash2(i, 91), z = -48 + 70 * hash2(i, 92), y = bedHeight(x, z), h = 1.4 + 1.8 * hash2(i, 93); trunks.put(i, [x, y + h / 2, z], [.2, h, .2]); for (let k = 0; k < 3; k++) green.put(i * 3 + k, [x + (k - 1) * .9, y + h + (k === 1 ? .7 : .2), z + (k % 2) * .5], [1.2, .9, 1.2]); }
  // Karst islands: grey rock from the sea bed to the sky, ledges of coral, green caps.
  LAGOON.karst.forEach(([x, z, r], i) => {
    mesh(drum(r * .8, r * 1.15, W + 1, 9), rock, x, (W + 1) / 2, z);
    for (let k = 0; k < 7; k++) { const a = k * 2.3 + i, y = 1 + k * 1.3; mesh(stone, k % 2 ? rock : matte(0x8e8a7c), x + Math.sin(a) * r * .85, y, z + Math.cos(a) * r * .85, r * .42, r * .3, r * .42); mesh(lump, matte(tints[(k + i) % 7]), x + Math.sin(a) * r * 1.12, y + r * .26, z + Math.cos(a) * r * 1.12, .34, .26, .34); }
    mesh(lump, matte(i % 2 ? 0x3f9050 : 0x2f7040), x, W + 2.2, z, r * 1.1, r * .8, r * 1.1);
  });
  // The hulls of a pinisi and a speedboat on the surface, and the anchor line to the bed.
  const hulls = addGroup(THREE, scene, 'Boats above'), dark = matte(0x5a3a24);
  mesh(round, dark, 6, W, -22, 4.4, .9, 1.3, hulls); mesh(box, white, 6, W + .55, -22, 7.6, .4, 2.3, hulls); for (const px of [4, 7.6]) mesh(drum(.1, .12, 5, 6), wood, px, W + 3, -22, 1, 1, 1, hulls); for (const px of [3.6, 7.2]) mesh(box, white, px, W + 3.6, -22, 2.2, 2.6, .08, hulls);
  mesh(round, white, -7, W, -20, 1.9, .34, .6, hulls); mesh(box, red, -7, W + .3, -20, 2.6, .22, .9, hulls);
  mesh(drum(.03, .03, W, 4), black, 9.4, W / 2, -22, 1, 1, 1, hulls); mesh(new THREE.TorusGeometry(.5, .09, 5, 12, Math.PI), black, 9.4, .5, -22, 1, 1, 1, hulls).rotation.z = Math.PI;
  // Old clay jars half buried in the sand.
  for (const [x, z, tip] of [[7.6, -6.4, .5], [8.3, -5.6, -.2], [-6.6, -15, 1.2]]) { const jar = addGroup(THREE, scene, 'Old jar', x, .3, z); jar.rotation.z = tip; mesh(lump, matte(0xa8603a), 0, 0, 0, .42, .48, .42, jar); mesh(drum(.16, .2, .3), matte(0x8a4a30), 0, .55, 0, 1, 1, 1, jar); }
  // Sea grass that sways, fish in schools, barracuda, jellyfish, sun rays, bubbles and plankton.
  const grass = many('Sea grass', new THREE.ConeGeometry(.5, 1, 3).translate(0, .5, 0), 0x3a9a60, 600);
  const SCHOOLS = [[0xf2e040, 0xf2a030, -2, -12, 7, 1.8, .24], [0x40a0f0, 0xf2e040, 8, -16, 6, 4.6, .2], [0xf07030, 0xfaf4e4, -8, -18, 5, 3.4, -.22], [0xe86aa0, 0xfaf4e4, 2, -8, 5.6, 1.2, -.3], [0xd8e4ea, 0x8aa0b0, 0, -22, 12, 6.4, .12], [0x8ae0a0, 0x2a9a80, 11, -9, 4, 2.6, .34], [0xf8f4a0, 0x303848, -12, -6, 4.5, 5, .26]], PER = 36;
  const fish = many('Reef fish', lump, 0xffffff, SCHOOLS.length * PER, lambert(THREE, 0xffffff, { emissive: 0x303030 })), tails = many('Reef fish tails', new THREE.ConeGeometry(.5, .8, 3).rotateZ(-Math.PI / 2), 0xffffff, SCHOOLS.length * PER);
  SCHOOLS.forEach(([body, tail], n) => { for (let k = 0; k < PER; k++) { paint(fish, n * PER + k, body); paint(tails, n * PER + k, tail); } });
  const jelly = many('Jellyfish', new THREE.SphereGeometry(.5, 9, 6, 0, TAU, 0, Math.PI / 2), 0, 16, new THREE.MeshLambertMaterial({ color: 0xf0c0f0, emissive: 0x704078, transparent: true, opacity: .72, side: THREE.DoubleSide })), strands = many('Jellyfish strands', drum(.015, .008, .8, 4).translate(0, -.4, 0), 0xf0c0f0, 80);
  const rays = many('Sun rays', new THREE.CylinderGeometry(.35, 1.5, W, 7, 1, true).translate(0, W / 2, 0), 0, 14, new THREE.MeshBasicMaterial({ color: 0xc8f8ff, transparent: true, opacity: .07, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }));
  const bubbles = many('Bubbles', lump, 0, 90, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x508090, transparent: true, opacity: .7 }));
  const plankton = many('Glowing plankton', new THREE.OctahedronGeometry(1), 0, 220, new THREE.MeshBasicMaterial({ color: 0xa8fff0, fog: false }));
  prop('turtle', 'Sea turtle', [LAGOON.turtle[0], LAGOON.turtle[2]], -1, { y: LAGOON.turtle[1], radius: 1.1 }, 'bubbles', object => {
    const swimmer = addGroup(THREE, object, 'Turtle body', 0, LAGOON.turtle[1], 0), shell = matte(0x5a7a38), plate = matte(0x8a9a48), skin = matte(0x9ac090); mesh(round, shell, 0, .06, 0, .6, .26, .75, swimmer); mesh(round, matte(0xe8d8a0), 0, -.08, 0, .5, .14, .64, swimmer); for (let i = 0; i < 7; i++) mesh(round, plate, i ? .32 * Math.sin(i * 1.05) : 0, i ? .25 : .31, i ? .42 * Math.cos(i * 1.05) : 0, .15, .05, .17, swimmer); mesh(round, skin, 0, .08, .88, .2, .18, .24, swimmer); for (const s of [-1, 1]) mesh(round, black, s * .15, .13, 1, .04, .045, .035, swimmer);
    const flippers = [[-1, .4], [1, .4], [-1, -.5], [1, -.5]].map(([s, z], i) => { const flipper = addGroup(THREE, swimmer, 'Flipper', s * .45, 0, z); mesh(round, skin, s * (i < 2 ? .42 : .24), 0, -.08, i < 2 ? .48 : .28, .05, .18, flipper).rotation.y = s * .35; return flipper; });
    return (amount, time) => { const t = time * 2 + amount * 3; flippers.forEach((flipper, i) => { flipper.rotation.z = (i % 2 ? 1 : -1) * .35 * Math.sin(t + (i > 1 ? 1.4 : 0)); }); swimmer.position.y = LAGOON.turtle[1] + .2 * Math.sin(time * .8) + .9 * amount; swimmer.position.x = .6 * Math.sin(time * .35); swimmer.rotation.x = -.25 * amount; };
  });
  prop('clownfish', 'Clownfish home', [LAGOON.anemone[0], LAGOON.anemone[2]], .3, { y: LAGOON.anemone[1], radius: 1 }, 'bubbles', object => {
    const by = LAGOON.anemone[1], pink = matte(0xf090b0), orange = matte(0xf27a20); mesh(round, rock, 0, .25, 0, .8, .45, .7, object);
    const arms = Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, r = .5 * Math.sqrt(i / 22), arm = addGroup(THREE, object, 'Anemone arm', Math.sin(a) * r, B + .55, Math.cos(a) * r); mesh(drum(.035, .06, .5, 5), pink, 0, .25, 0, 1, 1, 1, arm); return arm; });
    const clowns = [0, 1, 2].map(i => { const clown = addGroup(THREE, object, 'Clownfish', 0, by, 0); mesh(round, orange, 0, 0, 0, .24, .15, .09, clown); for (const x of [-.04, .12]) mesh(round, white, x, 0, 0, .035, .152, .095, clown); mesh(new THREE.ConeGeometry(.11, .18, 3), orange, -.29, 0, 0, 1, 1, .4, clown).rotation.z = -Math.PI / 2; mesh(round, black, .19, .03, .07, .025, .025, .02, clown); return clown; });
    return (amount, time) => { arms.forEach((arm, i) => { arm.rotation.z = .25 * Math.sin(time * 1.6 + i); arm.rotation.x = .2 * Math.cos(time * 1.3 + i * .7); }); clowns.forEach((clown, i) => { const a = time * .9 + amount * 2 + i * 2.1, r = .55 + .5 * amount; clown.position.set(Math.sin(a) * r, by + .12 * i + .1 * Math.sin(time * 3 + i), Math.cos(a) * r * .7); clown.rotation.y = a; }); };
  });
  prop('clam', 'Giant clam', LAGOON.clam, -.4, { y: .5, radius: 1 }, 'bubbles', object => {
    const shell = matte(0xc8c0a8), lip = matte(0x2aa8c0);
    for (let i = 0; i < 7; i++) { const a = -1.2 + i * .4; mesh(round, shell, Math.sin(a) * .55, .2, Math.cos(a) * .2 - .1, .2, .2, .55, object).rotation.y = a * .5; }
    const lid = addGroup(THREE, object, 'Clam lid', 0, .34, -.45); for (let i = 0; i < 7; i++) { const a = -1.2 + i * .4; mesh(round, shell, Math.sin(a) * .55, .08, .45 + Math.cos(a) * .2, .2, .12, .5, lid).rotation.y = a * .5; mesh(round, lip, Math.sin(a) * .72, 0, .65 + Math.cos(a) * .3, .13, .06, .13, lid); }
    const pearl = mesh(round, new THREE.MeshBasicMaterial({ color: 0xfff8f0 }), 0, .34, .15, .16, .16, .16, object); pearl.name = 'Pearl';
    return (amount, time) => { lid.rotation.x = -.25 - .7 * amount - .05 * Math.sin(time * 1.3); };
  });
  const dark2 = new THREE.Color(0x102040), bright = new THREE.Color(0xffffff), shade = new THREE.Color();
  let time = 0;
  const lagoon = {
    targets: props.targets, night: 0,
    update(dt) { time += Math.max(0, dt); props.update(dt); draw(); },
    reset() { time = 0; lagoon.night = 0; props.reset(); draw(); },
  };
  function draw() {
    const { night } = lagoon;
    water.material.color.copy(shade.setHex(0x9ae8f4).lerp(dark2, night));
    for (let i = 0; i < 600; i++) { const [x, y, z] = spot(Math.floor(i / 4), 101, 46, 7, -36); grass.put(i, [x + .1 * (i % 4), y, z + .07 * (i % 3)], [.11, .5 + .8 * hash2(i, 103), .09], [.12 * Math.sin(time * 1.5 + i), 0, .2 * Math.sin(time + i * 2)]); }
    SCHOOLS.forEach(([, , cx, cz, r, y0, speed], n) => {
      for (let k = 0; k < PER; k++) {
        const way = Math.sign(speed), along = time * speed + n * 2.2 - (k % 9) * .075 * way, out = r + (k % 4) * .32, x = cx + Math.sin(along) * out * 1.25, z = cz + Math.cos(along) * out * .7, y = y0 + Math.floor(k / 9) * .28 + .1 * Math.sin(time * 3 + k), face = along + (way < 0 ? Math.PI : 0), long = n === 4 ? 2.2 : 1;
        fish.put(n * PER + k, [x, y, z], [.18 * long, .1, .06], [0, face, 0]); tails.put(n * PER + k, [x - Math.cos(face) * .22 * long, y, z + Math.sin(face) * .22 * long], [.14, .16, .03], [0, face + .25 * Math.sin(time * 9 + k), 0]);
      }
    });
    for (let i = 0; i < 16; i++) {
      const beat = Math.sin(time * 2 + i), x = -12 + 26 * hash2(i, 111), z = -26 + 22 * hash2(i, 112), y = 3.5 + 4.5 * hash2(i, 113) + .5 * Math.sin(time * .6 + i);
      jelly.put(i, [x, y, z], [.7 + .12 * beat, .7 - .16 * beat, .7 + .12 * beat]);
      for (let k = 0; k < 5; k++) strands.put(i * 5 + k, [x + Math.sin(k * 1.26) * .2, y, z + Math.cos(k * 1.26) * .2], 1, [.2 * Math.sin(time * 1.6 + k), 0, .2 * Math.cos(time * 1.3 + k + i)]);
    }
    for (let i = 0; i < 14; i++) rays.put(i, [-22 + 44 * hash2(i, 121), 0, -34 + 30 * hash2(i, 122)], [1, 1, 1], [.08, 0, .22 + .05 * Math.sin(time * .5 + i)]);
    for (let i = 0; i < 90; i++) { const u = (time * (.1 + .08 * hash2(i, 19)) + hash2(i, 21)) % 1; bubbles.put(i, [-14 + 28 * hash2(i, 23) + .14 * Math.sin(time * 2 + i), u * (W - .2), -30 + 30 * hash2(i, 25)], .03 + .06 * hash2(i, 27)); }
    for (let i = 0; i < 220; i++) plankton.put(i, [-18 + 36 * hash2(i, 131) + .3 * Math.sin(time * .5 + i), .6 + 8 * hash2(i, 132) + .2 * Math.sin(time + i), -30 + 32 * hash2(i, 133)], Math.max(.001, night * (.035 + .03 * hash2(i, 134)) * (1 + .5 * Math.sin(time * 3 + i))));
  }
  draw();
  return lagoon;
}
