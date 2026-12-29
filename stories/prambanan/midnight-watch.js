import { createFilm, timeMap } from '../../core/story-watch.js';

export const MIDNIGHT_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [10, 1.2], [20, 2.62], [30, 3.72], [40, 5.72], [50, 7.34], [60, 8.58], [70, 10.6]];
const storyTime = timeMap(pace);
export const MIDNIGHT_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createMidnightFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-.9, 1.32, 1.65], angle: -.26, distance: 5.3, height: 1.16 },
    { at: 10, look: [-.96, 1.52, 1.09], angle: -.29, distance: 5.1, height: 1.14 },
    { at: 20, look: [1.72, 1.9, -.75], angle: -.25, distance: 6.5, height: 1.18 },
    { at: 30, look: [4.24, 2.15, -3.82], angle: -.35, distance: 7.35, height: 1.42 },
    { at: 40, look: [4.59, 3.25, -4.36], angle: -.18, distance: 8.9, height: 1.48 },
    { at: 50, look: [.05, 2.65, -4.7], angle: .05, distance: 10.6, height: 1.62 },
    { at: 60, look: [4.25, 3.42, -4.12], angle: -.08, distance: 9.3, height: 1.57 },
  ];
  return createFilm({
    duration: MIDNIGHT_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(MIDNIGHT_TIME(cue)), t); },
  });
}
