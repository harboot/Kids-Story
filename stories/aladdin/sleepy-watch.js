import { createFilm, timeMap } from '../../core/story-watch.js';

export const SLEEPY_FILM = Object.freeze({ end: 70 });
const pace = [[0,0], [10,0.68], [20,2.44], [30,4.81], [40,5.92], [40.3,6], [41.55,7], [50,8.55], [60,10.9], [70,13.6]];
const storyTime = timeMap(pace);
export const SLEEPY_STEPS = timeMap(pace.map(([film, story]) => [story, film]));

export function createSleepyFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [1.82, 1.24, -1.33], angle: -0.22, distance: 4.35, height: 1.07 },
    { at: 10, look: [-2.78, 1.33, 2.92], angle: -0.88, distance: 5.05, height: 1.17 },
    { at: 20, look: [0.3, 1.39, -0.35], angle: 0.08, distance: 5.6, height: 1.1 },
    { at: 30, look: [1.06, 1.25, -0.71], angle: -0.19, distance: 4.66, height: 0.97 },
    { at: 40, look: [1.05, 1.25, -0.67], angle: -0.15, distance: 4.66, height: 0.95 },
    { at: 50, look: [-0.3, 2.03, -0.83], angle: 0.02, distance: 5.95, height: 0.67 },
    { at: 60, look: [0.06, 2.15, -1.17], angle: 0.06, distance: 6.32, height: 0.68 },
  ];
  return createFilm({
    duration: SLEEPY_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(SLEEPY_STEPS(cue))); },
  });
}
