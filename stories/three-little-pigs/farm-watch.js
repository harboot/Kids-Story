// The film of scene 1 (docs/WATCH.md): the three little pigs live with their mother on
// the farm; she tells them they are big now and hugs them; they walk off down the dirt
// path and wave goodbye.
import { between, createFilm } from '../../core/story-watch.js';
import { createPathMover } from '../../core/path-mover.js';

/** When each part starts (seconds). */
export const FARM_FILM = Object.freeze({ morning: 0, family: 9, big: 18, build: 27, hug: 36, walk: 45, wave: 57, far: 65, end: 73 });
const F = FARM_FILM;
/** What happens when. */
export const FARM_STEPS = Object.freeze({ walk: [45, 55], stagger: .5, mother: [46, 51], back: [63, 68], wave: [57, 64] });

const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const span = (s, [a, b]) => Math.max(0, Math.min(1, (s - a) / (b - a)));
const turnTo = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;
const facing = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const walking = k => (k > 0 && k < 1 ? smooth(k / .15) * (1 - smooth((k - .85) / .15)) : 0);

export function createFarmFilm({ mother, pigs, sound, layout: L }) {
  const S = FARM_STEPS, M = L.mother;
  const out = { x: M.x, z: M.z + 1.4 }; // a few steps after them
  const walks = L.pigs.map((home, i) => createPathMover([[L.front[i].x, 0, L.front[i].z], [L.via[i].x, 0, L.via[i].z], [home.x, 0, home.z]], { smoothing: .8 }));

  const shots = [
    { at: F.morning, look: [-.4, 1.1, .6], angle: .15, distance: 7, height: 2.4 },
    { at: F.family, look: [-.4, .9, 1], angle: -.3, distance: 5, height: 1.6 },
    { at: F.big, look: [M.x, 1.3, M.z + .5], angle: .55, distance: 3.6, height: .8 },
    { at: F.build, look: [-.4, .9, 1.2], angle: .75, distance: 4.8, height: 2.1 },
    { at: F.hug, look: [M.x, .9, M.z + .8], angle: -.2, distance: 4, height: 2.6 },
    { at: F.walk, look: [1.1, .9, 3.8], angle: .2, distance: 6, height: 2 },
    { at: F.wave, look: [1.4, 1, 5.6], angle: -2.85, distance: 4, height: .9 },
    { at: F.far, look: [M.x, 1.4, out.z], angle: .35, distance: 3.4, height: .6 },
  ];

  function act(t, passed) {
    pigs.forEach((pig, i) => {
      const home = L.pigs[i], u = span(t, [S.walk[0] + i * S.stagger, S.walk[1] + i * S.stagger]);
      const { position, yaw } = walks[i].progress(smooth(u));
      const toMother = facing(L.front[i], M);
      // Facing us, then to their mother as she speaks, then down the path, and back to wave.
      const stood = turnTo(0, toMother, smooth((t - F.big + .5) / 1.5));
      Object.assign(pig.travel, {
        x: position[0], z: position[2], weight: 1,
        yaw: turnTo(turnTo(stood, yaw, smooth(u / .15)), home.yaw, smooth((u - .85) / .15)),
        walk: walking(u),
        wave: between(t, S.wave[0] + i * .4, S.wave[1], 1),
      });
    });
    const go = span(t, S.mother), back = span(t, S.back), h = mother.travel;
    h.weight = 1;
    h.x = M.x;
    h.z = M.z + (out.z - M.z) * (smooth(go) - smooth(back));
    h.yaw = turnTo(turnTo(M.yaw, Math.PI, smooth(back / .2) * (1 - smooth((back - .8) / .2))), M.yaw, smooth((back - .8) / .2));
    h.walk = walking(go) + walking(back);
    h.wave = between(t, S.wave[0] - .3, F.end - .5, 1.2);
    for (const [k, when] of [F.morning + 3, F.family + 3].entries()) if (passed(when + k)) for (const pig of pigs) pig.onTap(); // a flute, a hat toss, a salute
    if (passed(F.big + 1) && !mother.busy) mother.onTap(); // the handkerchief
    if (passed(F.hug + 1.5) && !mother.busy) mother.onTap(); // the hug
    if (passed(S.wave[0])) { sound('pigWave'); sound('hanky'); }
  }

  return createFilm({ drift: .22, duration: F.end, shots, captionTimes: [F.morning, F.family, F.big, F.build, F.hug, F.walk, F.wave, F.far], act,
    start() { for (const pig of [mother, ...pigs]) pig.reset(); }, // their taps start from the first reaction
    reset() { for (const { travel } of [mother, ...pigs]) travel.weight = travel.walk = travel.wave = 0; } });
}
