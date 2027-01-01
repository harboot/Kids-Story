import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createPatternGround, distanceToPath, hash2, pickTone, waves } from '../../core/terrain.js';
import { createGreenery } from './greenery.js';
import { createFarPalace } from './palace.js';
import { TAU, createInstances, createPropSet, createReaction, lambert } from './props.js';

// The pumpkin garden behind the house on a starry night: vegetable beds, a picket fence, an
// old tree with an owl, and fireflies. Everything tall stands more than 7.1 from the middle.
export const GARDEN = Object.freeze({ fence: 13, coach: Object.freeze([1.1, -7.9]), pumpkins: Object.freeze([-5.6, -6.4]), tree: Object.freeze([10, -7.6]), arch: Object.freeze([-9.4, -.6]), barrow: Object.freeze([-7.4, 4.6]), hives: Object.freeze([9.4, .8]), bath: Object.freeze([7.2, 5.8]), cabbages: Object.freeze([-.6, 9]), scarecrow: Object.freeze([4.5, -2.7]) });
const G = GARDEN, PATH = [[-14, -1], [-9, -.6], [-3, 0], [0, .4], [1, -3], [1.2, -8], [5, -8], [14, -10]];

/** What the camera must clear at (x, z). */
export function gardenGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (near(G.tree, 2.8)) return 5.5; if (Math.abs(z - G.coach[1]) < 1.7 && x > -1 && x < 7) return 3.1; if (near(G.arch, 1.7)) return 3.4;
  if (near(G.scarecrow, 1)) return 2.1; if (near(G.hives, 1.5)) return 1.8; if (near(G.bath, 1)) return 1.5; if (near(G.barrow, 1.4) || near(G.pumpkins, 2.4)) return 1.3; if (near(G.cabbages, 2)) return .8;
  return Math.abs(Math.max(Math.abs(x), Math.abs(z)) - G.fence) < .6 ? 1.4 : 0;
}

