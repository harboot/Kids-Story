import { addGroup } from '../../core/geometry.js';
import { shapesOf } from './bazaar.js';
import { buildPalace } from './city.js';
import { TAU, chance, createInstances, createPropSet, lambert } from './props.js';
import { addRooftopHome } from './rooftop-home.js';

// Aladdin's home (scene 5): the little roof terrace on top of their house, above the streets of
// the city at nightfall. The neighbours' flat roofs lie all round at almost the same height;
// everything tall stands there, across the lanes, outside the ring where the camera turns.
const spot = (deg, r = 11.6) => Object.freeze([Math.sin(deg * TAU / 360) * r, Math.cos(deg * TAU / 360) * r]);
export const ROOFTOP = Object.freeze({ terrace: 7, stork: spot(140), laundry: spot(220), cats: spot(100), oranges: spot(260), drums: spot(60), kite: spot(300), pillows: spot(20), samovar: spot(340) });
const R = ROOFTOP, { terrace, ...PLACES } = R;
/** The height the camera must clear. */
export const rooftopGround = (x, z) => { const r = Math.hypot(x, z); return Object.values(PLACES).some(p => Math.hypot(x - p[0], z - p[1]) < 1.9) ? 3.4 : r > 16 ? 5 : r > 5.8 && r < 7.6 ? .8 : .2; };
const CLAY = [0xd8a878, 0xc89468, 0xe0b48c, 0xc48860, 0xdcae84];

function buildRoofs(THREE, scene, kit) {
  const town = addGroup(THREE, scene, 'Rooftops'), { mesh, matte } = kit, white = matte(0xffffff), unit = new THREE.BoxGeometry(1, 1, 1).translate(0, -.5, 0), blocks = [], domes = [], windows = [];
  const block = (a, r, w, d, top, tint, high = 9) => blocks.push({ at: [Math.sin(a) * r, top, Math.cos(a) * r], size: [w, high, d], yaw: a, tint });
  mesh(new THREE.CylinderGeometry(120, 120, .2, 64), matte(0xa87858), 0, -7.6, 0, 1, 1, 1, town);
  // Their own house, with a floor of clay tiles laid in rings and a low wall with a painted edge.
  mesh(new THREE.CylinderGeometry(7.3, 7.5, 8, 8), matte(0xe0b080), 0, -4.12, 0, 1, 1, 1, town).rotation.y = Math.PI / 8;
  const tiles = []; for (let r = .5, ring = 0; r < 6.6; r += .92, ring++) { const n = Math.max(6, Math.round(TAU * r / 1.1)); for (let i = 0; i < n; i++) tiles.push([(i + ring % 2 / 2) / n * TAU, r, TAU * (r - .4) / n * .97, ring]); }
  const paving = createInstances(THREE, town, 'Terrace tiles', new THREE.BoxGeometry(1, .1, .86), white, tiles.length); tiles.forEach(([a, r, wide, ring], i) => { paving.put(i, [Math.sin(a) * r, -.06 - (r < 1 ? .012 * (i % 3) : 0), Math.cos(a) * r], [Math.max(.3, wide), 1, 1], [0, a, 0]); paving.color(i, ring === 5 ? (i % 2 ? 0x3a8a9a : 0xe8c8a0) : [0xd89468, 0xc88258, 0xe0a478][Math.floor(chance(i) * 3)]); });
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, wall = addGroup(THREE, town, 'Low wall', Math.sin(a) * 6.85, 0, Math.cos(a) * 6.85, a); mesh(kit.box, matte(0xf0cc9c), 0, .2, 0, 5.75, .6, .3, wall); mesh(kit.box, matte(0x2a8a9a), 0, .54, 0, 5.85, .1, .4, wall); }
  // The neighbours, then the rest of the city, higher and lower, with lit windows.
  for (let i = 0; i < 9; i++) block(i / 9 * TAU + TAU / 18, 11.9, 5.4, 4.8, -.06, CLAY[i % 5]);
  for (let ring = 0; ring < 3; ring++) { const n = [15, 19, 24][ring], r = [18.6, 26, 35][ring]; for (let i = 0; i < n; i++) {
    const k = ring * 40 + i, a = (i + .5 * (ring % 2)) / n * TAU, top = -2.4 + 3.4 * chance(k) - ring * .5, w = 5.4 + 1.8 * chance(k + 3), at = r + 1.2 * chance(k + 9), front = at - 2.5; block(a, at, w, 5, top, CLAY[k % 5]); block(a, at, w + .3, 5.3, top + .22, 0xf0d0a8, .22);
    if (k % 3 === 0) domes.push({ at: [Math.sin(a) * at, top + .2, Math.cos(a) * at], size: 1.7, tint: [0x2a98a0, 0xe8b04a, 0x5a78c8][k % 9 / 3] });
    for (const x of [-.3, 0, .3]) windows.push({ at: [Math.sin(a) * front + x * w * Math.cos(a), top - 1.1 - .9 * chance(k + x * 10), Math.cos(a) * front - x * w * Math.sin(a)], yaw: a, tint: chance(k * 3 + x * 10) > .4 ? 0xffd070 : 0x5a4468 });
  } }
  const all = createInstances(THREE, town, 'Roof houses', unit, white, blocks.length); blocks.forEach((b, i) => { all.put(i, b.at, b.size, [0, b.yaw, 0]); all.color(i, b.tint); });
  const round = createInstances(THREE, town, 'Roof domes', new THREE.SphereGeometry(1, 16, 7, 0, TAU, 0, Math.PI / 2), white, domes.length), tips = createInstances(THREE, town, 'Roof tips', new THREE.ConeGeometry(.12, .8, 6).translate(0, .4, 0), matte(0xffc93c), domes.length); domes.forEach((one, i) => { round.put(i, one.at, one.size); round.color(i, one.tint); tips.put(i, [one.at[0], one.at[1] + one.size * .97, one.at[2]]); });
  const lit = createInstances(THREE, town, 'Lit windows', new THREE.BoxGeometry(.6, .9, .12), new THREE.MeshBasicMaterial({ color: 0xffffff }), windows.length); windows.forEach((one, i) => { lit.put(i, one.at, 1, [0, one.yaw, 0]); lit.color(i, one.tint); });
  const far = addGroup(THREE, town, 'Palace hill', 0, -6, -6); buildPalace(THREE, far, kit);
}

