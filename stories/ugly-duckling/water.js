import { hash2 } from '../../core/terrain.js';

/**
 * Still water in ponds and pools: one mesh for all of them, each a soft oval that is deep in
 * the middle and pale at its edge, and one instanced mesh of glints that lengthen and shrink.
 * `pools` is a list of [x, z, half width, half depth]; `tones` runs from the middle to the
 * edge; `tint(color, x, z)` may colour a spot further (a sunset on one side). Returns
 * { surface, update(time) } and `shore(pool, angle, k)`, a point on the outline.
 */
export function shore([x, z, rx, rz], a, k = 1) {
  const wave = 1 + .035 * Math.sin(a * 3 + x) + .025 * Math.sin(a * 5 + z);
  return [x + Math.cos(a) * rx * k * wave, 0, z + Math.sin(a) * rz * k * wave];
}
export function addPools(THREE, kit, parent, pools, { tones = [0x4f9db4, 0x5ca9bc, 0x72b9c6, 0x94cfd2], y = .022, name = 'Still water', emissive = 0, glint = 0xeefcff, glints = 12, sides = 30, tint = null } = {}) {
  const places = [], colors = [], tone = new THREE.Color(), rings = tones.length;
  pools.forEach((pool, n) => {
    for (let ring = 0; ring < rings; ring++) for (let i = 0; i < sides; i++) {
      const a = i / sides * Math.PI * 2, b = (i + 1) / sides * Math.PI * 2;
      const p = shore(pool, a, ring / rings), q = shore(pool, b, ring / rings), r = shore(pool, a, (ring + 1) / rings), t = shore(pool, b, (ring + 1) / rings);
      for (const corners of ring ? [[p, q, r], [q, t, r]] : [[p, t, r]]) {
        for (const corner of corners) places.push(...corner);
        tone.setHex(tones[ring]).multiplyScalar(.95 + .1 * hash2(i + n, ring + corners[1][0]));
        tint?.(tone, r[0], r[2]);
        for (let k = 0; k < 3; k++) colors.push(tone.r, tone.g, tone.b);
      }
    }
  });
  const sheet = new THREE.BufferGeometry();
  sheet.setAttribute('position', new THREE.Float32BufferAttribute(places, 3));
  sheet.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  sheet.computeVertexNormals();
  const surface = new THREE.Mesh(sheet, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive }));
  surface.name = `${name} water`;
  surface.position.y = y;
  parent.add(surface);
  const sparks = new THREE.InstancedMesh(kit.box, new THREE.MeshBasicMaterial({ color: glint }), glints * pools.length), at = new THREE.Matrix4();
  sparks.name = `${name} glints`;
  sparks.frustumCulled = false;
  parent.add(sparks);
  const update = time => {
    pools.forEach(([x, z, rx, rz], n) => {
      for (let i = 0; i < glints; i++) {
        const a = i * 2.4 + n, r = .2 + .62 * hash2(i, 31 + n);
        at.makeScale(.08 + .17 * rx * Math.abs(Math.sin(time * .8 + i * 1.7 + n)), .006, .03).setPosition(x + Math.cos(a) * rx * r + .1 * Math.sin(time * .5 + i), y + .012, z + Math.sin(a) * rz * r);
        sparks.setMatrixAt(n * glints + i, at);
      }
    });
    sparks.instanceMatrix.needsUpdate = true;
  };
  update(0);
  return { surface, update };
}
