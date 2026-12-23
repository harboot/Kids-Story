import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { PADDY, addLandmarks, buildBanks, shapesOf } from './paddy.js';
import { bladesOf } from './plants.js';
import { TAU, arc, chance, createInstances, createPropSet, lambert, shapeOf } from './props.js';

// The field of scene 2 weeks later (scene 3): dry ground, golden rice, sheaves and the
// thresher. People stand at y 0, the ground is just below.
export const FIELD = Object.freeze({
  rows: 8, columns: 12, left: -1.95, first: -2.9, across: .42, along: .5, // the block Pak Tani cuts, front row first
  sheaves: 4, stook: Object.freeze([1.2, -1.5]), stooks: Object.freeze([-1.25, 0, 1.25]), stookZ: -2.55, // sheaves in a row; where they are stacked
  thresher: Object.freeze([3.9, -.5]), feed: Object.freeze([2.5, -.5]), slots: Object.freeze([[5.5, .2], [5.6, 1], [5.45, 1.8]]),
  bale: Object.freeze([-1.85, -.8]), haystack: Object.freeze([-4.9, -1]), sparrows: Object.freeze([2.1, 1.35]), buffalo: Object.freeze([-5.1, 1.9, 1]),
});
const F = FIELD, P = PADDY, lerp = (a, b, k) => a + (b - a) * k;
export const riceAt = (row, i) => [F.left + i * F.across, F.first - row * F.along];
/** The middle of the hills that make sheaf `n` of a row. */
export const sheafAt = (row, n) => [F.left + (n * 3 + 1) * F.across, F.first - row * F.along];
const nearTo = (x, z, [px, pz], r) => Math.hypot(x - px, z - pz) < r;
export const harvestGround = (x, z) => (nearTo(x, z, P.wheel, 2.4) ? 4 : nearTo(x, z, P.hut, 2.8) ? 4.4 : nearTo(x, z, F.thresher, 1.4) ? 1.8 : nearTo(x, z, [4, -1.8], .7) ? 1.9 : nearTo(x, z, F.bale, .7) ? 1.3 : nearTo(x, z, F.haystack, 1.2) ? 1.7 : nearTo(x, z, F.buffalo, 1.4) ? 1.5 : nearTo(x, z, P.cart, 2) ? 1.4 : z < -2 ? .95 : .5);

/** Grains [x, y, z, size] as one geometry of small octahedra, taller than wide. */
function grainsOf(THREE, list) {
  const corners = [];
  for (const [x, y, z, s] of list) for (const top of [1, -1]) for (let i = 0; i < 4; i++) {
    const a = i / 4 * TAU, b = (i + 1) / 4 * TAU, p = [x + Math.sin(a) * s, y, z + Math.cos(a) * s], q = [x + Math.sin(b) * s, y, z + Math.cos(b) * s], tip = [x, y + top * s * 1.7, z];
    corners.push(...(top > 0 ? [p, q, tip] : [q, p, tip]));
  }
  return shapeOf(THREE, corners);
}

