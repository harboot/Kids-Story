import { createFilm } from '../../core/story-watch.js';

const CUT = { evening: 0, circle: 9, invite: 18.5, nod: 27, takeoff: 34.5, fly: 43.5, children: 52.5, mother: 60.5, land: 69, home: 78 };
export const HOME_FILM = Object.freeze({ ...CUT, cuts: Object.freeze(Object.values(CUT).slice(1)), end: 89 });
const F = HOME_FILM;
export const HOME_STEPS = Object.freeze({
  gather: [0, 8.4], circle: [9.4, 18.2], invite: [19.4, 25.6], nod: [29, 32.6], ready: [34.5, 36], fly: [35.8, 76.4], cheer: [45, 60],
  wave: [53.6, 59.8], spot: [62, 68.4], call: [64, 65.6], touch: 75.6, cuddle: [78.4, 81], dusk: [26, 80], settle: F.end,
});

export function createHomeFilm({ setTime, resetPose, sound }) {
  const S = HOME_STEPS;
  const shots = [
    { at: F.evening, look: [0, 1.1, -3.4], angle: 2.44, distance: 5.8, height: 1.7 },
    { at: F.circle, look: [0, 1.12, -3.4], angle: 2.88, distance: 5.9, height: 1.6 },
    { at: F.invite, look: [1, 1.15, -3.1], angle: 2.72, distance: 4.5, height: .8 },
    { at: F.nod, look: [.05, 1.15, -3.35], angle: 2.15, distance: 3.2, height: .45 },
    { at: F.takeoff, look: [3.1, 2, -3.3], angle: 3.1, distance: 7, height: 1.1 },
    { at: F.fly, look: [.65, 4.05, .8], angle: 2.84, distance: 8.55, height: 1.2 },
    { at: F.children, look: [-2.2, 1.25, 3.2], angle: 3, distance: 3.8, height: .4 },
    { at: F.mother, look: [7.9, .75, -1.6], angle: -1.2, distance: 2.9, height: .75 },
    { at: F.land, look: [-1.9, 1.7, -2.9], angle: 2.65, distance: 7.2, height: 1.3 },
    { at: F.home, look: [0, 1.16, -3.4], angle: 2.7, distance: 5.15, height: .99 },
  ];
  return createFilm({
    duration: F.end, shots, captionTimes: shots.map(shot => shot.at), drift: .12, start: resetPose,
    act(t, passed) {
      setTime(t);
      if (passed(1.5)) sound('wonder');
      if (passed(S.circle[0] + 2)) sound('glide');
      if (passed(S.invite[0] + .4)) sound('trumpet');
      if (passed(S.nod[0])) sound('comfort');
      if (passed(S.fly[0] + .2)) sound('takeoff');
      if (passed(S.cheer[0] + 9)) sound('clap');
      if (passed(S.call[0])) sound('quack');
      if (passed(S.call[1] + .8)) sound('hello');
      if (passed(S.touch)) sound('splash');
      if (passed(S.cuddle[1])) sound('welcome');
    },
  });
}
