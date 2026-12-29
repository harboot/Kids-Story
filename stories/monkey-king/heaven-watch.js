import { createFilm, timeMap } from '../../core/story-watch.js';

export const HEAVEN_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [9.85, 2.39], [11, 3.01], [20, 3.88], [30, 5.04], [40, 7.02], [50, 9.18], [59, 10.84], [60, 10.96], [70, 13.6]];
const storyTime = timeMap(pace);
export const HEAVEN_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createHeavenFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [3.5, 2.2, 4.7], angle: -2.02, distance: 9.5, height: 0.7 },
    { at: 10, look: [-3.02, 1.46, 0.83], angle: 0.56, distance: 5.25, height: 1.13 },
    { at: 20, look: [-3.8, 1.38, 0.69], angle: 0.73, distance: 4.5, height: 1.07 },
    { at: 30, look: [0.21, 1.29, -4.4], angle: 0.44, distance: 7.45, height: 1.43 },
    { at: 40, look: [-2.72, 1.3, 0.75], angle: 0.44, distance: 6.65, height: 1.39 },
    { at: 50, look: [0.89, 1.42, -1.29], angle: 0.92, distance: 5.8, height: 1.17 },
    { at: 60, look: [0.15, 1.76, -10.45], angle: 0.13, distance: 6.45, height: 1.24 },
  ];
  return createFilm({
    duration: HEAVEN_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(HEAVEN_TIME(cue))); },
  });
}
