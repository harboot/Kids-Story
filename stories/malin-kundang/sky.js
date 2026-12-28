import { seededRandom } from '../../core/random.js';

// The sky of the outdoor scenes: a dome that fades from the hazy horizon (the fog color, so
// the far hills melt into it) to the blue above (the background color), with slow clouds.
const RADIUS = 90, HIGH = .5; // the full blue starts at this sine of the height angle

export function createSky(THREE, scene, { clouds = 16, seed = 5, low = 9, high = 27 } = {}) {
  const geometry = new THREE.SphereGeometry(RADIUS, 24, 24), { position } = geometry.attributes;
  const colors = new THREE.BufferAttribute(new Float32Array(position.count * 3), 3);
  geometry.setAttribute('color', colors);
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Sky dome';
  dome.renderOrder = -1;
  dome.frustumCulled = false;
  scene.add(dome);

  // Each cloud is a row of puffs, big in the middle, all in one instanced mesh.
  const random = seededRandom(seed), puffs = [];
  for (let i = 0; i < clouds; i++) {
    const a = (i + .7 * random()) / clouds * Math.PI * 2, r = 70 + 9 * random(), y = low + (high - low) * random();
    const size = 1.7 + 1.5 * random(), count = 5 + Math.floor(random() * 3);
    for (let k = 0; k < count; k++) {
      const u = 2 * k / (count - 1) - 1, big = size * (1.15 - .6 * Math.abs(u)) * (.85 + .3 * random());
      const along = u * size * 2.5, depth = r + (random() - .5) * size;
      puffs.push([Math.sin(a) * depth + Math.cos(a) * along, y + big * .45, Math.cos(a) * depth - Math.sin(a) * along, a, big]);
    }
  }
  const white = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: .4, flatShading: true, fog: false });
  const cloudMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), white, puffs.length);
  cloudMesh.name = 'Clouds';
  const dummy = new THREE.Object3D();
  puffs.forEach(([x, y, z, a, big], i) => {
    dummy.position.set(x, y, z);
    dummy.rotation.y = a;
    dummy.scale.set(big * 1.35, big * .8, big);
    dummy.updateMatrix();
    cloudMesh.setMatrixAt(i, dummy.matrix);
  });
  cloudMesh.computeBoundingSphere();
  scene.add(cloudMesh);

  const top = new THREE.Color(-1, -1, -1), horizon = new THREE.Color(), mix = new THREE.Color();
  /** Paints the dome again when a scene has changed its background or fog color. */
  function match() {
    if (top.equals(scene.background) && horizon.equals(scene.fog.color)) return;
    top.copy(scene.background);
    horizon.copy(scene.fog.color);
    for (let i = 0; i < position.count; i++) {
      const u = Math.min(1, Math.max(0, position.getY(i) / RADIUS / HIGH));
      mix.copy(horizon).lerp(top, u ** .7);
      colors.setXYZ(i, mix.r, mix.g, mix.b);
    }
    colors.needsUpdate = true;
    // Clouds take on the light of the hour: white by day, peach at dusk, gray in a storm.
    white.color.copy(horizon).lerp(mix.setRGB(1, 1, 1), .65 * horizon.g);
    white.emissive.copy(white.color);
  }
  match();
  return (time = 0) => {
    match();
    cloudMesh.rotation.y = time * .004;
  };
}
