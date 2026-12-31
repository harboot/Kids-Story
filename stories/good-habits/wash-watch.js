import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,2.3],[11.2,3.7],[20,4.7],[30,6],[40,6.8],[50,9.2],[60,10.6],[70,13.95]];
const storyTime = timeMap(pace);
export const WASH_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createWashFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-3,1.1,-0.9], angle: 0.1, distance: 5.6, height: 1 },
    { at: 10, look: [-2.7,1.2,-0.9], angle: 0, distance: 5.4, height: 1 },
    { at: 20, look: [1.3,1.3,-1.5], angle: -0.05, distance: 5.8, height: 1 },
    { at: 30, look: [0,1,0.5], angle: 0.05, distance: 5.2, height: 1.2 },
    { at: 40, look: [0,0.95,0.6], angle: -0.1, distance: 4.4, height: 1.1 },
    { at: 50, look: [0,0.95,0.6], angle: -0.1, distance: 4.4, height: 1.1 },
    { at: 60, look: [0,1.2,0.3], angle: 0.08, distance: 4.9, height: 0.9 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(WASH_TIME(cue))); } });
}
