import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.5],[20,2.9],[30,5],[40,7],[50,9.6],[60,11.9],[70,13.9]];
const storyTime = timeMap(pace);
export const FANNING_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createFanningFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0.7,5.4,-3.4], angle: -0.15, distance: 6.6, height: 0.2 },
    { at: 10, look: [-0.3,2.6,0], angle: 0.05, distance: 5.6, height: 0.9 },
    { at: 20, look: [-1.3,1.9,0.5], angle: -0.15, distance: 4.9, height: 1.3 },
    { at: 30, look: [0.2,2.5,-0.2], angle: 0.4, distance: 6, height: 1.7 },
    { at: 40, look: [0.2,2.5,-0.2], angle: 0.4, distance: 6, height: 1.7 },
    { at: 50, look: [-1.3,2,0.5], angle: -0.1, distance: 5, height: 1.2 },
    { at: 60, look: [0,2.4,-0.2], angle: 0.13, distance: 5.4, height: 0.8 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(FANNING_TIME(cue))); } });
}
