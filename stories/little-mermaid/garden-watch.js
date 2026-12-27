// The film of scene 8 (docs/WATCH.md): she wakes on the palace path with two legs and
// stands up wobbling, the prince finds her and leads her into the garden, and when she
// dances everyone smiles.
import { between, createFilm } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const GARDEN_FILM = Object.freeze({ wake: 0, stand: 9, come: 18, offer: 27, walk: 35, dance: 46, guests: 57, face: 63, end: 71 });
const F = GARDEN_FILM;
/** What happens when. */
export const GARDEN_STEPS = Object.freeze({
  look: [8, 11], rise: [11, 14], wobble: [13, 17.5], come: [18.5, 26], offer: [27.5, 34.5], walk: [35.5, 45], sway: [47, 62],
});

const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const span = (s, [a, b]) => Math.max(0, Math.min(1, (s - a) / (b - a)));
const turnTo = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;
const facing = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);

export function createGardenFilm({ hero, prince, clappers, harpist, sound, layout: L, wake: WAKE, meet: MEET, from: FROM }) {
  const S = GARDEN_STEPS, H = L.hero;
  const toPrince = facing(WAKE, MEET), down = facing(WAKE, H);
  const coming = facing(FROM, MEET), toHer = facing(MEET, WAKE), leading = facing(MEET, L.prince);

  const shots = [
    { at: F.wake, look: [WAKE.x, .4, WAKE.z], angle: .6, distance: 3.2, height: 1.7 },
    { at: F.stand, look: [WAKE.x, 1, WAKE.z], angle: .3, distance: 3.6, height: .7 },
    { at: F.come, look: [(WAKE.x + MEET.x) / 2 - .6, 1.1, (WAKE.z + MEET.z) / 2], angle: .5, distance: 5.2, height: 1.1 },
    { at: F.offer, look: [(WAKE.x + MEET.x) / 2, 1.2, (WAKE.z + MEET.z) / 2], angle: -.1, distance: 3.6, height: .5 },
    { at: F.walk, look: [-.6, 1.1, -3.4], angle: .35, distance: 5.8, height: 1.4, drift: .2 },
    { at: F.dance, look: [H.x, 1.1, H.z], angle: -.35, distance: 4.4, height: 1.3 },
    { at: F.guests, look: [H.x, .9, H.z], angle: .1, distance: 6.4, height: 2.6, drift: .2 },
    { at: F.face, look: [H.x, 1.4, H.z], angle: .25, distance: 3, height: .4 },
  ];

  function act(t, passed) {
    const h = hero.travel, p = prince.travel, rise = smooth(span(t, S.rise)), walk = span(t, S.walk), e = smooth(walk);
    const steps = walk > 0 && walk < 1 ? smooth(walk / .1) * (1 - smooth((walk - .9) / .1)) : 0;
    const home = 1 - smooth((walk - .85) / .15);
    // She wakes lying on the path, looks at her feet, stands up wobbling, then walks down.
    const sway = between(t, S.sway[0], S.sway[1], 3), turn = (t - S.sway[0]) * .9; // a small round as she dances
    h.weight = Math.max(home, sway > 0 ? 1 : 0);
    h.x = WAKE.x + (H.x - WAKE.x) * e + Math.sin(turn) * .7 * sway;
    h.z = WAKE.z + (H.z - WAKE.z) * e + (1 - Math.cos(turn)) * .35 * sway;
    h.yaw = turnTo(turnTo(rise * turnTo(0, toPrince, 1), down, smooth(walk / .2)), H.yaw, smooth((walk - .8) / .2));
    h.lie = 1 - rise;
    h.look = Math.sin(Math.PI * span(t, S.look)) * (1 - rise) + Math.sin(Math.PI * span(t, [S.rise[1], S.wobble[1]])) * .6;
    h.wobble = Math.sin(Math.PI * span(t, S.wobble));
    h.walk = Math.max(steps, .45 * sway);
    // The prince comes along the path, holds out his hand, and walks down with her.
    const come = span(t, S.come), c = smooth(come);
    p.weight = home;
    p.x = walk > 0 ? MEET.x + (L.prince.x - MEET.x) * e : FROM.x + (MEET.x - FROM.x) * c;
    p.z = walk > 0 ? MEET.z + (L.prince.z - MEET.z) * e : FROM.z + (MEET.z - FROM.z) * c;
    p.yaw = walk > 0 ? turnTo(turnTo(toHer, leading, smooth(walk / .2)), L.prince.yaw, smooth((walk - .8) / .2))
      : turnTo(coming, toHer, smooth((come - .8) / .2));
    p.walk = (come > 0 && come < 1 ? smooth(come / .1) * (1 - smooth((come - .9) / .1)) : 0) + steps;
    p.offer = between(t, S.offer[0], S.offer[1], 2);
    if (passed(F.come + .5)) sound('princeBow');
    if (passed(F.dance - .5)) harpist.onTap(); // music for her dance
    for (let at = F.dance + 1; at < F.end - 2; at += 4) if (passed(at) && !hero.busy) hero.onTap(); // turn after turn
    for (const when of [F.dance + 8, F.guests + 1, F.guests + 4, F.face + 3]) if (passed(when)) for (const v of clappers) v.onTap(); // everyone smiles and claps
    if (passed(F.face + 1) && !prince.busy) prince.onTap();
  }

  return createFilm({ drift: .26, duration: F.end, shots, captionTimes: [F.wake, F.stand, F.come, F.offer, F.walk, F.dance, F.guests, F.face], act,
    reset() { hero.travel.weight = hero.travel.walk = hero.travel.lie = hero.travel.look = hero.travel.wobble = 0;
      prince.travel.weight = prince.travel.walk = prince.travel.offer = 0; } });
}
