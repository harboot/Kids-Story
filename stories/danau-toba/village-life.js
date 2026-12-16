import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createActionClock } from '../../core/story-timeline.js';
import { grassBlade } from './river-terrain.js';
import { hillHeight, riverCenter } from './valley.js';

const residents = [
  { name: 'Basket carrier', x: -7.85, z: -1.67, yaw: .65, shirt: 0x637e76, cloth: 0xad855d, basket: true, stride: .35 },
  { name: 'Rice winnower', work: 'winnow', x: -8.86, z: -2.68, yaw: .85, shirt: 0xa55b52, cloth: 0x655161 },
  { name: 'Courtyard sweeper', work: 'sweep', x: -9.69, z: -2.41, yaw: 1.90, shirt: 0xb58a4e, cloth: 0x666d52 },
  { name: 'Market-goer', x: -10.61, z: -4.79, yaw: .2, shirt: 0x737e62, cloth: 0x91595f, basket: true, stride: .65 },
  { name: 'Village elder', work: 'chat', x: -2.05, z: -5.06, yaw: -.76, shirt: 0x767398, cloth: 0x57636d, elder: true },
  { name: 'Neighbor in blue', work: 'chat', x: -3.04, z: -5.65, yaw: .52, shirt: 0x537c94, cloth: 0x9b765e },
  { name: 'Rice grower', x: -7.68, z: .21, yaw: 1.04, shirt: 0x9a815b, cloth: 0x786951, basket: true, stride: .41 },
  { name: 'Riverside neighbor', x: -1.03, z: -7.13, yaw: -.56, shirt: 0x916679, cloth: 0x6b8d61, basket: true, stride: .29 },
  { name: 'East bank sweeper', work: 'sweep', x: 6.55, z: .86, yaw: -1.04, shirt: 0x73866a, cloth: 0xa16b57 },
  { name: 'East bank basket carrier', x: 6.62, z: 3.14, yaw: -.51, shirt: 0x9a6673, cloth: 0x74825a, basket: true, stride: .45 },
  { name: 'East bank rice winnower', work: 'winnow', x: 6.89, z: 6.57, yaw: -1.52, shirt: 0xa98355, cloth: 0x756580 },
  { name: 'Neighbor near the grove', work: 'winnow', x: -11.27, z: -7.08, yaw: .4, shirt: 0x6f8874, cloth: 0x8c6354 },
];

