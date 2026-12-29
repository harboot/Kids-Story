import { createFilm, timeMap } from '../../core/story-watch.js';

export const TRICKSTER_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [10, 2.35], [20, 4.8], [24, 5], [27, 5.8], [30, 5.95], [40, 7.34], [42, 7.6], [50, 8.18], [55, 9.3], [59, 11.1], [60, 11.25], [70, 13.7]];
const storyTime = timeMap(pace);
export const TRICKSTER_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createTricksterFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-6.4, 1.25, 0.75], angle: 0.38, distance: 7.1, height: 1.34 },
    { at: 10, look: [1.6, 1.17, 0.31], angle: 0.47, distance: 6.8, height: 1 },
    { at: 20, look: [-0.62, 1.62, 1.17], angle: 0.47, distance: 5.9, height: 1 },
    { at: 30, look: [1.51, 1.45, 0.56], angle: 0.39, distance: 5.7, height: 0.95 },
    { at: 40, look: [2.36, 1.02, 2.47], angle: 0.37, distance: 4.7, height: 1.2 },
    { at: 50, look: [2.2, 1.55, 0.06], angle: 0.3, distance: 7.95, height: 1.3 },
    { at: 60, look: [-0.65, 1.47, 0.8], angle: 0.31, distance: 7.4, height: 1.3 },
  ];
  return createFilm({
    duration: TRICKSTER_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(TRICKSTER_TIME(cue))); },
  });
}
