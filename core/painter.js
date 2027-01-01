// One mesh out of many small painted parts: a wall of stones, a roof of shingles, a tree.
// Every part keeps its own colour and the whole costs one draw call.

/**
 * Collects parts for one vertex-coloured mesh. `add(geometry, colour, { at, turn, scale })`
 * puts a part in place (`turn` in Euler YXZ); `colour` is a hex, or a function of the
 * part's own point (x, y, z) giving a hex. `geometry()` and `mesh(name, parent)` finish it.
 */
export function createPainter(THREE) {
  const positions = [], normals = [], colors = [];
  const matrix = new THREE.Matrix4(), normalMatrix = new THREE.Matrix3(), turned = new THREE.Quaternion();
  const point = new THREE.Vector3(), tone = new THREE.Color(), flat = new Map();
  const geometry = () => {
    const made = new THREE.BufferGeometry();
    made.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    made.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    made.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    return made;
  };
  return {
    add(shape, color, { at = [0, 0, 0], turn = [0, 0, 0], scale = [1, 1, 1] } = {}) {
      if (!flat.has(shape)) flat.set(shape, shape.index ? shape.toNonIndexed() : shape);
      const { position, normal } = flat.get(shape).attributes;
      matrix.compose(new THREE.Vector3(...at), turned.setFromEuler(new THREE.Euler(...turn, 'YXZ')), new THREE.Vector3(...scale));
      normalMatrix.getNormalMatrix(matrix);
      if (typeof color !== 'function') tone.set(color);
      for (let i = 0; i < position.count; i++) {
        point.fromBufferAttribute(position, i);
        if (typeof color === 'function') tone.set(color(point.x, point.y, point.z));
        point.applyMatrix4(matrix);
        positions.push(point.x, point.y, point.z);
        point.fromBufferAttribute(normal, i).applyMatrix3(normalMatrix).normalize();
        normals.push(point.x, point.y, point.z);
        colors.push(tone.r, tone.g, tone.b);
      }
      return this;
    },
    geometry,
    mesh(name, parent, options = {}) {
      const mesh = new THREE.Mesh(geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, ...options }));
      mesh.name = name;
      parent.add(mesh);
      return mesh;
    },
  };
}
