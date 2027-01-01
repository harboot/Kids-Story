import { addGroup } from '../../core/geometry.js';
import { createPatternGround, distanceToPath, hash2, pickTone, waves } from '../../core/terrain.js';
import { createGreenery } from './greenery.js';
import { createFarPalace } from './palace.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';

// The front yard of Cinderella's house: the tall house with its turret and red roof (her own
// arched window is at the very top), a sandy drive from the gate, gardens and fields.
export const YARD = Object.freeze({
  house: Object.freeze({ x: -1.9, z: -10.6, width: 9.6, depth: 5.2, height: 5.6 }), door: Object.freeze([-1.2, -7.95]), gate: Object.freeze([14.6, 4.2]), wall: 15.2,
  well: Object.freeze([-8.6, -4]), tree: Object.freeze([-9.4, 1.6]), washing: Object.freeze([-6.6, 6.6]), dovecote: Object.freeze([10.4, -3.8]), topiary: Object.freeze([5.4, -7.4]),
  pumpkins: Object.freeze([-1.9, 9.6]), pond: Object.freeze([4.6, 9.4]), cart: Object.freeze([9.1, 6.4]),
});
const Y = YARD, H = Y.house, DRIVE = [[62, 17], [42, 14], [27, 6.5], [16, 4.4], [10, 2.6], [4, .2], [0, -1.2], [Y.door[0], Y.door[1]]];

/** What the camera must clear at (x, z). */
export function yardGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (Math.abs(x - H.x) < H.width / 2 + 2.6 && z < H.z + H.depth / 2 + .7) return 12;
  if (near(Y.tree, 2.6)) return 5.5; if (near(Y.dovecote, 1.5)) return 4.6; if (near(Y.well, 1.5)) return 3.2; if (near(Y.washing, 2.6)) return 2.6; if (near(Y.topiary, 1)) return 2.8;
  if (near(Y.cart, 1.7)) return 1.9; if (near(Y.pumpkins, 1.8)) return 1.2;
  return Math.abs(Math.hypot(x, z) - Y.wall) < .8 ? 2.4 : 0;
}

function tint(x, z, h) {
  const drive = Math.min(distanceToPath(DRIVE, x, z) - 1.35, Math.hypot(x * .85, z) - 4.7) - .4 * waves(x, z);
  if (drive < -.1) return h > .94 ? 0xfaf0d8 : pickTone([0xe6cc9c, 0xdcc08e, 0xeed8ae, 0xd4b683], waves(x * 1.4, z * 1.4) * .6 + h * .4);
  if (drive < .3) return h < .5 ? 0xc8c084 : 0xb4b874;
  if (Math.hypot(x, z) > Y.wall + 1.5) { const strip = Math.floor((x * .6 + z) / 5); return pickTone(((strip % 3) + 3) % 3 ? [0x6a9c4a, 0x75a852, 0x5f9044] : [0xccb258, 0xd6be68, 0xbea34e], h); }
  // Grass clearly darker than the leaves, with patches of bare soil.
  const bare = waves(x * 2.6 + 9, z * 2.6 - 4) + (h - .5) * .16;
  return bare > .8 ? pickTone([0x8a6a46, 0x7c5e3e, 0x98784f], h) : h < .03 ? 0xd8cc80 : pickTone([0x4a7a3c, 0x548642, 0x5f9148, 0x6b9c50], waves(x * 1.3, z * 1.3) + (h - .5) * .4);
}

