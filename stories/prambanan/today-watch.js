import { createFilm, timeMap } from '../../core/story-watch.js';

export const TODAY_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [6, .1], [10, 1.67], [14, 2.82], [20, 3.12], [30, 4.95], [40, 6.08], [50, 8.48], [60, 9.52], [70, 11.6]];
const storyTime = timeMap(pace);
export const TODAY_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createTodayFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-4.85, 1.25, 1.59], angle: .16, distance: 5.4, height: 1.19 },
    { at: 10, look: [-.93, 1.29, .35], angle: -.11, distance: 4.85, height: 1.13 },
    { at: 20, look: [-.34, 1.31, -.31], angle: -.32, distance: 4.25, height: 1.03 },
    { at: 30, look: [-.1, 1.44, -.47], angle: -.47, distance: 3.75, height: .89 },
    { at: 40, look: [.39, 1.56, -.88], angle: .01, distance: 5.9, height: 1.0 },
    { at: 50, look: [2.1, 1.72, -1.9], angle: -.29, distance: 3.85, height: .99 },
    { at: 60, look: [.94, 4.02, -10], angle: .02, distance: 13.3, height: .12 },
  ];
  return createFilm({
    duration: TODAY_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(TODAY_TIME(cue))); },
  });
}
