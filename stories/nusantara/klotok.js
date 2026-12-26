import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createReaction, createInstances } from './props.js';

// A klotok, the wooden river boat of Kalimantan, named for the knock of its engine. Its deck is
// flat at `deck`, with a little roof over the stern; the bow points +x.
export function createKlotok(THREE, scene, kit, { x, z, deck, sound = () => {} }) {
  const { mesh, box, round, matte } = kit, drum = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
  const hull = matte(0x2a7a9a), trim = matte(0xf2c03a), wood = matte(0xbc8a50), dark = matte(0x2a262e), red = matte(0xd8402e), cream = matte(0xfff2dc);
  const object = addGroup(THREE, scene, 'Klotok boat', x, 0, z), body = addGroup(THREE, object, 'Klotok body');
  mesh(box, hull, 0, deck - .3, 0, 5, .46, 1.7, body); mesh(box, wood, 0, deck - .06, 0, 5.1, .12, 1.76, body); mesh(box, trim, 0, deck - .14, .87, 5.05, .09, .04, body); mesh(box, red, 0, deck - .3, .87, 5.02, .06, .03, body);
  for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(.86, 1.3, 4).rotateX(Math.PI / 4), hull, s * 3.05, deck - .29, 0, 1, 1, 1, body).rotation.z = -s * Math.PI / 2; mesh(drum(.07, .09, .75), trim, s * 3.5, deck + .12, 0, 1, 1, 1, body).rotation.z = -s * .5; }
  for (const px of [-2.4, -1.35]) for (const pz of [-.74, .74]) mesh(drum(.045, .045, 2.6), cream, px, deck + 1.3, pz, 1, 1, 1, body);
  mesh(box, red, -1.87, deck + 2.64, 0, 1.45, .1, 1.8, body); mesh(box, trim, -1.87, deck + 2.73, 0, 1.2, .08, 1.5, body); for (let i = 0; i < 6; i++) mesh(box, i % 2 ? trim : cream, -2.45 + i * .23, deck + 2.52, .9, .2, .14, .03, body);
  mesh(box, dark, -2.35, deck + .18, -.35, .42, .36, .4, body); mesh(drum(.05, .05, .7), dark, -2.35, deck + .65, -.35, 1, 1, 1, body);
  mesh(box, wood, 1.9, deck + .18, -.4, .7, .34, .6, body); for (let i = 0; i < 4; i++) mesh(round, matte(0xf29a2e), 1.7 + i * .14, deck + .42, -.45 + (i % 2) * .14, .1, .1, .1, body);
  const smoke = createInstances(THREE, object, 'Engine puffs', new THREE.IcosahedronGeometry(1, 0), matte(0xe8e8e8), 6), foam = createInstances(THREE, object, 'Wake', new THREE.IcosahedronGeometry(1, 0), matte(0xf0e0c8), 14);
  const react = createReaction(() => sound('klotok'), { duration: 2.6 }), hit = createHitBox(THREE, object, { y: .5, radius: 1.3, name: 'Klotok hit area' });
  let time = 0;
  const boat = {
    id: 'klotok', object, hit, sail: 0, onTap: react.onTap,
    update(dt) {
      time += dt; const amount = react.step(dt), busy = Math.max(boat.sail, amount);
      body.position.y = .012 * Math.sin(time * 2.4) + .025 * amount * Math.sin(time * 14);
      for (let i = 0; i < 6; i++) { const u = (time * (.5 + .6 * busy) + i / 6) % 1; smoke.put(i, [-2.35 - u * (.4 + 1.2 * boat.sail), deck + 1.05 + u * 1.3, -.35], Math.max(.001, Math.sin(Math.PI * u) * (.07 + .13 * busy))); }
      for (let i = 0; i < 14; i++) { const u = (time * .9 + i / 14) % 1; foam.put(i, [-3.2 - u * 2.2, .02, (i % 2 ? 1 : -1) * (.25 + u * .9)], Math.max(.001, boat.sail * (1 - u) * .16)); }
    },
    reset() { react.reset(); time = 0; boat.sail = 0; object.position.set(x, 0, z); boat.update(0); },
  };
  boat.update(0);
  return boat;
}