/** Lanterns on strings from roof to roof: they light up one after another with `evening` (0..1), like the stars. */
function buildLights(THREE, scene, kit) {
  const poles = 9, each = 7, n = poles * each, at = i => { const a = i / poles * TAU; return [Math.sin(a) * 9.8, Math.cos(a) * 9.8]; };
  const posts = createInstances(THREE, scene, 'Lantern posts', new THREE.CylinderGeometry(.06, .09, 4.4, 7).translate(0, 2.1, 0), kit.matte(0x8a5a3c), poles), glow = lambert(THREE, 0xffffff, { emissive: 0xff9a30, emissiveIntensity: .1 }), lanterns = createInstances(THREE, scene, 'Roof lanterns', new THREE.OctahedronGeometry(.24, 1).scale(1, 1.25, 1), glow, n), string = createInstances(THREE, scene, 'Lantern strings', new THREE.BoxGeometry(1, .02, .02), kit.matte(0x6a4a3c), n + poles);
  const line = u => 4.2 - 3.2 * u * (1 - u), places = [];
  for (let i = 0; i < poles; i++) { const [x, z] = at(i), [nx, nz] = at(i + 1), long = Math.hypot(nx - x, nz - z), yaw = Math.atan2(-(nz - z), nx - x); posts.put(i, [x, 0, z]); for (let m = 0; m < each; m++) { const u = (m + .5) / each; places.push([x + (nx - x) * u, line(u), z + (nz - z) * u]); } for (let m = 0; m <= each; m++) { const u0 = m / (each + 1), u1 = (m + 1) / (each + 1), rise = line(u1) - line(u0), flat = long / (each + 1); string.put(i * (each + 1) + m, [x + (nx - x) * (u0 + u1) / 2, (line(u0) + line(u1)) / 2, z + (nz - z) * (u0 + u1) / 2], [Math.hypot(flat, rise), 1, 1], [0, yaw, Math.atan2(rise, flat)]); } }
  for (let i = 0; i < n; i++) lanterns.color(i, [0xffd070, 0xff9a6a, 0xffe8a8, 0xf0a0c0][i % 4]);
  const many = 130, stars = createInstances(THREE, scene, 'Stars', new THREE.OctahedronGeometry(.34, 0), new THREE.MeshBasicMaterial({ color: 0xfffae0, fog: false }), many);
  return (evening, time) => {
    glow.emissiveIntensity = .08 + .6 * evening; places.forEach(([x, y, z], i) => { const on = Math.max(0, Math.min(1, evening * 2 - i / n)); lanterns.put(i, [x + .04 * Math.sin(time * .9 + i), y - .32, z], .8 + .3 * on + .03 * Math.sin(time * 2 + i), [0, i, .08 * Math.sin(time * .9 + i)]); });
    for (let i = 0; i < many; i++) { const a = i * 2.4, e = .32 + 1.15 * chance(i), on = Math.max(0, Math.min(1, evening * 2.2 - 1.2 * chance(i + 3))); stars.put(i, [Math.sin(a) * 84 * Math.cos(e), 84 * Math.sin(e), Math.cos(a) * 84 * Math.cos(e)], Math.max(.0001, on * (.7 + .6 * chance(i + 6) + .3 * Math.sin(time * 1.7 + i)))); }
  };
}

