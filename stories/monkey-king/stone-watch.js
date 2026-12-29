import { createFilm, timeMap } from '../../core/story-watch.js';

export const STONE_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [10, 1.42], [20, 2.65], [30, 4.9], [40, 7.15], [50, 9.5], [50.4, 9.6], [51.58, 10.8], [60, 11.45], [70, 12.6]];
const storyTime = timeMap(pace);
export const STONE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createStoneFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-3.5, 5.65, -15.8], angle: .49, distance: 9.4, height: -.15 },
    { at: 10, look: [.04, 1.75, -.61], angle: .49, distance: 5.8, height: 1.05 },
    { at: 20, look: [.02, 1.53, -.6], angle: .24, distance: 4.45, height: 1.07 },
    { at: 30, look: [.02, 1.74, -.6], angle: .17, distance: 4.15, height: 1.03 },
    { at: 40, look: [.03, 1.71, -.57], angle: .12, distance: 3.8, height: .98 },
    { at: 50, look: [.26, 1.37, 1.09], angle: -.36, distance: 5.25, height: 1.2 },
    { at: 60, look: [.25, 1.22, 1.79], angle: .16, distance: 6.3, height: 1.46 },
  ];
  return createFilm({
    duration: STONE_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(STONE_TIME(cue))); },
  });
}
