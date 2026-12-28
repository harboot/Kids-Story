import { createFilm, timeMap } from '../../core/story-watch.js';

export const GENIE_FILM = Object.freeze({ end: 70 });
// Give each discovery its own shot while keeping quick movements at their own pace.
const pace = [[0,0], [10,1], [12,1.52], [13.06,2.19], [20,3.27], [30,5], [31,5.7], [40,6.79], [42,7.4], [50,9.7], [60,11.67], [70,13.8]];
const storyTime = timeMap(pace);
export const GENIE_STEPS = timeMap(pace.map(([film, story]) => [story, film]));

export function createHelloGenieFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-0.17, 1.41, 4.37], angle: 0.57, distance: 4.7, height: 1.02 },
    { at: 10, look: [0, 3.7, -13.7], angle: 0.1, distance: 5.35, height: 0.85 },
    { at: 20, look: [0, 1.22, 0], angle: -0.18, distance: 4, height: 0.94 },
    { at: 30, look: [0.97, 0.97, -0.21], angle: -0.18, distance: 3.9, height: 1.1 },
    { at: 40, look: [1.12, 2.14, -0.66], angle: -0.19, distance: 6, height: 0.64 },
    { at: 50, look: [0.91, 2.48, -0.81], angle: -0.17, distance: 6.22, height: 0.55 },
    { at: 60, look: [0.97, 2.43, -0.72], angle: 0.12, distance: 6.17, height: 0.56 },
  ];
  return createFilm({
    duration: GENIE_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(GENIE_STEPS(cue))); },
  });
}