function addNeighbours(THREE, kit, own, prop) {
  const { mesh, matte } = kit, wood = 0x9a6440, brass = 0xf0b83c;
  const toward = ([x, z]) => Math.atan2(-x, -z);
  prop('stork', 'Stork nest', R.stork, toward(R.stork), { y: 2, radius: 1.5 }, 'stork', object => { // a stork on its chimney claps its beak and its wings
    const [part, ball, pipe] = own(object); part(0xe8c090, 0, .6, 0, 1.2, 1.3, 1.2); part(0xf4d8b0, 0, 1.3, 0, 1.4, .16, 1.4); for (let i = 0; i < 16; i++) { const a = i * 2.4, twig = pipe(i % 2 ? 0x8a5a34 : 0xb07a48, Math.sin(a) * .5, 1.48 + .05 * (i % 3), Math.cos(a) * .5, .035, .035, .9, 5); twig.rotation.set(1.4, a + 1.3, 0, 'YXZ'); }
    const bird = addGroup(THREE, object, 'Stork', 0, 1.5, 0), [, dot, leg] = own(bird); for (const s of [-1, 1]) leg(0xe8602c, s * .1, .35, 0, .025, .025, .8, 6); dot(0xffffff, 0, .92, -.05, .27, .27, .42); dot(0x2a2230, 0, .92, -.46, .13, .1, .2); leg(0xffffff, 0, 1.25, .25, .07, .1, .6, 8).rotation.x = .25;
    const head = addGroup(THREE, bird, 'Stork head', 0, 1.58, .33), [, bit] = own(head); bit(0xffffff, 0, 0, 0, .15, .15, .17); for (const s of [-1, 1]) { bit(0x201418, s * .115, .04, .08, .035); bit(0xffffff, s * .135, .055, .1, .012); } const beaks = [0, 1].map(i => { const beak = addGroup(THREE, head, 'Stork beak', 0, -.02, .12); mesh(new THREE.ConeGeometry(.045, .55, 6).rotateX(Math.PI / 2), matte(0xe8602c), 0, i ? -.025 : .02, .26, 1, .6, 1, beak); return beak; });
    const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Stork wing', s * .22, 1.02, -.05); mesh(kit.box, matte(0xffffff), s * .03, -.12, -.05, .06, .3, .5, wing); mesh(kit.box, matte(0x2a2230), s * .03, -.16, -.36, .06, .2, .3, wing); return { wing, s }; });
    return (k, t, phase) => { head.rotation.set(-.55 * k, .35 * Math.sin(t * .6) * (1 - k), 0); const open = k * Math.abs(Math.sin(phase * .9)); beaks[0].rotation.x = -.18 * open; beaks[1].rotation.x = .18 * open; for (const { wing, s } of wings) wing.rotation.z = s * k * (.85 + .4 * Math.sin(phase * .8)); bird.position.y = 1.5 + .1 * k * Math.sin(phase * .4) ** 2; };
  });
  prop('laundry', 'Washing line', R.laundry, toward(R.laundry), { y: 1.5, radius: 1.8 }, 'flap', object => { // shirts and trousers that dance
    const [, , pipe] = own(object); for (const s of [-1, 1]) pipe(wood, s * 1.9, 1.25, 0, .06, .08, 2.6); pipe(0xf0e0c8, 0, 2.4, 0, .015, .015, 3.8, 5).rotation.z = Math.PI / 2;
    const clothes = [0xf08a2c, 0xfff0d0, 0xb8406a, 0x3a9ac0, 0xffc93c].map((tint, i) => { const one = addGroup(THREE, object, 'Washing', -1.4 + i * .7, 2.4, 0), cloth = matte(tint), lower = addGroup(THREE, one, 'Washing hem', 0, -.42, 0); if (i % 2) { mesh(kit.box, cloth, 0, -.1, 0, .44, .2, .05, one); for (const s of [-1, 1]) { mesh(kit.box, cloth, s * .12, -.3, 0, .19, .26, .05, one); mesh(kit.box, cloth, s * .12, -.2, 0, .19, .42, .05, lower); } } else { mesh(kit.box, cloth, 0, -.2, 0, .4, .44, .05, one); mesh(kit.box, cloth, 0, -.16, 0, .42, .34, .05, lower); for (const s of [-1, 1]) mesh(kit.box, cloth, s * .27, -.13, 0, .2, .2, .05, one).rotation.z = s * .5; } return { one, lower }; });
    return (k, t, phase) => clothes.forEach(({ one, lower }, i) => { one.rotation.x = .08 * Math.sin(t * 1.2 + i) + k * (.35 + .4 * Math.sin(phase * .6 + i * .8)); lower.rotation.x = .1 * Math.sin(t * 1.2 + i - .8) + .4 * k * Math.sin(phase * .6 + i * .8 - .9); });
  });
  prop('roof-cats', 'Singing cats', R.cats, toward(R.cats), { y: .8, radius: 1.4 }, 'cats', object => { // three cats that sing at the moon
    const [part] = own(object); part(0xf0cc9c, 0, .25, 0, 2.8, .5, .7); const cats = [0xf0a04a, 0x6a5a70, 0xfff0dc].map((tint, i) => { const cat = addGroup(THREE, object, 'Cat', (i - 1) * .9, .5, 0), [, dot] = own(cat), size = [1, 1.2, .85][i]; cat.scale.setScalar(size); dot(tint, 0, .28, 0, .22, .3, .22); dot(tint, 0, .12, .1, .26, .13, .24); const head = addGroup(THREE, cat, 'Cat head', 0, .66, .06), [, bit] = own(head); bit(tint, 0, 0, 0, .21, .19, .18); for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(.08, .17, 4), matte(tint), s * .12, .2, 0, 1, 1, .7, head); bit(0xffffff, s * .08, .03, .155, .05, .055, .03); bit(0x201418, s * .08, .03, .18, .024, .04, .016); } bit(0xf08a90, 0, -.03, .18, .025, .018, .02); const mouth = addGroup(THREE, head, 'Cat mouth', 0, -.09, .165); mesh(kit.round, matte(0x6a2030), 0, 0, 0, .05, .055, .025, mouth); const tail = addGroup(THREE, cat, 'Cat tail', .16, .1, -.18); mesh(new THREE.CylinderGeometry(.045, .06, .6, 7).translate(0, .3, 0), matte(tint), 0, 0, 0, 1, 1, 1, tail); mesh(kit.round, matte(tint), 0, .6, 0, .055, .055, .055, tail); return { head, mouth, tail }; });
    return (k, t, phase) => cats.forEach(({ head, mouth, tail }, i) => { const sing = k * Math.sin(phase * .45 + i * 1.4) ** 2; head.rotation.set(-.5 * k, 0, .1 * Math.sin(t + i) + .12 * k * Math.sin(phase * .4 + i)); mouth.scale.set(1, .35 + 1.3 * sing, 1); tail.rotation.set(-.3, 0, -.4 + .3 * Math.sin(t * 1.3 + i) + .3 * k * Math.sin(phase * .6 + i)); });
  });
  prop('orange-trees', 'Orange trees', R.oranges, toward(R.oranges), { y: 1.1, radius: 1.5 }, 'fruit', object => {
    const trees = [[-.95, 0, 1], [.1, -.3, 1.25], [1.05, .15, .9]], [, ball, pipe] = own(object), spots = []; trees.forEach(([x, z, s], i) => { pipe([0x2a8a9a, 0xd8604a, 0xe8b04a][i], x, .28 * s, z, .36 * s, .26 * s, .56 * s, 12); pipe(wood, x, .8 * s, z, .06, .08, .7 * s, 7); ball(0x4a9a48, x, 1.5 * s, z, .55 * s, .52 * s, .55 * s); for (let n = 0; n < 9; n++) { const a = n * 2.4, y = -.7 + n * .17, r = Math.sqrt(1 - y * y); spots.push([x, 1.5 * s, z, Math.sin(a) * r * .54 * s, y * .51 * s, Math.cos(a) * r * .54 * s]); } });
    const fruit = createInstances(THREE, object, 'Oranges', new THREE.IcosahedronGeometry(.11, 1), matte(0xff9a2c), spots.length);
    return (k, t, phase) => spots.forEach(([x, y, z, dx, dy, dz], i) => { const out = 1 + .75 * k * Math.sin(phase * .5 + i * .6) ** 2; fruit.put(i, [x + dx * out, y + dy * out, z + dz * out], 1 + .15 * k); });
  });
  prop('roof-drums', 'Drums', R.drums, toward(R.drums), { y: .8, radius: 1.4 }, 'drums', object => { // sticks that play by themselves
    const drums = [[-.85, .15, .5, .7], [.1, -.25, .62, 1], [1, .2, .42, .55]], sticks = drums.map(([x, z, r, h], i) => { const drum = addGroup(THREE, object, 'Drum', x, 0, z), [, , pipe] = own(drum); pipe([0xc8443c, 0x2a8a9a, 0x7a5ac8][i], 0, h / 2, 0, r, r * .72, h, 16); pipe(brass, 0, h - .04, 0, r + .03, r + .03, .09, 16); pipe(0xfff4e0, 0, h + .015, 0, r - .02, r - .02, .06, 16); return [-1, 1].map(s => { const stick = addGroup(THREE, drum, 'Drum stick', s * r * .9, h + .22, .1); mesh(new THREE.CylinderGeometry(.022, .03, .6, 6).rotateZ(Math.PI / 2), matte(wood), -s * .26, 0, 0, 1, 1, 1, stick); mesh(kit.round, matte(0xffe8c0), -s * .56, 0, 0, .06, .06, .06, stick); return { stick, s, i }; }); }).flat();
    return (k, t, phase) => { for (const { stick, s, i } of sticks) stick.rotation.z = s * (.12 + k * (-.42 * Math.abs(Math.sin(phase * .85 + i * .9 + (s > 0 ? 1.57 : 0))))); };
  });
  prop('kite', 'Bird kite', R.kite, toward(R.kite), { y: 2, radius: 1.8 }, 'kite', object => { // a paper bird that dips and turns on its string
    const [, ball, pipe] = own(object); pipe(wood, 0, .3, 0, .22, .3, .6, 10); ball(brass, 0, .64, 0, .13); const kite = addGroup(THREE, object, 'Kite', 0, 3.4, 0), red = lambert(THREE, 0xf0506a, { side: THREE.DoubleSide, emissive: 0x501020 }), gold = lambert(THREE, 0xffd04a, { side: THREE.DoubleSide, emissive: 0x503000 }); for (const s of [-1, 1]) { const wing = mesh(new THREE.CircleGeometry(.85, 3), s < 0 ? red : gold, s * .42, .1, 0, 1, .75, 1, kite); wing.rotation.z = s > 0 ? 0 : Math.PI; } mesh(kit.round, red, 0, .12, .04, .16, .42, .08, kite); for (const s of [-1, 1]) mesh(kit.round, matte(0xffffff), s * .07, .34, .12, .05, .05, .03, kite);
    const many = 9, tail = createInstances(THREE, object, 'Kite tail', new THREE.OctahedronGeometry(.13, 0).scale(1, 1, .4), matte(0xffffff), many); for (let i = 0; i < many; i++) tail.color(i, [0xffd04a, 0x4ac0c8, 0xf0506a][i % 3]); const string = createInstances(THREE, object, 'Kite string', new THREE.CylinderGeometry(.012, .012, 1, 4).translate(0, .5, 0), matte(0xfff0dc), 1);
    return (k, t, phase) => { const x = .3 * Math.sin(t * .7) + 1 * k * Math.sin(phase * .4), y = 3.4 + .15 * Math.sin(t * 1.1) + .55 * k * Math.sin(phase * .8); kite.position.set(x, y, 0); kite.rotation.z = -.1 * Math.sin(t * .7) - .5 * k * Math.sin(phase * .4); for (let i = 0; i < many; i++) { const u = (i + 1) / many; tail.put(i, [x - .25 * u * Math.sin(t * .7 - u * 2) - .8 * k * u * Math.sin(phase * .4 - u * 1.5), y - .35 - 1.3 * u, -.04], 1.1 - .4 * u, [0, 0, i]); } const dy = y - .7, long = Math.hypot(x, dy); string.put(0, [0, .7, 0], [1, long, 1], [0, 0, -Math.atan2(x, dy)]); };
  });
  prop('pillows', 'Pillow pile', R.pillows, toward(R.pillows), { y: .7, radius: 1.3 }, 'pillows', object => {
    const [part] = own(object); part(0xb8406a, 0, .02, 0, 2.8, .05, 2); const list = [[-.8, .22, 0], [0, .22, .1], [.8, .22, 0], [-.42, .55, 0], [.42, .55, .02], [0, .88, 0]], pads = createInstances(THREE, object, 'Pillows', new THREE.SphereGeometry(1, 4, 6).rotateY(Math.PI / 4).scale(.62, .22, .5), matte(0xffffff), 6), knobs = createInstances(THREE, object, 'Pillow buttons', new THREE.IcosahedronGeometry(.06, 0), matte(brass), 6); list.forEach((_, i) => pads.color(i, [0x3ab0b8, 0xffb83c, 0x8a5ac8, 0xf0607a, 0x5ab868, 0xfff0d8][i]));
    return (k, t, phase) => list.forEach(([x, y, z], i) => { const hop = k * (.25 + y * .9) * Math.sin(phase * .5 - i * .35) ** 2, tilt = .16 * k * Math.sin(phase * .5 + i); pads.put(i, [x, y + hop, z], [1, 1, 1], [0, i * .3, tilt]); knobs.put(i, [x - Math.sin(tilt) * .2, y + hop + .21, z]); });
  });
  prop('samovar', 'Tea urn', R.samovar, toward(R.samovar), { y: .9, radius: 1.3 }, 'kettle', object => { // the lid hops, and rings of steam rise
    const [part, ball, pipe] = own(object); part(wood, 0, .4, 0, 1.9, .1, 1); for (const x of [-.8, .8]) part(0x7a4a30, x, .2, 0, .12, .4, .8); pipe(brass, 0, .5, 0, .26, .34, .16, 14); ball(brass, 0, .95, 0, .46, .5, .46); pipe(0xd89a2c, 0, 1.42, 0, .3, .34, .1, 14); for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(.14, .035, 6, 14), matte(0xd89a2c), s * .52, 1.05, 0, 1, 1, 1, object); pipe(0xd89a2c, 0, .78, .48, .04, .05, .26, 8).rotation.x = 1.3; for (const x of [-.72, .72]) { pipe(0xffffff, x, .53, .2, .13, .09, .16, 10); pipe(0xc8602c, x, .6, .2, .115, .115, .03, 10); }
    const lid = addGroup(THREE, object, 'Urn lid', 0, 1.48, 0); mesh(new THREE.SphereGeometry(.3, 14, 5, 0, TAU, 0, Math.PI / 2), matte(brass), 0, 0, 0, 1, .7, 1, lid); mesh(kit.round, matte(0xe8506a), 0, .25, 0, .07, .07, .07, lid); const n = 5, steam = createInstances(THREE, object, 'Steam rings', new THREE.TorusGeometry(.22, .06, 6, 16).rotateX(Math.PI / 2), lambert(THREE, 0xffffff, { emissive: 0x808090 }), n);
    return (k, t, phase) => { lid.position.y = 1.48 + .28 * k * Math.sin(phase * .7) ** 2; lid.rotation.z = .2 * k * Math.sin(phase * .7); for (let i = 0; i < n; i++) { const u = (t * .3 + i / n) % 1; steam.put(i, [.1 * Math.sin(t + i), 1.8 + 1.6 * u, 0], Math.max(.0001, (.35 + .8 * k) * (.4 + u) * Math.min(1, 6 * u * (1 - u)))); } };
  });
}

/** The terrace and everything round it. The scene sets `evening` (0..1): the lanterns and the stars. */
export function createRooftop(THREE, scene, kit, { sound = () => {} } = {}) {
  const set = createPropSet(THREE, scene, sound); buildRoofs(THREE, scene, kit); addNeighbours(THREE, kit, shapesOf(THREE, kit), set.prop);
  const lights = buildLights(THREE, scene, kit), smoke = addRooftopHome(THREE, scene); let time = 0;
  const roof = { targets: set.targets, evening: 0, update(dt) { time += dt; lights(roof.evening, time); smoke(time); set.update(dt); }, reset() { time = 0; roof.evening = 0; lights(0, 0); smoke(0); set.reset(); } };
  return roof;
}
