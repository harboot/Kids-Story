import { addGroup } from '../../core/geometry.js';
import { createPatternGround, pickTone, waves } from '../../core/terrain.js';
import { TAU, chance, createInstances, shapesOf } from './props.js';

// The high desert round a dry lake in California, 1962: a hangar, a tower, Joshua trees far out,
// mountains, and a sky that turns from blue to black when one climbs high enough.
export const LAKE = Object.freeze({ x: -1, z: -12, hangar: Object.freeze([18, 3]), tower: Object.freeze([15.5, 14]) });
/** What the camera must clear: the hangar and the control tower. */
export const mojaveGround = (x, z) => (Math.hypot(x - LAKE.hangar[0], z - LAKE.hangar[1]) < 5.5 ? 6 : Math.hypot(x - LAKE.tower[0], z - LAKE.tower[1]) < 2.5 ? 9 : 0);

/** Day sky, night sky and stars; `dark` (0..1) fades from one to the other. */
export function createAltitudeSky(THREE, scene) {
  const dome = (R, stops, name, order, opacity) => {
    const geometry = new THREE.SphereGeometry(R, 24, 18), at = geometry.attributes.position, colors = [], c = new THREE.Color(), low = new THREE.Color(stops[0]), middle = new THREE.Color(stops[1]), high = new THREE.Color(stops[2]);
    for (let i = 0; i < at.count; i++) { const h = Math.max(0, at.getY(i) / R); if (h < .2) c.copy(low).lerp(middle, h / .2); else c.copy(middle).lerp(high, Math.min(1, (h - .2) / .5)); colors.push(c.r, c.g, c.b); }
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const one = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, transparent: opacity < 1, opacity })); one.name = name; one.renderOrder = order; scene.add(one); return one;
  };
  dome(130, [0xffe6c0, 0x9ad4f4, 0x2f7ad8], 'Sky dome', -3, 1);
  const night = dome(128, [0x3a7ac8, 0x14244a, 0x060a1c], 'Night sky', -2, 0);
  const stars = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff4d8, transparent: true, opacity: 0, fog: false, depthWrite: false }), 260), dummy = new THREE.Object3D(); stars.name = 'Stars'; stars.frustumCulled = false; scene.add(stars);
  for (let i = 0; i < 260; i++) { const a = chance(i) * TAU, h = .12 + .88 * chance(i + 31), r = Math.sqrt(1 - h * h) * 120; dummy.position.set(Math.sin(a) * r, h * 120, Math.cos(a) * r); dummy.scale.setScalar(.14 + .34 * chance(i + 7) ** 3); dummy.updateMatrix(); stars.setMatrixAt(i, dummy.matrix); }
  const rim = new THREE.Mesh(new THREE.TorusGeometry(112, 2.6, 8, 96).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x8ad8ff, transparent: true, opacity: 0, fog: false, depthWrite: false })); rim.name = 'Earth rim'; rim.position.y = 2; scene.add(rim);
  return { set(dark) { const d = Math.max(0, Math.min(1, dark)); night.material.opacity = d; stars.material.opacity = d; rim.material.opacity = .75 * d; night.visible = stars.visible = rim.visible = d > .005; } };
}

