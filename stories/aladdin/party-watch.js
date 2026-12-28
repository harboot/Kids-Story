import { createFilm, timeMap } from '../../core/story-watch.js';

export const PARTY_FILM = Object.freeze({ end: 70 });
const pace = [[0,0], [10,1.25], [20,2.25], [30,3.65], [40,5.78], [50,7.5], [60,10.6], [70,13.6]];
const storyTime = timeMap(pace);
export const PARTY_STEPS = timeMap(pace.map(([film, story]) => [story, film]));

export function createPartyFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0, 2.45, -7], angle: 0.24, distance: 14, height: 1.9 },
    { at: 10, look: [0.26, 1.44, 0.29], angle: 0.29, distance: 5.77, height: 0.95 },
    { at: 20, look: [0.88, 1.91, -0.38], angle: -0.19, distance: 5.84, height: 0.77 },
    { at: 30, look: [0.18, 2.19, -0.11], angle: 0.11, distance: 5.86, height: 0.65 },
    { at: 40, look: [-0.85, 4.34, -1.86], angle: 0.11, distance: 8.15, height: -0.74 },
    { at: 50, look: [0, 8.4, -11.5], angle: 0.025, distance: 16.8, height: -3.15 },
    { at: 60, look: [-0.49, 2.14, -0.59], angle: 0.1, distance: 6.67, height: 0.62 },
  ];
  return createFilm({
    duration: PARTY_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(PARTY_STEPS(cue))); },
  });
}
