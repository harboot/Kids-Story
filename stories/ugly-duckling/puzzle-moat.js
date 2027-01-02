import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { addGroup } from '../../core/geometry.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { levelPlaces } from '../../core/puzzle-floor.js';
import { clearRing, hideAt, ring } from '../../core/puzzle-hide.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { smooth } from '../../core/math.js';
import { createBird } from './birds.js';
import { addBurdock, addFence, addShrub, addStone } from './flora.js';
import { createMoatBank, MOAT, moatEdge } from './moat.js';
import { createDragonfly, createFrog, createLilies } from './moat-life.js';
import { addSkyDome } from './sky.js';

// The place of the puzzle: the moat bank of scene 1 (moat.js), seen from the south as on the
// coloring page, with the water on the left and the old farmhouse across it. The set is built
// flat; here the meadow rises to the north, so that the far places stand higher.
export const MOAT_AT = -11; // the set moves this far along x: the nest stands left of the middle
// What the characters hide behind, besides the nest and the hay cart that are always there:
// copies of the story's plants, stones and fence. [x, z] and the turn.
export const HIDEOUTS = Object.freeze({
  shrub: hideAt(-35.5, 5.6), // Mother Duck
  burdock: hideAt(23.6, 5.34, .6, 1), // the grey duckling
  stones: hideAt(-95.5, 5.6), // the cat
  fence: hideAt(48, 6.72, -.12, 1), // the girl
});

const TOP = 0; // the height of the meadow behind
const slope = (x, z) => TOP * smooth((-.25 - z) / 2.7) * smooth((x - MOAT_AT - moatEdge(z) - .7) / 2.4);
export const createMoatRise = places => levelPlaces(slope, places);

