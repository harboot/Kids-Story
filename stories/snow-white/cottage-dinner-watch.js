// The film of scene 6 (docs/WATCH.md): the dwarfs come home, find Snow White asleep, ask her to
// stay, and the evening ends with soup, music and a warning she will soon need.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const DINNER_FILM = Object.freeze({ home: 0, swept: 7, found: 13.5, wake: 20.5, tell: 27.5, stay: 34.5, soup: 41.5, music: 48, dance: 55, warn: 62, friends: 69, end: 77 });
const F = DINNER_FILM;
/** What happens when. */
export const DINNER_STEPS = Object.freeze({
  wonder: [F.swept + .6, F.found - .4], ask: [F.swept + 1, F.swept + 4], peep: [F.found + .5, F.wake - .4], fright: [F.wake - 1, F.wake + 2.6], calm: [F.wake + 2.6, F.tell + .6], hello: [F.wake + 1.4, F.wake + 5.4], tell: [F.tell + .8, F.tell + 5.4], invite: [F.stay + .6, F.stay + 3.8], cheer: [F.stay + 3.4, F.stay + 6.2], thanks: [F.stay + 4, F.stay + 6],
  serve: [F.soup + .8, F.soup + 4.6], clap: [F.music + .8, F.music + 5.8], dance: [F.dance + .2, F.dance + 6.2], warn: [F.warn + .5, F.warn + 4.4], nod: [F.warn + 4, F.warn + 6.2], wave: [F.friends + 1, F.friends + 6],
});

export function createCottageDinnerFilm({ start, reset, act }) {
  const shots = [
    { at: F.home, look: [-.1, 1, 2.1], angle: 2.92, distance: 4.9, height: 1.1 },
    { at: F.swept, look: [-.35, .95, 1.1], angle: .12, distance: 5.4, height: 1.3 },
    { at: F.found, look: [-1.75, 1, -.1], angle: .42, distance: 5.6, height: 2.1 },
    { at: F.wake, look: [-.25, 1.3, -.4], angle: .1, distance: 5.5, height: 1.5 },
    { at: F.tell, look: [-.35, 1.65, -.9], angle: -.2, distance: 3.6, height: .5 },
    { at: F.stay, look: [0, 1.25, -.5], angle: -.3, distance: 5.3, height: 1.2 },
    { at: F.soup, look: [1.95, 1.15, -.1], angle: -.25, distance: 5.2, height: 1.6 },
    { at: F.music, look: [-1.6, 1, 1.9], angle: .12, distance: 4.9, height: .9 },
    { at: F.dance, look: [-.95, 1.25, 1.8], angle: -.15, distance: 5.2, height: .9 },
    { at: F.warn, look: [-.45, 1.3, -.2], angle: .15, distance: 4.8, height: .9 },
    { at: F.friends, look: [0, 1.2, 1.7], angle: .05, distance: 7.8, height: 1.5 },
  ];
  return createFilm({ duration: F.end, shots, drift: .17, captionTimes: Object.values(F).slice(0, -1), start, reset, act });
}
