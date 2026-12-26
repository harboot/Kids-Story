import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { TAU, chance, createInstances, createPropSet, createReaction, lambert, shapesOf } from './props.js';

// The garden of the Clos Lucé at Amboise at dusk: the house of pink brick and white
// stone, hedges, cypresses and paper lanterns. The sky is the background itself.
export const GARDEN = Object.freeze({ house: -13 });
export const GARDEN_PLACES = Object.freeze({ table: Object.freeze([3.9, .4]), sky: Object.freeze([0, 7.4, -10]) });
const WOOD = 0xb98250, DARK = 0x6a4428;

export function createGarden(THREE, scene, kit) {
  const land = addGroup(THREE, scene, 'Garden'), own = shapesOf(THREE, kit)(land), Z = GARDEN.house;
  own.box(0x5a8a42, 0, -.3, -12, 160, .5, 130);
  own.box(0xd8b488, 0, -.02, -4, 3.2, .06, 18); own.pipe(0xd8b488, 0, -.02, -.4, 3.4, 3.4, .06, 28);
  // The house with its tower.
  own.box(0xc8705a, 0, 2.3, Z, 12, 4.6, 2); own.box(0xf4ead8, 0, 4.65, Z + .1, 12.2, .25, 2.1); own.pipe(0x4a4a6a, 0, 5.6, Z, .1, 1.5, 1.8, 4).scale.x *= 4.2;
  for (let x = -5; x <= 5; x += 2) for (const y of [1.3, 3.3]) { own.box(0xf4ead8, x, y, Z + 1.02, 1, 1.35, .06); own.box(x === -1 && y < 2 ? DARK : 0xffd27a, x, y, Z + 1.06, .72, 1.08, .04); own.box(0xf4ead8, x, y, Z + 1.09, .06, 1.1, .02); own.box(0xf4ead8, x, y, Z + 1.09, .74, .06, .02); }
  own.pipe(0xc8705a, -6.6, 3.1, Z, 1.25, 1.35, 6.2, 10); own.cone(0x4a4a6a, -6.6, 7.4, Z, 1.6, 2.4, 10); own.ball(0xffd23a, -6.6, 8.7, Z, .15);
  // Hedges, flower beds and cypresses.
  const blooms = createInstances(THREE, land, 'Garden flowers', new THREE.IcosahedronGeometry(.1, 0), lambert(THREE, 0xffffff), 360);
  for (let i = 0; i < 360; i++) { const s = i % 2 ? 1 : -1, x = s * (5.4 + 2.4 * chance(i + 5)), z = -9 + 10 * chance(i + 55); blooms.put(i, [x, .14, z], [1, 1, 1]); blooms.color(i, [0xffffff, 0xd86aa8, 0xffe04a, 0x8a9aff][Math.floor(i / 2) % 4]); }
  for (const s of [-1, 1]) { for (let z = -9; z <= 1; z += 1.3) own.ball(0x3f7a3a, s * 8.6, .5, z, .75, .65, .75); for (let i = 0; i < 4; i++) { const x = s * (9.8 + i * 1.6), z = -10.5 + i * 2.4; own.ball(0x3f6a3a, x, 2.6, z, .6, 2.2, .6); own.pipe(0x6a4a30, x, .4, z, .12, .16, .8, 5); } }
  for (let i = 0; i < 16; i++) own.ball([0x3f5a4a, 0x4a6a54][i % 2], -40 + i * 5.4, 0, -28, 4.8, 3.4 + 2.6 * chance(i + 4), 1);
  // Two strings of paper lanterns on posts, and the first stars.
  const lamp = color => new THREE.MeshBasicMaterial({ color });
  const globes = [0xffc85a, 0xff8a5a, 0xffe08a].map(lamp), globe = new THREE.SphereGeometry(.24, 10, 8);
  for (const s of [-1, 1]) {
    for (const z of [-8, -1]) own.pipe(DARK, s * 5, 1.9, z, .07, .09, 3.8, 6);
    own.box(DARK, s * 5, 3.75, -4.5, .02, .02, 7);
    for (let i = 0; i < 7; i++) { const z = -7.6 + i * 1.05; kit.mesh(globe, globes[(i + (s > 0 ? 1 : 0)) % 3], s * 5, 3.45 - .12 * (i % 2), z, 1, 1.2, 1, land).name = 'Lantern'; }
  }
  for (let i = 0; i < 80; i++) own.ball(0xfff6d0, -45 + 90 * chance(i + 3), 8 + 22 * chance(i + 61), -36, .06);
}

