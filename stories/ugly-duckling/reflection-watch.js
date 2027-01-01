import { createFilm } from '../../core/story-watch.js';

const CUT = { glide: 0, splash: 8, shy: 16, closer: 25, water: 33.5, wonder: 42, me: 50, welcome: 58.5, children: 67.5, happy: 76 };
export const REFLECTION_FILM = Object.freeze({ ...CUT, cuts: Object.freeze(Object.values(CUT).slice(1)), end: 86 });
const F = REFLECTION_FILM;
export const REFLECTION_STEPS = Object.freeze({
  land: [0, 10.6], ruffle: [13, 13.8], swim: [15.6, 24.4], notice: [18, 24], come: [25.2, 33], look: [26.4, 49.2], wow: [43.4, 46.4], turn: [46.8, 48.6],
  joy: [51, 57.4], bow: [60, 66.6], answer: [62.4, 65], clap: [68.2, 75.4], point: [69.4, 72.4], proud: [76.8, F.end], settle: F.end,
});

export function createReflectionFilm({ setTime, resetPose, sound }) {
  const S = REFLECTION_STEPS;
  const shots = [
    { at: F.glide, look: [6.5, 3.1, -6.6], angle: .6, distance: 5.8, height: .4 },
    { at: F.splash, look: [3.5, .75, -3.7], angle: -.83, distance: 4.6, height: 1 },
    { at: F.shy, look: [1.6, .75, -2.5], angle: -.6, distance: 4, height: .8 },
    { at: F.closer, look: [.2, .8, -2.7], angle: .5, distance: 5.3, height: 1.3 },
    { at: F.water, look: [-.3, -.02, -1.45], angle: -.42, distance: 3.2, height: 1.9 },
    { at: F.wonder, look: [.05, .8, -1.75], angle: -.75, distance: 2.9, height: .7 },
    { at: F.me, look: [.3, 1.1, -1.9], angle: -.02, distance: 4.5, height: .75 },
    { at: F.welcome, look: [.1, .95, -2.7], angle: .25, distance: 5, height: .9 },
    { at: F.children, look: [-2.2, 1.15, 3.2], angle: 3, distance: 3.6, height: .55 },
    { at: F.happy, look: [.3, 1.2, -2.1], angle: .41, distance: 3.9, height: .6 },
  ];
  return createFilm({
    duration: F.end, shots, captionTimes: shots.map(shot => shot.at), drift: .12, start: resetPose,
    act(t, passed) {
      setTime(t);
      if (passed(1.5)) sound('flutter');
      if (passed(S.land[1] - 1.1)) sound('splash');
      if (passed(F.shy + 1.5)) sound('longing');
      if (passed(F.water + 1.5)) sound('wonder');
      if (passed(S.wow[0])) sound('bloom');
      if (passed(S.joy[0]) || passed(S.bow[0] + .5)) sound('trumpet');
      if (passed(S.clap[0] + .3)) sound('clap');
      if (passed(S.proud[0] + .6)) sound('welcome');
    },
  });
}
