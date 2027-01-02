// Camera poses and the short films, as data for createCinema (../shared/cinema.js).
import { clamp, ease, HALF } from '../shared/cinema.js';

export const COLUMN = 3.1, ROW = 2.9;
/** The ground spot of flower 0 to 8: three rows, the first one at the back. */
export const spot = i => ({ x: (i % 3 - 1) * COLUMN, z: (Math.floor(i / 3) - 1) * ROW });
/** How much closer a tap on a flower brings the camera: .12 is 12% (user, 2027-01-02). */
export const TAP_PUSH = .12;
export const DEMO = 7; // the flower that the opening waters: front row, middle
export const isTall = aspect => aspect < 1;
/** The bunny stands beside the bed on wide screens and behind it on upright ones. */
export const bunnySpot = aspect => isTall(aspect) ? { x: -2.7, z: -7.2, yaw: .25 } : { x: -7.3, z: .4, yaw: .5 };

/** target, downward pitch, sideways turn and distance. */
export function poses(aspect) {
  const fit = half => half / (HALF * aspect), tall = clamp((1.1 - aspect) / .6), b = bunnySpot(aspect);
  return {
    play: { x: 0, y: 1, z: -.9 * tall, pitch: .86, yaw: 0, far: Math.max(20, 2.6 + fit(5.25)) },
    wide: { x: 0, y: 3.2, z: -2, pitch: .2, yaw: -.3, far: Math.min(36, Math.max(27, fit(7))) },
    close: { x: spot(DEMO).x, y: 1.9, z: spot(DEMO).z, pitch: .5, yaw: -.16, far: Math.max(9.5, 1 + fit(2.3)) },
    won: { x: b.x * .45, y: 1.7, z: b.z * .4, pitch: .5, yaw: -.12, far: Math.max(19, 1 + fit(isTall(aspect) ? 4.9 : 7.4)) },
    lost: { x: 0, y: 3.3, z: -1, pitch: .36, yaw: .12, far: Math.max(25, 2 + fit(5.1)) },
  };
}

export const TAPS = Object.freeze([5, 5.9, 6.8]);
export const FILMS = Object.freeze({
  intro: {
    length: 11.8,
    camera: [[0, 'wide'], [.6, 'wide'], [3.2, 'close'], [8, 'close'], [10.4, 'play']],
    captions: [[.2, 'gardener.intro.bloom'], [2.5, 'gardener.intro.wilt'], [4.4, 'gardener.intro.tap'], [7, 'gardener.intro.again'], [9.2, 'minigame.collect']],
    cues: [[2.5, 'thirsty'], [TAPS[0], 'pour1'], [TAPS[1], 'pour2'], [TAPS[2], 'bloom']],
  },
  won: {
    length: 6,
    camera: [[0, 'from'], [1.6, 'won']],
    captions: [[.2, 'gardener.won.bloom'], [2.8, 'gardener.won.bunny']],
    cues: [[0, 'cheer'], [1.2, 'sparkle'], [2.4, 'sparkle'], [3.6, 'sparkle']],
  },
  lost: {
    length: 8.2,
    camera: [[0, 'from'], [.25, 'from'], [2.3, 'lost']],
    captions: [[.1, 'gardener.lost.thirsty'], [2.8, 'gardener.lost.cloud'], [5.5, 'gardener.lost.water']],
    cues: [[.1, 'ohno'], [2.9, 'rain']],
  },
  back: { length: .9, camera: [[0, 'from'], [.9, 'play']], captions: [], cues: [] },
});

/** How dry the demo flower is at time t of the opening. */
export function demoAt(t) {
  const taps = TAPS.filter(at => t >= at).length;
  return taps ? (TAPS.length - taps) / TAPS.length : clamp((t - 2.4) / 1.2);
}
/** The pointing hand: how far it is pressed down (0 to 1) and how many taps are counted. */
export function handAt(t) {
  const press = Math.max(0, ...TAPS.map(at => 1 - Math.abs(t - at) / .2));
  return { visible: t >= 4.2 && t < 7.5, press: ease(clamp(press)), count: TAPS.filter(at => t >= at).length };
}
/** The rain of the lost film, 0 to 1, and how dry a flower is under it. */
export const RAIN = Object.freeze([2.9, 6.6]);
export const rainedOn = (dry, t) => dry * (1 - .85 * ease(clamp((t - RAIN[0] - .5) / 2.6)));
