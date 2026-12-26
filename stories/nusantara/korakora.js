import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { approach, createInstances, createReaction, lambert } from './props.js';

// A kora-kora of Maluku: a long narrow racing canoe with a high prow and stern, flags, outriggers,
// a row of paddlers on each side and a tifa drummer. The bow points +x; paddlers are instanced.
export const PADDLERS = 14;
export function createKorakora(THREE, scene, kit, { id, name, x, z, color, shirt, sound = () => {} }) {
  const { mesh, box, round, matte } = kit, drum = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
  const hull = matte(color), trim = matte(0xf2c03a), wood = matte(0x8a5a30), dark = matte(0x26242c), red = matte(0xd8402e), white = matte(0xfaf4e4);
  const object = addGroup(THREE, scene, name, x, 0, z), body = addGroup(THREE, object, `${name} body`);
  mesh(box, hull, 0, .1, 0, 6.4, .46, .9, body); mesh(box, trim, 0, .34, 0, 6.5, .08, .96, body); mesh(box, white, 0, .02, 0, 6.44, .08, .92, body);
  for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(.46, 1.1, 4).rotateX(Math.PI / 4), hull, s * 3.7, .12, 0, 1, 1, 1, body).rotation.z = -s * Math.PI / 2; mesh(drum(.07, .16, 1.5), hull, s * 4, .75, 0, 1, 1, 1, body).rotation.z = -s * .45; mesh(round, trim, s * 4.34, 1.45, 0, .2, .2, .2, body); for (let i = 0; i < 4; i++) mesh(new THREE.ConeGeometry(.06, .34, 4), [red, white][i % 2], s * (3.9 + i * .12), .75 + i * .2, 0, 1, 1, 1, body);
    mesh(box, wood, 0, .06, s * 1.05, 5.2, .1, .12, body); for (const px of [-1.8, 1.8]) mesh(box, wood, px, .32, s * .7, .09, .07, .85, body); }
  const flags = [-2.6, 0, 2.6].map((px, i) => { const flag = addGroup(THREE, body, `${name} flag`, px, .4, 0); mesh(drum(.025, .025, 1.9, 5), white, 0, .95, 0, 1, 1, 1, flag); mesh(box, i % 2 ? trim : red, -.33, 1.72, 0, .66, .34, .03, flag); return flag; });
  mesh(drum(.2, .15, .5, 10), wood, 2.55, .62, 0, 1, 1, 1, body); mesh(drum(.205, .205, .04, 10), white, 2.55, .89, 0, 1, 1, 1, body);
  const part = (label, geometry, hex, count) => createInstances(THREE, body, label, geometry, lambert(THREE, hex), count);
  const N = PADDLERS + 1, torso = part(`${name} shirts`, drum(.18, .15, .5), shirt, N), heads = part(`${name} heads`, new THREE.IcosahedronGeometry(.16, 1), 0xa86a44, N), bands = part(`${name} headbands`, drum(.165, .165, .07, 10), color === 0xd8402e ? 0xf2c03a : 0xd8402e, N);
  const arms = part(`${name} arms`, drum(.05, .045, .42, 6), 0xa86a44, N * 2), paddles = part(`${name} paddles`, drum(.03, .03, .9, 5), 0xc89858, PADDLERS), blades = part(`${name} blades`, new THREE.BoxGeometry(.14, .34, .03), 0xc89858, PADDLERS), eyes = part(`${name} eyes`, new THREE.IcosahedronGeometry(.022, 0), 0x241c20, N * 2);
  const foam = createInstances(THREE, object, `${name} foam`, new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffffff), 16);
  const react = createReaction(() => sound('tifa'), { duration: 2.6 }), hit = createHitBox(THREE, object, { y: .9, radius: 1.3, name: `${name} hit area` });
  let time = x + z, stroke = 0, row = 0;
  const boat = {
    id, object, hit, onTap: react.onTap,
    /** `row` 0..1: how hard the crew paddles. */
    row: 0,
    update(dt) {
      time += dt; const amount = react.step(dt); row = approach(row, Math.max(boat.row, amount), dt * 2); stroke += dt * (1.6 + 6 * row);
      body.position.y = -.06 + .04 * Math.sin(time * 1.8) + .03 * row * Math.sin(stroke * 2); body.rotation.z = .015 * Math.sin(time * 1.3);
      for (let n = 0; n < N; n++) {
        const paddler = n < PADDLERS, side = n % 2 ? 1 : -1, px = paddler ? -2.6 + Math.floor(n / 2) * .7 : 1.95, pz = paddler ? side * .24 : 0, pull = Math.sin(stroke) * row, lean = paddler ? -.3 * pull : 0;
        torso.put(n, [px - Math.sin(lean) * .25, .62, pz], 1, [0, 0, lean]); heads.put(n, [px - Math.sin(lean) * .55, 1.04, pz], 1); bands.put(n, [px - Math.sin(lean) * .55, 1.13, pz], 1);
        for (const [j, e] of [[0, -1], [1, 1]]) {
          eyes.put(n * 2 + j, [px - Math.sin(lean) * .55 + (paddler ? .15 : -.15), 1.06, pz + e * .055], 1);
          if (paddler) arms.put(n * 2 + j, [px + .14 + .12 * pull, .68 - j * .06, pz + side * .14 + e * .08], 1, [side * .35, 0, 1.1 + .4 * pull]);
          else { const beat = Math.max(0, Math.sin(time * 9 + j * Math.PI)) * Math.max(row, amount); arms.put(n * 2 + j, [px + .24, .84 + .16 * beat, e * .14], 1, [0, 0, 1.25 + .5 * beat]); }
        }
        if (paddler) { const angle = .55 * pull, gx = px + .3 + .3 * pull; paddles.put(n, [gx, .42 + .1 * Math.max(0, Math.cos(stroke)) * row, side * .6], 1, [-side * .25, 0, angle]); blades.put(n, [gx + Math.sin(angle) * .55, -.06 + .14 * Math.max(0, Math.cos(stroke)) * row, side * .72], 1, [-side * .25, 0, angle]); }
      }
      flags.forEach((flag, i) => { flag.rotation.y = .3 * Math.sin(time * 3 + i); });
      for (let i = 0; i < 16; i++) { const u = (time * 1.2 + i / 16) % 1; foam.put(i, [-3.6 - u * 2.4, -.06, (i % 2 ? 1 : -1) * (.2 + u * .9)], Math.max(.001, row * (1 - u) * .18)); }
    },
    reset() { react.reset(); time = x + z; stroke = row = 0; boat.row = 0; object.position.set(x, 0, z); boat.update(0); },
  };
  boat.update(0);
  return boat;
}
