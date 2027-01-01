import { addGroup } from '../../core/geometry.js';
import { createPatternGround, distanceToPath, hash2, pickTone, waves } from '../../core/terrain.js';
import { createGreenery } from './greenery.js';
import { loft } from './horse.js';
import { createFarPalace } from './palace.js';
import { TAU, createInstances, createPropSet, lambert, lerp } from './props.js';

// The shore of a pond in the moonlight, beside the road to the palace. The water lies to
// the back left; tall things stand more than 7.1 from the middle.
export const POND = Object.freeze({ water: Object.freeze({ x: -4.6, z: -10.4, rx: 11, rz: 6.6 }), coach: Object.freeze({ x: 7.7, z: -8.2, yaw: 2.2 }), pier: Object.freeze([2.2, -5.6]), frogs: Object.freeze([-2.3, -5.6]), heart: Object.freeze([-.35, -6.4]), willow: Object.freeze([-9.6, -2.6]), lamp: Object.freeze([5, -7]), bench: Object.freeze([-7.2, 3.4]), hedgehogs: Object.freeze([6.6, 4.8]), mushrooms: Object.freeze([-.4, 8.6]) });
const P = POND, W = P.water, ROAD = [[16, 3], [9.5, -2], [7.4, -7.6], [11, -11], [16, -20], [14, -40]];
const wet = (x, z) => Math.hypot((x - W.x) / W.rx, (z - W.z) / W.rz);

/** What the camera must clear at (x, z). */
export function pondGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (near([P.coach.x, P.coach.z], 2) || near([P.coach.x + 3.1, P.coach.z - 2.3], 1.8)) return 3.3; if (near(P.willow, 3)) return 5.6; if (near(P.lamp, .7)) return 3.4;
  return near(P.pier, 1.6) || near(P.bench, 1.3) ? 1.2 : near(P.hedgehogs, 1.4) || near(P.mushrooms, 1.5) ? .7 : 0;
}

