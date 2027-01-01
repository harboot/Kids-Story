// The film of scene 3 (docs/WATCH.md): the prince rides over the old bridge, stops, hears
// a song drift through the trees, finds the far tower it comes from, and rides toward it.
// The acting is in song-scene.js (SONG_STEPS), in the film's own seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each shot starts (seconds). */
export const SONG_FILM = Object.freeze({ forest: 0, bridge: 6.5, stop: 13, notes: 19, horse: 25.5, shoulder: 31, tower: 37, smile: 43.5, turn: 50, leave: 56.5, end: 66 });
const F = SONG_FILM;

export function createSongFilm({ at, start }) {
  const shots = [
    { at: F.forest, look: [0, 1.75, -6.6], angle: .42, distance: 5.2, height: .9, push: .1 },
    { at: F.bridge, look: [0, 1.5, -.1], angle: .9, distance: 5, height: .5, push: .1, drift: .12 },
    { at: F.stop, look: [0, 2.3, 1.45], angle: .55, distance: 2.5, height: .15, push: .16 },
    { at: F.notes, look: [.7, 2.35, 1.1], angle: -.55, distance: 4.3, height: .5, drift: .12 },
    { at: F.horse, look: [0, 1.95, 2.5], angle: .8, distance: 2.1, height: -.1, drift: .1 },
    { at: F.shoulder, look: [2, 2.5, .75], angle: -1.3, distance: 4.1, height: .8, push: .12, drift: .08 },
    { at: F.tower, look: [29, 9, -8.2], angle: -1.27, distance: 13, height: -1.3, push: .2, drift: .06 },
    { at: F.smile, look: [.05, 2.35, 1.45], angle: .95, distance: 2.2, height: .05, push: .14, drift: .1 },
    { at: F.turn, look: [.8, 1.75, 1.6], angle: .3, distance: 5, height: .75 },
    { at: F.leave, look: [4.6, 1.9, 2.3], angle: -1.28, distance: 5.4, height: 1, push: -.12, drift: .1 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start, captionTimes: shots.map(shot => shot.at) });
}