/** The standing rice. `ripe` 0..1 sweeps over the field from left to right; every hill has `cut` 0..1. */
function createGoldenRice(THREE, scene) {
  const main = [], all = [], add = ([x, z], list) => { const hill = { x, z, cut: 0, n: all.length }; all.push(hill); list?.push(hill); };
  for (let row = 0; row < F.rows; row++) for (let i = 0; i < F.columns; i++) add(riceAt(row, i), main);
  for (let i = 0; i < 7; i++) for (let row = 0; row < 7; row++) add([3.6 + i * .44, -3.5 - row * .5]);
  for (let i = 0; i < 6; i++) for (let row = 0; row < 8; row++) add([-6.4 + i * .5, -2.9 - row * .5]);
  const ears = []; for (let e = 0; e < 6; e++) { const a = e / 6 * TAU, sx = Math.sin(a), sz = Math.cos(a); for (let g = 0; g < 6; g++) { const u = g / 5, r = .09 + .24 * u; ears.push([sx * r + (g % 2 - .5) * .03 * sz, .8 + .16 * Math.sin(u * 2.7) - .16 * u, sz * r - (g % 2 - .5) * .03 * sx, .024]); } }
  const stalks = createInstances(THREE, scene, 'Golden rice', bladesOf(THREE, [[0, 0], [.07, .04], [-.06, .05], [.01, -.07]], { height: .86, width: .04, leaves: 4, bend: .3 }), lambert(THREE, 0xffffff, { side: THREE.DoubleSide, emissive: 0x2a2004 }), all.length);
  const heads = createInstances(THREE, scene, 'Rice ears', grainsOf(THREE, ears), lambert(THREE, 0xffffff, { emissive: 0x3a2400 }), all.length);
  const stubble = createInstances(THREE, scene, 'Stubble', bladesOf(THREE, [[0, 0], [.05, .03], [-.04, .04]], { height: .15, width: .035, leaves: 4, bend: .2 }), lambert(THREE, 0xd8b45c, { side: THREE.DoubleSide }), all.length + 150);
  all.forEach(({ x, z }, i) => stubble.put(i, [x, 0, z], .95)); for (let i = 0; i < 150; i++) stubble.put(all.length + i, i < 100 ? [-1.95 + i % 20 * .44, 0, [-2.4, 2.6, 3.1, 3.6, 4][Math.floor(i / 20)]] : [-6.4 + (i - 100) % 5 * .6, 0, -2.3 + Math.floor((i - 100) / 5) * .65], .9);
  const green = new THREE.Color(0x62bc40), gold = new THREE.Color(0xe8c050), young = new THREE.Color(0xa8d860), glow = new THREE.Color(0xffbe2c), tint = new THREE.Color(); let time = 0, shown = -1;
  const rice = {
    main, ripe: 0, wave: 0,
    update(dt) {
      time += dt; const repaint = rice.ripe !== shown; shown = rice.ripe;
      for (const hill of all) {
        const k = smooth(rice.ripe * 1.9 - (hill.x + 6.5) / 13.5 * .9), up = Math.max(.0001, 1 - smooth(hill.cut)), size = .9 + .22 * chance(hill.n), tall = size * (.72 + .28 * k) * (1 + .16 * rice.wave * Math.sin(time * 5 - hill.x * .9 + hill.z * .5)) * up, sway = Math.sin(time * 1.4 + hill.x * .8 + hill.z * .4);
        const lean = [.07 * sway + 1.1 * smooth(hill.cut), chance(hill.n + 70) * TAU, .08 * sway], wide = hill.cut >= 1 ? .0001 : size;
        stalks.put(hill.n, [hill.x, 0, hill.z], [wide, tall, wide], lean); const s = wide * (.45 + .55 * k); heads.put(hill.n, [hill.x, tall * .8 * (1 - .45 - .55 * k), hill.z], [s, tall * (.45 + .55 * k), s], lean);
        if (repaint) { const shade = .92 + .16 * chance(hill.n + 5); stalks.color(hill.n, tint.copy(green).lerp(gold, k).multiplyScalar(shade)); heads.color(hill.n, tint.copy(young).lerp(glow, k).multiplyScalar(shade)); }
      }
      if (repaint) stalks.mesh.instanceColor.needsUpdate = heads.mesh.instanceColor.needsUpdate = true;
    },
    reset() { time = rice.ripe = rice.wave = 0; shown = -1; for (const hill of all) hill.cut = 0; rice.update(0); },
  };
  rice.reset();
  return rice;
}

