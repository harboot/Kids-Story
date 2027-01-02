// Camera poses and the three short films of the egg game, as data (shared/cinema.js plays them).
import { clamp, ease, HALF, span } from '../shared/cinema.js';
import { henX, WARN } from './game.js';

export const DEMO = 1; // The hen of the opening.
/** How high the henhouse stands: upright screens have room for a longer fall. */
export const perchHeight = aspect => 5.6 + 4.6 * clamp((1.1 - aspect) / .6);

/** target, downward pitch, sideways turn and distance. Wide and tall screens both fit. */
export function poses(aspect) {
  const fit = half => half / (HALF * aspect), high = perchHeight(aspect);
  return {
    play: { x: 0, y: .8 + high * .53, z: 0, pitch: .12, yaw: 0, far: Math.max(21, 1.2 + fit(5.9)) },
    wide: { x: 0, y: 1.6 + high * .55, z: -2, pitch: .1, yaw: -.3, far: Math.max(33, fit(9)) },
    show: { x: .4, y: .6 + high * .53, z: 0, pitch: .12, yaw: -.1, far: Math.max(18.5, high * 2.75, 1.2 + fit(3.6)) },
    won: { x: 0, y: 1.7, z: .8, pitch: .22, yaw: .1, far: Math.max(11.5, 1.5 + fit(3.9)) },
    lost: { x: 0, y: 1.9, z: 1, pitch: .2, yaw: -.1, far: Math.max(13, 1.5 + fit(3.9)) },
  };
}

// The moments of the films, shared with the poses in scene.js.
export const LAY = 2, CATCH = 5.2, HATCH = Object.freeze([1.9, 2.25, 2.6, 2.95, 3.3]), GIFT = 4.1;
export const FILMS = Object.freeze({
  intro: {
    length: 9.2,
    camera: [[0, 'wide'], [.4, 'wide'], [2, 'show'], [6.6, 'show'], [8.6, 'play']],
    captions: [[.2, 'eggs.intro.lay'], [2.6, 'eggs.intro.slide'], [CATCH, 'eggs.intro.caught'], [6.9, 'minigame.collect']],
    cues: [[LAY - WARN, 'cluck'], [LAY, 'lay'], [CATCH, 'catch1']],
  },
  won: {
    length: 6.6,
    camera: [[0, 'from'], [1.5, 'won']],
    captions: [[.2, 'eggs.won.full'], [2.3, 'eggs.won.hatch']],
    cues: [[0, 'cheer'], ...HATCH.map(at => [at, 'hatch']), [4.2, 'chirp'], [4.4, 'sparkle'], [5.4, 'chirp']],
  },
  lost: {
    length: 7,
    camera: [[0, 'from'], [.3, 'from'], [2.3, 'lost']],
    captions: [[.1, 'eggs.lost.short'], [3.4, 'eggs.lost.gift']],
    cues: [[.1, 'ohno'], [.9, 'flap'], [3.1, 'cluck'], [GIFT, 'lay'], [GIFT + .5, 'sparkle']],
  },
  back: { length: .9, camera: [[0, 'from'], [.9, 'play']], captions: [], cues: [] },
});

/** What the scene shows at time t of the opening. */
export function demoAt(t) {
  const slide = ease(span(t, 3.1, 4.5)), home = ease(span(t, 7, 8.4)), from = 2.6, to = henX(DEMO);
  return {
    basket: t < 7 ? from + (to - from) * slide : to * (1 - home),
    laying: t >= LAY - WARN && t < LAY ? { hen: DEMO, left: LAY - t } : null,
    eggs: t >= LAY && t < CATCH ? [{ hen: DEMO, x: to, q: (t - LAY) / (CATCH - LAY) }] : [],
    caught: t >= CATCH ? 1 : 0, broken: 0,
  };
}
/** The pointing hand that slides the basket: how far it is pressed down (0 to 1). */
export const handAt = t => ({ visible: t >= 2.6 && t < 5.1, press: ease(span(t, 2.75, 3.05)) * (1 - ease(span(t, 4.6, 4.9))) });
