import { addGroup } from '../../core/geometry.js';
import { createPatternGround, distanceToPath, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';
import { createSky } from './sky.js';

// A clearing in the rainforest of the Bukit Barisan mountains, Bengkulu: giant trees with
// buttress roots, ferns and lianas, a waterfall, a young Sumatran elephant, a siamang and a
// hornbill, two great dol drums, and the edge of a village with a Bubungan Lima house.
export const FOREST = Object.freeze({
  flower: Object.freeze({ x: 0, z: -2.5 }), dols: Object.freeze([Object.freeze([4.9, -2.1]), Object.freeze([6, -.6])]),
  elephant: Object.freeze([12.6, 1.6]), siamang: Object.freeze([-12.6, -4.6]), hornbill: Object.freeze([5.6, 4.3]), falls: Object.freeze([6.5, -16.5]), house: Object.freeze([-10.5, -16]),
});
const PATH = [[-20, 8], [-11, 3.6], [-4.4, 2.4], [0, 1.7], [5, 2.2], [10, 5], [16, 14]], STREAM = [[6.5, -14.4], [8.6, -11], [12, -9], [17, -8.4], [26, -11]];
export const forestHeight = (x, z) => { const out = Math.max(0, Math.hypot(x, z) - 21); return .2 * out * Math.min(1, out / 6); };
export function forestGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r, { flower } = FOREST;
  if (near([flower.x, flower.z], 2.8)) return 2.7;
  if (FOREST.dols.some(spot => near(spot, .95))) return 1.5;
  if (near(FOREST.hornbill, .9)) return 2.3;
  if (near(FOREST.elephant, 2.2)) return 3;
  return near(FOREST.siamang, 2.4) || near(FOREST.house, 5.4) || near(FOREST.falls, 5) ? 9 : forestHeight(x, z);
}

