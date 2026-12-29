import { createFilm, timeMap } from '../../core/story-watch.js';

export const MOUNTAIN_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [10, 1.45], [20, 3.39], [30, 4.9], [40, 6.24], [50, 8.46], [60, 10.34], [70, 13.9]];
const storyTime = timeMap(pace);
export const MOUNTAIN_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createMountainFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0.5, 1.24, -4.6], angle: 0.27, distance: 4.8, height: 1.16 },
    { at: 10, look: [0, 10.2, -10.4], angle: 0.09, distance: 15.2, height: -1.2 },
    { at: 20, look: [0.21, 4.5, -9.15], angle: 0.08, distance: 13.3, height: 1.42 },
    { at: 30, look: [0.42, 0.98, -4.57], angle: 0.18, distance: 4.75, height: 1.24 },
    { at: 40, look: [-0.38, 3.75, -7.25], angle: -0.4, distance: 11.1, height: 1.83 },
    { at: 50, look: [0.47, 3.72, -7.06], angle: 0.38, distance: 11.2, height: 1.84 },
    { at: 60, look: [1.25, 1.14, -4.25], angle: 0.37, distance: 4.65, height: 1.23 },
  ];
  return createFilm({
    duration: MOUNTAIN_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(MOUNTAIN_TIME(cue))); },
  });
}
