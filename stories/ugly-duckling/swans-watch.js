import { createFilm } from '../../core/story-watch.js';

const CUT = { alone: 0, leaf: 9, call: 18, flock: 26, wings: 35, over: 43.5, sunset: 52, chase: 60, wish: 69 };
export const SWANS_FILM = Object.freeze({ ...CUT, cuts: Object.freeze(Object.values(CUT).slice(1)), end: 80 });
const F = SWANS_FILM;
export const SWANS_STEPS = Object.freeze({
  swim: [.4, 8.6], drift: [9.3, 12.2], nudge: [13, 14], float: [13.5, 17.5],
  hear: [18.8, 25.4], turn: 20.4, flight: [F.flock, F.chase], watch: [26, 59], duck: [39.4, 42],
  chase: [60.3, 68.4], feather: [69.2, 75], notice: [71.6, 76.4], settle: F.end,
});

export function createSwansFilm({ layout, setTime, resetPose, sound }) {
  const S = SWANS_STEPS, [x, , z] = layout.swim.at(-1);
  const shots = [
    { at: F.alone, look: [1.5, .7, -2.1], angle: -.95, distance: 4.4, height: 1.35, push: .08 },
    { at: F.leaf, look: [x - .55, .45, z], angle: -.3, distance: 3, height: 1 },
    { at: F.call, look: [x + .1, .72, z], angle: .75, distance: 2.7, height: .8 },
    { at: F.flock, look: [2.4, 2.9, -1.2], angle: -1.95, distance: 7.4, height: -.7, push: .05 },
    { at: F.wings, look: [1.2, 3.7, -1.5], angle: .35, distance: 8, height: .3 },
    { at: F.over, look: [-3.7, 2.7, -3.7], angle: 1.15, distance: 6.6, height: -.7 },
    { at: F.sunset, look: [-15.6, 5.3, -10.6], angle: .72, distance: 8.6, height: -1.3, push: .05 },
    { at: F.chase, look: [-2.7, .65, -3.1], angle: -1.62, distance: 4.7, height: 1.1 },
    { at: F.wish, look: [x + .4, .62, z + .1], angle: layout.settle + .25, distance: 2.9, height: .9 },
  ];
  return createFilm({
    duration: F.end, shots, captionTimes: shots.map(shot => shot.at), drift: .12, start: resetPose,
    act(t, passed) {
      setTime(t);
      if (passed(2)) sound('rustle');
      if (passed(S.nudge[0] + .3)) sound('plop');
      if (passed(S.hear[0] - .2) || passed(28) || passed(53)) sound('trumpet');
      if (passed(36.4) || passed(40) || passed(45)) sound('flutter');
      if (passed(S.chase[0] + .5) || passed(64.6)) sound('cheep');
      if (passed(S.chase[0] + 1.4) || passed(66)) sound('slosh');
      if (passed(S.feather[0] + 1)) sound('wonder');
      if (passed(S.notice[1] - .4)) sound('longing');
    },
  });
}
