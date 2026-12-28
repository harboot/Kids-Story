import { createFilm, timeMap } from '../../core/story-watch.js';

export const COURT_FILM = Object.freeze({ end: 70 });
const pace = [[0,0], [10,1.44], [20,2.88], [30,4.61], [40,5.58], [40.2,5.6], [41.65,7], [50,8.92], [60,11.36], [70,13.2]];
const storyTime = timeMap(pace);
export const COURT_STEPS = timeMap(pace.map(([film, story]) => [story, film]));

export function createPrincessFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [2.95, 1.32, 4.98], angle: -0.91, distance: 4.9, height: 1.06 },
    { at: 10, look: [-0.13, 1.42, 1.03], angle: 0.22, distance: 5.74, height: 1.16 },
    { at: 20, look: [-0.74, 1.36, -0.06], angle: 0.13, distance: 4.13, height: 0.99 },
    { at: 30, look: [-0.68, 1.57, -0.08], angle: 0.04, distance: 3.95, height: 0.64 },
    { at: 40, look: [-0.81, 1.45, -0.12], angle: 0.17, distance: 4.21, height: 0.88 },
    { at: 50, look: [-0.74, 1.42, 0.02], angle: -0.14, distance: 5.08, height: 1.18 },
    { at: 60, look: [-0.75, 1.37, -0.01], angle: 0.12, distance: 4.55, height: 1.1 },
  ];
  return createFilm({
    duration: COURT_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(COURT_STEPS(cue))); },
  });
}