/** Sheaves of cut rice in three instanced meshes. `put(i, { at, turn, size })`: `at` is the middle of the sheaf. */
export function createSheaves(THREE, scene, count) {
  const ears = []; for (let i = 0; i < 34; i++) { const a = i * 2.39996, r = .27 * Math.sqrt((i + .5) / 34); ears.push([Math.sin(a) * r * 1.15, .4 + .1 * chance(i) - r * .35, Math.cos(a) * r * 1.15, .036]); }
  const straw = bladesOf(THREE, Array.from({ length: 12 }, (_, i) => [Math.sin(i * 2.4) * .04, Math.cos(i * 2.4) * .04]), { height: .5, width: .045, leaves: 3, bend: .42 }), parts = [
    createInstances(THREE, scene, 'Sheaf tops', straw, lambert(THREE, 0xf0cc60, { side: THREE.DoubleSide, emissive: 0x2a2004 }), count), createInstances(THREE, scene, 'Sheaf stalks', new THREE.CylinderGeometry(.085, .17, .44, 9).translate(0, -.22, 0), lambert(THREE, 0xdcb858), count),
    createInstances(THREE, scene, 'Sheaf ears', grainsOf(THREE, ears), lambert(THREE, 0xffbe2c, { emissive: 0x4a2c00 }), count), createInstances(THREE, scene, 'Sheaf bands', new THREE.CylinderGeometry(.105, .115, .07, 10), lambert(THREE, 0xd8553c), count)];
  return { parts, put(i, { at, turn = [0, 0, 0], size = 1 }) { for (const part of parts) part.put(i, at, Math.max(.0001, size), turn); } };
}
/** How sheaf `j` of a stook leans, standing round (x, z). */
export const leaning = ([x, z], j) => { const a = j / F.sheaves * TAU + .6; return { at: [x + Math.sin(a) * .25, .44, z + Math.cos(a) * .25], turn: [-.32, a, 0], size: 1 }; };
export const standing = ([x, z]) => ({ at: [x, .44, z], turn: [0, 0, 0], size: 1 });
/** A sheaf lying across somebody's arms. */
export const carried = ({ x, z, yaw }, high, out = .42, size = 1) => ({ at: [x + Math.sin(yaw) * out, high, z + Math.cos(yaw) * out], turn: [0, yaw, 1.4], size });
/** From one pose to another in a hop, `u` 0..1. */
export const hopping = (from, to, u, high = .8) => { const k = smooth(u), mix = n => (a, i) => lerp(a, to[n][i], k); return { at: from.at.map(mix('at')).map((v, i) => (i === 1 ? v + arc(u, high) : v)), turn: from.turn.map(mix('turn')), size: lerp(from.size, to.size, k) }; };

