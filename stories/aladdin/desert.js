import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { buildCamel, shapesOf } from './bazaar.js';
import { addDesertLand, BOWLS, sandHeight } from './desert-land.js';
import { TAU, chance, createInstances, createPropSet, createReaction, lambert } from './props.js';

// The desert (scene 2): red rocks with a great stone door in them, dunes all round, and the
// magician's camp. The door is 8.4 behind Aladdin, outside the ring where the camera turns.
export const DESERT = Object.freeze({
  door: Object.freeze({ z: -8.4, half: 1.65, high: 4.3 }), camel: Object.freeze([-8.9, 3.4]), tent: Object.freeze([9, 3.6]), fire: Object.freeze([8.9, -.7]), pond: Object.freeze([-9.3, -2]),
  foxes: Object.freeze([-6.3, -6.3]), stones: Object.freeze([-4.7, 9]), flowers: Object.freeze([4, 9.6]), whirl: Object.freeze([.2, 11.4]), lizard: Object.freeze([6.4, -6]), falcon: Object.freeze([10.4, 7.4]),
});
const D = DESERT, near = (x, z, [px, pz], r) => Math.hypot(x - px, z - pz) < r;
/** The height the camera must clear. */
export const desertGround = (x, z) => (z < -7.4 && Math.abs(x) < 12 ? 9 : near(x, z, D.camel, 1.7) || near(x, z, D.tent, 2.1) || near(x, z, [-5.6, -4], .7) || near(x, z, [7.6, 9], .7) ? 3.1 : near(x, z, D.whirl, 1) ? 2.6 : near(x, z, D.stones, 1.1) || near(x, z, D.pond, 1.9) || near(x, z, [-9.6, 8.2], .7) || near(x, z, [11.6, 1.4], .7) || BOWLS.some(at => near(x, z, at, .7)) ? 2.4 : near(x, z, D.fire, 1) || near(x, z, [5.6, -3.6], .7) || near(x, z, D.flowers, 1.5) || near(x, z, D.lizard, 1.3) || near(x, z, D.foxes, 1.6) ? 1.3 : Math.hypot(x, z) > 15 ? 4 : .2);

/** One closed sheet of sand: flat where people stand, rolling hills further out, with wind ripples in its colours. */
function buildSand(THREE, desert) {
  const rings = 62, sides = 96, corners = [], colors = [], tint = new THREE.Color(), light = new THREE.Color(0xffd894), deep = new THREE.Color(0xe49a58), warm = new THREE.Color(0xf6b870);
  const radius = i => 1.1 * i + .021 * i * i;
  const at = (i, j) => { const r = radius(i), a = j / sides * TAU; return [Math.sin(a) * r, -.02 + sandHeight(a, r), Math.cos(a) * r]; };
  const put = points => { const mid = [0, 1, 2].map(n => points.reduce((sum, p) => sum + p[n], 0) / 3), wave = .5 + .5 * Math.sin(mid[2] * 2.1 + 1.6 * Math.sin(mid[0] * .5)); tint.copy(warm).lerp(light, wave).lerp(deep, .3 * chance(Math.round(mid[0] * 7 + mid[2] * 13)) + .12 * (1 - wave)); for (const p of points) { corners.push(...p); colors.push(tint.r, tint.g, tint.b); } };
  for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1); if (i) put([a, c, d]); put([a, b, c]); }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geometry.computeVertexNormals();
  const sand = new THREE.Mesh(geometry, lambert(THREE, 0xffffff, { vertexColors: true })); sand.name = 'Sand'; desert.add(sand);
}

