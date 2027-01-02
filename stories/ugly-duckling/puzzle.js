import { disposeObjectTree } from '../../core/scene-loader.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPuzzleAction } from '../../core/puzzle-action.js';
import { arcCamera, arcPlaces } from '../../core/puzzle-hide.js';
import { createStorySound } from './audio.js';
import { createBird } from './birds.js';
import { createEgg } from './eggs.js';
import { createCat } from './farm-animals.js';
import { createPerson } from './people.js';
import { createChicken } from './poultry.js';
import { createMoatRise, createPuzzleMoat } from './puzzle-moat.js';

// The puzzle of the closing page, hide and seek on the moat bank (puzzle-moat.js): the big egg
// goes back into the nest, then everybody the duckling met comes out, in the order of the story,
// and last the swan he becomes. They are the scenes' own live models with actions of their own.

/**
 * In the order of the places, left to right: the bearing in degrees (0 ahead, to the right), how far from
 * the camera, the longest side and the turn; who hides behind something (HIDEOUTS) jumps to `out` once
 * placed. Round the camera, within 180 degrees (docs/PUZZLE.md).
 */
export const PUZZLE_PLACES = arcPlaces({
  cat: { spot: [-90, 6.6], out: [-82, 5.8], size: 2.1, turn: .5, r: .7 },
  'big-egg': { spot: [-60, 6], size: 1.75, r: .6 },
  'mother-duck': { spot: [-30, 6.6], out: [-22, 5.8], size: 2.15, turn: .55, r: .75 },
  swan: { spot: [0, 10], size: 3.9, turn: -.75, r: 1.2 },
  'grey-duckling': { spot: [30, 6.4], out: [38, 5.6], size: 2, turn: -.35, r: .7 },
  girl: { spot: [58, 8], out: [65, 7], size: 2.8, turn: -.15, r: .6 },
  rooster: { spot: [87, 7.4], out: [79, 6.6], size: 2.35, turn: -.6, r: .7 },
});
const LEVEL = Object.entries(PUZZLE_PLACES).flatMap(([id, { at: [x, z], out, r }]) => [{ id, x, z, r }, ...(out ? [{ x: out[0], z: out[1], r }] : [])]);
export const puzzleGround = createMoatRise(LEVEL);

export function createUglyDucklingPuzzle({ THREE, audio, reducedMotion = () => false }) {
  const scene = new THREE.Scene();
  try {
    const sound = createStorySound(audio);
    const moat = createPuzzleMoat({ THREE, scene, sound, reducedMotion }, { height: puzzleGround, places: LEVEL });
    const { kit, sparkles } = moat, calm = () => (reducedMotion() ? .35 : 1);
    const bird = (kind, name) => model => createBird(THREE, model, kit, kind, 0, 0, 0, () => {}, { name });
    // Each item: its model, the sound of its action, how long it lasts and what it does.
    // `k` is how far it is into the action (0 in the pose of its silhouette), `s` its clock.
    const idle = (time, seed) => ({ look: .22 * Math.sin(time * .7 + seed) * Math.min(1, time), tilt: .12 * Math.sin(time * .9 + seed * 2) * Math.min(1, time) });
    const ITEMS = {
      'big-egg': ['knock', 2.2, model => {
        const egg = createEgg(THREE, kit, model, 'Big egg', 0, 0, 0, { rx: .53, ry: .72, color: 0xbfc0b4, spots: 0x8a8880, speckle: .2 });
        egg.crack(0);
        // Somebody in there cannot wait: it rocks and gives two little hops.
        return { pose(dt, time, k, s) {
          const rock = k * calm();
          egg.egg.rotation.set(.1 * rock * Math.sin(s * 7), 0, .24 * rock * Math.sin(s * 9));
          egg.egg.position.y = .16 * rock * Math.abs(Math.sin(s * 4.5));
        } };
      }],
      'mother-duck': ['quack', 2.4, bird('mother', 'Mother Duck'), (time, k) => ({ ...idle(time, 0), wave: k, quack: k, proud: .4 * k, expression: 'happy' })],
      'grey-duckling': ['peep', 2.3, bird('ugly', 'Grey duckling'), (time, k, s) => ({ ...idle(time, 2), flap: k, quack: .7 * k, hop: 1.5 * k * calm() * Math.abs(Math.sin(s * 5)), expression: 'happy' })],
      rooster: ['crow', 2.2, model => createChicken(THREE, model, kit, 0, 0, 0, () => {}), (time, k) => ({ look: idle(time, 1).look, crow: k, flap: k, proud: k })],
      cat: ['purr', 2.4, model => createCat(THREE, model, kit, 0, 0, 0, () => {}), (time, k) => ({ look: idle(time, 3).look, arch: 1.4 * k, purr: k })],
      girl: ['hello', 2.4, model => createPerson(THREE, model, kit, 'girl', 0, 0, 0, () => {}), (time, k) => ({ look: idle(time, 4).look, wave: k, expression: 'smile', talking: k > .5 })],
      swan: ['trumpet', 2.8, bird('swan', 'Beautiful swan'), (time, k) => ({ look: idle(time, 5).look, spread: k, flap: .8 * k, proud: k, quack: .5 * k, expression: 'happy' })],
    };
    let clock = 0;
    const pieces = Object.entries(PUZZLE_PLACES).map(([id, { at, out, size, yaw }]) => {
      const [cue, seconds, make, channels] = ITEMS[id], [x, z] = at, middle = new THREE.Vector3(), shadow = moat.shadows[id];
      const model = new THREE.Group();
      model.name = `Puzzle ${id}`;
      const item = make(model), now = { k: 0, s: 0 };
      item.hit?.removeFromParent(); // the puzzle taps the whole item
      const action = createPuzzleAction(seconds, (weight, s) => { now.k = weight; now.s = s; });
      const pose = (dt, time) => { if (channels) item.pose(dt, channels(time, now.k, now.s)); else item.pose(dt, time, now.k, now.s); };
      pose(1 / 60, 0); // the pose the silhouette is made from
      mergeRigidParts(THREE, model);
      return {
        id, model, size, rotation: [0, yaw, 0], position: [x, puzzleGround(x, z), z],
        update(dt) { action.update(dt); pose(dt, clock); },
        act({ together = false } = {}) {
          if (!together) sound(cue);
          action.start();
          model.getWorldPosition(middle).y += size * .5;
          sparkles.emit(middle, { amount: 9, spread: size * .7, size: .11, speed: .9, tint: 0xfff0a8 });
        },
        reset() { action.reset(); item.reset?.(); pose(1 / 60, 0); },
        // Out of hiding in one jump; the shadow goes along.
        ...(out && { out: [out[0], puzzleGround(...out), out[1]], moved(k, high) {
          const sx = x + (out[0] - x) * k, sz = z + (out[1] - z) * k;
          shadow.mesh.position.set(sx, puzzleGround(sx, sz) + .02, sz);
          shadow.setHeight(high * .6);
        } }),
      };
    });
    return {
      scene, pieces, shuffle: true, covers: moat.covers, reducedMotion, snapPixels: 90,
      camera: arcCamera([22, 82]),
      update(dt) { clock += dt; moat.update(dt); for (const piece of pieces) piece.update(dt); },
      celebrate() { moat.celebrate(); sound('welcome'); },
      reset() { clock = 0; moat.reset(); },
    };
  } catch (error) { disposeObjectTree(scene); throw error; }
}
