import { createFilm, timeMap } from '../../core/story-watch.js';

export const TEMPLE_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [10, 2.54], [20, 4.91], [30, 6.45], [40, 8.48], [50, 9.98], [51.2, 10.1], [52.26, 11], [58.8, 11.2], [60, 11.7], [68.5, 12.8], [69.55, 13.4], [70, 13.6]];
const storyTime = timeMap(pace);
export const TEMPLE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createTempleFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0.04, -0.58, 18.2], angle: 3.48, distance: 6.05, height: 3.5 },
    { at: 10, look: [0.48, 0.59, 4.88], angle: 0.53, distance: 7.45, height: 2.65 },
    { at: 20, look: [0.02, 1.26, -1.38], angle: 1.25, distance: 5.35, height: 1.19 },
    { at: 30, look: [1.12, 1.16, 0.6], angle: 0.28, distance: 4.25, height: 1 },
    { at: 40, look: [1.18, 1.62, 0.6], angle: -0.28, distance: 4.4, height: 1.12 },
    { at: 50, look: [0.57, 2.18, 1.08], angle: 0.15, distance: 5.65, height: 0.96 },
    { at: 60, look: [0.12, 2.1, 0.76], angle: 0.59, distance: 6.1, height: 1.55 },
  ];
  return createFilm({
    duration: TEMPLE_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(TEMPLE_TIME(cue))); },
  });
}