/** The threshing machine: `power` 0..1 runs it. The drum pulls sheaves in at its left, grain leaves by the chute in front, straw at the right. */
function buildThresher(THREE, kit, object) {
  const { mesh, box, matte } = kit, [part, ball, pipe] = shapesOf(THREE, kit)(object), green = 0x3f9a5c, dark = 0x3a4048, red = 0xd8553c, sun = 0xffd24a, steel = 0xc4ccd4, wood = 0xa8703c;
  const shaker = addGroup(THREE, object, 'Thresher body'), [plate, , tube] = shapesOf(THREE, kit)(shaker);
  for (const x of [-.6, .6]) for (const z of [-.4, .4]) part(wood, x, .3, z, .1, .6, .1); part(wood, 0, .14, 0, 1.5, .1, 1);
  plate(green, 0, .82, 0, 1.4, .56, .94); plate(sun, 0, .84, 0, 1.42, .1, .96); plate(red, .28, 1.28, 0, .84, .4, .9); plate(0x57b878, .28, 1.5, 0, .9, .06, .96);
  plate(steel, -.62, 1.13, 0, .62, .05, .86); for (const z of [-.44, .44]) plate(red, -.55, 1.24, z, .72, .22, .05); // the table the sheaves slide over
  plate(steel, .92, 1.3, 0, .5, .05, .6).rotation.z = -.3; for (const z of [-.3, .3]) plate(green, .92, 1.38, z, .5, .18, .04).rotation.z = -.3;
  const chute = plate(steel, 0, .84, .72, .42, .05, .62); chute.rotation.x = .42; for (const x of [-.21, .21]) plate(steel, x, .9, .72, .04, .14, .62).rotation.x = .42;
  const drum = addGroup(THREE, object, 'Thresher drum', -.2, 1.3, 0); mesh(new THREE.CylinderGeometry(.17, .17, .8, 12).rotateX(Math.PI / 2), matte(wood), 0, 0, 0, 1, 1, 1, drum); for (let i = 0; i < 24; i++) { const a = i % 6 / 6 * TAU, tooth = mesh(box, matte(steel), Math.sin(a) * .2, Math.cos(a) * .2, -.3 + Math.floor(i / 6) * .2, .03, .1, .03, drum); tooth.rotation.z = -a; }
  const wheel = addGroup(THREE, object, 'Thresher wheel', .35, .9, .53); mesh(new THREE.TorusGeometry(.27, .04, 6, 20), matte(red), 0, 0, 0, 1, 1, 1, wheel); for (let i = 0; i < 3; i++) mesh(box, matte(sun), 0, 0, 0, .05, .5, .04, wheel).rotation.z = i * Math.PI / 3; mesh(box, matte(dark), 0, 0, .03, .1, .1, .05, wheel);
  part(dark, .5, .36, -.05, .5, .34, .5); ball(red, .5, .56, -.05, .2, .08, .2); pipe(dark, .74, 1.2, -.42, .045, .045, 1.5); tube(0xffffff, -.2, .82, .478, .13, .13, .02, 14).rotation.x = Math.PI / 2; // engine, exhaust, a badge
  for (let i = 0; i < 5; i++) plate(0x5ab05a, -.2 + (i - 2) * .035, .82 + .02 * (2 - Math.abs(i - 2)), .492, .02, .12, .01).rotation.z = (2 - i) * .35;
  const smoke = createInstances(THREE, object, 'Engine smoke', new THREE.IcosahedronGeometry(.12, 1), lambert(THREE, 0xf0f0ea, { emissive: 0x606060 }), 6), chaff = createInstances(THREE, object, 'Chaff', new THREE.BoxGeometry(.09, .012, .022), lambert(THREE, 0xf4d878, { emissive: 0x3a2c08 }), 60);
  let spin = 0, roll = 0, run = 0;
  return { draw(power, time, dt) {
    if (dt) { spin += dt * 6.5 * power; roll += dt * 5 * power; run += dt * (.5 + .7 * power); } else spin = roll = run = 0;
    drum.rotation.z = -spin; wheel.rotation.z = -roll; shaker.position.y = .018 * power * Math.sin(time * 15); shaker.rotation.z = .008 * power * Math.sin(time * 11);
    for (let i = 0; i < 6; i++) { const u = (run + i / 6) % 1; smoke.put(i, [.74 + .3 * u, 2 + .9 * u, -.42], Math.max(.0001, power * Math.sin(Math.PI * u) * (.6 + .8 * u))); }
    for (let i = 0; i < 60; i++) { const u = (run * 1.1 + chance(i)) % 1, d = .5 + 1.1 * chance(i + 90); chaff.put(i, [1.1 + d * u, Math.max(.03, 1.25 + .9 * u - 2.4 * u * u), (chance(i + 200) - .5) * (.5 + u)], chance(i + 400) < power ? 1 : .0001, [u * 7 + i, i, u * 5]); }
  } };
}

/** A burlap sack that can be filled (`fill` 0..1) and tied up. */
export function createSack(THREE, scene, kit) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, scene, 'Grain sack'), body = addGroup(THREE, object, 'Sack body'), open = addGroup(THREE, object, 'Sack mouth'), tied = addGroup(THREE, object, 'Sack knot'), burlap = matte(0xd8b078);
  mesh(round, burlap, 0, .36, 0, .33, .4, .31, body); mesh(new THREE.CylinderGeometry(.27, .3, .5, 12), burlap, 0, .42, 0, 1, 1, .95, body); mesh(new THREE.CylinderGeometry(.334, .334, .05, 14, 1, true), matte(0xd8553c), 0, .34, 0, 1, 1, .95, body);
  mesh(new THREE.TorusGeometry(.27, .045, 6, 18).rotateX(Math.PI / 2), matte(0xe8c890), 0, .68, 0, 1, 1, .95, open); const heap = mesh(round, matte(0xffc83a), 0, .6, 0, .25, .12, .24, open); heap.name = 'Grain heap'; mesh(new THREE.CylinderGeometry(.24, .24, .02, 14), matte(0x9a7448), 0, .6, 0, 1, 1, .95, open);
  mesh(round, burlap, 0, .68, 0, .25, .12, .24, tied); mesh(round, matte(0xd8553c), 0, .8, 0, .09, .04, .09, tied); mesh(new THREE.ConeGeometry(.14, .16, 9).rotateX(Math.PI), burlap, 0, .9, 0, 1, 1, 1, tied);
  const sack = { object, fill: 0, closed: false, size: 0, slot: -1, show() { const k = smooth(sack.fill), s = Math.max(.001, sack.size); object.visible = sack.size > .002; object.scale.setScalar(s); body.scale.set(.86 + .14 * k, 1, .86 + .14 * k); heap.position.y = .57 + .1 * k; open.visible = !sack.closed; tied.visible = sack.closed; } };
  return sack;
}