export function createMojave(THREE, scene, kit, { keep = [] } = {}) {
  const { matte } = kit, world = addGroup(THREE, scene, 'Desert'), own = shapesOf(THREE, kit), all = own(world);
  const free = (x, z, r = 0) => keep.every(([px, pz, radius]) => Math.hypot(x - px, z - pz) > radius + r);
  scene.add(createPatternGround(THREE, { size: 260, segments: 170, jitter: .35, name: 'Desert ground', tint(x, z, h) {
    if (Math.abs(z - LAKE.z) < 3.2 && x > -34 && x < 24) return pickTone(Math.abs(Math.abs(z - LAKE.z) - 2.7) < .25 ? [0x8a6a4e] : [0xf0dcb4, 0xe8d0a4, 0xf4e4c0], h); // the runway marked on the lake
    if (Math.hypot(x, z - 2) < 16) return pickTone([0xecd4a0, 0xe4c890, 0xf0dcb0, 0xd8bc84], waves(x * 1.7, z * 1.7) * .6 + h * .4); // cracked mud
    return pickTone([[0xd8a86a, 0xcc9a5e, 0xe0b478], [0xc88a5a, 0xbc7e50, 0xd49a68], [0xe8c890, 0xdcba80, 0xf0d4a0]][Math.floor(chance(Math.floor(x / 17) * 5 + Math.floor(z / 15) * 11) * 3)], h);
  } }));
  // Edge markers along the runway.
  for (let i = -8; i <= 6; i++) for (const s of [-1, 1]) { all.box(0x3a4048, i * 3.8, .04, LAKE.z + s * 3.5, .8, .08, .2); all.cone(0xff7a2e, i * 3.8 + 1.9, .28, LAKE.z + s * 3.7, .16, .5, 8); }
  // The hangar with its open door, and the control tower.
  const hangar = own(addGroup(THREE, world, 'Desert hangar', LAKE.hangar[0], 0, LAKE.hangar[1], -Math.PI / 2)); hangar.box(0xc8ccd4, 0, 2, -1, 9, 4, 6); hangar.pipe(0xa8b4c4, 0, 3.9, -1, 4.6, 4.6, 6.4, 20).rotation.x = Math.PI / 2; hangar.box(0x46505c, 0, 1.8, 2.02, 6.6, 3.6, .08); hangar.box(0xf0a030, 0, 3.75, 2.06, 7, .24, .1); for (let i = 0; i < 8; i++) hangar.box(i % 2 ? 0xffd23a : 0x3a4048, -3.5 + i, .14, 2.3, 1, .06, .4);
  const tower = own(addGroup(THREE, world, 'Control tower', LAKE.tower[0], 0, LAKE.tower[1])); tower.box(0xf4ecd8, 0, 2.6, 0, 1.8, 5.2, 1.8); for (const y of [1.2, 2.8, 4.2]) tower.box(0x5a7aa0, 0, y, .92, .5, .7, .06); tower.box(0xd8452e, 0, 5.3, 0, 2.8, .2, 2.8); tower.box(0x8ac4e4, 0, 6.1, 0, 2.4, 1.4, 2.4); for (const x of [-1.2, 0, 1.2]) for (const s of [-1, 1]) { tower.box(0xf4ecd8, x, 6.1, s * 1.2, .08, 1.4, .08); tower.box(0xf4ecd8, s * 1.2, 6.1, x, .08, 1.4, .08); } tower.box(0xd8452e, 0, 6.95, 0, 2.8, .24, 2.8); tower.pipe(0x3a4048, 0, 8, 0, .04, .04, 2, 6); tower.ball(0xd8452e, 0, 9.05, 0, .12);
  // Barrels, crates and a red flag.
  for (let i = 0; i < 5; i++) { const x = 12.6 + (i % 2) * .8, z = -3.6 - i * .5; all.pipe(i % 2 ? 0x3f7a6a : 0xd8452e, x, .5, z, .34, .34, 1, 12); all.pipe(0xd8dee4, x, .75, z, .355, .355, .07, 12); }
  for (const [x, z, s] of [[-13.6, 1.8, .9], [-14.2, 3, .7], [-13.4, 2.6, .5]]) all.box(0xb98250, x, s / 2, z, s, s, s);
  all.pipe(0xd8dee4, -7.4, 2, -5, .06, .08, 4, 8); for (let i = 0; i < 4; i++) all.box(i % 2 ? 0xffffff : 0xd8452e, -6.9, 3.75 - i * .14, -5, 1, .14, .04);
  // Bushes, rocks and Joshua trees: nothing tall on the runway or near the middle.
  const clear = (x, z) => free(x, z, 1) && Math.abs(z - LAKE.z) > 4.6 && Math.hypot(x - LAKE.hangar[0], z - LAKE.hangar[1]) > 6 && Math.hypot(x - LAKE.tower[0], z - LAKE.tower[1]) > 3;
  const bushes = createInstances(THREE, scene, 'Desert bushes', new THREE.IcosahedronGeometry(1, 0), matte(0x8a9a5a), 220), rocks = createInstances(THREE, scene, 'Rocks', new THREE.DodecahedronGeometry(1, 0), matte(0xb07a58), 160);
  for (let i = 0; i < 220; i++) { const a = chance(i + 3) * TAU, r = 8 + 40 * chance(i + 9), x = Math.sin(a) * r, z = Math.cos(a) * r, ok = clear(x, z), s = .2 + .35 * chance(i + 2); bushes.put(i, [x, ok ? s * .5 : -5, z], [s, s * .7, s]); }
  for (let i = 0; i < 160; i++) { const a = chance(i + 60) * TAU, r = 9 + 45 * chance(i + 70), x = Math.sin(a) * r, z = Math.cos(a) * r, ok = clear(x, z), s = .15 + .9 * chance(i + 80) ** 3; rocks.put(i, [x, ok ? s * .4 : -5, z], [s, s * .7, s], [chance(i), chance(i + 1) * 3, 0]); }
  const joshua = (x, z, s, i) => { const t = own(addGroup(THREE, world, 'Far Joshua tree', x, 0, z, i)); t.pipe(0x8a6a48, 0, 1.3 * s, 0, .18 * s, .26 * s, 2.6 * s, 7); for (const [dx, dy, lean] of [[.55, 2.6, -.8], [-.5, 2.3, .9], [.05, 3.2, 0]]) { t.pipe(0x8a6a48, dx * s * .6, (dy - .2) * s, 0, .13 * s, .16 * s, 1.1 * s, 6).rotation.z = lean; t.ball(0x6a9a4a, dx * s * 1.15, (dy + .35) * s, 0, .42 * s, .34 * s, .42 * s); } };
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + .1 * chance(i), r = 24 + 22 * chance(i + 4), x = Math.sin(a) * r, z = Math.cos(a) * r; if (clear(x, z) && (z > -2 || z < -46)) joshua(x, z, .8 + .6 * chance(i + 8), i); }
  // Mountains all round, two ranges.
  for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, far = 90 + 10 * (i % 2), h = 12 + 12 * chance(i + 5); all.cone([0xa8685a, 0xbc7e60, 0x946070][i % 3], Math.sin(a) * far, h / 2 - 2, Math.cos(a) * far, 16 + 8 * chance(i), h, 6); }
}
