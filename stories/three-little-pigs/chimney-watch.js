// The film of scene 9 (docs/WATCH.md): Wolfie tiptoes over the roof and slides down
// the chimney, plop, into the tub of soap; the three pigs laugh.
import { createFilm } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const CHIMNEY_FILM = Object.freeze({ warm: 0, sneak: 9, peek: 19, tub: 28, whee: 37.5, splash: 43, laugh: 47.5, foam: 60, end: 73 });
const F = CHIMNEY_FILM;
/** What happens when. */
export const CHIMNEY_STEPS = Object.freeze({ sneak: [10, 18], turn: [17.5, 20], slide: 39, foam: 61 });

const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const span = (s, [a, b]) => Math.max(0, Math.min(1, (s - a) / (b - a)));

export function createChimneyFilm({ wolfie, wolf, pigs, pot, sound, layout: C, house: H, halfWidth: W, chimneyZ: Z, from }) {
  const S = CHIMNEY_STEPS, TUB = C.tub;
  const shots = [
    { at: F.warm, look: [H.x + .6, 2.4, H.z], angle: .2, distance: 11, height: 3, drift: .16 },
    { at: F.sneak, look: [H.x + 2.4, 5.2, H.z + Z + 1], angle: .9, distance: 7.5, height: 2 },
    { at: F.peek, look: [H.x + W - .2, 6.2, H.z + Z], angle: .6, distance: 5.6, height: .8 },
    { at: F.tub, look: [TUB.x - .9, 1.2, TUB.z + .6], angle: .15, distance: 7.2, height: 1.6 },
    { at: F.whee, look: [H.x + W + .3, 3.4, H.z + Z], angle: .8, distance: 7, height: .8 },
    { at: F.splash - 1, look: [TUB.x, 1, TUB.z], angle: .05, distance: 5.8, height: 1.2 },
    { at: F.laugh, look: [H.x - .6, 1.2, H.z + 1], angle: -.1, distance: 6.6, height: 1.6 },
    { at: F.foam, look: [TUB.x, 1.4, TUB.z], angle: -.05, distance: 5, height: .9 },
  ];

  function act(t, passed) {
    if (t < S.slide) { // along the roof to the chimney
      const u = span(t, S.sneak);
      Object.assign(wolfie.travel, {
        x: from.x + (C.wolfie.x - from.x) * smooth(u), z: from.z + (C.wolfie.z - from.z) * smooth(u),
        yaw: Math.PI - Math.PI / 2 * smooth(span(t, S.turn)), walk: smooth(u / .2) * (1 - smooth((u - .8) / .2)) * .6, weight: 1,
      });
    }
    if (passed(S.sneak[0])) sound('huff');
    if (passed(F.tub + 3)) pot.onTap(); // the soup bubbles
    if (passed(S.slide)) { Object.assign(wolfie.travel, { weight: 0, walk: 0 }); wolf.drop(4); } // Wheee!
    if (passed(F.laugh + .5)) for (const pig of pigs) { pig.onTap(); pig.cheer(); } // jumping for joy
    if (passed(F.laugh + 6)) for (const pig of pigs) pig.cheer();
    if (passed(S.foam) && !wolfie.busy) { wolfie.blow(); for (const pig of pigs) { if (!pig.busy) pig.onTap(); pig.cheer(); } } // a foam beard
  }

  return createFilm({ drift: .2, duration: F.end, shots, captionTimes: [F.warm, F.sneak, F.peek, F.tub, F.whee, F.splash, F.laugh, F.foam], act,
    start() { wolf.reset(); for (const pig of pigs) pig.reset(); },
    reset() { Object.assign(wolfie.travel, { weight: 0, walk: 0 }); } });
}
