// The film of scene 6 (docs/WATCH.md): down the stairs, a bow, a hand, and a waltz that
// nobody wants to end. ball-scene.js acts in these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const BALL_FILM = Object.freeze({ top: 0, down: 6.5, who: 14, meet: 20, ask: 26, yes: 32.5, waltz: 39, sisters: 46.5, mice: 53, all: 59, clock: 67, end: 76 });
const F = BALL_FILM;
/** What happens when. */
export const BALL_STEPS = Object.freeze({
  down: [F.down + .2, F.who - .2], hush: [F.top, F.ask], meet: [F.meet + .6, F.ask - .6], bow: [F.ask + 1, F.ask + 4.2], curtsy: [F.yes + .3, F.yes + 2.6], take: [F.yes + 3.2, F.yes + 4.4],
  dance: [F.waltz - .6, F.end - 3.2], petals: [F.all + .6, F.clock + 3], thanks: [F.end - 2.9, F.end - .7], settle: F.end,
});

export function createBallFilm({ resetPose, render }) {
  const shots = [
    { at: F.top, look: [0, 3.7, -13], angle: .2, distance: 4.4, height: .5 },
    { at: F.down, look: [0, 2.1, -8.8], angle: .32, distance: 6, height: 1.1 },
    { at: F.who, look: [4.05, 1.85, -7.3], angle: -.42, distance: 4.4, height: .4 },
    { at: F.meet, look: [1, 1.3, -5.9], angle: .25, distance: 4.9, height: .9 },
    { at: F.ask, look: [0, 1.25, -5.7], angle: 1.62, distance: 3.9, height: .6 },
    { at: F.yes, look: [0, 1.45, -5.7], angle: .95, distance: 3.6, height: .5 },
    { at: F.waltz, look: [.1, 1.35, -3.2], angle: .1, distance: 5.7, height: 1.3 },
    { at: F.sisters, look: [-4.65, 1.35, -3.6], angle: .45, distance: 4.7, height: .5 },
    { at: F.mice, look: [-7.9, .55, 2.7], angle: 1.45, distance: 3.2, height: 1.2 },
    { at: F.all, look: [.1, 1.7, -.8], angle: -.25, distance: 6.3, height: 1.8 },
    { at: F.clock, look: [.3, 2.5, -1.2], angle: .08, distance: 5.3, height: -.6 },
  ];
  return createFilm({ duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), drift: .17, start: resetPose, act: render });
}
