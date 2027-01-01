import { createFilm } from '../../core/story-watch.js';

export const HATCH_FILM = Object.freeze({ nest: 0, peep: 8, small: 16, large: 27, wait: 35.5, hatch: 44, face: 51, wonder: 59, welcome: 67, end: 77 });
const F = HATCH_FILM;
export const HATCH_STEPS = Object.freeze({
  tuck: [1.6, 6.2], listen: [8.6, 10.8], rise: [10.9, 12.3], walk: [12.3, 15.3], cracks: [17.6, 19.9, 22.1, 24.2],
  approach: [27.6, 29.7], knock: [30, 33], back: [33.2, 35], gather: [35.6, 37.4], nudge: [37.2, 39.2], still: [39.6, 42.6],
  wobble: [43.4, 46.2], hatch: [46.2, 47.2], shake: [48.4, 50], blink: [51, 57.5], step: [53.8, 56.2], preen: [56.4, 58.6],
  wonder: [59.4, 67], look: [61.8, 66.6], welcome: [67.5, 76], settle: F.end,
});

export function createHatchFilm({ setTime, resetPose, sound }) {
  const S = HATCH_STEPS;
  const shots = [
    { at: F.nest, look: [-.06, .72, .02], angle: .36, distance: 3.45, height: 1.34 },
    { at: F.peep, look: [-.6, .7, .02], angle: .1, distance: 3.7, height: 1.3 },
    { at: F.small, look: [-.32, .46, .1], angle: -.04, distance: 3.75, height: 1.62 },
    { at: F.large, look: [-.75, .76, -.5], angle: .16, distance: 3.2, height: 1.3 },
    { at: F.wait, look: [-.4, .6, -.3], angle: -.1, distance: 4, height: 1.5 },
    { at: F.hatch, look: [-.02, .72, -.66], angle: .04, distance: 3, height: 1.3 },
    { at: F.face, look: [.26, .8, -.02], angle: .42, distance: 2.85, height: 1.2, drift: .1 },
    { at: F.wonder, look: [-.3, .6, .1], angle: .17, distance: 3.95, height: 1.42 },
    { at: F.welcome, look: [-.34, .74, .28], angle: .32, distance: 3.5, height: 1.24 },
  ];
  return createFilm({
    duration: F.end, shots, captionTimes: shots.map(s => s.at), drift: .17,
    start: resetPose,
    act(t, passed) {
      setTime(t);
      if (passed(S.listen[0])) sound('peeps');
      if (passed(S.rise[0] + .1)) sound('quack');
      for (const c of S.cracks) {
        if (passed(c - .7)) sound('crack');
        if (passed(c)) sound('pop');
        if (passed(c + .5)) sound('peep');
      }
      if (passed(S.knock[0] + .45) || passed(S.knock[0] + 1.45)) sound('knock');
      if (passed(S.nudge[0])) sound('crack');
      if (passed(S.still[0] + .8)) sound('wonder');
      if (passed(S.wobble[0] + .5)) sound('crack');
      if (passed(S.hatch[0] - .25)) sound('hatch');
      if (passed(S.shake[0])) sound('flutter');
      if (passed(S.blink[0] + .8) || passed(S.preen[0])) sound('cheep');
      if (passed(S.wonder[0] + .5)) sound('peeps');
      if (passed(S.look[0] + .4)) sound('sad');
      if (passed(S.welcome[0] + .9)) sound('welcome');
    },
  });
}
