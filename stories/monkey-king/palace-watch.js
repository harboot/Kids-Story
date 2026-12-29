import { createFilm, timeMap } from '../../core/story-watch.js';

export const PALACE_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [10, 2.8], [20, 5.56], [30, 7.12], [40, 8.57], [50, 9.65], [60, 11.96], [70, 13.8]];
const storyTime = timeMap(pace);
export const PALACE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createPalaceFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [2.64, 3.8, 5.38], angle: 0.33, distance: 6.25, height: 0.74 },
    { at: 10, look: [-0.18, 1.43, -2.19], angle: 0.56, distance: 6.55, height: 1.12 },
    { at: 20, look: [-0.98, 1.17, -1.66], angle: -0.42, distance: 5.1, height: 1.13 },
    { at: 30, look: [2.57, 1.25, -1.41], angle: 0.32, distance: 5, height: 1.18 },
    { at: 40, look: [1.85, 3.21, -3.23], angle: 0.21, distance: 7.2, height: 0.92 },
    { at: 50, look: [1.75, 1.41, -2.77], angle: 0.18, distance: 4.3, height: 1 },
    { at: 60, look: [0.44, 1.46, -3.33], angle: 0.25, distance: 5.7, height: 1.16 },
  ];
  return createFilm({
    duration: PALACE_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(PALACE_TIME(cue))); },
  });
}
