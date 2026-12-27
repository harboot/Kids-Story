// The Little Mermaid's coloring page, opened from The Complete Story (user, 2026-12-27): only
// she is painted, not the sea or the fish. Play shows the same model (built fine, as in AR)
// in the child's colors, with her idle swim and her spin and cheer.
import { createBubbles } from '../../core/effects/bubbles.js';
import { createMermaid, MERMAIDS } from './mermaids.js';
import { rgb } from './sculpt.js';

export const COLORING_PARTS = Object.freeze(['skin', 'hair', 'top', 'tail', 'fins', 'jewels']);
export const COLORING_FIRST_ACTION = 1.5;
export const COLORING_ACTION_INTERVAL = 6;
const HERO = MERMAIDS.find(m => m.id === 'little-mermaid');
const BUBBLES = Object.freeze({ every: .22, bottom: -1.9, top: 1.9, near: .7, spread: 1 });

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
  const pool = createBubbles(THREE, object, { count: 60, ceiling: BUBBLES.top });
  const hero = createMermaid({ THREE, scene: object, bubbles: pool, reducedMotion }, { ...HERO, x: 0, y: 0, z: 0 }, { fine: true });
  hero.hit.removeFromParent();
  hero.hit.geometry.dispose();
  hero.hit.material.dispose();
  hero.update(0, 0); // facing front, arms a little away from her body
  const eyes = hero.root.getObjectByName('eyes');
  eyes.scale.y = eyes.userData.height; // never drawn in the middle of a blink

  let time = 0, untilAction = COLORING_FIRST_ACTION, untilBubble = 0;
  const origin = { x: 0, y: 0, z: 0 };
  function act() { hero.onTap(); untilAction = COLORING_ACTION_INTERVAL; }
  return {
    object, figure: hero.root, parts: COLORING_PARTS, partOf, act,
    update(dt) {
      time += dt;
      untilAction -= dt;
      if (untilAction <= 0) act();
      hero.update(dt, time);
      untilBubble -= dt;
      while (untilBubble <= 0) {
        const a = Math.random() * Math.PI * 2, r = BUBBLES.near + Math.random() * BUBBLES.spread;
        origin.x = Math.sin(a) * r; origin.y = BUBBLES.bottom + Math.random() * .8; origin.z = Math.cos(a) * r;
        pool.emit(origin, { amount: 1, speed: .55, spread: 0, size: .05 });
        untilBubble += BUBBLES.every;
      }
      pool.update(dt);
    },
  };
}
