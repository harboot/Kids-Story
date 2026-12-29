import { createFilm, timeMap } from '../../core/story-watch.js';

export const MORNING_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [10, .72], [20, 2.45], [30, 4.05], [40, 5.32], [50, 7.35], [60, 8.65], [70, 11.2]];
const storyTime = timeMap(pace);
export const MORNING_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createMorningFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-2.06, 1.18, .39], angle: .26, distance: 4.6, height: 1.16 },
    { at: 10, look: [-2.13, 1.14, .57], angle: .33, distance: 3.65, height: 1.12 },
    { at: 20, look: [-1.45, 1.15, .35], angle: .1, distance: 4.2, height: 1.15 },
    { at: 30, look: [-1.33, 1.18, -.84], angle: .16, distance: 5.4, height: 1.35 },
    { at: 40, look: [-.29, 1.25, .41], angle: .13, distance: 4.9, height: 1.1 },
    { at: 50, look: [.82, 1.48, -8.8], angle: .05, distance: 7.1, height: 1.19 },
    { at: 60, look: [.22, 1.4, -1.74], angle: .28, distance: 5.2, height: 1.2 },
  ];
  return createFilm({
    duration: MORNING_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(MORNING_TIME(cue))); },
  });
}
