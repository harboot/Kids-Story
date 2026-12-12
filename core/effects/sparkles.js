// Pooled sparkles (little four-point stars) drawn as one InstancedMesh: they pop
// up, drift and shrink away. Opaque, so they cost no blending. Used for glints on
// treasure, mirror light and magic. No allocation per frame.
export function createSparkles(THREE, parent, { count = 48, name = 'Sparkles', fog = true } = {}) {
  if (!Number.isInteger(count) || count < 1) throw new RangeError('Invalid sparkle count');
  const geometry = new THREE.OctahedronGeometry(1, 0).scale(.55, 1, .55);
  const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshBasicMaterial({ color: 0xffffff, fog }), count);
  mesh.name = name;
  mesh.frustumCulled = false;
  parent.add(mesh);
  const color = new THREE.Color(), hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  const matrix = new THREE.Matrix4(), turn = new THREE.Quaternion(), axis = new THREE.Vector3(0, 1, 0);
  const position = new THREE.Vector3(), scale = new THREE.Vector3();
  const pool = Array.from({ length: count }, () => ({ alive: false, age: 0, life: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, size: 0, spin: 0 }));
  let cursor = 0;
  for (let i = 0; i < count; i++) { mesh.setMatrixAt(i, hidden); mesh.setColorAt(i, color.set(0xffffff)); }

  /**
   * origin {x, y, z}. `ring` sends sparkles outward in a horizontal circle (light
   * spots); `sphere` bursts them outward in every direction at that speed
   * (fireworks); otherwise they drift up from within `spread`.
   */
  function emit(origin, { amount = 8, spread = .5, speed = .6, size = .12, life = 1.2, tint = 0xffffff, ring = 0, sphere = 0, random = Math.random } = {}) {
    for (let n = 0; n < amount; n++) {
      const sparkle = pool[cursor];
      if (sphere) {
        const u = random() * 2 - 1, a = random() * Math.PI * 2, k = Math.sqrt(1 - u * u), v = sphere * (.85 + random() * .3);
        Object.assign(sparkle, { alive: true, age: 0, life: life * (.8 + random() * .4), size: size * (.7 + random() * .6), spin: random() * 6,
          x: origin.x, y: origin.y, z: origin.z, vx: Math.cos(a) * k * v, vy: u * v, vz: Math.sin(a) * k * v });
        mesh.setColorAt(cursor, color.set(tint));
        cursor = (cursor + 1) % count;
        continue;
      }
      const a = ring ? n / amount * Math.PI * 2 : random() * Math.PI * 2;
      const out = ring ? ring : speed * (.4 + random() * .6);
      Object.assign(sparkle, {
        alive: true, age: -n * .04, life: life * (.8 + random() * .4), size: size * (.7 + random() * .6), spin: random() * 6,
        x: origin.x + (ring ? 0 : (random() - .5) * spread), y: origin.y + (ring ? 0 : (random() - .5) * spread * .6),
        z: origin.z + (ring ? 0 : (random() - .5) * spread),
        vx: Math.cos(a) * out, vy: ring ? .05 : speed * (.3 + random() * .5), vz: Math.sin(a) * out,
      });
      mesh.setColorAt(cursor, color.set(tint));
      cursor = (cursor + 1) % count;
    }
    mesh.instanceColor.needsUpdate = true;
  }

  function update(dt) {
    if (!Number.isFinite(dt) || dt <= 0) return;
    pool.forEach((s, i) => {
      if (!s.alive) return;
      s.age += dt;
      if (s.age < 0) return;
      if (s.age >= s.life) { s.alive = false; mesh.setMatrixAt(i, hidden); return; }
      s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
      const k = s.age / s.life, grow = Math.sin(Math.PI * k) * s.size;
      turn.setFromAxisAngle(axis, s.spin + s.age * 3);
      mesh.setMatrixAt(i, matrix.compose(position.set(s.x, s.y, s.z), turn, scale.set(grow, grow, grow)));
    });
    mesh.instanceMatrix.needsUpdate = true;
  }

  function clear() {
    pool.forEach((s, i) => { s.alive = false; mesh.setMatrixAt(i, hidden); });
    mesh.instanceMatrix.needsUpdate = true;
  }

  return { mesh, emit, update, clear, get alive() { return pool.filter(s => s.alive).length; } };
}
