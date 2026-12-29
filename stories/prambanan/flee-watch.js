import { createFilm, timeMap } from '../../core/story-watch.js';

export const FLEE_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [10, 1.02], [20, 2.54], [20.4, 2.6], [21.52, 3.6], [30, 3.82], [40, 5.35], [50, 7.03], [60, 8.62], [70, 10.6]];
const storyTime = timeMap(pace);
export const FLEE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createFleeFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [.1, 1.73, -.03], angle: -.16, distance: 5.8, height: 1.15 },
    { at: 10, look: [1.66, 1.73, .99], angle: .28, distance: 4.3, height: 1.04 },
    { at: 20, look: [2.16, 1.23, 1.43], angle: .23, distance: 3.95, height: 1.13 },
    { at: 30, look: [.26, 2.13, -.46], angle: .1, distance: 6.15, height: 1.34 },
    { at: 40, look: [-.25, 3.36, -3.35], angle: -.13, distance: 7.65, height: 1.47 },
    { at: 50, look: [.12, 1.68, -1.24], angle: -.25, distance: 6.45, height: 1.32 },
    { at: 60, look: [1.39, .94, .45], angle: .41, distance: 4.32, height: 1.35 },
  ];
  return createFilm({
    duration: FLEE_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(FLEE_TIME(cue))); },
  });
}
