import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { SKY_VINE } from './cloud-castle.js';
import { reactiveProp } from './farm-activities.js';

/** The top of the beanstalk over the clouds, with its broad leaves (scenes 4 and 7). */
export function createSkyVine(THREE, scene, kit, sound) {
  const { mesh, matte, round } = kit;
  const vine = addGroup(THREE, scene, 'Beanstalk over the cloud bank', SKY_VINE.x, 0, SKY_VINE.z);
  for (const [offset, width, color] of [[0, .267, 0x638e47], [Math.PI, .121, 0xa1ba59]]) {
    const path = new THREE.CatmullRomCurve3(Array.from({ length: 24 }, (_, i) => {
      const y = -.95 + i * .269;
      return new THREE.Vector3(.18 * Math.sin(y * 2.25 + offset), y, .17 * Math.cos(y * 2.25 + offset));
    }));
    mesh(new THREE.TubeGeometry(path, 48, width, 8, false), matte(color), 0, 0, 0, 1, 1, 1, vine);
  }
  const leaves = [];
  for (const [y, yaw, size] of [[.6, -.28, .83], [1.58, 1.28, .98], [2.64, -.77, 1.11], [3.18, .22, 1.12], [4.56, 2.08, .88]]) {
    const axis = addGroup(THREE, vine, 'Climbing leaf anchor', 0, y, 0, yaw);
    const leaf = addGroup(THREE, axis, 'Broad climbing leaf', .61 * size, 0, 0);
    mesh(round, matte(0x85ad52), 0, 0, 0, .72 * size, .07, .38 * size, leaf);
    mesh(kit.box, matte(0xc0ce79), -.05, .057, 0, 1.2 * size, .018, .028, leaf);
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
