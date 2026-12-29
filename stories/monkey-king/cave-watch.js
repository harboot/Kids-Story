import { createFilm, timeMap } from '../../core/story-watch.js';

export const CAVE_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [10, 2.14], [10.25, 2.2], [11.45, 3.4], [20, 4.4], [30, 6.17], [40, 7.27], [50, 8.77], [58.3, 10.39], [59.15, 11.2], [60, 11.32], [70, 13.4]];
const storyTime = timeMap(pace);
export const CAVE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createCaveFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [.13, 2.6, -10.77], angle: .53, distance: 6.3, height: 1.14 },
    { at: 10, look: [1.48, 1.56, -8.75], angle: .52, distance: 5.05, height: 1.31 },
    { at: 20, look: [1.57, 1.66, -8.18], angle: .57, distance: 4.65, height: 1.16 },
    { at: 30, look: [1.62, 1.65, -8.52], angle: .78, distance: 4.8, height: 1.19 },
    { at: 40, look: [.92, 1.3, -8.1], angle: .63, distance: 6.3, height: 1.3 },
    { at: 50, look: [.83, 1.47, -4.72], angle: .25, distance: 6.4, height: 1.39 },
    { at: 60, look: [.1, 2.08, -2.96], angle: .08, distance: 5.0, height: 1.11 },
  ];
  return createFilm({
    duration: CAVE_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(CAVE_TIME(cue))); },
  });
}
