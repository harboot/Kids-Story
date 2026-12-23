/**
 * For the AR models: things of one shape (bubbles, stars, hearts) that float up from where
 * they are emitted, sway and shrink away. One instanced mesh; nothing is created per frame.
 */
export function createFloaters(THREE, parent, { geometry, material, colors, count, name }) {
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.name = name;
  mesh.frustumCulled = false;
  parent.add(mesh);
  const pool = Array.from({ length: count }, () => ({ age: 9, life: 1, x: 0, y: 0, z: 0, vx: 0, vz: 0, rise: 0, size: 0, phase: 0 }));
  const tint = new THREE.Color(), piece = new THREE.Object3D();
  for (let i = 0; i < count; i++) mesh.setColorAt(i, tint.set(colors[i % colors.length]));
  let next = 0;
  return {
    emit(at, { size, life, rise, out }) {
      const p = pool[next], a = next * 2.4, k = .55 + .45 * ((next * 7 % 5) / 4); // golden-angle spread
      next = (next + 1) % count;
      Object.assign(p, { age: 0, life: life * (.8 + .3 * k), x: at.x, y: at.y, z: at.z, vx: Math.cos(a) * out * k, vz: Math.sin(a) * out * k, rise: rise * k, size: size * k, phase: a });
    },
    update(dt) {
      pool.forEach((p, i) => {
        p.age += dt;
        const u = p.age / p.life, s = u < 1 ? p.size * Math.min(1, u * 6, (1 - u) * 8) : 0;
        piece.position.set(p.x + p.vx * p.age + .05 * Math.sin(p.age * 2 + p.phase), p.y + p.rise * p.age, p.z + p.vz * p.age);
        piece.rotation.set(0, .5 * Math.sin(p.age * 1.5 + p.phase), .3 * Math.sin(p.age * 1.2 + p.phase));
        piece.scale.setScalar(s);
        piece.updateMatrix();
        mesh.setMatrixAt(i, piece.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
