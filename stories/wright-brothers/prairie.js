import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';

// Huffman Prairie near Dayton on a golden September evening in 1904: a cow pasture with the
// launching derrick, a fence, a tree with a nest, beehives and the electric tram behind.
/** The big circle of the flight: its middle and radius. The Flyer starts at the near point. */
export const CIRCLE = Object.freeze({ x: 0, z: -5.5, r: 6 });
export const PRAIRIE = Object.freeze({
  derrick: Object.freeze([-7.4, 3.2]), tree: Object.freeze([10.6, -9.5]), hives: Object.freeze([8.9, 2.4]), barn: Object.freeze([-17, -18]),
  stump: Object.freeze([2.2, 6]), can: Object.freeze([-2.2, 5.8]), tram: -21,
});
const P = PRAIRIE, HILLS = [[-26, -24, 14, 4.6], [24, -28, 16, 5.4], [-28, 12, 12, 3], [28, 10, 12, 3.4]];
const near = (x, z, [px, pz], r) => Math.hypot(x - px, z - pz) < r;
export function prairieHeight(x, z) {
  let y = 0;
  for (const [hx, hz, r, h] of HILLS) { const k = Math.max(0, 1 - Math.hypot(x - hx, z - hz) / r); y = Math.max(y, h * k * k * (3 - 2 * k)); }
  return y;
}
/** What the camera must clear at (x, z). */
export function prairieGround(x, z) {
  if (near(x, z, P.derrick, 1.6)) return 4.6;
  if (near(x, z, P.tree, 2.4)) return 5;
  if (near(x, z, P.barn, 4)) return 4.5;
  return near(x, z, P.hives, 1.2) ? 1.4 : near(x, z, P.stump, .8) || near(x, z, P.can, .8) ? 1 : prairieHeight(x, z);
}

