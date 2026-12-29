import { createFilm, timeMap } from '../../core/story-watch.js';

export const GOODBYE_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [10, 1.65], [20, 2.9], [30, 5.04], [40, 6.65], [50, 8.7], [52.3, 9.1], [53.4, 9.9], [60, 10.85], [70, 13.8]];
const storyTime = timeMap(pace);
export const GOODBYE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createGoodbyeFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [2.25, -1.55, -16.5], angle: -.12, distance: 7.2, height: 2.1 },
    { at: 10, look: [.35, -1.1, -16.5], angle: -.18, distance: 5.3, height: 1.7 },
    { at: 20, look: [.02, 1.35, -3.47], angle: .55, distance: 3.7, height: .96 },
    { at: 30, look: [-.25, 1.27, -2.57], angle: .37, distance: 3.8, height: .98 },
    { at: 40, look: [1.15, .76, -1.53], angle: .38, distance: 4.35, height: 1.22 },
    { at: 50, look: [.29, .85, -1.38], angle: .24, distance: 3.4, height: .98 },
    { at: 60, look: [.2, 1.93, -2.85], angle: -.02, distance: 4.6, height: .42 },
  ];
  return createFilm({
    duration: GOODBYE_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(GOODBYE_TIME(cue))); },
  });
}
