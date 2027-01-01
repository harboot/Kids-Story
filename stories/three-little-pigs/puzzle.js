import { disposeObjectTree } from '../../core/scene-loader.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPuzzleAction } from '../../core/puzzle-action.js';
import { createStorySound } from './audio.js';
import { createPuzzleGround, createPuzzleMeadow } from './puzzle-meadow.js';
import { createPig, createWolf } from './characters.js';
import { createHuffBlast, createStrawHouse } from './meadow.js';
import { createStickHouse } from './forest.js';
import { createBrickHouse } from './bricks.js';

// The puzzle of the closing page: each house with the pig who built it, then Wolfie, go to
// their places on the meadow (puzzle-meadow.js). They are the scenes' own live models: the
// pigs and Wolfie play their reactions of the story, the houses have actions of their own here.

/**
 * In the order of the box: [x, z], the longest side and the turn. Pigs at one scale, so equally big.
 * Hide and seek (user, 2027-01-01): the places are spread over the whole meadow, near and far, and
 * each pig and Wolfie peeks out from behind something (HIDEOUTS); once placed he jumps to `out`.
 */
export const PUZZLE_PLACES = Object.freeze({
  'straw-house': { at: [-3.7, -4.2], size: 2.95, yaw: .15 },
  pip: { at: [-2.15, .3], out: [-1.0, 1.4], size: 1.76, yaw: .1 },
  'stick-house': { at: [.3, -6.6], size: 2.65, yaw: 0 },
  pod: { at: [1, .2], out: [2.3, 1.5], size: 1.85, yaw: .05 },
  'brick-house': { at: [4.5, -4.1], size: 2.85, yaw: -.1 },
  penny: { at: [3.9, .4], out: [5, 1.7], size: 1.85, yaw: -.05 },
  wolfie: { at: [-4.5, .55], out: [-3.5, 1.7], size: 2.08, yaw: .3 },
});
const LEVEL = Object.entries(PUZZLE_PLACES).flatMap(([id, { at: [x, z], out, size }]) =>
  [{ id, x, z, r: size > 2.5 ? size * .42 : .5 }, ...(out ? [{ x: out[0], z: out[1], r: .5 }] : [])]);
export const puzzleGround = createPuzzleGround(LEVEL);

