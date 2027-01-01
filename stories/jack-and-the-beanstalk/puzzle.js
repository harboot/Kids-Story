import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPuzzleAction } from '../../core/puzzle-action.js';
import { disposeObjectTree } from '../../core/scene-loader.js';
import { createStorySound } from './audio.js';
import { createBeanstalk } from './beanstalk.js';
import { createCow, createPerson } from './characters.js';
import { createGoldenHarp, createGoldenHen } from './kitchen-treasures.js';
import { createPuzzleFarm, createPuzzleGround } from './puzzle-farm.js';

// The puzzle of the closing page, hide and seek (docs/PUZZLE.md): the cast and the treasures go
// back to their places on the meadow before Jack's cottage (puzzle-farm.js). All are the scenes'
// own live models. Whoever hides jumps to `out` once found.

/** In the order of the box, which is the order of the story: [x, z], the longest side and the turn. */
export const PUZZLE_PLACES = Object.freeze({
  cow: { at: [-3.9, -4.1], size: 2.5, yaw: .85 },
  trader: { at: [3.95, .35], out: [5, 1.7], size: 2.1, yaw: -.1 },
  beanstalk: { at: [.3, -6.4], size: 3.5, yaw: 0 },
  hen: { at: [-2, .3], out: [-1, 1.5], size: 1.3, yaw: .35 },
  harp: { at: [4.1, -4.1], size: 2.35, yaw: -.1 },
  mother: { at: [1.2, .2], out: [2.3, 1.5], size: 1.95, yaw: .05 },
  jack: { at: [-4.6, .55], out: [-3.5, 1.7], size: 1.75, yaw: .3 },
});
const LEVEL = Object.entries(PUZZLE_PLACES).flatMap(([id, { at: [x, z], out, size }]) =>
  [{ id, x, z, r: out ? .5 : size * .42 }, ...(out ? [{ x: out[0], z: out[1], r: .5 }] : [])]);
export const puzzleGround = createPuzzleGround(LEVEL);
const STALK = { height: 4.2, leafCount: 5, leafGap: .84 };

export function createJackPuzzle({ THREE, audio, reducedMotion = () => false }) {
  const scene = new THREE.Scene();
  try {
    const play = createStorySound(audio);
    let quiet = false; // one sound for everybody when all move together
    const sound = key => { if (!quiet) play(key); };
    const farm = createPuzzleFarm({ THREE, scene, sound, reducedMotion }, { height: puzzleGround, places: LEVEL });
    const { kit, sparkles } = farm, calm = () => (reducedMotion() ? .35 : 1);

    // Each model stands at the middle of its own group, on a floor of height 0.
    const models = {}, home = { x: 0, z: 0, yaw: 0 }, spot = { x: 0, y: 0, z: 0 };
    const build = (id, create) => {
      const model = new THREE.Group();
      model.name = `Puzzle ${id}`;
      models[id] = { model, ...create({ THREE, scene: model, kit, sound, sparkles, reducedMotion }, model) };
      mergeColoredParts(THREE, model);
    };
    for (const id of ['trader', 'mother', 'jack']) build(id, ctx => createPerson(ctx, id, home));
    build('cow', ctx => createCow(ctx, home));
    build('hen', (ctx, model) => createGoldenHen(THREE, model, kit, sound, spot).henTap);
    let pluck = 0, clock = 0;
    build('harp', (ctx, model) => {
      const { harp, play: sing } = createGoldenHarp(THREE, model, kit, sound, spot);
      sing(0, 0);
      return { object: harp, update() { sing(clock, pluck); }, reset() { pluck = clock = 0; sing(0, 0); } };
    });
    build('beanstalk', (ctx, model) => {
      const bean = createBeanstalk(THREE, model, kit, 0, 0, STALK);
      bean.pose(1, 0, 0);
      return { object: bean.object, pose: bean.pose, update() {}, reset() { bean.pose(1, 0, 0); } };
    });

    // The stalk sinks into its soil and shoots up again; the harp sways and sings.
    const acts = {
      beanstalk: createPuzzleAction(2.4, (weight, t) => models.beanstalk.pose(1 - .5 * weight * calm(), t * weight, weight)),
      harp: createPuzzleAction(2.8, (weight, t) => { pluck = weight; clock = t; models.harp.model.rotation.z = .12 * weight * Math.sin(t * 4) * calm(); models.harp.model.position.y = .16 * weight * Math.sin(t * 4) ** 2 * calm(); }),
    };
    const begin = { beanstalk: () => sound('stalkRise'), harp: () => sound('goldHarp') };
    // Found: Jack cheers, Mother waves and the market man holds out his beans. Together all cheer.
    const channel = (id, name) => createPuzzleAction(2.4, weight => { models[id].travel[name] = weight; });
    const hello = { jack: channel('jack', 'cheer'), mother: channel('mother', 'wave'), trader: channel('trader', 'offer') };
    const cheers = Object.fromEntries(['jack', 'mother', 'trader'].map(id => [id, id === 'jack' ? hello.jack : channel(id, 'cheer')]));
    const greetings = { jack: 'wave', mother: 'wave', trader: 'beans' };
    const all = new Set([...Object.values(acts), ...Object.values(hello), ...Object.values(cheers)]);

    // Where one jumps to out of hiding; the shadow goes along.
    const hiding = (id, from, to) => ({
      out: [to[0], puzzleGround(...to), to[1]],
      moved(k, high) {
        const x = from[0] + (to[0] - from[0]) * k, z = from[1] + (to[1] - from[1]) * k, shadow = farm.shadows[id];
        shadow.mesh.position.set(x, puzzleGround(x, z) + .025, z);
        shadow.setHeight(high * .6);
      },
    });
    const update = dt => {
      for (const action of all) action.update(dt);
      for (const item of Object.values(models)) item.update(dt);
    };
    update(1 / 60); // the pose the silhouettes are made from

    const pieces = Object.entries(PUZZLE_PLACES).map(([id, { at, out, size, yaw }]) => {
      const [x, z] = at, item = models[id], middle = new THREE.Vector3();
      return {
        id, model: item.model, size, rotation: [0, yaw, 0], position: [x, puzzleGround(x, z), z],
        act({ together = false, first = false } = {}) {
          quiet = together;
          try {
            if (acts[id]) { begin[id](); acts[id].start(); }
            else if (together && cheers[id]) cheers[id].start();
            else if (first && hello[id]) { sound(greetings[id]); hello[id].start(); }
            else item.onTap();
          } finally { quiet = false; }
          item.object.getWorldPosition(middle).y += size * .5;
          sparkles.emit(middle, { amount: 9, spread: size * .7, size: .11, speed: .9, tint: 0xffe08a });
        },
        reset() { acts[id]?.reset(); hello[id]?.reset(); cheers[id]?.reset(); item.reset(); },
        ...(out && hiding(id, at, out)),
      };
    });
    return {
      scene, pieces, covers: farm.covers, reducedMotion, snapPixels: 90,
      camera: { direction: [0, .21, 1], target: [0, 1.8, -.4], fit: [4.15, 2.95], yawLimit: .4, spread: 7.5, fog: [22, 104] },
      update(dt) { farm.update(dt); update(dt); },
      celebrate() { quiet = true; try { farm.celebrate(); } finally { quiet = false; } play('party'); },
      reset() { farm.reset(); },
    };
  } catch (error) { disposeObjectTree(scene); throw error; }
}