const LAYERS = [0xc86a44, 0xe08a54, 0xb4563c, 0xd87a4c, 0xf0a468];
/** Red rocks in flat layers. Every one is [x, z, radius, height]. */
function buildRocks(THREE, desert, kit, spots) {
  const slabs = []; spots.forEach(([x, z, r, h], n) => { const many = Math.max(3, Math.round(h / .75)); for (let i = 0; i < many; i++) slabs.push({ x: x + .16 * r * (chance(n * 31 + i) - .5), z: z + .1 * r * (chance(n * 17 + i) - .5), r: r * (1 - .34 * i / many) * (.92 + .14 * chance(n * 7 + i)), y: i * h / many, h: h / many * 1.03, turn: chance(n + i * 5) * 3, tint: LAYERS[(i + n) % 5] }); });
  const all = createInstances(THREE, desert, 'Red rocks', new THREE.CylinderGeometry(.9, 1, 1, 11).translate(0, .5, 0), kit.matte(0xffffff), slabs.length); slabs.forEach((s, i) => { all.put(i, [s.x, s.y - .1, s.z], [s.r, s.h, s.r], [0, s.turn, 0]); all.color(i, s.tint); });
}

/**
 * The stone door. State: `open` (0..1), `glow` (the light inside and in the carved signs)
 * and `shake`. The two halves slide sideways into the rock.
 */
function createDoor(THREE, scene, kit, own) {
  const { z, half, high } = D.door, object = addGroup(THREE, scene, 'Stone door', 0, 0, z), [part, ball] = own(object), stone = 0xe0a878, dark = 0x8a4a38, gold = lambert(THREE, 0xffc93c, { emissive: 0xff9a20, emissiveIntensity: .1 });
  for (const s of [-1, 1]) { // carved pillars, and the rock wall beside them
    part(stone, s * (half + .9), high / 2 + .2, .15, 1.8, high + .4, .6); part(0xf0c090, s * (half + .9), .3, .2, 2, .6, .8); part(0xf0c090, s * (half + .9), high + .1, .2, 2, .4, .8); part(0xc86a44, s * (half + 3.2), 2.9, -1.45, 3.2, 6, 1.8); part(dark, s * (half + .1), high / 2, -2.2, .2, high, 2.7);
    for (let i = 0; i < 4; i++) { const y = 1.1 + i * .82; kit.mesh(new THREE.TorusGeometry(.24, .05, 6, 16), gold, s * (half + .9), y, .48, 1, 1, 1, object); kit.mesh(kit.round, gold, s * (half + .9), y, .48, .09, .09, .05, object); }
  }
  part(stone, 0, high + .75, .1, half * 2 + 4, 1, .9); part(0xf0c090, 0, high + 1.3, .12, half * 2 + 4.4, .22, 1.1); part(0xc86a44, 0, high + 1.9, -2, 11, 1.6, 3.6); part(0xe08a54, 0, high + 3, -2.6, 9, 1, 3.4); part(dark, 0, high + .1, -2.2, half * 2 + .4, .2, 2.7); part(0x6a3a30, 0, .02, -2.2, half * 2, .06, 2.7);
  // A lamp carved over the door.
  const sign = addGroup(THREE, object, 'Lamp sign', 0, high + .72, .56), carve = (x, y, a, b) => kit.mesh(kit.round, gold, x, y, 0, a, b, .05, sign); carve(0, 0, .36, .17); carve(.4, .08, .16, .06).rotation.z = .5; carve(0, .2, .1, .07); carve(0, -.2, .18, .05); kit.mesh(new THREE.TorusGeometry(.13, .035, 6, 14), gold, -.42, .04, 0, 1, 1, 1, sign);
  const inside = new THREE.Mesh(new THREE.BoxGeometry(half * 2, high, .1), new THREE.MeshBasicMaterial({ color: 0xffc860 })); inside.name = 'Golden light'; inside.position.set(0, high / 2, -3.4); object.add(inside);
  for (let i = 0; i < 9; i++) ball([0xff6a8a, 0x5ad0e0, 0x8ae07a, 0xffd84a][i % 4], -1.35 + i * .34, .14, -2.4 - .4 * chance(i), .12 + .08 * chance(i + 3)); // the first jewels, just inside
  const halves = [-1, 1].map(s => { const leaf = addGroup(THREE, object, 'Door half', s * half / 2, 0, -.42), [slab] = own(leaf); slab(0xc89068, 0, high / 2, 0, half, high, .3); for (const y of [.5, high - .5]) slab(0xa8704e, 0, y, .17, half - .2, .3, .06); kit.mesh(new THREE.TorusGeometry(.62, .07, 6, 20, Math.PI), gold, -s * half / 2, high / 2, .19, 1, 1, 1, leaf).rotation.z = s * Math.PI / 2; for (let i = 0; i < 3; i++) kit.mesh(kit.box, gold, s * .28, high / 2 + (i - 1) * .62, .18, .3, .07, .05, leaf).rotation.z = s * (i - 1) * .6; return { leaf, s }; });
  const path = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, .5), new THREE.MeshBasicMaterial({ color: 0xffd070, transparent: true, opacity: 0, depthWrite: false })); path.name = 'Light on the sand'; path.position.set(0, .02, .7); object.add(path);
  const many = 40, dust = createInstances(THREE, object, 'Door dust', new THREE.IcosahedronGeometry(.13, 0), kit.matte(0xf0c898), many); let time = 0;
  const door = { object, open: 0, glow: 0, shake: 0,
    update(dt) {
      time += dt; const k = door.open;
      for (const { leaf, s } of halves) { leaf.position.x = s * (half / 2 + (half - .12) * k); leaf.position.y = .025 * door.shake * Math.sin(time * 26 + s); }
      gold.emissiveIntensity = .1 + .75 * door.glow; path.visible = k > .01; path.scale.set(half * 2 * Math.max(.01, k), 1, 4.2); path.material.opacity = .34 * k * (.9 + .1 * Math.sin(time * 1.6));
      for (let i = 0; i < many; i++) { const u = (time * .7 + chance(i)) % 1; dust.put(i, [(chance(i + 9) - .5) * 5, i % 2 ? high - .2 - 3.9 * u : .1 + .7 * u, .3 + .9 * u * chance(i + 4)], Math.max(.0001, door.shake * Math.sin(Math.PI * u) * (.6 + chance(i + 2)))); }
    },
    reset() { time = 0; Object.assign(door, { open: 0, glow: 0, shake: 0 }); door.update(0); } };
  return door;
}

