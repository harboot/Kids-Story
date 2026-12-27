// The film of scene 10 (docs/WATCH.md): at sunrise her sisters rise and wave goodbye,
// a splash and sparkling foam float up to the sky, and there she appears as a daughter
// of the air, is welcomed, and drifts among the clouds sending kind wishes below.
import { between, createFilm } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const AIR_FILM = Object.freeze({ sunrise: 0, goodbye: 9, foam: 19, rise: 27, appear: 34, welcome: 43, breeze: 52, face: 63, end: 72 });
const F = AIR_FILM;
/** What happens when. */
export const AIR_STEPS = Object.freeze({ rise: [2, 9], splash: 20.5, appear: [34.5, 38.5], drift: [52.5, 63] });

const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const span = (s, [a, b]) => Math.max(0, Math.min(1, (s - a) / (b - a)));

export function createAirFilm({ hero, sisters, pairs, rainbow, foam, splash, sparkles, sound, layout: L, top }) {
  const S = AIR_STEPS, H = L.hero, [one, two] = L.sisters;

  const shots = [
    { at: F.sunrise, look: [0, 1, 3], angle: .2, distance: 10, height: 2 },
    { at: F.goodbye, look: [one.x, 1, one.z], angle: .3, distance: 3.4, height: .9 },
    { at: F.foam, look: [L.foam.x, .7, L.foam.z], angle: -.2, distance: 4.6, height: 1.7 },
    { at: F.rise, look: [(L.foam.x + top.x) / 2, 2.2, (L.foam.z + top.z) / 2], angle: .2, distance: 5.4, height: .6 },
    { at: F.appear, look: [H.x, H.y + 1.2, H.z], angle: .1, distance: 3.4, height: .3 },
    { at: F.welcome, look: [0, 3.8, -2.2], angle: -.3, distance: 8, height: 1.2, drift: .2 },
    { at: F.breeze, look: [H.x, H.y + 1, H.z], angle: .35, distance: 5.2, height: .5 },
    { at: F.face, look: [H.x, H.y + 1.4, H.z], angle: -.2, distance: 2.8, height: .2 },
  ];

  function act(t, passed) {
    // Her sisters rise up from under the waves.
    const up = smooth(span(t, S.rise));
    sisters.forEach((sister, i) => {
      const spot = L.sisters[i], s = sister.travel;
      s.position.set(spot.x, -2.4 + (spot.y + 2.4) * up, spot.z); s.yaw = spot.yaw;
      s.weight = 1 - smooth((t - S.rise[1]) / 1); s.swim = (1 - up) * s.weight;
    });
    const h = hero.travel, round = span(t, S.drift), away = between(t, S.drift[0], S.drift[1], 4);
    h.appear = smooth(span(t, S.appear));
    // A wide loop off her cloud and back.
    h.x = Math.sin(round * Math.PI * 2) * 1.3 * away; h.y = .35 * away; h.z = (1 - Math.cos(round * Math.PI * 2)) * .5 * away;
    for (const when of [F.goodbye + .5, F.goodbye + 5, F.rise + 2]) if (passed(when)) for (const sister of sisters) sister.onTap(); // goodbye waves
    if (passed(S.splash)) { splash.emit({ x: L.foam.x, y: .2, z: L.foam.z }, { amount: 20, speed: 2.6, spread: .6 }); sound('surface'); }
    for (const when of [S.splash, F.rise + .5, F.rise + 4]) if (passed(when)) foam.onTap(); // its lights float up
    if (passed(S.appear[0])) sparkles.emit({ x: top.x, y: top.y + 1, z: top.z }, { amount: 18, spread: .8, speed: .6, size: .1, life: 1.6, tint: 0xfff3b0 });
    if (passed(S.appear[1] + 1) && !hero.busy) hero.onTap(); // she twirls
    if (passed(F.welcome + 1)) { for (const pair of pairs) pair.onTap(); rainbow.onTap(); } // the spirits welcome her
    if (passed(F.breeze + 2) && !hero.busy) hero.onTap(); // a breeze of kind wishes
    if (passed(F.welcome + 6)) for (const pair of pairs) pair.onTap();
    if (passed(F.face + 2)) rainbow.onTap();
  }

  return createFilm({ drift: .26, duration: F.end, shots, captionTimes: [F.sunrise, F.goodbye, F.foam, F.rise, F.appear, F.welcome, F.breeze, F.face], act,
    reset() {
      const h = hero.travel; h.appear = 1; h.x = h.y = h.z = 0;
      for (const { travel } of sisters) travel.weight = travel.swim = 0;
    } });
}
