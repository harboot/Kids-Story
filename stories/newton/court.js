import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';

// The great court of Trinity College on a summer afternoon: the gatehouse, stone ranges
// with tall windows, striped lawns, the fountain, a bell, flower tubs and pigeons.
export const COURT = Object.freeze({
  bench: Object.freeze([0, .4]), buttery: Object.freeze([-3.3, -.6]), table: Object.freeze([3.4, -.5]),
  fountain: Object.freeze([-4.2, -4.6]), bell: Object.freeze([4.2, -4.6]), lamp: Object.freeze([-4.6, 2.6]), gate: -18,
  oakLeft: Object.freeze([-9, -9]), oakRight: Object.freeze([9.5, -10]), statue: Object.freeze([-8.5, 1.8]), horse: Object.freeze([9.5, -3.5]), pump: Object.freeze([7.4, 3]), stall: Object.freeze([-9, -2.8]),
});
const R = COURT;

/** What the camera must clear at (x, z). */
export function courtGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (near(R.fountain, 2)) return 3.4;
  if (near(R.bell, 1.2)) return 3.6;
  if (near(R.lamp, .6)) return 2.8;
  if (near(R.buttery, 1) || near(R.table, 1.4)) return 1.6;
  if (near(R.oakLeft, 2.6) || near(R.oakRight, 2.6)) return 5.6;
  if (near(R.statue, 1.2)) return 3.6;
  if (near(R.horse, 1.8)) return 2.6;
  if (near(R.pump, .8) || near(R.stall, 1.3)) return 2.6;
  return 0;
}

