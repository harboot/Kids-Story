import { addGroup } from '../../core/geometry.js';
import { createPatternGround, pickTone, waves } from '../../core/terrain.js';
import { TAU, chance, createInstances, lambert, shapesOf } from './props.js';

// Neil's farm in Ohio on a warm evening: a red barn and silo, a white house with lit windows,
// corn, fences, round trees and a dusk sky full of stars.
export function createDusk(THREE, scene) {
  const R = 130, geometry = new THREE.SphereGeometry(R, 24, 18), at = geometry.attributes.position, colors = [], c = new THREE.Color(), low = new THREE.Color(0xf0a070), middle = new THREE.Color(0x6a5a9a), high = new THREE.Color(0x14204a);
  for (let i = 0; i < at.count; i++) { const h = Math.max(0, at.getY(i) / R); if (h < .16) c.copy(low).lerp(middle, h / .16); else c.copy(middle).lerp(high, Math.min(1, (h - .16) / .34)); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); dome.name = 'Sky dome'; dome.renderOrder = -2; scene.add(dome);
  const stars = createInstances(THREE, scene, 'Stars', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff4d8, fog: false }), 160);
  for (let i = 0; i < 160; i++) { const a = chance(i) * TAU, h = .14 + .8 * chance(i + 31), r = Math.sqrt(1 - h * h) * 118; stars.put(i, [Math.sin(a) * r, h * 118, Math.cos(a) * r], .14 + .32 * chance(i + 7) ** 3); }
}

export function createFarm(THREE, scene, kit, { keep = [] } = {}) {
  const world = addGroup(THREE, scene, 'Farm'), own = shapesOf(THREE, kit), all = own(world);
  const free = (x, z, r = 0) => keep.every(([px, pz, radius]) => Math.hypot(x - px, z - pz) > radius + r);
  scene.add(createPatternGround(THREE, { size: 190, segments: 150, jitter: .3, name: 'Farm ground', tint(x, z, h) {
    if (Math.abs(x - z * .1 + 1) < 1.1 && z < -5 && z > -24) return pickTone([0xb89468, 0xa8865c], h); // the path to the house
    if (z < -28) return pickTone(Math.floor(x / 3) % 2 ? [0x8a7a3a, 0x9a8a44] : [0x6a7a34, 0x76863c], h);
    return pickTone([0x5a8a48, 0x64944e, 0x4f7e40, 0x6e9c54], waves(x, z) * .5 + h * .5);
  } }));
  const glass = new THREE.MeshBasicMaterial({ color: 0xffd880 }), pane = (x, y, z, w, h) => kit.mesh(new THREE.BoxGeometry(w, h, .08), glass, x, y, z, 1, 1, 1, world);
  const gable = (tint, x, y, z, w, d, h) => { for (const s of [-1, 1]) { const side = all.box(tint, x + s * w / 4, y + h / 2, z, Math.hypot(w / 2, h) + .25, .18, d + .5); side.rotation.z = -s * Math.atan2(h, w / 2); } };
  // The white house with its porch.
  all.box(0xf4ecdc, -1, 2, -26, 8, 4, 5); for (let i = 0; i < 3; i++) all.box(0xf4ecdc, -1, 4.3 + i * .5, -26, 6 - i * 2.2, .5, 4.9); gable(0x8a4a3a, -1, 4, -26, 8.4, 5, 2.2); all.box(0x8a5a38, -1, 1.1, -23.45, 1.2, 2.2, .1); for (const x of [-3.6, 1.6]) { pane(x, 2.2, -23.46, 1.2, 1.2); all.box(0x4a6a8a, x, 2.2, -23.38, .08, 1.2, .05); } all.box(0x8a4a3a, -1, 2.95, -22.7, 8, .14, 1.6); for (const x of [-4.6, -2.3, .3, 2.6]) all.box(0xf4ecdc, x, 1.45, -22.1, .16, 2.9, .16); all.box(0xa85a40, 1.4, 6, -26, .7, 1.8, .7);
  // The red barn and the silo.
  all.box(0xb83c2c, -20, 2.6, -24, 9, 5.2, 7); gable(0x5a2a22, -20, 5.2, -24, 9.4, 7, 2.8); for (let i = 0; i < 3; i++) all.box(0xb83c2c, -20, 5.5 + i * .65, -24, 7 - i * 2.4, .65, 6.9); all.box(0xf4ecdc, -20, 1.8, -20.45, 3.4, 3.6, .08); all.box(0xb83c2c, -20, 1.8, -20.4, 2.9, 3.2, .06); for (const s of [-1, 1]) all.box(0xf4ecdc, -20, 1.8, -20.34, .14, 4.1, .04).rotation.z = s * .73; pane(-20, 6, -20.4, 1.1, 1);
  all.pipe(0xc8ccd4, -27.5, 4.5, -24, 2, 2, 9, 18); all.ball(0x8a96a2, -27.5, 9, -24, 2, 1.4, 2); for (let y = 1.5; y < 9; y += 1.8) all.pipe(0x8a96a2, -27.5, y, -24, 2.04, 2.04, .12, 18);
  // Fences, trees, corn and flowers.
  for (const [x0, z0, x1, z1] of [[-30, -14, -7, -14], [6, -14, 30, -14], [-16, -14, -16, 14], [16, -14, 16, 14]]) { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 2.2); for (let i = 0; i <= n; i++) all.box(0x9a7048, x0 + (x1 - x0) * i / n, .55, z0 + (z1 - z0) * i / n, .18, 1.1, .18); for (const y of [.5, .9]) { const rail = all.box(0xa87c52, (x0 + x1) / 2, y, (z0 + z1) / 2, Math.hypot(x1 - x0, z1 - z0), .1, .08); rail.rotation.y = -Math.atan2(z1 - z0, x1 - x0); } }
  for (const [x, z, s] of [[11, -20, 1.4], [17, -25, 1.7], [-11, -22, 1.2], [23, -8, 1.3], [-23, 6, 1.5], [21, 12, 1.2], [-20, 18, 1.3]]) { all.pipe(0x6a4a30, x, 1.2 * s, z, .22 * s, .34 * s, 2.4 * s, 8); for (let i = 0; i < 5; i++) all.ball(i % 2 ? 0x2f6a3a : 0x3a7a44, x + Math.sin(i * 1.3) * s, (2.8 + .5 * (i % 3)) * s, z + Math.cos(i * 2.1) * .8 * s, 1.3 * s, 1.1 * s, 1.3 * s); }
  const corn = createInstances(THREE, scene, 'Corn', new THREE.ConeGeometry(1, 1, 5), new THREE.MeshLambertMaterial({ color: 0xa8a848, flatShading: true }), 240), flowers = createInstances(THREE, scene, 'Flowers', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffffff), 200);
  for (let i = 0; i < 240; i++) corn.put(i, [17.5 + (i % 12) * 1.2, .8, -16 + Math.floor(i / 12) * 1.5], [.22, 1.7, .22], [0, i, 0]);
  for (let i = 0; i < 200; i++) { const x = -15 + 30 * chance(i + 2), z = -13 + 27 * chance(i + 50), ok = free(x, z) && Math.hypot(x, z) > 4.6; flowers.put(i, [x, ok ? .12 : -3, z], .07 + .04 * chance(i)); }
}
