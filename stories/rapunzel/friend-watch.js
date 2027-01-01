// The film of scene 5 (docs/WATCH.md): the prince climbs in, Rapunzel is startled, he is
// kind, they talk, she longs to see the world, he brings silk, and night after night she
// weaves a ladder. The acting is in friend-scene.js (FRIEND_STEPS), in the film's own seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each shot starts (seconds). At `wish`, `silk`, `weave`, `nights` and `ladder` people have changed place in the dark. */
export const FRIEND_FILM = Object.freeze({ enter: 0, surprise: 7, bow: 13, smile: 19, wish: 25.5, silk: 32, idea: 38.5, weave: 45, nights: 51.5, grow: 58, ladder: 64, end: 71 });
const F = FRIEND_FILM;

export function createFriendFilm({ at, start }) {
  const shots = [
    { at: F.enter, look: [.05, 1.45, -3.3], angle: .3, distance: 2.7, height: .25, push: .1 },
    { at: F.surprise, look: [-1.95, 1.52, -.77], angle: 2.3, distance: 1.7, height: .05, push: .1 },
    { at: F.bow, look: [.3, 1.35, -2.6], angle: -.5, distance: 2.1, height: .2, drift: .12 },
    { at: F.smile, look: [-1.95, 1.55, -.77], angle: 2.6, distance: 1.6, height: .04, push: .12 },
    { at: F.wish, look: [.1, 1.5, -2.95], angle: -.6, distance: 2.5, height: .22, drift: .12 },
    { at: F.silk, look: [-1.6, 1.32, -1.15], angle: .72, distance: 2.5, height: .15, push: .12 },
    { at: F.idea, look: [-1.85, 1.45, -.85], angle: 2.8, distance: 1.6, height: .08 },
    { at: F.weave, look: [1.15, 1.45, -3.3], angle: .95, distance: 1.7, height: .2, drift: .14 },
    { at: F.nights, look: [.1, 1.85, -4], angle: .12, distance: 2.5, height: -.15, drift: .08 },
    { at: F.grow, look: [1.2, 1.3, -3.45], angle: -.28, distance: 2.3, height: .35, drift: .14 },
    { at: F.ladder, look: [.95, 1.4, -3.1], angle: .85, distance: 2.2, height: .3, push: .1 },
  ];
  return createFilm({ drift: .14, duration: F.end, shots, act: t => { at(t); }, start, captionTimes: shots.map(shot => shot.at) });
}
