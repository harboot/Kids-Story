// Camera poses and the three short films of Clean Up Time, as data (shared/cinema.js plays them).
import { clamp, ease, HALF, span } from '../shared/cinema.js';
import { EACH, kindOf, TOYS } from './game.js';

export const isTall = aspect => aspect < 1;
/** The boxes stand in a row at the back; closer together on upright screens. */
export const BOX_Z = -2.5;
export const boxX = (box, tall) => (box - 1.5) * (tall ? 1.98 : 2.5);
/** The puppy's place, and the free strip in front of the toys where it runs. */
export const puppySpot = tall => tall ? { x: 2.7, z: 10.3, yaw: -.5 } : { x: -7.6, z: 1.2, yaw: .7 };
export const stripZ = tall => tall ? 10.3 : 5.6;

/** target, downward pitch, sideways turn and distance. Wide and tall screens both fit. */
export function poses(aspect) {
  const fit = half => half / (HALF * aspect), tall = isTall(aspect);
  return {
    play: tall ? { x: 0, y: 0, z: 3.35, pitch: .88, yaw: 0, far: Math.max(31, 3 + fit(4.05)) } : { x: 0, y: 0, z: -1.35, pitch: .8, yaw: 0, far: Math.max(20.4, 3 + fit(6.5)) },
    wide: tall ? { x: 0, y: 2.4, z: 1, pitch: .58, yaw: -.25, far: Math.max(24, fit(4.4)) } : { x: 0, y: 3.2, z: -1, pitch: .32, yaw: -.3, far: Math.max(19, fit(8)) },
    won: { x: 0, y: 1.5, z: tall ? .6 : .2, pitch: .52, yaw: .14, far: Math.max(15.5, 3 + fit(tall ? 4.5 : 6)) },
    lost: tall ? { x: 0, y: .4, z: 3.9, pitch: .74, yaw: -.08, far: Math.max(30, 3 + fit(4.5)) } : { x: 0, y: .3, z: 1.4, pitch: .68, yaw: -.1, far: Math.max(20, 3 + fit(7)) },
  };
}

// The moments of the films, shared with the poses in scene.js.
export const GRAB = 3, DROP = 5, IN = 5.45, OUT = Object.freeze([7.3, 8.1]);
export const TIDY = Object.freeze([.9, 3.6]), PARTY = 3.4, BOOP = 4.6;
export const FILMS = Object.freeze({
  intro: {
    length: 9.4,
    camera: [[0, 'wide'], [.6, 'wide'], [2.6, 'play']],
    captions: [[.2, 'cleanup.intro.mess'], [2.6, 'cleanup.intro.drag'], [IN, 'cleanup.intro.in'], [7, 'cleanup.intro.goal']],
    cues: [[.5, 'bark'], [GRAB, 'take'], [IN - .05, 'store1'], [OUT[0], 'hop']],
  },
  won: {
    length: 7.4,
    camera: [[0, 'from'], [.4, 'from'], [2.4, 'won']],
    captions: [[.1, 'cleanup.won.done'], [PARTY, 'cleanup.won.party']],
    cues: [[0, 'cheer'], [1.1, 'hop'], [1.7, 'hop'], [2.3, 'hop'], [2.9, 'hop'], [PARTY, 'sparkle'], [4.7, 'bark'], [5.2, 'sparkle']],
  },
  lost: {
    length: 7.8,
    camera: [[0, 'from'], [.3, 'from'], [2.2, 'lost']],
    captions: [[.1, 'cleanup.lost.short'], [2.4, 'cleanup.lost.help']],
    cues: [[.1, 'ohno'], [2.2, 'bark'], [BOOP, 'hop'], [BOOP + .9, 'store3'], [BOOP + 1, 'sparkle'], [6.7, 'bark']],
  },
  back: { length: .9, camera: [[0, 'from'], [.9, 'play']], captions: [], cues: [] },
});

/** The toy of the opening: one that lies on top, a ball if there is one. */
export function demoToy(game) {
  const tops = Array.from({ length: TOYS }, (_, toy) => toy).filter(toy => game.spot(toy, false).level === 3);
  return tops.findLast(toy => kindOf(toy) === 3) ?? tops[0];
}
/** The pointing hand: how far it is pressed down (0 to 1). */
export const handAt = t => ({ visible: t >= GRAB - .7 && t < DROP + .5, press: ease(span(t, GRAB - .3, GRAB)) * (1 - ease(span(t, DROP, DROP + .25))) });
/** How far the demo toy is on its way: lifted, carried to the box, in the box and out again (0 to 1 each). */
export const demoAt = t => ({ lift: ease(span(t, GRAB, GRAB + .35)), carry: ease(span(t, GRAB + .25, DROP - .2)), fall: span(t, DROP, IN), out: span(t, OUT[0], OUT[1]) });
/** When the toy that is `k`th of `n` hops into its box after a win. */
export const tidyAt = (k, n) => TIDY[0] + clamp(k / Math.max(1, n - 1)) * (TIDY[1] - TIDY[0] - .7);
export const FULL = EACH; // places in a box
