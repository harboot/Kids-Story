// The open ocean round the boat: the sky, a sandy floor with reefs as far as one can see,
// islands on the horizon and the moving surface of the shallow sea.
import { createDome, createFloor } from '../../core/outside.js';
import { TAU } from './props.js';

export function createOcean(THREE, parent, kit, surface) {
  createDome(THREE, parent, { below: 0x2a93c4, horizon: 0xd6f1ff, above: 0x5fb4ee, split: surface });
  createFloor(THREE, parent, { tints: [0xd9c394, 0xcfb888, 0xe2cea0], edge: 0x2a93c4, name: 'Seabed' });
  const s = kit.shapes(kit.group(parent, 'Ocean parts', .0041, .0019, .0033));
  // Coral, rocks and weeds over the seabed, away from where the story happens.
  for (let i = 0; i < 170; i++) {
    const a = i * 2.399, r = 8.6 + (i * 3.7) % 24, x = Math.sin(a) * r, z = Math.cos(a) * r * .9;
    if (Math.hypot(x, z) < 9) continue; // the story's own patch of sand
    if (i % 3 === 0) s.ball(i % 2 ? 0x6a7a8a : 0x8a90a0, x, .1, z, .4 + (i % 5) * .14, .3 + (i % 4) * .14, .5);
    else if (i % 3 === 1) { const tint = [0xff6a8c, 0xff9a3a, 0xc06ae0, 0xffd23a][i % 4]; s.pipe(tint, x, .4, z, .08, .14, .8, 7); for (const side of [-1, 1]) { s.pipe(tint, x + side * .2, .55, z, .05, .07, .5, 6).rotation.z = -side * .8; s.ball(tint, x + side * .4, .72, z, .11); } s.ball(tint, x, .85, z, .13); }
    else for (let k = 0; k < 4; k++) s.ball(i % 2 ? 0x2f8a5a : 0x3fa86a, x + Math.sin(k * 1.7 + i) * .14, .2 + k * .28, z, .11, .22, .07);
  }
  // Rippled light on the sand, and small stones and shells.
  for (let i = 0; i < 90; i++) { const x = -11 + (i * 5.31) % 22, z = -8 + (i * 3.17) % 15; s.box(0xf2e4bc, x, .008 + (i % 3) * .001, z, .7 + (i % 4) * .2, .006, .05).rotation.y = .5 * Math.sin(i); if (i % 3 === 0) s.ball(i % 2 ? 0xffd0b8 : 0xa8987a, x + .5, .04, z + .3, .09, .04, .07); }
  // Islands with palms, clouds and the sun, far off.
  for (const [x, z, r] of [[-34, -42, 7], [22, -52, 9], [48, -20, 6], [-52, -6, 5], [14, 50, 8], [-30, 40, 6]]) {
    s.ball(0xe8d29a, x, surface, z, r, .7, r * .6); s.ball(0x4f9a52, x, surface + .5, z, r * .6, r * .2, r * .4);
    for (const dx of [-1.5, 1.2]) { s.pipe(0x8a5a38, x + dx, surface + 2.4, z, .16, .26, 3.6, 7); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; s.ball(0x3f8f46, x + dx + Math.sin(a) * .8, surface + 4.1, z + Math.cos(a) * .8, .95, .14, .34).rotation.y = a + Math.PI / 2; } }
  }
  for (let i = 0; i < 9; i++) { const x = -44 + i * 11, y = 13 + (i % 3) * 3, z = -48 - (i % 2) * 6; for (const [dx, dy, r] of [[0, 0, 2], [-2, -.3, 1.4], [2, -.2, 1.5]]) s.ball(0xffffff, x + dx, y + dy, z, r, r * .6, r * .5); }
  for (let i = 0; i < 9; i++) { const x = -44 + i * 11, y = 13 + (i % 3) * 3, z = 48 + (i % 2) * 6; for (const [dx, dy, r] of [[0, 0, 2], [-2, -.3, 1.4], [2, -.2, 1.5]]) s.ball(0xffffff, x + dx, y + dy, z, r, r * .6, r * .5); }
  s.ball(0xffe27a, 26, 24, -62, 3.2, 3.2, .6);
}

/** The surface seen from above and below; `update(dt)` rolls the waves. */
export function createSurface(THREE, parent, surface) {
  const N = 90, SIZE = 160, points = new Float32Array((N + 1) * (N + 1) * 3), tints = new Float32Array(points.length), index = [];
  // Lines close together near the boat, far apart towards the horizon.
  const line = i => { const u = i / N * 2 - 1; return Math.sign(u) * (Math.abs(u) ** 2.2) * SIZE / 2; };
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; index.push(a, a + 1, b, b, a + 1, b + 1); }
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(index); geometry.setAttribute('position', new THREE.BufferAttribute(points, 3)); geometry.setAttribute('color', new THREE.BufferAttribute(tints, 3));
  const water = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: .34, depthWrite: false }));
  water.name = 'Sea surface'; water.frustumCulled = false; water.renderOrder = 2; parent.add(water);
  const deep = new THREE.Color(0x1f86c8), light = new THREE.Color(0xc8f4ff), c = new THREE.Color();
  let time = 0;
  function draw() {
    for (let i = 0, k = 0; i <= N; i++) for (let j = 0; j <= N; j++, k += 3) {
      const x = line(i), z = line(j), w = Math.sin(x * 1.3 + z * .5 - time * 2) * .6 + Math.sin(z * 2.1 - x * .7 - time * 2.7) * .4;
      points[k] = x; points[k + 1] = surface + .11 * w; points[k + 2] = z;
      c.copy(deep).lerp(light, Math.max(0, w) ** 2); tints[k] = c.r; tints[k + 1] = c.g; tints[k + 2] = c.b;
    }
    geometry.attributes.position.needsUpdate = geometry.attributes.color.needsUpdate = true;
  }
  draw();
  return { update(dt) { time = (time + (dt > 0 ? dt : 0)) % (TAU * 100); draw(); }, reset() { time = 0; draw(); } };
}
