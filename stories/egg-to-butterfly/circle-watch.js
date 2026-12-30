import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.5],[20,4.4],[30,5.6],[40,6.5],[50,7.6],[60,10],[70,13.9]];
const storyTime = timeMap(pace);
export const CIRCLE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createCircleFilm({ y, resetPose, render }) {
  const shots = [
    { at: 0, look: [1.6,4.6,-1.4], angle: .25, distance: 5.4, height: 1.6 },
    { at: 10, look: [1,4.5,-1], angle: .25, distance: 5.4, height: 1.4 },
    { at: 20, look: [-1.3,4.2,.4], angle: .5, distance: 4.4, height: -.3 },
    { at: 30, look: [-1.5,4.5,.3], angle: 1.05, distance: 3.6, height: -.7 },
    { at: 40, look: [-1.5,4.8,.2], angle: .7, distance: 3, height: -.7 },
    { at: 50, look: [-.7,4.4,.2], angle: .05, distance: 3.9, height: -.3 },
    { at: 60, look: [.1,4.6,0], angle: -.12, distance: 5.7, height: .2 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(CIRCLE_TIME(cue))); } });
}
