import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPuzzleAction } from '../../core/puzzle-action.js';
import { jumpOut, levelSpots } from '../../core/puzzle-hide.js';
import { disposeObjectTree } from '../../core/scene-loader.js';
import { createStorySound } from './audio.js';
import { addLongBraid, createPerson } from './characters.js';
import { addRapunzelCottage } from './cottage.js';
import { createSheep } from './critters.js';
import { createHorse } from './horse.js';
import { createPuzzleClearing, createPuzzleGround } from './puzzle-clearing.js';
import { createBraid } from './tower-braid.js';
import { addTower } from './tower-build.js';
import { TOWER } from './tower.js';

// The puzzle of the closing page: the tower with the golden braid, the people of the story,
// the prince's horse, Rapunzel's little cottage and a sheep go to their places in the
// forest clearing (puzzle-clearing.js). They are the scenes' own live models.

/** In the order of the box: [x, z], the longest side and the turn. The people at one scale.
 * Hide and seek (user, 2027-01-01): the places are spread over the whole width, near and far; who hides
 * behind something (HIDEOUTS) jumps to `out` once placed. */
export const PUZZLE_PLACES = Object.freeze({
  tower: { at: [.9, -5.2], size: 4.5, yaw: 0 },
  gothel: { at: [-5.9, .5], out: [-4.5, 1.6], size: 1.95, yaw: .3 },
  rapunzel: { at: [-1.9, .2], out: [-.8, 1.5], size: 1.74, yaw: .3 },
  prince: { at: [1.2, .2], out: [2.3, 1.5], size: 2, yaw: -.1 },
  horse: { at: [4.9, -4], out: [3.6, -2.3], size: 2.5, yaw: -.75 },
  cottage: { at: [-3.4, -4.2], size: 2.9, yaw: .3 },
  sheep: { at: [3.7, .3], out: [4.4, 1.7], size: 1.35, yaw: -.7 },
});
const LEVEL = levelSpots(PUZZLE_PLACES, ({ at }) => (at[1] < -2 ? 1.05 : .5));
export const puzzleGround = createPuzzleGround(LEVEL);

export function createRapunzelPuzzle({ THREE, audio, reducedMotion = () => false }) {
  const scene = new THREE.Scene();
  try {
    const play = createStorySound(audio);
    let quiet = false; // one sound for everybody when all move together
    const sound = key => { if (!quiet) play(key); };
    const clearing = createPuzzleClearing({ THREE, scene, sound, reducedMotion }, { height: puzzleGround, places: LEVEL });
    const { kit, sparkles } = clearing, point = new THREE.Vector3();
    const calm = () => (reducedMotion() ? .35 : 1);

    // Each model stands at the middle of its own group, on a floor of height 0. An item has
    // `start` (its action), `update(dt)` and `reset`.
    const build = {
      // The braid is drawn up to the window and tumbles down again.
      tower(model) {
        const T = { ...TOWER, x: 0, z: 0 };
        addTower(THREE, model, kit, T, { windowLight: 0xffe0a0, roomGlow: 0xc89a68 });
        const braid = createBraid(THREE, kit, model, { from: [0, 9.05, 1.5], sill: [0, T.sill + .03, T.roomRadius + .29], ground: .25 }), full = braid.length;
        const action = createPuzzleAction(2.1, (weight, clock) => {
          braid.setLength(full * (1 - .8 * weight * calm()));
          braid.sway(.05 * weight * Math.sin(clock * 5), .07 * weight * Math.sin(clock * 4));
        });
        return { ...action, start() { action.start(); sound('braid'); } };
      },
      gothel: model => person(model, 'gothel', 'wag'),
      rapunzel: model => person(model, 'rapunzel', 'sing', one => addLongBraid(THREE, kit, one)),
      prince: model => person(model, 'prince', 'greet'),
      horse(model) {
        const horse = createHorse(THREE, model, kit, 0, 0, 0, sound);
        return { start: horse.onTap, update: dt => horse.pose(dt, {}), reset: horse.reset };
      },
      // The door swings open, smoke curls up and the little house gives a hop.
      cottage(model) {
        const { cottage, door } = addRapunzelCottage(THREE, model, { x: 0, z: 0, yaw: 0 });
        let wait = 0;
        const action = createPuzzleAction(2.3, (weight, clock, dt) => {
          door.rotation.y = -1.2 * weight;
          cottage.scale.y = 1 + .05 * weight * calm() * Math.sin(clock * 7);
          wait -= dt;
          if (weight > .3 && wait <= 0) { wait = .2; sparkles.emit(cottage.localToWorld(point.set(.9, 3.75, -.4)), { amount: reducedMotion() ? 1 : 4, spread: .2, speed: .8, size: .13, life: 1.6, tint: 0xf4f4f4 }); }
        });
        return { ...action, start() { action.start(); sound('gate'); } };
      },
      // It looks up, bleats and jumps for joy.
      sheep(model) {
        const { one, head } = createSheep(THREE, kit, model, 0, 0, 0);
        const action = createPuzzleAction(2, (weight, clock) => {
          one.position.y = .32 * weight * calm() * Math.abs(Math.sin(clock * 5));
          head.rotation.x = -.35 * weight + .12 * weight * Math.sin(clock * 11);
        });
        return { ...action, start() { action.start(); sound('baa'); } };
      },
    };
    function person(model, id, tapSound, dress) {
      const one = createPerson(THREE, model, kit, id, 0, 0, 0, sound, { tapSound });
      dress?.(one);
      return { start: one.onTap, update: dt => one.pose(dt, {}), reset: one.reset };
    }
    const items = Object.fromEntries(Object.keys(PUZZLE_PLACES).map(id => {
      const model = new THREE.Group();
      model.name = `Puzzle ${id}`;
      const item = { model, ...build[id](model) };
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
        ...(out && jumpOut({ at, out }, { height: puzzleGround, shadow: clearing.shadows[id] })),
      };
    });
    return {
      scene, pieces, covers: clearing.covers, reducedMotion, snapPixels: 90,
      camera: { direction: [0, .21, 1], target: [0, 2.38, -.6], fit: [4.15, 3.85], yawLimit: .4, spread: 8, fog: [24, 95] },
      update(dt) { clearing.update(dt); for (const item of Object.values(items)) item.update(dt); },
      celebrate() { clearing.celebrate(); play('joy'); },
      reset() { clearing.reset(); },
    };
  } catch (error) { disposeObjectTree(scene); throw error; }
}
