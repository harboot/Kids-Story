import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { createFar } from './garden.js';
import { TAU, chance, createInstances, lambert, shapeOf } from './props.js';

// High in an old apple tree, with the orchard and the garden far below. One long limb comes
// from the trunk and ends in the twig Mila chooses. Everything else keeps out of the ball the
// camera turns in (`OPEN` round `HEART`). Made for scenes 6 to 8, which stay on this twig.
export const FLOOR = -24;
export const HEART = Object.freeze([.05, 4.3, .1]);
const OPEN = 9.6;
export const TRUNK = Object.freeze({ x: -13, z: -6, r: 2.4 });
const LIMB = Object.freeze([[-13, 5.6, -6], [-9.6, 7.5, -4.6], [-6.6, 7.35, -2.4], [-4.4, 6.5, -.7], [-2.8, 6.04, 0], [0, 6.02, 0], [2.6, 5.98, 0], [4.8, 6.15, -.1]]);
const HIGHER = Object.freeze([
  [[-13, 10, -6], [-8, 13.4, -7.6], [-1, 14.2, -9], [6, 13.4, -8.6], [12, 11.4, -7]],
  [[-13, 8, -5], [-13, 11.4, 2], [-10.6, 13, 9], [-5, 13.6, 13]],
  [[-13, 12, -6], [-9, 15.6, -2], [0, 17, 1], [9, 15.6, 3]],
]);
const limbR = u => .17 + (1 - u) ** 2.2, highR = u => .2 + .9 * (1 - u) ** 1.5;
/** The middle line of Mila's limb and how thick it is, u 0 (trunk) .. 1 (tip). */
export const createLimb = THREE => { const curve = new THREE.CatmullRomCurve3(LIMB.map(p => new THREE.Vector3(...p)), false, 'centripetal'); return { curve, radius: limbR, at: (u, target = new THREE.Vector3()) => curve.getPointAt(u, target) }; };
export const SPOTS = Object.freeze({ owl: [-10.75, 1.4, -4.95], squirrel: [-9.7, 8.3, -4.65], swing: [6, 13.3, -8.6], chime: [-10.6, 12.8, 9], blossoms: [10.6, 9.6, -5.8] });
// The limb keeps above y 7 where the camera's ring passes under it (it never rises above y 6.1).
/** What the camera must clear: the ground is far away, the trunk is not. */
export const orchardGround = (x, z) => (Math.hypot(x - TRUNK.x, z - TRUNK.z) < 4 ? 30 : FLOOR + 1);