export function createCourt(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
  const stone = [matte(0xe0c9a0), matte(0xd2b88c), matte(0xead8b4)], lead = matte(0x6a7480), glass = matte(0x4a6078), white = matte(0xfaf4e6), wood = matte(0x8a5a34), dark = matte(0x4e3424), gold = matte(0xd8a838), leaf = [matte(0x5f9a44), matte(0x74ac50)];

  scene.add(createPatternGround(THREE, { size: 100, segments: 130, jitter: .08, name: 'Court ground',
    tint: (x, z, h) => {
      if (Math.abs(x) < 1.3 || Math.abs(z) < 1.6 || Math.abs(x) > 14.5 || z < -14.5 || (Math.abs(z + 8) < .8 && Math.abs(x) < 14.5)) return pickTone([0xd8c8a4, 0xcbb892, 0xe2d4b2], h);
      return pickTone(Math.floor(x * .9) % 2 ? [0x7fb84e, 0x88c056] : [0x93c860, 0x9ccc68], waves(x, z) * .4 + h * .6);
    } }));

  // Stone ranges round the court: walls, battlements, tall windows and chimneys.
  const range = (name, x, z, yaw, length, open = false) => {
    const wall = addGroup(THREE, scene, name, x, 0, z, yaw), n = Math.floor(length / 2.4);
    mesh(box, stone[0], 0, 3.6, 0, length, 7.2, 1.4, wall); for (const y of [2.6, 4.9, 7.25]) mesh(box, stone[2], 0, y, .15, length, .22, 1.6, wall);
    mesh(box, stone[1], 0, .35, .75, length, .7, .2, wall);
    mesh(box, lead, 0, 8, -.4, length, 1.5, .9, wall).rotation.x = -.3;
    for (let i = 0; i <= length; i += 1.2) mesh(box, stone[1], -length / 2 + i, 7.62, .7, .6, .5, .25, wall);
    for (let i = 0; i < n; i++) { const wx = -length / 2 + (i + .5) * length / n; if (open && Math.abs(wx) < 5) continue;
      for (const y of [1.5, 3.8, 6.1]) { mesh(box, stone[2], wx, y, .72, 1.05, 1.45, .08, wall); mesh(box, glass, wx, y, .77, .8, 1.22, .04, wall); mesh(box, white, wx, y, .8, .05, 1.22, .02, wall); mesh(box, white, wx, y, .8, .8, .05, .02, wall); } }
    for (let i = 0; i <= n; i += 3) { const px = -length / 2 + i * length / n; if (open && Math.abs(px) < 5) continue; mesh(box, stone[1], px, 3.6, .85, .4, 7.2, .35, wall); mesh(new THREE.ConeGeometry(.3, .8, 4), lead, px, 8.3, .7, 1, 1, 1, wall); }
    for (let i = 1; i < 6; i++) { const cx = -length / 2 + i * length / 6; if (open && Math.abs(cx) < 5) continue; mesh(box, stone[1], cx, 9.2, -.5, .6, 1.8, .6, wall); }
  };
  range('North range', 0, R.gate, 0, 40, true); range('West range', -19, -2, Math.PI / 2, 34); range('East range', 19, -2, -Math.PI / 2, 34); range('South range', 0, 21, Math.PI, 40);
  // The great gate: two octagonal turrets, an arched doorway, a clock and a coat of arms.
  const gate = addGroup(THREE, scene, 'Great gate', 0, 0, R.gate + .9);
  gate.scale.setScalar(1.55);
  for (const s of [-1, 1]) { mesh(drum(.9, 1, 7, 8), stone[1], s * 2.3, 3.5, 0, 1, 1, 1, gate); mesh(drum(1.05, 1.05, .25, 8), stone[2], s * 2.3, 7.05, 0, 1, 1, 1, gate); mesh(new THREE.ConeGeometry(.85, 1.5, 8), lead, s * 2.3, 7.9, 0, 1, 1, 1, gate); mesh(round, gold, s * 2.3, 8.75, 0, .13, .13, .13, gate);
    for (const y of [2, 4, 5.8]) mesh(box, glass, s * 2.3, y, .96, .3, .7, .06, gate); }
  mesh(box, stone[0], 0, 4.6, 0, 3.4, 3.4, 1, gate); mesh(box, dark, 0, 1.35, .46, 2, 2.7, .1, gate); mesh(new THREE.CircleGeometry(1, 18, 0, Math.PI), dark, 0, 2.7, .52, 1, 1, 1, gate); mesh(new THREE.TorusGeometry(1.12, .13, 6, 24, Math.PI), stone[2], 0, 2.7, .54, 1, 1, 1, gate);
  for (let i = 0; i < 5; i++) mesh(box, matte(0x3a2618), -.8 + i * .4, 1.35, .53, .03, 2.7, .02, gate);
  mesh(drum(.62, .62, .08, 20).rotateX(Math.PI / 2), white, 0, 5.1, .54, 1, 1, 1, gate); mesh(new THREE.TorusGeometry(.64, .06, 6, 24), gold, 0, 5.1, .6, 1, 1, 1, gate); mesh(box, dark, 0, 5.28, .6, .05, .38, .02, gate); mesh(box, dark, .13, 5.1, .6, .28, .05, .02, gate);
  mesh(box, matte(0xb04038), 0, 4.05, .55, .7, .6, .06, gate); mesh(round, gold, 0, 4.08, .6, .17, .2, .05, gate);
  for (let i = -3; i <= 3; i++) mesh(box, stone[1], i * .5, 6.45, .3, .3, .35, .4, gate);
  // Treetops and roofs beyond the walls.
  for (let i = 0; i < 34; i++) { const a = i / 34 * TAU, r = 29 + 7 * hash2(i, 3), s = 1.6 + hash2(i, 4) * 1.4; mesh(round, leaf[i % 2], Math.sin(a) * r, 6 + hash2(i, 5) * 3, Math.cos(a) * r, s, s * 1.1, s); }
  for (const [x, z] of [[-24, -20], [24, -22]]) { mesh(box, stone[1], x, 4, z, 2.4, 8, 2.4); mesh(new THREE.ConeGeometry(1.8, 3.6, 4), lead, x, 9.8, z).rotation.y = Math.PI / 4; }

  // Round flower beds and low box hedges on the lawns, and stone benches.
  for (const [bx0, bz0] of [[-5.5, -11.5], [5.5, -11.5], [-12, -12], [12, -12]]) { mesh(drum(1.15, 1.25, .22, 16), wood, bx0, .11, bz0); for (let j = 0; j < 26; j++) { const a = j * 2.4, r = .2 * Math.sqrt(j); mesh(round, leaf[j % 2], bx0 + Math.sin(a) * r, .28, bz0 + Math.cos(a) * r, .16, .12, .16); mesh(round, [matte(0xe8607a), matte(0xf2c14e), white, matte(0x9a7ae0)][j % 4], bx0 + Math.sin(a) * r, .44, bz0 + Math.cos(a) * r, .09, .08, .09); } }
  for (const s of [-1, 1]) for (let i = 0; i < 12; i++) mesh(round, leaf[i % 2], s * 15.2, .35, -12 + i * 1.5, .45, .45, .75);
  for (const [x, z, turn] of [[-4.5, -12.8, 0], [4.5, -12.8, 0], [13, -2, Math.PI / 2]]) { const seat = addGroup(THREE, scene, 'Stone bench', x, 0, z, turn); mesh(box, stone[2], 0, .45, 0, 1.7, .12, .55, seat); for (const dx of [-.65, .65]) mesh(box, stone[1], dx, .2, 0, .2, .4, .45, seat); }

  // Flower tubs, ivy on the walls and daisies on the lawn.
  const petals = [matte(0xe8607a), matte(0xf2c14e), white, matte(0x9a7ae0)];
  for (const [i, [x, z]] of [[-1.8, -7.8], [1.8, -7.8], [-13.5, 2.2], [13.5, 2.2], [-13.5, -7], [13.5, -7], [-3.6, -16], [3.6, -16], [-7, -16], [7, -16]].entries()) { mesh(drum(.38, .28, .55, 10), wood, x, .28, z); for (let j = 0; j < 9; j++) { const a = j * 2.4; mesh(round, leaf[j % 2], x + Math.sin(a) * .22, .62, z + Math.cos(a) * .22, .17, .14, .17); mesh(round, petals[(i + j) % 4], x + Math.sin(a) * .26, .76, z + Math.cos(a) * .26, .08, .07, .08); } }
  for (let i = 0; i < 150; i++) { const s = i % 2 ? 1 : -1, y = .3 + hash2(i, 7) * 2.8 * hash2(i, 8); mesh(round, leaf[i % 2], s * 18.2, y * 1.6, -13 + hash2(i, 9) * 22, .12, .3, .3); }
  for (let i = 0; i < 90; i++) { const x = (hash2(i, 11) - .5) * 16, z = (hash2(i, 12) - .5) * 16; if (Math.abs(x) < 1.4 || Math.abs(z) < 1.7 || courtGround(x, z)) continue; mesh(round, white, x, .05, z, .05, .03, .05); mesh(round, gold, x, .08, z, .02, .02, .02); }

  // The bench, the serving table by the kitchen and the masters' table.
  const [bx, bz] = R.bench;
  mesh(box, wood, bx + .45, .43, bz - .12, 2.1, .1, .55); for (const x of [-.45, 1.35]) mesh(box, dark, bx + x, .2, bz - .12, .12, .4, .45);
  const table = ([x, z], cloth) => { mesh(box, wood, x, .8, z, 1.5, .09, .85); if (cloth) mesh(box, white, x, .855, z, 1.2, .02, .87); for (const dx of [-.65, .65]) for (const dz of [-.32, .32]) mesh(box, dark, x + dx, .39, z + dz, .1, .78, .1); };
  table(R.buttery, false); table(R.table, true);
  const [kx, kz] = R.buttery;
  mesh(round, matte(0xd8964a), kx - .4, .98, kz - .1, .24, .15, .17); mesh(round, matte(0xc47c38), kx - .05, .96, kz - .2, .18, .12, .15); mesh(drum(.14, .1, .34, 10), matte(0x8a6a9a), kx + .5, 1.01, kz - .15);
  mesh(drum(.38, .34, .7, 12), wood, kx - 1.3, .35, kz); for (const y of [.15, .55]) mesh(new THREE.TorusGeometry(.375, .025, 5, 18).rotateX(Math.PI / 2), dark, kx - 1.3, y, kz);
  const [tx, tz] = R.table;
  mesh(drum(.45, .45, .08, 14), wood, tx + 1.05, .42, tz); mesh(drum(.1, .2, .4, 8), dark, tx + 1.05, .2, tz);
  mesh(drum(.04, .1, .26, 8), gold, tx + .45, 1, tz - .2); mesh(round, matte(0xffd060), tx + .45, 1.2, tz - .2, .04, .08, .04);

  // Two old trees, a statue, a horse and cart, the water pump and a bookseller.
  for (const [i, spot] of [R.oakLeft, R.oakRight].entries()) prop(`oak-${i + 1}`, `Court tree ${i + 1}`, spot, 0, { y: 4, radius: 2 }, 'leaves', object => {
    mesh(drum(.3, .5, 3, 9), dark, 0, 1.5, 0, 1, 1, 1, object); const crown = addGroup(THREE, object, 'Court tree crown', 0, 4.1, 0);
    for (const [x, y, z, s] of [[0, .4, 0, 1.6], [-1.2, 0, .2, 1.15], [1.25, .1, -.1, 1.2], [.2, -.2, 1, 1], [-.2, .2, -1, 1.05], [0, 1.5, 0, 1]]) mesh(round, leaf[(s * 10 | 0) % 2], x, y, z, s, s * .85, s, crown);
    return (amount, time, phase) => { crown.rotation.z = .015 * Math.sin(time * .9 + i) + .05 * amount * Math.sin(phase * .7); };
  });
  prop('statue', 'Statue', R.statue, .5, { y: 2.2, radius: 1.1 }, 'wonder', object => {
    mesh(box, stone[1], 0, .25, 0, 1.4, .5, 1.4, object); mesh(box, stone[0], 0, 1.05, 0, .9, 1.1, .9, object); mesh(box, stone[2], 0, 1.66, 0, 1.1, .14, 1.1, object);
    const figure = addGroup(THREE, object, 'Stone figure', 0, 1.73, 0); mesh(drum(.18, .42, 1.1, 9), stone[2], 0, .55, 0, 1, 1, 1, figure); mesh(round, stone[2], 0, 1.3, 0, .2, .22, .2, figure); mesh(drum(.23, .23, .09, 10), stone[0], 0, 1.5, 0, 1, 1, 1, figure); mesh(box, stone[0], .34, .85, .1, .14, .5, .14, figure).rotation.z = -1; mesh(round, gold, .62, .98, .1, .12, .12, .12, figure);
    return (amount, time, phase) => { figure.rotation.y = .5 * amount * Math.sin(phase * .4); };
  });
  prop('horse', 'Horse and cart', R.horse, -1.9, { y: 1.3, radius: 1.6 }, 'trot', object => {
    const hide = matte(0x9a5a34), mane = matte(0x3a2618), sack = matte(0xd8c49a);
    mesh(round, hide, .9, 1.15, 0, .75, .48, .42, object); for (const [x, z] of [[.45, .22], [.45, -.22], [1.35, .22], [1.35, -.22]]) { mesh(drum(.09, .07, .9, 7), hide, x, .5, z, 1, 1, 1, object); mesh(drum(.1, .11, .12, 8), mane, x, .06, z, 1, 1, 1, object); }
    const neck = addGroup(THREE, object, 'Horse neck', 1.45, 1.35, 0); mesh(drum(.16, .26, .8, 8), hide, .15, .3, 0, 1, 1, 1, neck).rotation.z = -.6; mesh(round, hide, .46, .68, 0, .34, .2, .18, neck); for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(.06, .18, 5), hide, .3, .94, s * .1, 1, 1, 1, neck); mesh(round, mane, .55, .74, s * .15, .03, .04, .03, neck); }
    for (let i = 0; i < 6; i++) mesh(round, mane, -.08 + i * .06, .1 + i * .12, 0, .09, .13, .07, neck);
    mesh(round, mane, .1, .95, 0, .1, .42, .1, object).rotation.z = -.4;
    mesh(box, wood, -.85, .85, 0, 1.6, .14, 1.05, object); for (const z of [-.55, .55]) { mesh(box, dark, -.85, 1.1, z, 1.6, .36, .08, object); mesh(new THREE.TorusGeometry(.5, .06, 6, 22), dark, -.85, .55, z * 1.2, 1, 1, 1, object); for (let i = 0; i < 4; i++) mesh(box, wood, -.85, .55, z * 1.2, .05, 1, .05, object).rotation.z = i * Math.PI / 4; mesh(box, dark, .2, .95, z * .7, 1.2, .07, .07, object); }
    for (const [x, z] of [[-1.3, -.2], [-.8, .2], [-.35, -.15]]) mesh(round, sack, x, 1.15, z, .32, .3, .28, object);
    return (amount, time, phase) => { neck.rotation.z = .06 * Math.sin(time * 1.3) - .45 * amount * Math.sin(phase * .5) ** 2; };
  });
  prop('pump', 'Water pump', R.pump, -.8, { y: 1.1, radius: .9 }, 'well', object => {
    mesh(drum(.6, .66, .25, 10), stone[1], .35, .12, 0, 1, 1, 1, object); mesh(drum(.5, .5, .04, 10), matte(0x6fb8dc), .35, .26, 0, 1, 1, 1, object); mesh(box, dark, -.25, .85, 0, .26, 1.7, .26, object); mesh(box, lead, .05, 1.25, 0, .45, .1, .1, object); mesh(new THREE.ConeGeometry(.22, .24, 4), lead, -.25, 1.82, 0, 1, 1, 1, object);
    const handle = addGroup(THREE, object, 'Pump handle', -.35, 1.45, 0); mesh(box, lead, -.3, 0, 0, .65, .07, .07, handle);
    const drip = addGroup(THREE, object, 'Pump water', .28, 1.15, 0); mesh(drum(.045, .03, .9, 7), matte(0xbfe8ff, { emissive: 0x305070 }), 0, -.42, 0, 1, 1, 1, drip);
    return (amount, time, phase) => { handle.rotation.z = .55 * amount * Math.sin(phase * .9); drip.visible = amount > .25; drip.scale.set(amount, 1, amount); };
  });
  prop('stall', 'Book stall', R.stall, .9, { y: 1.3, radius: 1.2 }, 'page', object => {
    mesh(box, wood, 0, .8, 0, 1.9, .1, .9, object); for (const x of [-.9, .9]) for (const z of [-.4, .4]) mesh(box, dark, x, 1.15, z, .08, 2.3, .08, object);
    for (let i = 0; i < 9; i++) mesh(box, i % 2 ? matte(0xc0503c) : matte(0xf4ecd8), -.96 + i * .24, 2.36, .05, .24, .09, 1.2, object).rotation.x = .25;
    const books = addGroup(THREE, object, 'Stall books', 0, .87, 0); for (let i = 0; i < 11; i++) mesh(box, matte([0x8a3a34, 0x3a5a7a, 0x5a7a3a, 0xa87a30][i % 4]), -.75 + i * .15, .17 + .02 * (i % 3), -.1, .11, .34 + .04 * (i % 3), .26, books); for (let i = 0; i < 3; i++) mesh(box, matte(0x6a4a7a), .5, .04 + i * .08, .25, .34, .07, .24, books);
    return (amount, time, phase) => { books.position.y = .87 + .18 * amount * Math.sin(phase * .7) ** 2; };
  });

  // The fountain.
  prop('fountain', 'Fountain', R.fountain, 0, { y: 1.3, radius: 1.5 }, 'splash', object => {
    mesh(drum(1.7, 1.85, .4, 8), stone[1], 0, .2, 0, 1, 1, 1, object); mesh(drum(1.55, 1.55, .06, 8), matte(0x6fb8dc), 0, .42, 0, 1, 1, 1, object); mesh(drum(.22, .32, 1.3, 8), stone[0], 0, .95, 0, 1, 1, 1, object); mesh(drum(.7, .4, .22, 8), stone[2], 0, 1.65, 0, 1, 1, 1, object);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; mesh(drum(.07, .07, 1.3, 6), stone[2], Math.sin(a) * 1.25, 1, Math.cos(a) * 1.25, 1, 1, 1, object); }
    mesh(drum(1.4, 1.4, .14, 8), stone[0], 0, 1.72, 0, 1, .4, 1, object).scale.set(1, .4, 1); mesh(new THREE.ConeGeometry(.55, .8, 8), stone[1], 0, 2.35, 0, 1, 1, 1, object); mesh(round, gold, 0, 2.85, 0, .14, .14, .14, object);
    const drops = createInstances(THREE, object, 'Water drops', new THREE.OctahedronGeometry(1, 0), lambert(THREE, 0xbfe8ff, { emissive: 0x305070 }), 40);
    let clock = 0, last = 0;
    return (amount, time) => { const dt = Math.max(0, Math.min(.1, time - last)); last = time; clock += dt * (.6 + .8 * amount);
      for (let i = 0; i < 40; i++) { const u = (clock + i * .137) % 1, a = i % 8 / 8 * TAU + .4, r = .45 + u * (.65 + .2 * amount); drops.put(i, [Math.sin(a) * r, 1.8 - u * 1.35 + 1.6 * u * (1 - u) * (1 + amount), Math.cos(a) * r], .045 + .025 * amount); } };
  });
  // The college bell on its post.
  prop('bell', 'College bell', R.bell, -.4, { y: 2.3, radius: 1 }, 'bell', object => {
    for (const x of [-.7, .7]) mesh(box, dark, x, 1.45, 0, .16, 2.9, .16, object); mesh(box, dark, 0, 2.95, 0, 1.8, .18, .24, object); mesh(new THREE.ConeGeometry(1.15, .6, 4), lead, 0, 3.35, 0, 1, 1, .5, object).rotation.y = Math.PI / 4;
    const bell = addGroup(THREE, object, 'Bell', 0, 2.8, 0); mesh(drum(.22, .42, .55, 14), gold, 0, -.38, 0, 1, 1, 1, bell); mesh(round, gold, 0, -.12, 0, .22, .18, .22, bell); mesh(new THREE.TorusGeometry(.42, .04, 6, 20).rotateX(Math.PI / 2), gold, 0, -.66, 0, 1, 1, 1, bell); mesh(round, dark, 0, -.72, 0, .09, .11, .09, bell);
    return (amount, time, phase) => { bell.rotation.z = .02 * Math.sin(time) + .45 * amount * Math.sin(phase * .7); };
  });
  // A lantern post.
  prop('lamp', 'Court lantern', R.lamp, 0, { y: 2.2, radius: .7 }, 'candle', object => {
    mesh(drum(.07, .11, 2.1, 8), dark, 0, 1.05, 0, 1, 1, 1, object); const flame = addGroup(THREE, object, 'Flame', 0, 2.3, 0); mesh(round, matte(0xffd060, { emissive: 0x805010 }), 0, 0, 0, .11, .17, .11, flame);
    for (const x of [-.18, .18]) for (const z of [-.18, .18]) mesh(box, dark, x, 2.32, z, .035, .45, .035, object); mesh(new THREE.ConeGeometry(.34, .28, 4), dark, 0, 2.68, 0, 1, 1, 1, object).rotation.y = Math.PI / 4; mesh(box, dark, 0, 2.08, 0, .42, .05, .42, object);
    return (amount, time) => flame.scale.set(1 + .5 * amount, 1 + .5 * amount + .09 * Math.sin(time * 8), 1 + .5 * amount);
  });

  // Pigeons pecking by the gate.
  const birds = createInstances(THREE, scene, 'Pigeons', new THREE.OctahedronGeometry(1, 1), lambert(THREE, 0x9aa4b4), 18);
  let time = 0;
  const peck = () => { for (let i = 0; i < 6; i++) { const x = -2.6 + i * 1.05 + .3 * Math.sin(time * .4 + i), z = -6.6 - (i % 3) * .7, bob = Math.max(0, Math.sin(time * 3 + i * 2)) * .1; birds.put(i * 3, [x, .17, z], [.2, .13, .13]); birds.put(i * 3 + 1, [x + .18, .34 - bob, z], .07); birds.put(i * 3 + 2, [x - .22, .2, z], [.13, .03, .07]); } };
  peck();
  return { targets: props.targets, update(dt) { time += dt; props.update(dt); peck(); }, reset() { time = 0; props.reset(); peck(); } };
}