export function createPond(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const wood = matte(0x94705a), dark = matte(0x5e4640), leaf = [matte(0x66ac7c), matte(0x529672), matte(0x82bf88)], stone = [matte(0x9a98ae), matte(0x86849c), matte(0xb0aec0)], white = matte(0xffffff), orange = matte(0xf09a4a), black = matte(0x2a2638), pink = matte(0xf4a4c4), glow = lambert(THREE, 0xffe08a, { emissive: 0xc8912a }), iron = matte(0x4a4860);
  const drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);
  scene.add(createPatternGround(THREE, { size: 120, segments: 150, jitter: .3, name: 'Pond shore', tint(x, z, h) {
    const shore = wet(x, z); if (shore < 1.13 + .05 * waves(x * 3, z * 3)) return pickTone([0x8a8296, 0x7e768c, 0x9a92a4], h);
    if (distanceToPath(ROAD, x, z) - 1.3 - .4 * waves(x, z) < 0) return pickTone([0x9a8c8c, 0x8c7e80, 0xa89a98], waves(x * 1.4, z * 1.4) * .6 + h * .4);
    return waves(x * 2.5 + 5, z * 2.5) + (h - .5) * .16 > .8 ? pickTone([0x5a4c50, 0x665658], h) : pickTone([0x2c5654, 0x34625a, 0x3d6e60, 0x467a66], waves(x * 1.3, z * 1.3) + (h - .5) * .4);
  } }));
  // The water, with the moon's bright path, stones on the shore and reeds beyond.
  mesh(new THREE.CylinderGeometry(1, 1, .04, 56), lambert(THREE, 0x3a6aa8, { emissive: 0x0c1c40 }), W.x, .03, W.z, W.rx, 1, W.rz); mesh(new THREE.CylinderGeometry(1, 1, .02, 48), lambert(THREE, 0x4a80bc, { emissive: 0x102450 }), W.x + .4, .052, W.z - .3, W.rx * .72, 1, W.rz * .66);
  const glitter = createInstances(THREE, scene, 'Moon glitter', new THREE.CylinderGeometry(1, 1, .01, 8), new THREE.MeshBasicMaterial({ color: 0xfff2c4 }), 34), pebbles = createInstances(THREE, scene, 'Shore stones', new THREE.IcosahedronGeometry(1, 1), stone[0], 60);
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, r = 1.02 + .05 * hash2(i, 2), x = W.x + Math.sin(a) * W.rx * r, z = W.z + Math.cos(a) * W.rz * r, s = Math.abs(x - P.pier[0]) < .8 && z > -8 ? .001 : .16 + .16 * hash2(i, 5); pebbles.put(i, [x, .05, z], [s * 1.3, s * .7, s], [0, i, 0]); }
  const reeds = createInstances(THREE, scene, 'Reeds', new THREE.ConeGeometry(.045, 1.5, 4), leaf[2], 70), tails = createInstances(THREE, scene, 'Reed heads', drum(.06, .06, .3, 6), matte(0x9a6c50), 35);
  for (let i = 0; i < 70; i++) { const a = 1.9 + 3.4 * hash2(i, 1), r = .93 + .1 * hash2(i, 6), x = W.x + Math.sin(a) * W.rx * r, z = W.z + Math.cos(a) * W.rz * r, s = .8 + .5 * hash2(i, 8); reeds.put(i, [x, .72 * s, z], s, [.12 * Math.sin(i), i, .12 * Math.cos(i * 2)]); if (i % 2) tails.put(i >> 1, [x + .1, 1.25 * s, z], s); }
  createFarPalace(THREE, scene, kit, { x: 22, z: -58, yaw: -.35, lit: true });
  const night = createInstances(THREE, scene, 'Night stars', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff6d0, fog: false }), 150); for (let i = 0; i < 150; i++) { const a = i * 2.39996, up = .16 + .8 * hash2(i, 4), flat = Math.sqrt(1 - up * up) * 82; night.put(i, [Math.sin(a) * flat, up * 82, Math.cos(a) * flat], .16 + .26 * hash2(i, 9) ** 3); }
  const beds = [[[P.coach.x, P.coach.z], 2.2], [[P.coach.x + 3.1, P.coach.z - 2.3], 2], [P.willow, .8], [P.bench, 1.2], [P.hedgehogs, 1.1], [P.pier, .9]];
  createGreenery(THREE, scene, { season: 'night', from: 19, count: 200, tufts: 1700, reach: 22, pines: .3, poplars: .25, near: [[-13.5, 1.6, 4.8], [-11.5, 9.6, 5, 'poplar'], [12.6, 8.8, 4.6], [3.4, 15, 5, 'poplar'], [-4.4, 15.6, 4.6]],
    open: (x, z) => Math.hypot(x, z) > 2.6 && wet(x, z) > 1.13 && distanceToPath(ROAD, x, z) > 1.6 && Math.abs(Math.hypot(x - P.mushrooms[0], z - P.mushrooms[1]) - 1.15) > .25 && beds.every(([[px, pz], r]) => Math.hypot(x - px, z - pz) > r),
    // Free: the water, the road and the way to the palace.
    trees: (x, z) => wet(x, z) > 1.35 && distanceToPath(ROAD, x, z) > 2.6 && Math.abs(Math.atan2(x - 1, -z) - .35) > .2 });

  // Water lilies: they open and glow (`lilies.glow`).
  const lilies = { glow: 0 };
  prop('lilies', 'Water lilies', [-4.2, -6.4], 0, { y: .4, radius: 1.3 }, 'bloom', object => {
    const flowers = [[-1.3, -.2], [-.2, -1.1], [.6, .1], [-2.4, -1.4], [1.1, -2], [-.9, -2.7]].map(([x, z], i) => { mesh(drum(.42, .42, .02, 12), leaf[i % 3], x, .08, z, 1, 1, 1, object); const one = addGroup(THREE, object, 'Lily', x, .1, z), skin = lambert(THREE, i % 2 ? 0xf8c4dc : 0xfff4fa, { emissive: 0x000000, userData: { recolors: true } }), petals = Array.from({ length: 7 }, (_, j) => { const turn = addGroup(THREE, one, 'Lily petal', 0, 0, 0), a = j / 7 * TAU; turn.rotation.set(.3, a, 0, 'YXZ'); mesh(round, skin, 0, .15, 0, .075, .17, .035, turn); return turn; }); mesh(round, glow, 0, .08, 0, .06, .06, .06, one); return { petals, skin }; }), light = new THREE.Color(0x9a5a80);
    return (amount, time, phase) => flowers.forEach(({ petals, skin }, i) => { const open = Math.max(lilies.glow, amount * (.6 + .4 * Math.sin(phase * .6 - i))); petals.forEach(petal => { petal.rotation.x = .3 + .06 * Math.sin(time + i) + .65 * open; }); skin.emissive.copy(light).multiplyScalar(open); });
  });
  // Two swans swim their round; `swans.heart` 0..1 brings them breast to breast.
  const swans = { heart: 0 };
  prop('swans', 'Swans', [W.x, W.z], 0, { y: .7, radius: 1.5 }, 'swans', object => {
    const skin = new THREE.MeshLambertMaterial({ color: 0xffffff }), down = new THREE.MeshLambertMaterial({ color: 0xe6e8f6 });
    // A smooth hull with a turned-up tail, and wings of three rows of feathers.
    const hull = loft(THREE, [[-.82, .5, .03, .02], [-.68, .42, .14, .07], [-.45, .32, .28, .2], [-.15, .27, .37, .28], [.15, .26, .37, .29], [.42, .3, .28, .26], [.58, .36, .15, .17], [.66, .4, .03, .04]], 'z');
    const pair = [0, 1].map(i => { const swan = addGroup(THREE, object, 'Swan'); mesh(hull, skin, 0, 0, 0, 1, 1, 1, swan); for (const s of [-1, 0, 1]) mesh(new THREE.ConeGeometry(.06, .34, 5).rotateX(-Math.PI / 2 + .55), white, s * .09, .53, -.78, 1, .6, 1, swan).rotation.y = -s * .25;
      const wings = [-1, 1].map(s => { const wing = addGroup(THREE, swan, 'Swan wing', s * .28, .44, .16); mesh(round, skin, s * .06, -.02, -.1, .09, .2, .34, wing); for (let row = 0; row < 3; row++) for (let n = 0; n < 4; n++) { const plume = mesh(round, (row + n) % 2 ? down : white, s * (.1 + .012 * row), .07 - .07 * n + .02 * row, -.26 - .13 * row, .035, .055, .17, wing); plume.rotation.set(.35 - .12 * n, s * .12, 0); } return { wing, s }; });
      const links = []; let parent = swan; for (let j = 0; j < 6; j++) { const link = addGroup(THREE, parent, 'Swan neck', 0, j ? .17 : .42, j ? 0 : .42); mesh(round, skin, 0, .08, 0, .1 - j * .006, .13, .1 - j * .006, link); links.push(link); parent = link; }
      const head = addGroup(THREE, parent, 'Swan head', 0, .2, 0); mesh(round, skin, 0, 0, .03, .09, .085, .14, head); mesh(new THREE.ConeGeometry(.048, .2, 7).rotateX(Math.PI / 2), orange, 0, -.022, .22, 1, .7, 1, head); mesh(round, black, 0, .022, .135, .05, .036, .036, head); mesh(new THREE.ConeGeometry(.012, .1, 4).rotateX(Math.PI / 2), black, 0, -.03, .3, 1, 1, 1, head); for (const s of [-1, 1]) { mesh(round, black, s * .074, .028, .08, .015, .018, .016, head); mesh(round, black, s * .045, .012, .11, .012, .01, .05, head).rotation.y = -s * .5; } mesh(new THREE.OctahedronGeometry(.05, 0), glow, 0, .12, 0, 1, 1.3, 1, head); return { swan, wings, links, head, i }; });
    const [hx, hz] = [P.heart[0] - W.x, P.heart[1] - W.z];
    return (amount, time, phase) => { const k = swans.heart; for (const { swan, wings, links, head, i } of pair) { const s = i ? 1 : -1, a = time * .16 + i * .55, x = Math.sin(a) * 6.2, z = .6 + Math.cos(a) * 2.6; swan.position.set(lerp(x, hx + s * .98, k), .03 + .02 * Math.sin(time * 1.6 + i), lerp(z, hz, k)); const swim = Math.atan2(Math.cos(a) * 6.2, -Math.sin(a) * 2.6), face = -s * Math.PI / 2, d = Math.atan2(Math.sin(face - swim), Math.cos(face - swim)); swan.rotation.y = swim + d * k;
      const base = [-.2, -.25, -.1, .3, .45, .5], love = [.5, .1, -.35, -.55, -.15, .75]; links.forEach((link, j) => { link.rotation.x = lerp(base[j], -love[j] * .4 + (j < 3 ? -.12 : .42), k) + .03 * Math.sin(time * 1.2 + j) - .1 * amount * Math.sin(phase * .7); }); head.rotation.x = lerp(.2, .7, k); for (const { wing, s: w } of wings) wing.rotation.z = w * (.12 * k + .8 * amount * (.6 + .4 * Math.sin(phase * 1.2))); } };
  });
  prop('frogs', 'Frogs', P.frogs, 0, { y: .4, radius: 1 }, 'frogs', object => {
    const green = matte(0x7cc45c), pale = matte(0xd8eeb0), crew = [[-.75, -.1], [.05, -.65], [.75, .05]].map(([x, z], i) => { mesh(drum(.48, .48, .03, 12), leaf[i], x, .085, z, 1, 1, 1, object); const frog = addGroup(THREE, object, 'Frog', x, .1, z, .4 - i * .4); mesh(round, green, 0, .16, 0, .2, .16, .22, frog); mesh(round, pale, 0, .12, .08, .15, .11, .16, frog); mesh(round, green, 0, .3, .1, .17, .11, .14, frog); for (const s of [-1, 1]) { mesh(round, green, s * .1, .41, .1, .065, .07, .065, frog); mesh(round, white, s * .105, .42, .15, .042, .046, .03, frog); mesh(round, black, s * .105, .42, .175, .02, .026, .014, frog); mesh(round, green, s * .2, .07, -.06, .08, .07, .15, frog); } const throat = addGroup(THREE, frog, 'Frog throat', 0, .22, .2); mesh(round, pale, 0, 0, 0, .09, .08, .07, throat); if (i === 1) for (let j = 0; j < 5; j++) mesh(new THREE.ConeGeometry(.02, .09, 4), glow, .07 * Math.sin(j * 1.26), .5, .08 + .07 * Math.cos(j * 1.26), 1, 1, 1, frog); return { frog, throat }; });
    return (amount, time, phase) => crew.forEach(({ frog, throat }, i) => { frog.position.y = .1 + .55 * amount * Math.sin(phase * .7 - i * .9) ** 2; throat.scale.setScalar(1 + .25 * Math.sin(time * 2.4 + i * 2) + .5 * amount); });
  });
  prop('boat', 'Pier and boat', P.pier, 0, { y: .6, radius: 1.3 }, 'boat', object => {
    for (let i = 0; i < 9; i++) mesh(box, i % 2 ? wood : matte(0xa8846c), 0, .34, 1 - i * .33, 1.05, .07, .3, object); for (const s of [-1, 1]) for (const z of [.9, -.4, -1.6]) mesh(drum(.07, .07, .75, 7), dark, s * .5, .26, z, 1, 1, 1, object);
    const boat = addGroup(THREE, object, 'Boat', 1.35, .12, -1.1); mesh(new THREE.SphereGeometry(1, 12, 6, 0, TAU, Math.PI / 2, Math.PI / 2), lambert(THREE, 0xc86a6a, { side: THREE.DoubleSide }), 0, .32, 0, .5, .34, 1.1, boat); mesh(new THREE.TorusGeometry(1, .06, 5, 22).rotateX(Math.PI / 2), matte(0xf4e4c8), 0, .32, 0, .5, 1, 1.1, boat); for (const z of [-.4, .35]) mesh(box, wood, 0, .26, z, .8, .05, .2, boat); mesh(box, dark, .35, .4, 0, .05, .05, 1.7, boat).rotation.y = .3;
    return (amount, time, phase) => { boat.position.y = .12 + .03 * Math.sin(time * 1.2) + .08 * amount * Math.sin(phase * .7); boat.rotation.z = .04 * Math.sin(time * .9) + .2 * amount * Math.sin(phase * .7); };
  });
  prop('willow', 'Willow', P.willow, 0, { y: 2.6, radius: 1.8 }, 'willow', object => {
    // A leaning trunk with boughs and roots, and long strands full of narrow leaves.
    mesh(loft(THREE, [[-.1, 0, .85, .8], [.25, 0, .55, .52], [1.2, .08, .42, .42], [2.3, 0, .38, .36], [3.3, -.1, .44, .42], [3.7, -.12, .2, .2]], 'y', 11), dark, 0, 0, 0, 1, 1, 1, object);
    for (let i = 0; i < 6; i++) { const a = i * 1.05, bough = mesh(drum(.07, .17, 1.7, 7), dark, Math.sin(a) * .7, 3.75, Math.cos(a) * .7, 1, 1, 1, object); bough.rotation.set(Math.cos(a) * .95, 0, -Math.sin(a) * .95); const root = mesh(drum(.05, .16, .9, 6), dark, Math.sin(a + .5) * .7, .08, Math.cos(a + .5) * .7, 1, 1, 1, object); root.rotation.set(Math.cos(a + .5) * 1.35, 0, -Math.sin(a + .5) * 1.35); }
    for (const [x, y, z, r, n] of [[0, 4.6, 0, 1.45, 1], [1.15, 4.3, .5, 1.05, 0], [-1.2, 4.35, -.2, 1.05, 2], [.1, 4.3, -1.1, 1, 0], [-.3, 4.25, 1.05, 1, 1], [.4, 5.2, .1, .85, 2]]) mesh(new THREE.IcosahedronGeometry(1, 1), leaf[n], x, y, z, r, r * .62, r, object);
    const strands = Array.from({ length: 20 }, (_, i) => { const a = i / 20 * TAU, out = i % 2 ? 2.05 : 1.55, one = addGroup(THREE, object, 'Willow strand', Math.sin(a) * out, i % 2 ? 4.15 : 4, Math.cos(a) * out * .92), length = 1.7 + 1.1 * hash2(i, 4); mesh(drum(.022, .014, length, 4), leaf[2], 0, -length / 2, 0, 1, 1, 1, one); for (let j = 0; j < 9; j++) { const slip = mesh(new THREE.OctahedronGeometry(1, 0), leaf[(i + j) % 3], .07 * (j % 2 ? 1 : -1), -.15 - j * length / 9.3, .04 * Math.sin(j * 2), .045, .17, .03, one); slip.rotation.z = j % 2 ? .45 : -.45; } return one; });
    return (amount, time, phase) => strands.forEach((one, i) => { one.rotation.z = .05 * Math.sin(time * .9 + i * .5) + .25 * amount * Math.sin(phase * .5 - i * .4); one.rotation.x = .04 * Math.cos(time * .8 + i); });
  });
  prop('lamp', 'Road lantern', P.lamp, .3, { y: 1.9, radius: .75 }, 'lantern', object => {
    const skin = lambert(THREE, 0xffe08a, { emissive: 0xc8912a }), low = new THREE.Color(0xc8912a), high = new THREE.Color(0xffd884); mesh(drum(.2, .28, .2, 8), iron, 0, .1, 0, 1, 1, 1, object); mesh(drum(.06, .08, 2.4, 8), iron, 0, 1.3, 0, 1, 1, 1, object); mesh(drum(.2, .15, .44, 6), skin, 0, 2.75, 0, 1, 1, 1, object); mesh(new THREE.ConeGeometry(.3, .28, 6), iron, 0, 3.1, 0, 1, 1, 1, object); mesh(drum(.22, .18, .06, 6), iron, 0, 2.5, 0, 1, 1, 1, object);
    const moths = createInstances(THREE, object, 'Lantern moths', new THREE.OctahedronGeometry(.07, 0).scale(1.4, .3, 1), white, 4); return (amount, time) => { skin.emissive.copy(low).lerp(high, amount); for (let i = 0; i < 4; i++) { const a = time * (1.4 + .2 * i) + i * 1.6, r = .5 + .25 * amount; moths.put(i, [Math.sin(a) * r, 2.75 + .25 * Math.sin(a * 1.7 + i), Math.cos(a) * r], [Math.abs(Math.sin(time * 8 + i)) * .8 + .3, 1, 1], [0, a, 0]); } };
  });
  prop('bench', 'Stone bench', P.bench, 2, { y: .7, radius: 1 }, 'petals', object => {
    mesh(box, stone[2], 0, .55, 0, 1.8, .14, .65, object); for (const s of [-1, 1]) mesh(box, stone[1], s * .65, .25, 0, .28, .5, .5, object); mesh(box, stone[0], 0, 1, -.28, 1.7, .5, .12, object);
    const roses = Array.from({ length: 5 }, (_, i) => { const one = addGroup(THREE, object, 'Night rose', -.7 + i * .35, 1.25, -.3); mesh(round, leaf[i % 3], 0, 0, 0, .16, .12, .13, one); mesh(round, i % 2 ? pink : white, .03, .1, .06, .1, .1, .1, one); return one; }); return (amount, time, phase) => roses.forEach((one, i) => { one.scale.setScalar(1 + .45 * amount * (.6 + .4 * Math.sin(phase * .8 - i * .7))); one.rotation.z = .06 * Math.sin(time + i); });
  });
  prop('hedgehogs', 'Hedgehogs', P.hedgehogs, -2.4, { y: .4, radius: 1.05 }, 'hedgehog', object => {
    const quill = matte(0x7a5e54), face = matte(0xe8c8a4), crew = [[0, 0, 1.25], [-.75, .25, .75], [.75, .3, .7]].map(([x, z, s]) => { const one = addGroup(THREE, object, 'Hedgehog', x, 0, z), body = addGroup(THREE, one, 'Hedgehog body', 0, .24 * s, 0); mesh(round, quill, 0, 0, -.04 * s, .27 * s, .25 * s, .33 * s, body); for (let i = 0; i < 22; i++) { const a = i * 2.4, up = .15 + .8 * i / 22, r = Math.sqrt(1 - up * up); const spike = mesh(new THREE.ConeGeometry(.035 * s, .16 * s, 4), i % 2 ? quill : dark, Math.sin(a) * r * .26 * s, up * .25 * s, (Math.cos(a) * r * .3 - .06) * s, 1, 1, 1, body); spike.rotation.set(Math.cos(a) * r * 1.2, 0, -Math.sin(a) * r * 1.2); } mesh(new THREE.ConeGeometry(.15 * s, .3 * s, 8).rotateX(Math.PI / 2), face, 0, -.05 * s, .32 * s, 1, 1, 1, body); mesh(round, black, 0, -.04 * s, .48 * s, .035 * s, .032 * s, .03 * s, body); for (const q of [-1, 1]) mesh(round, black, q * .07 * s, .03 * s, .33 * s, .02 * s, .024 * s, .016 * s, body); return { one, body }; });
    return (amount, time, phase) => crew.forEach(({ one, body }, i) => { one.position.y = .22 * amount * Math.sin(phase * .8 - i * .8) ** 2; body.rotation.z = .1 * amount * Math.sin(phase - i); body.rotation.x = .04 * Math.sin(time * 1.4 + i); });
  });
  prop('mushrooms', 'Fairy ring', P.mushrooms, 0, { y: .4, radius: 1.25 }, 'mushrooms', object => {
    const caps = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU, s = .8 + .5 * hash2(i, 7), one = addGroup(THREE, object, 'Mushroom', Math.sin(a) * 1.15, 0, Math.cos(a) * 1.15), skin = lambert(THREE, i % 2 ? 0xd8607a : 0xa880d8, { emissive: 0x000000, userData: { recolors: true } }); mesh(drum(.06 * s, .085 * s, .34 * s, 8), matte(0xf4ecdc), 0, .17 * s, 0, 1, 1, 1, one); mesh(new THREE.SphereGeometry(.2 * s, 10, 5, 0, TAU, 0, Math.PI / 2), skin, 0, .3 * s, 0, 1, .95, 1, one); for (let j = 0; j < 4; j++) mesh(round, white, Math.sin(j * 1.57) * .12 * s, .43 * s, Math.cos(j * 1.57) * .12 * s, .03 * s, .02 * s, .03 * s, one); return { one, skin }; }), light = new THREE.Color(0x8a4a90);
    return (amount, time, phase) => caps.forEach(({ one, skin }, i) => { const hop = Math.sin(phase * .8 - i * .7) ** 2; one.scale.set(1, 1 + .5 * amount * hop, 1); skin.emissive.copy(light).multiplyScalar(amount * hop); });
  });
  const flies = createInstances(THREE, scene, 'Fireflies', new THREE.IcosahedronGeometry(.05, 0), new THREE.MeshBasicMaterial({ color: 0xf6ff9a }), 36);
  let time = 0;
  return { swans, lilies, targets: props.targets,
    update(dt) {
      time += dt; props.update(dt);
      for (let i = 0; i < 36; i++) { const a = i * 2.39996, r = 3.4 + 8 * hash2(i, 3); flies.put(i, [Math.sin(a) * r + .7 * Math.sin(time * .5 + i), .5 + 1.4 * hash2(i, 8) + .35 * Math.sin(time * .8 + i * 1.7), Math.cos(a) * r + .7 * Math.cos(time * .43 + i * 2)], .35 + .65 * Math.max(0, Math.sin(time * 1.5 + i * 2.1))); }
      for (let i = 0; i < 34; i++) { const u = i / 33, z = -5.6 - 10 * u, wide = .5 + 1.1 * u; glitter.put(i, [-3.1 - 1.2 * u + wide * Math.sin(i * 2.4), .07, z], [(.16 + .3 * hash2(i, 2)) * (.4 + .6 * Math.max(0, Math.sin(time * 1.7 + i * 1.9))) + .001, 1, .045]); }
    },
    reset() { time = 0; swans.heart = lilies.glow = 0; props.reset(); } };
}
