import { hash2 } from '../../core/terrain.js';
import { createInstances, lambert } from './props.js';

// A crowd of villagers who have come to watch: simple figures drawn as instances, so that many
// of them cost only a few draws. They sway, and clap now and then.
const SHIRTS = [0xd86a4a, 0x4a9a9a, 0xe8a83a, 0x7a5ab0, 0x3a6a8a, 0xd8503e, 0x4a8a50, 0xe87ab0];
const CLOTHS = [0x4a3a5a, 0x6a3a3a, 0x2a262e, 0x4a5a6a, 0x8a2a2a, 0x3a4a6a];
const SCARVES = [0xf6e0b0, 0x8ac8c0, 0xf0a0b0, 0xfff0d8, 0xc8a8e8];
const SKINS = [0xc48a60, 0xcc9066, 0xb07850, 0xa8704a];
const pick = (list, i, seed) => list[Math.floor(hash2(i, seed) * list.length) % list.length];

/** `spots`: [x, z] of each villager; all of them look toward `focus`. Returns `draw(time)`. */
export function createVillagers(THREE, scene, spots, { focus = [0, 0], ground = () => 0 } = {}) {
  const n = spots.length, white = () => lambert(THREE, 0xffffff);
  const part = (name, geometry, count) => createInstances(THREE, scene, `Villager ${name}`, geometry, white(), count);
  const cloths = part('cloths', new THREE.CylinderGeometry(.17, .27, .9, 8), n), shirts = part('shirts', new THREE.CylinderGeometry(.17, .21, .62, 8), n);
  const heads = part('heads', new THREE.IcosahedronGeometry(.23, 1), n), hats = part('hats', new THREE.SphereGeometry(.25, 8, 4, 0, Math.PI * 2, 0, Math.PI * .55), n);
  const arms = part('arms', new THREE.CylinderGeometry(.055, .065, .56, 6).translate(0, -.26, 0), n * 2);
  const feet = part('feet', new THREE.BoxGeometry(.13, .09, .26), n * 2), eyes = part('eyes', new THREE.IcosahedronGeometry(.028, 0), n * 2);
  const color = new THREE.Color();
  const paint = (instances, i, hex) => instances.mesh.setColorAt(i, color.setHex(hex));
  const folk = spots.map(([x, z], i) => {
    const woman = i % 2 === 0, child = i % 7 === 3, size = (child ? .72 : .98) + .12 * hash2(i, 91);
    const skin = pick(SKINS, i, 92), shirt = pick(SHIRTS, i, 93), cloth = pick(CLOTHS, i, 94);
    paint(cloths, i, cloth); paint(shirts, i, shirt); paint(heads, i, skin); paint(hats, i, woman ? pick(SCARVES, i, 95) : (i % 4 === 1 ? 0x2a262e : 0x3a2418));
    for (const s of [0, 1]) { paint(arms, i * 2 + s, shirt); paint(feet, i * 2 + s, 0x7a4a2c); paint(eyes, i * 2 + s, 0x2e1c14); }
    return { x, y: ground(x, z), z, size, woman, yaw: Math.atan2(focus[0] - x, focus[1] - z), phase: hash2(i, 96) * 6.3, claps: i % 3 !== 2 };
  });
  return function draw(time) {
    folk.forEach(({ x, y, z, size, woman, yaw, phase, claps }, i) => {
      const sin = Math.sin(yaw), cos = Math.cos(yaw), sway = .05 * Math.sin(time * 1.6 + phase);
      // A point of the figure, `side` to its left, `up` and `front` of its feet.
      const at = (side, up, front = 0) => [x + size * (cos * (side + sway * up) + sin * front), y + size * up, z + size * (-sin * (side + sway * up) + cos * front)];
      const clap = claps ? Math.max(0, Math.sin(time * .5 + phase)) : 0, beat = .5 + .5 * Math.sin(time * 9 + phase);
      cloths.put(i, at(0, .52), size, [0, yaw, 0]);
      shirts.put(i, at(0, 1.26), size, [0, yaw, 0]);
      heads.put(i, at(0, 1.8), size, [0, yaw, 0]);
      hats.put(i, at(0, 1.84, -.03), woman ? [size, size * 1.15, size] : [size * .97, size * .85, size * .97], [-.22, yaw, 0]);
      for (const s of [0, 1]) {
        const side = s ? 1 : -1;
        arms.put(i * 2 + s, at(side * .24, 1.5), size, [-1.15 * clap, yaw, side * (.16 - clap * (.5 - .28 * beat))]);
        feet.put(i * 2 + s, at(side * .1, .05, .06), size, [0, yaw, 0]);
        eyes.put(i * 2 + s, at(side * .08, 1.82, .215), size);
      }
    });
  };
}
