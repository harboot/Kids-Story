import { createFilm, timeMap } from '../../core/story-watch.js';

export const WINTER_FILM = Object.freeze({ end: 70 });
// Match the story actions to the film's pace while retaining the original poses and routes.
const pace = [[0,0], [10,1.9], [20,4.2], [30,5.85], [40,7.6], [50,8.95], [60,11.4], [70,13]];
const storyTime = timeMap(pace);
export const WINTER_STEPS = timeMap(pace.map(([film, story]) => [story, film]));

export function createWinterFilm({ setTime, resetPose, sound }) {
  const shots = [
    { at: 0, look: [1.1, 0.57, 1.85], angle: 1.72, distance: 3, height: 1 },
    { at: 10, look: [-3.95, 1.4, 4.7], angle: 2.65, distance: 5.3, height: 0.58 },
    { at: 20, look: [-0.25, 1, 3.28], angle: 3.26, distance: 4.25, height: 0.5 },
    { at: 30, look: [0.79, 0.85, 2.27], angle: 1.1, distance: 3.1, height: 0.64 },
    { at: 40, look: [0.56, 1.45, 2.62], angle: 1.75, distance: 3.7, height: 0.45 },
    { at: 50, look: [2.47, 1.4, 4.58], angle: -0.38, distance: 5.2, height: 0.7 },
    { at: 60, look: [4.13, 1.67, 5.92], angle: -2.36, distance: 4.6, height: 0.5 },
  ];
  return createFilm({
    duration: WINTER_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .12, start: resetPose,
    act(t, passed) {
      setTime(storyTime(t));
      if (passed(1)) sound('sad');
      if (passed(10.4)) sound('crunch');
      if (passed(22)) sound('hello');
      if (passed(33)) sound('comfort');
      if (passed(45)) sound('cheep');
      if (passed(51)) sound('crunch');
      if (passed(67)) sound('welcome');
    },
  });
}
