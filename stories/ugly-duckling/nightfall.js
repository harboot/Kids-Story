import { addGroup } from '../../core/geometry.js';
import { addStars } from './sky.js';

/**
 * Evening that falls over a scene: `set(k)` with k from 0 (the scene's own light) to 1 (night).
 * A dark blue dome fades in over the sky, the stars come out, the sun sinks, a moon rises in
 * the direction `moon`, and the lights and the fog turn cooler. `sky` is what addSkyDome
 * returned, `lights` what setupSceneLighting returned.
 */
export function createNightfall(THREE, scene, { sky, lights, moon = null, top = 0x141c4c, low = 0x46407c, glow = 0x8aa0e0, dim = .6, sink = 9, moonSize = 3.4 } = {}) {
  const geometry = new THREE.SphereGeometry(89, 24, 10), colors = [], c = new THREE.Color(), high = new THREE.Color(top), rim = new THREE.Color(low);
  for (let i = 0, p = geometry.attributes.position; i < p.count; i++) { c.copy(rim).lerp(high, Math.max(0, p.getY(i) / 89) ** .5); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const veil = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  veil.name = 'Night sky veil';
  veil.renderOrder = -1.5;
  scene.add(veil);
  const stars = addStars(THREE, scene, { count: 150 });
  let disc = null;
  const faces = [];
  if (moon) {
    disc = addGroup(THREE, scene, 'Sky moon');
    const circle = (x, y, r, color, opacity, z) => {
      const face = new THREE.Mesh(new THREE.CircleGeometry(r, 22), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, fog: false, depthWrite: false }));
      face.name = 'Moon face';
      face.position.set(x, y, z);
      face.renderOrder = -1 + z;
      disc.add(face);
      faces.push([face.material, opacity]);
    };
    circle(0, 0, moonSize * 2.5, 0xb8c4f0, .1, -.3);
    circle(0, 0, moonSize * 1.6, 0xd8dcf8, .18, -.2);
    circle(0, 0, moonSize, 0xfff6dc, 1, -.1);
    for (const [x, y, r] of [[-.3, .32, .2], [.34, .08, .15], [-.08, -.38, .24], [.28, -.48, .1], [-.55, -.15, .11]]) circle(x * moonSize, y * moonSize, r * moonSize, 0xeadfbd, 1, -.05);
  }
  const sunFrom = lights.sun.intensity, skyFrom = lights.hemisphere.intensity, warm = lights.hemisphere.color.clone(), cool = new THREE.Color(glow), fog = scene.fog?.color.clone(), dusk = new THREE.Color(low), discFrom = sky.sun?.position.y;
  return {
    stars,
    set(k) {
      veil.visible = stars.visible = k > .01;
      veil.material.opacity = .8 * k;
      stars.material.opacity = Math.max(0, k * 1.5 - .5);
      lights.sun.intensity = sunFrom * (1 - dim * k);
      lights.hemisphere.intensity = skyFrom * (1 - .5 * dim * k);
      lights.hemisphere.color.copy(warm).lerp(cool, .7 * k);
      if (fog) scene.fog.color.copy(fog).lerp(dusk, .7 * k);
      if (sky.sun) sky.sun.position.y = discFrom - sink * k;
      if (disc) {
        disc.visible = k > .05;
        const length = Math.hypot(...moon), r = 82;
        disc.position.set(moon[0] / length * r, (moon[1] / length - .1 * (1 - k)) * r, moon[2] / length * r);
        disc.lookAt(0, 0, 0);
        for (const [material, opacity] of faces) material.opacity = opacity * Math.min(1, k * 1.6);
      }
    },
  };
}
