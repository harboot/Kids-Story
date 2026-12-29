import { createFilm, timeMap } from '../../core/story-watch.js';

export const BALL_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [10, 1.85], [20, 4.05], [30, 6.55], [40, 8.85], [50, 10.7], [60, 12.08], [70, 13.8]];
const storyTime = timeMap(pace);
export const BALL_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createBallFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0, 3.52, -12.08], angle: .16, distance: 6.8, height: .71 },
    { at: 10, look: [.06, 2.38, -8.61], angle: .29, distance: 6.05, height: .93 },
    { at: 20, look: [.08, 1.44, -5.68], angle: .67, distance: 4.75, height: 1.01 },
    { at: 30, look: [.11, 1.4, -5.05], angle: -.27, distance: 5.1, height: 1.1 },
    { at: 40, look: [.03, 1.44, -2.23], angle: .2, distance: 5.55, height: 1.21 },
    { at: 50, look: [-4.42, 1.4, -3.69], angle: .37, distance: 4.9, height: 1.02 },
    { at: 60, look: [.43, 1.47, .18], angle: .27, distance: 4.65, height: 1.06 },
  ];
  return createFilm({
    duration: BALL_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(BALL_TIME(cue))); },
  });
}
