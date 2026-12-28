import { createFilm, timeMap } from '../../core/story-watch.js';

export const DOOR_FILM = Object.freeze({ end: 70 });
// Retimed story actions keep quick movements, such as the cloth toss, at their own pace.
const pace = [[0,0], [10,1.5], [20,3.6], [30,5.15], [36,5.7], [40,8.16], [50,9.4], [60,11.22], [70,13.8]];
const storyTime = timeMap(pace);
export const DOOR_STEPS = timeMap(pace.map(([film, story]) => [story, film]));

export function createStoneDoorFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [3.63, 1.28, 3.22], angle: -1.17, distance: 5.2, height: 1.02 },
    { at: 10, look: [1.83, 1.38, 1], angle: -0.83, distance: 5.3, height: 1.2 },
    { at: 20, look: [1.14, 1.49, -0.52], angle: 0.67, distance: 4.65, height: 0.92 },
    { at: 30, look: [0.17, 2.14, -7.45], angle: 0.14, distance: 5.35, height: 1.03 },
    { at: 40, look: [1.33, 1.62, -3.2], angle: 0.69, distance: 5.9, height: 1.08 },
    { at: 50, look: [1.17, 1.87, -0.48], angle: 0.31, distance: 5.05, height: 1.04 },
    { at: 60, look: [1.05, 1.29, -0.35], angle: 0.31, distance: 4.8, height: 1.2 },
  ];
  return createFilm({
    duration: DOOR_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .16, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(DOOR_STEPS(cue))); },
  });
}
