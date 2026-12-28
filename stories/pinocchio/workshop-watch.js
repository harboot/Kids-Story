// The film of scene 1 (docs/WATCH.md): Geppetto carves a puppet, stands him up and
// walks to the round window to wish on the first star.
import { createFilm } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const WORKSHOP_FILM = Object.freeze({ home: 0, carve: 9, stand: 18, name: 27, star: 36, walk: 43, wish: 48, back: 58, hope: 66, end: 75 });
const F = WORKSHOP_FILM;
/** What happens when; his walk to the window and back is taken `pace` times slower. */
export const WORKSHOP_STEPS = Object.freeze({ whistle: 9.5, shavings: 13, stand: 20, cuckoo: 29, star: 37, walk: 41, pace: 2.5 });

export function createWorkshopFilm({ pinocchio, geppetto, walker, set, sound, sparkle, start, layout: L, window: W }) {
  const S = WORKSHOP_STEPS, puppet = L.pinocchio;
  const shots = [
    { at: F.home, look: [0, 2.1, -1.2], angle: .15, distance: 10.5, height: 3, drift: .18 },
    { at: F.carve, look: [.6, 1.6, -1.9], angle: -.2, distance: 6, height: 1.1 },
    { at: F.stand, look: [puppet.x, 1.7, puppet.z], angle: .2, distance: 5.8, height: .8 },
    { at: F.name, look: [puppet.x + .3, 1.8, puppet.z], angle: -.3, distance: 5.8, height: .7 },
    { at: F.star, look: [W.x - 1, W.y + 1.4, W.z], angle: .4, distance: 8, height: 1.4 },
    { at: F.walk, look: [.9, 1.7, -2.3], angle: .3, distance: 6.2, height: .9 },
    { at: F.wish, look: [W.x + .2, 2.1, W.z], angle: .45, distance: 7.2, height: 1 },
    { at: F.back, look: [.8, 1.6, -1.9], angle: -.15, distance: 6, height: 1.1 },
    { at: F.hope, look: [puppet.x, 1.7, puppet.z], angle: .1, distance: 5.8, height: .8 },
  ];

  function act(t, passed) {
    if (passed(S.whistle)) geppetto.onTap(); // whistling as he carves, then a puff at the shavings
    if (passed(S.shavings)) set.bench.onTap();
    if (passed(S.stand)) { pinocchio.setSlumped(false); sound('creak'); sparkle(); }
    if (passed(S.cuckoo)) set.clock.onTap();
    if (passed(S.star)) { set.windowTarget.onTap(); sound('fairy'); }
    if (passed(S.walk)) walker.start(.2, S.pace);
    if (passed(F.hope + 2)) { set.windowTarget.onTap(); sparkle(); }
  }

  return createFilm({ drift: .2, duration: F.end, shots, captionTimes: [F.home, F.carve, F.stand, F.name, F.star, F.walk, F.wish, F.back, F.hope], act, start });
}
