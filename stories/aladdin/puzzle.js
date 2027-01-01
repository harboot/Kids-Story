import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPuzzleAction } from '../../core/puzzle-action.js';
import { jumpOut, levelSpots } from '../../core/puzzle-hide.js';
import { disposeObjectTree } from '../../core/scene-loader.js';
import { createStorySound } from './audio.js';
import { createCharacter } from './cast.js';
import { createGenie } from './genie.js';
import { createLamp } from './lamp.js';
import { createNewPalace } from './new-palace.js';
import { createPuzzleHill, createPuzzleRise } from './puzzle-hill.js';

// The puzzle of the closing page, hide and seek (docs/PUZZLE.md): the five main characters, the
// lamp and the palace go back to their places on the hill above the city (puzzle-hill.js). All
// are the scenes' own live models. Whoever hides jumps to `out` once found.

/** In the order of the box, which is the order of the story: [x, z], the longest side and the turn. */
export const PUZZLE_PLACES = Object.freeze({
  aladdin: { at: [-4.6, .5], out: [-3.5, 1.75], size: 2, yaw: .3 },
  mother: { at: [-3.9, -4.1], out: [-2.7, -3.1], size: 1.95, yaw: .25 },
  magician: { at: [3.95, .35], out: [5, 1.75], size: 2.1, yaw: -.3 },
  lamp: { at: [-1.9, .6], size: 1.35, yaw: .3 },
  genie: { at: [3.9, -5.2], size: 3.1, yaw: -.2 },
  badra: { at: [1.2, .2], out: [2.3, 1.55], size: 1.8, yaw: .05 },
  palace: { at: [.1, -7], size: 4, yaw: 0 },
});
const LEVEL = levelSpots(PUZZLE_PLACES, ({ out, size }) => (out ? .55 : size * .42));
export const puzzleGround = createPuzzleRise(LEVEL);

export function createAladdinPuzzle({ THREE, audio, reducedMotion = () => false }) {
  const scene = new THREE.Scene();
  try {
    const play = createStorySound(audio);
    let quiet = false; // one sound for everybody when all move together
    const sound = (key, ...rest) => { if (!quiet) play(key, ...rest); };
    const hill = createPuzzleHill({ THREE, scene, sound, reducedMotion }, { height: puzzleGround, places: LEVEL });
    const { kit, sparkles } = hill, calm = () => (reducedMotion() ? .35 : 1);

    // Each item stands at the middle of its own group, on a floor of height 0: what moves it,
    // the sound of its action, how long that lasts and what it does.
    const person = (who, cue, pose) => model => {
      const one = createCharacter(THREE, model, kit, who, { sound });
      return { one, cue, seconds: 2.4, pose(k) { one.travel[pose] = k; one.travel.joy = .6 * k; }, tap: () => one.onTap() };
    };
    const ITEMS = {
      aladdin: person('aladdin', 'cheer', 'cheer'), mother: person('mother', 'hello', 'wave'), badra: person('badra', 'hello', 'wave'), magician: person('magician', 'chuckle', 'laugh'),
      // Somebody is in there: it rocks on its foot and hops.
      lamp(model) {
        const lamp = createLamp(THREE, model, kit);
        return { one: null, cue: 'rattle', seconds: 2.3, pose(k, t) { const rock = k * calm(); lamp.rotation.z = .22 * rock * Math.sin(t * 15); lamp.position.y = .34 * rock * Math.sin(t * 4.5) ** 2; } };
      },
      genie(model) {
        const one = createGenie(THREE, model, kit, { sound });
        one.hips = [0, 1.75, 0]; one.spout = [0, .05, 0];
        return { one, cue: 'fanfare', seconds: 2.6, pose(k) { one.pose.cheer = k; }, tap: () => one.onTap() };
      },
      // The domes fly up, the towers sink, and it puts itself together again.
      palace(model) {
        const one = createNewPalace(THREE, model, kit, { sound });
        one.object.position.set(0, 0, 0); one.built = 1;
        return { one, cue: 'build', seconds: 2.4, pose(k) { one.built = 1 - .62 * k * calm(); }, reset() { one.built = 1; one.update(0); } };
      },
    };

    const pieces = Object.entries(PUZZLE_PLACES).map(([id, place]) => {
      const { at: [x, z], out, size, yaw } = place, model = new THREE.Group(), middle = new THREE.Vector3();
      model.name = `Puzzle ${id}`;
      const item = ITEMS[id](model), action = createPuzzleAction(item.seconds, (weight, t) => item.pose(weight, t));
      item.one?.hit?.removeFromParent(); // the puzzle taps the whole item
      item.one?.update(1 / 60); // the pose the silhouette is made from
      mergeColoredParts(THREE, model);
      return {
        id, model, size, rotation: [0, yaw, 0], position: [x, puzzleGround(x, z), z],
        update(dt) { action.update(dt); item.one?.update(dt); },
        act({ together = false, first = false } = {}) {
          if (!together && !first && item.tap) item.tap();
          else { if (!together) sound(item.cue); action.start(); }
          model.getWorldPosition(middle).y += size * .5;
          sparkles.emit(middle, { amount: 9, spread: size * .7, size: .11, speed: .9, tint: 0xffe08a });
        },
        reset() { action.reset(); item.one?.reset(); item.reset?.(); },
        ...(out && jumpOut(place, { height: puzzleGround, shadow: hill.shadows[id] })),
      };
    });
    return {
      scene, pieces, covers: hill.covers, reducedMotion, snapPixels: 90,
      camera: { direction: [0, .21, 1], target: [0, 1.8, -.4], fit: [4.15, 2.95], yawLimit: .4, spread: 7.5, fog: [44, 124] },
      update(dt) { hill.update(dt); for (const piece of pieces) piece.update(dt); },
      celebrate() { quiet = true; try { hill.celebrate(); } finally { quiet = false; } play('fireworks'); },
      reset() { hill.reset(); },
    };
  } catch (error) { disposeObjectTree(scene); throw error; }
}
