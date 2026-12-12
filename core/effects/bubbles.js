// Pooled rising bubbles drawn as one InstancedMesh: no allocation per frame and one
// draw call for every bubble in the scene. Used for ambient vents and tap reactions.
export function createBubbles(THREE, parent, { count = 48, color = 0xdff6ff, opacity = .55, ceiling = 9, name = 'Bubbles' } = {}) {
  if (!Number.isInteger(count) || count < 1) throw new RangeError('Invalid bubble count');
  const geometry = new THREE.IcosahedronGeometry(1, 1);
  const material = new THREE.MeshPhongMaterial({ color, transparent: true, opacity, shininess: 90, depthWrite: false });
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.name = name;
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  parent.add(mesh);
  const pool = Array.from({ length: count }, () => ({ alive: false, x: 0, y: 0, z: 0, vy: 0, size: 0, age: 0, phase: 0, drift: 0 }));
  const matrix = new THREE.Matrix4(), hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  let cursor = 0, alive = 0;
  for (let i = 0; i < count; i++) mesh.setMatrixAt(i, hidden);

  function emit(origin, { amount = 5, speed = 1.4, spread = .12, size = .07, random = Math.random } = {}) {
    let made = 0;
    for (let n = 0; n < amount; n++) {
      // Reuse the oldest slot when the pool is full, so a new tap always shows bubbles.
      const bubble = pool[cursor];
      cursor = (cursor + 1) % count;
      if (!bubble.alive) alive++;
      Object.assign(bubble, {
        alive: true, age: -n * .07,
        x: origin.x + (random() - .5) * spread, y: origin.y, z: origin.z + (random() - .5) * spread,
        vy: speed * (.75 + random() * .5), size: size * (.6 + random() * .8), phase: random() * 6.28, drift: .08 + random() * .1,
      });
      made++;
    }
    return made;
  }

  function update(dt) {
    if (!Number.isFinite(dt) || dt <= 0) return;
    pool.forEach((bubble, i) => {
      if (!bubble.alive) return;
      bubble.age += dt;
      if (bubble.age < 0) { mesh.setMatrixAt(i, hidden); return; }
      bubble.y += bubble.vy * dt;
      if (bubble.y > ceiling) { bubble.alive = false; alive--; mesh.setMatrixAt(i, hidden); return; }
      const wobble = Math.sin(bubble.age * 5 + bubble.phase) * bubble.drift;
      const grow = Math.min(1, bubble.age * 6) * bubble.size * (1 + bubble.age * .08);
      matrix.makeScale(grow, grow, grow).setPosition(bubble.x + wobble, bubble.y, bubble.z + wobble * .6);
      mesh.setMatrixAt(i, matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }

  function clear() {
    for (const [i, bubble] of pool.entries()) { bubble.alive = false; mesh.setMatrixAt(i, hidden); }
    alive = 0; cursor = 0;
    mesh.instanceMatrix.needsUpdate = true;
  }

  return { mesh, emit, update, clear, get alive() { return alive; } };
}
