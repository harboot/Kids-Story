import { createFilm, timeMap } from '../../core/story-watch.js';

export const SCROLLS_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [10, 3.25], [20, 5.16], [30, 6.86], [40, 7.77], [43, 8.58], [50, 9.62], [60, 12.75], [65, 13.49], [70, 13.8]];
const storyTime = timeMap(pace);
export const SCROLLS_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createScrollsFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0, 1.58, 4.4], angle: 0.63, distance: 8.25, height: 1.5 },
    { at: 10, look: [0.03, 1.46, -0.9], angle: 1.19, distance: 8.8, height: 1.32 },
    { at: 20, look: [0.4, 1.75, -0.84], angle: 0.8, distance: 7.8, height: 1.38 },
    { at: 30, look: [0, 1.87, 1.77], angle: 0.62, distance: 7.5, height: 1.12 },
    { at: 40, look: [0, 2.11, 1.93], angle: 0.67, distance: 8.1, height: 1.23 },
    { at: 50, look: [-1.83, 3.05, 2.38], angle: 0.62, distance: 11.2, height: 1.72 },
    { at: 60, look: [0.03, 2.74, 1.7], angle: 0.47, distance: 8.7, height: 1.4 },
  ];
  return createFilm({
    duration: SCROLLS_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(SCROLLS_TIME(cue))); },
  });
}
