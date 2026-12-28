import { createFilm, timeMap } from '../../core/story-watch.js';

export const SWANS_FILM = Object.freeze({ end: 70 });
// Match the story actions to the film's pace while retaining the original poses and routes.
const pace = [[0,0], [10,1.55], [19,3.6], [20,3.72], [29.8,4.65], [30,4.67], [40,6.4], [50,9.8], [60,10.9], [70,12.6]];
const storyTime = timeMap(pace);
export const SWANS_STEPS = timeMap(pace.map(([film, story]) => [story, film]));

export function createSwansFilm({ setTime, resetPose, sound }) {
  const shots = [
    { at: 0, look: [4, 0.6, -1.6], angle: -1.1, distance: 3.7, height: 0.9 },
    { at: 10, look: [0.32, 0.58, -2.36], angle: 0.6, distance: 4.2, height: 1.12 },
    // Look across the lake from inside the tree line, with space for the full V.
    { at: 20, look: [10.41, 3.35, 3.33], angle: -1.9, distance: 17.8, height: 1.75, push: .06, drift: .08 },
    { at: 30, look: [1.7, 3.69, -1.2], angle: 0.82, distance: 8.1, height: 1.45, push: 0.1, drift: .10 },
    { at: 40, look: [-13.1, 6.2, -8.9], angle: 1.06, distance: 9, height: 1.26, push: 0.1, drift: .10 },
    { at: 50, look: [-0.6, 0.6, -2.4], angle: -0.14, distance: 3.1, height: 0.85 },
    { at: 60, look: [-0.6, 0.74, -2.4], angle: 0.54, distance: 2.8, height: 0.64 },
  ];
  return createFilm({
    duration: SWANS_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .12, start: resetPose,
    act(t, passed) {
      setTime(storyTime(t));
      if (passed(3)) sound('rustle');
      if (passed(18.4)) sound('trumpet');
      if (passed(29)) sound('flutter');
      if (passed(47)) sound('cheep');
      if (passed(59)) sound('longing');
    },
  });
}
