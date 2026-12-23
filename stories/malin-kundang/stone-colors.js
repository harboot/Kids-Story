import { smooth, span } from '../../core/story-timeline.js';

// Malin's change from flesh and cloth to grey stone, from his feet up: call the result with
// the seconds of scene 10 (7.66 the first grey, STONE_DONE all stone; also the AR statue).
export const STONE_DONE = 11.5;
export function createStoneColors(THREE, actor) {
  const surfaces = new Map(), at = new THREE.Vector3();
  actor.updateWorldMatrix(true, true);
  actor.traverse(part => {
    if (!part.isMesh || !part.material?.color || !part.material.visible) return;
    part.getWorldPosition(at);
    const layer = Math.max(0, Math.min(4, Math.floor(at.y * 2.58)));
    const key = part.material.uuid + ':' + layer;
    if (!surfaces.has(key)) {
      const material = part.material.clone(), original = material.color.clone();
      const brightness = .87 + original.getHSL({ h: 0, s: 0, l: 0 }).l * .22;
      const stone = new THREE.Color(0x81817e).multiplyScalar(brightness);
      surfaces.set(key, { material, original, stone, layer });
    }
    part.material = surfaces.get(key).material;
  });
  return t => {
    for (const { material, original, stone, layer } of surfaces.values()) {
      material.color.copy(original).lerp(stone, smooth(span(t, [7.66 + .55 * layer, 9.26 + .55 * layer])));
    }
  };
}
