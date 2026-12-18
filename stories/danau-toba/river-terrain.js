// A tapered, folded blade with its base on the ground and a curved tip.
export function grassBlade(THREE) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([
    -.39, 0, 0, 0, 0, .18, -.29, .58, .14,
    -.29, .58, .14, 0, 0, .18, .05, .56, .34,
    -.29, .58, .14, .05, .56, .34, .23, 1, .63,
    0, 0, .18, .39, 0, 0, .34, .55, .13,
    0, 0, .18, .34, .55, .13, .05, .56, .34,
    .05, .56, .34, .34, .55, .13, .23, 1, .63,
  ], 3));
  geometry.computeVertexNormals();
  return geometry;
}

export function addRiverForest(kit, groundHeight, exclude, bands = [[-28, -22, 5, 4], [15.8, -10, 6, 5], [-19, 8, 4, 3]]) {
  const { mesh, box, round, matte } = kit;
  const bark = [0x745543, 0x80654a].map(matte);
  const canopy = [0x486e46, 0x527e4b, 0x6d9256, 0x82a061].map(matte);
  for (const [band, [startX, startZ, columns, rows]] of bands.entries()) {
    for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
      const index = column + row * columns + band * 53;
      const x = startX + column * 2.95 + .78 * Math.sin(index * 2.4);
      const z = startZ + row * 3.27 + .89 * Math.cos(index * 2.4);
      if (exclude?.(x, z)) continue;
      const y = groundHeight(x, z);
      const height = 1.50 + (index * 7 % 13) * .104;
      mesh(box, bark[index % 2], x, y + height * .48, z, .19, height, .19).rotation.z = .095 * Math.sin(index);
      mesh(round, canopy[index % 4], x, y + height * .91, z, height * .54, height * .55, height * .48);
      mesh(round, canopy[(index + 1) % 4], x + .49 * Math.sin(index), y + height * 1.28, z + .29,
        height * .40, height * .54, height * .39);
    }
  }
}