export function createGarden(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const wood = matte(0x9a6c46), dark = matte(0x6a4632), cream = matte(0xe8e2e4), leaf = [matte(0x6cae72), matte(0x58986a), matte(0x86c07c)], stone = matte(0xa8a4b4), gold = lambert(THREE, 0xe6b440, { emissive: 0x3a2600 }), glow = lambert(THREE, 0xffe08a, { emissive: 0xc8912a }), orange = [matte(0xf0862e), matte(0xe2742a)];
  const drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), ring = (r, tube, n = 18) => new THREE.TorusGeometry(r, tube, 6, n);
  scene.add(createPatternGround(THREE, { size: 110, segments: 140, jitter: .3, name: 'Garden ground', tint(x, z, h) {
    const path = Math.min(distanceToPath(PATH, x, z) - .9, Math.hypot(x, z) - 3) - .35 * waves(x, z); if (path < 0) return pickTone([0x9a8478, 0x8c766c, 0xa89184, 0x7e6a62], waves(x * 1.4, z * 1.4) * .6 + h * .4);
    if ([[G.pumpkins, 2.6], [G.cabbages, 2.1], [G.coach, 1.9]].some(([[px, pz], r]) => Math.hypot(x - px, z - pz) < r)) return pickTone([0x5e463c, 0x6a5044, 0x523c34], h);
    const bare = waves(x * 2.5 + 3, z * 2.5) + (h - .5) * .16; return bare > .8 ? pickTone([0x5e4a42, 0x6a544a], h) : pickTone([0x2f5a50, 0x376656, 0x41725c, 0x4a7e62], waves(x * 1.3, z * 1.3) + (h - .5) * .4);
  } }));
  createFarPalace(THREE, scene, kit, { x: -24, z: -64, yaw: .35, lit: true });

  // Stars in the whole sky.
  const night = createInstances(THREE, scene, 'Night stars', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff6d0, fog: false }), 150); for (let i = 0; i < 150; i++) { const a = i * 2.39996, up = .16 + .8 * hash2(i, 4), flat = Math.sqrt(1 - up * up) * 82; night.put(i, [Math.sin(a) * flat, up * 82, Math.cos(a) * flat], .16 + .26 * hash2(i, 9) ** 3); }
  // The fence, hedges and dark trees round the garden.
  const pickets = createInstances(THREE, scene, 'Fence pickets', new THREE.BoxGeometry(.2, 1.1, .08), cream, 160), tips = createInstances(THREE, scene, 'Fence tips', new THREE.ConeGeometry(.15, .22, 4).rotateY(Math.PI / 4), cream, 160);
  for (let i = 0; i < 160; i++) { const side = i % 4, k = (Math.floor(i / 4) + .5) / 40 * 2 - 1, d = k * G.fence, [x, z, yaw] = [[d, -G.fence, 0], [G.fence, d, Math.PI / 2], [d, G.fence, 0], [-G.fence, d, Math.PI / 2]][side], s = side === 3 && Math.abs(d + .6) < 1.6 ? .001 : 1; pickets.put(i, [x, .55, z], s, [0, yaw, 0]); tips.put(i, [x, 1.2, z], [s, s, s * .5], [0, yaw, 0]); }
  for (const s of [-1, 1]) for (const y of [.35, .8]) { mesh(box, cream, 0, y, s * G.fence, G.fence * 2, .09, .06); if (s > 0) mesh(box, cream, G.fence, y, 0, .06, .09, G.fence * 2); else for (const [z0, z1] of [[-G.fence, -2.3], [1.1, G.fence]]) mesh(box, cream, -G.fence, y, (z0 + z1) / 2, .06, .09, z1 - z0); }
  const beds = [[G.pumpkins, 2.5], [G.cabbages, 2], [G.barrow, 1.2], [G.hives, 1.2], [G.bath, .8], [G.scarecrow, .4], [G.tree, .8], [[G.coach[0] + 2, G.coach[1]], 3.4]];
  createGreenery(THREE, scene, { season: 'night', from: 18, count: 210, tufts: 1700, reach: 21, pines: .3, near: [[-12.2, -11.6, 4.6], [-10.6, 11.4, 4.2], [11.6, 11.2, 4.4, 'poplar'], [12, 8.6, 5, 'poplar']],
    open: (x, z) => Math.hypot(x, z) > 3.3 && distanceToPath(PATH, x, z) > 1.1 && Math.abs(Math.max(Math.abs(x), Math.abs(z)) - G.fence) > .35 && !(x > 9.5 && z < -9.5) && beds.every(([[px, pz], r]) => Math.hypot(x - px, z - pz) > r),
    // Free: the way to the palace, and the house.
    trees: (x, z) => Math.abs(Math.atan2(x + 1, -z) + .36) > .2 && !(x > 6 && Math.abs(z + 14) < 9) && Math.hypot(x + 20, z + 1) > 4 });
  // The back of the house with its warm windows: a tap makes them blink.
  prop('house', 'House at night', [15.5, -15.5], -.72, { y: 3.4, radius: 2.6 }, 'shutters', object => {
    mesh(box, matte(0x9a8ca4), 0, 2.7, 0, 9, 5.4, 4.6, object); for (const s of [-1, 1]) mesh(box, matte(0x7a4a5a), 0, 6.6, s * 1.35, 9.8, .24, 3.9, object).rotation.x = s * .8; mesh(drum(1.3, 1.4, 7.2, 12), matte(0xa898b0), -4.9, 3.6, .8, 1, 1, 1, object); mesh(new THREE.ConeGeometry(1.8, 3, 12), matte(0x7a4a5a), -4.9, 8.7, .8, 1, 1, 1, object); for (const x of [-4.4, -1.5, 1.5, 4.4]) mesh(box, dark, x, 2.7, 2.31, .22, 5.4, .1, object); mesh(box, dark, 0, 2.85, 2.32, 9, .22, .1, object); mesh(box, dark, 0, 1.1, 2.33, 1.1, 2.2, .08, object);
    const panes = [[-3, 4.1], [0, 4.1], [3, 4.1], [-3, 1.5], [3, 1.5]].map(([x, y]) => { const skin = lambert(THREE, 0xffe08a, { emissive: 0xc8912a }); mesh(box, skin, x, y, 2.34, .9, 1.1, .06, object); mesh(box, dark, x, y, 2.38, .06, 1.1, .03, object); mesh(box, dark, x, y, 2.38, .9, .06, .03, object); return skin; }), warm = new THREE.Color(0xc8912a);
    return (amount, time, phase) => panes.forEach((skin, i) => skin.emissive.copy(warm).multiplyScalar(1 - .8 * amount * (.5 - .5 * Math.cos(phase * .7 - i * 1.2))));
  });
  // The pumpkin patch: six small pumpkins that can fly like lanterns (`lanterns.fly`).
  const lanterns = { fly: 0, round: 0 };
  prop('pumpkins', 'Pumpkin patch', G.pumpkins, 0, { y: .5, radius: 1.7 }, 'pumpkin', object => {
    for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 2 * Math.sqrt((i + .5) / 22); mesh(round, leaf[i % 3], Math.sin(a) * r, .2 + .1 * (i % 2), Math.cos(a) * r, .3, .05, .25, object).rotation.y = a; } for (let i = 0; i < 4; i++) mesh(new THREE.TorusGeometry(.5 + i * .3, .03, 5, 16, 3.6).rotateX(Math.PI / 2), leaf[1], -.2, .07, 0, 1, 1, 1, object).rotation.y = i * 1.7;
    const spots = [[-1.3, .4], [-.4, 1.2], [.6, .3], [1.4, 1], [-.5, -.7], [1.1, -.8]], crew = spots.map(([x, z], i) => { const one = addGroup(THREE, object, 'Small pumpkin', x, 0, z), skin = lambert(THREE, i % 2 ? 0xf0862e : 0xe89a3c, { emissive: 0x000000, userData: { recolors: true } }), r = .3 + .05 * (i % 3); for (let j = 0; j < 8; j++) { const a = j / 8 * TAU; mesh(round, skin, Math.sin(a) * r * .5, r * .8, Math.cos(a) * r * .5, r * .56, r * .8, r * .56, one); } mesh(drum(r * .1, r * .18, r * .5, 6), leaf[1], 0, r * 1.7, 0, 1, 1, 1, one).rotation.z = .3; return { one, skin, x, z, i }; }), fire = new THREE.Color(0xc86414);
    return (amount, time, phase) => { for (const { one, skin, x, z, i } of crew) { const k = Math.max(0, Math.min(1, lanterns.fly * 1.5 - i * .1)), s = k * k * (3 - 2 * k), a = i / 6 * TAU + lanterns.round; one.position.set(x + (Math.sin(a) * 2.1 - G.pumpkins[0] - x) * s, .22 * amount * Math.sin(phase * .7 - i * .8) ** 2 + (1.7 + .35 * Math.sin(time * 1.6 + i * 1.3)) * s + 1.2 * Math.sin(Math.PI * s), z + (.3 + Math.cos(a) * 2.1 - G.pumpkins[1] - z) * s); one.rotation.z = .12 * amount * Math.sin(phase * .7 - i) + .12 * s * Math.sin(time * 1.4 + i); skin.emissive.copy(fire).multiplyScalar(Math.max(s, .5 * amount)); } };
  });
  // The old tree with a hollow, and an owl that spins its head and flaps.
  prop('owl', 'Owl tree', G.tree, -.9, { y: 2.9, radius: 1.5 }, 'owl', object => {
    mesh(drum(.42, .7, 3.6, 9), dark, 0, 1.8, 0, 1, 1, 1, object); mesh(drum(.14, .22, 2.6, 7), dark, -1, 3.2, .2, 1, 1, 1, object).rotation.z = 1.05; mesh(drum(.12, .2, 2, 7), dark, .9, 3.5, 0, 1, 1, 1, object).rotation.z = -.8; [[0, 4.9, 0, 1.7], [1.4, 4.5, .1, 1.2], [-1.5, 4.7, -.5, 1.25], [.2, 4.6, -1.2, 1.3]].forEach(([x, y, z, r], i) => mesh(round, leaf[i % 3], x, y, z, r, r * .8, r, object)); mesh(round, matte(0x3a2a2a), 0, 2.1, .5, .24, .32, .1, object);
    const owl = addGroup(THREE, object, 'Owl', -1.25, 3.42, .35), brown = matte(0xa88468), head = addGroup(THREE, owl, 'Owl head', 0, .62, .02); mesh(round, brown, 0, .3, 0, .27, .34, .24, owl); mesh(round, matte(0xf0dcc0), 0, .27, .1, .19, .25, .16, owl); mesh(round, brown, 0, 0, 0, .25, .2, .21, head); for (const s of [-1, 1]) { mesh(round, matte(0xf6ead2), s * .1, .02, .15, .1, .1, .05, head); mesh(round, glow, s * .1, .02, .185, .06, .06, .03, head); mesh(round, matte(0x2a2430), s * .1, .02, .21, .03, .035, .015, head); mesh(new THREE.ConeGeometry(.06, .16, 4), brown, s * .16, .2, 0, 1, 1, .6, head); } mesh(new THREE.ConeGeometry(.035, .1, 5), gold, 0, -.05, .22, 1, 1, 1, head).rotation.x = Math.PI;
    const wings = [-1, 1].map(s => { const wing = addGroup(THREE, owl, 'Owl wing', s * .23, .45, 0); mesh(round, matte(0x8a6a54), s * .05, -.18, 0, .07, .26, .18, wing); return { wing, s }; });
    return (amount, time, phase) => { head.rotation.y = .5 * Math.sin(time * .6) + 1.1 * amount * Math.sin(phase * .35); for (const { wing, s } of wings) wing.rotation.z = s * amount * (.9 + .5 * Math.sin(phase * 1.3)); owl.position.y = 3.42 + .1 * amount * Math.sin(phase * .8) ** 2; };
  });
  prop('gate', 'Rose arch', G.arch, Math.PI / 2, { y: 1.5, radius: 1.35 }, 'gate', object => {
    for (const s of [-1, 1]) for (const z of [-.3, .3]) mesh(box, cream, s * 1.15, 1.1, z, .1, 2.2, .1, object); for (const z of [-.3, .3]) mesh(new THREE.TorusGeometry(1.15, .05, 5, 16, Math.PI), cream, 0, 2.2, z, 1, .8, 1, object); const rose = [matte(0xf49ab8), matte(0xf8d0dc), leaf[0], leaf[2]]; for (let i = 0; i < 30; i++) { const a = i / 29 * Math.PI; mesh(round, rose[i % 4], Math.cos(a) * 1.18, i < 4 || i > 25 ? .4 + (i % 4) * .5 : 2.2 + Math.sin(a) * .95, .32 * Math.sin(i * 2.4), .15, .14, .14, object); }
    const doors = [-1, 1].map(s => { const one = addGroup(THREE, object, 'Garden gate', s * 1.08, 0, 0); for (let i = 0; i < 4; i++) mesh(box, cream, -s * (.14 + i * .25), .55 + .06 * i, 0, .13, 1 + .12 * i, .06, one); for (const y of [.3, .8]) mesh(box, cream, -s * .52, y, .04, 1, .08, .05, one); return { one, s }; });
    return (amount) => { for (const { one, s } of doors) one.rotation.y = s * (.2 + amount); };
  });
  prop('barrow', 'Wheelbarrow', G.barrow, 2.3, { y: .6, radius: 1.05 }, 'wheelbarrow', object => {
    const barrow = addGroup(THREE, object, 'Barrow', 0, .35, .8); mesh(box, wood, 0, .32, -.75, .95, .1, 1.15, barrow); for (const s of [-1, 1]) { mesh(box, wood, s * .5, .52, -.75, .08, .42, 1.25, barrow); mesh(box, dark, s * .42, .2, -1.2, .08, .08, 2.2, barrow); mesh(box, dark, s * .42, -.05, -1.3, .08, .5, .08, barrow); } mesh(ring(.3, .06), dark, 0, 0, 0, 1, 1, 1, barrow).rotation.y = Math.PI / 2; for (const [x, z, r] of [[-.2, -.6, .27], [.22, -.95, .24]]) for (let j = 0; j < 7; j++) { const a = j / 7 * TAU; mesh(round, orange[j % 2], x + Math.sin(a) * r * .5, .38 + r * .8, z + Math.cos(a) * r * .5, r * .56, r * .8, r * .56, barrow); }
    return (amount, time, phase) => { barrow.rotation.x = .28 * amount * (.5 - .5 * Math.cos(phase * .7)); barrow.rotation.z = .05 * amount * Math.sin(phase); };
  });
  prop('hives', 'Bee hives', G.hives, -1.5, { y: .9, radius: 1.2 }, 'bees', object => {
    mesh(box, wood, 0, .42, 0, 2.2, .1, .85, object); for (const x of [-.9, .9]) for (const z of [-.3, .3]) mesh(box, dark, x, .2, z, .1, .4, .1, object); const hives = [-.55, .55].map((x, i) => { const one = addGroup(THREE, object, 'Bee hive', x, .47, 0); for (let j = 0; j < 5; j++) mesh(ring(.4 - .012 * j * j * 1.6, .1), matte(j % 2 ? 0xd8b060 : 0xc89c4c), 0, .1 + j * .17, 0, 1, 1, 1, one).rotation.x = Math.PI / 2; mesh(round, matte(0xc89c4c), 0, .82, 0, .22, .14, .22, one); mesh(round, matte(0x3a2a2a), 0, .14, .46, .1, .1, .05, one); return one; });
    const bees = createInstances(THREE, object, 'Bees', new THREE.IcosahedronGeometry(.06, 0).scale(1, .8, 1.4), gold, 9); return (amount, time, phase) => { hives.forEach((one, i) => { one.rotation.z = .06 * amount * Math.sin(phase * 1.4 + i); }); for (let i = 0; i < 9; i++) { const a = time * (1.1 + .1 * i) + i * 2.4, r = .9 + .35 * Math.sin(i * 1.7); bees.put(i, [Math.sin(a) * r, 1 + .4 * Math.sin(a * 1.6 + i), .3 + Math.cos(a) * r * .7], amount + .001, [0, a + 1.6, 0]); } };
  });
  // The bird bath holds a little moon.
  prop('bath', 'Bird bath', G.bath, 0, { y: .8, radius: .85 }, 'water', object => {
    mesh(drum(.36, .46, .14, 14), stone, 0, .07, 0, 1, 1, 1, object); mesh(drum(.15, .24, .8, 10), stone, 0, .52, 0, 1, 1, 1, object); mesh(drum(.68, .36, .24, 18), stone, 0, 1.02, 0, 1, 1, 1, object); mesh(drum(.6, .6, .02, 18), matte(0x4a78b8), 0, 1.145, 0, 1, 1, 1, object); const moon = addGroup(THREE, object, 'Moon in the water', .1, 1.16, .05); mesh(drum(.2, .2, .01, 16), lambert(THREE, 0xfff6d0, { emissive: 0xa89a60 }), 0, 0, 0, 1, 1, 1, moon);
    const drops = createInstances(THREE, object, 'Bath drops', new THREE.IcosahedronGeometry(.045, 1), lambert(THREE, 0xa8dcf8, { emissive: 0x2a5a80 }), 12); return (amount, time, phase) => { moon.scale.set(1 + .3 * amount * Math.sin(phase), 1, 1 - .3 * amount * Math.sin(phase)); for (let i = 0; i < 12; i++) { const u = (time * .8 + i / 12) % 1, a = i * 2.4; drops.put(i, [Math.sin(a) * .8 * u, 1.15 + 2.2 * u * (1 - u), Math.cos(a) * .8 * u], amount + .001); } };
  });
  prop('cabbages', 'Cabbages', G.cabbages, Math.PI, { y: .4, radius: 1.4 }, 'cabbage', object => {
    const heads = Array.from({ length: 6 }, (_, i) => { const one = addGroup(THREE, object, 'Cabbage', -1.1 + (i % 3) * 1.1, .05, i > 2 ? .6 : -.45); mesh(round, leaf[2], 0, .26, 0, .27, .26, .27, one); for (let j = 0; j < 6; j++) { const a = j / 6 * TAU; mesh(round, leaf[j % 2], Math.sin(a) * .27, .18, Math.cos(a) * .27, .2, .22, .07, one).rotation.set(.5, a, 0, 'YXZ'); } return one; });
    return (amount, time, phase) => heads.forEach((one, i) => { const hop = Math.sin(phase * .7 - i * .7) ** 2; one.scale.set(1 + .1 * amount, 1 + .22 * amount * hop, 1 + .1 * amount); one.rotation.y = .4 * amount * Math.sin(phase * .7 - i); });
  });
  const flies = createInstances(THREE, scene, 'Fireflies', new THREE.IcosahedronGeometry(.05, 0), new THREE.MeshBasicMaterial({ color: 0xf6ff9a }), 40);
  let time = 0;
  return { lanterns, targets: props.targets,
    update(dt) { time += dt; props.update(dt); for (let i = 0; i < 40; i++) { const a = i * 2.39996, r = 3.4 + 8 * hash2(i, 3); flies.put(i, [Math.sin(a) * r + .7 * Math.sin(time * .5 + i), .5 + 1.4 * hash2(i, 8) + .35 * Math.sin(time * .8 + i * 1.7), Math.cos(a) * r + .7 * Math.cos(time * .43 + i * 2)], .35 + .65 * Math.max(0, Math.sin(time * 1.5 + i * 2.1))); } },
    reset() { time = 0; lanterns.fly = lanterns.round = 0; props.reset(); } };
}

