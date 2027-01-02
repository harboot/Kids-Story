// Camera poses and the three short films of Traffic Helper, as data (shared/cinema.js plays them).
import { clamp, ease, HALF } from '../shared/cinema.js';

/** How much closer a tap on a light brings the camera: .1 is 10% (user, 2027-01-02). */
export const TAP_PUSH = .1;
export const DEMO = 0; // The light that the opening taps.
/** Always from above. Target, downward pitch, sideways turn and distance; wide and tall screens both fit. */
export function poses(aspect) {
  const fit = half => half / (HALF * aspect), tall = clamp((1.1 - aspect) / .6);
  return {
    play: { x: 0, y: 0, z: .7 - .4 * tall, pitch: 1, yaw: 0, far: Math.max(31, 1.5 + fit(8.3)) },
    wide: { x: 0, y: 0, z: 0, pitch: .92, yaw: -.22, far: Math.max(43, fit(9.8)) },
    close: { x: -.9, y: 0, z: 2.6, pitch: .95, yaw: -.08, far: Math.max(19, 1 + fit(4.9)) },
    won: { x: .4, y: 0, z: .6, pitch: .86, yaw: .2, far: Math.max(26, 1.5 + fit(6.6)) },
    lost: { x: 0, y: 0, z: 0, pitch: 1.04, yaw: -.1, far: Math.max(36, fit(9.4)) },
  };
}
export const TAP = 4.5;
export const FILMS = Object.freeze({
  intro: {
    length: 10.4,
    camera: [[0, 'wide'], [.4, 'wide'], [2.7, 'close'], [7, 'close'], [9.7, 'play']],
    captions: [[.2, 'traffic.intro.help'], [2.6, 'traffic.intro.tap'], [5, 'traffic.intro.wait'], [7.6, 'minigame.collect']],
    cues: [[TAP, 'switch']],
  },
  won: {
    length: 6.2,
    camera: [[0, 'from'], [1.6, 'won']],
    captions: [[.2, 'traffic.won.safe'], [3, 'traffic.won.thanks']],
    cues: [[0, 'cheer'], [1.2, 'whistle'], [1.3, 'sparkle'], [2.5, 'sparkle'], [3.8, 'sparkle']],
  },
  lost: {
    length: 7.6,
    camera: [[0, 'from'], [.25, 'from'], [2, 'lost']],
    captions: [[.1, 'traffic.lost.jam'], [3.3, 'traffic.lost.turns']],
    cues: [[.1, 'ohno'], [1, 'honk'], [1.5, 'honk'], [2.2, 'honk'], [3.2, 'whistle'], [3.3, 'helper']],
  },
  back: { length: .9, camera: [[0, 'from'], [.9, 'play']], captions: [], cues: [] },
});

/** The cars of the opening: one waits at the red light while another is still on the crossing at the tap. */
export const DEMO_PLAN = Object.freeze([
  { at: 0, lane: 3, id: 7, s: -11 }, { at: 0, lane: 0, id: 5, s: -18 },
  { at: TAP - 4.1, lane: 3, id: 4, s: -30 }, { at: 1.4, lane: 0, id: 2, s: -24 }, { at: 5, lane: 1, id: 8, s: -28 },
]);
/** The pointing hand: how far it is pressed down (0 to 1) and how many taps are counted. */
export function handAt(t) {
  return { visible: t >= 2.9 && t < 5.1, press: ease(clamp(1 - Math.abs(t - TAP) / .25)), count: t >= TAP ? 1 : 0 };
}
