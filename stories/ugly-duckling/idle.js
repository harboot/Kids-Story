import { hold } from '../../core/story-timeline.js';

/**
 * The small things a bird does when nothing else happens: it looks about, tilts its head,
 * picks at the ground or ruffles itself, each at its own time (`seed`). Returns pose
 * channels (birds.js); `peck: 0` for one who should not.
 */
export function restless(time, seed = 0, { peck = .8, strength = 1 } = {}) {
  const t = (time + seed * 2.63) % 11.3, act = (a, b, edge = .55) => strength * hold(t, [a, b], edge);
  return {
    look: .45 * act(.8, 2.2) - .5 * act(3.4, 4.9),
    tilt: .4 * act(5.6, 6.8) * (seed % 2 ? 1 : -1),
    peck: peck * act(7.7, 8.9, .5) * (.75 + .25 * Math.sin(t * 7)),
    shake: act(9.6, 10.2, .3),
  };
}
