// The Little Mermaid's coloring page, opened from The Complete Story (user, 2026-12-27): only
// she is painted, not the sea or the fish. Play shows the same model (built fine, as in AR)
// in the child's colors in the sea of scene 1, with her idle swim and her spin and cheer.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createMermaid, MERMAIDS } from './mermaids.js';
import { rgb } from './sculpt.js';
import { createSeaCreatures } from './sea-creatures.js';
import { createSceneSea, lightSea } from './under-the-sea-scene.js';

export const COLORING_PARTS = Object.freeze(['skin', 'hair', 'top', 'tail', 'fins']);
export const COLORING_FIRST_ACTION = 1.5;
export const COLORING_ACTION_INTERVAL = 6;
const HERO = MERMAIDS.find(m => m.id === 'little-mermaid');

// Which part a piece of each mesh is, by its own color. null keeps the model's color: the face's
// features, and the pearls, starfish and bands, too small to color (user, 2026-12-28).
const known = list => list.map(([part, ...colors]) => [part, colors.map(rgb)]);
const BODY = known([['skin', '#f1c7a5'], ['top', '#ff8fa3', '#ffaaba', '#ffc2d4'], [null, '#ffd8aa', '#ffc46b', '#ffce70', '#fff6ea']]);
const PIECES = {
  face: known([['skin', '#f1c6a5', '#fbd5b3', '#e1b598'], [null, '#cfa441', '#be7071', '#d79f8c']]),
  eyes: known([[null, '#ffffff']]),
  hair: known([['hair', '#eec36b'], [null, '#ffb8a5', '#ff8a5c', '#fff6ea']]),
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
  let sea = null, creatures = null, shadow = null;
  const bubbles = { emit: (...args) => sea?.bubbles.emit(...args) };
  const hero = createMermaid({ THREE, scene: object, bubbles, reducedMotion }, { ...HERO, x: 0, y: 0, z: 0 }, { fine: true });
  hero.update(0, 0); // facing front, arms a little away from her body
  const eyes = hero.root.getObjectByName('eyes');
  eyes.scale.y = eyes.userData.height; // never drawn in the middle of a blink

  let time = 0, untilAction = COLORING_FIRST_ACTION;
  function act() { hero.onTap(); untilAction = COLORING_ACTION_INTERVAL; }
  return {
    object, figure: hero.root, parts: COLORING_PARTS, partOf,
    smooth: ['tail', 'top'], // hundreds of scales are one shape to color
    /** Scene 1's sea and its creatures round her, at her own spot there, without her sisters (user, 2026-12-27). */
    stage(scene) {
      const kit = createSceneKit(THREE, scene, { flatShading: true });
      lightSea(THREE, scene);
      sea = createSceneSea({ THREE, scene, kit, reducedMotion });
      creatures = createSeaCreatures({ THREE, scene, kit, sea, bubbles: sea.bubbles, sound() {}, reducedMotion });
      object.position.set(HERO.x, HERO.y, HERO.z);
      // Only her shadow, not the creatures'. Her swim and spin stay at one XZ spot.
      // Drape the gradient over the actual triangulated sand once, not every frame.
      const floor = scene.getObjectByName('Sea floor');
      shadow = createSoftShadow(THREE, scene, { radius: 1.05, opacity: .54, x: HERO.x, y: 0, z: HERO.z, name: 'Coloring mermaid shadow' }).mesh;
      floor.updateWorldMatrix(true, false);
      const ray = new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(0, -1, 0));
      const positions = shadow.geometry.attributes.position;
      for (let i = 0; i < positions.count; i++) {
        ray.ray.origin.set(HERO.x + positions.getX(i) * shadow.scale.x, 5, HERO.z + positions.getZ(i) * shadow.scale.z);
        const hit = ray.intersectObject(floor, false)[0];
        positions.setY(i, (hit?.point.y ?? 0) + .025);
      }
      positions.needsUpdate = true;
      return { target: [HERO.x, HERO.y - .28, HERO.z], rise: 1.5, fov: 32, width: 2.3, height: 4.3 };
    },
    /** What the finger touches acts; anywhere else, she does. Returns its id. */
    pick(raycaster) {
      return pickStageTap(raycaster, [{ id: hero.id, hitArea: hero.hit, onTap: act }, ...creatures.tapTargets, ...sea.tapTargets], act);
    },
    tap(raycaster) { const picked = this.pick(raycaster); picked.react(); return picked.id; },
    update(dt) {
      time += dt;
      untilAction -= dt;
      if (untilAction <= 0) act();
      sea.update(dt);
      creatures.update(dt);
      hero.update(dt, time);
      // A higher swim lightens the shadow; keep its footprint draped on the sand.
      shadow.material.opacity = .54 - .16 * Math.max(0, Math.min(1, (hero.root.position.y + .12) / .8));
    },
  };
}
