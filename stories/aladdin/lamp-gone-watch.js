import { createFilm, timeMap } from '../../core/story-watch.js';

export const GONE_FILM = Object.freeze({ end: 70 });
const pace = [[0,0], [10,1.45], [20,2.95], [30,4.75], [32,5], [33.05,5.8], [40,6.67], [50,9.29], [60,10.89], [62,11.8], [70,13.8]];
const storyTime = timeMap(pace);
export const GONE_STEPS = timeMap(pace.map(([film, story]) => [story, film]));

export function createLampGoneFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-0.74, 1.49, -0.03], angle: 0.48, distance: 4.75, height: 0.92 },
    { at: 10, look: [4.96, 1.66, -5.51], angle: -0.49, distance: 5.6, height: 1.21 },
    { at: 20, look: [3.22, 1.52, -2.7], angle: -0.33, distance: 5.5, height: 1.11 },
    { at: 30, look: [2.19, 1.42, -0.59], angle: 0.35, distance: 4.5, height: 0.92 },
    { at: 40, look: [4.08, 1.58, -3.5], angle: -0.19, distance: 5.62, height: 1.25 },
    { at: 50, look: [-0.62, 1.49, -0.02], angle: 0.39, distance: 4.8, height: 0.95 },
    { at: 60, look: [1.04, 1.36, -0.23], angle: 0.18, distance: 4.88, height: 1.08 },
  ];
  return createFilm({
    duration: GONE_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(GONE_STEPS(cue))); },
  });
}
