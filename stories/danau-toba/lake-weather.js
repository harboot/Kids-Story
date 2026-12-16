import { addGroup } from '../../core/geometry.js';
import { smooth, span } from '../../core/story-timeline.js';
import { hill, riverLevel, valley } from './valley.js';

export const lakeLevel = 5.86;
export const floodHeight = time => riverLevel + (lakeLevel - riverLevel) * smooth(span(time, [7.65, 11.65]));

export function createLakeWeather(THREE, scene, kit, lights) {
  const { mesh, matte, round } = kit;
  const [hx, hz] = valley.hill;
  const lake = addGroup(THREE, scene, 'Rising Lake Toba');
  const water = new THREE.PlaneGeometry(118, 91, 34, 27);
  water.rotateX(-Math.PI / 2);
  const vertices = water.attributes.position;
  const colors = new Float32Array(vertices.count * 3);
  const dark = new THREE.Color(0x538e91), pale = new THREE.Color(0x80b1ac);
  const tone = new THREE.Color();
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i), z = vertices.getZ(i);
    const mottling = .49 + .21 * Math.sin(x * .26 + z * .27) + .22 * Math.cos(z * .47 - x * .24);
    tone.copy(dark).lerp(pale, mottling);
    colors.set([tone.r, tone.g, tone.b], i * 3);
  }
  water.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  mesh(water, new THREE.MeshLambertMaterial({ vertexColors: true }), 0, 0, -8, 1, 1, 1, lake);
  const shoreGeometry = new THREE.RingGeometry(.983, 1, 32).rotateX(-Math.PI / 2);
  const shore = mesh(shoreGeometry, matte(0xbbd6bb), hx, .022, hz, 1, 1, 1, lake);
  shore.name = 'Shoreline around Samosir Island';
  const streaks = Array.from({ length: 22 }, (_, i) => {
    const angle = i * 2.399963, distance = 8 + i % 7 * 2.65;
    const glint = mesh(round, matte(i % 2 ? 0xa0c5bd : 0x86b7af), hx + Math.cos(angle) * distance, .019,
      hz + Math.sin(angle) * distance, .82 + (i % 5) * .25, .008, .06, lake);
    glint.name = 'Lake surface ripple';
    return { glint, x: glint.position.x, z: glint.position.z };
  });

  const rainCount = 440, positions = new Float32Array(rainCount * 6);
  const rainGeometry = new THREE.BufferGeometry();
  const rainPositions = new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage);
  rainGeometry.setAttribute('position', rainPositions);
  const rainMaterial = new THREE.LineBasicMaterial({ color: 0xd6e5ec, transparent: true, depthWrite: false });
  const rain = new THREE.LineSegments(rainGeometry, rainMaterial);
  rain.name = 'Valley rain';
  rain.frustumCulled = false;
  scene.add(rain);

  const clouds = addGroup(THREE, scene, 'Storm clouds');
  for (let i = 0; i < 8; i++) {
    mesh(round, matte(i % 2 ? 0x657e89 : 0x758f97), -23 + i * 6.7, 13.9 + i % 3 * .93,
      -16 - (i % 2) * 7.8, 5.8, 1.65, 3.45, clouds);
  }
  const clear = new THREE.Color(0xb8dddf), overcast = new THREE.Color(0x7b9da9), after = new THREE.Color(0xc4e5e3);
  const fogClear = new THREE.Color(0xc2dcd6), fogStorm = new THREE.Color(0x91aeb8);
  return {
    update(time, phase, reducedMotion) {
      const storm = smooth(span(time, [4.12, 6.62])) * (1 - smooth(span(time, [10.25, 12.84])));
      const clearing = smooth(span(time, [10.85, 13.1]));
      lake.position.y = floodHeight(time);
      lake.visible = lake.position.y > .008;
      const radius = 1 - (1 - hill.crest) * lake.position.y / hill.height;
      shore.scale.set(hill.radiusX * radius * 1.014, 1, hill.radiusZ * radius * 1.014);
      for (const [i, { glint, x, z }] of streaks.entries()) {
        const wave = reducedMotion ? 0 : Math.sin(phase * .87 + i * 1.31);
        glint.position.x = x + .40 * wave;
        glint.position.z = z + .14 * wave;
        glint.scale.x = .79 + (i % 5) * .25 + .24 * wave;
      }

      scene.background.copy(clear).lerp(overcast, storm).lerp(after, clearing);
      scene.fog.color.copy(fogClear).lerp(fogStorm, storm);
      scene.fog.near = 26 - storm * 12;
      scene.fog.far = 80 - storm * 31;
      lights.sun.intensity = 1.9 - 1.0 * storm + .30 * clearing;
      clouds.visible = time > 3.8;
      clouds.position.set(6.4 * clearing, 5.2 * (1 - storm) + 3.7 * clearing, -12 * clearing);

      rain.visible = !reducedMotion && storm > .035;
      if (!rain.visible) return;
      rainMaterial.opacity = .56 * storm;
      for (let i = 0; i < rainCount; i++) {
        const drift = i * 29 % 173;
        const y = ((i * 1.719 - phase * (13.1 + i % 4)) % 20 + 20) % 20;
        const x = -13.5 + (i * 59 % 457) / 10 + .15 * y;
        const z = -30 + drift * .245;
        const end = .37 + i % 4 * .075;
        const bottom = Math.max(lake.position.y + .024, 0);
        const index = i * 6;
        positions[index] = x;
        positions[index + 1] = Math.max(y, bottom);
        positions[index + 2] = z;
        positions[index + 3] = x - .13;
        positions[index + 4] = Math.max(y - end, bottom);
        positions[index + 5] = z + .036;
        if (y < bottom) positions[index + 3] = x;
      }
      rainPositions.needsUpdate = true;
    },
  };
}