export function createVillageLife(THREE, scene, kit, sound, reducedMotion) {
  const { mesh, box, round, facet, matte } = kit;
  const village = addGroup(THREE, scene, 'Village residents');
  const bark = matte(0x785b45), leaves = [0x547e50, 0x749857, 0x91aa65].map(matte);
  const grass = grassBlade(THREE);
  const grassColors = [0x567e4e, 0x749756, 0x8caa64].map(color =>
    new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }));
  const flowers = [0xefd0a1, 0xd9aaad, 0xbfa8cb].map(matte);

  for (const [x, z, size] of [[-11.6, -1.13, 1.16], [-9.65, -5.34, .81], [-1.14, -8.74, .86],
    [-1.28, -4.53, .74], [6.14, -5.81, 1.12], [7.84, .92, .94], [-13.51, -4.71, 1.28]]) {
    const y = hillHeight(x, z);
    mesh(new THREE.CylinderGeometry(.20, .28, 1.95, 7), bark, x, y + .96 * size, z, size, size, size).rotation.z = .11;
    for (let i = 0; i < 3; i++) {
      const angle = i * 2.39;
      mesh(round, leaves[i], x + Math.cos(angle) * .61 * size, y + (2.16 + i % 2 * .52) * size,
        z + Math.sin(angle) * .52 * size, 1.05 * size, .87 * size, .89 * size);
    }
  }

  // Keep the cooking area, paths and rice plots open.
  const gardens = [[-12.4, -1.4, 2.4, 2.4], [-9.6, -4.25, 1.23, .45], [-.72, -3.7, .42, 3.3],
    [7.6, 1, 2.7, 2.4], [7.9, -5.5, 2.1, 1.1], [-11.1, -13.3, 2.0, 1.1], [-13.2, 1.45, 1.21, .66]];
  for (const [patch, [cx, cz, width, depth]] of gardens.entries()) {
    for (let i = 0; i < 14; i++) {
      const angle = i * 2.39996 + patch, spread = Math.sqrt((i + .5) / 14);
      const x = cx + Math.cos(angle) * width * spread, z = cz + Math.sin(angle) * depth * spread;
      if (Math.abs(x - riverCenter(z)) < 2.05) continue;
      const y = hillHeight(x, z) + .008;
      for (let blade = -1; blade <= 1; blade++) {
        mesh(grass, grassColors[(i + blade + 3) % 3], x + blade * .047, y, z, .115,
          .20 + (i + blade + 3) % 4 * .050, .139).rotation.y = angle + blade * 1.9;
      }
      if (i % 5 === 0) {
        mesh(box, leaves[0], x, y + .14, z, .016, .29, .017);
        mesh(round, flowers[(i + patch) % 3], x, y + .31, z, .069, .035, .063);
      }
    }
  }

  const clothTrim = matte(0xd0a76c), sandals = matte(0x6c523d), dark = matte(0x4a3a35);
  const people = residents.map((person, index) => {
    const { name, x, z, yaw, shirt, cloth, basket, elder } = person;
    const object = addGroup(THREE, village, name, x, hillHeight(x, z), z, yaw);
    object.scale.setScalar(.98 + index % 4 * .026);
    const skin = matte([0xb88564, 0xa87055, 0xc48b63][index % 3]);
    const hair = matte(elder ? 0xa6a197 : 0x3c302c);
    const top = matte(shirt), skirt = matte(cloth);
    mesh(new THREE.CylinderGeometry(.139, .211, .37, 9), top, 0, .94, 0, 1, 1.16, .69, object);
    mesh(new THREE.CylinderGeometry(.203, .190, .080, 9), sandals, 0, .77, 0, 1, 1, .72, object);
    const head = addGroup(THREE, object, 'Resident head', 0, 1.29, .008);
    mesh(round, skin, 0, 0, 0, .131, .161, .124, head);
    mesh(round, hair, 0, .099, -.028, .136, .093, .122, head);
    if (index % 3 === 1 || elder) mesh(round, hair, 0, .073, -.129, .079, .076, .072, head);
    else mesh(new THREE.CylinderGeometry(.131, .135, .034, 10, 1, true), skirt, 0, .084, .003, 1, 1, .94, head);
    for (const side of [-1, 1]) {
      mesh(round, dark, side * .048, .018, .112, .015, .019, .012, head);
      mesh(round, skin, side * .124, -.013, .004, .032, .044, .025, head);
      mesh(box, clothTrim, side * .034, 1.005, .123, .022, .15, .026, object).rotation.z = side * -.56;
    }
    mesh(round, skin, 0, -.015, .122, .030, .027, .028, head);
    const legs = [-1, 1].map(side => {
      const joint = addGroup(THREE, object, 'Resident leg', side * .088, .68, 0);
      mesh(box, skirt, 0, -.194, .008, .139, .43, .157, joint);
      mesh(box, skin, 0, -.496, 0, .092, .19, .111, joint);
      mesh(round, skin, 0, -.604, .04, .065, .04, .100, joint);
      return joint;
    });
    if (!person.stride) {
      mesh(new THREE.CylinderGeometry(.185, .219, .38, 10), skirt, 0, .51, 0, 1, 1, .73, object);
      mesh(new THREE.CylinderGeometry(.217, .222, .031, 10), clothTrim, 0, .326, 0, 1, 1, .73, object);
    }
    const arms = [-1, 1].map(side => {
      const arm = addGroup(THREE, object, 'Resident arm', side * .166, 1.079, 0, 0);
      mesh(box, top, side * .020, -.101, 0, .109, .226, .115, arm);
      mesh(round, skin, .008 * side, -.274, .013, .052, .094, .054, arm);
      return arm;
    });
    if (basket) {
      const load = addGroup(THREE, arms[0], 'Resident basket', -.093, -.318, .048);
      mesh(new THREE.CylinderGeometry(.163, .115, .191, 9), matte(0xa77a4e), 0, -.13, 0, 1, 1, .84, load);
      mesh(new THREE.TorusGeometry(.144, .014, 5, 12), clothTrim, 0, -.036, 0, 1, .84, 1, load).rotation.x = Math.PI / 2;
      mesh(round, matte(0x82905a), 0, -.053, 0, .129, .051, .109, load);
    }
    if (person.work === 'sweep') {
      const broom = addGroup(THREE, arms[0], 'Broom', -.03, -.30, .02);
      broom.rotation.x = -.16;
      mesh(box, bark, 0, -.26, 0, .025, .65, .027, broom);
      mesh(facet, clothTrim, 0, -.58, 0, .132, .109, .077, broom);
    }
    if (person.work === 'winnow') {
      const tray = addGroup(THREE, arms[0], 'Winnowing tray', .087, -.277, .19);
      const woven = new THREE.CylinderGeometry(.26, .21, .048, 12);
      mesh(woven, clothTrim, 0, 0, 0, 1, 1, .76, tray);
      mesh(round, matte(0xf1d48e), 0, .027, 0, .192, .041, .137, tray);
      tray.rotation.x = .96;
      arms[0].rotation.x = -.96;
    }
    const greet = createActionClock(2.24);
    const target = { id: `resident-${index + 1}`, object,
      hit: createHitBox(THREE, object, { radius: .44, y: .79 }),
      onTap() { if (!greet.active) { greet.start(); sound('greet'); } } };
    return { person, object, head, legs, arms, greet, target };
  });

  let time = 0;
  return {
    targets: people.map(person => person.target),
    update(dt) {
      time += reducedMotion() ? 0 : dt;
      people.forEach(({ person, object, head, legs, arms, greet }, index) => {
        const phase = time * .8 + index * .87;
        const stride = person.stride ?? 0;
        const greeting = greet.update(dt);
        const wave = greeting < 0 ? 0 : Math.sin(Math.PI * greeting / 2.24) ** 2;
        object.position.x = person.x + Math.sin(phase) * stride;
        object.position.z = person.z + Math.cos(phase) * stride * .63;
        object.position.y = hillHeight(object.position.x, object.position.z);
        object.rotation.y = person.yaw + .31 * Math.sin(phase);
        head.rotation.y = .20 * Math.sin(phase * 1.3);
        legs.forEach((leg, i) => { leg.rotation.x = (i ? 1 : -1) * stride * .48 * Math.sin(time * 6 + index); });
        arms[0].rotation.x = (person.basket ? -.15 : .08) + stride * .16 * Math.sin(time * 6 + index);
        arms[0].rotation.z = -.18;
        arms[1].rotation.x = 0;
        arms[1].rotation.z = .17 + wave * (1.53 + .25 * Math.sin(greeting * 10.4));
        const work = time * (person.work === 'sweep' ? 3.28 : 2.65) + index;
        if (person.work === 'sweep') {
          arms[0].rotation.x = -.19 + .12 * Math.cos(work);
          arms[0].rotation.z = -.20 + .24 * Math.sin(work);
          head.rotation.x = .21 + .061 * Math.sin(work);
        } else if (person.work === 'winnow') {
          arms[0].rotation.x = -.96 + .15 * Math.sin(work);
          arms[0].rotation.z = -.13 + .11 * Math.cos(work);
          arms[1].rotation.x = (-.66 + .16 * Math.sin(work)) * (1 - wave);
          head.rotation.x = .21 + .047 * Math.sin(work);
        } else if (person.work === 'chat') {
          arms[0].rotation.x = -.38 - .24 * Math.sin(work);
          head.rotation.x = .073 * Math.sin(work * 1.37);
        }
      });
    },
    reset() { time = 0; people.forEach(({ greet }) => greet.reset()); },
  };
}
