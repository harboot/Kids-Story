import { createFilm } from '../../core/story-watch.js';

const CUT = { door: 0, grown: 9, spread: 17.5, run: 25.5, rise: 33, orchard: 41, lake: 49.5, swans: 57.5, land: 65, heart: 73.5 };
export const SPRING_FILM = Object.freeze({ ...CUT, cuts: Object.freeze(Object.values(CUT).slice(1)), end: 83 });
const F = SPRING_FILM;
export const SPRING_STEPS = Object.freeze({
  out: [1.2, 8.2], greet: [2.4, 7], preen: [10.2, 13], ruffle: [13.6, 14.4], admire: [14.8, 17.2],
  spread: [18.6, 25.2], run: [27, 33], cheer: [28.5, 40.8], rise: [33, 41.4], over: [40.6, 50], toLake: [49, 58],
  call: [59.4, 63.6], land: [65, 71], touch: [70.2, 72], gaze: [72, 82], heart: [75.6, 80.6], settle: F.end,
});

export function createSpringFilm({ setTime, resetPose, sound }) {
  const S = SPRING_STEPS;
  const shots = [
    { at: F.door, look: [-4.5, 1.15, 3.5], angle: 1.5, distance: 5.6, height: .75 },
    { at: F.grown, look: [-3.6, .85, 3.4], angle: 1.1, distance: 2.9, height: .5 },
    { at: F.spread, look: [-3.6, .95, 3.4], angle: 1.42, distance: 4, height: .45 },
    { at: F.run, look: [-1.3, 1, 3.1], angle: .42, distance: 6, height: .7 },
    { at: F.rise, look: [2.6, 2.2, 1.9], angle: .2, distance: 5.9, height: -.1 },
    { at: F.orchard, look: [-1.2, 5.6, -.9], angle: .8, distance: 6.3, height: 1.6 },
    { at: F.lake, look: [2.4, 4.5, -6], angle: -.24, distance: 6.6, height: 2.1 },
    { at: F.swans, look: [3.8, .9, -18.1], angle: -.1, distance: 6.6, height: 1.75 },
    { at: F.land, look: [3.1, 2.4, -7.3], angle: -1.45, distance: 5.4, height: .7 },
    { at: F.heart, look: [3, 2.05, -8.1], angle: 2.78, distance: 4.1, height: .8 },
  ];
  return createFilm({
    duration: F.end, shots, captionTimes: shots.map(shot => shot.at), drift: .12, start: resetPose,
    act(t, passed) {
      setTime(t);
      if (passed(.5)) sound('creak');
      if (passed(4)) sound('cheep');
      if (passed(S.ruffle[0])) sound('rustle');
      if (passed(S.spread[0] + .4)) sound('wonder');
      if (passed(S.run[0] + .4) || passed(F.rise + .5) || passed(S.land[1] - 2)) sound('flutter');
      if (passed(S.cheer[0] + 1)) sound('clap');
      if (passed(F.orchard + 1.5)) sound('bloom');
      if (passed(S.call[0])) sound('trumpet');
      if (passed(S.heart[0])) sound('longing');
    },
  });
}
