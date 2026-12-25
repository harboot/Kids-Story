import { TAU, chance, createInstances, lambert, shapeOf } from './props.js';

// Wild plants and mountains for every place outdoors. `groundAt(x, z)` is the height of the
// land, `freeAt(x, z, gap)` whether something that wide may grow there, and plants nearer to
// the middle than `clear` stay small, because the camera turns above them.

/** A branch through `points`, from `thick` at its start to `thin` at its end. */
export function limbShape(THREE, points, thick, thin) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), shape = new THREE.TubeGeometry(curve, 14, 1, 8), at = shape.attributes.position, center = new THREE.Vector3();
  for (let i = 0; i <= 14; i++) { curve.getPointAt(i / 14, center); const r = thick + (thin - thick) * i / 14; for (let k = 0; k <= 8; k++) { const n = i * 9 + k; at.setXYZ(n, center.x + (at.getX(n) - center.x) * r, center.y + (at.getY(n) - center.y) * r, center.z + (at.getZ(n) - center.z) * r); } }
  shape.computeVertexNormals(); return shape;
}

/** Mountains all round, in one mesh: forest at their feet, blue rock, and snow on top. */
export function addMountains(THREE, land, { mesh }) {
  const corners = [], colors = [], color = new THREE.Color(), forest = [0x4f8f58, 0x5f9c66], rock = [0x7488b4, 0x8698c0, 0x687ca8], snow = [0xffffff, 0xe8f2ff], SIDES = 11, LEVELS = [0, .2, .42, .62, .8, 1];
  const peaks = Array.from({ length: 17 }, (_, i) => { const a = i / 17 * TAU + .16 * (chance(i + 11) - .5), r = 74 + 8 * chance(i + 31); return [Math.sin(a) * r, Math.cos(a) * r, 19 + 6 * chance(i + 51), 27 + 17 * chance(i + 71), i]; });
  for (const [x, z, wide, high, n] of peaks) {
    const at = (side, level) => { const s = side % SIDES, u = LEVELS[level], a = s / SIDES * TAU + n + .12 * level, r = level === 5 ? 0 : wide * (1 - u) ** .85 * (.8 + .28 * chance(n * 91 + s * 7) + .1 * chance(n * 91 + s * 7 + level * 3)); return [x + Math.sin(a) * r, 2 + high * u * (level && level < 5 ? .93 + .14 * chance(n * 53 + s * 5 + level) : 1), z + Math.cos(a) * r]; };
    for (let level = 0; level < 5; level++) for (let s = 0; s < SIDES; s++) for (const [k, face] of [[at(s, level), at(s + 1, level), at(s + 1, level + 1)], [at(s, level), at(s + 1, level + 1), at(s, level + 1)]].entries()) {
      if (level === 4 && k === 0) continue; // the top has one triangle a side
      const shade = chance(n * 37 + s * 3 + level), list = level < 1 ? forest : level < 3 || (level === 3 && shade < .45) ? rock : snow; color.set(list[Math.floor(shade * list.length)]);
      const points = level === 4 ? [at(s, 4), at(s + 1, 4), at(s, 5)] : face; for (const point of points) { corners.push(point); colors.push(color.r, color.g, color.b); }
    }
  }
  const shape = shapeOf(THREE, corners); shape.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  mesh(shape, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, 1, 1, 1, land).name = 'Mountains';
}

/** Bushes, some with berries or blossom: low ones in the middle, big ones further out. */
export function addBushes(THREE, land, { groundAt, freeAt, clear }) {
  const bushes = []; for (let i = 0; i < 260 && bushes.length < 120; i++) { const r = 3 + 35 * Math.sqrt(chance(i + 3000)), a = i * 2.39996 + 1.3, x = Math.sin(a) * r, z = Math.cos(a) * r, s = r < clear ? .55 + .3 * chance(i + 3300) : 1 + 1.1 * chance(i + 3300); if (freeAt(x, z, s)) bushes.push([x, z, s, i]); }
  const bush = createInstances(THREE, land, 'Bushes', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), bushes.length * 4), berries = createInstances(THREE, land, 'Bush berries', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffffff), bushes.length * 9);
  bushes.forEach(([x, z, s, n], i) => {
    const y = groundAt(x, z), tint = [0xff5a6a, 0xffffff, 0xffa0cc, 0xffd84a, 0x8a7cf0][n % 5];
    [[0, .55, 0, 1], [-.8, .4, .2, .7], [.75, .42, -.2, .75], [.1, .38, .75, .7]].forEach(([dx, up, dz, r], k) => { bush.put(i * 4 + k, [x + dx * s, y + up * s, z + dz * s], [r * s, r * s * .85, r * s], [0, n + k, 0]); bush.color(i * 4 + k, [0x3f8c42, 0x57a347, 0x2f7a40, 0x72b550][(n + k) % 4]); });
    for (let k = 0; k < 9; k++) { const a = k * 2.39996 + n, up = .35 + .6 * chance(n * 11 + k), side = Math.sqrt(1 - up * up); berries.put(i * 9 + k, [x + Math.sin(a) * side * s * 1.02, y + s * (.55 + up * .87), z + Math.cos(a) * side * s * 1.02], .1 + .05 * s); berries.color(i * 9 + k, tint); }
  });
}

