import { createFilm } from '../../core/story-watch.js';

const CUT = { ice: 0, cold: 9, walk: 17.5, point: 26.5, kneel: 34.5, wrap: 43, lift: 52, home: 61, cosy: 70.5 };
export const WINTER_FILM = Object.freeze({ ...CUT, cuts: Object.freeze(Object.values(CUT).slice(1)), end: 82 });
const F = WINTER_FILM;
export const WINTER_STEPS = Object.freeze({
  pad: [.5, 5], slip: [4.9, 5.9], sitting: [5.2, 7.6], cold: [9, 48], flake: [11, 15.4],
  walk: [17.4, 26], point: [27.4, 32], see: [28.6, 34],
  come: [34.6, 37.6], kneel: [37.8, 54.2], untie: [39.4, 41.8], wrap: [44, 47.6], lift: [53, 56],
  home: [61.2, 69.6], turn: 70.5, wave: [72.6, 76.6], snuggle: [76, 80.6], settle: F.end,
});

export function createWinterFilm({ setTime, resetPose, sound }) {
  const S = WINTER_STEPS;
  const shots = [
    { at: F.ice, look: [.2, .7, .85], angle: .62, distance: 4.6, height: 1.3, push: .08 },
    { at: F.cold, look: [1.1, .62, 1.85], angle: 1.62, distance: 2.5, height: .85 },
    { at: F.walk, look: [-4.7, 1.25, 5], angle: 2.55, distance: 6, height: .5 },
    { at: F.point, look: [-.5, 1.05, 3.1], angle: 3.25, distance: 4.6, height: .5 },
    { at: F.kneel, look: [.3, 1.2, 2.55], angle: 1.95, distance: 4.3, height: .45 },
    { at: F.wrap, look: [.85, .9, 2.3], angle: 1.3, distance: 3, height: .6 },
    { at: F.lift, look: [.65, 1.5, 2.65], angle: 1.75, distance: 3.8, height: .4 },
    { at: F.home, look: [2.5, 1.35, 4.6], angle: -.38, distance: 5.4, height: .7 },
    { at: F.cosy, look: [4.3, 1.65, 6], angle: -2.36, distance: 4.5, height: .4 },
  ];
  return createFilm({
    duration: F.end, shots, captionTimes: shots.map(shot => shot.at), drift: .12, start: resetPose,
    act(t, passed) {
      setTime(t);
      if (passed(S.slip[0] + .1)) sound('stumble');
      if (passed(F.cold + .4)) sound('sad');
      if (passed(17.9) || passed(21) || passed(34.8) || passed(61.4) || passed(65)) sound('crunch');
      if (passed(S.point[0] + .2)) sound('hello');
      if (passed(S.wrap[0] + .3)) sound('comfort');
      if (passed(S.lift[0] + 1.4)) sound('cheep');
      if (passed(S.wave[0] - .4)) sound('welcome');
    },
  });
}
