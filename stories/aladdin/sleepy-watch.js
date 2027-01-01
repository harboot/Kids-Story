// The film of scene 9 (docs/WATCH.md): on tiptoe to the sleeping magician, and the lamp comes
// back. sleepy-scene.js plays its steps in these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const SLEEPY_FILM = Object.freeze({ sleep: 0, tiptoe: 7, closer: 14, snort: 21.5, still: 28.5, take: 36, owl: 44, rub: 51, thanks: 59, tuck: 66.5, end: 74.5 });
const F = SLEEPY_FILM;

export function createSleepyFilm({ at, start }) {
  const shots = [
    { at: F.sleep, look: [1.3, 1.9, -2], angle: -.28, distance: 6.6, height: 1.1 },
    { at: F.tiptoe, look: [-2.9, 1.25, 3.5], angle: -.9, distance: 5.2, height: 1 },
    { at: F.closer, look: [-.1, 1.35, .5], angle: .14, distance: 5.4, height: 1.1 },
    { at: F.snort, look: [1.6, 1.35, -1.1], angle: -.34, distance: 4.3, height: .9 },
    { at: F.still, look: [.35, 1.4, -.1], angle: .12, distance: 5, height: .8 },
    { at: F.take, look: [1.15, 1.25, -.7], angle: -.2, distance: 4.5, height: .95 },
    { at: F.owl, look: [0, 2.8, -10.4], angle: .14, distance: 3.9, height: .25 },
    { at: F.rub, look: [-.2, 2, -.8], angle: -.04, distance: 6.2, height: .6 },
    { at: F.thanks, look: [-.6, 2.2, -1.2], angle: .14, distance: 6, height: .4 },
    { at: F.tuck, look: [.45, 1.8, -1.4], angle: -.2, distance: 6.5, height: .8 },
  ];
  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), act: at, start });
}
