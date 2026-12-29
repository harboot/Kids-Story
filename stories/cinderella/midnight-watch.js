import { createFilm, timeMap } from '../../core/story-watch.js';

export const MIDNIGHT_FILM = Object.freeze({ end: 70, firstStroke: 5, strokeInterval: .95 });
const pace = [[0, 0], [10, 2.04], [19, 3.43], [28, 4.4], [29.35, 5.04], [38, 6.36], [49, 9.38], [60, 10.44], [70, 13.8]];
const storyTime = timeMap(pace);
export const MIDNIGHT_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createMidnightFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-8.48, 13.48, -21.2], angle: .17, distance: 9.5, height: -.58 },
    { at: 10, look: [-.19, 4.53, -16.49], angle: .26, distance: 6.15, height: .91 },
    { at: 19, look: [.26, 3.37, -11.07], angle: .35, distance: 5.45, height: 1.16 },
    { at: 28, look: [.45, 2.31, -10.52], angle: -.38, distance: 4.75, height: 1.48 },
    { at: 38, look: [.16, 1.65, -4.95], angle: .54, distance: 6.6, height: 1.09 },
    { at: 49, look: [.49, 3.22, -11.43], angle: .32, distance: 5, height: 1.04 },
    { at: 60, look: [.64, 3.26, -11.48], angle: -.25, distance: 4.3, height: 1.03 },
  ];
  return createFilm({
    duration: MIDNIGHT_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(MIDNIGHT_TIME(cue)), t, passed); },
  });
}