function addCamp(THREE, scene, kit, own, { prop }) {
  const { mesh, matte } = kit, dark = 0x7a4a30, brass = 0xf0b83c, green = 0x5aa844;
  prop('camel', 'Camel', D.camel, 1.5, { y: 1.5, radius: 1.5 }, 'camel', object => buildCamel(THREE, kit, own, object), { duration: 2.6 });
  prop('tent', 'Magician’s tent', D.tent, -1.95, { y: 1.3, radius: 1.8 }, 'tent', object => { // striped walls and a flag; a tap lets the wind into it
    const [, ball, pipe] = own(object), stripes = createInstances(THREE, object, 'Tent stripes', new THREE.CylinderGeometry(.98, 1, 1, 3, 1, true, -TAU / 28, TAU / 14).translate(0, .5, 0), lambert(THREE, 0xffffff, { side: THREE.DoubleSide }), 13), roof = createInstances(THREE, object, 'Tent roof', new THREE.CylinderGeometry(.04, 1, 1, 3, 1, true, -TAU / 28, TAU / 14).translate(0, .5, 0), lambert(THREE, 0xffffff, { side: THREE.DoubleSide }), 14);
    for (let i = 0; i < 14; i++) { roof.color(i, i % 2 ? 0xf2c230 : 0x6d5a9a); if (i < 13) stripes.color(i, i % 2 ? 0x6d5a9a : 0xf6e6c0); } pipe(dark, 0, 1.6, 0, .05, .06, 3.2); ball(brass, 0, 3.24, 0, .1); mesh(kit.box, matte(0xc8304a), 0, .03, 1.9, 1.4, .05, 1.1, object); mesh(kit.box, matte(brass), 0, .045, 1.9, 1.1, .05, .8, object); ball(0xe8504a, .5, .3, .2, .4, .26, .4); ball(0x2a9a9c, -.4, .28, -.2, .4, .24, .4);
    const flag = addGroup(THREE, object, 'Tent flag', 0, 3, 0); for (let i = 0; i < 2; i++) mesh(kit.box, matte(i ? 0xf2c230 : 0xe8504a), .22 + i * .34, 0, 0, .34, .3 - i * .1, .03, flag);
    return (k, t, phase) => { const puff = i => 1 + .1 * k * Math.sin(phase * .6 + i * .7) ** 2 + .012 * Math.sin(t + i); for (let i = 0; i < 14; i++) { const a = (i + 1) / 14 * TAU, r = 1.62 * puff(i); if (i < 13) stripes.put(i, [0, 0, 0], [r, 1.5, r], [0, a, 0]); roof.put(i, [0, 1.46, 0], [1.86 * puff(i), 1.42, 1.86 * puff(i)], [0, a, 0]); } flag.rotation.y = .5 + .3 * Math.sin(t * 1.4) + .7 * k * Math.sin(phase * .6); };
  });
  prop('campfire', 'Campfire', D.fire, -1.6, { y: .7, radius: 1 }, 'kettle', object => {
    const [part, ball, pipe] = own(object); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; ball([0xb8a090, 0x98867c, 0xd0b8a0][i % 3], Math.sin(a) * .62, .1, Math.cos(a) * .62, .17, .14, .15); } for (let i = 0; i < 4; i++) { const log = part(dark, 0, .13, 0, .14, .13, .95); log.rotation.set(.18, i * TAU / 8, 0, 'YXZ'); }
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU, leg = pipe(0x4a3428, Math.sin(a) * .36, .72, Math.cos(a) * .36, .03, .04, 1.62, 6); leg.rotation.set(-.46, a, 0, 'YXZ'); }
    const kettle = addGroup(THREE, object, 'Kettle', 0, 1.36, 0), [, dot, tube] = own(kettle); tube(0x4a3428, 0, -.12, 0, .012, .012, .26, 5); dot(0xc8703c, 0, -.42, 0, .23, .2, .23); tube(0xa85a30, 0, -.24, 0, .1, .13, .06); dot(brass, 0, -.19, 0, .04); const spout = tube(0xc8703c, .26, -.36, 0, .03, .05, .24, 7); spout.rotation.z = -.8;
    const flames = createInstances(THREE, object, 'Fire', new THREE.ConeGeometry(.13, .5, 7).translate(0, .25, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), 7), steam = createInstances(THREE, object, 'Kettle steam', new THREE.IcosahedronGeometry(.12, 1), lambert(THREE, 0xffffff, { emissive: 0x707478 }), 9); for (let i = 0; i < 7; i++) flames.color(i, i % 3 === 0 ? 0xffd84a : i % 3 === 1 ? 0xff9a2c : 0xf0602c);
    return (k, t, phase) => { kettle.rotation.z = .03 * Math.sin(t * 1.2) + .22 * k * Math.sin(phase * .55); for (let i = 0; i < 7; i++) { const a = i / 6 * TAU, r = i === 6 ? 0 : .2; flames.put(i, [Math.sin(a) * r, .12, Math.cos(a) * r], [1, (i === 6 ? 1.3 : .9) + .22 * Math.sin(t * 6 + i * 1.7) + .35 * k, 1], [.1 * Math.sin(t * 3 + i), a, 0]); } for (let i = 0; i < 9; i++) { const u = (t * .22 + phase * .04 + i / 9) % 1; steam.put(i, [.36 + .2 * u + .06 * Math.sin(t + i), 1.05 + 1.2 * u, .05 * Math.sin(i)], Math.max(.0001, Math.sin(Math.PI * u) * (.35 + 1.1 * k))); } };
  });
  prop('pond', 'Little oasis', D.pond, 0, { y: 1, radius: 1.7 }, 'frogs', object => { // a pool with reeds and two frogs under a date palm
    const [, ball, pipe] = own(object); pipe(0x9ac860, 0, -.02, 0, 1.75, 1.85, .1, 20); pipe(0x3fb0c8, 0, .02, 0, 1.4, 1.4, .06, 20); pipe(0x7ad8e4, .2, .035, .15, .9, .9, .06, 18); const trunk = pipe(0xa87848, -1.3, 1.5, -.7, .13, .23, 3); trunk.rotation.z = .1; for (const s of [-1, 1]) ball(0xb8542c, -1.45 + s * .16, 2.82, -.6, .13, .2, .13);
    const leaves = createInstances(THREE, object, 'Oasis leaves', new THREE.ConeGeometry(.28, 1.8, 4).scale(1, 1, .14).translate(0, .9, 0), matte(0xffffff), 9), reeds = createInstances(THREE, object, 'Reeds', new THREE.ConeGeometry(.04, 1, 5).translate(0, .5, 0), matte(0xffffff), 26); for (let i = 0; i < 9; i++) leaves.color(i, i % 2 ? green : 0x7cc452); for (let i = 0; i < 26; i++) reeds.color(i, i % 3 ? 0x6ab84a : 0x8ad060);
    const frogs = [[.5, .8, 2.6], [-.5, .35, .6]].map(([x, z, yaw], i) => { const frog = addGroup(THREE, object, 'Frog', x, .1, z, yaw), [, dot] = own(frog); dot(i ? 0x4aa84a : 0x7ac83c, 0, .12, 0, .19, .13, .22); dot(0xe0f0a0, 0, .08, .08, .15, .08, .15); for (const s of [-1, 1]) { dot(i ? 0x4aa84a : 0x7ac83c, s * .1, .25, .08, .065); dot(0x201820, s * .105, .265, .13, .034); dot(i ? 0x3a8a3c : 0x5aa82c, s * .19, .06, -.06, .08, .06, .15); } return { frog, x, z }; });
    return (k, t, phase) => { for (let n = 0; n < 9; n++) leaves.put(n, [-1.45, 2.97, -.7], 1, [1.05 + .4 * (n % 2) + .05 * Math.sin(t + n), n / 9 * TAU, 0]); for (let i = 0; i < 26; i++) { const a = 2.2 + i * .13, r = 1.52 + .16 * chance(i); reeds.put(i, [Math.sin(a) * r, 0, Math.cos(a) * r], [1, .6 + .6 * chance(i + 5), 1], [.07 * Math.sin(t * 1.1 + i) + .16 * k * Math.sin(phase * .5 + i * .3), 0, .1 * Math.sin(i)]); } frogs.forEach(({ frog }, i) => { const u = Math.max(0, Math.sin(phase * .55 + i * 1.6)); frog.position.y = .1 + .75 * k * u * u; frog.rotation.x = -.35 * k * u; }); };
  });
  prop('foxes', 'Desert foxes', D.foxes, .75, { y: .5, radius: 1.2 }, 'fox', object => { // three big-eared foxes that peep out of their holes; a tap lets them jump up
    const [, , pipe] = own(object), foxes = [[-.8, 0], [.05, .5], [.85, -.1]].map(([x, z], i) => { pipe(0xe0a060, x, .05, z, .36, .5, .16, 12); pipe(0x7a4a34, x, .12, z, .29, .29, .04, 12); const fox = addGroup(THREE, object, 'Desert fox', x, 0, z), [, ball] = own(fox), coat = i === 1 ? 0xf0c078 : 0xe8a860, cream = 0xfff0d8; fox.scale.setScalar(1.25); ball(coat, 0, 0, 0, .15, .26, .14); ball(cream, 0, .04, .07, .1, .18, .09); ball(coat, 0, .34, .02, .18, .155, .16); ball(cream, 0, .29, .13, .1, .075, .1); ball(0x2a1c1a, 0, .31, .235, .026, .022, .02);
      const ears = [-1, 1].map(s => { ball(0x201418, s * .075, .37, .155, .03, .036, .02); ball(0xffffff, s * .067, .385, .175, .01); const ear = addGroup(THREE, fox, 'Fox ear', s * .11, .44, 0); ear.rotation.z = -s * .35; mesh(new THREE.ConeGeometry(.095, .36, 5).translate(0, .16, 0), matte(coat), 0, 0, 0, 1, 1, .5, ear); mesh(new THREE.ConeGeometry(.055, .26, 5).translate(0, .13, 0), matte(0xf0a090), 0, 0, .03, 1, 1, .4, ear); return { ear, s }; }); return { fox, ears }; });
    return (k, t, phase) => foxes.forEach(({ fox, ears }, i) => { const peep = .5 + .5 * Math.sin(t * .7 + i * 2.1); fox.position.y = -.42 + .3 * peep * (1 - k) + k * (.42 + .4 * Math.sin(phase * .5 + i) ** 2); fox.rotation.y = .5 * Math.sin(t * .6 + i * 1.7); for (const { ear, s } of ears) ear.rotation.z = -s * (.35 + .12 * Math.sin(t * 1.8 + i) + .2 * k * Math.sin(phase * .6)); });
  });
  prop('balancing-stones', 'Balancing stones', D.stones, .4, { y: 1.1, radius: 1.1 }, 'stones', object => { // seven stones on top of each other that sway and never fall
    const stones = [.62, .5, .54, .38, .42, .26, .17].map((r, i) => { const stone = addGroup(THREE, object, 'Balancing stone'); mesh(kit.round, matte([0xc86a44, 0xe8b080, 0xa85a48, 0xf0c898, 0xd88a58, 0x9a5a50, 0xf6d8a8][i]), 0, 0, 0, r, r * .5, r * .88, stone).rotation.y = i; return { stone, half: r * .46 }; });
    return (k, t, phase) => { let x = 0, y = 0; stones.forEach(({ stone, half }, i) => { y += half; const lean = (.02 * Math.sin(t + i) + .16 * k * Math.sin(phase * .5 - i * .55)) * (i ? 1 : 0); x += lean * .7; stone.position.set(x, y, 0); stone.rotation.z = -lean; y += half; }); };
  });
  prop('desert-flowers', 'Desert flowers', D.flowers, 0, { y: .6, radius: 1.3 }, 'bloom', object => {
    const many = 15, tints = [0xff6a9a, 0xffc93c, 0xf07a3c, 0xa87af0, 0xfff0f4], stems = createInstances(THREE, object, 'Flower stems', new THREE.CylinderGeometry(.025, .035, 1, 5).translate(0, .5, 0), matte(green), many), petals = createInstances(THREE, object, 'Flower petals', new THREE.SphereGeometry(.1, 8, 5).scale(.62, .22, 1).translate(0, 0, .11), lambert(THREE, 0xffffff, { emissive: 0x201418 }), many * 6), hearts = createInstances(THREE, object, 'Flower hearts', new THREE.IcosahedronGeometry(.065, 1), matte(0xffe07a), many), leaves = createInstances(THREE, object, 'Fat leaves', new THREE.ConeGeometry(.09, .5, 5).translate(0, .25, 0), matte(0x7ab860), many * 4);
    for (let i = 0; i < many; i++) for (let n = 0; n < 6; n++) petals.color(i * 6 + n, tints[i % 5]);
    return (k, t, phase) => { for (let i = 0; i < many; i++) { const a = i * 2.4, r = .3 * Math.sqrt(i) , x = Math.sin(a) * r, z = Math.cos(a) * r, tall = .5 + .4 * chance(i) + .3 * k, lean = .06 * Math.sin(t * 1.1 + i) + .14 * k * Math.sin(phase * .5 + i * .5), hx = x - Math.sin(lean) * tall, hy = Math.cos(lean) * tall; stems.put(i, [x, 0, z], [1, tall, 1], [0, 0, lean]); hearts.put(i, [hx, hy + .02, z], 1 + .4 * k); for (let n = 0; n < 6; n++) petals.put(i * 6 + n, [hx, hy, z], 1 + .7 * k, [-.75 + .6 * k, n / 6 * TAU + k * 1.2, 0]); for (let n = 0; n < 4; n++) leaves.put(i * 4 + n, [x, 0, z], 1, [.8, n / 4 * TAU + i, 0]); } };
  });
  prop('dust-whirl', 'Dancing whirlwind', D.whirl, 0, { y: 1.2, radius: 1 }, 'whoosh', object => {
    const many = 130, grains = createInstances(THREE, object, 'Whirling sand', new THREE.IcosahedronGeometry(.075, 0), matte(0xffffff), many); for (let i = 0; i < many; i++) grains.color(i, [0xffe0a0, 0xf0b468, 0xe89858, 0xfff0c8][i % 4]);
    return (k, t, phase) => { const px = .5 * Math.sin(t * .5) + .8 * k * Math.sin(phase * .3), pz = .35 * Math.sin(t * .37); for (let i = 0; i < many; i++) { const u = (chance(i) + t * .1) % 1, a = i * 2.4 + t * 2.6 + phase * .3 - u * 3, r = .1 + .62 * u * (1 + .5 * k), high = 2.3 * (1 + .35 * k); grains.put(i, [px + .2 * Math.sin(u * 5 + t) * u + Math.sin(a) * r, .06 + u * high, pz + Math.cos(a) * r], .5 + 1.1 * Math.sin(Math.PI * u), [i, a, 0]); } };
  });
  prop('lizard', 'Sunny lizard', D.lizard, -.6, { y: .8, radius: 1.1 }, 'chuckle', object => { // does press-ups on a warm rock
    const [, ball] = own(object); ball(0xc86a44, 0, .24, 0, 1, .46, .78); ball(0xe8a070, .1, .5, .05, .72, .22, .56); const body = addGroup(THREE, object, 'Lizard', 0, .74, 0, .5), [, dot] = own(body), skin = 0x3fb88a, spot = 0xffd84a; dot(skin, 0, .1, 0, .17, .12, .38); dot(0xb8f0c0, 0, .05, .03, .13, .08, .32); dot(skin, 0, .2, .44, .16, .13, .2); for (const s of [-1, 1]) { dot(0xffffff, s * .11, .28, .48, .06); dot(0x201820, s * .135, .29, .515, .034); for (const z of [-.2, .22]) dot(skin, s * .22, .03, z, .12, .05, .06); } for (let i = 0; i < 4; i++) dot(spot, 0, .215 - .01 * Math.abs(i - 1), -.22 + i * .14, .045, .02, .045);
    const tail = addGroup(THREE, body, 'Lizard tail', 0, .1, -.32), [, bead] = own(tail); for (let i = 0; i < 7; i++) bead(i % 2 ? spot : skin, .02 * i * i * .35, 0, -.09 * i, .1 - i * .011);
    return (k, t, phase) => { body.position.y = .74 + .2 * k * Math.sin(phase * .7) ** 2; body.rotation.x = -.18 * k * Math.sin(phase * .7) ** 2; tail.rotation.y = .3 * Math.sin(t * 1.3) + .5 * k * Math.sin(phase * .7); };
  });
  prop('falcon', 'Falcon', D.falcon, 0, { y: 2.4, radius: 1.3 }, 'falcon', object => { // on its post; a tap lets it glide from side to side above it, always facing the children
    const [part, , pipe] = own(object); pipe(dark, 0, .95, 0, .09, .13, 1.9); part(dark, 0, 1.92, 0, .9, .1, .14); const bird = addGroup(THREE, object, 'Falcon body', 0, 2.2, 0), [, ball] = own(bird), brown = 0x9a6440, cream = 0xfff0d8; ball(brown, 0, 0, 0, .2, .24, .27); ball(cream, 0, -.02, .1, .16, .2, .2); ball(brown, 0, .3, .1, .15, .14, .16); ball(cream, 0, .25, .17, .11, .09, .1); mesh(new THREE.ConeGeometry(.045, .14, 6).rotateX(2), matte(0xf0a830), 0, .27, .29, 1, 1, 1, bird); for (const s of [-1, 1]) { ball(0xffd84a, s * .085, .33, .2, .035); ball(0x201418, s * .092, .33, .222, .02); } mesh(kit.box, matte(brown), 0, -.1, -.34, .2, .04, .36, bird);
    const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Falcon wing', s * .16, .1, 0); mesh(kit.box, matte(brown), s * .36, 0, -.02, .72, .05, .34, wing); mesh(kit.box, matte(0x6a4028), s * .56, 0, -.14, .36, .06, .16, wing); return { wing, s }; });
    return (k, t, phase) => { const up = smooth(k), glide = Math.sin(phase * .4); bird.position.set(-.59 * 1.2 * up * glide, 2.2 + 1.3 * up, .81 * 1.2 * up * glide); bird.rotation.set(0, -2.2, -.3 * up * Math.cos(phase * .4)); for (const { wing, s } of wings) wing.rotation.set(0, s * 1.15 * (1 - up), s * (-1.1 * (1 - up) + .5 * up * Math.sin(phase * 1.2))); };
  }, { duration: 3 });
}

