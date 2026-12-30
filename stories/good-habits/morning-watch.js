import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.6],[20,3.4],[21.1,4.5],[22.7,6.1],[24.6,7.9],[30,8.1],[31,8.9],[40,9.6],[50,11.1],[60,12.2],[70,13.95]];
const storyTime = timeMap(pace);
export const MORNING_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createMorningFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-1.2,3.3,-6], angle: 0.1, distance: 6, height: -0.3 },
    { at: 10, look: [3.4,1.5,-3.6], angle: -0.2, distance: 5.6, height: 1.2 },
    { at: 20, look: [3.2,1.4,-3.3], angle: -0.2, distance: 5.1, height: 1.1 },
    { at: 30, look: [0.1,1.3,0], angle: 0.05, distance: 5.4, height: 0.9 },
    { at: 40, look: [2.7,1.2,-3.3], angle: -0.2, distance: 5.2, height: 1.9 },
    { at: 50, look: [2.6,1.2,-3.2], angle: -0.15, distance: 5.1, height: 1.7 },
    { at: 60, look: [0.3,1.6,0], angle: 0.05, distance: 4.7, height: 0.8 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(MORNING_TIME(cue))); } });
}
