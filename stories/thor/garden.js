import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { createHall } from './asgard.js';
import { TAU, createInstances, createPropSet, ease, lambert } from './props.js';

// Freya's garden in Folkvang, on a spring morning: blossom trees, roses, a pond with swans, a
// fountain, her golden harp and the flowery wagon that her two cats pull.
export const GARDEN = Object.freeze({
  edge: 24, pond: Object.freeze([-6.6, -5, 3.1]), fountain: Object.freeze([-1.2, -6.8]), harp: Object.freeze([4.9, -3.6]), wagon: Object.freeze([7.2, -5.4]), arch: Object.freeze([1.9, -8.6]),
  sunflowers: Object.freeze([-5.4, 1.6]), swing: Object.freeze([8.2, 1.2]), mushrooms: Object.freeze([-3.9, -2.6]), hive: Object.freeze([-9, 1.2]), hall: Object.freeze([2.6, -19]),
});
const A = GARDEN, onPond = (x, z) => Math.hypot((x - A.pond[0]) / 1.2, z - A.pond[1]) + .22 * Math.sin(Math.atan2(x - A.pond[0], z - A.pond[1]) * 3) < A.pond[2];
const onPath = (x, z) => Math.hypot(x * .9, z - .4) < 2.9 + .25 * Math.sin(Math.atan2(x, z) * 5) || (z > 0 && Math.abs(x + .5 * Math.sin(z * .4)) < 1.05) || (z < 0 && z > -13 && Math.abs(x - 1.9 * ease(-z / 7)) < .95);

/** What the camera must clear at (x, z). */
export function gardenGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (near(A.hall, 8)) return 10; if (near(A.arch, 2)) return 4.2; if (near(A.fountain, 1.6)) return 2.7; if (near(A.harp, 1)) return 2.3; if (near(A.wagon, 2)) return 2.2; if (near(A.sunflowers, 1.3)) return 2.9; if (near(A.swing, 1.9)) return 4; if (near(A.mushrooms, .9)) return 1;
  if (TREES.some(([tx, tz]) => near([tx, tz], 2))) return 4.6;
  return 0;
}
const TREES = Object.freeze([[-9.4, -8.6, 1.15], [-3.9, -11.4, 1.25], [8.9, -10, 1.2], [11, -2.6, 1.1], [10.6, 5.8, 1.15], [-11.4, -2.4, 1.1], [-9.6, 6.4, 1.2], [5.6, 10.4, 1.15], [-4.6, 11, 1.1], [13.6, -8, 1.3], [-14, 3, 1.3], [15, 1.6, 1.2], [0, 15.4, 1.3], [-14.5, -9.5, 1.35], [10, 14, 1.3], [-12, 12.6, 1.3]].map(Object.freeze));

