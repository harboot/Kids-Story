import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPuzzleAction } from '../../core/puzzle-action.js';
import { arcCamera, arcPlaces, jumpOut, levelSpots } from '../../core/puzzle-hide.js';
import { disposeObjectTree } from '../../core/scene-loader.js';
import { createFawn } from './animals.js';
import { createStorySound } from './audio.js';
import { createSnowWhite } from './characters.js';
import { createCottage } from './cottage.js';
import { createMagicApple } from './disguised-queen.js';
import { createDwarf, DWARFS } from './dwarfs.js';
import { createPrince } from './prince.js';
import { createPuzzleGlade, createPuzzleRise } from './puzzle-glade.js';
import { createHandMirror } from './workshop.js';

// The puzzle of the closing page, hide and seek (docs/PUZZLE.md): what Snow White met on her way
// goes back to its place in the glade (puzzle-glade.js), and she comes last. All are the scenes'
// own live models. Whoever hides jumps to `out` once found.

/**
 * In the order of the places, left to right: the bearing in degrees (0 ahead, to the right), how far from
 * the camera, the longest side and the turn; who hides behind something (HIDEOUTS) jumps to `out` once
 * placed. Round the camera, within 180 degrees (docs/PUZZLE.md).
 */
export const PUZZLE_PLACES = arcPlaces({
  'snow-white': { spot: [-90, 6.4], out: [-82, 5.6], size: 2, turn: .3 },
  oak: { spot: [-60, 6.2], out: [-52, 5.4], size: 1.9, turn: .25 },
  apple: { spot: [-30, 6], size: 1.15, turn: .3 },
  cottage: { spot: [0, 11], size: 4.4, turn: -.35 },
  mirror: { spot: [30, 5.8], out: [35, 5.2], size: 1.4, turn: .1 },
  fawn: { spot: [60, 6.2], out: [68, 5.4], size: 1.8, turn: -.75 },
  prince: { spot: [90, 6.6], out: [82, 5.8], size: 2.1, turn: -.3 },
});
const LEVEL = levelSpots(PUZZLE_PLACES, ({ out, size }) => (out ? .55 : size * .42));
export const puzzleGround = createPuzzleRise(LEVEL);

export function createSnowWhitePuzzle({ THREE, audio, reducedMotion = () => false }) {
  const scene = new THREE.Scene();
  try {
    const play = createStorySound(audio);
    let quiet = true; // the puzzle plays each item's own sound, so the models stay silent in its actions
    const sound = (key, ...rest) => { if (!quiet) play(key, ...rest); }, glade = createPuzzleGlade({ THREE, scene, reducedMotion }, { height: puzzleGround, places: LEVEL });
    const { kit, rough, sparkles } = glade, calm = () => (reducedMotion() ? .35 : 1);
    const tap = one => () => { quiet = false; one.onTap(); quiet = true; };

    // Each item stands at the middle of its own group, on a floor of height 0: what moves it,
    // the sound of its action, how long that lasts and what it does.
    const person = (one, cue, pose) => ({ one, hits: [one.hit], cue, seconds: 2.4, pose(k) { Object.assign(one.travel, { weight: 1, x: 0, z: 0, yaw: 0, [pose]: k, joy: k }); }, tap: tap(one) });
    const ITEMS = {
      mirror(model) { // it shows Snow White and sways on its stand
        const mirror = createHandMirror(THREE, model, kit, sound); mirror.object.position.set(0, 0, 0); mirror.object.rotation.y = 0; mirror.reset(); let show = 0;
        return { one: { update(dt) { mirror.update(dt, show); }, reset() { show = 0; mirror.reset(); } }, hits: [mirror.hit], cue: 'oracle', seconds: 2.5, pose(k, t) { show = k; mirror.object.rotation.y = .5 * k * calm() * Math.sin(t * 3); mirror.object.position.y = .1 * k * calm() * Math.sin(t * 4) ** 2; } };
      },
      fawn(model) { // it skips on the spot
        const one = createFawn(THREE, model, kit, { x: 0, z: 0, sound });
        return { one, hits: [one.hit], cue: 'fawn', seconds: 2.3, pose(k, t) { one.object.position.y = .32 * k * calm() * Math.sin(t * 5) ** 2; one.nuzzle = .5 * k; }, tap: tap(one) };
      },
      cottage(model) { // the little house hops with joy
        const { root, smoke, front } = createCottage(THREE, model, rough, sound, { exterior: true }); smoke.update(0);
        for (const puff of front.children.filter(child => /^Chimney smoke/.test(child.name))) puff.removeFromParent();
        return { one: null, hits: [], cue: 'knock', seconds: 2.4, pose(k, t) { root.position.y = .75 * k * calm() * Math.sin(t * 4.5) ** 2; root.rotation.z = .035 * k * calm() * Math.sin(t * 9); } };
      },
      oak: model => person(createDwarf(THREE, model, kit, DWARFS.find(one => one.id === 'oak'), { mining: true, sound }), 'miner-call', 'wave'),
      apple(model) { // it spins and hops
        const apple = createMagicApple(THREE, kit, model);
        return { one: null, hits: [], cue: 'gem', seconds: 2.4, pose(k, t) { apple.rotation.y = 1.2 * k * calm() * Math.sin(t * 3); apple.rotation.z = .3 * k * calm() * Math.sin(t * 6); apple.position.y = .12 * k * calm() * Math.sin(t * 4) ** 2; } };
      },
      prince: model => person(createPrince(THREE, model, kit, { sound }), 'guide', 'bow'),
      'snow-white': model => person(createSnowWhite(THREE, model, kit, { sound }), 'hello', 'wave'),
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
          else { if (!together) play(item.cue); action.start(); }
          model.getWorldPosition(middle).y += size * .5;
          sparkles.emit(middle, { amount: 9, spread: size * .7, size: .11, speed: .9, tint: 0xffe08a });
        },
        reset() { action.reset(); item.one?.reset(); },
        ...(out && jumpOut(place, { height: puzzleGround, shadow: glade.shadows[id] })),
      };
    });
    return {
      scene, pieces, shuffle: true, covers: glade.covers, reducedMotion, snapPixels: 90,
      camera: arcCamera([40, 130]),
      update(dt) { glade.update(dt); for (const piece of pieces) piece.update(dt); },
      celebrate() { glade.celebrate(); play('reveal'); },
      reset() { glade.reset(); },
    };
  } catch (error) { disposeObjectTree(scene); throw error; }
}
