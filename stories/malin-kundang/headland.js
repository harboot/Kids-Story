import { addGroup } from '../../core/geometry.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createGadang } from './village.js';

// The rocky headland at the end of the village (scenes 4 and 7): a grassy point with
// cliffs, the open sea on three sides and the village far behind. `mood` 'dusk' is the
// orange evening of Mother Waits; 'storm' is the dark evening of Mother's Tears.
export const SEA_LEVEL = -2.6;
export const WATCH_SPOT = Object.freeze([.3, 0, 3.3]);
const OUTLINE = [[-30, -40], [-30, -6], [-8, -3.2], [-4.6, .8], [-3.1, 3.5], [-1.1, 4.7], [1.5, 4.5], [3.5, 2.8], [4.7, -.4], [9, -4], [30, -6.5], [30, -40]];
const PALMS = [[-6.5, -6, 5.2], [-3.2, -8.5, 5.6], [5.4, -7.2, 4.9], [9.5, -9.4, 5.4], [-10.5, -9, 5]];

function inside(x, z) {
  let hit = false;
  for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i++) {
    const [xi, zi] = OUTLINE[i], [xj, zj] = OUTLINE[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) hit = !hit;
  }
  return hit;
}

/** The highest point the camera must clear at (x, z) on the headland. */
export function headlandGround(x, z) {
  for (const [px, pz, h] of PALMS) if (Math.hypot(x - px, z - pz) < 1.6) return h + .6;
  if (Math.hypot(x - 2.6, z - 1.2) < 1.3) return 1.5;
  return inside(x, z) ? .25 : SEA_LEVEL;
}

export function createHeadland(THREE, scene, kit, { mood = 'dusk' } = {}) {
  const { mesh, matte, box, round, facet } = kit;
  const storm = mood === 'storm';
  setupSceneLighting(THREE, scene, storm ? {
    sky: 0x6f7c8f, fog: [16, 60], fogColor: 0x7d8796,
    hemisphere: [0xb9c3d1, 0x5d6658, 1.45],
    sun: { color: 0xc9d2e4, intensity: 1.05, position: [6, 9, -4] },
  } : {
    sky: 0xf1ad78, fog: [22, 75], fogColor: 0xeeb38a,
    hemisphere: [0xffd9b0, 0x8f7a63, 1.6],
    sun: { color: 0xffa860, intensity: 1.9, position: [-8, 4, 9] },
  });
  const shape = new THREE.Shape();
  OUTLINE.forEach(([x, z], i) => (i ? shape.lineTo(x, z) : shape.moveTo(x, z)));
  const land = new THREE.ExtrudeGeometry(shape, { depth: 3, bevelEnabled: false }).rotateX(Math.PI / 2);
  mesh(land, matte(storm ? 0x6d7a55 : 0x8f9a5a), 0, 0, 0, 1, 1, 1);
  mesh(box, matte(storm ? 0x3f5f6e : 0x4f8d9a), 0, SEA_LEVEL, 30, 200, .1, 140);
  // Cliff boulders around the point, darker at the waterline.
  const rock = [0x7d756c, 0x8c8277, 0x6c655f].map(matte);
  for (let i = 1; i < OUTLINE.length - 2; i++) {
    const [ax, az] = OUTLINE[i], [bx, bz] = OUTLINE[i + 1];
    const steps = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 1.3));
    for (let k = 0; k < steps; k++) {
      const u = k / steps, x = ax + (bx - ax) * u, z = az + (bz - az) * u, size = .7 + .35 * ((i + k) % 3);
      mesh(facet, rock[(i + k) % 3], x, -.35 - .25 * (k % 2), z, size, size * .8, size * .9);
      mesh(facet, rock[(i + k + 1) % 3], x * 1.04, SEA_LEVEL + .4, z * 1.04 + .3, size * 1.2, size, size);
    }
  }
  // The watching rock Ibu stands beside and the grass path from the village.
  mesh(facet, rock[1], 2.6, .45, 1.2, 1, .6, .85);
  mesh(facet, rock[0], -2.2, .3, 2.2, .7, .4, .6);
  const path = matte(storm ? 0x8d8467 : 0xc2a57a);
  for (let i = 0; i < 10; i++) mesh(new THREE.CircleGeometry(.55, 8).rotateX(-Math.PI / 2), path, -2.6 + .35 * Math.sin(i), .01, 2 - i * 1.15, 1, 1, 1);
  const grass = matte(storm ? 0x5b6b47 : 0x7a8d4c);
  for (let i = 0; i < 30; i++) mesh(facet, grass, -6 + (i * 3.7) % 12, .08, -1 - (i * 2.3) % 9, .25, .18, .25);
  const trunk = matte(0x7a5a43);
  const fronds = [];
  for (const [x, z, h] of PALMS) {
    const palm = addGroup(THREE, scene, 'Coconut palm', x, 0, z);
    mesh(new THREE.CylinderGeometry(.11, .18, h, 8), trunk, 0, h / 2, 0, 1, 1, 1, palm).rotation.z = -.08;
    const crown = addGroup(THREE, palm, 'Palm crown', .15, h, 0);
    for (let i = 0; i < 7; i++) {
      const frond = addGroup(THREE, crown, 'Palm frond', 0, 0, 0, i * .9);
      mesh(facet, matte(i % 2 ? 0x5f8343 : 0x72944a), .72, -.04, 0, .94, .1, .21, frond).rotation.z = -.22;
    }
    fronds.push(crown);
  }
  for (const [x, z, s] of [[-14, -20, 1], [-5, -23, .9], [6, -21, 1.05], [15, -19, .95]]) createGadang(THREE, scene, kit, x, z, s);
  // Low sun over the sea (dusk) or a bank of storm clouds (storm).
  const sun = mesh(round, new THREE.MeshBasicMaterial({ color: 0xffd08a, fog: false }), -14, 5, 70, 3.2, 3.2, 3.2);
  sun.name = 'Evening sun';
  sun.visible = !storm;
  return { fronds, sun };
}
