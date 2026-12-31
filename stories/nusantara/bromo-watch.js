import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.3],[14,4],[20,4.7],[30,5.1],[31,6.1],[36,11.1],[40,12],[50,12.7],[70,14]];
const storyTime = timeMap(pace);
export const BROMO_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createBromoFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-4.4,1.6,-2.2], angle: 0.3, distance: 9, height: 1.8 },
    { at: 10, look: [-3,1.4,-0.6], angle: 0.2, distance: 9, height: 1.8 },
    { at: 20, look: [0,1.4,0.8], angle: 0, distance: 7, height: 1.2 },
    { at: 30, look: [0,1.8,-1.4], angle: -0.2, distance: 9.6, height: 2.2 },
    { at: 40, look: [1.5,2.6,-4], angle: -0.26, distance: 10.6, height: 2.2 },
    { at: 50, look: [-3,4.6,-10], angle: 0.14, distance: 12.5, height: 0.6 },
    { at: 60, look: [-1.5,2.6,-3], angle: 0.06, distance: 11, height: 1.6 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(BROMO_TIME(cue))); } });
}
