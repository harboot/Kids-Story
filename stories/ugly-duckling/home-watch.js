import { createFilm, timeMap } from '../../core/story-watch.js';

export const HOME_FILM = Object.freeze({ end: 70 });
// Match the story actions to the film's pace while retaining the original poses and routes.
const pace = [[0,0], [10,2.5], [20,4.34], [30,6.4], [40,8.25], [50,10.4], [60,12.41], [70,13.8]];
const storyTime = timeMap(pace);
export const HOME_STEPS = timeMap(pace.map(([film, story]) => [story, film]));

export function createHomeFilm({ setTime, resetPose, sound }) {
  const shots = [
    { at: 0, look: [0, 1.07, -3.41], angle: 2.44, distance: 5.7, height: 1.65 },
    { at: 10, look: [0, 1.12, -3.38], angle: 2.88, distance: 5.7, height: 1.55 },
    { at: 20, look: [0.42, 1.23, -3.17], angle: 2.78, distance: 4.55, height: 0.92 },
    { at: 30, look: [3.3, 2.04, -3.35], angle: 3.1, distance: 6.9, height: 1.15 },
    { at: 40, look: [0.65, 4.05, 0.8], angle: 2.84, distance: 8.55, height: 1.2 },
    { at: 50, look: [-3.26, 2.4, -2.29], angle: 2.65, distance: 7.4, height: 1.44 },
    { at: 60, look: [0, 1.16, -3.4], angle: 2.7, distance: 5.15, height: 0.99 },
  ];
  return createFilm({
    duration: HOME_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .12, start: resetPose,
    act(t, passed) {
      setTime(storyTime(t));
      if (passed(4)) sound('wonder');
      if (passed(22)) sound('trumpet');
      if (passed(30.2)) sound('takeoff');
      if (passed(37)) sound('clap');
      if (passed(46)) sound('trumpet');
      if (passed(59.7)) sound('splash');
      if (passed(65)) sound('welcome');
    },
  });
}
