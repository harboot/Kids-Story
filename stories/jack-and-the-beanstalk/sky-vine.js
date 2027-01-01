import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { SKY_VINE } from './cloud-castle.js';
import { createPainter } from '../../core/painter.js';
import { addBlossom, addPod, addTendril, beanLeaf, growingTube, LEAF_GREENS, leafCoat } from './beanstalk.js';
import { reactiveProp } from './farm-activities.js';

/** The top of the beanstalk over the clouds, with its broad leaves (scenes 4 and 7). */
export function createSkyVine(THREE, scene, kit, sound) {
  const vine = addGroup(THREE, scene, 'Beanstalk over the cloud bank', SKY_VINE.x, 0, SKY_VINE.z), paint = createPainter(THREE), ball = kit.round;
  for (const [offset, width, color, out] of [[0, .25, 0x5d8f3e, .18], [Math.PI, .12, 0x9bbd57, .3], [Math.PI * .5, .1, 0x74a24a, .3]]) {
    const path = new THREE.CatmullRomCurve3(Array.from({ length: 28 }, (_, i) => {
      const y = -.95 + i * .232;
      return new THREE.Vector3(out * Math.sin(y * 2.25 + offset), y, out * Math.cos(y * 2.25 + offset));
    }));
    paint.add(growingTube(THREE, path, 48, 8, t => width * (1 - .7 * t * t)), color);
  }
  addTendril(THREE, paint, [.1, 4.9, .1], .6, 1.2); addTendril(THREE, paint, [-.2, 2.05, .1], 3.4, 1);
  addPod(paint, ball, [.3, 2.2, .1], -.4); addPod(paint, ball, [-.3, 4.1, .1], 3.3);
  addBlossom(paint, ball, [.25, 1.15, .25], -.8); addBlossom(paint, ball, [-.2, 3.5, .28], -2, 0xf3bcd2);
  paint.mesh('Wound stems', vine);
  const leaves = [], blade = beanLeaf(THREE).translate(-.95, 0, 0);
  for (const [i, [y, yaw, size]] of [[.6, -.28, .83], [1.58, 1.28, .98], [2.64, -.77, 1.11], [3.18, .22, 1.12], [4.56, 2.08, .88]].entries()) {
    const axis = addGroup(THREE, vine, 'Climbing leaf anchor', 0, y, 0, yaw);
    const leaf = addGroup(THREE, axis, 'Broad climbing leaf', .78 * size, 0, 0), one = new THREE.Mesh(blade, leafCoat(THREE, LEAF_GREENS[i % 4]));
    one.name = 'Leaf blade';
    one.scale.set(.76 * size, .8 * size, .66 * size);
    leaf.add(one);
    leaves.push({ axis, leaf });
  }
  const top = leaves[3].leaf;
  const leafTap = reactiveProp('wide-leaf', top, createHitBox(THREE, top, { radius: .57, y: .05 }),
    () => sound('skyLeaf'), (weight, t) => { top.rotation.z = .26 * weight * Math.sin(12 * t); },
    () => { top.rotation.z = 0; });
  return {
    leafTap,
    update(time) { leaves.forEach(({ axis }, i) => { axis.rotation.x = .057 * Math.sin(time * 2 + i * .78); }); },
  };
}
