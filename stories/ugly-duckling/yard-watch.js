import { createFilm } from '../../core/story-watch.js';

export const YARD_FILM = Object.freeze({ gate: 0, stumble: 10, laugh: 20, giggle: 30, pond: 40, alone: 50, comfort: 60, end: 70 });
const F = YARD_FILM;
export const YARD_STEPS = Object.freeze({
  parade: [.5, 18.4], stumble: [13.5, 14.25], laugh: [20.8, 34.3], puff: [24.3, 29.6],
  giggle: [31.7, 36.3], leave: [35.8, 45.8], alone: [45.7, 62.7],
  back: [55.3, 63.7], shelter: [63.8, 69.9], lookUp: [64.8, 69.9], settle: F.end,
});

export function createYardFilm({ layout, resetPose, setTime, sound }) {
  const S = YARD_STEPS;
  const [x,,z] = layout.grey;
  const shots = [
    { at: F.gate, look: [-6.4, .65, 4.7], angle: .73, distance: 5.3, height: 1.45 },
    { at: F.stumble, look: [-3.7, .64, 3.0], angle: .71, distance: 5.5, height: 1.52 },
    { at: F.laugh, look: [-2.95, .85, -.64], angle: 1.12, distance: 5.7, height: 1.42 },
    { at: F.giggle, look: [1.24, .66, 1.05], angle: .07, distance: 5.15, height: 1.61 },
    { at: F.pond, look: [3.67, .65, -.99], angle: -.08, distance: 5.75, height: 1.55 },
    { at: F.alone, look: [x, .76, z], angle: .41, distance: 3.25, height: 1.31 },
    { at: F.comfort, look: [x-.52, .79, z+.28], angle: .39, distance: 3.68, height: 1.44 },
  ];
  return createFilm({
    duration: F.end, shots, captionTimes: shots.map(s => s.at), drift: .15, start: resetPose,
    act(t, passed) {
      setTime(t);
      if (passed(S.parade[0] + .6)) sound('quack');
      if (passed(S.stumble[0] + .23)) sound('stumble');
      if (passed(S.laugh[0] + .35) || passed(29.1)) sound('laugh');
      if (passed(S.puff[0] + .4)) sound('gobble');
      if (passed(22.9)) sound('crow');
      if (passed(S.giggle[0] + .4)) sound('giggle');
      if (passed(43.7)) sound('splash');
      if (passed(S.alone[0] + .6)) sound('sad');
      if (passed(S.shelter[0] + .3)) sound('comfort');
    },
  });
}
