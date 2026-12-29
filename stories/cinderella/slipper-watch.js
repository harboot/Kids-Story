import { createFilm, timeMap } from '../../core/story-watch.js';

export const SLIPPER_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [9, 1.3], [18, 3.35], [19.2, 4.15], [20, 4.32], [28.8, 6.95], [30, 7.75], [40, 9.42], [50, 10.65], [60, 12.15], [70, 13.8]];
const storyTime = timeMap(pace);
export const SLIPPER_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createSlipperFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [1.19, 1.39, -3.4], angle: .08, distance: 5.15, height: 1.09 },
    { at: 9, look: [1.05, .95, -2.46], angle: -.67, distance: 3.85, height: 1.35 },
    { at: 20, look: [1.03, .96, -2.48], angle: -.48, distance: 4.2, height: 1.28 },
    { at: 30, look: [-.61, 1.37, -.49], angle: -.17, distance: 4.65, height: 1.05 },
    { at: 40, look: [1.08, .9, -2.41], angle: -.63, distance: 3.85, height: 1.28 },
    { at: 50, look: [1.04, 1.2, -2.29], angle: -.53, distance: 3.6, height: 1.08 },
    { at: 60, look: [.66, 1.28, -.77], angle: .29, distance: 5.15, height: 1.03 },
  ];
  return createFilm({
    duration: SLIPPER_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(SLIPPER_TIME(cue))); },
  });
}
