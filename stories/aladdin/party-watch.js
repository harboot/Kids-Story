// The film of scene 10 (docs/WATCH.md): a party by the water, one little lantern, and then
// hundreds. party-scene.js plays its steps in these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const PARTY_FILM = Object.freeze({ party: 0, friends: 7.5, cake: 15, light: 22, lift: 29.5, fly: 36.5, hundreds: 44, sleeper: 52, fireworks: 59, happy: 67, end: 76 });
const F = PARTY_FILM;

export function createPartyFilm({ at, start }) {
  const shots = [
    { at: F.party, look: [0, 2.45, -7], angle: .24, distance: 14, height: 1.9 },
    { at: F.friends, look: [-.5, 1.4, .8], angle: .3, distance: 6, height: 1 },
    { at: F.cake, look: [-4.9, 1.1, -7.2], angle: .62, distance: 5.6, height: 1 },
    { at: F.light, look: [.88, 1.9, -.4], angle: -.19, distance: 5.8, height: .75 },
    { at: F.lift, look: [.1, 2.2, -.1], angle: .11, distance: 5.8, height: .6 },
    { at: F.fly, look: [-.85, 4.3, -1.9], angle: .11, distance: 8.2, height: -.75 },
    { at: F.hundreds, look: [0, 8.2, -11.5], angle: .02, distance: 16.8, height: -3.1 },
    { at: F.sleeper, look: [8.5, 1, 5.2], angle: -1.9, distance: 4.8, height: 1.1 },
    { at: F.fireworks, look: [0, 5.4, -7], angle: -.04, distance: 13.6, height: -1.9 },
    { at: F.happy, look: [-.5, 2.1, -.6], angle: .1, distance: 6.6, height: .6 },
  ];
  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), act: at, start });
}
