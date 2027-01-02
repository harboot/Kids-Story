// The film of scene 8 (docs/WATCH.md): Oak's warning, the kind-looking traveller, one bite, and a
// gentle sleep on the quilt with the animals beside her. Nothing scary, nobody falls hard.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const APPLE_FILM = Object.freeze({ warn: 0, play: 7, arrive: 13.5, offer: 20, doubt: 26.5, gift: 33, bite: 39.5, sleep: 46, off: 53.5, friends: 60, end: 69 });
const F = APPLE_FILM;
/** What happens when. */
export const APPLE_STEPS = Object.freeze({
  warn: [.5, 3.6], nod: [2.6, 4.2], goodbye: [3.9, 6], go: [4.6, 9.4], kneel: [F.play - .9, F.arrive - .6], stroke: [F.play + 1, F.arrive - 1.4], come: [F.arrive - .6, F.arrive + 5.4], see: [F.arrive + 1.4, F.arrive + 3.6], greet: [F.arrive + 3.4, F.offer - .3],
  talk: [F.offer + .3, F.offer + 3.2], take: [F.offer + 1.2, F.offer + 2.7], hold: [F.offer + 1, F.gift + 3], think: [F.doubt + .4, F.doubt + 4.4], coax: [F.doubt + 3.2, F.gift - .4], receive: [F.gift + .4, F.bite + 4.6], give: [F.gift + 1.5, F.gift + 3], thanks: [F.gift + 3.4, F.bite - .6],
  taste: [F.bite + .3, F.bite + 3.1], bite: F.bite + 2, drowsy: [F.bite + 3, F.sleep + 3], drop: [F.bite + 4.2, F.bite + 5.6], sink: [F.sleep - .2, F.sleep + 3.4], lie: [F.sleep + 1.8, F.sleep + 5.8], leave: [F.off + .2, F.off + 6], back: [F.off + 2, F.off + 4], bird: [F.friends + 1, F.friends + 3], nuzzle: [F.friends + .2, F.end + 2],
});

export function createEnchantedAppleFilm({ start, reset, act }) {
  const shots = [
    { at: F.warn, look: [.1, 1.05, -1.3], angle: .32, distance: 4.9, height: 1 },
    { at: F.play, look: [-1.15, .8, .6], angle: .3, distance: 4.2, height: 1 },
    { at: F.arrive, look: [.75, 1.2, 1.9], angle: -.5, distance: 6, height: 1.3 },
    { at: F.offer, look: [.3, 1.3, .6], angle: -.42, distance: 3.9, height: .5 },
    { at: F.doubt, look: [-1.2, 1.45, .25], angle: .5, distance: 3.4, height: .35 },
    { at: F.gift, look: [-.35, 1.25, .5], angle: -.1, distance: 4.1, height: .7 },
    { at: F.bite, look: [-1.15, 1.4, .3], angle: .42, distance: 3.5, height: .5 },
    { at: F.sleep, look: [-2, .8, .3], angle: .05, distance: 4.8, height: 1.7 },
    { at: F.off, look: [1.3, 1, -1.5], angle: -.2, distance: 5.6, height: 1.4 },
    { at: F.friends, look: [-2.3, .65, .35], angle: .12, distance: 5, height: 1.9 },
  ];
  return createFilm({ duration: F.end, shots, drift: .18, captionTimes: Object.values(F).slice(0, -1), start, reset, act });
}
