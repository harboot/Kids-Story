import { createFilm, timeMap } from '../../core/story-watch.js';

export const BAZAAR_FILM = Object.freeze({ end: 70 });
// Retimed story actions keep quick movements, such as the cloth toss, at their own pace.
const pace = [[0,0], [10,1.6], [20,3.16], [20.5,3.3], [21.45,4.1], [30,5.5], [40,7.45], [50,9.35], [54.5,10.32], [55,10.4], [56.2,11.4], [60,11.72], [70,13.8]];
const storyTime = timeMap(pace);
export const BAZAAR_STEPS = timeMap(pace.map(([film, story]) => [story, film]));

export function createBazaarFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [3.65, 1.29, 3.07], angle: -1.3, distance: 4.5, height: 1.25 },
    { at: 10, look: [0.76, 1.23, 0.32], angle: 0.34, distance: 5.1, height: 1.16 },
    { at: 20, look: [-0.55, 1.29, -0.95], angle: 0.34, distance: 4.6, height: 1.18 },
    { at: 30, look: [0.2, 1.47, -0.04], angle: 0.27, distance: 4.5, height: 1.1 },
    { at: 40, look: [0.72, 1.37, 0.05], angle: -0.27, distance: 5.1, height: 1.13 },
    { at: 50, look: [1.45, 1.17, 0.02], angle: 0.04, distance: 4.7, height: 1.22 },
    { at: 60, look: [-0.45, 1.32, -0.05], angle: 0.15, distance: 4.65, height: 1.19 },
  ];
  return createFilm({
    duration: BAZAAR_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .16, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(BAZAAR_STEPS(cue))); },
  });
}
