import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { clearRing, createHideouts, hideAt, ring } from '../../core/puzzle-hide.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createMangoTree } from './grove.js';
import { addUndergrowth, createButterflies, createFrog, createLand, createWater, LIGHTS } from './land.js';

// The place of the puzzle: Miko's forest clearing of scene 1 on a bright morning, without its
// two mango trees in the middle (the child puts one back). The camera stands in the clearing.

/** What the friends hide behind: the big-leaved plants, stones and flowers of the forest. */
export const HIDEOUTS = Object.freeze({
  leaves: hideAt(-99.7, 5.31, 0, 1.25), // Koko
  ferns: hideAt(-68.9, 5.4, 0, 0.8), // the fairy
  stones: hideAt(-35.9, 5.25, 0, 1.25), // Lulu
  flowers: hideAt(21.2, 5.27, 0, 1), // Miko
  bush: hideAt(95.9, 5.82, 0, 0.8), // the big bird
});
const STREAM = [[-60, -20], [-30, -18], [-12, -16], [0, -17], [14, -15], [30, -19], [60, -22]];

export function createPuzzleGrove({ THREE, scene, sound = () => {}, reducedMotion = () => false }, { height, places }) {
  setupSceneLighting(THREE, scene, LIGHTS.morning);
  const near = [...places, ...Object.values(HIDEOUTS).map(({ at: [x, z] }) => ({ x, z, r: .9 }))];
  createLand(THREE, scene, { time: 'morning', height, open: (x, z) => near.every(p => Math.hypot(x - p.x, z - p.z) > p.r + .5), trees: (x, z) => Math.hypot(x, z) > 18,
    greenery: { from: 18, pines: .05, poplars: .15 } });
  createWater(THREE, scene, { time: 'morning', y: .02, line: STREAM, width: 1.9, name: 'Stream water' });
  const far = (bearing, distance, size) => [...ring(bearing, distance), size];
  addUndergrowth(THREE, scene, { time: 'morning', height,
    stones: [far(-75, 13, .8), far(-15, 14, .7), far(45, 13.5, .9), far(100, 12, .8)],
    plants: [far(-100, 11, 1.4), far(-52, 12.5, 1.6), far(-18, 12, 1.3), far(17, 13, 1.5), far(52, 12.5, 1.4), far(80, 11.5, 1.6)],
    mushrooms: [far(-68, 11, .6), far(40, 11, .5)],
    blooms: Array.from({ length: 30 }, (_, i) => [...ring(i * 47 % 200 - 100, 10 + i % 4 * 1.3), .8, [0xff8fb8, 0xffc24a, 0xffffff, 0xb48af0][i % 4]]) });
  const life = [-48, 52].map((bearing, i) => { const [x, z] = ring(bearing, 15); return createMangoTree(THREE, scene, { x, z, side: i ? -1 : 1 }, i, sound); });
  life.push(createButterflies(THREE, scene, { x: -3.5, y: 2.4, z: -10, sound }), createFrog(THREE, scene, { x: 2.8, z: -11.5, sound }));
  clearRing(THREE, scene);

  const covers = createHideouts(THREE, scene, { table: HIDEOUTS, height, make: {
    leaves: parent => addUndergrowth(THREE, parent, { plants: [[0, 0, 1.1]], stones: [[.45, .15, .4]] }),
    ferns: parent => addUndergrowth(THREE, parent, { plants: [[-.3, 0, 1.2], [.35, .05, 1]] }),
    stones: parent => addUndergrowth(THREE, parent, { stones: [[0, 0, .75], [.6, .1, .45]], plants: [[-.55, 0, .7]] }),
    flowers: parent => addUndergrowth(THREE, parent, { plants: [[0, 0, 1]], blooms: [[-.45, .15, 1.5, 0xff8fb8], [.45, .1, 1.7, 0xffc24a], [.1, .35, 1.2, 0xffffff]] }),
    bush: parent => addUndergrowth(THREE, parent, { plants: [[-.35, 0, 1.3], [.4, .05, 1.2]], stones: [[0, .15, .45]] }),
  } });
  const soft = (x, z, radius, opacity) => createSoftShadow(THREE, scene, { radius, opacity, x, y: height(x, z) + .025, z, name: 'Puzzle shadow' });
  const shadows = Object.fromEntries(places.filter(place => place.id).map(({ id, x, z, r }) => [id, soft(x, z, r * 1.25, .34)]));

  const sparkles = createSparkles(THREE, scene, { count: 120 }), point = new THREE.Vector3();
  let party = 0, wait = 0;
  return {
    sparkles, covers, shadows,
    update(dt) {
      for (const one of life) one.update(dt);
      if (party > 0) { // sparkles over the whole clearing
        party -= dt;
        if ((wait -= dt) <= 0) {
          wait = .16;
          const [x, z] = ring(Math.random() * 180 - 90, 4 + Math.random() * 3);
          sparkles.emit(point.set(x, height(x, z) + 1.5, z), { amount: reducedMotion() ? 1 : 5, spread: 1, size: .12, speed: .9, tint: Math.random() < .5 ? 0xffe08a : 0xffffff });
        }
      }
      sparkles.update(dt);
    },
    /** The trees rustle, the butterflies whirl and the frog hops. */
    celebrate() { party = 2.6; wait = 0; for (const one of life) one.onTap(); },
    reset() { party = 0; sparkles.clear(); for (const one of life) one.reset(); },
  };
}
