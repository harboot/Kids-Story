// The film of scene 1 (docs/WATCH.md): who Snow White is, her morning walk past the palace
// staff, the bluebird on her hand, the two rabbits, a twirl, and the Queen on her balcony.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const GARDEN_FILM = Object.freeze({ castle: 0, name: 7, meet: 14, walk: 20, staff: 27, bird: 34, song: 41, rabbits: 47.5, kneel: 54, dance: 61, queen: 68, end: 76 });
const F = GARDEN_FILM;
/** What happens when. */
export const GARDEN_STEPS = Object.freeze({
  wave: [F.meet + .8, F.meet + 4], stroll: [F.walk, F.staff - .6], greet: [F.staff + .8, F.staff + 3.6], answer: [F.staff + 2, F.staff + 6], reach: [F.bird + .6, F.rabbits - .5], fly: [F.bird + 1.6, F.bird + 4], leave: [F.song + 4.9, F.rabbits + .6],
  come: F.rabbits - 1.5, kneel: [F.kneel + .5, F.dance - .7], up: [F.kneel + 2, F.dance], dance: [F.dance + .5, F.queen - .2], twirl: [F.dance + 1.3, F.dance + 4.9],
});

export function createRoyalGardenFilm({ start, reset, act }) {
  const shots = [
    { at: F.castle, look: [0, 10, -32], angle: .06, distance: 39, height: 3, drift: .1, push: .07 },
    { at: F.name, look: [0, 1.95, 0], angle: .32, distance: 2.9, height: .2, drift: .3, push: .05 },
    { at: F.meet, look: [0, 1.35, 0], angle: -.12, distance: 5.2, height: .7 },
    { at: F.walk, look: [0, 1.25, -2.6], angle: .3, distance: 6.4, height: 1.2 },
    { at: F.staff, look: [-.3, 1.25, 2.1], angle: .72, distance: 6.6, height: 1.3 },
    { at: F.bird, look: [-.45, 1.65, .2], angle: -.3, distance: 4.5, height: .7 },
    { at: F.song, look: [-.3, 1.85, .35], angle: -.08, distance: 3.1, height: .3 },
    { at: F.rabbits, look: [.75, .9, .7], angle: -.22, distance: 5.4, height: 1.3 },
    { at: F.kneel, look: [.6, .95, .7], angle: -.5, distance: 4, height: .9 },
    { at: F.dance, look: [0, 1.2, .1], angle: .2, distance: 6.8, height: 2.1 },
    { at: F.queen, look: [0, 10.5, -31.4], angle: 0, distance: 6.6, height: 1.05, drift: .05, push: .1 },
  ];
  return createFilm({ duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), drift: .18, start, reset, act });
}
