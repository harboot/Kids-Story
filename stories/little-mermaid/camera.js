import { STORY_SCENE } from '../../core/story-scene.js';

// The play camera of every Little Mermaid scene: 30% closer than the standard story
// pose (user, 2026-12-24). It turns at 7.35 units in landscape and up to about 10.7
// in portrait, so keep tall things out of that ring (inside 6.2 or beyond 12.5).
export const PLAY_DISTANCE = .7;

/** The authored pose with the camera moved along its view line toward the target. */
export function playPose({ position = STORY_SCENE.position, target = STORY_SCENE.target } = {}) {
  return Object.freeze({
    position: Object.freeze(position.map((v, i) => target[i] + (v - target[i]) * PLAY_DISTANCE)),
    target: Object.freeze([...target]),
  });
}

/**
 * `orbitGround` for a large thing that stands in the ring (a ship): the camera stays on
 * the near side of a line `distance` from the center, square to the direction `angle`
 * (from +Z), and comes closer there instead of passing through the thing.
 */
export function stayBefore(angle, distance) {
  const nx = Math.sin(angle), nz = Math.cos(angle);
  return (x, z) => (x * nx + z * nz > distance ? 50 : -50);
}
