import { createFilm, timeMap } from '../../core/story-watch.js';

export const PALACE_FILM = Object.freeze({ end: 70 });
const pace = [[0,0], [10,1.35], [20,2.78], [30,4.7], [40,6.6], [50,8.15], [60,10.55], [70,13.8]];
const storyTime = timeMap(pace);
export const PALACE_STEPS = timeMap(pace.map(([film, story]) => [story, film]));

export function createPalaceFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0.02, 1.92, -0.2], angle: 0.12, distance: 6.35, height: 0.81 },
    { at: 10, look: [0.05, 2.02, -0.54], angle: 0.14, distance: 6.08, height: 0.72 },
    { at: 20, look: [0, 3.54, -13.5], angle: -0.1, distance: 15.6, height: 0.94 },
    { at: 30, look: [0.3, 5, -14.7], angle: 0.09, distance: 18.8, height: 0.68 },
    { at: 40, look: [0, 6.3, -14], angle: 0.03, distance: 19.8, height: 0.44 },
    { at: 50, look: [0, 5.7, -14.3], angle: -0.065, distance: 22.8, height: 0.68 },
    { at: 60, look: [0.01, 2.2, -0.46], angle: 0.04, distance: 6.65, height: 0.57 },
  ];
  return createFilm({
    duration: PALACE_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(PALACE_STEPS(cue))); },
  });
}