export function createOrchard(THREE, scene, kit) {
  const { mesh, matte } = kit, object = addGroup(THREE, scene, 'Apple tree'), land = addGroup(THREE, scene, 'Orchard below', 0, FLOOR, 0), color = new THREE.Color();

  // Far below: meadow with a winding path, rows of little apple trees, then fence, trees and house.
  const greens = [0x55803a, 0x668e40, 0x48702f, 0x7a8c3c].map(hex => new THREE.Color(hex)), path = new THREE.Color(0xecc890), corners = [], colors = [], way = z => 9 * Math.sin(z * .07 + .5) + 4;
  for (let x = -90; x < 90; x += 5) for (let z = -90; z < 90; z += 5) if (Math.hypot(x + 2.5, z + 2.5) < 90) [[[x, z], [x, z + 5], [x + 5, z + 5]], [[x, z], [x + 5, z + 5], [x + 5, z]]].forEach((face, n) => { const seed = Math.abs((x + 90) * 37 + z + 90) + n; color.copy(greens[Math.floor(chance(seed) * 4)]); if (Math.sin(x * .17 + 2 * Math.sin(z * .09)) * Math.cos(z * .14 - x * .06) > .3) color.set([0x8a6240, 0x9a7048, 0x76523a][seed % 3]); color.lerp(path, Math.abs(x + 2.5 - way(z)) < 3.4 ? .85 : 0); for (const [px, pz] of face) { corners.push([px, 0, pz]); colors.push(color.r, color.g, color.b); } });
  const meadow = shapeOf(THREE, corners); meadow.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); mesh(meadow, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, 1, 1, 1, land).name = 'Meadow';
  createFar(THREE, land, kit);
  const rows = []; for (let x = -32; x <= 32; x += 8) for (let z = -32; z <= 32; z += 8) if (Math.hypot(x, z) < 37 && Math.abs(x - way(z)) > 4 && Math.hypot(x - TRUNK.x, z - TRUNK.z) > 6) rows.push([x + 1.6 * chance(x * 3 + z), z + 1.6 * chance(z * 5 + x), 5 + 2 * chance(x + z * 7)]);
  const stems = createInstances(THREE, land, 'Orchard trunks', new THREE.CylinderGeometry(.35, .5, 1, 6).translate(0, .5, 0), matte(0x94694c), rows.length), crowns = createInstances(THREE, land, 'Orchard crowns', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), rows.length * 3);
  rows.forEach(([x, z, h], i) => { stems.put(i, [x, 0, z], [1, h, 1]); [[0, 1.1, 0, 2.6], [-1.5, .85, .6, 1.8], [1.4, .9, -.6, 1.9]].forEach(([dx, up, dz, s], n) => { crowns.put(i * 3 + n, [x + dx, h * up, z + dz], [s, s * .8, s]); crowns.color(i * 3 + n, [0xffd4dc, 0xffe8e4, 0xb8cc74, 0xf8bccc][(i + n) % 4]); }); });

  // The old tree: trunk, limbs that grow thinner, leaves and blossoms.
  const bark = matte(0x8e664c), limb = createLimb(THREE), v = new THREE.Vector3();
  const wood = (curve, radius, steps) => { const shape = new THREE.TubeGeometry(curve, steps, 1, 9), at = shape.attributes.position; for (let i = 0; i <= steps; i++) { curve.getPointAt(i / steps, v); const r = radius(i / steps); for (let k = 0; k < 10; k++) { const n = i * 10 + k; at.setXYZ(n, v.x + (at.getX(n) - v.x) * r, v.y + (at.getY(n) - v.y) * r, v.z + (at.getZ(n) - v.z) * r); } } shape.computeVertexNormals(); return mesh(shape, bark, 0, 0, 0, 1, 1, 1, object); };
  mesh(new THREE.CylinderGeometry(TRUNK.r * .8, TRUNK.r, 22, 12), bark, TRUNK.x, 5, TRUNK.z, 1, 1, 1, object); mesh(new THREE.CylinderGeometry(TRUNK.r, TRUNK.r * 1.6, 18.2, 12), bark, TRUNK.x, -15, TRUNK.z, 1, 1, 1, object);
  wood(limb.curve, limbR, 46).name = 'Mila twig'; const higher = HIGHER.map(points => { const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), false, 'centripetal'); wood(curve, highR, 26); return curve; });
  mesh(kit.round, matte(0xd8b088), 4.82, 6.15, -.1, .06, .16, .16, object);
  const leafSpots = [], flowerSpots = [], clear = p => Math.hypot(p[0] - HEART[0], p[1] - HEART[1], p[2] - HEART[2]) > OPEN;
  higher.forEach((curve, n) => { for (let i = 0; i < 210; i++) { const seed = n * 1000 + i, u = .12 + .88 * chance(seed), out = highR(u) + 2.4 * chance(seed + 300), a = TAU * chance(seed + 500), b = TAU * chance(seed + 700); curve.getPointAt(u, v); const p = [v.x + out * Math.sin(a) * Math.cos(b), v.y + out * Math.sin(b) * .8, v.z + out * Math.cos(a) * Math.cos(b)]; if (clear(p) && Math.hypot(p[0] - SPOTS.blossoms[0], p[1] - SPOTS.blossoms[1] + 1, p[2] - SPOTS.blossoms[2]) > 4) (i % 5 ? leafSpots : flowerSpots).push([p, seed]); } });
  for (let i = 0; i < 34; i++) { limb.at(.12 + .3 * chance(i + 40), v); const a = TAU * chance(i + 60), p = [v.x + Math.sin(a) * 1.3, v.y + .5 + .7 * chance(i + 80), v.z + Math.cos(a) * 1.3]; if (Math.hypot(p[0] - HEART[0], p[2] - HEART[2]) > 9.4 && Math.hypot(p[0] - SPOTS.squirrel[0], p[2] - SPOTS.squirrel[2]) > 1.5) leafSpots.push([p, i + 5000]); }
  // A few leaves and flowers on the twig itself, where nobody walks.
  const near = [[3.7, 6.3, -.3, 9001], [4.5, 6.25, .25, 9002], [4.95, 6.2, -.2, 9003], [-1.9, 5.95, -.42, 9004], [2.2, 5.9, -.4, 9005]]; for (const [x, y, z, seed] of near) leafSpots.push([[x, y, z], seed]);
  const leaves = createInstances(THREE, object, 'Apple leaves', new THREE.IcosahedronGeometry(1, 1).scale(.42, .06, .72).translate(0, 0, .68), lambert(THREE, 0xffffff, { emissive: 0x182008 }), leafSpots.length), petals = createInstances(THREE, object, 'Apple blossoms', new THREE.IcosahedronGeometry(1, 0).scale(.26, .06, .3).translate(0, 0, .28), lambert(THREE, 0xffffff, { emissive: 0x3a2428 }), flowerSpots.length * 5), hearts = createInstances(THREE, object, 'Blossom hearts', new THREE.IcosahedronGeometry(.12, 0), matte(0xffd84a), flowerSpots.length);
  leafSpots.forEach(([p, seed], i) => leaves.color(i, [0x7cb04c, 0x98c458, 0x68a048, 0xb4cc60][seed % 4])); flowerSpots.forEach(([p, seed], i) => { hearts.put(i, p, 1.3); for (let n = 0; n < 5; n++) petals.color(i * 5 + n, (seed + n) % 3 ? 0xfff4f4 : 0xffc4d4); });
  flowerSpots.forEach(([p, seed], i) => { for (let n = 0; n < 5; n++) petals.put(i * 5 + n, p, 1.4, [-.3, n / 5 * TAU + seed, 0]); });
  const drift = createInstances(THREE, object, 'Falling petals', new THREE.IcosahedronGeometry(1, 0).scale(.13, .025, .17), lambert(THREE, 0xffd8e2, { emissive: 0x4a2a34 }), 34);

  // Spring becomes summer (`season` 0..1): petals go, apples grow and turn red.
  const apples = createInstances(THREE, object, 'Growing apples', new THREE.IcosahedronGeometry(.5, 1), lambert(THREE, 0xffffff), flowerSpots.length), young = new THREE.Color(0xa4d45a), ripe = new THREE.Color(0xf0483c), pinks = rows.flatMap((_, i) => [0, 1, 2].map(n => new THREE.Color([0xffd4dc, 0xffe8e4, 0xb8cc74, 0xf8bccc][(i + n) % 4]))), deep = [0x7cb050, 0x90c05c, 0x6ca048].map(hex => new THREE.Color(hex)); let shown = -1;
  function dress(k) {
    if (k === shown) return; shown = k;
    flowerSpots.forEach(([p, seed], i) => { const left = Math.max(.001, 1 - smooth(k * 2.4 - .7 * chance(seed + 21))), grown = smooth(k * 1.9 - .5 - .4 * chance(seed + 23)); hearts.put(i, p, 1.3 * left); for (let n = 0; n < 5; n++) petals.put(i * 5 + n, p, 1.4 * left, [-.3, n / 5 * TAU + seed, 0]); apples.put(i, [p[0], p[1] - .5 * grown, p[2]], Math.max(.001, grown)); apples.color(i, color.copy(young).lerp(ripe, smooth(k * 2 - 1) * (seed % 4 ? 1 : .35))); });
    pinks.forEach((pink, i) => crowns.color(i, color.copy(pink).lerp(deep[i % 3], smooth(k * 1.5)))); if (apples.mesh.instanceColor) apples.mesh.instanceColor.needsUpdate = true; crowns.mesh.instanceColor.needsUpdate = true;
  }

  let time = 0;
  const tree = { object, limb, season: 0,
    update(dt) {
      time += dt; dress(tree.season);
      leafSpots.forEach(([p, seed], i) => leaves.put(i, p, seed > 9000 ? .62 : 1 + .5 * chance(seed + 11), [.35 + .12 * Math.sin(time * 1.1 + seed), TAU * chance(seed + 13), .3 * chance(seed + 17)]));
      for (let i = 0; i < 34; i++) { const u = (time * (.045 + .02 * chance(i)) + chance(i + 20)) % 1, a = i * 2.39996, r = 9.4 + 9 * chance(i + 30); drift.put(i, [Math.sin(a) * r + 1.2 * Math.sin(time * .7 + i), 13 - 32 * u, Math.cos(a) * r + .8 * Math.cos(time * .6 + i)], smooth(u * 12) * smooth((1 - u) * 12) + .001, [time * .8 + i, i, time * .6]); }
    },
    reset() { time = tree.season = 0; tree.update(0); } };
  tree.reset();
  return tree;
}

