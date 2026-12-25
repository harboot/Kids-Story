import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { BLOOM, petalAt } from './bloom.js';
import { crowdBeeShape } from './bee.js';
import { TAU, chance, createInstances, lambert, shapeOf } from './props.js';
import { addBushes, addFerns, addForest, addMountains } from './woods.js';

// The wild mountain meadow of scene 3 at noon, seen from a flower as high as a house: giant
// flowers like towers, a jungle of leaves below, a waterfall with a stream, violet hills of
// lavender, forest and mountains. Everything tall stays outside CLEAR.
export const CLEAR = 9.6;
const FALL = Object.freeze({ x: 9, z: -36, top: 17 });
/** Tall flowers: x, z, height, size, kind. */
export const TOWERS = Object.freeze([
  [-8.6, -7.4, 5.6, 1.7, 'gold'], [3.4, -12.4, 6, 1.6, 'blue'], [10.8, 3.6, 5.8, 1.7, 'poppy'], [5.4, 11, 5.2, 1.5, 'white'], [-6.6, 11.2, 5.9, 1.7, 'violet'], [-13.4, 2.2, 6.2, 1.8, 'white'], [-2.6, -15.8, 7.4, 1.8, 'poppy'], [13.6, -12.8, 7, 1.7, 'white'], [17.4, -2, 8.2, 2, 'gold'], [16, 10.6, 7.6, 1.9, 'blue'], [.6, 17.4, 7.8, 1.9, 'poppy'], [-14.6, 13, 8, 1.9, 'gold'], [-19, -4.6, 8.6, 2, 'poppy'], [-12.4, -16.4, 7.8, 1.9, 'violet'], [8.8, 18.6, 8.4, 1.8, 'violet'], [22, 6, 9, 2, 'poppy'], [-22.6, 7.4, 8.8, 2, 'blue'], [-20.4, -15, 9, 2, 'white'], [21.6, -10.4, 8.6, 1.9, 'violet'], [-8, 21.4, 8.6, 2, 'white'],
]);
const KINDS = Object.freeze({ white: [0xffffff, 0xffc93a, 13, .2], poppy: [0xff5a4a, 0x4a3040, 7, .42], blue: [0x6f94ff, 0xffe27a, 11, .24], gold: [0xffc83c, 0xa8602c, 13, .22], violet: [0xb07cf4, 0xffe48a, 9, .32] });

const streamX = z => FALL.x + 5 * Math.sin((z - FALL.z) * .12) - 1.1 * (z - FALL.z) * .1;
const water = (x, z) => (z < FALL.z + 1 || z > 34 ? 0 : smooth(1 - (Math.abs(x + 22 * smooth((z + 22) / 24) * -1 - streamX(z)) - 1.5) / 1.6));
/** The height of the land: bumps, far hills, and the bed of the stream. */
export const meadowAt = (x, z) => { const r = Math.hypot(x, z), far = smooth((r - 24) / 44); return .25 * Math.sin(x * .33 + 1) * Math.cos(z * .3) + far * (6 + 4 * Math.sin(x * .08 + 2) * Math.cos(z * .07 + 1)) * (1 - water(x, z) * .5) - .7 * water(x, z); };
/** What the camera must clear at (x, z): the giant flower in the middle, leaves round it. */
export const nectarGround = (x, z) => { const r = Math.hypot(x, z); return r < 1.9 ? BLOOM.top + 1.15 : r < 5 ? petalAt(r) : r < CLEAR ? 5 : 11; };
const freeAt = (x, z, gap = 0) => water(x, z) < .05 && Math.hypot(x, z) > 1 + gap && TOWERS.every(([tx, tz]) => Math.hypot(x - tx, z - tz) > .4 + gap * .4) && !(Math.abs(x - FALL.x) < 14 + gap && z < FALL.z + 9 && z > FALL.z - 12) && Object.values(HOMES).every(([hx, hz, near]) => Math.hypot(x - hx, z - hz) > near + gap);
const HOMES = Object.freeze({ snail: [-9.8, -1.6, 1.8], mushrooms: [8.2, -8.8, 2], bells: [-10.6, 7, 1.6], tulip: [11.2, -5, 1.2], mouse: [8.8, 8, .8], deer: [-27, -21, 5] });

