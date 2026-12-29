import { createFilm, timeMap } from '../../core/story-watch.js';
import { riceYard } from './village.js';

const { x, z } = riceYard;
export const DAWN_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [10, .96], [20, 2.25], [30, 3.63], [40, 4.85], [50, 6.48], [59, 7.55], [60.12, 8.25], [70, 10.8]];
const storyTime = timeMap(pace);
export const DAWN_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createDawnFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [x + 2.5, 1.37, z + .57], angle: -.11, distance: 5.1, height: 1.04 },
    { at: 10, look: [x + .02, 1.13, z - .36], angle: .19, distance: 4.32, height: 1.13 },
    { at: 20, look: [x + .7, 1.16, z - .09], angle: -.12, distance: 4.45, height: 1.11 },
    { at: 30, look: [x + 6.65, 1.37, z - 3.02], angle: -.84, distance: 7.2, height: 1.5 },
    { at: 40, look: [x + 7.4, 1.57, z - 3.42], angle: -.61, distance: 5.5, height: 1.17 },
    { at: 50, look: [x + 7.45, 2.71, z - 3.4], angle: -.91, distance: 8.25, height: 1.35 },
    { at: 59, look: [x - 2.23, .94, z + 1.18], angle: .47, distance: 3.5, height: .98 },
  ];
  return createFilm({
    duration: DAWN_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(DAWN_TIME(cue))); },
  });
}
