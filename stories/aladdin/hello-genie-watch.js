// The film of scene 4 (docs/WATCH.md): the door falls shut, Aladdin rubs the lamp, and the
// genie bursts out of it. hello-genie-scene.js plays its steps in these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const GENIE_FILM = Object.freeze({ run: 0, shut: 6.5, alone: 14, rub: 21, rattle: 28.5, burst: 35.5, smile: 43.5, hello: 51, wish: 58.5, fly: 66, end: 75 });
const F = GENIE_FILM;

export function createHelloGenieFilm({ at, start }) {
  const shots = [
    { at: F.run, look: [.3, 1.5, 2.8], angle: -2.55, distance: 4.9, height: .5 },
    { at: F.shut, look: [.3, 2.1, -11.2], angle: -.25, distance: 6.6, height: .7 },
    { at: F.alone, look: [0, 1.05, .05], angle: -.28, distance: 3.9, height: .6 },
    { at: F.rub, look: [0, 1.35, .1], angle: .25, distance: 3.2, height: .35 },
    { at: F.rattle, look: [.7, 1, -.2], angle: -.12, distance: 4.2, height: .6 },
    { at: F.burst, look: [1, 2.3, -.9], angle: -.2, distance: 6.5, height: .1 },
    { at: F.smile, look: [1.3, 2.75, -1.3], angle: -.4, distance: 5.6, height: -.45 },
    { at: F.hello, look: [.95, 2.4, -.7], angle: .1, distance: 6, height: 0 },
    { at: F.wish, look: [.85, 2.15, -.5], angle: .28, distance: 5.6, height: .1 },
    { at: F.fly, look: [.75, 2.8, -.6], angle: -.12, distance: 6.8, height: -.3 },
  ];
  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), act: at, start });
}