export function createRainforest(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
  const bark = matte(0x7a5a40), pale = matte(0xa88a68), dark = matte(0x2a262e), cream = matte(0xfff2dc), gold = matte(0xf2c03a), red = matte(0xd8402e), rock = matte(0x7e8a82), leafy = matte(0x3f9a50), wood = matte(0x9a6238), blue = matte(0x3a6ab0);
  const sky = createSky(THREE, scene, kit, { low: 0xe4f4cc, high: 0x5ab4dc, sun: [-46, 46, -60], glow: 0xfff6c8, height: 34, banks: 9 });
  scene.add(createPatternGround(THREE, { size: 130, segments: 118, jitter: .3, name: 'Forest floor', height: (x, z) => forestHeight(x, z) - (distanceToPath(STREAM, x, z) < 1 ? .16 : 0),
    tint(x, z, h) {
      const water = distanceToPath(STREAM, x, z), r = Math.hypot(x, z);
      if (water < 1) return pickTone([0x6ac8d4, 0x7ad4dc, 0x5ebccc], h); if (water < 1.5) return pickTone([0x8a9084, 0x9aa090], h);
      if (distanceToPath(PATH, x, z) < .85) return pickTone([0xa87e58, 0x9a7250, 0xb48a64], h);
      if (r < 4.6) return pickTone([0x7aa850, 0x8a9a4c, 0x6a9c48, 0x9a8a50], waves(x, z, 1.6) * .5 + h * .5);
      return pickTone(r > 18 ? [0x2f7a48, 0x3a8650, 0x286c40] : [0x4a9a4c, 0x3f8c46, 0x5aa854, 0x7a8a48], waves(x, z, 1.4) * .6 + h * .4);
    } }));
  // The giants: grey trunks on buttress roots, crowns high above, lianas between them.
  const TREES = 46, spots = [];
  for (let i = 0; spots.length < TREES; i++) { const a = hash2(i, 11) * TAU, r = 17.5 + 22 * hash2(i, 12), x = Math.sin(a) * r, z = Math.cos(a) * r; if (distanceToPath(STREAM, x, z) > 2.4 && distanceToPath(PATH, x, z) > 2 && Math.hypot(x - FOREST.falls[0], z - FOREST.falls[1]) > 11 && Math.hypot(x - FOREST.house[0], z - FOREST.house[1]) > 7 && spots.every(([px, pz]) => Math.hypot(x - px, z - pz) > 3)) spots.push([x, z]); if (i > 4000) break; }
  const trunks = createInstances(THREE, scene, 'Giant trunks', drum(.42, .72, 13, 8).translate(0, 6.5, 0), lambert(THREE, 0x9a846c), TREES), roots = createInstances(THREE, scene, 'Buttress roots', new THREE.ConeGeometry(.75, 3.4, 3).translate(0, 1.6, 0), lambert(THREE, 0x8a745e), TREES * 4), crowns = createInstances(THREE, scene, 'Crowns', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0x3a9450), TREES * 3), light = createInstances(THREE, scene, 'Sunny crowns', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0x74bc58), TREES * 2);
  spots.forEach(([x, z], i) => {
    const k = .85 + .5 * hash2(i, 13), y = forestHeight(x, z), top = y + 12.4 * k; trunks.put(i, [x, y - .2, z], k); for (let j = 0; j < 4; j++) { const a = j * TAU / 4 + i; roots.put(i * 4 + j, [x + Math.sin(a) * .62 * k, y - .1, z + Math.cos(a) * .62 * k], [k * .35, k, k], [0, a, 0]); }
    for (let j = 0; j < 3; j++) { const a = j * 2.1 + i; crowns.put(i * 3 + j, [x + Math.sin(a) * 1.9 * k, top + .5 * j, z + Math.cos(a) * 1.9 * k], [2.7 * k, 1.7 * k, 2.7 * k], [0, a, 0]); if (j < 2) light.put(i * 2 + j, [x + Math.sin(a + 1) * 1.5 * k, top + 1.5, z + Math.cos(a + 1) * 1.5 * k], [1.8 * k, 1 * k, 1.8 * k], [0, a, 0]); }
  });
  const LIANAS = 26, lianas = createInstances(THREE, scene, 'Lianas', drum(.035, .05, 7, 5).translate(0, -3.5, 0), lambert(THREE, 0x5a8a3c), LIANAS);
  // Hills of forest behind, and mist between the trees.
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, h = 12 + 9 * hash2(i, 41); mesh(new THREE.ConeGeometry(15, h, 7), matte([0x5aa07a, 0x6cb08a, 0x7abc9a][i % 3]), Math.sin(a) * 56, h / 2 + 1, Math.cos(a) * 56).rotation.y = i; }
  const mist = createInstances(THREE, scene, 'Forest mist', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xa8b8b0, flatShading: true }), 24);
  // Ferns, broad leaves, grass, mushrooms and flowers on the floor.
  const floor = []; for (let i = 0; floor.length < 250 && i < 6000; i++) { const a = hash2(i, 21) * TAU, r = 5 + 14 * Math.sqrt(hash2(i, 22)), x = Math.sin(a) * r, z = Math.cos(a) * r; if (distanceToPath(PATH, x, z) > 1.15 && distanceToPath(STREAM, x, z) > 1.5 && forestGround(x, z) < .3) floor.push([x, z]); }
  const FERNS = 60, fronds = createInstances(THREE, scene, 'Fern fronds', new THREE.ConeGeometry(.13, 1, 4).scale(1, 1, .25).translate(0, .5, 0), lambert(THREE, 0x5cb850), FERNS * 7), grass = createInstances(THREE, scene, 'Grass', new THREE.ConeGeometry(.08, .5, 4).translate(0, .25, 0), lambert(THREE, 0x3f9a48), 110), caps = createInstances(THREE, scene, 'Mushroom caps', new THREE.SphereGeometry(1, 10, 6, 0, TAU, 0, Math.PI / 2), lambert(THREE, 0xf08a4a), 40), stems = createInstances(THREE, scene, 'Mushroom stems', drum(.35, .45, 1, 6).translate(0, .5, 0), lambert(THREE, 0xfff0d8), 40), petals = createInstances(THREE, scene, 'Forest flowers', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xf0a8e0), 40);
  const sway = time => {
    for (let i = 0; i < floor.length; i++) {
      const [x, z] = floor[i], lean = .09 * Math.sin(time * 1.3 + x * .5 + z * .3);
      if (i < FERNS) for (let j = 0; j < 7; j++) fronds.put(i * 7 + j, [x, 0, z], .7 + .5 * hash2(i, 31), [.85 + lean + .12 * (j % 2), j / 7 * TAU + i, 0]);
      else if (i < 170) grass.put(i - FERNS, [x, 0, z], .8 + .7 * hash2(i, 32), [lean * 1.5, i, 0]);
      else if (i < 210) { const k = .1 + .1 * hash2(i, 33); stems.put(i - 170, [x, 0, z], [k * .6, k * 1.5, k * .6]); caps.put(i - 170, [x, k * 1.4, z], k); }
      else petals.put(i - 210, [x + lean * .4, .3 + .15 * hash2(i, 34), z], [.12, .07, .12]);
    }
    for (let i = 0; i < LIANAS; i++) { const [x, z] = spots[i % spots.length], a = i * 1.9; lianas.put(i, [x + Math.sin(a) * 2.2, 11.5, z + Math.cos(a) * 2.2], [1, .75 + .4 * hash2(i, 35), 1], [.07 * Math.sin(time * .7 + i), a, .07 * Math.cos(time * .6 + i)]); }
    for (let i = 0; i < 24; i++) { const bank = i >> 2, a = bank / 6 * TAU + .05 * Math.sin(time * .05 + bank), along = (i % 4 - 1.5) * 3; mist.put(i, [Math.sin(a) * 27 + Math.cos(a) * along, 2 + .8 * hash2(bank, 7) + .2 * Math.sin(time * .3 + i), Math.cos(a) * 27 - Math.sin(a) * along], [3, .45, 1.6]); }
  };
  // Butterflies, and dust that glows where the sun comes through.
  const wings = createInstances(THREE, scene, 'Butterflies', new THREE.CircleGeometry(.17, 8).scale(1, 1.3, 1).rotateX(-Math.PI / 2).translate(.15, 0, 0), new THREE.MeshLambertMaterial({ color: 0x4ac0f0, side: THREE.DoubleSide }), 16), dust = createInstances(THREE, scene, 'Sun dust', new THREE.IcosahedronGeometry(.035, 0), new THREE.MeshBasicMaterial({ color: 0xfff6b0 }), 50);
  const fly = time => {
    for (let i = 0; i < 8; i++) { const a = time * (.22 + .04 * (i % 3)) + i * 1.3, r = 4.6 + 4 * hash2(i, 51), x = Math.sin(a) * r, z = Math.cos(a) * r, y = 1.9 + .8 * hash2(i, 52) + .35 * Math.sin(time * 1.4 + i), beat = .9 * Math.sin(time * 8 + i); wings.put(i * 2, [x, y, z], 1, [0, a + Math.PI / 2, beat]); wings.put(i * 2 + 1, [x, y, z], [-1, 1, 1], [0, a + Math.PI / 2, -beat]); }
    for (let i = 0; i < 50; i++) { const u = (time * .04 + hash2(i, 55)) % 1; dust.put(i, [14 * hash2(i, 53) - 7 + .4 * Math.sin(time * .5 + i), 5 - 4.6 * u, 12 * hash2(i, 54) - 7], Math.sin(Math.PI * u) + .01); }
  };

  // The waterfall: a forested mountain with a gorge, where the water falls twice, to a ledge
  // and then into the pool.
  const [fx, fz] = FOREST.falls;
  prop('waterfall', 'Waterfall', [fx, fz], -.35, { y: 3.6, radius: 3 }, 'splash', object => {
    object.add(mountain(THREE));
    const block = (w, h, d, x, y, z, tint) => mesh(box, matte(tint), x, y, z, w, h, d, object);
    // The two steps of the gorge, dark wet rock with a lip at the top of each.
    block(3.4, 3.2, 2.2, 0, 1.6, -1.3, 0x66726c); block(3.4, 6.4, 3, 0, 3.2, -3.9, 0x5e6a66);
    for (const s of [-1, 1]) for (const [x, y, z, r] of [[1.75, .5, .1, .8], [1.85, 1.9, -.4, .65], [1.7, 3.2, -.9, .6], [1.9, 4.7, -2, .75], [1.7, 6.3, -2.6, .7]]) mesh(new THREE.DodecahedronGeometry(1, 0), y % 1 > .4 ? rock : matte(0x6e7a70), s * x, y, z, r, r * .9, r, object).rotation.set(y, s * x, z);
    for (const [x, y, z, w] of [[-1.25, 3.25, -.45, .8], [1.3, 3.25, -.7, .7], [-1.3, 6.45, -2.6, .75], [1.25, 6.45, -2.7, .8]]) mesh(round, leafy, x, y, z, w, .2, .55, object);
    // Water: the top stream, the high fall, the ledge, the low fall and the pool.
    const water = matte(0x8adcec);
    mesh(box, water, 0, 6.42, -3.3, 1.5, .08, 1.9, object); mesh(box, water, 0, 4.82, -2.33, 1.5, 3.25, .16, object);
    mesh(box, water, 0, 3.22, -1.25, 2, .08, 2.2, object); mesh(box, water, 0, 1.65, -.12, 2.1, 3.2, .16, object);
    mesh(drum(2.3, 2.5, .24, 16), matte(0x7ad4e4), 0, .1, 1.4, 1, 1, 1, object);
    for (let i = 0; i < 9; i++) mesh(new THREE.DodecahedronGeometry(.42, 0), rock, Math.sin(i * .42 - 1.7) * 2.7, .18, 1.2 + Math.cos(i * .42 - 1.7) * 2.2 - .3, 1, .7, 1, object).rotation.y = i;
    const streaks = Array.from({ length: 18 }, (_, i) => { const low = i < 11, one = addGroup(THREE, object, 'Water streak', (low ? -.95 : -.65) + (i * .37) % (low ? 1.9 : 1.3), 0, low ? -.01 : -2.22); mesh(box, matte(i % 3 ? 0xeafcff : 0xb4ecf6), 0, 0, 0, .09, .7, .04, one); return { one, low }; });
    const foam = Array.from({ length: 12 }, (_, i) => { const low = i < 8, one = addGroup(THREE, object, 'Foam', (low ? -1 : -.6) + (low ? i * .29 : (i - 8) * .4), low ? .28 : 3.34, (low ? .25 : -1.95) + .2 * (i % 3)); mesh(round, cream, 0, 0, 0, .25, .19, .25, one); return { one, low }; });
    return (amount, time, phase) => {
      streaks.forEach(({ one, low }, i) => { one.position.y = (low ? 2.85 : 6.05) - ((time * 2.4 + i * .7) % (low ? 2.4 : 2.3)); });
      foam.forEach(({ one, low }, i) => { one.position.y = (low ? .28 : 3.34) + (.06 + (low ? .5 : .2) * amount) * Math.abs(Math.sin(phase * .6 + i)); one.scale.setScalar(1 + .12 * Math.sin(phase * .5 + i * 2)); });
    };
  });
  // A young Sumatran elephant: it lifts its trunk and sprays water.
  prop('elephant', 'Little elephant', FOREST.elephant, -1.75, { y: 1.3, radius: 1.6 }, 'elephant', object => {
    const skin = matte(0x8e8a94), light = matte(0xaaa4ac), pink = matte(0xe8b0b0), body = addGroup(THREE, object, 'Elephant body', 0, 1.3, 0); mesh(round, skin, 0, 0, 0, .82, .8, 1.12, body); mesh(round, light, 0, -.22, .1, .68, .6, .9, body);
    for (const [x, z] of [[-.42, .62], [.42, .62], [-.42, -.62], [.42, -.62]]) { mesh(drum(.24, .28, .9, 9), skin, x, -.82, z, 1, 1, 1, body); for (const s of [-1, 0, 1]) mesh(round, cream, x + s * .12, -1.22, z + .24, .06, .06, .04, body); }
    const head = addGroup(THREE, body, 'Elephant head', 0, .45, 1.05); mesh(round, skin, 0, 0, .1, .56, .56, .52, head); mesh(round, skin, -.2, .4, .02, .26, .2, .26, head); mesh(round, skin, .2, .4, .02, .26, .2, .26, head); for (const s of [-1, 1]) { mesh(round, dark, s * .33, .08, .47, .06, .08, .05, head); mesh(round, cream, s * .33, .11, .51, .02, .025, .02, head); }
    for (let i = 0; i < 7; i++) mesh(matteHair(), dark, (i - 3) * .07, .62, 0, 1, 1, 1, head).rotation.z = (3 - i) * .15;
    const ears = [-1, 1].map(s => { const ear = addGroup(THREE, head, 'Elephant ear', s * .5, .12, -.02); mesh(round, skin, s * .27, -.05, 0, .33, .42, .07, ear); mesh(round, pink, s * .27, -.06, .04, .24, .32, .05, ear); return { ear, s }; });
    const trunk = []; let parent = head; for (let i = 0; i < 5; i++) { const part = addGroup(THREE, parent, `Trunk ${i + 1}`, 0, i ? -.27 : -.12, i ? 0 : .52); mesh(drum(.185 - i * .022, .163 - i * .022, .32, 9), i % 2 ? light : skin, 0, -.13, 0, 1, 1, 1, part); trunk.push(part); parent = part; }
    const tail = addGroup(THREE, body, 'Elephant tail', 0, .2, -1.08); mesh(drum(.03, .04, .7, 5), skin, 0, -.32, -.05, 1, 1, 1, tail); mesh(round, dark, 0, -.7, -.05, .06, .12, .06, tail);
    const drops = Array.from({ length: 10 }, (_, i) => { const one = addGroup(THREE, object, 'Water drop'); mesh(round, matte(0x9ae4f4), 0, 0, 0, .09, .11, .09, one); return { one, i }; });
    return (amount, time, phase) => {
      ears.forEach(({ ear, s }) => { ear.rotation.y = s * (.35 + .25 * Math.sin(time * 1.6) + .25 * amount * Math.sin(phase)); }); tail.rotation.z = .35 * Math.sin(time * 1.9); body.position.y = 1.3 + .02 * Math.sin(time * 1.4); head.rotation.x = -.25 * amount;
      trunk.forEach((part, i) => { part.rotation.x = -(.05 + .1 * Math.sin(time * 1.1 - i * .5)) * (1 - amount) - (i ? .5 : .9) * amount; part.rotation.z = .08 * Math.sin(time * .9 - i * .6) * (1 - amount); });
      drops.forEach(({ one, i }) => { const u = (phase * .16 + i / 10) % 1; one.position.set((i % 5 - 2) * .3 * u, 2.9 + 2.6 * u - 4.2 * u * u, 2 + .9 * u); one.scale.setScalar(Math.max(.001, amount * Math.sin(Math.PI * Math.min(1, u * 1.05)))); });
    };
  });
  function matteHair() { return drum(.012, .016, .2, 4); }
  // A siamang, black and long-armed, that swings from its branch and blows up its throat to sing.
  prop('siamang', 'Siamang', FOREST.siamang, 1.25, { y: 3.2, radius: 2.2 }, 'siamang', object => {
    mesh(drum(.36, .6, 9, 9), pale, -1.2, 4.5, -.6, 1, 1, 1, object); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .5; mesh(new THREE.ConeGeometry(.6, 2.6, 3), pale, -1.2 + Math.sin(a) * .55, 1.2, -.6 + Math.cos(a) * .55, .35, 1, 1, object).rotation.y = a; }
    mesh(drum(.13, .2, 3.8, 7), pale, .4, 5, -.2, 1, 1, 1, object).rotation.set(.12, 0, -1.45); for (const [x, y, z, r] of [[-1.2, 9.2, -.6, 2.5], [.6, 8.6, .3, 1.8], [-2.8, 8.5, .1, 1.8], [2, 5.5, -.1, .7]]) mesh(round, leafy, x, y, z, r, r * .62, r, object);
    const swing = addGroup(THREE, object, 'Siamang swing', .6, 5, -.1), fur = matte(0x2e2a30); for (const s of [-1, 1]) mesh(drum(.075, .09, 1.7, 7), fur, s * .22, -.8, 0, 1, 1, 1, swing).rotation.z = s * .1; const body = addGroup(THREE, swing, 'Siamang body', 0, -1.95, 0); mesh(round, fur, 0, 0, 0, .4, .52, .33, body);
    const head = addGroup(THREE, body, 'Siamang head', 0, .62, .1); mesh(round, fur, 0, 0, 0, .3, .29, .28, head); mesh(round, matte(0x8a7468), 0, -.02, .2, .2, .19, .11, head); for (const s of [-1, 1]) { mesh(round, dark, s * .08, .04, .3, .032, .042, .02, head); mesh(round, cream, s * .072, .055, .318, .011, .013, .008, head); } mesh(box, dark, 0, -.11, .29, .1, .018, .02, head);
    const throat = addGroup(THREE, body, 'Siamang throat', 0, .36, .27); mesh(round, matte(0xd89a90), 0, 0, 0, .14, .14, .12, throat);
    const legs = [-1, 1].map(s => { const leg = addGroup(THREE, body, 'Siamang leg', s * .2, -.38, .05); mesh(drum(.1, .07, .62, 7), fur, 0, -.28, .08, 1, 1, 1, leg).rotation.x = -.3; mesh(round, dark, 0, -.6, .2, .08, .05, .13, leg); return leg; });
    return (amount, time, phase) => { swing.rotation.z = .13 * Math.sin(time * 1.5) + .3 * amount * Math.sin(phase * .5); swing.rotation.x = .06 * Math.sin(time * 1.1); throat.scale.setScalar(1 + 1.3 * amount * (.6 + .4 * Math.sin(phase * 1.2))); head.rotation.x = -.25 * amount; head.rotation.y = .35 * Math.sin(time * .8) * (1 - amount); legs.forEach((leg, i) => { leg.rotation.x = .25 * Math.sin(time * 1.5 + i) + .4 * amount * Math.sin(phase * .7 + i * 2); }); };
  });
  // A rhinoceros hornbill on a mossy stump.
  prop('hornbill', 'Hornbill', FOREST.hornbill, -2.2, { y: 1.2, radius: .85 }, 'hornbill', object => {
    mesh(drum(.3, .42, .7, 9), bark, 0, .35, 0, 1, 1, 1, object); mesh(round, leafy, 0, .7, 0, .34, .08, .34, object); const bird = addGroup(THREE, object, 'Hornbill body', 0, 1.12, 0), black = matte(0x26242c), orange = matte(0xf08a2e);
    mesh(round, black, 0, 0, 0, .25, .33, .3, bird).rotation.x = -.35; mesh(round, cream, 0, -.2, .02, .18, .16, .18, bird); for (const s of [-1, 1]) mesh(round, gold, s * .08, -.36, .08, .035, .06, .07, bird); const tail = addGroup(THREE, bird, 'Hornbill tail', 0, -.18, -.22); mesh(box, cream, 0, -.2, -.14, .24, .56, .03, tail).rotation.x = .5; mesh(box, black, 0, -.24, -.15, .25, .12, .04, tail).rotation.x = .5;
    const wingsOf = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Hornbill wing', s * .2, .12, -.02); mesh(round, black, s * .04, -.18, -.04, .07, .3, .2, wing); return { wing, s }; });
    const head = addGroup(THREE, bird, 'Hornbill head', 0, .36, .14); mesh(round, black, 0, 0, 0, .17, .17, .17, head); mesh(new THREE.ConeGeometry(.09, .5, 7).rotateX(Math.PI / 2), cream, 0, -.02, .34, 1, 1, 1, head).rotation.x = .18; mesh(round, orange, 0, .13, .2, .06, .07, .2, head); mesh(round, orange, 0, .2, .36, .045, .06, .05, head); for (const s of [-1, 1]) { mesh(round, cream, s * .13, .04, .08, .045, .05, .04, head); mesh(round, dark, s * .15, .04, .1, .025, .03, .025, head); }
    return (amount, time, phase) => { wingsOf.forEach(({ wing, s }) => { wing.rotation.z = s * amount * (.9 + .6 * Math.sin(phase * 1.3)); }); bird.position.y = 1.12 + .14 * amount; head.rotation.y = .5 * Math.sin(time * .9) * (1 - amount); head.rotation.x = -.35 * amount + .08 * Math.sin(time * 1.6); tail.rotation.x = .1 * Math.sin(time * 1.2); };
  });
  // The dol: deep bowls of coconut wood with a cow skin, painted in bright bands (indonesia.travel).
  FOREST.dols.forEach((spot, i) => prop(`dol-${i + 1}`, `Dol drum ${i + 1}`, spot, -.7 - i * .3, { y: .6, radius: .78 }, 'dol', object => {
    for (const a of [0, 1, 2, 3]) mesh(box, wood, Math.sin(a * TAU / 4) * .42, .14, Math.cos(a * TAU / 4) * .42, .12, .3, .12, object);
    [[.56, .62, .3, .86], [.44, .56, .3, .57], [.28, .44, .22, .32]].forEach(([low, high, h, y], j) => { mesh(drum(high, low, h, 18), [[red, gold, leafy], [blue, gold, red]][i][j], 0, y, 0, 1, 1, 1, object); mesh(new THREE.TorusGeometry(high, .025, 5, 24).rotateX(Math.PI / 2), cream, 0, y + h / 2, 0, 1, 1, 1, object); });
    for (let j = 0; j < 10; j++) { const a = j / 10 * TAU; mesh(box, cream, Math.sin(a) * .6, .87, Math.cos(a) * .6, .1, .1, .03, object).rotation.set(0, a, Math.PI / 4, 'YXZ'); }
    const skin = addGroup(THREE, object, 'Dol skin', 0, 1.02, 0); mesh(drum(.6, .6, .04, 20), matte(0xf4e4c4), 0, 0, 0, 1, 1, 1, skin); mesh(drum(.2, .2, .045, 14), matte(0xd8b888), 0, 0, 0, 1, 1, 1, skin);
    return (amount, time, phase) => { skin.position.y = 1.02 - .03 * amount * Math.abs(Math.sin(phase * 1.7)); skin.scale.setScalar(1 - .03 * amount * Math.abs(Math.sin(phase * 1.7))); };
  }));
  // A Bubungan Lima house: raised on posts, a tall hipped roof, an odd number of steps (detik.com).
  prop('house', 'Bubungan Lima house', FOREST.house, .58, { y: 3.2, radius: 3.4 }, 'door', object => {
    for (const x of [-2.8, -1, 1, 2.8]) for (const z of [-1.7, 0, 1.7]) mesh(drum(.14, .16, 1.7, 8), bark, x, .85, z, 1, 1, 1, object);
    mesh(box, wood, 0, 1.75, .3, 6.8, .18, 5, object); mesh(box, matte(0xd89a5c), 0, 2.85, -.3, 6, 2.1, 3.5, object); for (let i = 0; i < 13; i++) mesh(box, wood, -3 + i * .5, 2.85, 1.47, .045, 2.1, .03, object);
    mesh(new THREE.CylinderGeometry(1.4, 4.9, 1.5, 4).rotateY(Math.PI / 4), matte(0x8a4a3a), 0, 4.55, 0, 1, 1, .72, object); mesh(new THREE.CylinderGeometry(.12, 1.5, 1.5, 4).rotateY(Math.PI / 4), matte(0xa85a42), 0, 5.95, 0, 1.15, 1, .72, object); mesh(round, gold, 0, 6.75, 0, .1, .22, .1, object);
    for (let i = 0; i < 20; i++) mesh(new THREE.ConeGeometry(.12, .24, 4).rotateX(Math.PI), gold, -3.3 + i * .347, 3.72, 2.5, 1, 1, .4, object);
    for (const x of [-3.2, -1.9, .1, 1.7, 3.2]) mesh(drum(.07, .07, 1.9, 6), wood, x, 2.75, 2.6, 1, 1, 1, object); for (const [x, w] of [[-2.55, 1.3], [1.65, 3.1]]) { mesh(box, gold, x, 2.5, 2.6, w, .07, .07, object); for (let i = 0; i < w / .26; i++) mesh(box, cream, x - w / 2 + i * .26 + .1, 2.15, 2.6, .05, .66, .05, object); }
    for (let i = 0; i < 5; i++) mesh(box, wood, -.9, 1.6 - i * .33, 3 + i * .3, 1.4, .1, .34, object);
    mesh(box, dark, -.9, 2.7, 1.48, .95, 1.7, .04, object); const door = addGroup(THREE, object, 'House door', -1.37, 1.87, 1.52); mesh(box, red, .47, .84, 0, .92, 1.66, .06, door); mesh(round, gold, .8, .8, .06, .05, .05, .05, door);
    const shutters = [-2.3, 1, 2.4].flatMap(x => { mesh(box, dark, x, 2.95, 1.48, .8, .9, .04, object); return [-1, 1].map(s => { const one = addGroup(THREE, object, 'House shutter', x + s * .4, 2.95, 1.53); mesh(box, leafy, -s * .2, 0, 0, .38, .9, .05, one); return { one, s }; }); });
    return (amount, time) => { door.rotation.y = -1.6 * amount; for (const { one, s } of shutters) one.rotation.y = s * (.8 + .04 * Math.sin(time * .8) + 1 * amount); };
  });

  let time = 0;
  const draw = () => { sky.draw(time); sway(time); fly(time); };
  draw();
  return { targets: props.targets, update(dt) { time += Math.max(0, dt); props.update(dt); draw(); }, reset() { time = 0; props.reset(); draw(); } };
}

