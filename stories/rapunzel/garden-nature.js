import { addGroup } from '../../core/geometry.js';
import { distanceToPath, hash2, pickTone, waves } from '../../core/terrain.js';
import { hillAt } from './ground.js';
import { grassTuft, join, scatter } from './valley-land.js';

// What surrounds the cottage and the garden (scenes 1 and 10) up to the horizon: woods on
// the hills, far mountains, evening clouds, and grass with wild flowers on the meadow.
// Everything that repeats is instanced or one mesh.

/** `sun` ([x, z]) is the direction of the low sun: no woods stand before it. `open(x, z)`: may grass grow here? */
export function addGardenNature(THREE, scene, kit, { sun, open }) {
  const nature = addGroup(THREE, scene, 'Woods and meadow');
  const round = [], firs = [], gap = [[0, 0], [sun[0] * 60, sun[1] * 60]];
  for (let i = 0; i < 460; i++) {
    const a = i * 2.39996, r = 20 + 26 * Math.sqrt((i + .5) / 460), x = Math.cos(a) * r, z = Math.sin(a) * r, h = hash2(x, z);
    if (Math.abs(x) > 46 || Math.abs(z) > 46 || waves(x * 2.3 + 3, z * 2.3) < .47 || distanceToPath(gap, x, z) < 7 || (Math.abs(x + 2.6) < 2.5 && z > 0)) continue;
    const size = 1 + .8 * h, y = hillAt(x, z).height;
    if (hash2(z, x) < .68) round.push([x, y + size * .9, z, size, size * 1.05, size, h * 6, pickTone([0x5c7340, 0x6e8445, 0x85924a, 0xa39a4e, 0xb98f4a], hash2(x + 3, z))]);
    else firs.push([x, y + size * 1.45, z, size * .75, size * 3.1, size * .75, h * 6, pickTone([0x45603f, 0x506c46, 0x5d764a], hash2(x + 3, z))]);
  }
  scatter(THREE, nature, new THREE.IcosahedronGeometry(1, 1), 'Hill woods', round);
  scatter(THREE, nature, new THREE.ConeGeometry(1, 1, 7), 'Hill firs', firs);

  const peaks = [];
  for (const [x, z, s] of [[-58, -30, 1], [-40, -52, 1.25], [-14, -60, 1], [12, -58, 1.3], [40, -46, 1.05], [60, -18, 1.25], [58, 20, 1], [30, 56, 1.2], [-4, 62, 1], [-36, 50, 1.25], [-60, 34, 1]])
    peaks.push(new THREE.ConeGeometry(13 * s, 15 * s, 7).rotateY(x).translate(x, 6.5 * s, z));
  const mountains = kit.mesh(join(THREE, peaks), kit.matte(0x9189b0), 0, 0, 0, 1, 1, 1, nature);
  mountains.name = 'Evening mountains';

  // Evening clouds: heaps lit from below by the sun, and long thin streaks over the horizon.
  const puffs = [];
  for (const [x, y, z, s] of [[-30, 25, -50, 1], [8, 30, -60, 1.3], [44, 24, -38, 1.1], [56, 28, 18, 1.2], [10, 26, 58, 1.1], [-44, 30, 36, 1.2]])
    for (const [px, py, r] of [[-5, -.4, 1.8], [-2.2, .4, 2.6], [1.2, .7, 3], [4.4, 0, 2.3], [7, -.5, 1.4]]) puffs.push(new THREE.IcosahedronGeometry(r * s, 1).scale(1.35, .5, .9).translate(x + px * s, y + py * s, z));
  for (const [x, y, z, long] of [[-66, 15, -18, 15], [-62, 20, 20, 19], [-40, 17, -56, 14], [26, 16, -64, 16], [64, 15, -6, 15], [30, 17, 62, 17]])
    puffs.push(new THREE.IcosahedronGeometry(1, 1).scale(long, .55, 1.6).rotateY(Math.atan2(x, z)).translate(x, y, z));
  const clouds = new THREE.Mesh(join(THREE, puffs), new THREE.MeshLambertMaterial({ color: 0xf0b8a8, emissive: 0x8a4a48, fog: false }));
  clouds.name = 'Evening clouds';
  scene.add(clouds);

  const tufts = [], stems = [], heads = [];
  for (let i = 0; i < 1700; i++) {
    const a = i * 2.39996, r = 2 + 15 * Math.sqrt((i + .5) / 1700), h = hash2(i, 7), x = Math.cos(a) * r + (h - .5) * .5, z = Math.sin(a) * r + (hash2(7, i) - .5) * .5;
    if (!open(x, z)) continue;
    const drift = waves(x * 3 + 4, z * 3);
    if (drift > .6 && h < .5) {
      const height = .17 + .15 * h;
      stems.push([x, height / 2, z, .016, height, .016, 0, 0x587a42]);
      heads.push([x, height, z, .055, .04, .055, h * 6, pickTone([0xf2d060, 0xfff6e8, 0xe58fa8, 0xa98ad0], (waves(x * 2 - 9, z * 2) - .2) * 1.7)]);
    } else if (h < .5) tufts.push([x, -.01, z, 1, .7 + h, 1, h * 40, pickTone([0x5f7c40, 0x6f8c48, 0x86994f, 0xa3a45a], hash2(x, z))]);
  }
  scatter(THREE, nature, grassTuft(THREE), 'Grass tufts', tufts);
  scatter(THREE, nature, new THREE.BoxGeometry(1, 1, 1), 'Flower stems', stems);
  scatter(THREE, nature, new THREE.IcosahedronGeometry(1, 0), 'Wild flower heads', heads);
  return { nature, clouds };
}
