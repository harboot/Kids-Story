// Layered caldera ridges rather than individual boulders on the horizon.
export function createLakeRidges(THREE, { mesh }) {
  const ridges = [
    { x: -5, z: -48, width: 116, depth: 19, angle: -.04, peak: 19, phase: .8, color: 0x749494 },
    { x: -5, z: -36, width: 109, depth: 16, angle: .045, peak: 17, phase: 2.6, color: 0x567e72 },
    { x: 40, z: -8, width: 72, depth: 17, angle: -1.31, peak: 14, phase: 4.1, color: 0x62877a },
    { x: -39, z: -5, width: 73, depth: 18, angle: 1.33, peak: 15, phase: 3.35, color: 0x63877b },
  ];

  for (const ridge of ridges) {
    const positions = [], colors = [], indices = [];
    const color = new THREE.Color(ridge.color), shaded = new THREE.Color();
    const columns = 64, rows = 12;
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= columns; i++) {
      const u = i / columns, v = j / rows;
      const long = (u - .5) * ridge.width;
      const across = (v - .5) * ridge.depth + 2 * Math.sin(u * 14 + ridge.phase);
      const shoulder = Math.sin(Math.PI * v) ** (1.17 + .4 * Math.cos(u * 19));
      const crest = .59 + .19 * Math.sin(u * 14.5 + ridge.phase) + .13 * Math.sin(u * 29 - ridge.phase)
        + .056 * Math.sin(u * 64 + v * 5);
      const apron = Math.min(1, u * 8, (1 - u) * 8);
      const y = -.4 + ridge.peak * shoulder * crest * apron;
      positions.push(long, y, across);
      shaded.copy(color).multiplyScalar(.89 + .11 * shoulder + .09 * Math.sin(u * 36 + v * 10) * shoulder);
      colors.push(shaded.r, shaded.g, shaded.b);
      if (i < columns && j < rows) {
        const a = j * (columns + 1) + i;
        const b = a + 1, c = a + columns + 1, d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const object = mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true }),
      ridge.x, 0, ridge.z, 1, 1, 1);
    object.name = 'Lake caldera ridge';
    object.rotation.y = ridge.angle;
  }
}
