import { arcCamera, arcPlaces, jumpOut, levelSpots } from '../../core/puzzle-hide.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { disposeObjectTree } from '../../core/scene-loader.js';
import { createStorySound } from './audio.js';
import { createPuzzleFloor, createPuzzleSea } from './puzzle-sea.js';
import { createMermaid, MERMAIDS } from './mermaids.js';
import { lightSea } from './under-the-sea-scene.js';
import { createCrab, createStarfish } from './seabed-creatures.js';
import { createChest, createMirror, createMusicBox, createSpoon } from './treasures.js';

// The puzzle of the closing page: seven things of scene 2 go back to their places on the
// sea floor (puzzle-sea.js). Each is the scene's own live model, so a placed item
// plays the same reaction as in the story (the mermaid, the chest, the mirror and the spoon have their own here).
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge) => smooth((t - a) / edge) * (1 - smooth((t - (b - edge)) / edge));

/**
 * In the order of the places, left to right: the bearing in degrees (0 ahead, to the right), how far from
 * the camera, the longest side and the turn; who hides behind something (HIDEOUTS) jumps to `out` once
 * placed. Round the camera, within 180 degrees (docs/PUZZLE.md).
 */
export const PUZZLE_PLACES = arcPlaces({
  'music-box': { spot: [-90, 6.4], size: 1.5, rotation: [0, .35, 0] },
  chest: { spot: [-60, 6.2], size: 1.75, rotation: [0, .3, 0] },
  spoon: { spot: [-30, 6.3], size: 1.65, rotation: [.95, .5, 0] },
  hero: { spot: [0, 8.4], out: [8, 7], size: 3, rotation: [0, 0, 0], float: .2 },
  starfish: { spot: [32, 6.3], size: 1.3, rotation: [1, 0, 0] },
  mirror: { spot: [60, 7], size: 2.1, rotation: [0, -.25, 0] },
  crab: { spot: [87, 7], out: [79, 6.2], size: 1.95, rotation: [0, -.3, 0] },
});
const LEVEL = levelSpots(PUZZLE_PLACES, ({ size, float }) => (float ? .6 : size * .42));
export const puzzleFloor = createPuzzleFloor(LEVEL);
export const SWIM_TIME = 2.6;