export function createMeadow(THREE, scene, kit) {
  const { mesh, round, matte } = kit, land = addGroup(THREE, scene, 'Meadow'), color = new THREE.Color();
  // The ground: deep greens, bare earth, and violet stripes of lavender far off.
  const greens = [0x2c6a36, 0x3a7c38, 0x4a8e3e, 0x589a42].map(hex => new THREE.Color(hex)), earth = [0x76503a, 0x8a6040].map(hex => new THREE.Color(hex)), violet = [0x7a5cc0, 0x9474d4].map(hex => new THREE.Color(hex)), corners = [], colors = [];
  const tile = (x, z, cell) => [[[x, z], [x, z + cell], [x + cell, z + cell]], [[x, z], [x + cell, z + cell], [x + cell, z]]].forEach((face, n) => {
    const seed = Math.round((x + 90) * 71 + (z + 90) * 11) + n, patch = Math.max(0, Math.min(2.99, 1.5 + Math.sin(x * .24 + 1.5 * Math.sin(z * .19)) + .5 * Math.sin(z * .27 + x * .1) + .6 * (chance(seed) - .5))), low = Math.floor(patch), r = Math.hypot(x, z);
    color.copy(greens[low]).lerp(greens[low + 1], patch - low).lerp(earth[seed % 2], .85 * Math.max(0, Math.min(1, (Math.sin(x * .47 + 2 * Math.sin(z * .2)) * Math.cos(z * .43) - .3) * 3)));
    if (r > 30 && x < -6 && z < 24) color.lerp(violet[seed % 2], Math.sin((x * .5 + z) * .8) > -.1 ? .8 : 0);
    color.lerp(earth[0], water(x, z));
    for (const [px, pz] of face) { corners.push([px, meadowAt(px, pz), pz]); colors.push(color.r, color.g, color.b); }
  });
  for (let x = -24; x < 24; x += 1.5) for (let z = -24; z < 24; z += 1.5) tile(x, z, 1.5);
  for (let x = -84; x < 84; x += 3) for (let z = -84; z < 84; z += 3) if (!(x >= -24 && x < 24 && z >= -24 && z < 24) && Math.hypot(x, z) < 84) tile(x, z, 3);
  const lawn = shapeOf(THREE, corners); lawn.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  mesh(lawn, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, 1, 1, 1, land).name = 'Meadow ground';
  // The stream follows its bed.
  const bed = [], middle = z => streamX(z) + 22 * smooth((z + 22) / 24); for (let z = FALL.z + 1; z < 33; z += 1.5) { const p = (at, s) => [middle(at) + s * 2.4, Math.max(meadowAt(middle(at), at) + .42, -.4), at]; bed.push(p(z, -1), p(z + 1.5, -1), p(z + 1.5, 1), p(z, -1), p(z + 1.5, 1), p(z, 1)); }
  mesh(shapeOf(THREE, bed), lambert(THREE, 0x52b8e0, { emissive: 0x103a50 }), 0, 0, 0, 1, 1, 1, land).name = 'Stream';

  // Tall flowers that nod.
  const total = TOWERS.reduce((sum, [, , , , kind]) => sum + KINDS[kind][2], 0), petals = createInstances(THREE, land, 'Tower petals', new THREE.IcosahedronGeometry(1, 1).translate(0, 0, .98), lambert(THREE, 0xffffff), total), hearts = createInstances(THREE, land, 'Tower hearts', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), TOWERS.length), stalks = createInstances(THREE, land, 'Tower stalks', new THREE.CylinderGeometry(.12, .18, 1, 7).translate(0, .5, 0), matte(0x66ae4a), TOWERS.length), leaves = createInstances(THREE, land, 'Tower leaves', new THREE.IcosahedronGeometry(1, 1).translate(0, 0, .95), matte(0x4f9c42), TOWERS.length * 4);
  let p = 0; TOWERS.forEach(([x, z, h, , kind], i) => { const [tint, heart, count] = KINDS[kind]; hearts.color(i, heart); for (let n = 0; n < count; n++) petals.color(p++, color.set(tint).lerp(new THREE.Color(0xffffff), n % 2 * .18).getHex()); for (let n = 0; n < 4; n++) leaves.put(i * 4 + n, [x, meadowAt(x, z) + h * (.1 + .16 * n), z], [.4, .05, 1.25 - .15 * n], [-.5, i + n * 2.1, 0]); });
  const nod = time => { let n = 0; TOWERS.forEach(([x, z, h, size, kind], i) => { const [, , count, broad] = KINDS[kind], base = meadowAt(x, z), tx = .035 * Math.sin(time * .8 + i * 1.7), tz = .035 * Math.sin(time * .66 + i * 2.3), top = [x - Math.sin(tz) * h, base + h, z + Math.sin(tx) * h]; stalks.put(i, [x, base, z], [1, h, 1], [tx, 0, tz]); hearts.put(i, [top[0], top[1] + .06, top[2]], [size * .3, size * .2, size * .3]); for (let k = 0; k < count; k++) petals.put(n++, top, [size * broad * .62, size * .055, size * .5], [-.24 - .05 * (k % 2), k / count * TAU, 0]); }); };

  // Below and between them: broad leaves, small flowers and grass, then bushes and ferns.
  const LEAVES = 170, broad = createInstances(THREE, land, 'Broad leaves', new THREE.IcosahedronGeometry(1, 1).translate(0, 0, .95), lambert(THREE, 0xffffff), LEAVES); for (let i = 0; i < LEAVES; i++) { const r = 1.5 + 13 * Math.sqrt(chance(i + 6000)), a = i * 2.39996, x = Math.sin(a) * r, z = Math.cos(a) * r, s = 1 + .9 * chance(i + 6200); broad.put(i, [x, meadowAt(x, z) + .1, z], freeAt(x, z) ? [.42 * s, .06, 1.1 * s] : .001, [-.55 - .5 * chance(i + 6400), a * 3, 0]); broad.color(i, [0x3f9040, 0x5aaa46, 0x2f7c3c, 0x7cc052][i % 4]); }
  const small = []; for (let i = 0; i < 520; i++) { const r = 2 + 30 * Math.sqrt(chance(i + 7000)), a = i * 2.39996 + .5, x = Math.sin(a) * r, z = Math.cos(a) * r; if (freeAt(x, z, .3)) small.push([x, z, 1 + (r < CLEAR ? 2.4 : 2.2) * chance(i + 7400), i]); }
  const stems = createInstances(THREE, land, 'Small stems', new THREE.CylinderGeometry(.05, .07, 1, 4).translate(0, .5, 0), matte(0x7cc05a), small.length), bells = createInstances(THREE, land, 'Small petals', new THREE.OctahedronGeometry(1, 0), lambert(THREE, 0xffffff), small.length * 5), dots = createInstances(THREE, land, 'Small hearts', new THREE.IcosahedronGeometry(1, 0), matte(0xffd040), small.length);
  small.forEach(([x, z, h, n], i) => { const y = meadowAt(x, z), s = .26 + .18 * chance(n + 7800); stems.put(i, [x, y, z], [1, h, 1]); dots.put(i, [x, y + h + .05, z], s * .5); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + n; bells.put(i * 5 + k, [x + Math.sin(a) * s, y + h, z + Math.cos(a) * s], [s * .55, s * .18, s * .66], [0, a, 0]); bells.color(i * 5 + k, [0xffffff, 0xffe04a, 0xff86b8, 0x9ab8ff, 0xff9a5a][n % 5]); } });
  const BLADES = 1500, grass = createInstances(THREE, land, 'Meadow grass', new THREE.ConeGeometry(.1, 1, 3).translate(0, .5, 0), lambert(THREE, 0xffffff), BLADES); for (let i = 0; i < BLADES; i++) { const r = 1 + 35 * Math.sqrt(chance(i + 8000)), a = i * 2.39996 + .9, x = Math.sin(a) * r, z = Math.cos(a) * r; grass.put(i, [x, meadowAt(x, z) - .05, z], water(x, z) > .05 ? .001 : [1.4, .8 + (r < CLEAR ? 1.6 : 2.6) * chance(i + 8600), 1.4], [.25 * (chance(i + 1) - .5), a, .3 * (chance(i + 2) - .5)]); grass.color(i, [0x5cae48, 0x72bc50, 0x489a40][i % 3]); }
  addBushes(THREE, land, { groundAt: meadowAt, freeAt, clear: CLEAR + 1 }); addFerns(THREE, land, { groundAt: meadowAt, freeAt, clear: CLEAR + 1 }); addForest(THREE, land, { matte }, { groundAt: meadowAt, freeAt });
  const range = addGroup(THREE, land, 'Mountain range', 0, 0, 0, 1.9); addMountains(THREE, range, kit);

  // Seeds that float in the sun.
  const SEEDS = 40, fluff = createInstances(THREE, land, 'Floating seeds', new THREE.IcosahedronGeometry(.07, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), SEEDS);
  let time = 0;
  const meadow = {
    object: land,
    update(dt) { time += dt; nod(time); for (let i = 0; i < SEEDS; i++) { const a = i * 2.39996 + time * (.03 + .03 * chance(i)), r = 9 + 11 * chance(i + 60); fluff.put(i, [Math.sin(a) * r, 4 + 8 * chance(i + 90) + .7 * Math.sin(time * .5 + i), Math.cos(a) * r]); } },
    reset() { time = 0; meadow.update(0); },
  };
  meadow.reset();
  return meadow;
}

