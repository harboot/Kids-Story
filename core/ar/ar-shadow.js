// A soft round shadow for an AR model on the real surface: black in the middle,
// fading out smoothly to nothing at its edge (a gradient in the vertex colours, no
// texture). A model that jumps or floats calls `setHeight`: the higher it is, the
// smaller and fainter its shadow, so a jump reads as a jump. Every AR model has one
// (tests/ar-shadow.test.mjs).
const RINGS = 12, SEGMENTS = 40;

/** `radius`: one number for a circle, or [x, z] for an oval under a long model.
 * `rings`: radial alpha-gradient resolution; small crowded models may use fewer. */
export function createSoftShadow(THREE, parent, { radius, opacity = .5, x = 0, y = .004, z = 0, name = 'AR floor shadow', rings = RINGS }) {
  const [rx, rz] = Array.isArray(radius) ? radius : [radius, radius];
  const geometry = new THREE.RingGeometry(0, 1, SEGMENTS, rings).rotateX(-Math.PI / 2);
  const at = geometry.attributes.position, colors = new Float32Array(at.count * 4);
  for (let i = 0; i < at.count; i++) {
    const k = Math.max(0, 1 - Math.hypot(at.getX(i), at.getZ(i)));
    colors[i * 4 + 3] = k * k * (3 - 2 * k); // black, only its alpha changes
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 4));
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity, depthWrite: false }));
  mesh.name = name;
  mesh.position.set(x, y, z);
  mesh.scale.set(rx, 1, rz);
  parent.add(mesh);
  return {
    mesh,
    /** `height` 0 (resting) to 1 (the top of a jump). */
    setHeight(height) {
      const k = Math.max(0, Math.min(1, height)), size = 1 - .45 * k;
      mesh.scale.set(rx * size, 1, rz * size);
      mesh.material.opacity = opacity * (1 - .5 * k);
    },
  };
}
