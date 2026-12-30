import { createFilm, timeMap } from '../../core/story-watch.js';

export const MILL_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,2],[20,3.6],[30,5],[40,6.4],[50,7.8],[60,9.8],[70,13.8]];
const storyTime = timeMap(pace);
export const MILL_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createMillFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-1.8,1.6,.6], angle: .35, distance: 5.8, height: 1.1 },
    { at: 10, look: [-1.8,1.6,.6], angle: .3, distance: 5.6, height: 1.1 },
    { at: 20, look: [-2.8,1.3,-1.8], angle: .6, distance: 4, height: 1.2 },
    { at: 30, look: [-.4,2.9,-3], angle: .05, distance: 6, height: .1 },
    { at: 40, look: [-2.5,2.9,-3], angle: .35, distance: 5.8, height: .2 },
    { at: 50, look: [2.3,3.7,-3.6], angle: -.3, distance: 5.8, height: -.5 },
    { at: 60, look: [2.5,1,-2.3], angle: -.15, distance: 4, height: 1.3 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(MILL_TIME(cue))); } });
}