export function createHarvest(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, own = shapesOf(THREE, kit);
  buildBanks(THREE, scene, kit);
  // Dry ground: straw, clay and a little green, in soft patches.
  const corners = [], colors = [], tones = [0xc89a5c, 0xd8b06c, 0xe8c884, 0xc4b464].map(hex => new THREE.Color(hex)), c = new THREE.Color(), nx = 22, nz = 18, w = (P.right - P.left) / nx, d = (P.front - P.back) / nz;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = P.left + i * w, z = P.back + j * d; [[[x, z], [x, z + d], [x + w, z + d]], [[x, z], [x + w, z + d], [x + w, z]]].forEach((face, n) => { const at = Math.max(0, Math.min(2.99, 1.4 + Math.sin(x * .9 + z * .5) + 1.1 * (chance(i * 40 + j * 2 + n) - .3))), low = Math.floor(at); c.copy(tones[low]).lerp(tones[low + 1], at - low); for (const [px, pz] of face) { corners.push([px, 0, pz]); colors.push(c.r, c.g, c.b); } }); }
  const soil = shapeOf(THREE, corners); soil.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); const ground = new THREE.Mesh(soil, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); ground.name = 'Field soil'; ground.position.y = -.012; scene.add(ground);
  const litter = createInstances(THREE, scene, 'Straw litter', new THREE.BoxGeometry(.26, .012, .025), lambert(THREE, 0xf0d484), 170); for (let i = 0; i < 170; i++) litter.put(i, [P.left + .5 + (P.right - P.left - 1) * chance(i + 11), .008 + i % 5 * .002, -2.6 + 6.8 * chance(i + 230)], .6 + .7 * chance(i), [0, chance(i + 60) * TAU, 0]);

  const rice = createGoldenRice(THREE, scene), { targets, prop, update, reset } = createPropSet(THREE, scene, sound), sacks = Array.from({ length: F.slots.length + 1 }, () => createSack(THREE, scene, kit));
  const [bx, bz] = F.bale, bale = addGroup(THREE, scene, 'Straw bale', bx, 0, bz, .6); mesh(box, matte(0xe4c46c), 0, .19, 0, 1.1, .38, .6, bale); for (const x of [-.3, .3]) mesh(box, matte(0xb8703c), x, .195, 0, .05, .4, .62, bale);
  addLandmarks(THREE, kit, prop, frame => { for (const z of [-.1, .5]) { mesh(round, matte(0xd8b078), -.12, P.bed + .24, z, .4, .24, .27, frame); mesh(round, matte(0xd8553c), .3, P.bed + .26, z, .05, .09, .09, frame); } });
  let power = 0;
  prop('thresher', 'Thresher', F.thresher, 0, { y: .95, radius: 1.15 }, 'engine', object => { const machine = buildThresher(THREE, kit, object); return (k, t, phase, dt) => machine.draw(Math.max(power, k), t, dt); });
  prop('haystack', 'Haystack', F.haystack, .3, { y: .8, radius: 1.1 }, 'squeak', object => { // a field mouse lives in it
    const [, ball] = own(object); mesh(new THREE.CylinderGeometry(.75, 1, .8, 14), matte(0xe8c868), 0, .4, 0, 1, 1, 1, object); mesh(new THREE.ConeGeometry(.86, .8, 14), matte(0xf0d47c), 0, 1.15, 0, 1, 1, 1, object);
    const wisps = createInstances(THREE, object, 'Hay wisps', new THREE.BoxGeometry(.03, .34, .03), matte(0xd8b050), 46); for (let i = 0; i < 46; i++) { const a = i * 2.4, u = i / 46, r = u < .55 ? 1 - .25 * u / .55 : .84 * (1 - (u - .55) / .45); wisps.put(i, [Math.sin(a) * r, .1 + 1.35 * u, Math.cos(a) * r], 1, [.5, a, .3 * Math.sin(i)]); }
    const mouse = addGroup(THREE, object, 'Field mouse', .32, 1, .5), put = (tint, x, y, z, a, b = a, e = a) => mesh(round, matte(tint), x, y, z, a, b, e, mouse); put(0xc89868, 0, 0, 0, .16, .2, .15); put(0xc89868, 0, .22, .04, .14, .13, .14); put(0xfff0dc, 0, -.02, .1, .1, .14, .07); put(0xff9aa8, 0, .2, .185, .025); for (const s of [-1, 1]) { put(0xc89868, s * .12, .34, 0, .085, .085, .03); put(0xffb8b8, s * .12, .34, .025, .055, .055, .015); put(0x1a1a20, s * .055, .25, .16, .02); }
    ball(0xd8b050, .32, .98, .52, .24, .07, .16);
    return (k, t, phase) => { const up = smooth(k); mouse.visible = k > .01; mouse.position.y = .78 + .36 * up; mouse.rotation.z = .16 * up * Math.sin(phase * .9); };
  });
  prop('sparrows', 'Sparrows', F.sparrows, 0, { y: .35, radius: .9 }, 'chirp', object => {
    const birds = Array.from({ length: 6 }, (_, i) => { const bird = addGroup(THREE, object, 'Sparrow'), body = addGroup(THREE, bird, 'Sparrow body', 0, .12, 0), put = (tint, x, y, z, a, b = a, e = a) => mesh(round, matte(tint), x, y, z, a, b, e, body); bird.scale.setScalar(1.15); put(0xa8703c, 0, 0, 0, .085, .08, .13); put(0xf4e4c8, 0, -.02, .04, .07, .06, .09); put(0x8a5228, 0, .1, .1, .07, .065, .07); put(0xffa83a, 0, .095, .18, .018, .018, .04); put(0x6a4020, 0, .02, -.17, .035, .015, .09); for (const s of [-1, 1]) put(0x1a1a20, s * .05, .115, .135, .012);
      const wings = [-1, 1].map(s => { const wing = addGroup(THREE, body, 'Sparrow wing', s * .07, .04, 0); mesh(shapeOf(THREE, [[0, 0, .08], [s * .24, 0, -.02], [0, 0, -.1]]), lambert(THREE, 0x7a4a26, { side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, wing); return { wing, s }; }); return { bird, body, wings, i }; });
    return (k, t, phase) => { const up = smooth(k); for (const { bird, body, wings, i } of birds) { const a = i / 6 * TAU + .8 * up * Math.sin(phase * .12), r = .5 + .22 * (i % 2) + .5 * up, peck = Math.max(0, Math.sin(t * 1.9 + i * 1.7)) ** 3 * (1 - up); bird.position.set(Math.sin(a) * r, up * (1.5 + .3 * Math.sin(phase * .5 + i)) + .05 * Math.max(0, Math.sin(t * 2.4 + i * 2.3)) * (1 - up), Math.cos(a) * r); bird.rotation.y = a + 1.4 + .5 * Math.sin(t * .6 + i); body.rotation.x = .7 * peck - .2 * up; for (const { wing, s } of wings) wing.rotation.z = s * (-1.3 * (1 - up) + up * .6 * Math.sin(phase + i)); } };
  }, { duration: 3 });
  return {
    targets, rice, sacks, set power(v) { power = v; },
    update(dt) { rice.update(dt); update(dt); for (const sack of sacks) sack.show(); },
    reset() { power = 0; rice.reset(); reset(); sacks.forEach((sack, i) => { Object.assign(sack, { fill: 0, closed: false, size: i ? 0 : 1, slot: -1 }); sack.object.position.set(F.thresher[0], 0, F.thresher[1] + 1.2); sack.show(); }); },
  };
}
export const CHUTE = Object.freeze([F.thresher[0], .74, F.thresher[1] + 1.02]);
