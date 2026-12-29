import { createFilm, timeMap } from '../../core/story-watch.js';

export const WEST_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [10, 2.5], [20, 3.88], [30, 5.16], [40, 8.2], [50, 9.65], [51, 10.1], [52, 10.72], [60, 11.55], [70, 14]];
const storyTime = timeMap(pace);
export const WEST_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createWestFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-5.75, 1.2, 2.72], angle: 0.74, distance: 4.7, height: 1.15 },
    { at: 10, look: [-3.6, 1.52, 6.39], angle: 0.51, distance: 6.5, height: 1.2 },
    { at: 20, look: [-4.47, 1.46, 3.73], angle: 0.29, distance: 5.75, height: 1.19 },
    { at: 30, look: [0.86, 1.44, 2.57], angle: 0.87, distance: 8.2, height: 1.45 },
    { at: 40, look: [5.62, 1.14, 4.22], angle: 1.48, distance: 5.8, height: 1.77 },
    { at: 50, look: [5.23, 1.65, 2.18], angle: 0.7, distance: 6.65, height: 1.42 },
    { at: 60, look: [5.34, 1.63, -1.33], angle: 0.44, distance: 7.35, height: 1.62 },
  ];
  return createFilm({
    duration: WEST_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(WEST_TIME(cue))); },
  });
}