export function createDesert(THREE, scene, kit, { sound = () => {} } = {}) {
  const own = shapesOf(THREE, kit), desert = addGroup(THREE, scene, 'Desert'); buildSand(THREE, desert);
  buildRocks(THREE, desert, kit, [[-8, -13, 4.4, 7.4], [8.2, -13.2, 4.6, 6.4], [0, -17.4, 5.6, 9.6], [-14.6, -15, 3.6, 4.6], [15, -14, 3.2, 5.2], [-21, 9, 4, 6.5], [21, 14, 4.4, 5], [-6.6, 22, 3.4, 4.2], [24, -7, 3, 7.4], [-25, -8, 3.6, 8.4]]);
  const pebbles = createInstances(THREE, desert, 'Pebbles', new THREE.IcosahedronGeometry(1, 0), kit.matte(0xffffff), 60); for (let i = 0; i < 60; i++) { const a = i * 2.4, r = 3.4 + 10 * chance(i), s = .05 + .11 * chance(i + 6); pebbles.put(i, [Math.sin(a) * r, s * .3, Math.cos(a) * r], [s * 1.3, s * .7, s], [0, i, 0]); pebbles.color(i, [0xd88a58, 0xb8664a, 0xf0c898][i % 3]); }
  const land = addDesertLand(THREE, desert), door = createDoor(THREE, scene, kit, own), set = createPropSet(THREE, scene, sound), knock = createReaction(() => sound('rumble')), hit = createHitBox(THREE, door.object, { y: 2.6, radius: 2.4, name: 'Stone door hit area' });
  addCamp(THREE, scene, kit, own, set);
  return {
    door, targets: [{ id: 'stone-door', object: door.object, hit, onTap: knock.onTap }, ...set.targets],
    /** A tap on the door half closes it again, with a shake and a glow, on top of what the story wants. */
    update(dt) { const k = knock.step(dt), told = [door.open, door.glow, door.shake]; door.open *= 1 - .75 * smooth(k); door.glow = Math.max(door.glow, k); door.shake = Math.max(door.shake, k); door.update(dt); land.lit = Math.min(1, door.glow * 1.8); land.update(dt); [door.open, door.glow, door.shake] = told; set.update(dt); },
    reset() { knock.reset(); door.reset(); land.reset(); set.reset(); },
  };
}
