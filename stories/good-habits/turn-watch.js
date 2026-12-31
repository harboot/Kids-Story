import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.4],[20,3.2],[30,5.1],[40,5.2],[43,8.2],[50,9.6],[51.2,10.85],[60,12],[70,13.95]];
const storyTime = timeMap(pace);
export const TURN_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createTurnFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-0.8,2,-3.4], angle: 0.1, distance: 7.4, height: 0.8 },
    { at: 10, look: [-0.3,1.7,-2.9], angle: 0, distance: 6.6, height: 0.8 },
    { at: 20, look: [-1.2,1.1,0.1], angle: 0.12, distance: 8, height: 1.5 },
    { at: 30, look: [-1.2,1.1,0.1], angle: 0.12, distance: 8, height: 1.5 },
    { at: 40, look: [-1,1.6,-1.5], angle: -0.05, distance: 8.4, height: 1.2 },
    { at: 50, look: [-2,2.7,-3], angle: 0.05, distance: 7, height: 0.7 },
    { at: 60, look: [0.8,1.4,-2], angle: 0.05, distance: 6, height: 0.8 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(TURN_TIME(cue))); } });
}
