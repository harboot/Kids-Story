import { createFilm, timeMap } from '../../core/story-watch.js';

export const SUMMON_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [10, .62], [20, 2.3], [30, 3.64], [40, 4.65], [50, 7.02], [60, 8.22], [70, 10.8]];
const storyTime = timeMap(pace);
export const SUMMON_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createSummonFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [.55, 1.55, -1.25], angle: .27, distance: 5.1, height: 1.15 },
    { at: 10, look: [.02, 1.38, -.7], angle: .16, distance: 3.05, height: .88 },
    { at: 20, look: [.02, 1.29, -.68], angle: -.22, distance: 3.15, height: .9 },
    { at: 30, look: [-.68, .99, -.51], angle: .37, distance: 4.25, height: 1.29 },
    { at: 40, look: [-1.05, 1.14, -.66], angle: -.29, distance: 4.35, height: 1.2 },
    { at: 50, look: [.04, 1.05, -1.05], angle: .1, distance: 6.05, height: 1.32 },
    { at: 60, look: [.04, 1.2, -.93], angle: -.14, distance: 5.9, height: 1.25 },
  ];
  return createFilm({
    duration: SUMMON_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(SUMMON_TIME(cue))); },
  });
}
