import { createFilm, timeMap } from '../../core/story-watch.js';

export const WORRY_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [3, .16], [8, 2.14], [10, 2.4], [20, 3.6], [30, 5.25], [40, 6.68], [50, 8.18], [60, 9.28], [70, 10.8]];
const storyTime = timeMap(pace);
export const WORRY_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createWorryFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [.45, 1.47, -.36], angle: .56, distance: 4.15, height: .89 },
    { at: 10, look: [4.79, 1.89, -.05], angle: -1.46, distance: 5.8, height: .56 },
    { at: 20, look: [28, 3.3, -1.5], angle: -1.39, distance: 14.2, height: 2.8 },
    { at: 30, look: [.95, 1.68, -.05], angle: 1.07, distance: 3.18, height: .87 },
    { at: 40, look: [.95, 1.75, -.05], angle: 1.2, distance: 2.95, height: .65 },
    { at: 50, look: [.95, 1.71, -.05], angle: .87, distance: 3.2, height: .78 },
    { at: 60, look: [.48, 1.57, -.29], angle: .68, distance: 4, height: .87 },
  ];
  return createFilm({
    duration: WORRY_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(WORRY_TIME(cue))); },
  });
}