/** The little table with his notebook. */
export function createGardenFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const own = shapesOf(THREE, kit), set = createPropSet(THREE, scene, sound);
  set.prop('notebook', 'Old notebook', GARDEN_PLACES.table, -.5, { y: 1.1, radius: .9 }, 'paper', object => {
    const { box, pipe } = own(object); pipe(WOOD, 0, .8, 0, .7, .7, .1, 14); pipe(DARK, 0, .4, 0, .08, .2, .8, 7);
    box(0x8a3a3a, 0, .88, 0, .8, .05, .56); for (const s of [-1, 1]) box(0xf6e8c4, s * .19, .92, 0, .36, .03, .5);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) box(0x8a5a38, s * .19, .94, -.16 + i * .1, .26, .006, .02);
    const page = addGroup(THREE, object, 'Turning page', 0, .95, 0), p = own(page); p.box(0xfff6e0, .18, 0, 0, .34, .012, .48);
    return (k, t, phase) => { page.visible = k > .02; page.rotation.z = 2.2 * k * Math.sin(phase * .15) ** 2; };
  });
  return { targets: set.targets, update(dt) { set.update(dt); }, reset() { set.reset(); } };
}

/**
 * Pictures of what he once did, shining in the evening sky: a bird, a horse, a shield
 * and the golden ball. `recall` 0..1 brings them out; a tap makes them circle.
 */
export function createMemories(THREE, scene, kit, { sound = () => {} } = {}) {
  const own = shapesOf(THREE, kit), [x, y, z] = GARDEN_PLACES.sky;
  const object = addGroup(THREE, scene, 'Memories', x, y, z);
  const glow = color => new THREE.MeshBasicMaterial({ color, fog: false }), halo = new THREE.TorusGeometry(.95, .045, 6, 28), ringLook = glow(0xfff2a8);
  const bubble = (name, build) => { const one = addGroup(THREE, object, name); kit.mesh(halo, ringLook, 0, 0, 0, 1, 1, 1, one); build(own(one)); return one; };
  const all = [
    bubble('Memory bird', p => { p.ball(0xc0703a, 0, 0, 0, .18, .16, .3); for (const s of [-1, 1]) p.ball(0x8a4a2a, s * .45, .1, 0, .42, .05, .18).rotation.z = s * .35; }),
    bubble('Memory horse', p => { p.ball(0xc08562, 0, 0, 0, .42, .22, .2); p.ball(0xc08562, .4, .28, 0, .12, .28, .11).rotation.z = -.55; p.ball(0xc08562, .58, .46, 0, .19, .11, .1).rotation.z = -.5; for (const lx of [-.3, -.15, .15, .3]) p.box(0xc08562, lx, -.34, 0, .07, .36, .07); p.ball(0xa86a4a, -.47, -.02, 0, .08, .24, .08).rotation.z = -.5; }),
    bubble('Memory shield', p => { p.pipe(0x8a5a38, 0, 0, 0, .58, .58, .08, 22).rotation.x = Math.PI / 2; p.ball(0x5aba4a, 0, -.04, .09, .26, .28, .1); for (const s of [-1, 1]) { p.ball(0xffd23a, s * .1, .06, .2, .07); p.ball(0x2a1f22, s * .1, .06, .26, .03); p.cone(0xc8344a, s * .2, .32, .08, .08, .24, 5).rotation.z = -s * .5; } }),
    bubble('Memory ball', p => { p.ball(0xffc83a, 0, 0, 0, .5); p.pipe(0xffe27a, 0, 0, 0, .52, .52, .06, 20); p.pipe(0xd89a2a, 0, .56, 0, .07, .1, .14, 8); }),
  ];
  const react = createReaction(() => sound('magic'));
  const hit = createHitBox(THREE, object, { radius: 2, y: 0, name: 'Memories hit area' });
  let time = 0, turn = 0;
  const memories = {
    id: 'memories', object, hit, onTap: react.onTap, recall: 1,
    update(dt) {
      const k = react.step(dt); time += dt; turn += dt * 1.6 * k;
      all.forEach((one, i) => {
        const made = Math.max(0, Math.min(1, memories.recall * 1.8 - i * .25));
        const a = i * TAU / 4 + turn, spread = 1 - k;
        // In a row across the sky; a tap sends them round in a ring.
        one.position.set((i - 1.5) * 2.5 * spread + 2.6 * Math.cos(a) * k, (.35 - Math.abs(i - 1.5) * .35) * spread + 1.6 * Math.sin(a) * k + .15 * Math.sin(time * 1.5 + i), 0);
        one.visible = made > .01; one.scale.setScalar(.001 + .999 * made * (1 + .15 * k));
      });
    },
    reset() { react.reset(); time = turn = 0; memories.recall = 1; memories.update(0); },
  };
  memories.update(0);
  return memories;
}
