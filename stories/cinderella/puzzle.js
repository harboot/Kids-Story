import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPuzzleAction } from '../../core/puzzle-action.js';
import { jumpOut, levelSpots } from '../../core/puzzle-hide.js';
import { disposeObjectTree } from '../../core/scene-loader.js';
import { createMice } from './animals.js';
import { createStorySound } from './audio.js';
import { createGoldenCoach } from './golden-coach.js';
import { createPerson } from './people.js';
import { createPuzzleGarden, createPuzzleRise } from './puzzle-garden.js';
import { createSlipper } from './slipper.js';

// The puzzle of the closing page, hide and seek (docs/PUZZLE.md): what the magic needed and whom
// it brought together go back to their places in the palace garden (puzzle-garden.js). All are
// the scenes' own live models. Whoever hides jumps to `out` once found.

/** In the order of the box, which is the order of the story: [x, z], the longest side and the turn. */
export const PUZZLE_PLACES = Object.freeze({
  mouse: { at: [1.2, .2], out: [2.3, 1.55], size: 1.25, yaw: .7 },
  godmother: { at: [-3.9, -4.1], out: [-2.7, -3.1], size: 2, yaw: .25 },
  pumpkin: { at: [4, -5], size: 2.1, yaw: .3 },
  coach: { at: [.1, -7], size: 4.7, yaw: -1.15 },
  prince: { at: [3.95, .35], out: [5, 1.75], size: 2.1, yaw: -.3 },
  slipper: { at: [-1.9, .6], size: 1.35, yaw: 1.2 },
  cinderella: { at: [-4.6, .5], out: [-3.5, 1.75], size: 2, yaw: .3 },
});
const LEVEL = levelSpots(PUZZLE_PLACES, ({ out, size }) => (out ? .55 : size * .42));
export const puzzleGround = createPuzzleRise(LEVEL);

export function createCinderellaPuzzle({ THREE, audio, reducedMotion = () => false }) {
  const scene = new THREE.Scene();
  try {
    const play = createStorySound(audio);
    let quiet = false; // one sound for everybody when all move together
    const sound = (key, ...rest) => { if (!quiet) play(key, ...rest); };
    const garden = createPuzzleGarden({ THREE, scene, reducedMotion }, { height: puzzleGround, places: LEVEL });
    const { kit, sparkles } = garden, calm = () => (reducedMotion() ? .35 : 1);

    // Each item stands at the middle of its own group, on a floor of height 0: what moves it,
    // the sound of its action, how long that lasts and what it does.
    const person = (who, cue, pose) => model => {
      const one = createPerson(THREE, model, kit, who, { sound });
      return { one, hits: [one.hit], cue, seconds: 2.4, pose(k) { one.travel[pose] = k; one.travel.joy = k; }, tap: () => one.onTap() };
    };
    const ITEMS = {
      // One of the six mice, up on its hind legs.
      mouse(model) {
        const one = createMice(THREE, model, kit, { sound });
        for (const { mouse } of one.crew.slice(1)) mouse.removeFromParent();
        one.go(() => ({ x: 0, z: 0, yaw: 0 })); one.place();
        return { one, hits: [one.hit], cue: 'squeak', seconds: 2.3, pose(k, t) { one.crew[0].mouse.position.y = .1 * k * calm() * Math.sin(t * 5) ** 2; one.cheer = one.dance = k > .5 ? 1 : 0; }, reset() { one.go(() => ({ x: 0, z: 0, yaw: 0 })); one.reset(); } };
      },
      godmother: person('godmother', 'wand', 'cast'), prince: person('prince', 'curtsy', 'bow'), cinderella: person('ball', 'hello', 'wave'),
      // It rocks and hops: the magic is already inside.
      pumpkin(model) {
        const coach = createGoldenCoach(THREE, model, kit, {});
        return { one: null, hits: [coach.hit, coach.horses.hit], cue: 'pumpkin', seconds: 2.3, pose(k, t) { coach.object.rotation.z = .16 * k * calm() * Math.sin(t * 9); coach.object.position.y = .3 * k * calm() * Math.sin(t * 4.5) ** 2; } };
      },
      coach(model) { // it rolls a little to and fro
        const coach = createGoldenCoach(THREE, model, kit, {}); coach.grow = 1; coach.update(0);
        return { one: null, hits: [coach.hit, coach.horses.hit], cue: 'coach', seconds: 2.6, pose(k, t) { const way = .5 * k * calm() * Math.sin(t * 2.4); coach.object.position.z = way; for (const wheel of coach.wheels) wheel.rotation.x = way / .6; } };
      },
      slipper(model) { // it dances round on its toe
        const slipper = createSlipper(THREE, kit, model);
        return { one: null, hits: [], cue: 'glass', seconds: 2.4, pose(k, t) { slipper.rotation.y = .9 * k * calm() * Math.sin(t * 3); slipper.rotation.x = .3 * k * calm(); slipper.position.y = .14 * k * calm() * Math.sin(t * 4) ** 2; } };
      },
    };

    const pieces = Object.entries(PUZZLE_PLACES).map(([id, place]) => {
      const { at: [x, z], out, size, yaw } = place, model = new THREE.Group(), middle = new THREE.Vector3();
      model.name = `Puzzle ${id}`;
      const item = ITEMS[id](model), action = createPuzzleAction(item.seconds, (weight, t) => item.pose(weight, t));
      for (const hit of item.hits) hit.removeFromParent(); // the puzzle taps the whole item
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
        reset() { action.reset(); if (item.reset) item.reset(); else item.one?.reset(); },
        ...(out && jumpOut(place, { height: puzzleGround, shadow: garden.shadows[id] })),
      };
    });
    return {
      scene, pieces, covers: garden.covers, reducedMotion, snapPixels: 90,
      camera: { direction: [0, .21, 1], target: [0, 1.8, -.4], fit: [4.15, 2.95], yawLimit: .4, spread: 7.5, fog: [40, 120] },
      update(dt) { garden.update(dt); for (const piece of pieces) piece.update(dt); },
      celebrate() { garden.celebrate(); play('wedding'); },
      reset() { garden.reset(); },
    };
  } catch (error) { disposeObjectTree(scene); throw error; }
}
