import { createFilm, timeMap } from '../../core/story-watch.js';

export const FINALE_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [10, 1.78], [20, 3.83], [30, 5.4], [40, 6.58], [50, 8.45], [60, 9.18], [70, 10.8]];
const storyTime = timeMap(pace);
export const FINALE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createFinaleFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [1.62, 1.37, 1.31], angle: 1.08, distance: 3.6, height: .97 },
    { at: 10, look: [4.15, 4.6, -3.9], angle: .04, distance: 12.4, height: 1.13 },
    { at: 20, look: [.41, 1.4, 1.13], angle: -.27, distance: 4.8, height: 1.02 },
    { at: 30, look: [-.59, 1.34, .92], angle: 1.03, distance: 3.15, height: .93 },
    { at: 40, look: [-.62, 1.01, .9], angle: .91, distance: 3.35, height: 1.11 },
    { at: 50, look: [.05, 1.35, .93], angle: .71, distance: 4.65, height: 1.03 },
    { at: 60, look: [4.4, 4.53, -3.95], angle: -.09, distance: 12.8, height: 1.25 },
  ];
  return createFilm({
    duration: FINALE_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(FINALE_TIME(cue))); },
  });
}
