// The film of scene 9 (docs/WATCH.md): the dwarfs build the glass bed and keep watch, day and
// night, until the prince comes, asks who she is and offers his help. Sad, never frightening.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const SLEEPING_FILM = Object.freeze({ find: 0, glass: 7, night: 13.5, visit: 20, arrive: 26.5, ask: 33, answer: 39.5, bow: 46, garden: 52.5, hope: 60, end: 69 });
const F = SLEEPING_FILM;
/** What happens when. */
export const SLEEPING_STEPS = Object.freeze({
  gather: [.2, 3.2], call: [1.8, 4.8], sad: [3.4, F.visit + 1], shine: [F.glass + .6, F.night - .6], hearts: [F.glass + 2.6, F.night - .4], doze: [F.night + .8, F.visit - .4], hop: F.visit - .2, nuzzle: [F.visit + 2.6, F.arrive - .2],
  come: [F.arrive - .1, F.ask - .6], stop: [F.ask - .05, F.ask + 2.6], wonder: [F.ask + 2.6, F.ask + 5.6], oak: [F.ask + .8, F.answer - .6], tell: [F.answer + .4, F.answer + 5.4], moved: [F.answer + 2.6, F.bow - .3], face: F.bow - .2, bow: [F.bow + .8, F.bow + 3.2], offer: [F.bow + 2.8, F.garden - .4],
  talk: [F.garden + .4, F.garden + 4.4], point: [F.garden + .8, F.garden + 4.6], nod: [F.garden + 4.2, F.garden + 6.4], hope: [F.garden + 2.6, F.garden + 5.6], cheer: [F.hope + .8, F.hope + 4.4], promise: [F.hope + 3.6, F.end + 1],
});

export function createSleepingPrincessFilm({ start, reset, act }) {
  const shots = [
    { at: F.find, look: [-.3, 1.1, 0], angle: -.17, distance: 5.8, height: 1.9 },
    { at: F.glass, look: [0, 1.2, 0], angle: .35, distance: 5.9, height: 1.8 },
    { at: F.night, look: [-.1, 1, -.5], angle: -.28, distance: 4.9, height: 3.3 },
    { at: F.visit, look: [-1.1, .9, 1], angle: -.35, distance: 5.2, height: 1.4 },
    { at: F.arrive, look: [3.3, 1.15, 4.1], angle: -1.35, distance: 5.2, height: 1.2 },
    { at: F.ask, look: [1.2, 1.4, 1.7], angle: -1.1, distance: 4.3, height: .6 },
    { at: F.answer, look: [.95, 1.2, 2.3], angle: .08, distance: 4.1, height: .7 },
    { at: F.bow, look: [1.1, 1.2, 1.7], angle: -.5, distance: 4.6, height: .8 },
    { at: F.garden, look: [1.1, 1.35, 2.1], angle: .3, distance: 4.3, height: .6 },
    { at: F.hope, look: [.05, 1.1, .3], angle: -.3, distance: 7.3, height: 2.9 },
  ];
  return createFilm({ duration: F.end, shots, drift: .18, captionTimes: Object.values(F).slice(0, -1), start, reset, act });
}