/** Everybody in the meadow who can be tapped, except Bibi, Titi and the giant flower. */
export function addMeadowLife(THREE, set, kit) {
  const { mesh, round, matte } = kit, dark = 0x3b2630, on = ([x, z], up = 0) => [x, meadowAt(x, z) + up, z];
  const eyes = (parent, x, y, z, s) => { for (const e of [-1, 1]) { mesh(round, matte(dark), e * x, y, z, s, s * 1.35, s * .6, parent); mesh(round, matte(0xffffff), e * x - s * .25, y + s * .45, z + s * .5, s * .32, s * .36, s * .2, parent); } };
  const tube = (points, r, tint, parent) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(q => new THREE.Vector3(...q))), 14, r, 6), matte(tint), 0, 0, 0, 1, 1, 1, parent);

  // A butterfly on the golden flower.
  const [gx, gz, gh] = TOWERS[0];
  set.prop('butterfly', 'Blue butterfly', [gx, meadowAt(gx, gz) + gh + .75, gz], .75, { y: 0, radius: 1.4 }, 'flutter', object => {
    const fly = addGroup(THREE, object, 'Blue butterfly body'); mesh(round, matte(dark), 0, 0, 0, .16, .16, .5, fly); mesh(round, matte(dark), 0, .1, .5, .2, .19, .19, fly); eyes(fly, .1, .13, .65, .06); for (const s of [-1, 1]) tube([[s * .06, .25, .55], [s * .2, .5, .75], [s * .32, .55, .95]], .015, dark, fly);
    const wings = [-1, 1].map(s => { const wing = addGroup(THREE, fly, 'Blue butterfly wing', s * .1, .08, 0); for (const [x, z, w, d, tint, y] of [[.68, .32, .68, .52, 0x3a6ae0, 0], [.52, -.42, .5, .44, 0x5a8cf4, -.01], [.72, .34, .4, .3, 0x8ad0ff, .02], [.54, -.42, .27, .24, 0xffe07a, .02]]) mesh(round, matte(tint), s * x, y, z, w, .025, d, wing); return { wing, s }; });
    return (k, time) => { fly.position.set(.8 * k * Math.sin(time * 1.7), 1.3 * smooth(k) + .05 * Math.sin(time * 2), .6 * k * Math.cos(time * 1.7)); fly.rotation.y = .5 * k * Math.sin(time * 1.5); for (const { wing, s } of wings) wing.rotation.z = s * (.55 + (.4 + .2 * k) * Math.sin(time * 4)); };
  });
  // A hummingbird drinks nectar too, from the red poppy.
  const [hx, hz, hh] = TOWERS[2];
  set.prop('hummingbird', 'Hummingbird', [hx - 1.6, meadowAt(hx, hz) + hh + 2, hz - .9], .9, { y: 0, radius: 1.5 }, 'tweet', object => {
    const bird = addGroup(THREE, object, 'Hummingbird body'), green = matte(0x2aa86a); mesh(round, green, 0, 0, 0, .42, .5, .62, bird).rotation.x = -.5; mesh(round, matte(0xf4fff0), 0, -.1, .2, .32, .38, .42, bird); mesh(round, green, 0, .52, .48, .36, .34, .36, bird); mesh(round, matte(0xe83a6a), 0, .28, .6, .27, .22, .22, bird); eyes(bird, .24, .6, .68, .07);
    mesh(new THREE.CylinderGeometry(.018, .05, 1, 6).rotateX(Math.PI / 2 + .35).translate(0, -.16, .45), matte(dark), 0, .5, .8, 1, 1, 1, bird); for (const s of [-1, 0, 1]) { const tail = mesh(round, green, s * .13, -.45, -.62, .09, .04, .42, bird); tail.rotation.set(-.7, s * .25, 0); }
    const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Hummingbird wing', s * .32, .22, -.05); mesh(round, matte(0x7ae0b0), s * .6, 0, -.1, .62, .03, .22, wing); return { wing, s }; });
    return (k, time) => { bird.position.set(.15 * Math.sin(time * 1.1) - 1.2 * k * Math.sin(time * 1.9), .16 * Math.sin(time * 1.9) + .8 * k, -.8 * k * Math.sin(time * 1.4)); bird.rotation.set(0, .8 * k * Math.sin(time * 1.6), 0); for (const { wing, s } of wings) wing.rotation.z = s * (.15 + .42 * Math.sin(time * 13)); };
  });
  // A fat bumblebee naps in a tulip; a tap opens the tulip.
  set.prop('bumblebee', 'Bumblebee in a tulip', on(HOMES.tulip), -1.15, { y: 5.6, radius: 1.8 }, 'mumble', object => {
    tube([[0, 0, 0], [.2, 2.4, 0], [0, 4.7, 0]], .16, 0x66ae4a, object); for (const [a, s] of [[.6, 1.7], [3.4, 1.4]]) { const leaf = addGroup(THREE, object, 'Tulip leaf', 0, .4, 0, a); mesh(round, matte(0x4f9c42), 0, 1.3 * s, .6, .36, 1.3 * s, .09, leaf).rotation.x = .3; }
    const cup = [0, 1, 2, 3, 4, 5].map(i => { const side = addGroup(THREE, object, 'Tulip side', 0, 4.65, 0, i / 6 * TAU), petal = addGroup(THREE, side, 'Tulip petal', 0, 0, .25); mesh(round, matte(i % 2 ? 0xffa04a : 0xff7e3a), 0, .95, .5, .66, 1.05, .1, petal).rotation.x = -.12; return petal; });
    const bee = addGroup(THREE, object, 'Bumblebee', 0, 5.75, 0); mesh(round, matte(0x34282e), 0, 0, 0, .72, .66, .7, bee); mesh(new THREE.TorusGeometry(.56, .17, 7, 18).rotateX(Math.PI / 2), matte(0xffc42e), 0, .2, 0, 1, 1, 1, bee); mesh(round, matte(0xffc42e), 0, .62, .12, .5, .42, .46, bee); mesh(round, matte(0xffe9b0), 0, .58, .3, .36, .28, .32, bee); for (const s of [-1, 1]) { mesh(round, matte(0xff9c84), s * .28, .48, .5, .07, .05, .04, bee); tube([[s * .15, .95, .2], [s * .25, 1.2, .35], [s * .4, 1.22, .5]], .025, dark, bee); mesh(round, lambert(THREE, 0xe2f4ff, { emissive: 0x55707c }), s * .5, .5, -.45, .5, .04, .26, bee).rotation.set(0, s * .7, s * .4); }
    const lids = addGroup(THREE, bee, 'Bumblebee eyes', 0, .68, .55); eyes(lids, .17, 0, 0, .085);
    return (k, time, phase) => { for (const petal of cup) petal.rotation.x = .1 + .03 * Math.sin(time * .8) + .5 * smooth(k); bee.position.y = 5.75 + .04 * Math.sin(time * 1.4) + .5 * smooth(k); bee.rotation.set(0, .3 * k * Math.sin(phase * .5), .06 * Math.sin(time * .7)); lids.scale.y = .14 + .86 * smooth(k * 2); };
  });
  // A harvest mouse swings on two stalks of wheat.
  set.prop('mouse', 'Harvest mouse', on(HOMES.mouse), -2.35, { y: 4.2, radius: 1.3 }, 'squeak', object => {
    const sway = addGroup(THREE, object, 'Wheat'); for (const s of [-1, 1]) { tube([[s * .5, 0, 0], [s * .42, 2.6, 0], [s * .5, 5.4, 0]], .07, 0xd8b04a, sway); for (let i = 0; i < 9; i++) mesh(round, matte(i % 2 ? 0xf0cc62 : 0xe0b448), s * .5 + (i % 2 ? .13 : -.13), 5.2 + i * .19, 0, .13, .22, .13, sway); }
    const mouse = addGroup(THREE, sway, 'Mouse body', 0, 3.9, .1), fur = matte(0xd88a4e), cream = matte(0xffeeda); mesh(round, fur, 0, 0, 0, .44, .56, .42, mouse); mesh(round, cream, 0, -.05, .16, .32, .42, .32, mouse); mesh(round, fur, 0, .66, .12, .38, .35, .38, mouse); mesh(round, cream, 0, .56, .36, .2, .17, .2, mouse); mesh(round, matte(0xff8a9a), 0, .62, .56, .06, .05, .05, mouse); eyes(mouse, .17, .74, .43, .065); for (const s of [-1, 1]) { mesh(round, fur, s * .32, 1.02, .02, .23, .24, .09, mouse); mesh(round, matte(0xffb0b0), s * .32, 1.02, .08, .15, .16, .06, mouse); mesh(round, matte(0xffb8a8), s * .46, .12, .08, .1, .1, .1, mouse); mesh(round, matte(0xffb8a8), s * .43, -.45, .1, .11, .09, .13, mouse); }
    tube([[0, -.4, -.3], [.3, -.8, -.45], [.55, -.6, -.3], [.5, -.2, -.1]], .04, 0xe8a07a, mouse);
    return (k, time, phase) => { sway.rotation.z = .04 * Math.sin(time * .9) + .2 * k * Math.sin(phase * .45); mouse.position.y = 3.9 + .08 * Math.sin(time * 1.2) + .5 * k * Math.sin(phase * .4) ** 2; mouse.rotation.z = -.5 * sway.rotation.z; };
  });
  set.prop('snail', 'Snail', on([HOMES.snail[0], HOMES.snail[1]]), 1.2, { y: 3.4, radius: 1.8 }, 'yawn', object => {
    tube([[0, 0, 0], [-.3, 1.4, 0], [0, 2.7, 0]], .2, 0x5aa046, object); mesh(round, matte(0x4c9a42), 0, 2.75, .2, 1.5, .12, 1.9, object); // a leaf like a balcony
    const snail = addGroup(THREE, object, 'Snail body', 0, 2.85, 0), skin = matte(0xf0d0a0), shell = addGroup(THREE, snail, 'Snail shell', 0, .72, -.25); mesh(round, skin, 0, .12, .1, .3, .15, .95, snail); for (let i = 0; i < 22; i++) { const u = i / 21, a = u * TAU * 1.9, r = .1 + .4 * u; for (const s of [-1, 1]) mesh(round, matte([0x5ab0d8, 0x8ad4ec, 0x4896c8][Math.floor(i / 2) % 3]), s * (.2 - .1 * u), Math.cos(a) * r, Math.sin(a) * r, .14 + .06 * u, .12 + .09 * u, .12 + .09 * u, shell); }
    const head = addGroup(THREE, snail, 'Snail head', 0, .2, .85); mesh(round, skin, 0, .18, 0, .26, .3, .27, head); for (const s of [-1, 1]) { tube([[s * .1, .35, .05], [s * .16, .6, .1], [s * .2, .78, .14]], .035, 0xf0d0a0, head); mesh(round, matte(0xffffff), s * .2, .84, .14, .12, .13, .12, head); mesh(round, matte(dark), s * .2, .85, .22, .07, .085, .05, head); mesh(round, matte(0xff9a80), s * .16, .12, .2, .05, .035, .03, head); }
    return (k, time, phase) => { snail.position.z = .3 * Math.sin(time * .3); shell.rotation.x = .05 * Math.sin(time * 1.3) + .3 * k * Math.sin(phase * .5); head.rotation.set(-.1 + .06 * Math.sin(time) - .3 * k, .2 * Math.sin(time * .5), 0); head.scale.y = 1 + .3 * k * (.5 + .5 * Math.sin(phase * .6)); };
  });
  set.prop('bluebells', 'Bluebells', on(HOMES.bells), 2.2, { y: 3.8, radius: 1.8 }, 'bells', object => {
    tube([[0, 0, 0], [0, 3, .1], [0, 5, .7], [0, 5.1, 1.7]], .12, 0x5aa04a, object); const shape = new THREE.LatheGeometry([[.02, 0], [.2, -.05], [.27, -.3], [.29, -.55], [.42, -.74]].map(([x, y]) => new THREE.Vector2(x, y)), 12), look = lambert(THREE, 0x6a86f4, { side: THREE.DoubleSide, emissive: 0x1a2050 });
    const bells = [[0, 4, .42, 1.2], [0, 4.75, .78, 1.15], [0, 5.05, 1.25, 1.05], [0, 5.02, 1.72, .95], [-.4, 3.3, .2, 1.1], [.4, 2.7, .16, 1]].map(([x, y, z, s], i) => { const bell = addGroup(THREE, object, 'Bluebell', x, y, z); mesh(shape, look, 0, 0, 0, s, s, s, bell); mesh(round, matte(0xffe48a), 0, -.64 * s, 0, .08, .11, .08, bell); return { bell, i }; });
    return (k, time, phase) => { for (const { bell, i } of bells) bell.rotation.set(.06 * Math.sin(time * 1.1 + i), 0, .05 * Math.sin(time * .9 + i * 1.3) + .42 * k * Math.sin(phase * .8 - i * .5)); };
  });
  set.prop('mushrooms', 'Mushrooms', on(HOMES.mushrooms), -.4, { y: 1.6, radius: 2 }, 'boing', object => {
    const caps = [[0, 0, 2.6, 1.3], [1.4, .5, 1.6, .85], [-1.2, .8, 1.2, .7]].map(([x, z, h, r], i) => { const one = addGroup(THREE, object, 'Mushroom', x, 0, z); mesh(new THREE.CylinderGeometry(r * .24, r * .34, h, 9), matte(0xfff0d8), 0, h / 2, 0, 1, 1, 1, one); const cap = addGroup(THREE, one, 'Mushroom cap', 0, h, 0); mesh(new THREE.SphereGeometry(r, 14, 6, 0, TAU, 0, Math.PI / 2), matte([0xf0604a, 0x9a6ae0, 0xf48a4a][i]), 0, -.04, 0, 1, .8, 1, cap); mesh(new THREE.CylinderGeometry(r * .98, r * .7, .12, 14), matte(0xffe4c4), 0, -.1, 0, 1, 1, 1, cap); for (let n = 0; n < 6; n++) { const a = n * 2.4, up = .35 + .1 * n; mesh(round, matte(0xffffff), Math.sin(a) * r * Math.cos(up), Math.sin(up) * r * .8 - .04, Math.cos(a) * r * Math.cos(up), r * .13, r * .08, r * .13, cap); } return { cap, h, i }; });
    return (k, time, phase) => { for (const { cap, h, i } of caps) { const bounce = .02 * Math.sin(time * 1.3 + i) + .22 * k * Math.sin(phase + i); cap.scale.set(1 - bounce * .4, 1 + bounce, 1 - bounce * .4); cap.position.y = h + .25 * k * Math.sin(phase + i) ** 2; } };
  });
  // The waterfall down a mossy cliff, with a rainbow when it is tapped.
  set.prop('waterfall', 'Waterfall', [FALL.x, 0, FALL.z], -.22, { y: 9, radius: 8 }, 'waterfall', object => {
    const stone = [0x7a7f8c, 0x8c909c, 0x6a6e7c], foot = meadowAt(FALL.x, FALL.z) - 2; for (const [x, y, z, w, h, d, n] of [[-6, 6, -2, 5, 9, 5, 0], [6, 7, -2, 5, 10, 5, 1], [0, 6, -4, 6, 10.4, 4, 2], [-10, 3, -2, 4.5, 6.5, 4.5, 1], [10.4, 3.6, -2, 4.6, 7, 4.6, 0], [-3.6, .6, 2.4, 1.6, 1.4, 1.5, 2], [3.8, .4, 2.8, 1.8, 1.3, 1.6, 1]]) mesh(new THREE.IcosahedronGeometry(1, 1), matte(stone[n]), x, y + foot, z, w, h, d, object);
    for (const [x, y, z, s] of [[-6, 14.6, -2, 3.6], [6, 16.4, -2, 3.8], [-10, 9.1, -2, 3], [10.4, 10.2, -2, 3.2], [0, 16, -5, 4]]) mesh(round, matte(0x4c9a44), x, y + foot, z, s, s * .32, s, object);
    const fall = lambert(THREE, 0xa8e2fa, { emissive: 0x2a6a88 }), top = FALL.top - 1, STREAKS = 40, streaks = createInstances(THREE, object, 'Falling water', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffffff, { emissive: 0x5a8aa0 }), STREAKS), FOAM = 14, foam = createInstances(THREE, object, 'Foam', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff, { emissive: 0x5a6a74 }), FOAM);
    mesh(new THREE.CylinderGeometry(1, 1.25, top, 12, 1, true, -Math.PI / 2, Math.PI), fall, 0, top / 2 + foot + 1, .2, 2.2, 1, .9, object); mesh(new THREE.CylinderGeometry(4.6, 4.6, .2, 18), lambert(THREE, 0x52b8e0, { emissive: 0x103a50 }), 0, foot + 2.2, 3.4, 1, 1, .8, object);
    const bow = [0xff6a7a, 0xffa84a, 0xffe45a, 0x8ae06a, 0x5ac4ff, 0xb48aff].map((tint, i) => { const band = mesh(new THREE.TorusGeometry(6.4 - i * .32, .17, 5, 30, Math.PI), new THREE.MeshBasicMaterial({ color: tint }), 0, foot + 2, 4.4, 1, 1, 1, object); band.name = 'Waterfall rainbow'; return band; });
    return (k, time) => { for (let i = 0; i < STREAKS; i++) { const u = (time * (.32 + .1 * chance(i)) + chance(i + 30)) % 1; streaks.put(i, [(chance(i + 60) - .5) * 3.6, foot + 1.6 + top * (1 - u * u), 1.15], [.09, .7 + u, .08]); } for (let i = 0; i < FOAM; i++) { const a = i / FOAM * TAU; foam.put(i, [Math.sin(a) * 2.3, foot + 2.4, 1.9 + Math.cos(a) * .9], .5 + .16 * Math.sin(time * 3 + i * 2) + .25 * k); } const s = Math.max(.001, smooth(k * 1.2)); for (const band of bow) { band.visible = k > .01; band.scale.set(s, s, 1); } };
  });
  // A deer with her fawn at the edge of the wood.
  set.prop('deer', 'Deer and fawn', on(HOMES.deer), .9, { y: 3, radius: 4 }, 'call', object => {
    const herd = [[0, 0, 1.7, 0], [3.4, 1.4, 1.05, 1]].map(([x, z, s, i]) => { const deer = addGroup(THREE, object, 'Deer', x, 0, z, i * -.5); deer.scale.setScalar(s); const coat = matte(i ? 0xd08a50 : 0xb87442), cream = matte(0xfff0dc); mesh(round, coat, 0, 1.55, 0, .5, .5, .95, deer); mesh(round, cream, 0, 1.4, .05, .4, .4, .8, deer); mesh(round, cream, 0, 1.75, -.95, .16, .22, .14, deer); for (const sx of [-1, 1]) for (const sz of [-.6, .6]) { mesh(new THREE.CylinderGeometry(.1, .07, 1.3, 6), coat, sx * .27, .65, sz, 1, 1, 1, deer); mesh(round, matte(dark), sx * .27, .06, sz + .03, .1, .08, .12, deer); } for (let n = 0; n < 8; n++) mesh(round, matte(0xffffff), (n % 2 ? 1 : -1) * .34, 1.85, -.6 + n * .15, .06, .05, .06, deer);
      const neck = addGroup(THREE, deer, 'Deer neck', 0, 1.8, .7); mesh(new THREE.CylinderGeometry(.2, .3, 1, 8).translate(0, .45, 0), coat, 0, 0, 0, 1, 1, 1, neck).rotation.x = .3; mesh(round, coat, 0, 1.05, .38, .28, .28, .36, neck); mesh(round, cream, 0, .95, .66, .17, .15, .2, neck); mesh(round, matte(dark), 0, 1.02, .85, .07, .06, .05, neck); eyes(neck, .19, 1.13, .6, .06); for (const sx of [-1, 1]) mesh(round, coat, sx * .36, 1.3, .2, .24, .1, .1, neck).rotation.z = sx * .5; return { deer, neck, s, i }; });
    return (k, time, phase) => { for (const { deer, neck, i } of herd) { neck.rotation.x = .5 + .35 * Math.sin(time * .35 + i * 2) - (.6 + .35 * Math.sin(time * .35 + i * 2)) * smooth(k); deer.position.y = (i ? .8 : .35) * k * Math.sin(phase * .5 + i) ** 2; } };
  });
  // Her sisters at work on the flowers all round.
  const COUNT = 20;
  set.prop('sisters', 'Sisters at work', [0, 0, 0], 0, { y: -20, radius: .1 }, 'buzz', object => {
    const bees = createInstances(THREE, object, 'Working bees', crowdBeeShape(THREE), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), COUNT);
    return (k, time) => { for (let i = 0; i < COUNT; i++) { const [x, z, h, size] = TOWERS[i], a = i * 2 + time * (.5 + .3 * chance(i)) * (i % 2 ? 1 : -1), r = size * (.55 + .2 * Math.sin(time * .5 + i)), way = i % 2 ? 1 : -1; bees.put(i, [x + Math.sin(a) * r, meadowAt(x, z) + h + .9 + .3 * Math.sin(time * 1.4 + i) + 1 * k, z + Math.cos(a) * r], i === 0 || i === 2 ? .001 : .8, [-Math.PI / 2, a + Math.PI + way * Math.PI / 2, 0]); } };
  });
}