/** Everybody who lives in the tree, each a tappable prop; `only` picks some of them by id. */
export function addTreeLife(THREE, all, kit, only) {
  const set = { prop: (id, ...rest) => (!only || only.includes(id) ? all.prop(id, ...rest) : null) };
  const { mesh, box, round, matte } = kit, eye = (parent, x, y, z, r) => { mesh(round, matte(0xffffff), x, y, z, r, r * 1.1, r * .6, parent); mesh(round, matte(0x241c28), x * .95, y, z + r * .42, r * .6, r * .78, r * .36, parent); mesh(round, matte(0xffffff), x * .8, y + r * .35, z + r * .72, r * .2, r * .22, r * .12, parent); };

  set.prop('owl', 'Owl', SPOTS.owl, 1.137, { y: .8, radius: 2 }, 'hoot', object => {
    mesh(new THREE.CylinderGeometry(1.75, 1.75, .3, 20).rotateX(Math.PI / 2), matte(0x3c2a24), 0, .7, -.05, 1, 1.12, 1, object); mesh(new THREE.TorusGeometry(1.75, .26, 7, 22), matte(0xa87c5c), 0, .7, .08, 1, 1.12, 1, object);
    const owl = addGroup(THREE, object, 'Owl body', 0, -.5, .25), head = addGroup(THREE, owl, 'Owl head', 0, 1.7, .1), brown = matte(0xa8785a), cream = matte(0xf8e4c4), wings = []; mesh(round, brown, 0, .5, 0, 1, 1.1, .7, owl); mesh(round, cream, 0, .4, .32, .7, .85, .46, owl); for (let i = 0; i < 6; i++) mesh(round, matte(0xd8a880), (i % 3 - 1) * .34, .75 - Math.floor(i / 3) * .42, .72, .11, .08, .06, owl);
    mesh(round, brown, 0, 0, 0, .98, .8, .72, head); const lids = [];
    for (const s of [-1, 1]) { mesh(round, cream, s * .4, .05, .42, .46, .48, .3, head); const open = addGroup(THREE, head, 'Owl eye', 0, .08, 0); eye(open, s * .37, 0, .68, .26); lids.push(open); mesh(new THREE.ConeGeometry(.2, .55, 5), brown, s * .62, .82, 0, 1, 1, 1, head).rotation.z = -s * .4; const wing = addGroup(THREE, owl, 'Owl wing', s * .85, 1, .05); mesh(round, matte(0x8c6048), s * .1, -.5, .1, .28, .72, .5, wing); wings.push({ wing, s }); }
    mesh(new THREE.ConeGeometry(.14, .34, 6).rotateX(2.2), matte(0xffb42e), 0, -.12, .78, 1, 1, 1, head);
    return (k, time, phase) => { for (const lid of lids) lid.scale.y = .12 + .88 * smooth(k * 2.5 + .35 * (1 + Math.sin(time * .7))); owl.position.y = -.5 + .04 * Math.sin(time * 1.2) + .3 * k; head.rotation.set(0, .3 * Math.sin(time * .5), .5 * k * Math.sin(phase * .4)); for (const { wing, s } of wings) wing.rotation.z = s * (.04 + .75 * k * (.5 + .5 * Math.sin(phase * .9))); };
  });

  set.prop('squirrel', 'Squirrel', SPOTS.squirrel, 1.25, { y: 1.2, radius: 1.7 }, 'nibble', object => {
    const red = matte(0xe07a3c), cream = matte(0xffe8cc), body = addGroup(THREE, object, 'Squirrel body'), tail = addGroup(THREE, body, 'Squirrel tail', 0, .4, -.55), head = addGroup(THREE, body, 'Squirrel head', 0, 1.75, .3), hands = addGroup(THREE, body, 'Squirrel hands', 0, 1.15, .62);
    mesh(round, red, 0, .8, 0, .62, .8, .6, body); mesh(round, cream, 0, .8, .26, .42, .62, .4, body); for (const [y, z, r] of [[.2, -.2, .3], [.7, -.45, .42], [1.3, -.5, .52], [1.9, -.3, .52], [2.3, .02, .36]]) mesh(round, matte(y > 1.5 ? 0xf09a58 : 0xe07a3c), 0, y, z, r * .8, r * 1.1, r, tail);
    mesh(round, red, 0, 0, 0, .5, .45, .48, head); mesh(round, cream, 0, -.12, .3, .28, .2, .24, head); mesh(round, matte(0x4a2a24), 0, -.02, .53, .08, .06, .06, head); for (const s of [-1, 1]) { eye(head, s * .24, .1, .38, .13); mesh(new THREE.ConeGeometry(.15, .46, 5), red, s * .3, .5, -.04, 1, 1, .7, head); mesh(round, red, s * .4, .2, .3, .24, .2, .42, body); mesh(round, red, s * .24, 0, -.1, .13, .13, .26, hands); }
    mesh(round, matte(0xb07840), 0, .06, .16, .22, .26, .22, hands); mesh(round, matte(0x7a5030), 0, .22, .16, .24, .12, .24, hands);
    return (k, time, phase) => { body.position.y = .5 * k * Math.sin(phase * .5) ** 2; tail.rotation.x = .08 * Math.sin(time * 1.4) + .22 * k * Math.sin(phase * .7); head.rotation.set(.06 * Math.sin(time * 2.6) + .1 * k * Math.sin(phase), .3 * Math.sin(time * .6), 0); hands.position.y = 1.15 + .03 * Math.sin(time * 5) + .2 * k * Math.sin(phase * .5) ** 2; };
  });

  set.prop('swing', 'Swing', SPOTS.swing, .25, { y: -10, radius: 2.4 }, 'creak', object => {
    const ride = addGroup(THREE, object, 'Swing ropes'); for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(.08, .08, 10.6, 5), matte(0xf0d8a4), s * 1.3, -5.3, 0, 1, 1, 1, ride); mesh(round, matte(0xc89a5c), s * 1.3, -10.75, 0, .17, .2, .17, ride); } mesh(box, matte(0xf0645a), 0, -10.6, 0, 3.2, .22, 1.2, ride);
    const bear = addGroup(THREE, ride, 'Teddy', 0, -10.4, 0), fur = matte(0xc88a54), pale = matte(0xf0cc9c); mesh(round, fur, 0, .75, 0, .62, .7, .52, bear); mesh(round, pale, 0, .7, .28, .4, .46, .3, bear); mesh(round, fur, 0, 1.75, .04, .58, .54, .52, bear); mesh(round, pale, 0, 1.6, .46, .24, .19, .18, bear); mesh(round, matte(0x3a2420), 0, 1.68, .62, .09, .07, .06, bear); for (const s of [-1, 1]) { eye(bear, s * .22, 1.86, .46, .09); mesh(round, fur, s * .42, 2.2, 0, .2, .2, .12, bear); mesh(round, fur, s * .68, .95, .15, .44, .17, .18, bear); mesh(round, fur, s * .34, .24, .55, .2, .2, .46, bear); }
    return (k, time, phase) => { ride.rotation.x = .07 * Math.sin(time * .9) + .3 * k * Math.sin(phase * .32); };
  });

  set.prop('chime', 'Wind chime', SPOTS.chime, 2.3, { y: -4.6, radius: 2.4 }, 'chime', object => {
    const chime = addGroup(THREE, object, 'Chime body'); mesh(new THREE.CylinderGeometry(.04, .04, 2.6, 5), matte(0xf0e4cc), 0, -1.3, 0, 1, 1, 1, chime); mesh(new THREE.CylinderGeometry(1.3, 1.3, .22, 16), matte(0xd8a05c), 0, -2.6, 0, 1, 1, 1, chime);
    const pipes = Array.from({ length: 6 }, (_, i) => { const a = i / 6 * TAU, long = 2.2 + .4 * i, pipe = addGroup(THREE, chime, 'Chime pipe', Math.sin(a), -2.7, Math.cos(a)); mesh(new THREE.CylinderGeometry(.17, .17, long, 9), matte([0xff8a9a, 0xffb45a, 0xffe06a, 0x8ad48a, 0x7ac4f0, 0xb49af0][i]), 0, -.3 - long / 2, 0, 1, 1, 1, pipe); mesh(box, matte(0xf0e4cc), 0, -.15, 0, .04, .4, .04, pipe); return { pipe, i }; }), heart = addGroup(THREE, chime, 'Chime heart', 0, -2.7, 0); mesh(box, matte(0xf0e4cc), 0, -2, 0, .05, 4, .05, heart); for (const s of [-1, 1]) mesh(round, matte(0xff6a7a), s * .22, -3.9, 0, .34, .34, .16, heart); mesh(new THREE.ConeGeometry(.5, .7, 8).rotateX(Math.PI), matte(0xff6a7a), 0, -4.35, 0, 1, 1, .32, heart);
    return (k, time, phase) => { chime.rotation.z = .03 * Math.sin(time * .8); for (const { pipe, i } of pipes) pipe.rotation.set(.04 * Math.sin(time * 1.1 + i) + .16 * k * Math.sin(phase * .8 + i), 0, .04 * Math.sin(time * .9 + i * 2) + .16 * k * Math.sin(phase * .7 + i * 2)); heart.rotation.z = .06 * Math.sin(time) + .2 * k * Math.sin(phase * .6); };
  });

  set.prop('blossoms', 'Big blossoms', SPOTS.blossoms, -.9, { y: -1.4, radius: 2.8 }, 'bells', object => {
    const flowers = [[0, -1.2, .5, 1.5], [-1.9, -.3, .1, 1.15], [1.7, -.7, 0, 1.2], [-.7, -3, .4, 1.1]].map(([x, y, z, s], i) => { const one = addGroup(THREE, object, 'Big blossom', x, y, z); for (let n = 0; n < 5; n++) { const a = n / 5 * TAU; mesh(round, matte(n % 2 ? 0xffe4ea : 0xffc8d8), Math.sin(a) * s * .62, Math.cos(a) * s * .62, 0, s * .4, s * .5, s * .1, one).rotation.z = -a; } mesh(round, matte(0xffd84a), 0, 0, .1, s * .28, s * .28, s * .16, one); mesh(round, matte(0x7cb04c), 0, 0, -.25, s * .3, s * .3, s * .3, one); return { one, i }; }); mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, .4, 0], [-.3, -.6, -.2], [-.5, -1.8, -.1], [-.7, -3, .1]].map(p => new THREE.Vector3(...p))), 10, .09, 5), matte(0x8e664c), 0, 0, 0, 1, 1, 1, object); for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.08, .08, 2, 5).rotateZ(Math.PI / 2 - s * .25), matte(0x8e664c), s * .9, -.4, -.15, 1, 1, 1, object);
    return (k, time, phase) => { for (const { one, i } of flowers) { one.rotation.set(.08 * Math.sin(time * .9 + i), .1 * Math.sin(time * .7 + i), .5 * k * Math.sin(phase * .4 + i)); one.scale.setScalar(1 + .02 * Math.sin(time * 1.4 + i) + .14 * k * Math.sin(phase * .7 + i) ** 2); } };
  });

  set.prop('ladybird', 'Ladybird', [-5.4, 2.2, -8.4], .5, { y: 0, radius: 1 }, 'buzz', object => {
    const bug = addGroup(THREE, object, 'Ladybird body'), dark = matte(0x33262c), wings = []; mesh(round, dark, 0, 0, 0, .46, .34, .54, bug); mesh(round, dark, 0, .04, .55, .32, .28, .24, bug); for (const s of [-1, 1]) { eye(bug, s * .15, .1, .72, .1); mesh(new THREE.CylinderGeometry(.018, .018, .36, 4), dark, s * .14, .4, .66, 1, 1, 1, bug).rotation.z = -s * .4; const shell = addGroup(THREE, bug, 'Ladybird shell', s * .06, .2, .3); mesh(round, matte(0xf04a3c), s * .24, .02, -.36, .3, .16, .52, shell); for (const [x, z] of [[.2, -.2], [.32, -.5], [.14, -.7]]) mesh(round, dark, s * x, .15, z, .08, .05, .08, shell); shell.rotation.set(.35, s * .75, 0); const wing = addGroup(THREE, bug, 'Ladybird wing', s * .1, .16, 0); mesh(round, lambert(THREE, 0xf4fbff, { emissive: 0x5a6068 }), s * .5, 0, -.15, .5, .02, .22, wing); wings.push({ wing, s }); }
    return (k, time, phase) => { bug.position.set(.5 * Math.sin(time * .6), .3 * Math.sin(time * .9) + .6 * k * Math.sin(phase * .5) ** 2, .4 * Math.sin(time * .43)); bug.rotation.set(-.2, .4 * Math.sin(time * .5), .3 * k * Math.sin(phase * .6)); for (const { wing, s } of wings) wing.rotation.z = s * (.3 + .3 * Math.sin(time * 18)); };
  });
}