export function createMermaidPuzzle({ THREE, audio, reducedMotion = () => false }) {
  const scene = new THREE.Scene();
  try {
    const kit = createSceneKit(THREE, scene, { flatShading: true });
    lightSea(THREE, scene);
    const play = createStorySound(audio);
    let quiet = false; // one sound for everybody when all move together
    const sound = key => { if (!quiet) play(key); };
    const surround = createPuzzleSea({ THREE, scene, kit, sound, reducedMotion }, { height: puzzleFloor, places: LEVEL }), { bubbles, sparkles } = surround;
    // Each model stands at the middle of its own group, on a floor of height 0. Its bubbles
    // come from here (the models would send them from their place in the story).
    const models = {};
    const build = (id, make) => {
      const model = new THREE.Group();
      model.name = `Puzzle ${id}`;
      models[id] = { model, ...make({ THREE, scene: model, kit, sea: { height: () => 0 }, bubbles: { emit() {} }, sparkles, sound, reducedMotion }) };
    };
    const spot = { x: 0, z: 0 };
    build('spoon', ctx => createSpoon(ctx, spot));
    build('mirror', ctx => createMirror(ctx, spot));
    build('music-box', ctx => createMusicBox(ctx, spot));
    build('chest', ctx => createChest(ctx, spot));
    build('crab', ctx => createCrab(ctx, { id: 'crab', ...spot }));
    build('starfish', ctx => createStarfish(ctx, { id: 'starfish', ...spot, color: 0xff4f6b }));
    build('hero', ctx => createMermaid(ctx, { ...MERMAIDS[0], x: 0, y: 0, z: 0, yaw: 0 }));
    models.crab.face(0); // stays on its place

    // The mermaid swims one round and waves; the chest opens wide and lets its bubbles out.
    const { hero, chest } = models, lid = chest.root.getObjectByName('Chest lid'), travel = hero.travel;
    let swim = -1, open = -1, ajar = 0, puffs = 0, shine = -1, turn = 0, turned = 0;
    const actions = {
      hero() { swim = 0; sound('mermaid'); },
      chest() { open = 0; puffs = 0; sound('chest'); },
      spoon() { turned += TAU; sound('spoon'); }, // one more whole turn, so it always ends lying as its silhouette
      mirror() { shine = 0; models.mirror.onTap(); }, // it turns with its beam of light
    };
    function updateHero(dt) {
      if (swim < 0) return;
      swim += dt;
      const radius = reducedMotion() ? .25 : .75, angle = TAU * smooth(swim / SWIM_TIME);
      travel.weight = hold(swim, 0, SWIM_TIME, .35);
      travel.swim = .7 * hold(swim, .1, SWIM_TIME - .1, .5);
      travel.position.set(Math.sin(angle) * radius, .15 * Math.sin(angle / 2), (Math.cos(angle) - 1) * radius);
      travel.yaw = angle + Math.PI / 2 * hold(swim, 0, SWIM_TIME, .5);
      travel.greet = hold(swim, SWIM_TIME - .7, SWIM_TIME + 1, .4);
      if (swim > SWIM_TIME + 1) { swim = -1; travel.weight = travel.swim = travel.greet = 0; }
    }
    const point = new THREE.Vector3();
    function updateChest(dt) {
      if (open >= 0) {
        open += dt;
        ajar = Math.max(ajar, .45 * smooth(open / .5)); // stays a little open, its gold in sight
        while (puffs < 5 && open > .35 + puffs * .28) {
          bubbles.emit(chest.root.localToWorld(point.set(0, .9, .1)), { amount: 5, speed: 1.6, spread: .9, size: .09 });
          puffs++;
        }
        if (open > 2.3) open = -1;
      }
      const wide = open < 0 ? 0 : hold(open, 0, 2.3, .5) * (1 + .06 * Math.sin(open * 7));
      lid.rotation.x = -1.35 * (ajar + (1 - ajar) * wide);
    }
    const update = (dt, time) => {
      updateHero(dt);
      for (const item of Object.values(models)) item.update(dt, time);
      if (shine >= 0) {
        shine = Math.min(1, shine + dt / 2.4);
        models.mirror.model.rotation.y = Math.sin(shine * TAU) * .6 * Math.sin(shine * Math.PI) * (reducedMotion() ? .3 : 1);
        if (shine === 1) shine = -1;
      }
      if (turn !== turned) {
        const left = turned - turn;
        turn = left < .004 ? turned : turn + Math.min(left * 2.4, 5) * dt;
        models.spoon.model.rotation.y = turn;
        models.spoon.model.position.y = .45 * smooth((turned - turn) / 2) * smooth((TAU - left) / .8 + .15) * (reducedMotion() ? .3 : 1);
        if (turn === turned) turn = turned = 0;
      }
      updateChest(dt); // after the chest's own idle pose
    };
    update(1 / 60, 0); // the pose the silhouettes are made from

    const pieces = Object.entries(PUZZLE_PLACES).map(([id, { at: spot, out, size, rotation: [rx, ry, rz], yaw, float = 0 }]) => {
      const [x, z] = spot, { model, root, onTap, reset } = models[id], at = new THREE.Vector3();
      return {
        id, model, size, rotation: [rx, ry + yaw, rz], position: [x, puzzleFloor(x, z) + float, z],
        act({ together = false } = {}) {
          quiet = together;
          try { (actions[id] ?? onTap)(); } finally { quiet = false; }
          root.getWorldPosition(at);
          sparkles.emit(at, { amount: 9, spread: size * .7, size: .11, speed: .9, tint: 0xfff0a8 });
          if (!together && id !== 'chest') bubbles.emit(at, { amount: 7, speed: 1.3, spread: size * .6, size: .07 });
        },
        reset,
        ...(out && jumpOut({ at: spot, out, float }, { height: puzzleFloor, shadow: surround.shadows[id] })),
      };
    });
    return {
      scene, pieces, shuffle: true, covers: surround.covers, reducedMotion, snapPixels: 90,
      camera: arcCamera([3, 36]),
      update(dt, time) { surround.update(dt); update(dt, time); },
      celebrate() { quiet = true; try { surround.celebrate(); } finally { quiet = false; } play('cheer'); },
      reset() { swim = open = shine = -1; turn = turned = 0; models.spoon.model.rotation.y = models.spoon.model.position.y = 0; ajar = 0; models.mirror.model.rotation.y = 0; travel.weight = travel.swim = travel.greet = 0; surround.reset(); },
    };
  } catch (error) { disposeObjectTree(scene); throw error; }
}
