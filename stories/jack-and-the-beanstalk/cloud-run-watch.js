// The film of scene 7 (docs/WATCH.md): Jack hops over the clouds, the giant sinks into
// one, sneezes, and Jack bounces for joy by the beanstalk. cloud-run-scene.js plays the
// story's own steps; the film says how fast and adds the sneeze and the bounces.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const RUN_FILM = Object.freeze({ door: 0, hop: 8, follow: 17, wait: 26, stuck: 34, plea: 42, sneeze: 50, bounce: 59, home: 68, end: 76 });
const F = RUN_FILM;
/** [film seconds, story seconds]. */
export const RUN_FILM_MAP = Object.freeze([[0, 0], [8, 1.8], [17, 4.3], [26, 7], [34, 9.2], [42, 11], [50, 13.4], [76, 13.4]]);
export const runStoryAt = timeMap(RUN_FILM_MAP);

export function createRunFilm({ at, start, sneeze, bounce }) {
  const shots = [
    { at: F.door, look: [6.7, 4.7, -7.3], angle: 0.9, distance: 7.2, height: 1.7 },
    { at: F.hop, look: [7.9, 4.3, -4], angle: 0.8, distance: 9.5, height: 1.9 },
    { at: F.follow, look: [6.8, 4.4, -1.2], angle: 0.7, distance: 12, height: 2.6 },
    { at: F.wait, look: [4.6, 4.5, 1.2], angle: 0.55, distance: 9, height: 1.9 },
    { at: F.stuck, look: [5.4, 4.6, 1.1], angle: 0.35, distance: 7.4, height: 1.3 },
    { at: F.plea, look: [5.1, 5, 1.2], angle: 0.3, distance: 8, height: 1.1 },
    { at: F.sneeze, look: [5, 5, 1.4], angle: 0.1, distance: 7.6, height: 1.3 },
    { at: F.bounce, look: [0, 4.3, 4.2], angle: 0.35, distance: 5.8, height: 1.3 },
    { at: F.home, look: [2.2, 4.4, 2.4], angle: 0.3, distance: 10, height: 2.2 },
  ];
  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: [F.door, F.hop, F.follow, F.wait, F.stuck, F.plea, F.sneeze, F.bounce, F.home], act: (t, passed) => { at(t); if (passed(F.sneeze)) sneeze(); if (passed(F.bounce + .5) || passed(F.bounce + 4)) bounce(); }, start });
}