export function createGarden(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, gold = lambert(THREE, 0xe8b23c, { emissive: 0x2a1a00 });
  const wood = matte(0xb07a4c), bark = matte(0x8a5e44), marble = matte(0xf2ebe2), shade = matte(0xd8cfc8), leaf = matte(0x6cae5a), leafDark = matte(0x4f9450), pink = matte(0xf59ab4), rose = matte(0xe0607e), white = matte(0xffffff), yellow = matte(0xf8cc58), violet = matte(0xb49af0), water = lambert(THREE, 0x7ccff0, { emissive: 0x103c50 }), black = matte(0x2a2024);
  const drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), ring = (r, tube, n = 20) => new THREE.TorusGeometry(r, tube, 6, n);
  scene.add(createPatternGround(THREE, { size: 64, segments: 144, jitter: .2, name: 'Garden ground', smooth: onPond,
    height: (x, z) => { const r = Math.hypot(x, z); return r < A.edge ? 0 : -1.5 * (r - A.edge) - .8 * hash2(Math.round(x), Math.round(z)); },
    tint(x, z, h) {
      if (Math.hypot(x, z) > A.edge - .4) return pickTone([0x9a9088, 0x8a8280, 0xa89c90], h);
      if (onPond(x, z)) return pickTone([0x6cc4ea, 0x7ccff0, 0x5cb6e0, 0x92dcf6], waves(x * 1.5, z * 1.5) * .8 + h * .2);
      if (onPond(x * .93 - .45, z * .93 - .34)) return h < .5 ? 0xe8dcc0 : 0xdccfae;
      if (onPath(x, z)) return h > .92 ? 0xf6b8c8 : pickTone([0xefe0c6, 0xe4d2b4, 0xf5e9d4, 0xdac6a6], waves(x * 1.6, z * 1.6) * .5 + h * .5);
      if (h < .07) return [0xf7b6c8, 0xfff2a8, 0xd2c0f4][Math.floor(h * 42.8)];
      return pickTone([0x74b45c, 0x84c066, 0x94cc70, 0xa8d880], waves(x * 1.4, z * 1.4) + (h - .5) * .35);
    } }));
  createHall(THREE, scene, { x: A.hall[0], z: A.hall[1], scale: .95 });
  for (const [x, z, yaw] of [[-18, -9, .9], [19, 7, -1.9], [-16, 13, 2.3]]) createHall(THREE, scene, { x, z, yaw, scale: .42, detail: false });

  const set = createPropSet(THREE, scene, sound), { prop } = set;
  prop('fountain', 'Fountain', A.fountain, 0, { y: 1.1, radius: 1.5 }, 'splash', object => {
    mesh(drum(1.4, 1.5, .5, 18), marble, 0, .25, 0, 1, 1, 1, object); mesh(ring(1.4, .1, 24).rotateX(Math.PI / 2), gold, 0, .5, 0, 1, 1, 1, object); mesh(drum(1.3, 1.3, .03, 18), water, 0, .47, 0, 1, 1, 1, object); mesh(drum(.16, .26, 1.2, 10), marble, 0, 1, 0, 1, 1, 1, object); mesh(drum(.7, .2, .3, 14), marble, 0, 1.6, 0, 1, 1, 1, object); mesh(ring(.69, .05).rotateX(Math.PI / 2), gold, 0, 1.75, 0, 1, 1, 1, object); mesh(drum(.62, .62, .03, 14), water, 0, 1.74, 0, 1, 1, 1, object); mesh(round, gold, 0, 1.95, 0, .13, .2, .13, object);
    const drops = createInstances(THREE, object, 'Fountain drops', new THREE.IcosahedronGeometry(1, 0), water, 64); let run = 0;
    return (amount, time, phase, dt) => { run = dt ? run + dt * .75 : 0; for (let i = 0; i < 64; i++) { const k = (run + hash2(i, 1)) % 1, a = i * 2.39996, r = (.55 + .5 * hash2(i, 2)) * k * 1.35, top = .55 + 1.1 * amount; drops.put(i, [Math.sin(a) * r, 2 + 4 * top * k * (1 - k) - 1.5 * k * k, Math.cos(a) * r], (.045 + .03 * amount) * Math.sin(Math.PI * Math.min(1, k * 1.05))); } };
  });
  prop('harp', 'Golden harp', A.harp, -.6, { y: 1.1, radius: 1.05 }, 'harp', object => {
    const harp = addGroup(THREE, object, 'Harp frame'); mesh(drum(.45, .55, .16, 14), wood, 0, .08, 0, 1, 1, 1, harp); mesh(drum(.06, .09, 2, 8), gold, -.55, 1.12, 0, 1, 1, 1, harp); mesh(drum(.12, .2, 1.75, 8), wood, .3, .95, 0, 1, 1, 1, harp).rotation.z = -.5; mesh(new THREE.TorusGeometry(.66, .07, 6, 16, Math.PI * .8), gold, .1, 1.72, 0, 1, .55, 1, harp).rotation.z = .1; mesh(round, gold, -.55, 2.18, 0, .13, .15, .13, harp); for (let i = 0; i < 4; i++) mesh(round, [pink, white, yellow, violet][i], -.55 + .07 * Math.sin(i * 2), .5 + i * .38, .07, .07, .07, .05, harp);
    const strings = Array.from({ length: 8 }, (_, i) => { const string = addGroup(THREE, harp, 'Harp string', -.42 + i * .13, .35 + i * .13, 0); mesh(box, matte(0xfff4cc), 0, (1.5 - i * .12) / 2, 0, .014, 1.5 - i * .12, .014, string); return string; });
    return (amount, time, phase) => strings.forEach((string, i) => { string.rotation.x = .05 * amount * Math.sin(phase * 2 - i * .8); string.position.z = .03 * amount * Math.sin(phase * 2 - i * .8); });
  });
  // The wagon her cats pull: a shell of roses on golden wheels.
  prop('wagon', 'Flower wagon', A.wagon, -.9, { y: 1, radius: 1.7 }, 'bellRing', object => {
    const cart = addGroup(THREE, object, 'Wagon body', 0, .9, 0); mesh(new THREE.SphereGeometry(1, 14, 7, 0, TAU, Math.PI / 2, Math.PI / 2), rose, 0, .15, 0, 1, .75, .8, cart); mesh(ring(1, .07, 24).rotateX(Math.PI / 2), gold, 0, .15, 0, 1, 1, .8, cart); mesh(new THREE.SphereGeometry(.98, 12, 7, 0, Math.PI, 0, Math.PI / 2).rotateY(-Math.PI / 2), pink, -.05, .15, 0, .95, .95, .78, cart); mesh(box, white, .1, .18, 0, .8, .14, 1.1, cart); mesh(drum(.05, .06, 2.1, 7).rotateZ(Math.PI / 2), wood, 1.75, -.35, 0, 1, 1, 1, cart); mesh(round, gold, 2.82, -.35, 0, .1, .1, .1, cart);
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; mesh(round, [white, yellow, violet, pink][i % 4], Math.sin(a) * 1.04, .2, Math.cos(a) * .85, .12, .1, .12, cart); }
    const wheels = [-1, 1].map(s => { const wheel = addGroup(THREE, object, 'Wagon wheel', 0, .62, s * .92); mesh(ring(.56, .07, 20), gold, 0, 0, 0, 1, 1, 1, wheel); for (let i = 0; i < 4; i++) mesh(box, wood, 0, 0, 0, 1.08, .07, .06, wheel).rotation.z = i * Math.PI / 4; mesh(round, yellow, 0, 0, s * .05, .14, .14, .08, wheel); return wheel; });
    return (amount, time, phase) => { const roll = .3 * amount * Math.sin(phase * .5); cart.position.x = .56 * roll; cart.position.y = .9 + .04 * amount * Math.sin(phase * 2); wheels.forEach(wheel => { wheel.position.x = .56 * roll; wheel.rotation.z = -roll; }); };
  });
  prop('rose-arch', 'Rose arch', A.arch, .2, { y: 2, radius: 1.9 }, 'bloom', object => {
    for (const s of [-1, 1]) mesh(drum(.1, .13, 2.5, 8), marble, s * 1.35, 1.25, 0, 1, 1, 1, object); mesh(new THREE.TorusGeometry(1.35, .1, 6, 20, Math.PI), marble, 0, 2.5, 0, 1, 1, 1, object);
    const roses = Array.from({ length: 24 }, (_, i) => { const k = i / 23, side = k < .3 ? -1 : k > .7 ? 1 : 0, a = (k - .3) / .4 * Math.PI, p = side ? [side * 1.35, side < 0 ? .3 + k / .3 * 2.1 : 2.4 - (k - .7) / .3 * 2.1] : [-1.35 * Math.cos(a), 2.5 + 1.35 * Math.sin(a)]; mesh(round, i % 2 ? leaf : leafDark, p[0], p[1], -.02, .26, .24, .2, object); const bloom = addGroup(THREE, object, 'Arch rose', p[0] + .08 * Math.sin(i * 4), p[1], .16); mesh(round, [rose, pink, white][i % 3], 0, 0, 0, .15, .15, .1, bloom); mesh(round, [pink, rose, yellow][i % 3], 0, 0, .07, .075, .075, .05, bloom); return bloom; });
    return (amount, time, phase) => roses.forEach((bloom, i) => bloom.scale.setScalar(1 + .04 * Math.sin(time * 1.4 + i) + .45 * amount * Math.max(0, Math.sin(phase * .8 - i * .28))));
  });
  // Sunflowers that dance.
  prop('sunflowers', 'Sunflowers', A.sunflowers, .9, { y: 1.5, radius: 1.3 }, 'dance', object => {
    const flowers = [[0, 0, 2.3], [-.7, .15, 1.8], [.7, .1, 1.95], [.25, .6, 1.35]].map(([x, z, h], i) => { const flower = addGroup(THREE, object, 'Sunflower', x, 0, z); mesh(drum(.05, .07, h, 6), leafDark, 0, h / 2, 0, 1, 1, 1, flower); for (const s of [-1, 1]) mesh(round, leaf, s * .2, h * (.4 + .12 * s), 0, .22, .05, .12, flower).rotation.z = s * .4; const face = addGroup(THREE, flower, 'Sunflower face', 0, h, .06); face.rotation.x = .1; for (let p = 0; p < 12; p++) { const a = p / 12 * TAU; mesh(round, p % 2 ? yellow : matte(0xffb93c), Math.sin(a) * .32, Math.cos(a) * .32, 0, .1, .17, .04, face).rotation.z = -a; } mesh(round, matte(0x7a4a2c), 0, 0, .03, .25, .25, .08, face); for (const s of [-1, 1]) mesh(round, white, s * .09, .05, .1, .045, .05, .02, face); for (const s of [-1, 1]) mesh(round, black, s * .09, .05, .12, .022, .026, .012, face); mesh(new THREE.TorusGeometry(.09, .016, 5, 10, Math.PI).rotateZ(Math.PI), pink, 0, -.03, .11, 1, 1, 1, face); return { flower, face, i }; });
    return (amount, time, phase) => { for (const { flower, face, i } of flowers) { flower.rotation.z = .04 * Math.sin(time * 1.1 + i) + .2 * amount * Math.sin(phase * .9 + i * .5); face.rotation.z = -.22 * amount * Math.sin(phase * .9 + i * .5); flower.scale.y = 1 + .06 * amount * Math.sin(phase * 1.8 + i); } };
  });
  prop('swing', 'Flower swing', A.swing, -1.3, { y: 1.5, radius: 1.6 }, 'creak', object => {
    for (const s of [-1, 1]) for (const f of [-1, 1]) mesh(drum(.07, .09, 3, 7), marble, s * 1.2, 1.45, f * .45, 1, 1, 1, object).rotation.x = -f * .3; mesh(drum(.08, .08, 2.7, 8).rotateZ(Math.PI / 2), gold, 0, 2.86, 0, 1, 1, 1, object); for (let i = 0; i < 9; i++) mesh(round, [pink, white, leaf][i % 3], -1.2 + i * .3, 2.92, .04, .14, .11, .13, object);
    const seat = addGroup(THREE, object, 'Swing seat', 0, 2.82, 0); for (const s of [-1, 1]) { mesh(box, matte(0xe8d6a8), s * .55, -1.05, 0, .04, 2.1, .04, seat); for (let i = 0; i < 3; i++) mesh(round, [rose, yellow, violet][i], s * .55, -.5 - i * .5, .04, .08, .08, .06, seat); } mesh(box, wood, 0, -2.12, 0, 1.3, .09, .45, seat); mesh(round, pink, 0, -2.04, 0, .5, .08, .2, seat);
    return (amount, time, phase) => { seat.rotation.x = .06 * Math.sin(time * 1.2) + .42 * amount * Math.sin(phase * .42); };
  });
  prop('mushrooms', 'Mushroom ring', A.mushrooms, .4, { y: .5, radius: .9 }, 'plop', object => {
    const caps = [[0, 0, 1], [-.5, .2, .7], [.5, .1, .78], [.12, .5, .55], [-.3, -.35, .6]].map(([x, z, s], i) => { const cap = addGroup(THREE, object, 'Mushroom', x, 0, z); mesh(drum(.1 * s, .14 * s, .5 * s, 8), white, 0, .25 * s, 0, 1, 1, 1, cap); mesh(new THREE.SphereGeometry(.34 * s, 10, 5, 0, TAU, 0, Math.PI / 2), i % 2 ? violet : rose, 0, .44 * s, 0, 1, .85, 1, cap); for (let d = 0; d < 5; d++) { const a = d * 1.26 + i; mesh(round, white, Math.sin(a) * .22 * s, .65 * s, Math.cos(a) * .22 * s, .055 * s, .03 * s, .055 * s, cap); } return cap; });
    return (amount, time, phase) => caps.forEach((cap, i) => { const hop = Math.sin(phase * .9 - i * .7); cap.position.y = .3 * amount * Math.max(0, hop); cap.scale.set(1 - .1 * amount * hop, 1 + .14 * amount * hop, 1 - .1 * amount * hop); });
  });
  // Two swans on the pond between water lilies.
  prop('swans', 'Swans', [A.pond[0], A.pond[1]], 0, { y: .6, radius: 1.7 }, 'swan', object => {
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 1.1 + 1.5 * hash2(i, 3); mesh(drum(.27, .27, .03, 9), i % 2 ? leaf : leafDark, Math.sin(a) * r * 1.15, .03, Math.cos(a) * r, 1, 1, 1, object); if (i % 3 === 0) for (let p = 0; p < 6; p++) { const b = p / 6 * TAU; mesh(round, p % 2 ? pink : white, Math.sin(a) * r * 1.15 + Math.sin(b) * .08, .1, Math.cos(a) * r + Math.cos(b) * .08, .06, .09, .06, object); } }
    const swans = [0, 1].map(i => { const swan = addGroup(THREE, object, 'Swan'); mesh(round, white, 0, .2, 0, .3, .24, .5, swan); mesh(new THREE.ConeGeometry(.17, .4, 5).rotateX(-Math.PI / 2 + .5), white, 0, .36, -.5, 1, 1, 1, swan); for (let n = 0; n < 6; n++) { const k = n / 5; mesh(round, white, 0, .3 + .72 * k, .42 + .16 * Math.sin(k * 4.4), .1 - .02 * k, .12, .1 - .02 * k, swan); } mesh(round, white, 0, 1.08, .4, .11, .1, .15, swan); mesh(new THREE.ConeGeometry(.05, .2, 5).rotateX(Math.PI / 2), matte(0xf0943a), 0, 1.05, .61, 1, 1, 1, swan); for (const s of [-1, 1]) mesh(round, black, s * .085, 1.11, .47, .018, .022, .018, swan); const wings = [-1, 1].map(s => { const wing = addGroup(THREE, swan, 'Swan wing', s * .2, .34, .08); mesh(round, shade, s * .1, 0, -.14, .13, .16, .42, wing); return { wing, s }; }); return { swan, wings, i }; });
    return (amount, time, phase) => { for (const { swan, wings, i } of swans) { const a = time * .16 + i * Math.PI, r = 1.45; swan.position.set(Math.sin(a) * r * 1.2, .02 * Math.sin(time * 1.5 + i), Math.cos(a) * r); swan.rotation.y = a + Math.PI / 2; for (const { wing, s } of wings) wing.rotation.z = s * amount * (.75 + .5 * Math.sin(phase * 1.2)); } };
  });

  // Blossom trees, flower beds, grass, falling petals and butterflies (instanced).
  const crowns = createInstances(THREE, scene, 'Blossom crowns', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff, { emissive: 0x201018 }), TREES.length * 7), trunks = createInstances(THREE, scene, 'Blossom trunks', drum(.2, .34, 2.4, 7), bark, TREES.length);
  TREES.forEach(([x, z, s], i) => { trunks.put(i, [x, 1.15 * s, z], s, [0, i, .06 * Math.sin(i * 3)]); [[0, 3.3, 0, 1.3], [-1.1, 2.8, .2, .95], [1.1, 2.85, -.1, 1], [.1, 2.7, 1.05, .95], [-.1, 2.7, -1.05, .95], [.6, 3.95, .2, .8], [-.6, 3.9, -.2, .78]].forEach(([dx, dy, dz, k], j) => { crowns.put(i * 7 + j, [x + dx * s, dy * s, z + dz * s], [k * s, k * s * .8, k * s], [0, i + j, 0]); crowns.color(i * 7 + j, pickTone(i % 3 === 2 ? [0xffffff, 0xfdeef4, 0xf8e0ec] : [0xf8a8c0, 0xfbbfd0, 0xf592b0, 0xfdd4e0], hash2(i, j))); }); });
  const spots = []; for (let i = 0; spots.length < 300 && i < 1500; i++) { const a = i * 2.39996 + 1, r = 22 * Math.sqrt(hash2(i, 11)), x = Math.sin(a) * r, z = Math.cos(a) * r; if (r > 3.6 && !onPath(x, z) && !onPond(x * .92 - .5, z * .92 - .4) && (gardenGround(x, z) === 0 || r > 9) && Math.hypot(x - A.hall[0], z - A.hall[1]) > 7.5) spots.push([x, z, hash2(i, 7)]); }
  const petals = createInstances(THREE, scene, 'Garden flowers', new THREE.ConeGeometry(.17, .15, 6).rotateX(Math.PI), lambert(THREE, 0xffffff, { emissive: 0x201c20 }), spots.length), hearts = createInstances(THREE, scene, 'Flower hearts', new THREE.IcosahedronGeometry(.055, 0), gold, spots.length), blades = createInstances(THREE, scene, 'Grass', new THREE.ConeGeometry(.05, .42, 3), lambert(THREE, 0xffffff), spots.length * 2);
  spots.forEach(([x, z, h], i) => { const s = .8 + h * .7; petals.put(i, [x, .38 * s, z], s, [.15, h * 6, 0]); hearts.put(i, [x, .46 * s, z], s); petals.color(i, pickTone([0xffffff, 0xf8cc58, 0xf27a9a, 0x9ab0f4, 0xf6a860, 0xc09af0], h)); for (const k of [0, 1]) { blades.put(i * 2 + k, [x + k * .07, .17 * s, z + k * .05], s, [k * .25, h * 6, k * .2]); blades.color(i * 2 + k, k ? 0x5ca04c : 0x78b85c); } });
  const edging = createInstances(THREE, scene, 'Path stones', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffffff), 34); for (let i = 0; i < 34; i++) { const a = i / 34 * TAU, r = 3.5 + .28 * Math.sin(a * 5), x = Math.sin(a) * r / .9, z = .4 + Math.cos(a) * r, gap = (Math.abs(x) < 1.5 && z > 0) || (z < -2 && x > -.3 && x < 2.2); edging.put(i, [x, .07, z], gap ? .0001 : [.2, .14, .17], [0, i, 0]); edging.color(i, i % 2 ? 0xf4ece2 : 0xdcd0c4); }
  const falling = createInstances(THREE, scene, 'Falling petals', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xfbb4c8, { emissive: 0x301820 }), 110), wings = createInstances(THREE, scene, 'Butterfly wings', new THREE.CircleGeometry(.13, 5).rotateX(-Math.PI / 2).translate(.11, 0, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), 24);
  for (let i = 0; i < 24; i++) wings.color(i, [0xfff0a0, 0x9ad0ff, 0xffc890, 0xd8b0ff][(i >> 1) % 4]);
  let time = 0, blow = 0;
  const garden = {
    targets: set.targets, /** A strong wind that makes the petals race, 0..1. */ storm: 0,
    update(dt) {
      const step = dt > 0 ? dt : 0; time += step; blow += step * (1 + 5 * garden.storm); set.update(step);
      for (let i = 0; i < 110; i++) { const k = (blow * (.05 + .03 * hash2(i, 1)) + hash2(i, 2)) % 1, size = .05 + .03 * hash2(i, 5); falling.put(i, [-11 + 22 * hash2(i, 3) - 1.6 * k + .6 * Math.sin(blow * .9 + i), 5.5 * (1 - k), -11 + 22 * hash2(i, 4) + .5 * Math.cos(blow * .7 + i)], [size * ease(Math.min(1, k * 8)), size * .3, size * 1.4], [blow + i, i, blow * .8]); }
      for (let i = 0; i < 12; i++) { const a = time * (.15 + .015 * i) + i * 2.1, r = 4.6 + i % 5, at = [Math.sin(a) * r, 1.1 + .5 * Math.sin(time * .9 + i), Math.cos(a) * r - .5], beat = .3 + .7 * Math.sin(time * 7 + i); wings.put(i * 2, at, 1, [0, a, beat]); wings.put(i * 2 + 1, at, [-1, 1, 1], [0, a, -beat]); }
    },
    reset() { time = blow = garden.storm = 0; set.reset(); garden.update(0); },
  };
  garden.update(0);
  return garden;
}

