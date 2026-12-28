import { createFilm, timeMap } from '../../core/story-watch.js';

export const GARDEN_FILM = Object.freeze({ end: 70 });
// Give each discovery its own shot while keeping quick movements at their own pace.
const pace = [[0,0], [10,2.55], [20,3.45], [30,5.48], [40,6.95], [46,7.5], [47.25,8.5], [50,8.85], [60,11.62], [70,13.4]];
const storyTime = timeMap(pace);
export const GARDEN_STEPS = timeMap(pace.map(([film, story]) => [story, film]));

export function createJewelGardenFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [3.86, 1.4, 5.05], angle: -0.78, distance: 4.55, height: 1.06 },
    { at: 10, look: [-5.46, 2.63, -7.64], angle: 0.38, distance: 5.6, height: 1.04 },
    { at: 20, look: [3.35, 2.7, -9], angle: -0.02, distance: 8.2, height: 1, drift: .08, push: .08 },
    { at: 30, look: [-0.34, 1.4, 0.42], angle: 0.36, distance: 4.65, height: 1.06 },
    { at: 40, look: [-0.71, 1.25, -0.17], angle: 0.19, distance: 3.95, height: 0.86 },
    { at: 50, look: [0.04, 1.87, -0.05], angle: -0.24, distance: 4.45, height: 0.63 },
    { at: 60, look: [0, 1.45, 0], angle: 0.16, distance: 4.15, height: 0.92 },
  ];
  return createFilm({
    duration: GARDEN_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(GARDEN_STEPS(cue))); },
  });
}
