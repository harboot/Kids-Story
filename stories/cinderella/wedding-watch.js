import { createFilm, timeMap } from '../../core/story-watch.js';

export const WEDDING_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [10, 1.42], [20, 4.18], [30, 6.78], [40, 7.95], [50, 9.65], [60, 11.22], [70, 13.8]];
const storyTime = timeMap(pace);
export const WEDDING_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createWeddingFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [.22, 2.13, -8.16], angle: -.05, distance: 6.2, height: 1.29 },
    { at: 10, look: [.03, 1.45, -5.45], angle: -.08, distance: 5.75, height: 1.58 },
    { at: 20, look: [7.5, 1.64, 1.51], angle: .55, distance: 5.25, height: 1.15 },
    { at: 30, look: [-1.22, 1.37, -.3], angle: .24, distance: 4.85, height: 1.06 },
    { at: 40, look: [-1.11, 1.42, -.28], angle: -.25, distance: 4.65, height: 1.06 },
    { at: 50, look: [4.65, 2.48, -2.0], angle: -.21, distance: 5.25, height: .92 },
    { at: 60, look: [1.82, 1.55, -.66], angle: -.04, distance: 6.65, height: 1.03 },
  ];
  return createFilm({
    duration: WEDDING_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(WEDDING_TIME(cue))); },
  });
}