export function createPuzzleMoat({ THREE, scene, sound = () => {}, reducedMotion = () => false }, { height, places }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: 0xd8ecf4, fog: [30, 90], fogColor: 0xe4f0ee,
    hemisphere: [0xfff6e0, 0x7a9a5a, 1.9],
    sun: { color: 0xfff0cc, intensity: 2, position: [8, 9, 6] },
  });
  addSkyDome(THREE, scene, { top: 0x6aaee6, horizon: 0xfbeed2, below: 0xe4f0ee, sun: { direction: [1, .22, .35], color: 0xfffbe6, glow: 0xffe6a0, size: 4 } });
  const sparkles = createSparkles(THREE, scene, { count: 120 });

  const place = addGroup(THREE, scene, 'Puzzle moat bank', MOAT_AT, 0, 0);
  // Free of plants: the places, and the way the camera looks at them from the south.
  const taken = (x, z) => places.some(p => Math.hypot(x - p.x, z - p.z) < p.r + .25) || Math.abs(x) < 9 && z > 3.4;
  const bank = createMoatBank(THREE, place, kit, {
    keep: (x, z) => z < -11 || Math.abs(x + MOAT_AT) > 9.5 && z < 2,
    bare: (x, z) => taken(x + MOAT_AT, z),
  });
  // Everything on the meadow goes up with the ground: the ground itself point by point, what
  // is scattered piece by piece, and what stands alone as a whole.
  const matrix = new THREE.Matrix4(), rise = (x, z) => height(x + MOAT_AT, z);
  const raise = node => {
    if (node.isInstancedMesh) {
      for (let i = 0; i < node.count; i++) {
        node.getMatrixAt(i, matrix);
        matrix.elements[13] += rise(matrix.elements[12], matrix.elements[14]);
        node.setMatrixAt(i, matrix);
      }
      node.instanceMatrix.needsUpdate = true;
      node.computeBoundingSphere();
    } else if (/^(Ground|Hill scenery)$/.test(node.name)) {
      const at = node.geometry.attributes.position;
      for (let i = 0; i < at.count; i++) at.setY(i, at.getY(i) + rise(at.getX(i), at.getZ(i)));
      node.geometry.computeVertexNormals();
      node.geometry.computeBoundingSphere();
    } else node.position.y += rise(node.position.x, node.position.z);
  };
  for (const node of [...place.children]) {
    if (/^(Moat bank|Far scenery)$/.test(node.name)) node.children.forEach(raise);
    else if (!/^(Moat water|Clouds)$/.test(node.name)) raise(node);
  }

  const dragonfly = createDragonfly(THREE, place, kit), frog = createFrog(THREE, place, kit), lilies = createLilies(THREE, place, kit, MOAT.lilies);
  // Three yellow ducklings on the water.
  const ducklings = [[-4.9, -2.6, .9], [-5.7, -3.4, .7], [-4.7, -4.3, 1.1]].map(([x, z, yaw], i) => {
    const bird = createBird(THREE, place, kit, 'chick', x, z, yaw, () => {}, { name: `Swimming duckling ${i + 1}` });
    bird.hit.removeFromParent();
    return bird;
  });

  // The nest stands where the egg goes back; everything else of the bank stays out behind the places.
  const nest = ring(-60, 6);
  bank.nest.removeFromParent(); bank.cart.removeFromParent();
  clearRing(THREE, scene);
  place.add(bank.nest, bank.cart);
  bank.nest.position.set(nest[0] - MOAT_AT, 0, nest[1]);
  const cart = ring(99.5, 6.3); // the rooster hides behind it
  bank.cart.position.set(cart[0] - MOAT_AT, 0, cart[1]);
  const hideout = (id, make) => {
    const { at: [x, z], yaw } = HIDEOUTS[id], cover = addGroup(THREE, scene, `Hideout ${id}`, x, height(x, z), z, yaw);
    make(cover);
    return cover;
  };
  const covers = [bank.nest, bank.cart,
    hideout('shrub', parent => addShrub(THREE, kit, parent, 0, 0, .72, 0x6f9a4a, [0xffffff, 0xf6d24a])),
    hideout('burdock', parent => addBurdock(THREE, kit, parent, 0, 0, .55)),
    hideout('stones', parent => { addStone(THREE, kit, parent, .1, 0, .85); addStone(THREE, kit, parent, -.6, .15, .5, { moss: 0 }); }),
    hideout('fence', parent => addFence(kit, parent, -1.5, 0, 1.5, 0)),
  ];
  const shadows = Object.fromEntries(places.filter(p => p.id).map(({ id, x, z, r }) =>
    [id, createSoftShadow(THREE, scene, { radius: r * 1.15, opacity: .36, x, y: height(x, z) + .02, z, name: 'Puzzle shadow' })]));
  mergeRigidParts(THREE, scene);

  const point = new THREE.Vector3();
  let time = 0, party = 0, wait = 0;
  const swim = dt => ducklings.forEach((bird, i) => {
    const glad = smooth(party / .6);
    bird.object.position.y = .03 + .015 * Math.sin(time * 1.6 + i * 2);
    bird.object.rotation.y = .9 + .35 * Math.sin(time * .35 + i * 1.7);
    bird.pose(dt, { swim: 1, look: .4 * Math.sin(time * .7 + i * 2), flap: glad, quack: glad, expression: 'happy' });
  });
  swim(0);
  return {
    kit, sparkles, covers, shadows, place,
    update(dt) {
      time += dt;
      for (const one of [bank.air, dragonfly, frog, lilies]) one.update(dt);
      swim(dt);
      if (party > 0) { // light and petals in the air everywhere
        party = Math.max(0, party - dt); wait -= dt;
        if (wait <= 0) {
          wait = .14;
          const [x, z] = ring(Math.random() * 180 - 90, 4 + Math.random() * 3);
          sparkles.emit(point.set(x, height(x, z) + 1.3, z), { amount: reducedMotion() ? 1 : 5, spread: 1, size: .12, speed: .9, tint: Math.random() < .5 ? 0xfff0a8 : 0xffffff });
        }
      }
      sparkles.update(dt);
    },
    /** The frog, the dragonfly, the lilies and the ducklings on the water join in. */
    celebrate() { party = 2.6; wait = 0; for (const one of [dragonfly, frog, lilies]) one.start(); },
    reset() { party = time = 0; sparkles.clear(); for (const one of [bank.air, dragonfly, frog, lilies, ...ducklings]) one.reset?.(); swim(0); },
  };
}
