import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';

export function createYardGags(THREE, scene, kit, { basket, jar, homeX, yardZ }, sound) {
  const { mesh, matte, box, round, facet } = kit;
  const straw = matte(0xd3a466), rice = matte(0xffe3ad), dark = matte(0x513c35);
  const lid = addGroup(THREE, basket, 'Woven basket lid', 0, .345, -.22);
  mesh(new THREE.CylinderGeometry(.24, .277, .055, 14), straw, 0, 0, .22, 1, 1, 1, lid);
  mesh(round, matte(0x98724a), 0, .052, .22, .067, .043, .054, lid);
  const mouse = addGroup(THREE, basket, 'Rice basket mouse', 0, .22, .09);
  const fur = matte(0xa28b76), pink = matte(0xd29a8b);
  mesh(round, fur, 0, -.04, -.048, .104, .099, .125, mouse);
  mesh(round, fur, 0, .061, .02, .094, .078, .086, mouse);
  mesh(round, pink, 0, .049, .100, .029, .023, .033, mouse);
  for (const side of [-1, 1]) {
    mesh(round, fur, side * .063, .119, .019, .05, .053, .034, mouse);
    mesh(round, pink, side * .064, .126, .045, .029, .031, .013, mouse);
    mesh(round, dark, side * .04, .079, .084, .014, .015, .010, mouse);
  }
  const grain = mesh(round, rice, .075, .014, .099, .054, .027, .031, mouse);
  grain.name = 'Mouse rice grain';

  const scoop = addGroup(THREE, jar, 'Bamboo dipper', -.125, .645, -.04, .22);
  const bamboo = matte(0xc19c59);
  mesh(box, bamboo, .04, .012, 0, .36, .028, .033, scoop);
  mesh(new THREE.CylinderGeometry(.091, .064, .067, 10), bamboo, .245, -.004, 0, 1, 1, 1, scoop);
  mesh(round, matte(0x79b4ac), .245, .026, 0, .076, .014, .074, scoop);
  const drops = Array.from({ length: 5 }, () => {
    const drop = mesh(round, matte(0xa4d3c9), 0, 0, 0, .032, .055, .030, jar);
    drop.name = 'Dipper droplet';
    return drop;
  });
  const puddle = mesh(new THREE.RingGeometry(.81, 1, 22).rotateX(-Math.PI / 2), matte(0x9fc5ab), .28, .019, .44,
    1, 1, 1, jar);
  puddle.name = 'Jar splash ring';

  const mortar = addGroup(THREE, scene, 'Wooden rice mortar', homeX + 2.68, 0, yardZ - 1.44, -.22);
  const wood = matte(0x93684a), rim = matte(0xbc8759);
  mesh(new THREE.CylinderGeometry(.34, .25, .48, 12), wood, 0, .24, 0, 1, 1, .87, mortar);
  mesh(new THREE.TorusGeometry(.298, .046, 5, 12), rim, 0, .483, 0, 1, .87, 1, mortar).rotation.x = Math.PI / 2;
  mesh(round, dark, 0, .475, 0, .277, .028, .228, mortar);
  mesh(round, rice, -.069, .497, .022, .153, .027, .115, mortar);
  const pestle = addGroup(THREE, mortar, 'Hopping pestle', .069, .495, .07);
  mesh(new THREE.CylinderGeometry(.049, .068, .76, 9), rim, 0, .379, 0, 1, 1, 1, pestle);
  mesh(round, wood, 0, .03, 0, .078, .081, .075, pestle);
  const kernels = Array.from({ length: 7 }, (_, i) => {
    const kernel = mesh(facet, rice, 0, 0, 0, .032 + i % 2 * .009, .035, .028, mortar);
    kernel.name = 'Popping grain';
    return kernel;
  });

  const peek = createActionClock(2.4), pour = createActionClock(2.35), pound = createActionClock(2.4);
  function target(id, object, action, cue, y, radius) {
    return { id, object, hit: createHitBox(THREE, object, { y, radius }),
      onTap() { if (!action.active) { action.start(); sound(cue); } } };
  }
  return {
    targets: [
      target('rice-basket', basket, peek, 'mouse', .29, .34),
      target('water-jar', jar, pour, 'dipper', .41, .39),
      target('rice-mortar', mortar, pound, 'mortar', .55, .40),
    ],
    update(dt) {
      const mouseTime = peek.update(dt);
      const reveal = hold(mouseTime, [0, 1.53], .53);
      lid.rotation.x = -1.15 * reveal;
      mouse.visible = reveal > .06;
      mouse.position.y = .21 + .30 * reveal;
      mouse.rotation.y = .31 * reveal * Math.sin(mouseTime * 3.9);
      grain.position.y = .014 + .018 * reveal * Math.sin(mouseTime * 10);

      const pourTime = pour.update(dt);
      const lift = hold(pourTime, [0, 1.27], .58);
      scoop.position.y = .645 + .34 * lift;
      scoop.rotation.z = -.84 * hold(pourTime, [.46, 1.27], .55);
      drops.forEach((drop, i) => {
        const t = span(pourTime, [.6 + i * .087, 1.17 + i * .087]);
        drop.visible = t >= 0 && t <= 1;
        const fall = smooth(t);
        drop.position.set(.15 + fall * (.13 + i * .014), .70 - .67 * fall, .08 + .38 * fall);
      });
      const ripple = span(pourTime, [1.05, 1.90]);
      puddle.visible = ripple >= 0 && ripple <= 1;
      const radius = .045 + .25 * smooth(ripple);
      puddle.scale.set(radius, 1, radius);

      const poundTime = pound.update(dt);
      const energy = hold(poundTime, [0, 1.52], .42);
      pestle.position.y = .495 + .38 * energy * Math.abs(Math.sin(poundTime * 5.5));
      pestle.rotation.z = .18 * energy * Math.sin(poundTime * 5.5);
      kernels.forEach((kernel, i) => {
        const t = span(poundTime, [.52 + i % 3 * .07, 1.18 + i % 3 * .07]);
        kernel.visible = t >= 0 && t <= 1;
        const flight = Math.sin(Math.PI * smooth(t));
        kernel.position.set(Math.cos(i * 2.4) * .31 * flight, .51 + (.24 + i % 3 * .14) * flight,
          Math.sin(i * 2.4) * .23 * flight);
      });
    },
    reset() { peek.reset(); pour.reset(); pound.reset(); },
  };
}