export function createPrairie(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
  const wood = matte(0x8a6a4a), pale = matte(0xd8b884), dark = matte(0x4e3a2a), white = matte(0xfaf6ea), red = matte(0xb8483a), iron = matte(0x60646c), leaf = matte(0x7a9a48), leaf2 = matte(0xa8a84c), yellow = matte(0xf2c848);
  const geometry = new THREE.SphereGeometry(110, 24, 18), at = geometry.attributes.position, colors = [], low = new THREE.Color(0xffd090), high = new THREE.Color(0x6a9ad0), c = new THREE.Color();
  for (let i = 0; i < at.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, at.getY(i) / 110 / .4))); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); dome.name = 'Evening sky'; dome.renderOrder = -2; scene.add(dome);
  mesh(new THREE.CircleGeometry(6, 30), new THREE.MeshBasicMaterial({ color: 0xffdc80, fog: false }), 30, 11, -90).lookAt(0, 2, 0);
  const clouds = createInstances(THREE, scene, 'Clouds', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffe4c4, emissive: 0x9a7068, flatShading: true, fog: false }), 54);
  const drift = time => { for (let i = 0; i < 54; i++) { const g = Math.floor(i / 6), j = i % 6, a = g / 9 * TAU + time * .006, r = 70 + 14 * hash2(g, 5), s = 2 + 2.2 * hash2(i, 9), along = (j - 2.5) * 3.2; clouds.put(i, [Math.sin(a) * r + Math.cos(a) * along, 22 + 22 * hash2(g, 7) + (j % 2), Math.cos(a) * r - Math.sin(a) * along], [s * 1.6, s * .45, s]); } };
  scene.add(createPatternGround(THREE, { size: 120, segments: 120, jitter: .35, name: 'Prairie', height: prairieHeight,
    tint: (x, z, h) => pickTone(waves(x, z, .35) > .5 ? [0x9aae52, 0x8ea44a, 0xa8b458] : [0xc4b456, 0xb4ac50, 0xd0bc60], h) }));
  // Grass tufts and prairie flowers.
  const tufts = createInstances(THREE, scene, 'Grass tufts', new THREE.ConeGeometry(.05, .45, 4).translate(0, .22, 0), lambert(THREE, 0x8a9a40), 600), blooms = createInstances(THREE, scene, 'Flowers', new THREE.IcosahedronGeometry(.07, 0), lambert(THREE, 0xffd850), 110), asters = createInstances(THREE, scene, 'Asters', new THREE.IcosahedronGeometry(.07, 0), lambert(THREE, 0xb890e0), 90);
  const spots = []; for (let i = 0; spots.length < 200; i++) { const a = hash2(i, 21) * TAU, r = 4 + 24 * hash2(i, 22), x = Math.sin(a) * r, z = Math.cos(a) * r - 4; if (prairieGround(x, z) === prairieHeight(x, z) && !(Math.abs(z - .5) < 1.2 && Math.abs(x) < 6)) spots.push([x, prairieHeight(x, z), z]); }
  spots.forEach(([x, y, z], i) => { for (let j = 0; j < 3; j++) tufts.put(i * 3 + j, [x + .09 * (j - 1), y - .03, z + .03 * j], [1, .6 + .7 * hash2(i, j + 30), 1], [.12 * (j - 1), 0, .25 * (j - 1)]); if (i < 110) blooms.put(i, [x + .25, y + .28, z + .2], .8 + hash2(i, 33)); else asters.put(i - 110, [x - .2, y + .32, z - .2], .8 + hash2(i, 34)); });
  // A rail fence and a line of far trees, a red barn and the farmhouse.
  for (let i = 0; i < 34; i++) { const x = -34 + i * 2.1, y = prairieHeight(x, -16.5); mesh(drum(.07, .09, 1.1, 5), dark, x, y + .55, -16.5); for (const h of [.45, .85]) mesh(box, wood, x + 1.05, y + h, -16.5, 2.1, .08, .06); }
  const trunks = createInstances(THREE, scene, 'Tree trunks', drum(.18, .28, 2, 6), lambert(THREE, 0x6a4a32), 46), crowns = createInstances(THREE, scene, 'Tree crowns', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0x6e8a44), 138);
  for (let i = 0; i < 46; i++) { const x = -52 + i * 2.3, z = -27 - 7 * hash2(i, 51), y = prairieHeight(x, z), s = 1 + .9 * hash2(i, 53); trunks.put(i, [x, y + s, z], s); for (let j = 0; j < 3; j++) crowns.put(i * 3 + j, [x + (j - 1) * .7 * s, y + (2.5 + (j % 2) * .8) * s, z], (1.05 - .1 * j) * s); }
  const barn = addGroup(THREE, scene, 'Red barn', P.barn[0], 0, P.barn[1], .5); mesh(box, red, 0, 1.8, 0, 6, 3.6, 4.4, barn); const top = new THREE.Shape(); top.moveTo(-2.5, 0); top.lineTo(2.5, 0); top.lineTo(1.2, 1.6); top.lineTo(-1.2, 1.6); top.closePath(); mesh(new THREE.ExtrudeGeometry(top, { depth: 6.4, bevelEnabled: false }).translate(0, 0, -3.2).rotateY(Math.PI / 2), matte(0x5a5250), 0, 3.6, 0, 1, 1, 1, barn); mesh(box, white, 0, 1.2, 2.22, 1.9, 2.4, .05, barn); for (const a of [-.9, .9]) mesh(box, red, 0, 1.2, 2.26, .12, 2.9, .03, barn).rotation.z = a;

  prop('derrick', 'Catapult tower', P.derrick, .2, { y: 2.4, radius: 1.5 }, 'rope', object => {
    for (const [x, z] of [[-.7, -.7], [.7, -.7], [-.7, .7], [.7, .7]]) { const leg = mesh(box, wood, x * .6, 2.1, z * .6, .11, 4.3, .11, object); leg.rotation.set(-z * .2, 0, x * .2); }
    for (const [y, w] of [[1, 1.2], [2.4, .9], [3.8, .6]]) for (const s of [-1, 1]) { mesh(box, pale, 0, y, s * w / 2, w, .08, .08, object); mesh(box, pale, s * w / 2, y, 0, .08, .08, w, object); }
    mesh(new THREE.TorusGeometry(.17, .05, 6, 14), iron, 0, 4.25, 0, 1, 1, 1, object); mesh(drum(.018, .018, 3.2, 4), pale, .17, 2.7, 0, 1, 1, 1, object);
    const weight = addGroup(THREE, object, 'Falling weight', .17, 1.3, 0); mesh(drum(.3, .34, .55, 10), iron, 0, 0, 0, 1, 1, 1, weight); mesh(new THREE.TorusGeometry(.1, .025, 5, 10), iron, 0, .35, 0, 1, 1, 1, weight);
    const flag = addGroup(THREE, object, 'Tower flag', 0, 4.6, 0); mesh(box, red, .32, 0, 0, .6, .34, .03, flag); mesh(drum(.02, .02, .6, 4), wood, 0, 4.45, 0, 1, 1, 1, object);
    return (amount, time, phase) => { weight.position.y = 1.3 + 1.6 * amount; flag.rotation.y = .25 * Math.sin(time * 4); };
  });
  prop('nest', 'Bird nest tree', P.tree, -.3, { y: 2.8, radius: 1.7 }, 'chirp', object => {
    mesh(drum(.22, .4, 2.8, 8), wood, 0, 1.4, 0, 1, 1, 1, object); mesh(drum(.08, .14, 1.8, 6), wood, -.7, 2.4, .2, 1, 1, 1, object).rotation.z = 1.1;
    for (const [x, y, z, r] of [[0, 4.1, -.2, 1.5], [1.1, 3.4, 0, 1], [-1, 3.8, -.4, 1.1], [.3, 5, 0, 1]]) mesh(round, r > 1.05 ? leaf : leaf2, x, y, z, r, r * .75, r, object);
    const nest = addGroup(THREE, object, 'Nest', -1.35, 2.85, .75); mesh(new THREE.TorusGeometry(.28, .11, 6, 14).rotateX(Math.PI / 2), matte(0xa8844c), 0, 0, 0, 1, 1, 1, nest); mesh(drum(.26, .2, .1, 12), dark, 0, -.05, 0, 1, 1, 1, nest);
    const chicks = [-.13, .05, .17].map((x, i) => { const chick = addGroup(THREE, nest, 'Chick', x, .08, i === 1 ? -.1 : .08); mesh(round, yellow, 0, 0, 0, .09, .1, .09, chick); mesh(round, yellow, 0, .12, .03, .07, .07, .07, chick); mesh(new THREE.ConeGeometry(.025, .07, 5).rotateX(Math.PI / 2), matte(0xe8883a), 0, .11, .12, 1, 1, 1, chick); for (const s of [-1, 1]) mesh(round, dark, s * .035, .14, .09, .012, .012, .01, chick); return chick; });
    return (amount, time) => chicks.forEach((chick, i) => { chick.position.y = .08 + .05 * Math.max(0, Math.sin(time * 3 + i * 2)) + .15 * amount * Math.abs(Math.sin(time * 6 + i)); });
  });
  prop('hives', 'Beehives', P.hives, -.4, { y: .7, radius: 1.1 }, 'whistle', object => {
    for (const [x, tint] of [[-.6, white], [.35, matte(0x8ab0d0)]]) { mesh(box, dark, x, .12, 0, .66, .12, .6, object); for (let i = 0; i < 3; i++) mesh(box, tint, x, .32 + i * .27, 0, .6, .25, .52, object); mesh(box, wood, x, 1.13, 0, .74, .1, .66, object); mesh(box, dark, x, .26, .265, .3, .05, .02, object); }
    const bees = Array.from({ length: 9 }, () => { const bee = addGroup(THREE, object, 'Bee'); mesh(round, yellow, 0, 0, 0, .05, .045, .07, bee); mesh(round, dark, 0, 0, -.02, .052, .047, .02, bee); for (const s of [-1, 1]) mesh(round, white, s * .045, .04, 0, .045, .008, .03, bee); return bee; });
    return (amount, time) => bees.forEach((bee, i) => { const a = time * (1.3 + .1 * i) + i * 2.1, r = .5 + .04 * i + .5 * amount; bee.position.set(r * Math.sin(a), 1 + .35 * Math.sin(a * 1.7 + i) + .5 * amount, .4 + r * .5 * Math.cos(a)); bee.rotation.y = a + 1.57; });
  });
  prop('stump', 'Tree stump', P.stump, 0, { y: .5, radius: .75 }, 'creak', object => {
    mesh(drum(.42, .52, .55, 10), wood, 0, .28, 0, 1, 1, 1, object); mesh(drum(.4, .4, .03, 12), pale, 0, .57, 0, 1, 1, 1, object);
    const hopper = addGroup(THREE, object, 'Grasshopper', .05, .66, .05), green = matte(0x5a9a3a); mesh(round, green, 0, 0, 0, .07, .07, .17, hopper); mesh(round, green, 0, .04, .17, .06, .06, .07, hopper); for (const s of [-1, 1]) { mesh(box, green, s * .09, .03, -.06, .025, .17, .025, hopper).rotation.x = .7; mesh(round, dark, s * .04, .07, .2, .014, .014, .014, hopper); }
    return (amount, time, phase) => { hopper.position.y = .66 + .8 * amount * Math.abs(Math.sin(phase * .6)); hopper.rotation.y = .5 * Math.sin(time * .5); };
  });
  prop('can', 'Oil can', P.can, .4, { y: .4, radius: .7 }, 'clink', object => {
    mesh(drum(.2, .22, .42, 10), iron, 0, .21, 0, 1, 1, 1, object); mesh(drum(.02, .04, .42, 6), iron, .2, .5, 0, 1, 1, 1, object).rotation.z = -.9; mesh(new THREE.TorusGeometry(.12, .02, 5, 10, Math.PI), iron, -.04, .42, 0, 1, 1, 1, object); mesh(box, matte(0xc8a060), .65, .2, 0, .5, .4, .4, object); for (let i = 0; i < 4; i++) mesh(drum(.015, .015, .5, 4), pale, .5 + i * .1, .46, 0, 1, 1, 1, object);
    return (amount, time, phase) => { object.scale.y = 1 + .12 * amount * Math.sin(phase); };
  });
  // The electric tram from Dayton hums past behind the fence.
  const tram = addGroup(THREE, scene, 'Tram', 0, 0, P.tram), car = addGroup(THREE, tram, 'Tram car'); mesh(box, matte(0xc04a3a), 0, 1.15, 0, 4.6, 1.1, 1.6, car); mesh(box, matte(0xf2e2b8), 0, 2.05, 0, 4.4, .75, 1.5, car); mesh(box, dark, 0, 2.55, 0, 4.9, .22, 1.8, car); for (let i = 0; i < 6; i++) mesh(box, matte(0x8ab0c8), -1.75 + i * .7, 2.08, .77, .45, .5, .04, car); for (const x of [-1.6, -.9, .9, 1.6]) mesh(drum(.3, .3, .12, 12).rotateX(Math.PI / 2), iron, x, .4, .75, 1, 1, 1, car); mesh(box, iron, 0, 3.15, 0, .05, 1.1, .05, car).rotation.z = .5;
  for (const z of [-.6, .6]) mesh(box, iron, 0, .08, P.tram + z, 110, .08, .1); for (let i = 0; i < 12; i++) mesh(drum(.07, .09, 4, 5), wood, -33 + i * 6, 2, P.tram - 1.4); mesh(box, dark, 0, 3.8, P.tram - 1.4, 110, .025, .025);
  // Swallows over the meadow.
  const swallows = [0, 1, 2].map(i => { const bird = addGroup(THREE, scene, 'Swallow'); mesh(round, matte(0x3a4a78), 0, 0, 0, .09, .08, .24, bird); const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Swallow wing', s * .06, .02, 0); mesh(box, matte(0x2e3a60), s * .26, 0, -.04, .46, .015, .11, wing); return [s, wing]; }); return { bird, wings, i }; });
  let time = 0;
  const move = () => { drift(time); car.position.x = ((time * 2.4 + 18) % 80) - 40; for (const { bird, wings, i } of swallows) { const a = time * .35 + i * 2.1; bird.position.set(-8 + 8 * i + 3 * Math.sin(a), 6.5 + i * .6 + .5 * Math.sin(a * 2), -15 + 2 * Math.cos(a)); bird.rotation.y = a + 1.57; for (const [s, wing] of wings) wing.rotation.z = s * .4 * Math.sin(time * 3 + i); } };
  move();
  return { targets: props.targets, update(dt) { time += dt; props.update(dt); move(); }, reset() { time = 0; props.reset(); move(); } };
}