export function createThreePigsPuzzle({ THREE, audio, reducedMotion = () => false }) {
  const scene = new THREE.Scene();
  try {
    const play = createStorySound(audio);
    let quiet = false; // one sound for everybody when all move together
    const sound = key => { if (!quiet) play(key); };
    const meadow = createPuzzleMeadow({ THREE, scene, sound, reducedMotion }, { height: puzzleGround, places: LEVEL });
    const { kit, sparkles, straw, notes } = meadow;
    // Each model stands at the middle of its own group, on a floor of height 0.
    const models = {}, home = { x: 0, z: 0 };
    const build = (id, make) => {
      const model = new THREE.Group();
      model.name = `Puzzle ${id}`;
      models[id] = { model, ...make({ THREE, scene: model, kit, sparkles, notes, sound, reducedMotion }) };
    };
    // Wolfie's huff: a small blast from his mouth, and straw in the wind.
    const wind = new THREE.Group(), from = new THREE.Vector3(), point = new THREE.Vector3();
    wind.name = 'Puzzle wind';
    wind.scale.setScalar(.5);
    scene.add(wind);
    const blast = createHuffBlast({ THREE, scene: wind, reducedMotion });
    const facing = PUZZLE_PLACES.wolfie.yaw, ahead = [Math.sin(facing), Math.cos(facing)];
    const onBlow = () => {
      models.wolfie.head.getWorldPosition(from);
      from.x += ahead[0] * .5; from.z += ahead[1] * .5;
      straw.emit(from, reducedMotion() ? 3 : 10, .3, .7, [ahead[0] * 2.5, ahead[1] * 2.5]);
      blast.start(wind.worldToLocal(point.copy(from)), ahead, 2.5);
    };
    build('straw-house', ctx => createStrawHouse(ctx, home));
    build('pip', ctx => createPig(ctx, 'pip', { ...home, dance: true }));
    build('stick-house', ctx => createStickHouse(ctx, home));
    build('pod', ctx => createPig(ctx, 'pod', home));
    build('brick-house', ctx => createBrickHouse(ctx, { ...home, finished: true, openingDoor: true }));
    build('penny', ctx => createPig(ctx, 'penny', home));
    build('wolfie', ctx => createWolf({ ...ctx, onBlow }, home));

    // Fewer draw calls. Not Wolfie: his cheeks, nose and tongue move on their own, without a name.
    for (const id of ['straw-house', 'pip', 'pod', 'penny']) mergeRigidParts(THREE, models[id].root);

    const strawHouse = models['straw-house'], stickHouse = models['stick-house'], brickHouse = models['brick-house'];
    const calm = () => (reducedMotion() ? .35 : 1);
    let puff = 0, wait = 0; // until the next straw, the next smoke
    const houses = {
      // The roof jumps up off the walls, straw flying, and comes down again.
      'straw-house': createPuzzleAction(2.1, (weight, clock, dt) => {
        strawHouse.setBuilt(1 - weight * (.25 + .03 * Math.sin(clock * 5)) * calm());
        puff -= dt;
        if (weight > .3 && puff <= 0) { puff = .18; straw.emit(strawHouse.root.localToWorld(point.set(0, 2.6, 0)), reducedMotion() ? 2 : 6, .9, 1.1); }
      }),
      // The sticks creak as the house sways on its feet.
      'stick-house': createPuzzleAction(2.3, (weight, clock) => {
        const { model } = stickHouse, sway = weight * calm();
        model.rotation.z = Math.sin(clock * 5) * .13 * sway;
        model.scale.y = 1 + Math.sin(clock * 7) * .05 * sway;
      }),
      // It stands firm: only the door swings open, and smoke rises from the warm hearth.
      'brick-house': createPuzzleAction(2.4, (weight, clock, dt) => {
        brickHouse.setDoor(weight);
        wait -= dt;
        if (weight > .3 && wait <= 0) { wait = .2; sparkles.emit(brickHouse.model.localToWorld(point.copy(brickHouse.chimneyTop)), { amount: reducedMotion() ? 1 : 4, spread: .2, speed: .8, size: .13, life: 1.6, tint: 0xf4f4f4 }); }
      }),
    };
    const begin = { 'straw-house': () => sound('strawRoof'), 'stick-house': () => stickHouse.onTap(), 'brick-house': () => sound('doorCreak') };
    // A pig that is found waves hello; Wolfie huffs.
    const greet = Object.fromEntries(['pip', 'pod', 'penny'].map(id => {
      const wave = createPuzzleAction(2.4, weight => { models[id].travel.wave = weight; });
      return [id, { ...wave, start() { sound('pigWave'); wave.start(); } }];
    }));
    // Where he jumps to out of hiding; his shadow goes with him.
    const hiding = (id, from, to) => ({
      out: [to[0], puzzleGround(...to), to[1]],
      moved(k, high) {
        const x = from[0] + (to[0] - from[0]) * k, z = from[1] + (to[1] - from[1]) * k, shadow = meadow.shadows[id];
        shadow.mesh.position.set(x, puzzleGround(x, z) + .025, z);
        shadow.setHeight(high * .6);
      },
    });
    const update = (dt, time) => {
      for (const action of [...Object.values(houses), ...Object.values(greet)]) action.update(dt);
      for (const item of Object.values(models)) item.update(dt, time);
    };
    update(1 / 60, 0); // the pose the silhouettes are made from

    const pieces = Object.entries(PUZZLE_PLACES).map(([id, { at, out, size, yaw }]) => {
      const [x, z] = at, item = models[id], middle = new THREE.Vector3();
      return {
        id, model: item.model, size, rotation: [0, yaw, 0], position: [x, puzzleGround(x, z), z],
        act({ together = false, first = false } = {}) {
          quiet = together;
          try {
            if (houses[id]) { begin[id](); houses[id].start(); }
            else if (first && greet[id]) greet[id].start(); // out of hiding, waving hello
            else if (together && item.cheer) item.cheer(); // the pigs jump for joy
            else item.onTap();
          } finally { quiet = false; }
          item.root.getWorldPosition(middle).y += size * .5;
          sparkles.emit(middle, { amount: 9, spread: size * .7, size: .11, speed: .9, tint: 0xfff0a8 });
        },
        reset() { houses[id]?.reset(); greet[id]?.reset(); item.reset(); },
        ...(out && hiding(id, at, out)),
      };
    });
    return {
      scene, pieces, covers: meadow.covers, reducedMotion, snapPixels: 90,
      camera: { direction: [0, .21, 1], target: [0, 1.8, -.4], fit: [4.15, 2.95], yawLimit: .4, spread: 7.5, fog: [22, 100] },
      update(dt, time) { meadow.update(dt); update(dt, time); blast.update(dt); },
      celebrate() { quiet = true; try { meadow.celebrate(); } finally { quiet = false; } play('cheer'); },
      reset() { blast.clear(); meadow.reset(); },
    };
  } catch (error) { disposeObjectTree(scene); throw error; }
}
