import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';

// The college garden on a clear night: a stone wall with lit windows, Isaac's work table,
// a lantern, a sleeping cat, a sundial and a sky full of stars.
export const GARDEN = Object.freeze({
  globe: Object.freeze([3.6, -2.4]), easel: Object.freeze([-4.6, -.4]), table: Object.freeze([-2.2, -.5]), cat: Object.freeze([3.2, .9]), sundial: Object.freeze([-4, 2]), lantern: Object.freeze([-3.6, -2.2]), wall: -7,
});
const R = GARDEN;

/** What the camera must clear at (x, z). */
export function gardenGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (z < R.wall + 1) return 5.5;
  if (near(R.table, 1.1)) return 1.6;
  if (near(R.lantern, .6)) return 2.8;
  if (near(R.globe, .8)) return 2.2;
  if (near(R.easel, .8)) return 2.1;
  if (near(R.sundial, .7)) return 1.4;
  return near(R.cat, .7) ? .9 : 0;
}

export function createGarden(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n);
  const stone = [matte(0xb4a488), matte(0xa4947a), matte(0xc4b498)], wood = matte(0x8a5a34), dark = matte(0x4e3424), leaf = [matte(0x3f6a48), matte(0x4c7a50)], brass = lambert(THREE, 0xe6b440, { emissive: 0x3a2400 });

  // The night sky.
  const radius = 90, geometry = new THREE.SphereGeometry(radius, 24, 18), at = geometry.attributes.position, colors = [];
  const low = new THREE.Color(0x46589a), high = new THREE.Color(0x0e1436), c = new THREE.Color();
  for (let i = 0; i < at.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, at.getY(i) / radius / .3))); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Night sky'; dome.renderOrder = -2; scene.add(dome);
  const stars = createInstances(THREE, scene, 'Stars', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff6cc, fog: false }), 160);
  const twinkle = time => { for (let i = 0; i < 160; i++) { const a = hash2(i, 1) * TAU, h = .08 + 1.2 * hash2(i, 2), r = 80; stars.put(i, [Math.sin(a) * r * Math.cos(h), r * Math.sin(h), Math.cos(a) * r * Math.cos(h)], (.15 + .25 * hash2(i, 3)) * (.8 + .2 * Math.sin(time * 2 + i))); } };
  twinkle(0);

  scene.add(createPatternGround(THREE, { size: 100, segments: 110, jitter: .2, name: 'Garden ground',
    tint: (x, z, h) => Math.hypot(x, z * 1.2) < 2.6 ? pickTone([0xa89a80, 0x9a8c74, 0xb4a68a], h) : pickTone([0x4c7a4a, 0x548450, 0x447044], waves(x, z) * .5 + h * .5) }));
  // The college wall behind, with warm windows, a door and ivy.
  mesh(box, stone[0], 0, 2.4, R.wall, 22, 4.8, .8); mesh(box, stone[2], 0, 4.9, R.wall, 22.2, .22, 1);
  for (let i = 0; i <= 22; i++) mesh(box, stone[1], -11 + i, 5.15, R.wall + .1, .5, .32, .6);
  const glow = matte(0xffd070, { emissive: 0xa87020 });
  for (const x of [-8.4, -5.6, -2.8, 2.8, 8.4]) { mesh(box, stone[2], x, 2.6, R.wall + .42, 1.1, 1.5, .08); mesh(box, glow, x, 2.6, R.wall + .47, .82, 1.22, .04); mesh(box, dark, x, 2.6, R.wall + .5, .05, 1.22, .02); mesh(box, dark, x, 2.6, R.wall + .5, .82, .05, .02); }
  mesh(box, dark, 5.6, 1.2, R.wall + .42, 1.3, 2.4, .1); mesh(new THREE.TorusGeometry(.68, .09, 6, 20, Math.PI), stone[2], 5.6, 2.4, R.wall + .46);
  for (let i = 0; i < 180; i++) { const x = -10 + hash2(i, 4) * 7 + (i % 3 === 0 ? 14 : 0), y = .2 + hash2(i, 5) * 3.4 * hash2(i, 6); mesh(round, leaf[i % 2], x, y, R.wall + .46, .22, .18, .1); }
  // Hedges, grass tufts and night flowers.
  for (let i = 0; i < 70; i++) { const a = -1.5 + i / 70 * 3, r = 10.5 + hash2(i, 5); mesh(round, leaf[i % 2], Math.sin(a) * r, .45, Math.cos(a) * r, .8, .65, .8); }
  for (let i = 0; i < 130; i++) { const a = hash2(i, 13) * TAU, r = 3.2 + 7 * hash2(i, 14), x = Math.sin(a) * r, z = Math.cos(a) * r; if (z < R.wall + .8 || gardenGround(x, z)) continue; for (const lean of [-.35, .35]) mesh(new THREE.ConeGeometry(.035, .28, 3), leaf[i % 2], x + lean * .2, .13, z).rotation.z = lean; if (i % 3 === 0) mesh(round, matte(i % 2 ? 0xd8d0f8 : 0xf4ecc8), x + .12, .24, z, .05, .035, .05); }
  // The work table with his tools.
  const [tx, tz] = R.table;
  mesh(box, wood, tx, .86, tz, 1.5, .1, .85); for (const dx of [-.65, .65]) for (const dz of [-.32, .32]) mesh(box, dark, tx + dx, .41, tz + dz, .1, .82, .1);
  for (let i = 0; i < 3; i++) mesh(drum(.025, .025, .34, 6), dark, tx - .5 + i * .12, .94, tz + .15).rotation.z = Math.PI / 2 - .3 * i;
  mesh(drum(.17, .17, .025, 20), brass, tx + .45, .93, tz - .15); mesh(box, matte(0xfaf0dc), tx - .15, .92, tz - .22, .45, .01, .32).rotation.y = .2;

  prop('lantern', 'Garden lantern', R.lantern, 0, { y: 2.2, radius: .7 }, 'candle', object => {
    mesh(drum(.07, .11, 2.1, 8), dark, 0, 1.05, 0, 1, 1, 1, object); const flame = addGroup(THREE, object, 'Lantern flame', 0, 2.3, 0); mesh(round, matte(0xffd060, { emissive: 0xd08020 }), 0, 0, 0, .11, .17, .11, flame);
    for (const x of [-.18, .18]) for (const z of [-.18, .18]) mesh(box, dark, x, 2.32, z, .035, .45, .035, object); mesh(new THREE.ConeGeometry(.34, .28, 4), dark, 0, 2.68, 0, 1, 1, 1, object).rotation.y = Math.PI / 4; mesh(box, dark, 0, 2.08, 0, .42, .05, .42, object);
    return (amount, time) => flame.scale.set(1 + .5 * amount, 1 + .5 * amount + .09 * Math.sin(time * 8), 1 + .5 * amount);
  });
  prop('cat', 'College cat', R.cat, -.7, { y: .35, radius: .7 }, 'purr', object => {
    const body = addGroup(THREE, object, 'Cat body'), fur = matte(0xd88a48), pale = matte(0xf4e0c0), black = matte(0x241c1c);
    mesh(round, fur, 0, .24, 0, .36, .24, .27, body); const head = addGroup(THREE, body, 'Cat head', .32, .38, .06);
    mesh(round, fur, 0, 0, 0, .18, .16, .17, head); mesh(round, pale, .13, -.05, 0, .08, .06, .1, head); for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(.065, .13, 4), fur, 0, .17, s * .09, 1, 1, 1, head); mesh(box, black, .165, .035, s * .065, .012, .014, .06, head); }
    const tail = addGroup(THREE, body, 'Cat tail', -.3, .14, 0); for (let i = 0; i < 7; i++) mesh(round, i === 6 ? pale : fur, -.02 + .07 * i, 0, .2 + .09 * Math.sin(i * .5), .07, .065, .07, tail);
    return (amount, time, phase) => { head.position.y = .38 + .14 * amount; head.rotation.y = .35 * amount * Math.sin(phase * .4); tail.rotation.y = .12 * Math.sin(time * 1.4) + .35 * amount * Math.sin(phase * .6); body.scale.y = 1 + .03 * Math.sin(time * 2); };
  });
  prop('sundial', 'Sundial', R.sundial, .4, { y: 1, radius: .7 }, 'sundial', object => {
    mesh(drum(.22, .3, .9, 8), stone[0], 0, .45, 0, 1, 1, 1, object); const face = addGroup(THREE, object, 'Dial', 0, .96, 0); mesh(drum(.42, .42, .08, 18), stone[2], 0, 0, 0, 1, 1, 1, face); mesh(box, brass, 0, .18, 0, .035, .32, .34, face).rotation.x = .5;
    let turn = 0, last = 0;
    return (amount, time) => { const dt = Math.max(0, Math.min(.1, time - last)); last = time; turn += dt * 2.5 * amount; face.rotation.y = turn; };
  });

  prop('armillary', 'Star globe', R.globe, 0, { y: 1.5, radius: .8 }, 'spinner', object => {
    mesh(drum(.12, .34, .9, 8), dark, 0, .45, 0, 1, 1, 1, object);
    const rings = addGroup(THREE, object, 'Star globe rings', 0, 1.5, 0);
    for (const [rx, rz] of [[0, 0], [Math.PI / 2, 0], [Math.PI / 2, Math.PI / 3], [.4, -.6]]) mesh(new THREE.TorusGeometry(.6, .025, 5, 32), brass, 0, 0, 0, 1, 1, 1, rings).rotation.set(rx, 0, rz);
    mesh(new THREE.IcosahedronGeometry(.18, 1), matte(0x5a9ae0, { emissive: 0x183060 }), 0, 0, 0, 1, 1, 1, rings);
    let turn = 0, last = 0;
    return (amount, time) => { const dt = Math.max(0, Math.min(.1, time - last)); last = time; turn += dt * (.2 + 2.5 * amount); rings.rotation.y = turn; };
  });
  prop('owl', 'Night owl', [-4.3, R.wall + .2], 0, { y: 5.7, radius: .7 }, 'hoot', object => {
    const owl = addGroup(THREE, object, 'Owl', 0, 5.3, 0), brown = matte(0x8a6448, { emissive: 0x201408 }), pale = matte(0xe8d4b0, { emissive: 0x302818 });
    mesh(round, brown, 0, .32, 0, .3, .4, .26, owl); mesh(round, pale, 0, .24, .2, .18, .26, .1, owl);
    const head = addGroup(THREE, owl, 'Owl head', 0, .78, .02); mesh(round, brown, 0, 0, 0, .27, .23, .23, head);
    for (const s of [-1, 1]) { mesh(round, pale, s * .1, .02, .19, .1, .11, .06, head); mesh(round, matte(0xffc830, { emissive: 0x906000 }), s * .1, .02, .25, .05, .05, .03, head); mesh(new THREE.ConeGeometry(.06, .14, 4), brown, s * .17, .22, 0, 1, 1, 1, head); }
    mesh(new THREE.ConeGeometry(.035, .1, 4), matte(0xe89a30), 0, -.05, .25, 1, 1, 1, head).rotation.x = Math.PI;
    const wings = [-1, 1].map(s => { const wing = addGroup(THREE, owl, 'Owl wing', s * .26, .52, 0); mesh(round, brown, s * .04, -.2, 0, .1, .28, .18, wing); return { wing, s }; });
    return (amount, time, phase) => { head.rotation.y = .5 * Math.sin(time * .6) * (1 - amount); head.position.y = .78 + .05 * amount; for (const { wing, s } of wings) wing.rotation.z = s * amount * (.9 + .4 * Math.sin(phase)); };
  });
  // His star chart on an easel, books, pots, and lanterns strung along the wall.
  const [ex, ez] = R.easel, paper = matte(0x24346a, { emissive: 0x101a40 }), chalk = matte(0xfff6cc, { emissive: 0x807850 });
  const chart = addGroup(THREE, scene, 'Star chart', ex, 0, ez, .7);
  for (const dx of [-.5, .5]) mesh(box, dark, dx, .85, 0, .08, 1.75, .08, chart).rotation.z = dx * .12; mesh(box, dark, 0, .7, -.3, .08, 1.5, .08, chart).rotation.x = .4;
  mesh(box, wood, 0, 1.4, .05, 1.2, .9, .05, chart); mesh(box, paper, 0, 1.4, .09, 1.08, .78, .02, chart);
  for (let i = 0; i < 14; i++) mesh(new THREE.OctahedronGeometry(1, 0), chalk, -.46 + .92 * hash2(i, 31), 1.08 + .64 * hash2(i, 32), .11, .03, .03, .01, chart);
  for (const r of [.14, .27]) mesh(new THREE.TorusGeometry(r, .008, 4, 28), chalk, .05, 1.4, .11, 1, 1, 1, chart);
  for (let i = 0; i < 4; i++) mesh(box, matte([0xa84438, 0x386890, 0x4a7a48, 0x8a5a9a][i]), tx + 1.05, .08 + i * .13, tz + .5, .5 - i * .04, .12, .36).rotation.y = i * .3 - .4;
  for (const [px, pz] of [[2.6, -3], [-3, -4.4], [4.8, -.6], [1.4, -4.8]]) { mesh(drum(.26, .18, .4, 9), matte(0xb8603c), px, .2, pz); for (let i = 0; i < 6; i++) mesh(round, leaf[i % 2], px + .16 * Math.cos(i), .52 + .1 * (i % 3), pz + .16 * Math.sin(i), .18, .2, .18); mesh(round, matte(0xf4ecc8, { emissive: 0x403820 }), px, .88, pz + .05, .08, .06, .08); }
  const bulbs = [0xffd060, 0xff9060, 0x90d0ff, 0xc0f090].map(tint => matte(tint, { emissive: new THREE.Color(tint).multiplyScalar(.55).getHex() }));
  for (let i = 0; i <= 40; i++) { const x = -10 + i * .5, y = 4.55 - .42 * Math.abs(Math.sin(i * Math.PI / 8)); mesh(box, dark, x, y + .1, R.wall + .62, .5, .02, .02).rotation.z = -.3 * Math.cos(i * Math.PI / 8) * Math.sign(Math.sin(i * Math.PI / 8) || 1); if (i % 2) mesh(round, bulbs[(i >> 1) % 4], x, y - .05, R.wall + .62, .11, .15, .11); }
  // An old observing tower behind the wall and a thin moon.
  mesh(drum(2, 2.3, 8, 14), stone[1], -15, 4, -13); mesh(new THREE.SphereGeometry(2.15, 18, 10, 0, TAU, 0, Math.PI / 2), matte(0x5a7a8a, { emissive: 0x101c28 }), -15, 8, -13); mesh(box, dark, -14.2, 9.2, -11.5, .5, 1.6, .5).rotation.x = .7;
  for (const y of [3, 6]) mesh(box, glow, -14.1, y, -10.95, .6, .9, .1);
  const crescent = new THREE.Shape(); crescent.absarc(0, 0, 2.2, -Math.PI / 2, Math.PI / 2, false); crescent.absellipse(0, 0, 1.2, 2.2, Math.PI / 2, -Math.PI / 2, true);
  const moon = mesh(new THREE.ShapeGeometry(crescent, 24), new THREE.MeshBasicMaterial({ color: 0xfff0c0, fog: false, side: THREE.DoubleSide }), -24, 25, -50); moon.rotation.z = .5;
  const flies = createInstances(THREE, scene, 'Fireflies', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xe8ff80, fog: false }), 36);
  const drift = time => { for (let i = 0; i < 36; i++) { const a = hash2(i, 41) * TAU + .12 * Math.sin(time * .5 + i), r = 3.4 + 5 * hash2(i, 42); flies.put(i, [Math.sin(a) * r, .5 + 2 * hash2(i, 43) + .25 * Math.sin(time + i), Math.cos(a) * r], .025 + .015 * Math.sin(time * 3 + i)); } };
  drift(0);

  // The stars he knows by name, joined by fine lines, all round the sky.
  const spark = new THREE.MeshBasicMaterial({ color: 0xfffbe0, fog: false }), thread = new THREE.MeshBasicMaterial({ color: 0x8fb0f0, fog: false, transparent: true, opacity: .7 });
  const along = new THREE.Vector3(1, 0, 0), sky = addGroup(THREE, scene, 'Constellations');
  for (const [name, azimuth, elevation, points, lines] of [
    ['Orion', 3.14, .56, [[-4, 7], [4, 6], [-1.5, 0], [0, .4], [1.5, .8], [-3, -7], [5, -6]], [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [0, 1]]],
    ['Big Dipper', 2.45, .62, [[-9, 2], [-5, 3], [-2, 1.5], [1, 0], [2, -3.5], [7, -3], [7.5, 1]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]]],
    ['Cassiopeia', 3.85, .66, [[-7, 2], [-3.5, -2], [0, 1], [3.5, -2.5], [7, 2.5]], [[0, 1], [1, 2], [2, 3], [3, 4]]],
    ['Cygnus', 1.3, .6, [[0, 7], [0, 2], [0, -7], [-6, 1], [6, 3]], [[0, 1], [1, 2], [3, 1], [1, 4]]],
    ['Leo', 5.1, .56, [[-7, -2], [-2, -1], [5, -2], [6, 2], [3, 4], [1, 2], [-2, 2]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0]]],
    ['Scorpius', .1, .55, [[5, 6], [3, 3], [1, 2], [0, -1], [-1, -4], [-4, -5], [-6, -3], [-5, -1]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]]],
  ]) {
    const figure = addGroup(THREE, sky, name, Math.sin(azimuth) * 78 * Math.cos(elevation), 78 * Math.sin(elevation), Math.cos(azimuth) * 78 * Math.cos(elevation));
    figure.lookAt(0, 0, 0);
    for (const [x, y] of points) mesh(new THREE.OctahedronGeometry(1, 0), spark, x, y, 0, .55, .55, .55, figure);
    for (const [a, b] of lines) { const [ax, ay] = points[a], [bx, by] = points[b], dx = bx - ax, dy = by - ay; mesh(box, thread, (ax + bx) / 2, (ay + by) / 2, 0, Math.hypot(dx, dy), .09, .09, figure).quaternion.setFromUnitVectors(along, new THREE.Vector3(dx, dy, 0).normalize()); }
  }
  // Nothing of the lawn is left bare: flower beds, bushes, stepping stones, mushrooms, a
  // bench, a little pond and a ring of trees beyond the hedge.
  const petals = [0xf4ecc8, 0xd8a0e8, 0x90c0ff, 0xffa0a0, 0xffd860].map(tint => matte(tint, { emissive: new THREE.Color(tint).multiplyScalar(.3).getHex() }));
  const clear = (x, z) => z > R.wall + 1 && !gardenGround(x, z) && Math.hypot(x + .5, z - .3) > 3;
  for (let i = 0; i < 46; i++) {
    const a = i * 2.4, r = 4 + 9.5 * ((i * .618) % 1), x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (!clear(x, z)) continue;
    if (i % 3 === 0) { mesh(round, leaf[i % 2], x, .28, z, .55, .4, .5); for (let j = 0; j < 5; j++) mesh(round, petals[(i + j) % 5], x + .4 * Math.cos(j * 1.26), .55, z + .4 * Math.sin(j * 1.26), .08, .06, .08); }
    else if (i % 3 === 1) for (let j = 0; j < 9; j++) { const bx = x + .55 * Math.cos(j * 2.4) * (j / 9), bz = z + .55 * Math.sin(j * 2.4) * (j / 9); mesh(box, leaf[j % 2], bx, .12, bz, .03, .24, .03); mesh(round, petals[(i + j) % 5], bx, .27, bz, .09, .06, .09); }
    else for (const [dx, s] of [[0, 1], [.28, .65], [-.2, .5]]) { mesh(drum(.05, .07, .22, 6), matte(0xf0e8d0), x + dx, .11 * s, z + dx * .5, s, s, s); mesh(round, matte(0xd8604a), x + dx, .25 * s, z + dx * .5, .17 * s, .1 * s, .17 * s); }
  }
  for (let i = 0; i < 9; i++) mesh(drum(.34, .38, .05, 9), stone[i % 3], 1.4 + i * .55 + .2 * (i % 2), .03, 2.6 + i * .8);
  mesh(drum(1.7, 1.8, .06, 26), matte(0x3a5a9a, { emissive: 0x10205a }), -6.4, .04, 5.4);
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; mesh(round, stone[i % 3], -6.4 + Math.sin(a) * 1.8, .1, 5.4 + Math.cos(a) * 1.8, .28, .16, .28); }
  for (const [dx, dz] of [[-.5, .3], [.6, -.4], [.1, .8]]) mesh(drum(.26, .26, .03, 12), leaf[1], -6.4 + dx, .09, 5.4 + dz);
  mesh(box, wood, 6.4, .5, 4, .8, .12, 2.2); mesh(box, wood, 6.8, .95, 4, .12, .6, 2.2); for (const dz of [-.9, .9]) mesh(box, dark, 6.4, .25, 4 + dz, .7, .5, .14);
  // A thick wood all round, with tall pines, so no bare meadow shows beyond the hedge.
  const needles = [matte(0x2f5a44), matte(0x386a4c)];
  for (const [ring, [count, near]] of [[46, 12.6], [54, 16], [64, 20.5], [70, 26]].entries()) {
    for (let i = 0; i < count; i++) {
      const a = (i + .5 * (ring % 2) + .3 * hash2(i, ring + 51)) / count * TAU, r = near + 2.4 * hash2(i, ring + 61), x = Math.sin(a) * r, z = Math.cos(a) * r, s = .9 + .5 * hash2(i, ring + 71) + .12 * ring;
      if (z < R.wall - .8 && z > R.wall - 3) continue;
      if ((i + ring) % 3 === 0) { // a tall pine
        mesh(drum(.12, .18, 1, 6), dark, x, .5 * s, z, s, s, s);
        for (const [y, w, h] of [[1.7, 1.25, 2], [2.8, .98, 1.8], [3.85, .68, 1.5]]) mesh(new THREE.ConeGeometry(w, h, 8), needles[i % 2], x, y * s, z, s, s, s);
      } else {
        mesh(drum(.16, .24, 1.4, 6), dark, x, .7 * s, z, s, s, s);
        for (const [dx, dy, k] of [[0, 2, 1.3], [.7, 1.4, .95], [-.7, 1.5, .9]]) mesh(round, leaf[(i + ring) % 2], x + dx * s, dy * s, z, k * s, k * s * .95, k * s);
      }
    }
  }

  let time = 0;
  return { targets: props.targets, update(dt) { time += dt; props.update(dt); twinkle(time); drift(time); }, reset() { time = 0; props.reset(); twinkle(0); drift(0); } };
}
