// The Little Mermaid's coloring page, opened from The Complete Story (user, 2026-12-27): only
// she is painted, not the sea or the fish. Play shows the same model (built fine, as in AR)
// in the child's colors in the sea of scene 1, with her idle swim and her spin and cheer.
import { createSceneKit } from '../../core/scene-kit.js';
import { createMermaid, MERMAIDS } from './mermaids.js';
import { rgb } from './sculpt.js';
import { createSeaCreatures } from './sea-creatures.js';
import { createSceneSea, lightSea } from './under-the-sea-scene.js';

export const COLORING_PARTS = Object.freeze(['skin', 'hair', 'top', 'tail', 'fins', 'jewels']);
export const COLORING_FIRST_ACTION = 1.5;
export const COLORING_ACTION_INTERVAL = 6;
const HERO = MERMAIDS.find(m => m.id === 'little-mermaid');

// Which part a piece of each mesh is, by its own color (null: the face's features).
const known = list => list.map(([part, ...colors]) => [part, colors.map(rgb)]);
const BODY = known([['skin', '#f1c7a5'], ['top', '#ff8fa3', '#ffaaba', '#ffc2d4'], ['jewels', '#ffd8aa', '#ffc46b', '#ffce70', '#fff6ea']]);
const PIECES = {
  face: known([['skin', '#f1c6a5', '#fbd5b3', '#e1b598'], [null, '#cfa441', '#be7071', '#d79f8c']]),
  eyes: known([[null, '#ffffff']]),
  hair: known([['hair', '#eec36b'], ['jewels', '#ffb8a5', '#ff8a5c', '#fff6ea']]),
  'loose hair': known([['hair', '#eec36b']]),
  'Mermaid tail scales': known([['tail', '#7fe3e0']]),
  'Mermaid fin fan': known([['fins', '#e3b5cd']]),
  'Mermaid hip fins': known([['fins', '#e3b5cd']]),
};
export function partOf(name, color) {
  let best = null, near = Infinity;
  for (const [part, colors] of PIECES[name] ?? BODY) for (const other of colors) {
    const distance = Math.hypot(...other.map((v, i) => v - color[i]));
    if (distance < near) { near = distance; best = part; }
  }
  return best;
}

export function createLittleMermaidColoring({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group();
  object.name = 'Coloring Little Mermaid';
  let sea = null, creatures = null;
  const bubbles = { emit: (...args) => sea?.bubbles.emit(...args) };
  const hero = createMermaid({ THREE, scene: object, bubbles, reducedMotion }, { ...HERO, x: 0, y: 0, z: 0 }, { fine: true });
  hero.update(0, 0); // facing front, arms a little away from her body
  const eyes = hero.root.getObjectByName('eyes');
  eyes.scale.y = eyes.userData.height; // never drawn in the middle of a blink

  let time = 0, untilAction = COLORING_FIRST_ACTION;
  function act() { hero.onTap(); untilAction = COLORING_ACTION_INTERVAL; }
  return {
    object, figure: hero.root, parts: COLORING_PARTS, partOf,
    /** Scene 1's sea and its creatures round her, at her own spot there, without her sisters (user, 2026-12-27). */
    stage(scene) {
      const kit = createSceneKit(THREE, scene, { flatShading: true });
      lightSea(THREE, scene);
      sea = createSceneSea({ THREE, scene, kit, reducedMotion });
      creatures = createSeaCreatures({ THREE, scene, kit, sea, bubbles: sea.bubbles, sound() {}, reducedMotion });
      object.position.set(HERO.x, HERO.y, HERO.z);
      return { target: [HERO.x, HERO.y - .28, HERO.z], rise: 1.5 };
    },
    /** What the finger touches acts; anywhere else, she does. Returns its id. */
    tap(raycaster) {
      let best = null;
      for (const target of [{ id: hero.id, hitArea: hero.hit, onTap: act }, ...creatures.tapTargets, ...sea.tapTargets]) {
        const [hit] = raycaster.intersectObject(target.hitArea, true);
        if (hit && (!best || hit.distance < best.hit.distance)) best = { target, hit };
      }
      if (best) best.target.onTap(best.hit); else act();
      return best?.target.id ?? null;
    },
    update(dt) {
      time += dt;
      untilAction -= dt;
      if (untilAction <= 0) act();
      sea.update(dt);
      creatures.update(dt);
      hero.update(dt, time);
    },
  };
}
