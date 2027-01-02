// The film of scene 10 (docs/WATCH.md): home in the royal garden, a flower from every friend, the
// spell fades, she wakes and thanks them, and everybody dances under petals and fireworks.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const CELEBRATION_FILM = Object.freeze({ home: 0, flowers: 6.5, wish: 14, fade: 20.5, wake: 27, thanks: 34.5, castle: 41.5, ask: 47.5, dance: 54, ever: 61, end: 71 });
const F = CELEBRATION_FILM;
/** What happens when. */
export const CELEBRATION_STEPS = Object.freeze({
  gather: [.2, 3.6], flowers: [F.flowers + .8, F.wish - .8], kneel: [F.wish - 1, F.fade + 2], heart: [F.wish + .4, F.fade + 1], whisper: [F.wish + 1.2, F.wish + 4.6], magic: [F.wish + 4, F.wake + 2.6], awe: [F.fade + 2.4, F.wake + .6],
  open: [F.wake + .4, F.wake + 2.8], rise: [F.wake + 1.5, F.wake + 5.4], help: [F.wake + 1.4, F.wake + 5.6], joy: [F.wake + 3.6, F.thanks - .2], run: [F.thanks + .1, F.thanks + 1.9], hug: [F.thanks + 1, F.thanks + 5], thank: [F.thanks + 1.4, F.thanks + 4.4], cheer: [F.thanks + 3, F.castle - .2],
  walk: [F.ask + .05, F.ask + 2.2], bow: [F.ask + 2.3, F.ask + 3.9], curtsy: [F.ask + 3.8, F.ask + 5.8], dance: [F.dance + .1, F.end + 2], wave: [F.ever + 4.4, F.ever + 8.4],
});

export function createHappilyEverAfterFilm({ start, reset, act }) {
  const shots = [
    { at: F.home, look: [-.3, .95, -1.8], angle: .1, distance: 6.4, height: 2.1 },
    { at: F.flowers, look: [-.4, .8, -1.9], angle: -.22, distance: 4.9, height: 1.7 },
    { at: F.wish, look: [-.1, 1, -1.5], angle: -.45, distance: 4.3, height: .9 },
    { at: F.fade, look: [-.45, .9, -2], angle: .12, distance: 4.6, height: 1.6 },
    { at: F.wake, look: [.1, 1.2, -1.9], angle: -.36, distance: 5.1, height: 1 },
    { at: F.thanks, look: [.15, 1.15, -.1], angle: -.22, distance: 4.9, height: .8 },
    { at: F.castle, look: [0, 9, -27], angle: .07, distance: 25, height: -1 },
    { at: F.ask, look: [.1, 1.3, 0], angle: .16, distance: 4.5, height: 1.25 },
    { at: F.dance, look: [.1, 1.1, 0], angle: -.2, distance: 6.2, height: 1.9 },
    { at: F.ever, look: [.1, 1.7, -.4], angle: .08, distance: 8.2, height: 1.7 },
  ];
  return createFilm({ duration: F.end, shots, drift: .18, captionTimes: Object.values(F).slice(0, -1), start, reset, act });
}
