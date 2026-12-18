import { addGroup } from '../../core/geometry.js';
import { smooth, span } from '../../core/story-timeline.js';
import { hillContourPoint, hillHeight, hillRadiusAtHeight, riverLevel, valley } from './valley.js';

export const lakeLevel = 5.86;
// When the storm builds and ends, the water rises and the sky clears (seconds of the
// scene's opening), and the level the water rises from and to.
export const LAKE_TIMELINE = Object.freeze({ storm: [4.12, 6.62], calm: [10.25, 12.84], flood: [7.65, 10.70], clear: [10.85, 13.1], from: riverLevel, to: lakeLevel });
export const floodHeight = (time, { flood, from, to } = LAKE_TIMELINE) => from + (to - from) * smooth(span(time, flood));

export function createLakeWeather(THREE, scene, kit, lights, timeline = LAKE_TIMELINE) {
  const T = timeline;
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
  const shoreSegments = 96;
  const shoreGeometry = new THREE.BufferGeometry();
  const shorePositions = new THREE.BufferAttribute(new Float32Array(shoreSegments * 18), 3).setUsage(THREE.DynamicDrawUsage);
  shoreGeometry.setAttribute('position', shorePositions);
  const shore = mesh(shoreGeometry, new THREE.MeshBasicMaterial({ color: 0xbad8bd, side: THREE.DoubleSide }),
    0, .022, 0, 1, 1, 1, lake);
  shore.frustumCulled = false;
  shore.name = 'Shoreline around Samosir Island';
  let previousLevel;
  function updateShore(level) {
    if (level === previousLevel) return;
    previousLevel = level;
    const radius = hillRadiusAtHeight(level);
    for (let i = 0; i < shoreSegments; i++) {
      const a = i * Math.PI * 2 / shoreSegments, b = (i + 1) * Math.PI * 2 / shoreSegments;
      const nearA = hillContourPoint(a, radius + .001), farA = hillContourPoint(a, radius + .013);
      const nearB = hillContourPoint(b, radius + .001), farB = hillContourPoint(b, radius + .013);
      [nearA, nearB, farA, nearB, farB, farA].forEach(([x, z], vertex) => shorePositions.setXYZ(i * 6 + vertex, x, 0, z));
    }
    shorePositions.needsUpdate = true;
  }
  const streaks = Array.from({ length: 22 }, (_, i) => {
    const angle = i * 2.399963, distance = 8 + i % 7 * 2.65;
    const glint = mesh(round, matte(i % 2 ? 0xa0c5bd : 0x86b7af), hx + Math.cos(angle) * distance, .019,
      hz + Math.sin(angle) * distance, .82 + (i % 5) * .25, .008, .06, lake);
    glint.name = 'Lake surface ripple';
    return { glint, x: glint.position.x, z: glint.position.z };
  });

  const impactMaterial = new THREE.MeshBasicMaterial({ color: 0xd3e8e5, transparent: true, opacity: 0, depthWrite: false });
  const impactGeometry = new THREE.RingGeometry(.82, 1, 10).rotateX(-Math.PI / 2);
  const impacts = new THREE.InstancedMesh(impactGeometry, impactMaterial, 96);
  impacts.name = 'Rain impacts';
  impacts.frustumCulled = false;
  impacts.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const impactMatrix = new THREE.Matrix4();
  scene.add(impacts);

  const rainCount = 1050, positions = new Float32Array(rainCount * 6);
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
  const cloud = addGroup(THREE, scene, 'Rainmaker cloud', 8.7, 12.1, -21.15);
  const cloudMaterial = new THREE.MeshLambertMaterial({ color: 0xe2ece3, flatShading: true });
  for (const [x, y, z, sx, sy, sz] of [[0, 0, 0, 2.6, .79, 1.25], [-1.48, .17, .13, 1.15, .76, .93],
    [1.38, .46, -.23, 1.31, 1.06, 1.14], [-.44, .72, -.07, 1.48, 1.04, 1.03]]) {
    mesh(round, cloudMaterial, x, y, z, sx, sy, sz, cloud);
  }
  const brightCloud = new THREE.Color(0xe2ece3), darkCloud = new THREE.Color(0x687985);
  const clear = new THREE.Color(0xb8dddf), overcast = new THREE.Color(0x7b9da9), after = new THREE.Color(0xc4e5e3);
  const fogClear = new THREE.Color(0xc2dcd6), fogStorm = new THREE.Color(0x91aeb8);
  return {
    cloud,
    update(time, phase, reducedMotion, repeat = 0) {
      const openingStorm = smooth(span(time, T.storm)) * (1 - smooth(span(time, T.calm)));
      const storm = Math.max(openingStorm, repeat);
      const clearing = smooth(span(time, T.clear));
      lake.position.y = floodHeight(time, T);
      lake.visible = lake.position.y > .008;
      if (lake.visible) updateShore(lake.position.y);
      for (const [i, { glint, x, z }] of streaks.entries()) {
        const wave = reducedMotion ? 0 : Math.sin(phase * .87 + i * 1.31);
        glint.position.x = x + .40 * wave;
        glint.position.z = z + .14 * wave;
        glint.scale.x = .79 + (i % 5) * .25 + .24 * wave;
      }

      scene.background.copy(clear).lerp(after, clearing).lerp(overcast, storm);
      scene.fog.color.copy(fogClear).lerp(fogStorm, storm);
      scene.fog.near = 26 - storm * 12;
      scene.fog.far = 80 - storm * 31;
      lights.sun.intensity = 1.9 - 1.0 * storm + .30 * clearing;
      clouds.visible = time > T.storm[0] - .3;
      cloud.visible = clearing > .59;
      cloud.position.x = 8.7 + (reducedMotion ? 0 : .28 * Math.sin(phase * .22));
      cloudMaterial.color.copy(brightCloud).lerp(darkCloud, storm);
      clouds.position.set(6.4 * clearing, 5.2 * (1 - storm) + 3.7 * clearing, -12 * clearing);

      rain.visible = storm > .035 && (!reducedMotion || repeat > .035);
      impacts.visible = rain.visible;
      if (impacts.visible) {
        impactMaterial.opacity = .5 * storm;
        for (let i = 0; i < impacts.count; i++) {
          const x = -13 + (i * 73 % 410) * .10, z = -30 + (i * 47 % 342) * .10;
          const t = (phase * (1.55 + i % 4 * .11) + i * .618) % 1;
          const radius = .053 + .31 * t;
          const y = Math.max(lake.position.y, 0, hillHeight(x, z)) + .027;
          impactMatrix.makeScale(radius, 1, radius);
          impactMatrix.setPosition(x, y, z);
          impacts.setMatrixAt(i, impactMatrix);
        }
        impacts.instanceMatrix.needsUpdate = true;
      }
      if (!rain.visible) return;
      rainMaterial.opacity = .74 * storm;
      for (let i = 0; i < rainCount; i++) {
        const drift = i * 29 % 173;
        const y = ((i * 1.719 - phase * (13.1 + i % 4)) % 20 + 20) % 20;
        const x = -13.5 + (i * 59 % 457) / 10 + .15 * y;
        const z = -30 + drift * .245;
        const end = .52 + i % 4 * .125;
        const bottom = Math.max(lake.position.y + .024, hillHeight(x, z));
        const index = i * 6;
        positions[index] = x;
        positions[index + 1] = Math.max(y, bottom);
        positions[index + 2] = z;
        positions[index + 3] = x - .13;
        positions[index + 4] = Math.max(y - end, bottom);
        positions[index + 5] = z + .036;
        if (y < bottom) {
          positions[index + 3] = x;
          positions[index + 5] = z;
        }
      }
      rainPositions.needsUpdate = true;
    },
  };
}
