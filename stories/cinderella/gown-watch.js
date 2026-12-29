import { createFilm, timeMap } from '../../core/story-watch.js';

export const GOWN_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [10, 1.7], [20, 2.95], [27, 3.72], [30, 4.67], [34, 6.25], [40, 6.95], [50, 8.9], [51.2, 9.6], [60, 10.04], [70, 13.8]];
const storyTime = timeMap(pace);
export const GOWN_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createGownFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-.9, 1.4, .06], angle: .24, distance: 4.6, height: 1.1 },
    { at: 10, look: [-1.03, 1.52, .08], angle: .16, distance: 4.5, height: 1.06 },
    { at: 20, look: [.08, 1.25, .69], angle: -.16, distance: 4.4, height: 1.02 },
    { at: 30, look: [.03, 1.22, .7], angle: .15, distance: 4, height: .94 },
    { at: 40, look: [.32, 1.19, .67], angle: .22, distance: 3.65, height: 1 },
    { at: 50, look: [.15, .71, .6], angle: .25, distance: 3.45, height: 1.02 },
    { at: 60, look: [-.58, 2.35, -1.3], angle: .03, distance: 5.25, height: 1.02 },
  ];
  return createFilm({
    duration: GOWN_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(GOWN_TIME(cue))); },
  });
}
