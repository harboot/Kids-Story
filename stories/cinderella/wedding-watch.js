// The film of scene 10 (docs/WATCH.md): down the aisle, three people who say sorry, and a
// dance under the stars. wedding-scene.js acts in these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const WEDDING_FILM = Object.freeze({ bells: 0, arch: 6, aisle: 12.5, king: 20, come: 26.5, sorry: 33, forgive: 40, fairy: 46.5, stars: 53, dance: 59.5, after: 67.5, end: 77.5 });
const F = WEDDING_FILM;
/** What happens when. */
export const WEDDING_STEPS = Object.freeze({
  aisle: [F.aisle + .3, F.king + 3.4], come: [F.come + .2, F.come + 4], sorry: [F.sorry + .5, F.sorry + 3.4], forgive: [F.forgive + .6, F.forgive + 4], back: [F.forgive + 4.6, F.fairy + 2.4],
  float: [F.fairy + .3, F.fairy + 4], stars: [F.stars + .7, F.stars + 4.6], ring: [F.dance, F.after - .2], doves: [F.after - 1, F.after + 2.6], settle: F.end,
});

export function createWeddingFilm({ resetPose, render }) {
  const shots = [
    { at: F.bells, look: [6.55, 2.2, -6.6], angle: -.04, distance: 4.2, height: 0 },
    { at: F.arch, look: [0, 1.6, -8.1], angle: -.14, distance: 3.6, height: .5 },
    { at: F.aisle, look: [.1, 1.35, -5.1], angle: -.16, distance: 5, height: .9 },
    { at: F.king, look: [3.7, 1.5, -4.1], angle: .1, distance: 3.5, height: .5 },
    { at: F.come, look: [-2, 1.2, -1], angle: .2, distance: 5, height: .7 },
    { at: F.sorry, look: [-1.1, 1.25, -.3], angle: 0, distance: 4.3, height: .5 },
    { at: F.forgive, look: [-.55, 1.35, .1], angle: -.5, distance: 3.3, height: .4 },
    { at: F.fairy, look: [4.8, 2.5, -2.1], angle: -.32, distance: 4.6, height: -.4 },
    { at: F.stars, look: [2, 1.6, -.8], angle: -.05, distance: 5.4, height: .6 },
    { at: F.dance, look: [.4, 1.1, .15], angle: -.16, distance: 5, height: 1.1 },
    { at: F.after, look: [.2, 2.9, -.8], angle: .1, distance: 6.3, height: -.3 },
  ];
  return createFilm({ duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), drift: .17, start: resetPose, act: render });
}
