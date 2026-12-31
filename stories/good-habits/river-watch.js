import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,0.9],[20,3.7],[30,5.2],[35,5.7],[36.2,6.9],[40,7.7],[50,9.2],[60,10.9],[70,13.95]];
const storyTime = timeMap(pace);
export const RIVER_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createRiverFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,1.2,0.2], angle: 0.1, distance: 4.8, height: 0.6 },
    { at: 10, look: [1.6,1.7,-0.2], angle: -0.05, distance: 6.4, height: 0.8 },
    { at: 20, look: [2.4,1.5,-1.3], angle: -0.05, distance: 6, height: 0.9 },
    { at: 30, look: [2.4,1.5,-1.3], angle: -0.05, distance: 6, height: 0.9 },
    { at: 40, look: [0.6,2,-0.9], angle: 0.05, distance: 6.2, height: 0.6 },
    { at: 50, look: [-2,1.4,-1], angle: 0.1, distance: 6, height: 1.1 },
    { at: 60, look: [-0.2,1.3,-1.8], angle: 0, distance: 7.4, height: 1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(RIVER_TIME(cue))); } });
}
