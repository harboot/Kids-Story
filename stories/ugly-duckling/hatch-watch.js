import { createFilm } from '../../core/story-watch.js';

export const HATCH_FILM = Object.freeze({ nest: 0, small: 10, large: 20, hatch: 30, face: 40, wonder: 50, welcome: 60, end: 70 });
const F = HATCH_FILM;
export const HATCH_STEPS = Object.freeze({
  rise: [4, 6], walk: [6, 9.7], cracks: [11.3, 13.7, 16.1, 18.5],
  approach: [22, 24.8], knock: [25, 28.1], back: [28.6, 30.6],
  wobble: [29.4, 33.2], hatch: [33.2, 34.25], blink: [35, 44.4],
  step: [41, 43.25], wonder: [50, 60], welcome: [60.5, 68.4], settle: F.end,
});

export function createHatchFilm({ setTime, resetPose, sound }) {
  const S = HATCH_STEPS;
  const shots = [
    { at: F.nest, look: [-.22, .64, .02], angle: .42, distance: 4.15, height: 1.36 },
    { at: F.small, look: [-.23, .55, .23], angle: .02, distance: 4.1, height: 1.42 },
    { at: F.large, look: [-.57, .65, -.42], angle: .12, distance: 3.5, height: 1.38 },
    { at: F.hatch, look: [-.12, .7, -.60], angle: -.05, distance: 3.08, height: 1.35 },
    { at: F.face, look: [.22, .82, -.10], angle: .41, distance: 3.10, height: 1.30 },
    { at: F.wonder, look: [-.28, .66, .12], angle: .19, distance: 4.03, height: 1.37 },
    { at: F.welcome, look: [-.45, .74, .24], angle: .30, distance: 4.22, height: 1.29 },
  ];
  return createFilm({
    duration: F.end, shots, captionTimes: shots.map(s => s.at), drift: .17,
    start: resetPose,
    act(t, passed) {
      setTime(t);
      if (passed(S.rise[0] + .2)) sound('quack');
      for (const c of S.cracks) {
        if (passed(c - .45)) sound('crack');
        if (passed(c)) sound('peep');
      }
      if (passed(S.knock[0] + .45) || passed(S.knock[0] + 1.43)) sound('knock');
      if (passed(S.hatch[0] - .25)) sound('hatch');
      if (passed(S.blink[0]) || passed(42.2)) sound('cheep');
      if (passed(S.wonder[0] + .5)) sound('wonder');
      if (passed(S.welcome[0] + 1.1)) sound('welcome');
    },
  });
}
