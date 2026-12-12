// Pooled water droplets for splashes, drawn as one InstancedMesh: they jump up
// and out, fall back under gravity and vanish at the water line. No allocation per
// frame. Used for tails, dolphins and divers at the sea surface.
export function createSplash(THREE, parent, { count = 72, color = 0xe6f7ff, gravity = 7, name = 'Splash' } = {}) {
  if (!Number.isInteger(count) || count < 1) throw new RangeError('Invalid splash count');
  const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0),
    new THREE.MeshLambertMaterial({ color, emissive: 0x3a5a70, flatShading: true }), count);
  mesh.name = name;
  mesh.frustumCulled = false;
  parent.add(mesh);
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0), matrix = new THREE.Matrix4();
  const pool = Array.from({ length: count }, () => ({ alive: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, size: 0, floor: 0, age: 0 }));
  let cursor = 0;
  for (let i = 0; i < count; i++) mesh.setMatrixAt(i, hidden);

  /** origin {x, y, z}: the point on the water surface where the splash starts. */
  function emit(origin, { amount = 10, speed = 2, spread = .4, size = .07, random = Math.random } = {}) {
    for (let n = 0; n < amount; n++) {
      const drop = pool[cursor];
      cursor = (cursor + 1) % count;
      const a = random() * Math.PI * 2, out = spread * (.4 + random() * .8);
      Object.assign(drop, { alive: true, age: 0, x: origin.x, y: origin.y, z: origin.z, floor: origin.y - .05,
        vx: Math.cos(a) * out * 1.6, vz: Math.sin(a) * out * 1.6, vy: speed * (.6 + random() * .6), size: size * (.6 + random() * .8) });
    }
  }

  function update(dt) {
    if (!Number.isFinite(dt) || dt <= 0) return;
    pool.forEach((drop, i) => {
      if (!drop.alive) return;
      drop.age += dt;
      drop.vy -= gravity * dt;
      drop.x += drop.vx * dt; drop.y += drop.vy * dt; drop.z += drop.vz * dt;
      if (drop.y < drop.floor && drop.vy < 0) { drop.alive = false; mesh.setMatrixAt(i, hidden); return; }
      const s = drop.size * Math.min(1, drop.age * 10);
      mesh.setMatrixAt(i, matrix.makeScale(s, s * 1.3, s).setPosition(drop.x, drop.y, drop.z));
    });
    mesh.instanceMatrix.needsUpdate = true;
  }

  function clear() {
    pool.forEach((drop, i) => { drop.alive = false; mesh.setMatrixAt(i, hidden); });
    mesh.instanceMatrix.needsUpdate = true;
  }

  return { mesh, emit, update, clear, get alive() { return pool.filter(d => d.alive).length; } };
}
