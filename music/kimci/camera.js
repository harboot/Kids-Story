// The camera at a second of the song. It always glides slowly and never cuts inside a part.
import { smooth, span } from '../../core/story-timeline.js';
import { beat } from './song.js';

// Each key: look-at height, the half width and half height that must fit, the turn round her and the pitch.
const KEYS = [
  { at: 17, y: 1.42, half: [1.45, 1.72], yaw: -.2, pitch: .02 },
  { at: 26, y: 1.45, half: [1.4, 1.72], yaw: -.04, pitch: .03 },
  { at: 32, y: 1.45, half: [1.36, 1.7], yaw: .03, pitch: .03 },
  { at: 36.5, y: 1.47, half: [1.1, 1.68], yaw: .1, pitch: .02 },
  { at: 42, y: 1.5, half: [.82, 1.28], yaw: .17, pitch: .03 },
].map(key => ({ ...key, at: beat(key.at) }));
export const FOV = { landscape: 32, portrait: 46 };

/** { fov, position, target } for a screen of this shape; `calm` keeps one still, whole view. */
export function cameraAt(t, aspect, { calm = false } = {}) {
  const fov = aspect >= 1 ? FOV.landscape : FOV.portrait, high = Math.tan(fov * Math.PI / 360);
  let i = 0;
  while (i < KEYS.length - 2 && t >= KEYS[i + 1].at) i++;
  const a = calm ? KEYS[2] : KEYS[i], b = calm ? KEYS[2] : KEYS[i + 1], raw = calm ? 0 : Math.max(0, Math.min(1, span(t, [a.at, b.at])));
  const u = raw * .5 + smooth(raw) * .5, mix = (p, q) => p + (q - p) * u; // never quite stops at a key
  const fit = key => Math.max(key.half[1] / high, key.half[0] / (high * aspect));
  const distance = mix(fit(a), fit(b)), yaw = mix(a.yaw, b.yaw), pitch = mix(a.pitch, b.pitch), y = mix(a.y, b.y);
  return { fov, position: [Math.sin(yaw) * Math.cos(pitch) * distance, y + Math.sin(pitch) * distance, Math.cos(yaw) * Math.cos(pitch) * distance], target: [0, y, 0] };
}
