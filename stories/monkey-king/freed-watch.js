import { createFilm, timeMap } from '../../core/story-watch.js';

export const FREED_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [10, 2.28], [20, 3.19], [30, 4.62], [40, 5.42], [50, 8.15], [50.15, 8.2], [51.24, 9.12], [60, 11.1], [70, 14]];
const storyTime = timeMap(pace);
export const FREED_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createFreedFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-2.2, 1.55, 11.3], angle: 3.39, distance: 5.9, height: 1.23 },
    { at: 10, look: [-2.05, 1.65, 4.35], angle: 1.96, distance: 6.1, height: 1.24 },
    { at: 20, look: [0.43, 0.94, -4.52], angle: 0.55, distance: 4.5, height: 1.1 },
    { at: 30, look: [-1.02, 1.8, -0.58], angle: -0.69, distance: 4.95, height: 1.07 },
    { at: 40, look: [-0.42, 3.65, -4.85], angle: 0.17, distance: 8.5, height: 1.45 },
    { at: 50, look: [0.61, 1.76, -3.68], angle: 0.42, distance: 5.55, height: 1.12 },
    { at: 60, look: [-0.19, 1.46, -1.15], angle: 0.56, distance: 5.25, height: 1.15 },
  ];
  return createFilm({
    duration: FREED_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(FREED_TIME(cue))); },
  });
}