export function createYard(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const plaster = matte(0xf4dfb4), warm = matte(0xe9cd98), timber = matte(0x7a4c30), wood = matte(0xa8703f), tile = matte(0xc4502e), tileLight = matte(0xd8683c), cream = matte(0xfaf0dc), leaf = [matte(0x86c45e), matte(0x72b458), matte(0xa0d670)], stones = [matte(0xb4a590), matte(0xa39482), matte(0xc4b59c)], brass = lambert(THREE, 0xe6b440, { emissive: 0x2a1a00 }), glass = lambert(THREE, 0x9fd0e8, { emissive: 0x1c3440 }), blue = matte(0x5a8ab8), pink = matte(0xf07aa0), iron = matte(0x4a4854);
  const drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), ring = (r, tube, n = 18) => new THREE.TorusGeometry(r, tube, 6, n);
  scene.add(createPatternGround(THREE, { size: 120, segments: 150, tint, jitter: .3, name: 'Yard ground' }));
  createFarPalace(THREE, scene, kit, { x: 47, z: -58, yaw: -.6 });

  // The house. Its door opens when somebody comes out (`house.door`); a tap flaps the shutters.
  const house = { door: 0 };
  prop('house', 'House', [H.x, H.z], 0, { y: 4, radius: 2.6 }, 'shutters', object => {
    const f = H.depth / 2, w = H.width / 2, h = H.height;
    mesh(box, plaster, 0, h / 2, 0, H.width, h, H.depth, object); for (let i = 0; i < 24; i++) mesh(box, stones[i % 3], -w + .2 + (i % 12) * (H.width - .4) / 11, .2 + (i > 11 ? .38 : 0), f, .82, .36, .16 + (i % 2) * .04, object);
    // Timber frame on the front.
    for (const y of [2.95, h - .12]) mesh(box, timber, 0, y, f + .02, H.width + .2, .26, .18, object); for (const x of [-w, -2.6, -.35, 1.75, w]) mesh(box, timber, x, h / 2, f + .02, .26, h, .18, object); for (const [x, s] of [[-3.7, 1], [3.3, -1]]) mesh(box, timber, x, 1.75, f + .015, .18, 2.7, .12, object).rotation.z = s * .55;
    // The roof: a prism with rows of tiles, and a gable with her own round window.
    const slope = Math.atan2(3.1, f + .5), rows = 6; for (const s of [-1, 1]) for (let r = 0; r < rows; r++) { const k = (r + .5) / rows; mesh(box, r % 2 ? tile : tileLight, 0, h + 3.1 * k, s * (f + .5) * (1 - k), H.width + .9 - (r % 2) * .1, .16, Math.hypot(3.1, f + .5) / rows + .12, object).rotation.x = s * slope; }
    const end = new THREE.Shape(); end.moveTo(-f, 0); end.lineTo(f, 0); end.lineTo(0, 2.7); end.closePath(); for (const s of [-1, 1]) mesh(new THREE.ShapeGeometry(end), lambert(THREE, 0xe9cd98, { side: THREE.DoubleSide }), s * w, h, 0, 1, 1, 1, object).rotation.y = Math.PI / 2;
    mesh(box, warm, 1.9, h + 1.05, f - .55, 2.3, 2.1, 1.7, object); for (const s of [-1, 1]) mesh(box, tile, 1.9 + s * .72, h + 2.55, f - .5, 1.95, .16, 2.1, object).rotation.z = -s * .72; const peak = new THREE.Shape(); peak.moveTo(-1.15, 0); peak.lineTo(1.15, 0); peak.lineTo(0, 1.05); peak.closePath(); mesh(new THREE.ShapeGeometry(peak), warm, 1.9, h + 2.08, f + .3, 1, 1, 1, object);
    mesh(box, glass, 1.9, h + 1, f + .32, 1.3, .56, .06, object); mesh(new THREE.CylinderGeometry(.65, .65, .06, 16, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), glass, 1.9, h + 1.28, f + .32, 1, .72, 1, object); mesh(new THREE.TorusGeometry(.66, .07, 6, 14, Math.PI), timber, 1.9, h + 1.28, f + .34, 1, .72, 1, object); for (const s of [-1, 1]) mesh(box, timber, 1.9 + s * .66, h + 1, f + .34, .12, .6, .12, object); mesh(box, timber, 1.9, h + 1.2, f + .37, .06, 1.02, .04, object); mesh(box, wood, 1.9, h + .55, f + .46, 1.1, .2, .26, object); for (let i = 0; i < 6; i++) mesh(round, i % 2 ? leaf[2] : matte(0xf6d04a), 1.5 + i * .16, h + .74, f + .48, .1, .1, .1, object);
    // Windows with shutters and flower boxes.
    const shutters = []; for (const [x, y] of [[-3.7, 4.25], [-1.45, 4.25], [.7, 4.25], [3.3, 4.25], [-3.7, 1.75], [3.3, 1.75]]) {
      if (y < 2) mesh(box, plaster, x, y, f + .06, 1.3, 1.5, .1, object);
      mesh(box, glass, x, y, f + .1, .84, 1.14, .06, object); mesh(box, cream, x, y, f + .14, .06, 1.14, .03, object); mesh(box, cream, x, y + .1, f + .14, .84, .06, .03, object); mesh(box, timber, x, y + .62, f + .12, 1, .1, .12, object);
      mesh(box, wood, x, y - .68, f + .26, 1.05, .2, .28, object); for (let i = 0; i < 6; i++) mesh(round, i % 3 ? leaf[i % 2 ? 0 : 2] : pink, x - .42 + i * .17, y - .52, f + .3, .1, .1, .1, object);
      for (const s of [-1, 1]) { const one = addGroup(THREE, object, 'Shutter', x + s * .45, y, f + .15); mesh(box, blue, s * .2, 0, 0, .38, 1.16, .05, one); for (const dy of [-.35, 0, .35]) mesh(box, cream, s * .2, dy, .03, .26, .04, .02, one); shutters.push({ one, s }); }
    }
    // The front door on three steps, with a lantern and climbing roses.
    const dx = Y.door[0] - H.x; for (let i = 0; i < 3; i++) mesh(box, stones[i], dx, .1 + i * .13, f + .98 - i * .32, 2.6 - i * .3, .2 + i * .02, .5, object); mesh(box, matte(0x4a2f2a), dx, 1.62, f + .06, 1.34, 2.4, .08, object); mesh(ring(.72, .16, 18), stones[2], dx, 2.6, f + .08, 1, .6, 1, object); for (const s of [-1, 1]) mesh(box, stones[1], dx + s * .78, 1.5, f + .1, .24, 2.3, .2, object);
    const door = addGroup(THREE, object, 'Front door', dx - .62, 1.6, f + .14); mesh(box, matte(0x3f8078), .62, 0, 0, 1.24, 2.3, .1, door); for (const y of [-.6, .35]) mesh(box, matte(0x336a64), .62, y, .06, .85, .7, .03, door); mesh(round, brass, 1.08, -.1, .1, .06, .06, .06, door);
    for (let i = 0; i < 22; i++) { const a = i / 21 * Math.PI; mesh(round, i % 3 ? leaf[i % 2] : pink, dx + Math.cos(a) * 1.08, .9 + Math.sin(a) * 2.35 + .08 * (i % 2), f + .2, .16, .16, .13, object); }
    // The turret on the left with a pointed roof, a chimney, and a golden weathercock.
    mesh(drum(1.35, 1.45, 7.4, 14), warm, -w - .4, 3.7, f - .8, 1, 1, 1, object); mesh(drum(1.52, 1.52, .3, 14), timber, -w - .4, 7.3, f - .8, 1, 1, 1, object); mesh(new THREE.ConeGeometry(1.95, 3.3, 14), tile, -w - .4, 9.05, f - .8, 1, 1, 1, object); for (const y of [2.4, 5]) { mesh(box, glass, -w - .4, y, f + .6, .55, 1, .1, object); mesh(box, timber, -w - .4, y - .55, f + .62, .8, .1, .2, object); }
    const cock = addGroup(THREE, object, 'Weathercock', -w - .4, 11.1, f - .8); mesh(box, iron, 0, -.25, 0, .05, .7, .05, cock); mesh(round, brass, 0, .3, 0, .06, .22, .3, cock); mesh(round, brass, 0, .55, .22, .05, .13, .12, cock); mesh(new THREE.ConeGeometry(.2, .45, 5), brass, 0, .5, -.3, .3, 1, 1, cock).rotation.x = -.7;
    mesh(box, stones[0], -2.6, h + 2.6, -.9, .9, 2.6, .8, object); mesh(box, tile, -2.6, h + 3.95, -.9, 1.1, .18, 1, object); const smoke = createInstances(THREE, object, 'Chimney smoke', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff, { emissive: 0x8a8a8a }), 8);
    return (amount, time, phase) => {
      door.rotation.y = -1.9 * house.door; shutters.forEach(({ one, s }, i) => { one.rotation.y = -s * (.12 + .8 * amount * (.5 - .5 * Math.cos(phase - i * .5))); }); cock.rotation.y = .5 * Math.sin(time * .5) + 1.4 * amount * Math.sin(phase * .4);
      for (let i = 0; i < 8; i++) { const u = (time * .12 + i / 8) % 1; smoke.put(i, [-2.6 + 1.6 * u, h + 4.2 + 3 * u, -.9 + .3 * Math.sin(time * .6 + i)], (.2 + .5 * u) * Math.sin(Math.PI * u) * (1 + .5 * amount) + .001); }
    };
  });

  // The stone wall round the yard, its gate with two lanterns, hedges and trees beyond.
  const blocks = createInstances(THREE, scene, 'Yard wall', new THREE.BoxGeometry(1, 1, 1), matte(0xbcae98), 84), caps = createInstances(THREE, scene, 'Yard wall caps', new THREE.BoxGeometry(1, 1, 1), matte(0xa39482), 84), gateAngle = Math.atan2(Y.gate[0], Y.gate[1]);
  for (let i = 0; i < 84; i++) { const a = gateAngle + .135 + (i + .5) / 84 * (TAU - .27), x = Math.sin(a) * Y.wall, z = Math.cos(a) * Y.wall, behind = Math.abs(x - H.x) < H.width / 2 + 2 && z < H.z; const s = behind ? .001 : 1; blocks.put(i, [x, .45, z], [1.13 * s, .9 * s, .42 * s], [0, a, 0]); caps.put(i, [x, .95, z], [1.17 * s, .14 * s, .56 * s], [0, a, 0]); }
  for (const s of [-1, 1]) { const a = gateAngle + s * .125, x = Math.sin(a) * Y.wall, z = Math.cos(a) * Y.wall; mesh(box, stones[2], x, .95, z, .7, 1.9, .7).rotation.y = a; mesh(box, stones[1], x, 1.95, z, .9, .16, .9).rotation.y = a; mesh(box, brass, x, 2.28, z, .32, .46, .32).rotation.y = a; mesh(new THREE.ConeGeometry(.32, .26, 4), iron, x, 2.63, z, 1, 1, 1).rotation.y = a + Math.PI / 4; }
  const free = ([px, pz], r, x, z) => Math.hypot(x - px, z - pz) > r, onDrive = (x, z) => Math.min(distanceToPath(DRIVE, x, z) - 1.5, Math.hypot(x * .85, z) - 4.9);
  createGreenery(THREE, scene, { season: 'day', from: 19.5, count: 210, tufts: 1700, reach: 21, near: [[-12.4, 7.6, 4.6], [-11.2, 10, 4], [11.8, -7.6, 6, 'poplar'], [12.9, -5.4, 5.2, 'poplar'], [-12.8, -6.4, 4.4]],
    open: (x, z) => onDrive(x, z) > 0 && Math.abs(Math.hypot(x, z) - Y.wall) > .5 && !(Math.abs(x - H.x) < H.width / 2 + 2 && z < H.z + H.depth / 2 + .5) && free(Y.pond, 2.4, x, z) && free(Y.well, 1.2, x, z) && free(Y.pumpkins, 2, x, z) && free(Y.cart, 1.3, x, z) && free(Y.topiary, .7, x, z) && free(Y.tree, .5, x, z) && free(Y.dovecote, .5, x, z),
    // Open toward the gate, and toward the palace on its hill.
    trees: (x, z) => distanceToPath(DRIVE, x, z) > 4 && !(x > 6 && z < -8 && Math.abs(Math.atan2(x, -z) - .66) < .3) && !(Math.abs(x - H.x) < 8 && z < H.z && z > -24) });
  // Flower borders along the drive and the house.
  const blooms = [0xf07aa0, 0xf6d04a, 0xffffff, 0x8a7ad8].map(color => createInstances(THREE, scene, 'Border flowers', new THREE.IcosahedronGeometry(.11, 0), matte(color), 26)), stems = createInstances(THREE, scene, 'Border leaves', new THREE.ConeGeometry(.12, .34, 5), leaf[0], 104);
  for (let i = 0; i < 104; i++) { const a = i * 2.39996, r = 7.1 + 5.6 * Math.sqrt(hash2(i, 5)); let x = Math.sin(a) * r, z = Math.cos(a) * r; if (z < -7.2) { x = -6 + 10 * hash2(i, 9); z = -7.5; if (Math.abs(x - Y.door[0]) < 1.7) x += 3.6; } const s = distanceToPath(DRIVE, x, z) < 1.7 || Math.hypot(x - Y.pond[0], z - Y.pond[1]) < 2.4 ? .001 : .8 + .5 * hash2(i, 2); stems.put(i, [x, .16 * s, z], s); blooms[i % 4].put(i >> 2, [x, .38 * s, z], s); }

  prop('well', 'Well', Y.well, .7, { y: 1.3, radius: 1.3 }, 'well', object => {
    for (let i = 0; i < 24; i++) { const a = i / 12 * TAU + (i > 11 ? .26 : 0); mesh(box, stones[i % 3], Math.sin(a) * .86, .24 + (i > 11 ? .44 : 0), Math.cos(a) * .86, .5, .42, .3, object).rotation.y = a; } mesh(drum(.72, .72, .04, 16), matte(0x4f9ac0), 0, .6, 0, 1, 1, 1, object); for (const s of [-1, 1]) { mesh(box, timber, s * .92, 1.25, 0, .14, 1.6, .14, object); mesh(box, s > 0 ? tile : tileLight, 0, 2.3, s * .4, 2.5, .1, 1, object).rotation.x = s * .7; }
    const roller = addGroup(THREE, object, 'Well roller', 0, 1.75, 0); mesh(drum(.1, .1, 1.7, 8).rotateZ(Math.PI / 2), wood, 0, 0, 0, 1, 1, 1, roller); mesh(box, iron, 1.05, .14, 0, .05, .34, .05, roller); const bucket = addGroup(THREE, object, 'Well bucket', 0, 1.15, 0); mesh(box, cream, 0, .4, 0, .03, .6, .03, bucket); mesh(drum(.22, .17, .3, 12), wood, 0, 0, 0, 1, 1, 1, bucket); mesh(ring(.215, .02, 14).rotateX(Math.PI / 2), iron, 0, .08, 0, 1, 1, 1, bucket);
    return (amount, time) => { bucket.position.y = 1.15 - .5 * amount; bucket.rotation.z = .05 * Math.sin(time * 1.4); roller.rotation.x = 2.9 * amount; };
  });
  // A blossom tree with a swing; a tap shakes petals down.
  prop('tree', 'Blossom tree', Y.tree, .9, { y: 2.6, radius: 1.8 }, 'petals', object => {
    mesh(drum(.26, .42, 2.6, 9), timber, 0, 1.3, 0, 1, 1, 1, object); mesh(drum(.1, .15, 2, 7), timber, .85, 2.75, 0, 1, 1, 1, object).rotation.z = -1; const crown = addGroup(THREE, object, 'Blossom crown', 0, 3.4, 0), rose = [matte(0xf8b4c8), matte(0xf49ab8), matte(0xfcd0dc)]; [[0, .7, 0, 1.4], [1.15, .2, .2, 1.05], [-1.1, .2, .1, 1.1], [.2, .1, 1, 1], [-.2, .2, -1, 1.05]].forEach(([x, y, z, r], i) => mesh(round, rose[i % 3], x, y, z, r, r * .82, r, crown));
    const swing = addGroup(THREE, object, 'Swing', 1.45, 3.1, .15); for (const s of [-1, 1]) mesh(box, cream, 0, -1.1, s * .3, .03, 2.2, .03, swing); mesh(box, wood, 0, -2.2, 0, .3, .06, .8, swing); const petals = createInstances(THREE, object, 'Falling petals', new THREE.IcosahedronGeometry(.07, 0).scale(1, .3, 1.4), rose[2], 40);
    return (amount, time, phase) => { crown.rotation.z = .02 * Math.sin(time) + .06 * amount * Math.sin(phase); swing.rotation.z = (.12 + .35 * amount) * Math.sin(time * 1.8); for (let i = 0; i < 40; i++) { const u = (time * .28 + i * .618) % 1, a = i * 2.4; petals.put(i, [Math.sin(a) * (1.2 + .5 * u) + .2 * Math.sin(time * 2 + i), 3.4 * (1 - u) + .05, Math.cos(a) * (1.2 + .5 * u)], i < 7 ? 1 : amount + .001, [time + i, i, 0]); } };
  });
  prop('washing', 'Washing line', Y.washing, 2.35, { y: 1.4, radius: 1.5 }, 'laundry', object => {
    for (const s of [-1, 1]) { mesh(box, timber, s * 2, 1.05, 0, .12, 2.1, .12, object); mesh(box, timber, s * 2, 2.02, 0, .1, .1, .7, object); } mesh(box, cream, 0, 1.98, 0, 4, .025, .025, object);
    const hung = [[-1.35, .7, 0xfaf0dc, 1], [-.5, .6, 0xb274b0, .8], [.3, .55, 0xf0b03a, .75], [1.2, .85, 0xfaf0dc, 1.15]].map(([x, w, color, h], i) => { const one = addGroup(THREE, object, 'Hung cloth', x, 1.97, 0); mesh(box, matte(color), 0, -h / 2, 0, w, h, .035, one); if (i === 1 || i === 2) for (const s of [-1, 1]) mesh(box, matte(color), s * (w / 2 + .06), -.16, 0, .24, .24, .035, one).rotation.z = s * .5; for (const s of [-1, 1]) mesh(box, wood, s * w * .36, 0, 0, .04, .12, .06, one); return one; });
    return (amount, time, phase) => hung.forEach((one, i) => { one.rotation.x = .1 * Math.sin(time * 1.3 + i * .8) + .75 * amount * Math.sin(phase * .7 - i * .7); });
  });
  // The dovecote: four doves fly a round and come back.
  prop('dovecote', 'Dovecote', Y.dovecote, -.9, { y: 2.8, radius: 1.35 }, 'doves', object => {
    mesh(drum(.13, .18, 2.2, 8), timber, 0, 1.1, 0, 1, 1, 1, object); mesh(drum(.72, .72, 1.3, 8), cream, 0, 2.85, 0, 1, 1, 1, object); mesh(drum(.86, .86, .1, 8), wood, 0, 2.2, 0, 1, 1, 1, object); mesh(new THREE.ConeGeometry(1.05, .95, 8), blue, 0, 3.95, 0, 1, 1, 1, object); mesh(round, brass, 0, 4.5, 0, .1, .14, .1, object); for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU, y = i % 2 ? 2.65 : 3.1; mesh(round, matte(0x5a4438), Math.sin(a) * .67, y, Math.cos(a) * .67, .13, .16, .06, object).rotation.y = a; mesh(box, wood, Math.sin(a) * .78, y - .2, Math.cos(a) * .78, .32, .04, .24, object).rotation.y = a; }
    const doves = Array.from({ length: 4 }, (_, i) => { const dove = addGroup(THREE, object, 'Dove'), white = matte(0xffffff); mesh(round, white, 0, .12, 0, .1, .1, .17, dove); mesh(round, white, 0, .24, .12, .07, .07, .07, dove); mesh(new THREE.ConeGeometry(.02, .07, 5).rotateX(Math.PI / 2), matte(0xe8a04a), 0, .23, .21, 1, 1, 1, dove); mesh(box, white, 0, .12, -.22, .12, .02, .18, dove); const wings = [-1, 1].map(s => { const wing = addGroup(THREE, dove, 'Dove wing', s * .07, .16, 0); mesh(round, matte(0xe8eef6), s * .13, 0, -.02, .16, .02, .1, wing); return { wing, s }; }); return { dove, wings, a: (i + .5) / 4 * TAU }; });
    let flown = 0, before = 0; // they come down wherever the round ends
    return (amount, time, phase) => { flown = phase ? flown + (phase - before) * .3 * amount : 0; before = phase; for (const { dove, wings, a } of doves) { const r = .88 + 1.3 * amount, at = a + flown; dove.position.set(Math.sin(at) * r, 2.25 + 1.5 * amount * (1 + .15 * Math.sin(phase * .7 + a)), Math.cos(at) * r); dove.rotation.y = at + Math.PI / 2 * amount; for (const { wing, s } of wings) wing.rotation.z = s * (-1.2 * (1 - amount) + .7 * amount * Math.sin(phase * 1.5 + a)); } };
  });
  prop('topiary', 'Bird hedge', Y.topiary, -.3, { y: 1.3, radius: .95 }, 'hedge', object => {
    mesh(box, tile, 0, .3, 0, 1, .6, 1, object); const bush = addGroup(THREE, object, 'Hedge bird', 0, .6, 0); mesh(round, leaf[1], 0, .35, 0, .5, .45, .6, bush); mesh(round, leaf[0], 0, 1.05, .28, .17, .6, .17, bush); mesh(round, leaf[0], 0, 1.62, .42, .22, .2, .26, bush); mesh(new THREE.ConeGeometry(.09, .28, 6).rotateX(Math.PI / 2), leaf[2], 0, 1.58, .74, 1, 1, 1, bush); for (let i = 0; i < 5; i++) mesh(round, leaf[i % 3], (i - 2) * .22, .85 + .16 * (2 - Math.abs(i - 2)), -.55, .15, .42, .1, bush).rotation.z = -(i - 2) * .3;
    return (amount, time, phase) => { bush.scale.set(1 + .06 * amount * Math.sin(phase), 1 + .1 * amount, 1 + .06 * amount); bush.rotation.y = .55 * amount * Math.sin(phase * .5); };
  });
  // The pumpkin patch behind the drive: one of them will be a coach.
  prop('pumpkins', 'Pumpkin patch', Y.pumpkins, Math.PI, { y: .5, radius: 1.35 }, 'pumpkin', object => {
    mesh(drum(1.75, 1.85, .1, 20), matte(0x8a5e3c), 0, .04, 0, 1, 1, .72, object); const plants = [[-.95, .1, .32], [.05, .2, .55], [1, -.1, .36], [-.4, -.65, .26], [.65, .65, .28]].map(([x, z, r], i) => { const one = addGroup(THREE, object, 'Pumpkin', x, .08, z); for (let j = 0; j < 8; j++) { const a = j / 8 * TAU; mesh(round, i % 2 ? matte(0xf0862e) : matte(0xe8762a), Math.sin(a) * r * .5, r * .8, Math.cos(a) * r * .5, r * .56, r * .8, r * .56, one); } mesh(drum(r * .1, r * .18, r * .55, 6), leaf[1], 0, r * 1.75, 0, 1, 1, 1, one).rotation.z = .3; return one; });
    for (let i = 0; i < 14; i++) mesh(round, leaf[i % 3], 1.5 * Math.sin(i * 2.4) * (.5 + .5 * (i % 3) / 2), .2, 1.05 * Math.cos(i * 2.4) * (.5 + .5 * (i % 3) / 2), .24, .05, .2, object); return (amount, time, phase) => plants.forEach((one, i) => { const hop = Math.sin(phase * .7 - i * .6) ** 2; one.scale.set(1 + .08 * amount, 1 + .16 * amount * hop, 1 + .08 * amount); one.rotation.z = .12 * amount * Math.sin(phase * .7 - i); });
  });
  // The pond with three geese that paddle round.
  prop('geese', 'Geese', Y.pond, 0, { y: .5, radius: 1.4 }, 'geese', object => {
    mesh(drum(2.15, 2.25, .06, 26), stones[2], 0, .015, 0, 1, 1, .85, object); mesh(drum(1.95, 1.95, .04, 26), matte(0x6fc0dc), 0, .05, 0, 1, 1, .85, object); for (let i = 0; i < 4; i++) { mesh(drum(.24, .24, .02, 10), leaf[i % 3], 1.5 * Math.sin(i * 1.9 + .5), .085, 1.15 * Math.cos(i * 1.9 + .5), 1, 1, 1, object); if (i % 2) mesh(round, pink, 1.5 * Math.sin(i * 1.9 + .5), .13, 1.15 * Math.cos(i * 1.9 + .5), .1, .08, .1, object); }
    const flock = Array.from({ length: 3 }, (_, i) => { const goose = addGroup(THREE, object, 'Goose'), white = matte(0xffffff), orange = matte(0xf09a3a); mesh(round, white, 0, .2, 0, .24, .2, .36, goose); mesh(new THREE.ConeGeometry(.14, .3, 6).rotateX(-Math.PI / 2), white, 0, .28, -.4, 1, .7, 1, goose); const neck = addGroup(THREE, goose, 'Goose neck', 0, .28, .24); mesh(drum(.055, .085, .46, 8), white, 0, .2, .04, 1, 1, 1, neck); mesh(round, white, 0, .46, .08, .1, .09, .12, neck); mesh(new THREE.ConeGeometry(.05, .16, 6).rotateX(Math.PI / 2), orange, 0, .44, .24, 1, .7, 1, neck); for (const s of [-1, 1]) mesh(round, matte(0x2a2430), s * .075, .49, .13, .016, .02, .016, neck); const wings = [-1, 1].map(s => { const wing = addGroup(THREE, goose, 'Goose wing', s * .2, .28, .06); mesh(round, matte(0xeef0f0), s * .04, -.05, -.08, .05, .13, .26, wing); return { wing, s }; }); return { goose, neck, wings, a: i / 3 * TAU }; });
    return (amount, time, phase) => { for (const { goose, neck, wings, a } of flock) { const at = a + time * .22; goose.position.set(Math.sin(at) * 1.15, .04 + .025 * Math.sin(time * 2 + a), Math.cos(at) * .9); goose.rotation.y = at + Math.PI / 2; neck.rotation.x = -.18 * amount + .12 * Math.sin(time * .9 + a); for (const { wing, s } of wings) wing.rotation.z = s * amount * (.9 + .5 * Math.sin(phase * 1.2 + a)); } };
  });
  prop('flower-cart', 'Flower cart', Y.cart, -2.2, { y: .9, radius: 1.3 }, 'bloom', object => {
    mesh(box, wood, 0, .72, 0, 1.9, .42, 1.05, object); mesh(box, timber, 0, .95, 0, 2, .08, 1.15, object); for (const s of [-1, 1]) { const wheel = addGroup(THREE, object, 'Cart wheel', .1, .5, s * .66); mesh(ring(.44, .055, 18), timber, 0, 0, 0, 1, 1, 1, wheel); for (let i = 0; i < 4; i++) mesh(box, timber, 0, 0, 0, .84, .05, .05, wheel).rotation.z = i * Math.PI / 4; mesh(round, brass, 0, 0, s * .04, .09, .09, .06, wheel); mesh(box, wood, 1.5, .72, s * .38, 1.1, .08, .08, object); }
    const bunches = Array.from({ length: 10 }, (_, i) => { const one = addGroup(THREE, object, 'Flower bunch', -.72 + (i % 5) * .36, .98, i > 4 ? .26 : -.26), color = matte([0xf07aa0, 0xf6d04a, 0xffffff, 0x8a7ad8, 0xe8683a][i % 5]); mesh(new THREE.ConeGeometry(.17, .3, 6), leaf[i % 3], 0, .12, 0, 1, 1, 1, one); for (let j = 0; j < 5; j++) mesh(round, color, .12 * Math.sin(j * 1.26), .32 + .05 * (j % 2), .12 * Math.cos(j * 1.26), .085, .08, .085, one); return one; });
    return (amount, time, phase) => bunches.forEach((one, i) => { one.scale.setScalar(1 + .4 * amount * (.6 + .4 * Math.sin(phase * .8 - i * .5))); one.rotation.z = .05 * Math.sin(time * 1.2 + i) + .14 * amount * Math.sin(phase * .8 - i * .5); });
  });
  return { house, targets: props.targets, update(dt) { props.update(dt); }, reset() { house.door = 0; props.reset(); } };
}
