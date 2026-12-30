import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,2.4],[20,3.7],[30,5],[40,6.4],[50,7.7],[51.4,9.1],[60,10.1],[70,13.95]];
const storyTime = timeMap(pace);
export const BREAKFAST_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createBreakfastFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [2.1,1.7,-3.6], angle: -0.12, distance: 5, height: 0.9 },
    { at: 10, look: [-3.2,1.3,-2.6], angle: 0.25, distance: 5, height: 1.2 },
    { at: 20, look: [-3.2,1.3,-2.6], angle: 0.2, distance: 4.7, height: 1.2 },
    { at: 30, look: [0.4,0.9,1.4], angle: 0.05, distance: 4.4, height: 1.9 },
    { at: 40, look: [0.2,1,1.2], angle: -0.1, distance: 4.4, height: 1.8 },
    { at: 50, look: [0,1.2,0.3], angle: 0.05, distance: 4.9, height: 1 },
    { at: 60, look: [0,1.6,0], angle: 0.08, distance: 4.9, height: 0.8 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(BREAKFAST_TIME(cue))); } });
}
