import { createFilm, timeMap } from '../../core/story-watch.js';

export const COTTAGE_FILM = Object.freeze({ end: 70 });
// Match the story actions to the film's pace while retaining the original poses and routes.
const pace = [[0,0], [8,2.45], [10,2.65], [20,4.75], [30,6.55], [40,8.3], [49,9.85], [52,10.05], [59.9,11.55], [60,11.6], [68.5,13.62], [70,14]];
const storyTime = timeMap(pace);
export const COTTAGE_STEPS = timeMap(pace.map(([film, story]) => [story, film]));

export function createCottageFilm({ setTime, resetPose, sound }) {
  const shots = [
    { at: 0, look: [-3.95, 0.83, 1.39], angle: 1.2, distance: 2.85, height: 0.55 },
    { at: 10, look: [-2.5, 1.85, -2.2], angle: 1.3, distance: 3.1, height: 0.28 },
    { at: 20, look: [2.5, 1.04, 1.42], angle: -1.42, distance: 3.15, height: 0.42 },
    { at: 30, look: [-0.5, 0.85, -1.64], angle: 0.55, distance: 2.9, height: 0.6 },
    { at: 40, look: [1.45, 0.8, -0.92], angle: 0.88, distance: 3.6, height: 0.7 },
    { at: 50, look: [3.95, 1.27, -4.03], angle: -1.22, distance: 2.18, height: 0.35 },
    { at: 60, look: [-2.05, 0.8, 1.24], angle: 1.29, distance: 3.1, height: 0.68 },
  ];
  return createFilm({
    duration: COTTAGE_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .12, start: resetPose,
    act(t, passed) {
      setTime(storyTime(t));
      if (passed(2)) sound('creak');
      if (passed(8.2)) sound('splash');
      if (passed(12)) sound('hello');
      if (passed(21.5)) sound('cluck');
      if (passed(25)) sound('pop');
      if (passed(33)) sound('purr');
      if (passed(49.4)) sound('longing');
      if (passed(65)) sound('creak');
    },
  });
}
