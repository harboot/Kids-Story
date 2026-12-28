import { createFilm, timeMap } from '../../core/story-watch.js';

export const SPRING_FILM = Object.freeze({ end: 70 });
// Match the story actions to the film's pace while retaining the original poses and routes.
const pace = [[0,0], [10,2], [20,3.65], [30,5.3], [40,6.95], [50,8.7], [60,10.95], [70,12.6]];
const storyTime = timeMap(pace);
export const SPRING_STEPS = timeMap(pace.map(([film, story]) => [story, film]));

export function createSpringFilm({ setTime, resetPose, sound }) {
  const shots = [
    { at: 0, look: [-5.96, 0.95, 3.6], angle: 1.56, distance: 4, height: 0.75 },
    { at: 10, look: [-3.65, 1.05, 3.4], angle: 1.22, distance: 3.6, height: 0.76 },
    { at: 20, look: [-2.82, 0.85, 2.94], angle: 1.43, distance: 4.2, height: 0.83 },
    { at: 30, look: [-1.58, 2.06, 2.04], angle: 0.88, distance: 4.8, height: 1.27 },
    { at: 40, look: [0.67, 5.63, -0.8], angle: 1.23, distance: 5.5, height: 1.32 },
    { at: 50, look: [2.59, 4.92, -5.31], angle: 0.84, distance: 5.8, height: 1.19 },
    { at: 60, look: [3, 2.05, -8.1], angle: 2.78, distance: 4.15, height: 0.82 },
  ];
  return createFilm({
    duration: SPRING_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .12, start: resetPose,
    act(t, passed) {
      setTime(storyTime(t));
      if (passed(3)) sound('cheep');
      if (passed(15.3)) sound('wonder');
      if (passed(25)) sound('flutter');
      if (passed(41)) sound('bloom');
      if (passed(56)) sound('trumpet');
      if (passed(66)) sound('welcome');
    },
  });
}
