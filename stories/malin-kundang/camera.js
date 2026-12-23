// The play camera of the story scenes: it turns round Malin, close enough that he fills
// about half the height of the view (user, 2026-12-24). In the scenes at home he is away
// from, it turns round Ibu. It replaces the earlier fixed spot that only looked around.
export const HERO_DISTANCE = 3.4;
const CHEST = 1.1, RISE = .85;

/**
 * The pose for a scene whose hero comes to rest at `hero` ([x, y, z] of the feet), seen
 * from `angle` (radians from +Z). `ground(x, z)` (optional) is what the camera must clear
 * while it turns: it comes closer in front of tall things instead of passing through them.
 */
export function heroPose({ hero: [x, y, z], angle, ground, chest = CHEST, distance = HERO_DISTANCE }) {
  const target = [x, y + chest, z];
  return Object.freeze({
    position: Object.freeze([x + Math.sin(angle) * distance, target[1] + RISE, z + Math.cos(angle) * distance]),
    target: Object.freeze(target),
    framing: Object.freeze({ verticalFov: 55, maxDistanceScale: 1, portraitFovScale: .85 }),
    lookUpLimit: 75,
    orbitGround: ground,
  });
}
