import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { riverCenter, fishingRiverLevel as riverLevel, valley } from './valley.js';

export function createFieldLife(THREE, scene, kit, sound, reducedMotion) {
  const { mesh, matte, box, round, facet } = kit;
  const roots = addGroup(THREE, scene, 'Rice fields and valley details');
  const young = matte(0x8cb555), mature = matte(0xb7bd64), stems = matte(0x608d4b);
  const damp = matte(0x7f8050), water = matte(0x83a995), gleam = matte(0xb2c9a1);
  const cropRows = [];
  for (const [plot, [x, z]] of valley.paddies.entries()) {
    const field = addGroup(THREE, roots, 'Flooded rice paddy', x, 0, z);
    mesh(box, water, 0, .081, 0, 3.99, .025, 2.85, field);
    for (const side of [-1, 1]) {
      mesh(box, damp, side * 2.05, .088, 0, .15, .14, 3.14, field);
      mesh(box, damp, 0, .086, side * 1.48, 4.15, .12, .16, field);
    }
    for (let row = 0; row < 5; row++) {
      const rowZ = -1.08 + row * .54;
      const plants = addGroup(THREE, field, 'Rice row', 0, .091, rowZ);
      cropRows.push(plants);
      for (let col = 0; col < 13; col++) {
        const px = -1.77 + col * .294 + .024 * Math.sin(row * 2 + col);
        const height = .28 + (row + col) % 4 * .031;
        const tips = plot % 2 ? mature : young;
        for (const side of [-1, 1]) {
          mesh(facet, stems, px + side * .041, height * .46, 0, .035, height * .56, .028, plants).rotation.z = side * -.30;
          mesh(facet, tips, px + side * .070, height * .88, .008, .039, .095, .029, plants).rotation.z = side * -.46;
        }
      }
      mesh(round, gleam, -.83 + row * .31, .096, rowZ + .21, .40 + row % 2 * .22, .006, .036, field);
    }
  }

  // Broad outer fields fill the view beyond the small, individually animated rows.
  const terraces = [
    [-18, 9, 9, 5.8], [-7.6, 10.4, 10.1, 6.4], [9.4, 9.6, 7.3, 6.1], [19.8, 9.6, 9.1, 6.1],
    [-20, 2, 8.6, 5.5], [-17.2, -5.8, 8.4, 4.7], [-7.7, -7.1, 8.9, 4.8], [-6.65, -12.9, 9.8, 5.9],
    [-16.5, -12.7, 8.4, 5.4], [-21, -19, 8.3, 5.2], [-11.3, -21, 8.9, 6.5],
    [8.3, 1.2, 5.2, 4.2], [17.2, 1.7, 7.3, 4.7], [20.2, -5.2, 5.6, 4.6],
    [-9.6, 17.2, 10.0, 5.9], [10.3, 16.9, 8.5, 5.2],
  ];
  const distant = addGroup(THREE, roots, 'Wide rice terraces');
  for (const [index, [x, z, width, depth]] of terraces.entries()) {
    const y = .045;
    mesh(box, damp, x, y, z, width, .09, depth, distant);
    mesh(box, water, x, y + .057, z, width - .24, .024, depth - .23, distant);
    const rows = Math.floor(depth / .36);
    for (let r = 0; r < rows; r++) {
      const rowZ = z - depth * .5 + .30 + r * .35;
      mesh(round, (index + r) % 4 ? young : mature, x, y + .17, rowZ, width * .475, .11, .108, distant);
    }
  }

  const [treeX, treeZ] = valley.restTree;
  const tree = addGroup(THREE, roots, 'Broad shade tree', treeX, 0, treeZ);
  const bark = [0x78583f, 0x8d6949, 0x654b3b].map(matte);
  const foliage = [0x557e4c, 0x739757, 0x8da960].map(matte);
  const vertical = new THREE.Vector3(0, 1, 0);
  function limb(from, to, radius, material) {
    const origin = new THREE.Vector3(...from), end = new THREE.Vector3(...to);
    const axis = end.clone().sub(origin);
    const center = origin.addScaledVector(axis, .5);
    const wood = mesh(new THREE.CylinderGeometry(radius * .63, radius, axis.length(), 7), material,
      center.x, center.y, center.z, 1, 1, 1, tree);
    wood.quaternion.setFromUnitVectors(vertical, axis.normalize());
  }
  limb([0, 0, 0], [.10, 2.80, -.07], .245, bark[0]);
  for (let i = 0; i < 6; i++) {
    const angle = i * Math.PI / 3;
    limb([Math.cos(angle) * .52, .055, Math.sin(angle) * .44], [.021, .57, 0], .085, bark[i % 3]);
  }
  const crown = addGroup(THREE, tree, 'Shade tree crown', .08, 2.77, -.06);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.39996, radius = .49 + i % 3 * .19;
    const x = Math.cos(a) * radius, z = Math.sin(a) * radius * .78;
    const y = .14 + i % 4 * .25;
    if (i < 6) limb([.07, 1.81 + i % 3 * .24, -.04], [x, 2.82 + y, z], .082, bark[i % 3]);
    mesh(round, foliage[i % 3], x, y, z, .78 + i % 3 * .065, .47 + i % 4 * .075, .74, crown);
  }
  const clouds = addGroup(THREE, roots, 'Cloud banks above the valley');
  for (let i = 0; i < 12; i++) {
    mesh(round, matte(i % 3 ? 0xdbe9da : 0xcddfd6), -29 + i * 5.6, 10.37 + Math.sin(i * 1.97) * 1.23,
      -32 - i % 3 * 4.4, 4.4, .82 + i % 4 * .16, 1.65, clouds);
  }
  const petals = [0xe9d49c, 0xc7b1d5, 0xe2a193].map(matte);
  for (let i = 0; i < 30; i++) {
    const z = -9.2 + i * .55;
    const x = riverCenter(z) - 2.40 - i % 3 * .19;
    if (z > 1.3 && z < 4.1) continue;
    mesh(facet, foliage[i % 3], x, .17, z, .10, .22, .10, roots);
    mesh(round, petals[i % 3], x + .036, .365, z, .063, .043, .055, roots);
  }
  const stream = Array.from({ length: 19 }, (_, i) => {
    const z = -13.9 + i * 1.17;
    const x = riverCenter(z) + Math.sin(i * 2.4) * 1.29;
    const glint = mesh(round, gleam, x, riverLevel + .019, z, .075, .008, .22 + i % 4 * .085, roots);
    glint.name = 'Moving river shimmer';
    return { glint, x, z };
  });

  const scarecrow = addGroup(THREE, roots, 'Paddy scarecrow', -5.42, 0, 1.14, .28);
  const cloth = matte(0x49847b), straw = matte(0xd4ac62), wood = bark[0], ink = matte(0x48423c);
  mesh(box, wood, 0, .57, 0, .077, 1.14, .08, scarecrow);
  const shirt = addGroup(THREE, scarecrow, 'Scarecrow shirt', 0, .91, 0);
  mesh(facet, cloth, 0, 0, 0, .25, .31, .15, shirt);
  const arms = [-1, 1].map(side => {
    const arm = addGroup(THREE, shirt, 'Scarecrow sleeve', side * .17, .098, 0);
    mesh(box, cloth, side * .19, 0, 0, .38, .116, .111, arm);
    for (let i = -1; i <= 1; i++) mesh(box, straw, side * .39, i * .029, .009, .11, .022, .025, arm);
    return arm;
  });
  mesh(round, straw, 0, .37, 0, .142, .148, .126, shirt);
  for (const side of [-1, 1]) mesh(round, ink, side * .046, .386, .113, .014, .021, .012, shirt);
  mesh(box, ink, 0, .334, .124, .074, .013, .009, shirt).rotation.z = -.19;
  const hat = addGroup(THREE, shirt, 'Bouncing straw hat', 0, .49, 0);
  mesh(new THREE.CylinderGeometry(.146, .206, .064, 12), straw, 0, 0, 0, 1, 1, 1, hat);
  mesh(facet, straw, 0, .05, -.019, .132, .107, .121, hat);

  const duckX = -.32, duckZ = 3.91;
  const ducks = addGroup(THREE, roots, 'Ducks on the paddy path', duckX, 0, duckZ);
  const bills = matte(0xe0a559);
  const birds = [0xe7d6a3, 0xe9c277, 0xd4ac63].map((color, i) => {
    const duck = addGroup(THREE, ducks, i ? 'Duckling' : 'Mother duck', 0, 0, 0, .75);
    const size = i ? .59 : 1;
    duck.scale.setScalar(size);
    const feather = matte(color);
    mesh(round, feather, 0, .17, -.019, .134, .129, .20, duck);
    mesh(round, feather, 0, .306, .111, .092, .094, .09, duck);
    mesh(facet, bills, 0, .277, .193, .063, .042, .092, duck);
    mesh(facet, feather, 0, .195, -.187, .075, .087, .084, duck).rotation.x = -.48;
    for (const side of [-1, 1]) {
      mesh(round, ink, side * .079, .335, .133, .018, .019, .016, duck);
      mesh(facet, bills, side * .051, .035, .045, .055, .031, .067, duck);
    }
    return duck;
  });

  const snail = addGroup(THREE, roots, 'Snail with a flower umbrella', -2.40, .015, 5.57, -.76);
  mesh(round, matte(0x94a768), 0, .07, .012, .083, .065, .17, snail);
  const shell = mesh(round, matte(0xa36b58), 0, .138, -.047, .103, .101, .082, snail);
  shell.name = 'Snail shell';
  mesh(new THREE.TorusGeometry(.058, .012, 4, 12), straw, .087, .142, -.051, 1, 1, 1, snail).rotation.y = Math.PI / 2;
  for (const side of [-1, 1]) {
    mesh(box, stems, side * .027, .134, .135, .011, .092, .011, snail).rotation.z = side * -.28;
    mesh(round, ink, side * .038, .181, .135, .016, .017, .017, snail);
  }
  const umbrella = addGroup(THREE, snail, 'Snail flower umbrella', .032, .089, -.039);
  mesh(box, stems, 0, .115, 0, .019, .24, .019, umbrella);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    mesh(round, petals[2], Math.cos(a) * .080, .241, Math.sin(a) * .080, .076, .030, .054, umbrella).rotation.y = -a;
  }
  mesh(round, straw, 0, .26, 0, .066, .036, .062, umbrella);

  const dance = createActionClock(2.4), parade = createActionClock(2.6), glide = createActionClock(2.3);
  let time = 0;
  function target(id, object, radius, y, action, cue) {
    return { id, object, hit: createHitBox(THREE, object, { radius, y }),
      onTap() { if (!action.active) { action.start(); sound(cue); } } };
  }
  return {
    targets: [
      target('paddy-scarecrow', scarecrow, .60, .94, dance, 'scarecrow'),
      target('paddy-ducks', ducks, .60, .23, parade, 'ducks'),
      target('umbrella-snail', snail, .38, .24, glide, 'snail'),
    ],
    update(dt) {
      time += reducedMotion() ? 0 : dt;
      cropRows.forEach((row, i) => { row.rotation.z = .103 * Math.sin(time * 1.54 + i * .48); });
      crown.rotation.z = .027 * Math.sin(time * .91);
      clouds.position.x = .86 * Math.sin(time * .070);
      stream.forEach(({ glint, x, z }, i) => {
        glint.position.x = x + .086 * Math.sin(time * .86 + i);
        glint.position.z = z + .145 * Math.sin(time * .73 + i * 1.08);
      });

      const danceTime = dance.update(dt);
      const danceWeight = hold(danceTime, [0, 1.73], .46);
      shirt.rotation.y = .35 * danceWeight * Math.sin(danceTime * 5.85);
      arms.forEach((arm, i) => { arm.rotation.z = (i ? 1 : -1) * (.08 + .53 * danceWeight * Math.sin(danceTime * 6.6)); });
      hat.position.y = .49 + .27 * hold(danceTime, [.75, 1.14], .35);
      hat.rotation.z = .54 * hold(danceTime, [.63, 1.27], .46);

      const paradeTime = parade.update(dt);
      birds.forEach((duck, i) => {
        const t = paradeTime - i * .13;
        const forward = hold(t, [0, 1.51], .68);
        const step = Math.sin(t * 15 + i * .97);
        duck.position.set(i * -.22 + .72 * forward, .087 * forward * Math.abs(step), i * -.27 + .38 * forward);
        duck.rotation.z = .23 * forward * step;
        duck.rotation.y = .75 + .45 * forward * Math.sin(t * 4.5);
      });

      const glideTime = glide.update(dt);
      const ramp = hold(glideTime, [0, 1.54], .52);
      snail.position.z = 5.57 - .39 * ramp;
      snail.position.x = -2.40 + .23 * ramp;
      shell.rotation.z = .29 * ramp * Math.sin(glideTime * 7.4);
      umbrella.rotation.y = Math.PI * 2 * smooth(span(glideTime, [.14, 2.12]));
      umbrella.rotation.z = .48 * ramp;
    },
    reset() { time = 0; dance.reset(); parade.reset(); glide.reset(); },
  };
}
