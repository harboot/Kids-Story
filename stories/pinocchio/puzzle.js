import { createPuzzleAction } from '../../core/puzzle-action.js';
import { jumpOut, levelSpots } from '../../core/puzzle-hide.js';
import { disposeObjectTree } from '../../core/scene-loader.js';
import { createStorySound } from './audio.js';
import { createBruno, createGeppetto, createPinocchio, createStella } from './characters.js';
import { mergeRigidParts } from './merge-parts.js';
import { createWick } from './playtime.js';
import { createPuzzleGround, createPuzzleSquare } from './puzzle-square.js';
import { createPuppetTent } from './village.js';
import { createRockingHorse } from './workshop.js';

// The puzzle of the closing page: the puppet tent, the people of the story and the rocking
// horse from the workshop go to their places on the village square (puzzle-square.js).
// They are the scenes' own live models.

/** In the order of the box: [x, z], the longest side and the turn. The people at one scale.
 * Hide and seek (user, 2027-01-01): the places are spread over the whole width, near and far; who hides
 * behind something (HIDEOUTS) jumps to `out` once placed. */
export const PUZZLE_PLACES = Object.freeze({
  tent: { at: [.5, -5.4], size: 4.5, yaw: 0 },
  geppetto: { at: [-5.7, .5], out: [-4.5, 1.6], size: 1.95, yaw: .3 },
  pinocchio: { at: [-1.9, .2], out: [-.9, 1.6], size: 1.53, yaw: .1 },
  stella: { at: [-4, -4.2], out: [-2.7, -3], size: 1.6, yaw: .35 },
  bruno: { at: [4.9, -4.2], out: [3.6, -2.7], size: 2.44, yaw: -.3 },
  wick: { at: [1.3, .2], out: [2.4, 1.6], size: 1.73, yaw: -.15 },
  horse: { at: [4, .3], out: [4.9, 1.8], size: 1.5, yaw: -.8 },
});
const LEVEL = levelSpots(PUZZLE_PLACES, ({ at }, id) => (id === 'tent' ? 1.9 : at[1] < -2 ? .8 : .5));
export const puzzleGround = createPuzzleGround(LEVEL);

export function createPinocchioPuzzle({ THREE, audio, reducedMotion = () => false }) {
  const scene = new THREE.Scene();
  try {
    const play = createStorySound(audio);
    let quiet = false; // one sound for everybody when all move together
    const sound = key => { if (!quiet) play(key); };
    const square = createPuzzleSquare({ THREE, scene, sound, reducedMotion }, { height: puzzleGround, places: LEVEL });
    const { kit, sparkles } = square, point = new THREE.Vector3(), still = { x: 0, z: 0 };
    const calm = () => (reducedMotion() ? .35 : 1);

    // Each model stands at the middle of its own group, on a floor of height 0.
    const build = {
      tent: ctx => createPuppetTent({ ...ctx, sparkles: null }, still),
      geppetto: ctx => createGeppetto(ctx, { farewell: true }),
      pinocchio: ctx => createPinocchio(ctx, { alive: true }),
      stella: ctx => createStella(ctx, { float: 0 }),
      bruno: ctx => createBruno(ctx),
      wick: ctx => createWick(ctx, still),
      horse: ctx => createRockingHorse(ctx, still),
    };
    const items = Object.fromEntries(Object.keys(PUZZLE_PLACES).map(id => {
      const model = new THREE.Group();
      model.name = `Puzzle ${id}`;
      const one = build[id]({ THREE, scene: model, kit, sound, reducedMotion });
      // The little puppet shows itself in the tent's window, and the whole tent gives a hop.
      const hop = id === 'tent' ? createPuzzleAction(2, (weight, clock) => { one.object.scale.y = 1 + .05 * weight * calm() * Math.sin(clock * 7); }) : null;
      const item = {
        model,
        start() { one.onTap(); hop?.start(); },
        update(dt) { one.update(dt); hop?.update(dt); },
        reset() { one.reset(); hop?.reset(); },
      };
      item.update(1 / 60); // the pose the silhouettes are made from
      mergeRigidParts(THREE, model);
      return [id, item];
    }));

    const pieces = Object.entries(PUZZLE_PLACES).map(([id, { at, out, size, yaw }]) => {
      const [x, z] = at, item = items[id];
      return {
        id, model: item.model, size, rotation: [0, yaw, 0], position: [x, puzzleGround(x, z), z],
        act({ together = false } = {}) {
          quiet = together;
          try { item.start(); } finally { quiet = false; }
          item.model.getWorldPosition(point).y += size * .5;
          sparkles.emit(point, { amount: 9, spread: size * .6, size: .11, speed: .9, tint: 0xfff0a8 });
        },
        reset: () => item.reset(),
        ...(out && jumpOut({ at, out }, { height: puzzleGround, shadow: square.shadows[id] })),
      };
    });
    return {
      scene, pieces, covers: square.covers, reducedMotion, snapPixels: 90,
      camera: { direction: [0, .21, 1], target: [0, 2.38, -.6], fit: [4.15, 3.85], yawLimit: .4, spread: 8, fog: [34, 95] },
      update(dt) { square.update(dt); for (const item of Object.values(items)) item.update(dt); },
      celebrate() {
        quiet = true;
        try { square.celebrate(); } finally { quiet = false; }
        play('hooray');
      },
      reset() { square.reset(); },
    };
  } catch (error) { disposeObjectTree(scene); throw error; }
}
