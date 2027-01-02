import { createPuzzleAction } from '../../core/puzzle-action.js';
import { arcCamera, arcPlaces, jumpOut, levelSpots } from '../../core/puzzle-hide.js';
import { disposeObjectTree } from '../../core/scene-loader.js';
import { createStorySound } from './audio.js';
import { createBird } from './birds.js';
import { createFairy } from './fairy.js';
import { koko, lulu, miko } from './friends.js';
import { createMangoTree } from './grove.js';
import { createFruitPile } from './land.js';
import { createPuzzleGrove } from './puzzle-grove.js';
import { createSceneKit } from '../../core/scene-kit.js';

// The puzzle of the closing page, hide and seek (docs/PUZZLE.md): Miko, his friends, the fairy,
// the big bird, the mango tree and the mangoes go back to their places in the forest clearing
// (puzzle-grove.js). All are the scenes' own live models. Whoever hides jumps to `out` once found.

/**
 * In the order of the places, left to right: the bearing in degrees (0 ahead, to the right), how far from
 * the camera, the longest side and the turn; who hides behind something (HIDEOUTS) jumps to `out` once
 * placed. Round the camera, within 180 degrees (docs/PUZZLE.md).
 */
export const PUZZLE_PLACES = arcPlaces({
  koko: { spot: [-90, 6.2], out: [-80, 5.4], size: 1.6, turn: .3 },
  fairy: { spot: [-60, 6.4], out: [-52, 5.6], size: 1.8, turn: .25 },
  lulu: { spot: [-30, 6.2], out: [-22, 5.4], size: 1.55, turn: .15 },
  tree: { spot: [0, 11], size: 4.6 },
  miko: { spot: [30, 6.2], out: [38, 5.4], size: 1.8, turn: -.15 },
  mangoes: { spot: [60, 5.8], size: 1.5, turn: -.2 },
  bird: { spot: [85, 6.8], out: [77, 6], size: 1.9, turn: -.7 },
});
const LEVEL = levelSpots(PUZZLE_PLACES, (place, id) => (id === 'tree' ? 1.9 : .6));
export const puzzleGround = () => 0;

export function createMonkeyPuzzle({ THREE, audio, reducedMotion = () => false }) {
  const scene = new THREE.Scene();
  try {
    const play = createStorySound(audio);
    let quiet = false; // one sound for everybody when all move together
    const sound = key => { if (!quiet) play(key); };
    const grove = createPuzzleGrove({ THREE, scene, sound, reducedMotion }, { height: puzzleGround, places: LEVEL });
    const { sparkles } = grove, kit = createSceneKit(THREE, scene, { flatShading: true });

    // Each item stands at the middle of its own group, on a floor of height 0. Found, whoever
    // hid waves hello (`hello` is the channel of the model's own `state`).
    const alive = (one, hello) => {
      const wave = createPuzzleAction(2.4, weight => { wanted = weight; });
      let wanted = 0;
      return {
        update(dt) { wave.update(dt); one.idle(); one.state[hello] = wanted; one.update(dt); },
        tap: () => one.onTap(), greet() { sound('chatter'); wave.start(); },
        reset() { wave.reset(); wanted = 0; one.reset(); },
      };
    };
    const still = one => ({ update: dt => one.update(dt), tap: () => one.onTap(), reset: () => one.reset() });
    const ITEMS = {
      koko: model => alive(koko({ THREE, scene: model, kit, sound }), 'wave'),
      lulu: model => alive(lulu({ THREE, scene: model, kit, sound }), 'wave'),
      miko: model => alive(miko({ THREE, scene: model, kit, sound }), 'wave'),
      fairy: model => alive(createFairy(THREE, model, { y: 0, sound }), 'cast'),
      bird: model => alive(createBird(THREE, model, { id: 'great', name: 'Great bird', kind: 'great', sound }), 'spread'),
      // Its branches shake and the whole tree sways.
      tree(model) {
        const tree = createMangoTree(THREE, model, { x: 0, z: 0, side: 1 }, 0, sound), calm = () => (reducedMotion() ? .35 : 1);
        const sway = createPuzzleAction(2.4, (weight, t) => { tree.object.rotation.z = .07 * weight * calm() * Math.sin(t * 6); });
        return { update(dt) { sway.update(dt); tree.update(dt); }, tap() { tree.onTap(); sway.start(); }, reset() { sway.reset(); tree.reset(); } };
      },
      mangoes: model => still(createFruitPile(THREE, model, { x: 0, z: 0, sound })),
    };

    const pieces = Object.entries(PUZZLE_PLACES).map(([id, { at, out, size, yaw }]) => {
      const [x, z] = at, model = new THREE.Group(), middle = new THREE.Vector3();
      model.name = `Puzzle ${id}`;
      const item = ITEMS[id](model);
      item.update(1 / 60); // the pose the silhouette is made from
      const hits = [];
      model.traverse(node => { if (node.isMesh && node.material.visible === false) hits.push(node); });
      for (const hit of hits) hit.removeFromParent(); // the puzzle taps the whole item
      return {
        id, model, size, rotation: [0, yaw, 0], position: [x, puzzleGround(x, z), z],
        update: item.update,
        act({ together = false, first = false } = {}) {
          quiet = together;
          try { if (first && item.greet) item.greet(); else item.tap(); } finally { quiet = false; }
          model.getWorldPosition(middle).y += size * .5;
          sparkles.emit(middle, { amount: 9, spread: size * .7, size: .11, speed: .9, tint: 0xffe08a });
        },
        reset: item.reset,
        ...(out && jumpOut({ at, out }, { height: puzzleGround, shadow: grove.shadows[id] })),
      };
    });
    return {
      scene, pieces, shuffle: true, covers: grove.covers, reducedMotion, snapPixels: 90,
      camera: arcCamera([34, 120]),
      update(dt) { grove.update(dt); for (const piece of pieces) piece.update(dt); },
      celebrate() { quiet = true; try { grove.celebrate(); } finally { quiet = false; } play('cheer'); },
      reset() { grove.reset(); },
    };
  } catch (error) { disposeObjectTree(scene); throw error; }
}
