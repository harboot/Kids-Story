// Storm rain for the stormy scenes (Mother's Tears, Stone by the Sea): falling streaks
// whose strength the scene sets each frame (0 hides them).
export function createRain(THREE, scene) {
  const count = 225, positions = new Float32Array(count * 6);
  const geometry = new THREE.BufferGeometry();
  const attr = new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', attr);
  const material = new THREE.LineBasicMaterial({ color: 0xc7deeb, transparent: true, opacity: .45, depthWrite: false });
  const rain = new THREE.LineSegments(geometry, material);
  rain.name = 'Storm rain';
  rain.frustumCulled = false;
  scene.add(rain);
  return (time, strength) => {
    rain.visible = strength > .01;
    if (!rain.visible) return;
    material.opacity = strength * .46;
    for (let i = 0; i < count; i++) {
      const x = (i * 13.13 % 29) - 14, z = (i * 9.42 % 22) - 3;
      const speed = 8.1 + (i % 5) * .53;
      const y = 13 - (i * 4.17 + speed * time) % 13;
      attr.setXYZ(i * 2, x - y * .18, y, z);
      attr.setXYZ(i * 2 + 1, x - y * .18 - .098, y + .54, z + .06);
    }
    attr.needsUpdate = true;
  };
}