/**
 * The scarecrow. It stands on its pole; the scene moves `place` ({ x, z, yaw }, with `hop`
 * and `dance` 0..1) when the wand has woken it up.
 */
export function createScarecrow(THREE, scene, kit, { x, z, yaw = 0, sound = () => {} }) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Scarecrow', x, 0, z, yaw), body = addGroup(THREE, object, 'Scarecrow body', 0, 0, 0), straw = matte(0xe8c468), pole = matte(0x8a5e3e), coat = matte(0x5a7ab0), patch = matte(0xd8604a), sack = matte(0xe8cfa0), hat = matte(0xb8863c), black = matte(0x3a2a2a), drum = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n);
  mesh(drum(.055, .065, .9, 7), pole, 0, .45, 0, 1, 1, 1, body); mesh(drum(.2, .33, .7, 10), coat, 0, 1.05, 0, 1, 1, .8, body); mesh(box, patch, .1, .95, .24, .15, .15, .03, body).rotation.set(-.15, .2, .2); mesh(box, straw, -.12, 1.2, .2, .12, .11, .03, body); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; mesh(new THREE.ConeGeometry(.05, .24, 4), straw, Math.sin(a) * .25, .66, Math.cos(a) * .2, 1, 1, 1, body).rotation.x = Math.PI; }
  const arms = [-1, 1].map(s => { const arm = addGroup(THREE, body, 'Scarecrow arm', s * .17, 1.32, 0); mesh(drum(.085, .1, .5, 8).rotateZ(Math.PI / 2), coat, s * .25, 0, 0, 1, 1, 1, arm); for (let i = 0; i < 5; i++) mesh(new THREE.ConeGeometry(.03, .24, 4).rotateZ(-s * Math.PI / 2), straw, s * .6, (i - 2) * .035, .03 * (i % 2), 1, 1, 1, arm).rotation.z = (i - 2) * .22; return { arm, s }; });
  const head = addGroup(THREE, body, 'Scarecrow head', 0, 1.42, 0); mesh(round, sack, 0, .18, 0, .2, .21, .19, head); mesh(drum(.34, .36, .03, 14), hat, 0, .32, 0, 1, 1, 1, head); mesh(new THREE.ConeGeometry(.2, .32, 10), hat, 0, .47, 0, 1, 1, 1, head).rotation.z = -.12; mesh(drum(.195, .2, .05, 12), patch, 0, .355, 0, 1, 1, 1, head); for (const s of [-1, 1]) { mesh(round, black, s * .075, .21, .17, .028, .034, .02, head); mesh(round, patch, s * .125, .13, .145, .035, .025, .02, head); } mesh(new THREE.ConeGeometry(.03, .1, 6).rotateX(Math.PI / 2), matte(0xf0862e), 0, .17, .22, 1, 1, 1, head); for (let i = 0; i < 5; i++) mesh(round, black, (i - 2) * .035, .085 + .012 * (i - 2) ** 2, .178, .012, .012, .01, head);
  const react = createReaction(() => sound('straw')), place = { x, z, yaw, hop: 0, dance: 0 }; let phase = 0, time = 0;
  const one = {
    id: 'scarecrow', object, place, hit: createHitBox(THREE, object, { y: 1.1, radius: .75, name: 'Scarecrow hit area' }), onTap: react.onTap,
    update(dt) { const amount = react.step(dt), lively = Math.max(amount, place.dance); phase += dt * 6; time += dt; object.position.set(place.x, .34 * place.hop * Math.abs(Math.sin(phase)) + .1 * place.dance * Math.sin(phase * .8) ** 2, place.z); object.rotation.y = place.yaw; body.rotation.z = .015 * Math.sin(time * 1.1) + .13 * lively * Math.sin(phase * .5); head.rotation.z = .05 * Math.sin(time * .8) - .2 * lively * Math.sin(phase * .5); for (const { arm, s } of arms) { arm.rotation.z = s * (-.12 + lively * (.35 + .4 * Math.sin(phase * .8 + (s > 0 ? 0 : 1.6)))); arm.rotation.y = -s * .5 * place.dance; } },
    reset() { react.reset(); phase = time = 0; Object.assign(place, { x, z, yaw, hop: 0, dance: 0 }); one.update(0); },
  };
  return one;
}
