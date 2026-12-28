// The film of scene 3 (docs/WATCH.md): the prince rides over the old bridge, hears a
// song, and turns his horse toward it. song-scene.js plays the story's own steps; the
// film says how fast.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const SONG_FILM = Object.freeze({ forest: 0, bridge: 9, listen: 19, notes: 28, tower: 37, smile: 46, turn: 54, leave: 63, end: 72 });
const F = SONG_FILM;
/** [film seconds, story seconds]. */
export const SONG_FILM_MAP = Object.freeze([[0, 0], [9, 2.2], [19, 4.6], [28, 5.8], [46, 7.8], [54, 9], [63, 10.6], [72, 12]]);
export const songStoryAt = timeMap(SONG_FILM_MAP);

export function createSongFilm({ at, start }) {
  const shots = [
    { at: F.forest, look: [0, 2.1, -6], angle: .35, distance: 4.4, height: 1.6 },
    { at: F.bridge, look: [0, 1.7, -2], angle: 1.25, distance: 5.4, height: 0.6 },
    { at: F.listen, look: [0, 2.35, 1.4], angle: .95, distance: 2.6, height: 0.1 },
    { at: F.notes, look: [.3, 2.6, 1.5], angle: .65, distance: 3.6, height: .8 },
    { at: F.tower, look: [.9, 2.5, 1.1], angle: -1.15, distance: 3.4, height: 0.3 },
    { at: F.smile, look: [.05, 2.35, 1.4], angle: 1.1, distance: 2.4, height: 0.1 },
    { at: F.turn, look: [1.4, 2.2, 1.5], angle: -1.45, distance: 4, height: 0.5 },
    { at: F.leave, look: [1.6, 2.2, 1.6], angle: -.8, distance: 5, height: 0.7 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.forest, F.bridge, F.listen, F.notes, F.tower, F.smile, F.turn, F.leave] });
}
