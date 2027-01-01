import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { smooth } from '../../core/math.js';
import { levelPlaces } from '../../core/puzzle-floor.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { addGroup } from '../../core/geometry.js';
import { createChirp, createMusicNotes } from './characters.js';
import { createDuckFamily } from './folk.js';
import { mergeRigidParts } from './merge-parts.js';
import { buildSquareSet, MORNING, SQUARE_LAYOUT } from './square-scene.js';
import { createSignpost } from './village.js';

// The place of the puzzle: the village square of scene 3 on market morning, without its puppet
// tent, which the child puts back. The paving rises in one gentle slope, so what stands behind
// is higher than the people in front; it is flat again long before the houses begin.
const TOP = 1.5, TAU = Math.PI * 2;
const slope = (x, z) => TOP * smooth((1.1 - z) / 3.4) * (1 - smooth((Math.hypot(x, z) - 9) / 5));
export const createPuzzleGround = places => levelPlaces(slope, places);

export function createPuzzleSquare({ THREE, scene, sound, reducedMotion }, { height, places }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: MORNING.sky, fog: [34, 95], fogColor: MORNING.fog,
    hemisphere: [0xe8f4ff, 0xa08c68, 1.6],
    sun: { color: 0xfff0d0, intensity: 2.4, position: [-6, 12, 9] },
  });
  const sparkles = createSparkles(THREE, scene, { count: 120 });
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const set = buildSquareSet(ctx, {
    height, fountain: null, tent: false, benches: [], crates: [],
    // No house where the camera stands on an upright phone, and nothing on the slope.
    houses: { ...SQUARE_LAYOUT.houses, gaps: [...SQUARE_LAYOUT.houses.gaps, [-.75, .75]] },
    clear: (x, z) => z > 2 || Math.hypot(x, z) < 14,
  });

  // At the sides: Chirp on his signpost to school, and the ducks out for a walk.
  const notes = createMusicNotes(THREE, scene, { count: 10, color: 0x3a2f6a });
  const post = addGroup(THREE, scene, 'Puzzle signpost', -6.2, height(-6.2, -.9), -.9, .35);
  const sign = createSignpost({ ...ctx, scene: post }, { x: 0, z: 0 });
  const chirp = createChirp({ ...ctx, scene: post, notes }, { x: .35, y: sign.top, z: 0, perch: false, parent: post });
  const pond = addGroup(THREE, scene, 'Puzzle ducks', 6.4, 0, 2.6);
  const ducks = createDuckFamily({ ...ctx, scene: pond }, { x: 0, z: 0, radius: 1 });
  const friends = [set.school, set.laundry, chirp, ducks];
  mergeRigidParts(THREE, scene);
  for (const { x, z, r } of places) createSoftShadow(THREE, scene, { radius: r * 1.35, opacity: .34, x, y: height(x, z) + .03, z, name: 'Puzzle shadow' });

  const point = new THREE.Vector3();
  let party = 0, wait = 0, beat = 0;
  return {
    kit, sparkles,
    update(dt) {
      set.update(dt); chirp.update(dt); ducks.update(dt); notes.update(dt);
      if (party > 0) {
        party -= dt;
        if ((wait -= dt) <= 0) {
          wait = .16;
          const x = (Math.random() * 2 - 1) * 4, z = Math.random() * 4.5 - 2.5;
          sparkles.emit(point.set(x, height(x, z) + 1.3, z), { amount: reducedMotion() ? 1 : 4, spread: 1, size: .11, speed: .9, tint: 0xfff0a8 });
          // Music notes rise round the square, one after the other.
          if (++beat % 2) { const a = beat * 1.7 % TAU; notes.emit(point.set(Math.sin(a) * 3.6, 2.6 + beat % 3 * .5, Math.cos(a) * 1.5)); }
        }
      }
      sparkles.update(dt);
    },
    // The school bell rings, the washing flaps, Chirp plays and the ducks join in.
    celebrate() { party = 2.6; wait = 0; for (const friend of friends) friend.onTap(); },
    reset() { party = 0; for (const friend of friends) friend.reset(); notes.clear(); sparkles.clear(); },
  };
}
