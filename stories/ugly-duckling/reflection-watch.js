import { createFilm, timeMap } from '../../core/story-watch.js';

export const REFLECTION_FILM = Object.freeze({ end: 70 });
// Match the story actions to the film's pace while retaining the original poses and routes.
const pace = [[0,0], [10,1.65], [20,3.5], [30,5.3], [40,7.04], [50,8.65], [60,10.8], [70,13]];
const storyTime = timeMap(pace);
export const REFLECTION_STEPS = timeMap(pace.map(([film, story]) => [story, film]));

export function createReflectionFilm({ setTime, resetPose, sound }) {
  const shots = [
    { at: 0, look: [6.25, 2.09, -6.43], angle: 0.6, distance: 5.1, height: 0.6 },
    { at: 10, look: [3.45, 0.68, -3.55], angle: -0.83, distance: 4.5, height: 1.02 },
    { at: 20, look: [1.51, 0.7, -2.41], angle: -0.6, distance: 4, height: 0.88 },
    { at: 30, look: [-0.18, 0.35, -1.56], angle: 0.34, distance: 3.75, height: 1.32 },
    { at: 40, look: [0.23, 0.98, -1.84], angle: -0.52, distance: 3.05, height: 0.6 },
    { at: 50, look: [0.17, 1.02, -2.62], angle: 0.19, distance: 5.05, height: 0.88 },
    { at: 60, look: [0.27, 1.22, -2.1], angle: 0.41, distance: 3.75, height: 0.61 },
  ];
  return createFilm({
    duration: REFLECTION_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .12, start: resetPose,
    act(t, passed) {
      setTime(storyTime(t));
      if (passed(2)) sound('flutter');
      if (passed(13)) sound('splash');
      if (passed(31)) sound('wonder');
      if (passed(38.2)) sound('bloom');
      if (passed(48)) sound('trumpet');
      if (passed(54)) sound('clap');
      if (passed(64)) sound('welcome');
    },
  });
}