/** The bouquet in Thor's hand: `petals` 1..0 (the storm blows them off) and `stems` 1..0. */
export function createBouquet(THREE, hand, kit) {
  const { mesh, round, matte } = kit, bunch = addGroup(THREE, hand, 'Bouquet', 0, -.09, .04), blooms = []; bunch.rotation.x = Math.PI / 2 - .15;
  for (let i = 0; i < 7; i++) { const a = i * 2.4, r = i ? .1 : 0, x = Math.sin(a) * r, z = Math.cos(a) * r, y = .34 - r * .5; const stem = mesh(new THREE.CylinderGeometry(.008, .01, .42, 5), matte(0x5ca04c), x * .5, .14, z * .5, 1, 1, 1, bunch); stem.rotation.set(z * 1.6, 0, -x * 1.6); const bloom = addGroup(THREE, bunch, 'Bouquet bloom', x * 1.2, y, z * 1.2); for (let p = 0; p < 5; p++) { const b = p / 5 * TAU; mesh(round, matte([0xf27a9a, 0xffffff, 0xf8cc58, 0xb49af0][i % 4]), Math.sin(b) * .042, 0, Math.cos(b) * .042, .036, .022, .036, bloom); } mesh(round, matte(i % 4 === 2 ? 0xf27a9a : 0xf8cc58), 0, .015, 0, .025, .02, .025, bloom); blooms.push(bloom); }
  return { show(petals, stems) { bunch.visible = stems > .02; bunch.scale.setScalar(Math.max(.02, stems)); for (const bloom of blooms) { bloom.visible = petals > .02; bloom.scale.setScalar(Math.max(.02, petals)); } } };
}
