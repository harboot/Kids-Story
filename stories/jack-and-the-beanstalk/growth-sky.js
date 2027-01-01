import { addGroup } from '../../core/geometry.js';
import { addSkyDome, addStars } from '../../core/sky-dome.js';

// The sky of scene 3: a late sun, a night with a moon and stars, and a clear morning.
const SKIES = {
  sunset: { top: 0x9a97cc, horizon: 0xffc9a0, below: 0xe2bda6, sky: 0xffdfca, earth: 0xa08258, sun: 0xffbf89, light: 1.85, fill: 1.5 },
  night: { top: 0x15234a, horizon: 0x51638f, below: 0x31405f, sky: 0x9fb4e6, earth: 0x3d4a5c, sun: 0xb4c8f4, light: .85, fill: .92 },
  dawn: { top: 0x7fbce6, horizon: 0xffe6c6, below: 0xeadfc6, sky: 0xf4f0ea, earth: 0xa59c70, sun: 0xffdca4, light: 2.1, fill: 1.5 },
};
const MOON = [.42, .3, -.86];

export function createGrowthSky(THREE, scene, { sun, hemisphere }) {
  const skies = Object.fromEntries(Object.entries(SKIES).map(([name, look]) => [name, Object.fromEntries(Object.entries(look).map(([key, value]) => [key, value > 10 ? new THREE.Color(value) : value]))]));
  const { dome } = addSkyDome(THREE, scene, { top: 0xffffff, horizon: 0xffffff, radius: 92 });
  const { position, color } = dome.geometry.attributes, tone = {}, c = new THREE.Color();
  for (const [key, value] of Object.entries(skies.sunset)) tone[key] = value.isColor ? new THREE.Color() : 0;
  const stars = addStars(THREE, scene, { count: 130, radius: 86 });
  const moon = addGroup(THREE, scene, 'Moon', ...MOON.map(v => v * 84));
  moon.lookAt(0, 0, 0);
  const glow = (radius, hex, strength, z) => {
    const disc = new THREE.Mesh(new THREE.CircleGeometry(radius, 28), new THREE.MeshBasicMaterial({ color: hex, fog: false, depthWrite: false, transparent: true, opacity: 0 }));
    disc.name = 'Moon light';
    disc.position.z = z;
    disc.renderOrder = -1;
    moon.add(disc);
    return { disc, strength };
  };
  const lights = [glow(9.5, 0x8fa6d8, .13, -.3), glow(6.6, 0xb9c9ec, .2, -.2), glow(4.1, 0xfff3d4, 1, 0), glow(.8, 0xe6d7b4, .8, .1), glow(.5, 0xe6d7b4, .8, .1)];
  lights[3].disc.position.x = -1.3; lights[3].disc.position.y = .9; lights[4].disc.position.x = 1.2; lights[4].disc.position.y = -1.1;
  let shown = '';

  /** `dim` 0 to 1: sunset to night; `light` 0 to 1: night to morning. */
  return function pose(dim, light) {
    const now = `${dim.toFixed(3)} ${light.toFixed(3)}`;
    if (now === shown) return;
    shown = now;
    const { sunset, night, dawn } = skies;
    for (const key of Object.keys(tone)) {
      if (tone[key].isColor) tone[key].copy(sunset[key]).lerp(night[key], dim).lerp(dawn[key], light);
      else { const evening = sunset[key] + (night[key] - sunset[key]) * dim; tone[key] = evening + (dawn[key] - evening) * light; }
    }
    for (let i = 0; i < position.count; i++) {
      const y = position.getY(i) / 92;
      if (y < 0) c.copy(tone.horizon).lerp(tone.below, Math.min(1, -y * 4)); else c.copy(tone.horizon).lerp(tone.top, y ** .6);
      color.setXYZ(i, c.r, c.g, c.b);
    }
    color.needsUpdate = true;
    scene.background.copy(tone.horizon);
    scene.fog.color.copy(tone.below).lerp(tone.horizon, .5);
    sun.color.copy(tone.sun); sun.intensity = tone.light;
    hemisphere.color.copy(tone.sky); hemisphere.groundColor.copy(tone.earth); hemisphere.intensity = tone.fill;
    const dark = Math.max(0, dim * (1 - light * 1.6));
    stars.material.opacity = .9 * dark;
    moon.visible = stars.visible = dark > .01;
    for (const { disc, strength } of lights) disc.material.opacity = strength * dark;
  };
}
