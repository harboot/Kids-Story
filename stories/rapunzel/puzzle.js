import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPuzzleAction } from '../../core/puzzle-action.js';
import { jumpOut, levelSpots } from '../../core/puzzle-hide.js';
import { disposeObjectTree } from '../../core/scene-loader.js';
import { createStorySound } from './audio.js';
import { addLongBraid, createPerson } from './characters.js';
import { addRapunzelCottage } from './cottage.js';
import { createSheep } from './critters.js';
import { createHorse } from './horse.js';
import { createPuzzleClearing, createPuzzleGround, ring } from './puzzle-clearing.js';
import { createBraid } from './tower-braid.js';
import { addTower } from './tower-build.js';
import { TOWER } from './tower.js';

// The puzzle of the closing page: the tower with the golden braid, the people of the story,
// the prince's horse, Rapunzel's little cottage and a sheep go to their places in the
// forest clearing (puzzle-clearing.js). They are the scenes' own live models.

/**
 * In the order of the box: the bearing in degrees (0 ahead, to the right), how far from the camera,
 * the longest side; who hides behind something (HIDEOUTS) jumps to `out` ([bearing, distance]) once placed.
 * Round the camera, within a turn of 240 degrees (user, 2027-01-02): each has its own bearing, so
 * none stands above another, and they are near, so they look big. The people at one scale.
 */
const ROUND = {
  tower: { spot: [0, 11], size: 4.5 },
  gothel: { spot: [-120, 6.5], out: [-112, 5.6], size: 1.95 },
  horse: { spot: [-80, 7.8], out: [-89, 7], size: 2.5, turn: -1.1 },
  rapunzel: { spot: [-40, 6.2], out: [-31, 5.4], size: 1.74 },
  cottage: { spot: [80, 8.6], size: 2.9 },
  prince: { spot: [120, 6.5], out: [112, 5.6], size: 2 },
  sheep: { spot: [40, 5.4], out: [49, 4.8], size: 1.35, turn: -1 },
};
export const PUZZLE_PLACES = Object.freeze(Object.fromEntries(Object.entries(ROUND).map(([id, { spot, out, size, turn = 0 }]) =>
  [id, { at: ring(...spot), ...(out && { out: ring(...out) }), size, yaw: turn - spot[0] * Math.PI / 180 }])));
const LEVEL = levelSpots(PUZZLE_PLACES, (place, id) => (id === 'tower' ? 1.9 : place.size > 2.4 ? 1.05 : .5));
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
      scene, pieces, shuffle: true, covers: clearing.covers, reducedMotion, snapPixels: 90,
      camera: { eye: [0, 2.3, 0], pitch: -.09, turn: 2 * Math.PI / 3, fov: [40, 58], fog: [30, 95] },
      update(dt) { clearing.update(dt); for (const item of Object.values(items)) item.update(dt); },
      celebrate() { clearing.celebrate(); play('joy'); },
      reset() { clearing.reset(); },
    };
  } catch (error) { disposeObjectTree(scene); throw error; }
}
