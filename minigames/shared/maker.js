// Small modelling helpers on shared unit shapes.
export function createMaker(THREE, kit) {
  const cylinder = new THREE.CylinderGeometry(1, 1, 1, 20), sphere = new THREE.SphereGeometry(1, 16, 10);
  const mat = color => typeof color === 'number' ? kit.matte(color) : color;
  function add(geo, color, x, y, z, parent, shadow = true) {
    const m = new THREE.Mesh(geo, mat(color)); m.position.set(x, y, z);
    m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m;
  }
  return {
    add, cylinder, sphere,
    box(w, h, d, x, y, z, color, parent, shadow) { const m = add(kit.box, color, x, y, z, parent, shadow); m.scale.set(w, h, d); return m; },
    tube(r, h, x, y, z, color, parent) { const m = add(cylinder, color, x, y, z, parent); m.scale.set(r, h, r); return m; },
    ball(rx, ry, rz, x, y, z, color, parent) { const m = add(sphere, color, x, y, z, parent); m.scale.set(rx, ry, rz); return m; },
    ring(r, thick, x, y, z, color, parent, arc = Math.PI * 2) { return add(new THREE.TorusGeometry(r, thick, 8, 28, arc), color, x, y, z, parent); },
    lathe(points, x, y, z, color, parent) { return add(new THREE.LatheGeometry(points.map(p => new THREE.Vector2(...p)), 24), color, x, y, z, parent); },
  };
}
