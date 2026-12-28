import { createFilm } from '../../core/story-watch.js';

export const SWIM_FILM = Object.freeze({ bank: 0, water: 10, wait: 20, splash: 30, swim: 40, round: 50, proud: 60, end: 70 });
const F = SWIM_FILM;
export const SWIM_STEPS = Object.freeze({
  lead: [1.5, 14.1], hops: [12.7, 14.85, 16.95, 19.1], follow: [12.5, 26.6], doubt: [26.6, 33.85],
  jump: [34, 34.78], bob: [34.78, 37.4], glide: [39, 56], cheer: [60.7, 69.0], settle: F.end,
});

export function createSwimFilm({ setTime, resetPose, sound, frog }) {
  const S = SWIM_STEPS;
  const shots = [
    { at: F.bank, look: [-.81, .58, 1.23], angle: .025, distance: 5.95, height: 1.48 },
    { at: F.water, look: [-5.69, .55, .42], angle: .045, distance: 5.65, height: 1.52 },
    { at: F.wait, look: [-2.35, .60, .72], angle: .49, distance: 3.91, height: 1.49 },
    { at: F.splash, look: [-4.16, .66, .27], angle: .02, distance: 4.52, height: 2.47 },
    { at: F.swim, look: [-7.27, .58, .16], angle: -.12, distance: 5.85, height: 1.48 },
    { at: F.round, look: [-6.92, .64, 1.46], angle: .10, distance: 5.12, height: 1.53 },
    { at: F.proud, look: [-6.72, .72, 1.17], angle: .17, distance: 4.28, height: 1.38 },
  ];
  return createFilm({
    duration: F.end, shots, captionTimes: shots.map(s => s.at), drift: .14,
    start: resetPose,
    act(t, passed) {
      setTime(t);
      if (passed(S.lead[0] + .2)) sound('quack');
      if (passed(10.8)) sound('splash');
      for (const hop of S.hops) {
        if (passed(hop)) sound('peep');
        if (passed(hop + .54)) sound('plop');
      }
      if (passed(S.doubt[0] + .4)) sound('cheep');
      if (passed(S.jump[1] - .08)) { sound('bigSplash'); frog.start(); }
      if (passed(S.glide[0] + .6)) sound('glide');
      if (passed(51.8)) sound('wonder');
      if (passed(S.cheer[0])) sound('welcome');
      if (passed(S.cheer[0] + 1.2)) sound('peeps');
    },
  });
}
