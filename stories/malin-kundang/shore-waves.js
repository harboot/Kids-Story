// Three shallow-water bands move toward the beach, fan out, and fade as they recede.
export function createShoreWaves(THREE, scene, shore) {
  const segments = 176;
  const rows = [0, .16, .36, 1];
  const color = [0xeafbf0, 0xecfff6, 0x8cd0c3, 0x64bdb6].map(hex => new THREE.Color(hex));
  const alpha = [0, .84, .48, 0];
  const bands = Array.from({ length: 3 }, (_, index) => {
    const geometry = new THREE.BufferGeometry();
    const points = new THREE.BufferAttribute(new Float32Array((segments + 1) * rows.length * 3), 3)
      .setUsage(THREE.DynamicDrawUsage);
    const colors = new Float32Array(points.count * 4);
    const indices = [];
    for (let i = 0; i <= segments; i++) {
      for (let j = 0; j < rows.length; j++) {
        const k = i * rows.length + j;
        colors.set([color[j].r, color[j].g, color[j].b, alpha[j] * (.78 + .22 * Math.cos(i * .46 + index))], k * 4);
        if (i < segments && j < rows.length - 1) {
          indices.push(k, k + 1, k + rows.length, k + 1, k + rows.length + 1, k + rows.length);
        }
      }
    }
    geometry.setAttribute('position', points);
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 4));
    geometry.setIndex(indices);
    const material = new THREE.MeshBasicMaterial({
      vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
    const band = new THREE.Mesh(geometry, material);
    band.name = 'Breaking shore wave';
    band.frustumCulled = false;
    scene.add(band);
    return band;
  });
  return function update(time) {
    bands.forEach((band, index) => {
      const phase = (time / 5.4 + index / bands.length) % 1;
      const runup = Math.sin(Math.PI * Math.min(phase / .96, 1)) ** 1.15;
      const distance = 2.55 - 3.36 * runup;
      const width = .47 + .91 * runup;
      band.material.opacity = .91 * Math.sin(Math.PI * phase) ** .8;
      const points = band.geometry.attributes.position;
      for (let i = 0; i <= segments; i++) {
        const x = -35.2 + i * .4, edge = shore(x);
        const ripple = (.08 + .11 * runup) * Math.sin(x * .79 + phase * 4.6) + .059 * Math.sin(x * 2.13 - phase * 5);
        for (let j = 0; j < rows.length; j++) {
          const offset = distance + ripple + rows[j] * width;
          const y = .019 - .134 * Math.min(1, Math.max(0, offset / .44));
          points.setXYZ(i * rows.length + j, x, y, edge + offset);
        }
      }
      points.needsUpdate = true;
    });
  };
}
