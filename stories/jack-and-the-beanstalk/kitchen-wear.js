import { addGroup } from '../../core/geometry.js';
import { seededRandom } from '../../core/random.js';

export function dressWornKitchen(THREE, kit, room) {
  const { mesh, matte, box, round, facet } = kit;
  const random = seededRandom(786);
  const ceiling = [0x6b5147, 0x71574c, 0x775b4d].map(matte);
  const timber = matte(0x503a34), wood = matte(0x8b6044), oxidized = matte(0x847e64);
  const cream = matte(0xbcaa8c);
  const roof = addGroup(THREE, room, 'Kitchen plank ceiling');
  for (let i = -8; i <= 8; i++) {
    mesh(box, ceiling[(i + 9) % 3], i * 1.08, 7.85, -.09, 1.064, .20, 14.28, roof);
  }
  for (const z of [-6.38, -3.41, -.41, 2.57, 5.6]) {
    const beam = addGroup(THREE, roof, 'Exposed ceiling beam', 0, 7.55, z);
    mesh(box, timber, 0, 0, 0, 18.36, .4, .33, beam);
    for (const side of [-1, 1]) mesh(box, wood, side * 8.88, -.45, 0, .07, 1.19, .3, beam).rotation.z = side * -.5;
  }
  for (const [x, z] of [[-4.39, -2.8], [3.89, -2.8], [-5.54, 2.58], [5.34, 2.58]]) {
    const hook = addGroup(THREE, roof, 'Hanging cookware', x, 0, z);
    mesh(box, timber, 0, 6.63, 0, .052, 1.77, .056, hook);
    mesh(new THREE.TorusGeometry(.21, .042, 6, 13), oxidized, 0, 5.68, 0, 1, 1, 1, hook);
    mesh(box, wood, .01, 5.32, 0, .11, .51, .07, hook);
    mesh(round, oxidized, .014, 4.94, 0, .41, .4, .095, hook);
    mesh(round, matte(0x665a51), .013, 4.94, .051, .32, .297, .068, hook);
  }

  const grime = [0x79644f, 0x876c54, 0x8f765c, 0x7e6d5f, 0x9a7956].map(matte);
  const blot = new THREE.CircleGeometry(1, 8).rotateX(-Math.PI / 2);
  for (const [x, z] of [[-5.25, -2.32], [-5.9, -4.5], [-3.87, 1.98], [-2.0, 4.9], [2.6, 1.41],
    [4.78, 4.53], [5.29, -2.15], [3.62, -4.67], [7.64, .39]]) {
    for (let i = 0; i < 6; i++) {
      const patch = mesh(blot, grime[i % grime.length], x + (random() - .5) * .95,
        .004 + i * .0014, z + (random() - .5) * 1.28, .19 + random() * .38, 1, .12 + random() * .33, room);
      patch.rotation.y = random() * Math.PI;
    }
    for (let i = 0; i < 4; i++) {
      const scrap = mesh(facet, i % 2 ? cream : wood, x + (random() - .5) * 1.5, .037,
        z + (random() - .5) * 1.5, .095 + random() * .08, .033, .079, room);
      scrap.rotation.y = random() * Math.PI;
    }
  }
  const soot = [0x846e67, 0x8d7872, 0xa58e83, 0x72605a].map(matte);
  for (let i = 0; i < 24; i++) {
    const x = -5.58 + (random() - .5) * 3.78;
    const y = 3.15 + random() * 3.24;
    const patch = mesh(new THREE.CircleGeometry(1, 7), soot[i % soot.length], x, y,
      -7.12 + .151 + i * .001, .18 + random() * .51, .21 + random() * .53, 1, room);
    patch.rotation.z = random() * Math.PI;
  }
  for (const [x, z] of [[-7.49, -3.84], [6.91, -4.8], [7.62, 2.55], [-7.19, 3.21]]) {
    const pile = addGroup(THREE, room, 'Kitchen storage pile', x, 0, z);
    mesh(box, timber, 0, .235, 0, 1.15, .47, .79, pile);
    for (const side of [-1, 1]) mesh(box, wood, .43 * side, .24, .401, .13, .46, .041, pile);
    mesh(round, cream, -.18, .81, -.09, .38, .43, .32, pile);
    mesh(round, oxidized, .34, .66, .11, .28, .29, .25, pile);
    mesh(facet, wood, -.19, 1.2, -.095, .124, .102, .106, pile);
  }
  const thread = matte(0xb2a298);
  for (const [x, z, direction] of [[-8.91, -6.32, 1], [8.92, -6.32, -1]]) {
    const web = addGroup(THREE, room, 'Ceiling cobweb', x, 7.36, z, direction * .12);
    for (let i = 0; i < 5; i++) {
      const a = i * .37;
      mesh(box, thread, direction * Math.cos(a) * .58, -Math.sin(a) * .58, 0,
        1.16, .012, .013, web).rotation.z = -a * direction;
    }
    for (const radius of [.36, .64, .94]) for (let i = 0; i < 4; i++) {
      const a = (i + .5) * .37;
      mesh(box, thread, direction * Math.cos(a) * radius, -Math.sin(a) * radius, .004,
        radius * .368, .012, .013, web).rotation.z = direction * (Math.PI / 2 - a);
    }
  }
}
