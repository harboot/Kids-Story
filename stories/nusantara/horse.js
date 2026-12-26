import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createReaction } from './props.js';

// A sturdy little horse of the Tengger sand sea, facing +z, with a saddle at `SEAT` high.
// `horse.walk` 0..1 moves its legs; a tap makes it toss its head and stamp.
export const SEAT = 1.42;

export function createHorse(THREE, scene, kit, { id, name, x, z, yaw = 0, coat = 0x9a5a34, cloth = 0xd8402e, sound = () => {} }) {
  const { mesh, round, box, matte } = kit, drum = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
  const fur = matte(coat), mane = matte(0x3a2620), dark = matte(0x241c20), red = matte(cloth), gold = matte(0xf2c03a);
  const object = addGroup(THREE, scene, name, x, 0, z, yaw), body = addGroup(THREE, object, `${name} body`, 0, 1.05, 0);
  mesh(round, fur, 0, 0, 0, .34, .34, .8, body); mesh(box, red, 0, .3, -.02, .62, .08, .62, body); mesh(box, gold, 0, .34, -.02, .4, .05, .48, body); mesh(box, dark, 0, .37, -.05, .3, .05, .36, body);
  for (const s of [-1, 1]) { mesh(box, red, s * .33, .13, -.02, .04, .32, .56, body); mesh(box, gold, s * .355, -.02, -.02, .02, .05, .56, body); }
  const legs = [[-.19, .5], [.19, .5], [-.19, -.5], [.19, -.5]].map(([px, pz]) => { const leg = addGroup(THREE, body, `${name} leg`, px, -.2, pz); mesh(drum(.09, .06, .8), fur, 0, -.38, 0, 1, 1, 1, leg); mesh(drum(.075, .09, .12), dark, 0, -.79, 0, 1, 1, 1, leg); return leg; });
  const neck = addGroup(THREE, body, `${name} neck`, 0, .14, .62); mesh(drum(.14, .24, .72), fur, 0, .27, .12, 1, 1, 1, neck).rotation.x = .42;
  for (let i = 0; i < 5; i++) mesh(round, mane, 0, .12 + i * .15, -.09 + i * .065, .065, .12, .11, neck);
  const head = addGroup(THREE, neck, `${name} head`, 0, .62, .3); mesh(round, fur, 0, 0, .1, .15, .16, .28, head); mesh(round, matte(0xf0dcc0), 0, -.04, .32, .105, .1, .12, head); mesh(new THREE.TorusGeometry(.135, .018, 5, 14), red, 0, -.01, .22, 1, 1.05, 1, head);
  for (const s of [-1, 1]) { mesh(round, dark, s * .12, .05, .15, .028, .04, .035, head); mesh(new THREE.ConeGeometry(.045, .15, 5), fur, s * .08, .2, -.02, 1, 1, 1, head); }
  const tail = addGroup(THREE, body, `${name} tail`, 0, .14, -.76); mesh(round, mane, 0, -.28, -.08, .08, .38, .09, tail);
  const react = createReaction(() => sound('neigh'), { duration: 2.2 }), hit = createHitBox(THREE, object, { y: 1.1, radius: 1.05, name: `${name} hit area` });
  let time = x, stride = 0;
  const horse = {
    id, object, hit, walk: 0, onTap: react.onTap,
    update(dt) {
      time += dt; const amount = react.step(dt), walk = horse.walk; stride += dt * 7.5 * walk;
      body.position.y = 1.05 + .04 * walk * Math.abs(Math.sin(stride));
      legs.forEach((leg, i) => { leg.rotation.x = .45 * walk * Math.sin(stride + (i === 1 || i === 2 ? Math.PI : 0)) - (i < 2 ? .5 * amount * Math.abs(Math.sin(time * 6 + i * 1.6)) : 0); });
      neck.rotation.x = .08 * Math.sin(time * 1.1) - .28 * amount + .06 * walk * Math.sin(stride * 2); head.rotation.y = .2 * Math.sin(time * .7) * (1 - walk); tail.rotation.z = .3 * Math.sin(time * 1.8);
    },
    reset() { react.reset(); time = x; stride = 0; horse.walk = 0; horse.update(0); },
  };
  horse.update(0);
  return horse;
}