/** The mountain round the falls, in the falls' own space: faceted rock, green above, open in the middle for the gorge. */
function mountain(THREE) {
  const group = new THREE.Group(), flat = color => lambert(THREE, color);
  group.name = 'Waterfall mountain';
  // Each side of the gorge: a steep face that climbs to a peak and falls away to the back.
  for (const s of [-1, 1]) {
    const across = 16, deep = 14, plane = new THREE.PlaneGeometry(1, 1, across, deep), at = plane.attributes.position;
    for (let i = 0; i < at.count; i++) {
      const u = at.getX(i) + .5, v = .5 - at.getY(i), x = 1.6 + 7.4 * u, z = .5 - 8 * v;
      const peak = (s < 0 ? 10.2 : 8.8) * (1 - .9 * Math.abs(u - .28) ** 1.5) * (u > .82 ? (1 - u) / .18 : 1);
      const rise = Math.min(1, v / .42) ** .65, fall = v > .62 ? Math.max(0, (1 - v) / .38) : 1, rough = hash2(i, s > 0 ? 81 : 82);
      const inner = u < .01 || v < .01 || v > .99 || u > .99;
      at.setXYZ(i, s * (x + (inner ? 0 : .35 * (rough - .5))), v < .01 || v > .99 || u > .99 ? -.2 : Math.max(-.2, peak * rise * fall + 1.1 * (rough - .5)), z + (inner ? 0 : .5 * (hash2(i, 83) - .5)));
    }
    let geometry = plane.toNonIndexed();
    const points = geometry.attributes.position, colors = [], color = new THREE.Color();
    for (let i = 0; i < points.count; i += 3) {
      const y = (points.getY(i) + points.getY(i + 1) + points.getY(i + 2)) / 3, pick = hash2(i, 84);
      color.setHex(pickTone(y > 6.2 ? [0x3f8c46, 0x4a9a4c, 0x357c42] : y > 3 && pick > .62 ? [0x5a9a48, 0x6aac54] : [0x7e8a82, 0x8a968c, 0x6e7a74, 0x747c72], hash2(i, 85)));
      for (let k = 0; k < 3; k++) colors.push(color.r, color.g, color.b);
    }
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    const side = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }));
    side.name = 'Mountain side';
    group.add(side);
  }
  // Forest on the shoulders of the mountain.
  const crowns = createInstances(THREE, group, 'Mountain trees', new THREE.IcosahedronGeometry(1, 0), flat(0x2f7a44), 46);
  for (let i = 0; i < 46; i++) {
    const s = i % 2 ? 1 : -1, x = s * (2.3 + 5.6 * hash2(i, 86)), v = .36 + .34 * hash2(i, 87), u = (Math.abs(x) - 1.6) / 7.4;
    const peak = (s < 0 ? 10.2 : 8.8) * (1 - .9 * Math.abs(u - .28) ** 1.5) * (u > .82 ? (1 - u) / .18 : 1), k = .45 + .4 * hash2(i, 88);
    crowns.put(i, [x, peak * Math.min(1, v / .42) ** .65 * (v > .62 ? (1 - v) / .38 : 1) + k * .3, .5 - 8 * v], [k, k * 1.2, k], [0, i, 0]);
  }
  return group;
}
