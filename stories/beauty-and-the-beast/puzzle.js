import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPuzzleAction } from '../../core/puzzle-action.js';
import { arcCamera, arcPlaces, jumpOut, levelSpots } from '../../core/puzzle-hide.js';
import { disposeObjectTree } from '../../core/scene-loader.js';
import { createStorySound } from './audio.js';
import { castle } from './castle.js';
import { createVillagePerson } from './characters.js';
import { createPuzzleLawn, createPuzzleRise } from './puzzle-lawn.js';
import { createEnchantedRose } from './roses.js';
import { createRoyal } from './royal.js';
import { createSkyShip, createTeaTable } from './wonders.js';

// The puzzle of the closing page, hide and seek (docs/PUZZLE.md): the people and the wonders of the
// story go back to their places on the garden lawn (puzzle-lawn.js). All are the scenes' own live
// models. Whoever hides jumps to `out` once found.

/**
 * In the order of the places, left to right: the bearing in degrees (0 ahead, to the right), how far from
 * the camera, the longest side and the turn; who hides behind something (HIDEOUTS) jumps to `out` once
 * placed. Round the camera, within 180 degrees (docs/PUZZLE.md).
 */
export const PUZZLE_PLACES = arcPlaces({
  belle: { spot: [-90, 6.2], out: [-82, 5.4], size: 1.85, turn: .3 },
  father: { spot: [-60, 6.4], out: [-52, 5.6], size: 2, turn: .25 },
  rose: { spot: [-30, 5.6], size: 1.5, turn: .2 },
  castle: { spot: [0, 10.5], size: 3.9, turn: .12 },
  ship: { spot: [30, 6.2], size: 1.7, turn: .25 },
  table: { spot: [60, 6.8], size: 1.9, turn: -.1 },
  beast: { spot: [90, 6.8], out: [82, 6], size: 2.2, turn: -.3 },
});
const LEVEL = levelSpots(PUZZLE_PLACES, ({ out, size }) => (out ? .55 : size * .42));
export const puzzleGround = createPuzzleRise(LEVEL);

export function createBeautyPuzzle({ THREE, audio, reducedMotion = () => false }) {
  const scene = new THREE.Scene();
  try {
    const sound = createStorySound(audio), lawn = createPuzzleLawn({ THREE, scene, reducedMotion }, { height: puzzleGround, places: LEVEL }), { kit, sparkles } = lawn;
    const calm = () => (reducedMotion() ? .35 : 1), HOME = { x: 0, z: 0, yaw: 0 };
    // Each item stands at the middle of its own group, on a floor of height 0: what moves it, the sound of
    // its action, how long that lasts and what it does.
    const person = (one, cue, pose) => { one.travel.weight = 1; return { hits: [one.hit], cue, seconds: 2.4, pose(k) { one.travel[pose] = k; one.travel.joy = k; }, tap: () => one.onTap(), update: dt => one.update(dt), reset() { one.reset(); one.travel.weight = 1; } }; };
    const ITEMS = {
      belle: model => person(createVillagePerson(THREE, model, kit, 'belle', HOME, { sound }), 'hello', 'wave'),
      father: model => person(createVillagePerson(THREE, model, kit, 'father', HOME, { sound, carryBook: false }), 'father', 'cheer'),
      beast: model => person(createRoyal(THREE, model, kit, 'beast', HOME, sound, {}), 'beast', 'bow'),
      // The doors swing open and every window lights up.
      castle(model) { const keep = castle(THREE, model, kit, 0, { roses: true }); return { hits: [], cue: 'door', seconds: 2.6, pose(k, t) { keep.door(k); keep.light(k); keep.object.scale.y = 1 + .03 * k * calm() * Math.sin(t * 7); } }; },
      // It glows, turns under its glass and gives a little hop.
      rose(model) { const rose = createEnchantedRose(THREE, model, kit, [0, 0]); return { hits: [rose.target.hit], cue: 'glimmer', seconds: 2.4, pose(k, t) { rose.glow = k; rose.update(0); rose.flower.rotation.y = 1.1 * k * calm() * Math.sin(t * 2.6); rose.object.position.y = .14 * k * calm() * Math.sin(t * 4) ** 2; } }; },
      // It lifts off its stand, rocks and lands again.
      ship(model) { const ship = createSkyShip(THREE, model, [0, 0], () => {}); return { hits: [ship.target.hit], cue: 'breeze', seconds: 2.6, pose(k, t) { ship.way = [0, 2.3, .15, .5 + .5 * Math.sin(t * 2)]; ship.sail = k * calm(); ship.bow = .5 * k * Math.sin(t * 3.4); ship.update(0); } }; },
      // The pot rises and pours, all by itself.
      table(model) { const table = createTeaTable(THREE, model, [0, 0], () => {}); return { hits: [table.target.hit], cue: 'cups', seconds: 2.8, pose(k, t) { table.lift = k; table.pour = k * Math.max(0, Math.sin((t - .5) * 1.7)); table.update(0); } }; },
    };
    const pieces = Object.entries(PUZZLE_PLACES).map(([id, place]) => {
      const { at: [x, z], out, size, yaw } = place, model = new THREE.Group(), middle = new THREE.Vector3(); model.name = `Puzzle ${id}`;
      const item = ITEMS[id](model), action = createPuzzleAction(item.seconds, (weight, t) => item.pose(weight, t));
      for (const hit of item.hits) hit.removeFromParent(); // the puzzle taps the whole item
      item.pose(0, 0); item.update?.(1 / 60); // the pose the silhouette is made from
      mergeColoredParts(THREE, model);
      return {
        id, model, size, rotation: [0, yaw, 0], position: [x, puzzleGround(x, z), z],
        update(dt) { action.update(dt); item.update?.(dt); },
        act({ together = false, first = false } = {}) {
          if (!together && !first && item.tap) item.tap(); else { if (!together) sound(item.cue); action.start(); }
          model.getWorldPosition(middle).y += size * .5; sparkles.emit(middle, { amount: 9, spread: size * .7, size: .11, speed: .9, tint: 0xffe08a });
        },
        reset() { action.reset(); if (item.reset) item.reset(); else item.pose(0, 0); },
        ...(out && jumpOut(place, { height: puzzleGround, shadow: lawn.shadows[id] })),
      };
    });
    return {
      scene, pieces, shuffle: true, covers: lawn.covers, reducedMotion, snapPixels: 90,
      camera: arcCamera([40, 120]),
      update(dt) { lawn.update(dt); for (const piece of pieces) piece.update(dt); },
      celebrate() { lawn.celebrate(); sound('dream'); },
      reset() { lawn.reset(); },
    };
  } catch (error) { disposeObjectTree(scene); throw error; }
}
