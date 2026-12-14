import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

const stalls = [
  [-5.3, -2.95, .72, 0xbc5a56, 0xcca543], [-2.85, -6.0, .29, 0x799a74, 0xcf7b4b],
  [1.6, -7.0, -.18, 0xae785c, 0xb45942], [4.88, -5.65, -.51, 0x66919b, 0x84a94e],
  [6.35, .03, -.87, 0x9d799e, 0xd8a850], [-5.5, 1.16, .85, 0xb68d55, 0xd07946],
];
const carts = [[-5.9, 4.1, .8], [6.6, -3.0, -.54]];

export function marketFairGround(x, z) {
  if (stalls.some(([sx, sz]) => Math.hypot(x - sx, z - sz) < 1.48)) return 2.5;
  if (carts.some(([cx, cz]) => Math.hypot(x - cx, z - cz) < 1.24)) return 1.26;
  return 0;
}

export function createMarketFair(context) {
  const { THREE, kit, scene } = context;
  const { mesh, matte, box, round } = kit;
  const wood = matte(0x87614c), light = matte(0xc39366), cream = matte(0xffdfab);
  const rim = new THREE.TorusGeometry(.35, .042, 6, 14);
  const decor = addGroup(THREE, scene, 'Market stalls and wagons');
  const people = [];
  const tops = [0xb85e52, 0x43867a, 0xaf8f4b, 0x6f739e, 0x447b9a, 0xad6380];
  const skins = [0xe6ad82, 0x865642, 0xca945f, 0xa67453];
  const coat = new THREE.CylinderGeometry(.27, .34, .63, 8);
  const boot = matte(0x4c3833), trousers = matte(0x55565c), eyes = matte(0x443235);
  function person(i, x, z, yaw, vendor) {
    const object = addGroup(THREE, scene, vendor ? `Market seller ${i + 1}` : `Market shopper ${i - 5}`, x, 0, z, yaw);
    object.scale.setScalar(.87 + (i % 4) * .043);
    const color = matte(tops[i % tops.length]), skin = matte(skins[i % skins.length]);
    const hair = matte(i % 3 ? 0x523d2b : 0xa87246);
    mesh(coat, color, 0, .98, 0, 1, 1, .64, object);
    const legs = [];
    for (const side of [-1, 1]) {
      const parent = !vendor && i % 2 === 0 ? addGroup(THREE, object, 'Market walking leg', 0, .77, 0) : object;
      const rise = parent === object ? 0 : .77;
      if (parent !== object) legs.push(parent);
      mesh(box, trousers, side * .123, .44 - rise, 0, .154, .63, .158, parent);
      mesh(round, boot, side * .123, .13 - rise, .047, .102, .092, .154, parent);
    }
    const head = addGroup(THREE, object, 'Market head', 0, 1.48, .005);
    mesh(round, skin, 0, 0, 0, .213, .244, .186, head);
    mesh(round, hair, 0, .125, -.045, .212, .14, .171, head);
    for (const side of [-1, 1]) mesh(round, eyes, side * .065, .024, .166, .021, .027, .017, head);
    mesh(round, skin, 0, -.038, .17, .04, .047, .046, head);
    if (vendor && i % 2 === 0) {
      mesh(new THREE.CylinderGeometry(.255, .27, .043, 10), cream, 0, .178, 0, 1, 1, 1, head);
      mesh(round, light, 0, .231, 0, .188, .103, .176, head);
    } else if (i % 3 === 1) {
      mesh(round, hair, 0, .15, -.16, .115, .12, .102, head);
    }
    const arm = addGroup(THREE, object, 'Market waving arm', -.258, 1.18, 0);
    for (const limb of [arm, addGroup(THREE, object, 'Market resting arm', .258, 1.18, 0)]) {
      mesh(round, color, 0, -.193, 0, .082, .244, .083, limb);
      mesh(round, skin, 0, -.397, .016, .061, .071, .064, limb);
    }
    let gesture = 0;
    const reaction = createTapReaction({ duration: 2.2,
      apply(t) { gesture = pulse(t) ** 2; }, rest() { gesture = 0; } });
    return {
      id: `market-person-${i}`, object, hit: createHitBox(THREE, object, { radius: .61, y: .97 }),
      onTap() { reaction.trigger(); context.sound('wave'); },
      update(dt, phase) {
        reaction.update(dt);
        if (legs.length) {
          const stride = Math.sin(phase * .84);
          const direction = Math.cos(phase * .84);
          object.position.x = x + Math.sin(yaw) * .38 * stride;
          object.position.z = z + Math.cos(yaw) * .38 * stride;
          object.rotation.y = yaw + (1 - direction) * .24;
          legs.forEach((leg, side) => { leg.rotation.x = (side ? 1 : -1) * .23 * Math.sin(phase * 5.2) * direction; });
        }
        head.rotation.y = .18 * Math.sin(phase);
        arm.rotation.x = -.37 * Math.max(0, Math.sin(phase * .65)) ** 3 - gesture * 1.62;
        arm.rotation.z = -.10 - gesture * (.3 + .15 * Math.sin(phase * 5));
      },
      reset() { reaction.reset(); },
    };
  }
  stalls.forEach(([x, z, yaw, stripe, produce], i) => {
    const stall = addGroup(THREE, decor, `Striped market stall ${i + 1}`, x, 0, z, yaw);
    mesh(box, light, 0, .66, .38, 1.95, .15, .75, stall);
    mesh(box, light, 0, .34, .62, 1.81, .53, .15, stall);
    for (const side of [-1, 1]) for (const end of [-1, 1]) {
      mesh(box, wood, side * .89, 1.06, end * .65, .095, 2.07, .096, stall);
    }
    const awning = addGroup(THREE, stall, 'Striped awning', 0, 2.16, 0);
    awning.rotation.x = .14;
    for (let j = -3; j <= 3; j++) {
      const cloth = j % 2 ? cream : matte(stripe);
      mesh(box, cloth, .304 * j, 0, 0, .306, .082, 1.68, awning);
      mesh(box, cloth, .304 * j, -.11, .814, .306, .181, .073, awning);
    }
    for (const cx of [-.55, .09, .58]) {
      mesh(box, wood, cx, .777, .39, .47, .115, .49, stall);
      for (let j = 0; j < 6; j++) {
        mesh(round, matte(j % 3 ? produce : 0xe6b970), cx + (j % 3 - 1) * .12,
          .87 + (j % 2) * .03, .27 + Math.floor(j / 3) * .18, .077, .084, .083, stall);
      }
    }
    people.push(person(i, x - .13 * Math.sin(yaw), z - .13 * Math.cos(yaw), yaw, true));
  });

  for (const [x, z, yaw] of carts) {
    const wagon = addGroup(THREE, decor, 'Produce wagon', x, 0, z, yaw);
    mesh(box, light, 0, .54, 0, 1.08, .21, 1.39, wagon);
    for (const side of [-1, 1]) {
      mesh(box, wood, side * .52, .71, 0, .08, .24, 1.4, wagon);
      mesh(box, light, side * .37, .48, .91, .08, .085, .66, wagon);
      const wheel = addGroup(THREE, wagon, 'Wagon wheel', side * .59, .4, .12, Math.PI / 2);
      mesh(rim, wood, 0, 0, 0, 1, 1, 1, wheel);
      for (let i = 0; i < 3; i++) mesh(box, light, 0, 0, 0, .051, .62, .074, wheel).rotation.z = i * Math.PI / 3;
    }
    for (let i = 0; i < 6; i++) mesh(round, matte(i % 2 ? 0x879e51 : 0xd48753), (i % 3 - 1) * .24,
      .76, -.37 + Math.floor(i / 3) * .52, .155, .137, .147, wagon);
  }

  const shoppers = [[-3.15, -2.8, -1.38], [-4, 2.06, -.9], [-.66, -4.85, 2.94],
    [3.44, -4.17, .84], [4.96, 1.58, 2.16],
    [-3.46, .53, -1.02], [-4.52, -.87, .78], [-2.58, -4.61, 2.4], [-1.63, -3.29, -1.87],
    [.88, -4.24, .6], [5.36, -.72, .94], [3.29, 2.53, -1.05], [4.33, 3.65, 2.32]];
  shoppers.forEach(([x, z, yaw], i) => people.push(person(stalls.length + i, x, z, yaw, false)));

  let time = 0;
  return {
    people,
    update(dt) {
      time += dt;
      people.forEach((actor, i) => {
        const phase = time * 1.16 + i * 1.53;
        actor.update(dt, phase);
      });
    },
    reset() { time = 0; for (const actor of people) actor.reset(); },
  };
}
