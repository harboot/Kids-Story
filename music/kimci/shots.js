// Where each moment is filmed (user, 2027-01-01: not always from the same place): eight spots in
// the one clearing, each with its own direction. Cuts fall on the song's phrases; inside a shot the
// camera only glides. A shot's space has its spot at 0, the viewer at +z and his right at +x.
import { smooth } from '../../core/story-timeline.js';
import { AIR } from './dance.js';
import { CLIP, FILM, beat, beatAt } from './song.js';

export const GIANT = [3.4, -2.6];
/** [x, z, the direction toward the camera] */
export const SPOTS = {
  hide: [-3.2, -5, -2.6], bloom: [1.9, .4, 0], moss: [-1.6, .2, -2.2], glade: [-2.2, -2.2, -.9],
  east: [-.4, 2.2, 1.35], back: [0, -3.6, 3], front: [-3.4, 2.4, .55], giant: [...GIANT, .9],
};
// [first beat, name, spot, from, to]; a view is [look-at height, half width, half height, turn, pitch].
// A shot marked true goes on from the one before it without a cut.
export const SHOTS = [
  [beatAt(FILM.from), 'float', 'giant', [10.3, 1.5, 2.1, .3, -.06], [7.95, 1.35, 1.95, .1, -.02]],
  [beatAt(AIR.cut), 'land', 'hide', [4.1, 1.45, 2, -.42, .03], [1.12, 1, 1.4, -.3, .03]],
  [beatAt(CLIP.from), 'hide', 'hide', [1.12, 1, 1.4, -.3, .03], [1.35, 1, 1.45, .05, .05], true],
  [6.3, 'invite', 'bloom', [1.35, 1.05, 1.75, .22, .03], [1.45, .95, 1.5, .08, .03]],
  [13.3, 'come', 'east', [1.66, .76, 1.3, -.2, .02], [1.7, .72, 1.24, -.1, .03]],
  [17.5, 'chorus', 'front', [1.32, 1.3, 1.85, -.2, .04], [1.35, 1.2, 1.75, .08, .05]],
  [25.7, 'jumps', 'moss', [1.34, 1.4, 1.85, .16, .01], [1.34, 1.36, 1.8, -.06, .02]],
  [32.3, 'listen', 'glade', [1.5, .88, 1.6, .12, .04], [1.5, .98, 1.72, -.04, .03]],
  [36.8, 'heart', 'bloom', [1.5, .85, 1.3, -.22, .03], [1.52, .76, 1.18, -.05, .04]],
  [41.4, 'run', 'giant', [1.42, 2.2, 2.25, -.04, .07], [1.42, 2.2, 2.25, .11, .06]],
  [45.75, 'spin', 'back', [1.35, 1.1, 1.8, .2, .16], [1.35, 1.05, 1.7, -.05, .1]],
  [49.6, 'clap', 'east', [1.38, 1.02, 1.7, .25, .03], [1.42, .92, 1.5, .1, .03]],
  [55.6, 'prok', 'moss', [1.52, .8, 1.25, -.12, .03], [1.54, .76, 1.22, -.06, .03]],
  [58.55, 'smile', 'glade', [1.66, .7, 1.12, .24, .02], [1.68, .6, 1.02, .08, .03]],
  [65.5, 'chorus again', 'back', [1.4, 1.7, 2.15, -.25, .2], [1.35, 1.35, 1.9, .05, .1]],
  [73.7, 'jumps again', 'bloom', [1.36, 1.5, 1.95, -.16, .08], [1.36, 1.45, 1.9, .06, .06]],
  [80.3, 'listen again', 'front', [1.5, 1.02, 1.72, .2, .02], [1.5, .98, 1.72, .05, .02]],
  [84.8, 'heart again', 'moss', [1.48, .92, 1.38, .2, .05], [1.52, .78, 1.2, .02, .04]],
  [89.5, 'once more', 'east', [1.45, .9, 1.45, -.1, .02], [1.45, .95, 1.5, .08, .03]],
  [94.5, 'goodbye', 'bloom', [1.45, .95, 1.5, .1, .03], [1.9, 1.85, 2.8, -.1, .12]],
  [beatAt(CLIP.to), 'take off', 'bloom', [1.9, 1.85, 2.8, -.1, .12], [3.3, 1.9, 3, -.02, .04], true],
  [beatAt(AIR.sky), 'away', 'front', [7.55, 1.35, 2.05, -.18, -.02], [10, 1.2, 1.9, .06, .02]],
].map(([at, name, spot, from, to, flows = false], i, all) => Object.freeze({ at: beat(at), since: beat(flows ? all[i - 1][0] : at), end: all[i + 1] ? beat(all[i + 1][0]) : FILM.to, name, spot, from, to, flows }));

export const shotAt = t => SHOTS.reduce((found, shot) => (t >= shot.at ? shot : found), SHOTS[0]);
export const FOV = { landscape: 32, portrait: 46 };

/** A point of the shot's space in the world. */
export function toWorld(spot, x, y, z) {
  const [sx, sz, turn] = SPOTS[spot], c = Math.cos(turn), s = Math.sin(turn);
  return [sx + x * c + z * s, y, sz - x * s + z * c];
}

/** { fov, position, target } for a screen of this shape; `calm` holds each shot still. */
export function cameraAt(t, aspect, { calm = false, shot = shotAt(t) } = {}) {
  const fov = aspect >= 1 ? FOV.landscape : FOV.portrait, high = Math.tan(fov * Math.PI / 360);
  // Past its end, while it fades out, a shot glides on.
  const raw = calm ? .5 : Math.max(0, (t - shot.at) / (shot.end - shot.at)), u = raw * .6 + smooth(raw) * .4;
  const fit = ([, w, h]) => Math.max(h / high, w / (high * aspect)), mix = k => shot.from[k] + (shot.to[k] - shot.from[k]) * u;
  const far = fit(shot.from) + (fit(shot.to) - fit(shot.from)) * u, y = mix(0), turn = mix(3), pitch = mix(4);
  return { fov, position: toWorld(shot.spot, Math.sin(turn) * Math.cos(pitch) * far, y + Math.sin(pitch) * far, Math.cos(turn) * Math.cos(pitch) * far), target: toWorld(shot.spot, 0, y, 0) };
}

/** Whether something tall, `wide` around (x, z), would stand in the way of a shot. */
export function inTheWay(x, z, wide = 0) {
  if (Math.hypot(x - GIANT[0], z - GIANT[1]) < 2.5 + wide) return true;
  return Object.values(SPOTS).some(([sx, sz, turn]) => [-.22, 0, .22].some(off => {
    const c = Math.cos(turn + off), s = Math.sin(turn + off), dx = x - sx, dz = z - sz, across = dx * c - dz * s, near = dx * s + dz * c;
    return near > -.75 - wide * .6 && near < 12 && Math.abs(across) < 1.3 * Math.max(.12, 1 - near / 9) + .15 + wide;
  }));
}
