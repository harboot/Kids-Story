import { createFilm, timeMap } from '../../core/story-watch.js';

export const PUMPKIN_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [10, 1.72], [20, 3.65], [27.55, 4.69], [29.22, 6.01], [30, 6.17], [40, 7.72], [50, 9.25], [60, 11.36], [70, 13.8]];
const storyTime = timeMap(pace);
export const PUMPKIN_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createPumpkinFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [5.93, 1.73, -8.39], angle: -.42, distance: 7.35, height: 1.2 },
    { at: 10, look: [3.74, 1.58, -4.55], angle: -.46, distance: 6.8, height: 1.35 },
    { at: 20, look: [2.56, 1.37, -3.31], angle: -.22, distance: 5.85, height: 1.51 },
    { at: 30, look: [1.85, .86, -2.28], angle: -.24, distance: 4.5, height: 1.19 },
    { at: 40, look: [1.22, .79, -1.19], angle: .24, distance: 3.45, height: .98 },
    { at: 50, look: [.62, 1.14, -.66], angle: .18, distance: 4.2, height: 1.14 },
    { at: 60, look: [.08, 1.5, .17], angle: .33, distance: 4.1, height: .95 },
  ];
  return createFilm({
    duration: PUMPKIN_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(PUMPKIN_TIME(cue))); },
  });
}
