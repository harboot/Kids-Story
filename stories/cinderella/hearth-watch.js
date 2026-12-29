import { createFilm, timeMap } from '../../core/story-watch.js';

export const HEARTH_FILM = Object.freeze({ end: 70 });
const pace = [[0,0], [10,1.42], [20,3.23], [30,5.25], [36.7,6.3], [37.75,7.1], [40,7.76], [50,9.36], [60,10.66], [70,13.8]];
const storyTime = timeMap(pace);
export const HEARTH_STEPS = timeMap(pace.map(([film, story]) => [story, film]));

export function createHearthFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-1.06, 1.29, -2.74], angle: 0.3, distance: 4.3, height: 1.08 },
    { at: 10, look: [-0.64, 0.89, -1.98], angle: 0.33, distance: 3.6, height: 1.06 },
    { at: 20, look: [3.57, 1.41, -4.15], angle: -0.13, distance: 4.5, height: 1.2 },
    { at: 30, look: [2.55, 1.42, -2.14], angle: 0.01, distance: 4.65, height: 1.13 },
    { at: 40, look: [-0.32, 1.34, -1.14], angle: 0.12, distance: 4.35, height: 1.03 },
    { at: 50, look: [0.18, 1.01, 0.64], angle: 0.15, distance: 3.6, height: 0.93 },
    { at: 60, look: [0.32, 0.82, 1.03], angle: 0.2, distance: 3.35, height: 0.88 },
  ];
  return createFilm({
    duration: HEARTH_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(HEARTH_STEPS(cue))); },
  });
}
