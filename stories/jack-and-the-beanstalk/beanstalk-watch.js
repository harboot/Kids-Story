// The film of scene 3 (docs/WATCH.md): Jack comes home with the beans, Mother is upset and
// tosses them out, the beans glow in the night, and in the morning the stalk stands in the
// clouds. beanstalk-scene.js plays its steps in these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const GROWTH_FILM = Object.freeze({ home: 0, beans: 6, upset: 12, take: 19, toss: 25, plop: 31.5, night: 37.5, glow: 44, crack: 50, grow: 56, tall: 62.5, morning: 69, end: 77 });
const F = GROWTH_FILM;

export function createGrowthFilm({ at, start }) {
  const shots = [
    { at: F.home, look: [.1, 1.1, .9], angle: -.15, distance: 5.6, height: 1.7 },
    { at: F.beans, look: [-.25, 1.05, .5], angle: .1, distance: 2.7, height: .9 },
    { at: F.upset, look: [-.4, 1.2, .4], angle: .3, distance: 3.2, height: .7 },
    { at: F.take, look: [-.3, 1.05, .4], angle: .48, distance: 3, height: .8 },
    { at: F.toss, look: [.4, 1.15, -.6], angle: .5, distance: 5, height: 1.2 },
    { at: F.plop, look: [2.25, .4, -1.8], angle: .2, distance: 2.9, height: 1.3 },
    { at: F.night, look: [.3, 2.6, -1.8], angle: .1, distance: 9.4, height: -.4 },
    { at: F.glow, look: [2.25, .3, -1.8], angle: -.05, distance: 3.3, height: 1.25 },
    { at: F.crack, look: [2.25, .45, -1.8], angle: .02, distance: 2.7, height: 1.2 },
    { at: F.grow, look: [1.9, 2.5, -1.8], angle: .25, distance: 8.2, height: -.1 },
    { at: F.tall, look: [1.6, 7.2, -1.6], angle: .15, distance: 12, height: -2 },
    { at: F.morning, look: [.9, 1.45, -1], angle: .42, distance: 5.2, height: .9 },
  ];
  return createFilm({ drift: .2, duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), act: at, start });
}
