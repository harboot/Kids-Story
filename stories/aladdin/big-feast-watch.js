import { createFilm, timeMap } from '../../core/story-watch.js';

export const FEAST_FILM = Object.freeze({ end: 70 });
const pace = [[0,0], [10,1.48], [20,3.7], [23,4.2], [44.9,8.8], [50,9.65], [60,11.35], [70,13.4]];
const storyTime = timeMap(pace);
export const FEAST_STEPS = timeMap(pace.map(([film, story]) => [story, film]));

export function createBigFeastFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-0.55, 1.28, 0.67], angle: 0.16, distance: 5.1, height: 1.27 },
    { at: 10, look: [0.79, 1.96, -0.4], angle: -0.1, distance: 5.8, height: 0.73 },
    { at: 20, look: [0.76, 2.12, -0.34], angle: -0.13, distance: 6.18, height: 0.78 },
    { at: 30, look: [0.23, 1.73, 0.61], angle: 0.16, distance: 5.7, height: 1.1 },
    { at: 40, look: [0, 1.26, 1.1], angle: 0.16, distance: 5.25, height: 1.42 },
    { at: 50, look: [-0.88, 1.31, 0.43], angle: 0.12, distance: 4.55, height: 1.05 },
    { at: 60, look: [-0.18, 2.32, -0.28], angle: 0.08, distance: 5.9, height: 0.48 },
  ];
  return createFilm({
    duration: FEAST_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(FEAST_STEPS(cue))); },
  });
}