/** Ferns: fans of long leaves; with `shade` ([x, y, z]) half of them grow round that spot. */
export function addFerns(THREE, land, { groundAt, freeAt, clear, shade }) {
  const ferns = []; for (let i = 0; i < 260 && ferns.length < 100; i++) { const shady = shade && i % 2, r = shady ? 4 + 9 * chance(i + 4000) : 4 + 30 * Math.sqrt(chance(i + 4000)), a = i * 2.39996, [cx, , cz] = shady ? shade : [0, 0, 0], x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; if (freeAt(x, z, .6)) ferns.push([x, z, (Math.hypot(x, z) < clear ? .9 : 1.5) + .7 * chance(i + 4300), i]); }
  const fronds = createInstances(THREE, land, 'Ferns', new THREE.ConeGeometry(.2, 1, 4).scale(1, 1, .2).translate(0, .5, 0), lambert(THREE, 0xffffff), ferns.length * 8); ferns.forEach(([x, z, s, n], i) => { for (let k = 0; k < 8; k++) { fronds.put(i * 8 + k, [x, groundAt(x, z), z], s, [.75 + .25 * (k % 2), k / 8 * TAU + n, 0]); fronds.color(i * 8 + k, [0x6cc04c, 0x4fa544, 0x8ad05a][(n + k) % 3]); } });
}

/** The forest at the foot of the mountains: round trees and pines on every side. */
export function addForest(THREE, land, { matte }, { groundAt, freeAt }) {
  const woods = []; for (let i = 0; i < 520 && woods.length < 210; i++) { const r = 39 + 27 * chance(i + 5000), a = i * 2.39996 + .4, x = Math.sin(a) * r, z = Math.cos(a) * r; if (freeAt(x, z, 2.5)) woods.push([x, z, 5.5 + 5 * chance(i + 5600), i]); }
  const wood = createInstances(THREE, land, 'Forest trunks', new THREE.CylinderGeometry(.3, .45, 1, 6).translate(0, .5, 0), matte(0x6a4a38), woods.length), round1 = woods.filter(([, , , n]) => n % 5 > 1), pines = woods.filter(([, , , n]) => n % 5 < 2), rounds = createInstances(THREE, land, 'Forest crowns', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), round1.length * 3), cones = createInstances(THREE, land, 'Forest pines', new THREE.ConeGeometry(1, 1, 7), lambert(THREE, 0xffffff), pines.length * 3);
  woods.forEach(([x, z, h], i) => wood.put(i, [x, groundAt(x, z) - .4, z], [1, h * .6, 1]));
  round1.forEach(([x, z, h, n], i) => [[0, .82, 0, .36], [-.22, .62, .1, .27], [.22, .64, -.1, .28]].forEach(([dx, up, dz, s], k) => { rounds.put(i * 3 + k, [x + dx * h, groundAt(x, z) + up * h, z + dz * h], [s * h, s * h * .9, s * h], [0, n, 0]); rounds.color(i * 3 + k, [0x4f9a48, 0x66ae50, 0x3c8544, 0x86c25a][(n + k) % 4]); }));
  pines.forEach(([x, z, h, n], i) => [[.45, .3, .5], [.72, .23, .46], [.98, .15, .4]].forEach(([up, r, tall], k) => { cones.put(i * 3 + k, [x, groundAt(x, z) + up * h * 1.1, z], [r * h, tall * h, r * h], [0, n + k, 0]); cones.color(i * 3 + k, [0x2f7a50, 0x3a8a58, 0x28704a][(n + k) % 3]); }));
}
