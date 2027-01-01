// The film of scene 7 (docs/WATCH.md): Jack hops over the clouds, the giant sinks into one
// and cannot get out, a wisp makes him sneeze, and the sneeze throws Jack up by the
// beanstalk. cloud-run-scene.js plays its steps in these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const RUN_FILM = Object.freeze({ door: 0, hop: 6.5, on: 12.5, follow: 19, wait: 26, stuck: 32, pull: 38, plea: 44, tickle: 50.5, sneeze: 56.5, bounce: 62.5, home: 69, end: 76 });
const F = RUN_FILM;

export function createRunFilm({ at, start }) {
  const shots = [
    { at: F.door, look: [6.5, 4.5, -7.4], angle: .9, distance: 6.4, height: 1.6 },
    { at: F.hop, look: [8.1, 4.4, -5.4], angle: .75, distance: 6.8, height: 1.5 },
    { at: F.on, look: [7.4, 4.4, -1.7], angle: .6, distance: 8, height: 1.8 },
    { at: F.follow, look: [7.5, 5, -3.9], angle: .35, distance: 9.5, height: 1.7 },
    { at: F.wait, look: [5.5, 4.9, .4], angle: .5, distance: 9.4, height: 1.7 },
    { at: F.stuck, look: [5.8, 4.7, .9], angle: .3, distance: 7.2, height: 1.3 },
    { at: F.pull, look: [5.6, 4.1, 1.2], angle: .1, distance: 5.6, height: 1.4 },
    { at: F.plea, look: [5, 5.1, 1.4], angle: -.35, distance: 6.4, height: 1 },
    { at: F.tickle, look: [5.4, 5.6, 1.3], angle: -.6, distance: 4.4, height: .6 },
    { at: F.sneeze, look: [4.8, 5.1, 1.6], angle: -.25, distance: 7.4, height: 1 },
    { at: F.bounce, look: [-.2, 4.6, 4.3], angle: .4, distance: 5.8, height: 1.1 },
    { at: F.home, look: [1.9, 4.4, 2.8], angle: .3, distance: 10, height: 2 },
  ];
  return createFilm({ drift: .2, duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), act: at, start });
}
