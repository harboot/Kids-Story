import { addGroup } from '../../core/geometry.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';

// The open sea on a bright morning (scene 3): deep blue water all round, foam sliding
// past the ship, clouds and a few far islands. No land is near.
const FOAM_STEP = 9, SAILING = 1.5;

export function createOpenSea(THREE, scene, kit) {
  const { mesh, matte, box, round, facet } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0x86cbee, fog: [34, 115], fogColor: 0xbfe4f1,
    hemisphere: [0xffffff, 0x7fb0bd, 1.8],
    sun: { color: 0xfff0c9, intensity: 2, position: [7, 11, -6] },
  });
  mesh(box, matte(0x2f89a8), 0, -.2, 0, 260, .2, 260);
  // Foam streaks repeat every FOAM_STEP, so the whole field can slide and start again.
  const foam = addGroup(THREE, scene, 'Sea foam', 0, -.09, 0);
  const crest = matte(0xd8f0f2), swell = matte(0x4a9fb9);
  for (let i = -5; i <= 5; i++) for (let k = 0; k < 14; k++) {
    const side = k % 2 ? 1 : -1, z = side * (3 + k * 1.9), x = i * FOAM_STEP + (k * 3.7) % FOAM_STEP;
    mesh(box, k % 3 ? swell : crest, x, 0, z, 1.1 + (k % 4) * .45, .02, .1 + .02 * k, foam);
  }
  // White water along the hull, and the wake behind the stern.
  const wake = addGroup(THREE, scene, 'Ship wake', 0, -.08, 0);
  for (const side of [-1, 1]) {
    mesh(box, crest, 4.3, 0, side * 1.45, 3, .03, .16, wake).rotation.y = side * .3;
    mesh(box, crest, 0, 0, side * 1.98, 5.2, .03, .13, wake);
    mesh(box, crest, -8.6, 0, side * 1.35, 6, .03, .2, wake).rotation.y = side * .12;
  }
  const islands = addGroup(THREE, scene, 'Far islands');
  for (const [x, z, w, h] of [[-62, -34, 11, 6], [-50, -52, 14, 8], [34, -66, 13, 7], [-70, 26, 12, 7], [20, 70, 15, 8]]) {
    mesh(round, matte(0x6f9f8c), x, -.8, z, w, h, w * .6, islands);
    mesh(facet, matte(0x7fae93), x + w * .5, -.8, z + 2, w * .6, h * .6, w * .4, islands);
  }
  const clouds = addGroup(THREE, scene, 'Morning clouds');
  const white = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true, emissive: 0x8fa9b5, emissiveIntensity: .35 });
  for (const [x, y, z, s] of [[-40, 19, -22, 1.2], [-34, 23, 18, 1], [12, 22, -44, 1.3], [30, 20, 26, 1.1], [-6, 26, 48, 1.2]]) {
    for (const [dx, dy, r] of [[-3, 0, 2.2], [0, .8, 3], [3.2, .1, 2.4]]) mesh(round, white, x + dx * s, y + dy * s, z, r * s, r * .62 * s, r * .8 * s, clouds);
  }
  return time => {
    foam.position.x = -(time * SAILING % FOAM_STEP);
    foam.position.y = -.09 + .015 * Math.sin(time * 1.1);
    wake.scale.z = 1 + .03 * Math.sin(time * 2.3);
    clouds.position.x = 4 * Math.sin(time * .02);
  };
}
