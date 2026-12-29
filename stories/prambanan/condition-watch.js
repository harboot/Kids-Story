import { createFilm, timeMap } from '../../core/story-watch.js';

export const CONDITION_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [6, .1], [14, 2.88], [20, 3.18], [30, 4.82], [40, 5.95], [50, 7.93], [60, 9.2], [70, 10.8]];
const storyTime = timeMap(pace);
export const CONDITION_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createConditionFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-2.08, 1.25, -.35], angle: .47, distance: 4.9, height: 1.27 },
    { at: 10, look: [-1.67, 1.29, .65], angle: .52, distance: 3.95, height: 1.13 },
    { at: 20, look: [-1.2, 1.42, .98], angle: .66, distance: 3.0, height: .93 },
    { at: 30, look: [.04, 1.29, 1.2], angle: .13, distance: 4.8, height: 1.12 },
    { at: 40, look: [.05, 1.36, 1.15], angle: -.11, distance: 4.7, height: 1.13 },
    { at: 50, look: [1.21, 1.4, 1.29], angle: -.62, distance: 3.25, height: 1.0 },
    { at: 60, look: [.07, 1.34, 1.21], angle: .1, distance: 4.65, height: 1.15 },
  ];
  return createFilm({
    duration: CONDITION_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(CONDITION_TIME(cue))); },
  });
}
