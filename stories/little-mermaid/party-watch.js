// The film of scene 9 (docs/WATCH.md): on the ship of lanterns the prince meets the
// girl from the beach again and they dance; the Little Mermaid at the rail is sad,
// walks away a little, then comes back and wishes them joy under the fireworks.
import { between, createFilm } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const PARTY_FILM = Object.freeze({ ship: 0, come: 9, know: 18, dance: 27, happy: 35, sad: 43, away: 50, wish: 61, end: 71 });
const F = PARTY_FILM;
/** What happens when. */
export const PARTY_STEPS = Object.freeze({ walk: [8, 17.5], know: [18, 23], together: [23.5, 27], away: [47.5, 52.5], back: [56, 61], fireworks: [2, 4, 6, 28, 33, 63, 65, 67] });

const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const span = (s, [a, b]) => Math.max(0, Math.min(1, (s - a) / (b - a)));
const turnTo = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;
const AWAY = .5 * Math.PI; // walking toward the bow

export function createPartyFilm({ hero, couple, visitors, burst, sound, layout: L, deck, girlFrom: FROM }) {
  const S = PARTY_STEPS, C = L.couple, H = L.hero;
  const at = (x, z, y) => [x, deck + y, z];

  const shots = [
    { at: F.ship, look: at(0, .5, 1.8), angle: .5, distance: 9, height: 3 },
    { at: F.come, look: at(C.x + 1.7, C.z + .6, 1.1), angle: .15, distance: 5, height: 1.1 },
    { at: F.know, look: at(C.x, C.z, 1.3), angle: .15, distance: 3.8, height: .7 },
    { at: F.dance, look: at(C.x, C.z, 1.1), angle: -.35, distance: 4.6, height: 1.4 },
    { at: F.happy, look: at(C.x, C.z, 1), angle: .4, distance: 5.6, height: 2.2 },
    { at: F.sad, look: at(H.x, H.z, 1.5), angle: -.6, distance: 3, height: .3 },
    { at: F.away, look: at(H.x + .7, H.z, 1.2), angle: -.35, distance: 4.4, height: .8, drift: .2 },
    { at: F.wish, look: at(H.x, H.z, 1.5), angle: -.7, distance: 2.8, height: .2 },
  ];

  function act(t, passed) {
    // The girl comes up on deck; he knows her; they begin to dance.
    const g = couple.travel, w = span(t, S.walk), e = smooth(w);
    g.apart = 1 - smooth(span(t, S.together));
    g.x = FROM.x + (.42 - FROM.x) * e; g.z = FROM.z * (1 - e);
    const toPrince = Math.atan2(.42 - FROM.x, -FROM.z);
    g.yaw = turnTo(toPrince, -Math.PI / 2, smooth((w - .7) / .3));
    g.walk = w > 0 && w < 1 ? smooth(w / .1) * (1 - smooth((w - .85) / .15)) : 0;
    g.know = between(t, S.know[0], S.know[1], 1.5);
    // She turns from the rail, walks a few steps away, waits, and comes back.
    const h = hero.travel, out = span(t, S.away), back = span(t, S.back);
    const walking = k => (k > 0 && k < 1 ? smooth(k / .2) * (1 - smooth((k - .8) / .2)) : 0);
    h.x = 1.6 * (smooth(out) - smooth(back));
    h.yaw = turnTo(turnTo(turnTo(H.yaw, AWAY, smooth(out / .25) * (1 - smooth((out - .75) / .25))), -AWAY, smooth(back / .25)), H.yaw, smooth((back - .75) / .25));
    h.walk = walking(out) + walking(back);
    h.away = between(t, S.away[0], S.back[1], 1.5);
    S.fireworks.forEach((when, i) => { if (passed(when)) burst((i % 3 - 1) * 4, 11 + i % 3, -12 - i % 3); });
    if (passed(S.know[0] + .5)) sound('princeCheer'); // he knows her
    for (const when of [F.dance + .5, F.happy + 1, F.happy + 5]) if (passed(when) && !couple.busy) couple.onTap();
    for (const when of [F.dance + 4, F.happy + 3, F.wish + 4]) if (passed(when)) for (const v of visitors) v.onTap();
    if (passed(F.sad + 1) && !hero.busy) hero.onTap(); // she looks down at the sea and sighs
    if (passed(F.wish + 1.5) && !hero.busy) hero.onTap(); // then wishes them joy, a hand on her heart
  }

  return createFilm({ drift: .26, duration: F.end, shots, captionTimes: [F.ship, F.come, F.know, F.dance, F.happy, F.sad, F.away, F.wish], act,
    reset() { couple.travel.apart = couple.travel.walk = couple.travel.know = 0; hero.travel.x = hero.travel.walk = hero.travel.away = 0; hero.travel.yaw = H.yaw; } });
}
