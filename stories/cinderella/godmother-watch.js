import { createFilm, timeMap } from '../../core/story-watch.js';

export const GODMOTHER_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [10, 1.55], [20, 3.38], [30, 5], [40, 6.52], [50, 8.65], [60, 11.45], [70, 13.8]];
const storyTime = timeMap(pace);
export const GODMOTHER_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createGodmotherFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [.3, .88, .53], angle: .28, distance: 3.7, height: 1.05 },
    { at: 10, look: [-.97, 1.45, -.08], angle: .32, distance: 4.5, height: .98 },
    { at: 20, look: [-.95, 1.34, .04], angle: .25, distance: 4.15, height: .95 },
    { at: 30, look: [-1.29, 1.56, -.44], angle: .14, distance: 4.4, height: .95 },
    { at: 40, look: [1.15, 1.26, -7.9], angle: .28, distance: 5.95, height: 1.46 },
    { at: 50, look: [4.64, .96, -7.9], angle: .45, distance: 5.6, height: 1.55 },
    { at: 60, look: [.55, 1.26, -2.5], angle: .57, distance: 4.2, height: .93 },
  ];
  return createFilm({
    duration: GODMOTHER_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(GODMOTHER_TIME(cue))); },
  });
}
