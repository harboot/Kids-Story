// What makes a place reach the horizon: a sky dome and a ground that fades into it far away.
export const FAR = 240; // the camera's view distance for a place with a horizon
const hex = (THREE, c) => new THREE.Color(c);

/** A dome: `below` under the height `split`, then from `horizon` up to `above`. */
export function createDome(THREE, parent, { below, horizon, above, split = 0, name = 'Sky dome' }) {
  const geometry = new THREE.SphereGeometry(95, 32, 48), p = geometry.attributes.position, colors = [];
  const low = hex(THREE, below), mid = hex(THREE, horizon), high = hex(THREE, above), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) - split;
    if (y < 0) c.copy(low); else c.copy(mid).lerp(high, Math.min(1, y / 28));
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, depthWrite: false }));
  dome.name = name; dome.renderOrder = -1; parent.add(dome);
  return dome;
}

/** A round ground with its top at 0: patches of `tints`, turning into `edge` far away. */
export function createFloor(THREE, parent, { tints, edge, name = 'Ground' }) {
  const rings = [0, 3, 6, 9, 12, 16, 21, 27, 34, 43, 55, 70, 94], ROUND = 72, position = [], color = [], far = hex(THREE, edge), c = new THREE.Color();
  const at = (r, i) => [Math.sin(i / ROUND * Math.PI * 2) * r, 0, Math.cos(i / ROUND * Math.PI * 2) * r];
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < ROUND; i++) {
    const a = at(rings[j], i), b = at(rings[j + 1], i), d = at(rings[j + 1], i + 1), e = at(rings[j], i + 1);
    for (const tri of j ? [[a, b, d], [a, d, e]] : [[a, b, d]]) {
      c.set(tints[Math.floor(Math.abs(Math.sin(i * 12.9 + j * 4.7 + tri[2][0])) * tints.length) % tints.length]);
      for (const point of tri) { const fade = Math.max(0, Math.min(1, (Math.hypot(point[0], point[2]) - 24) / 55)), t = c.clone().lerp(far, fade); position.push(...point); color.push(t.r, t.g, t.b); }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  geometry.computeVertexNormals();
  const floor = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  floor.name = name; floor.receiveShadow = true; parent.add(floor);
  return floor;
}
