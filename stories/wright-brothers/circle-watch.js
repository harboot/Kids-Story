import { createFilm, timeMap } from '../../core/story-watch.js';

export const CIRCLE_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,.6],[20,4.4],[30,4.6],[45,12],[50,12.2],[60,12.8],[70,13.8]];
const storyTime = timeMap(pace);
export const CIRCLE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createCircleFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,1.1,1], angle: 0.2, distance: 10, height: 0.8 },
    { at: 10, look: [0,1.1,1], angle: 0.2, distance: 10, height: 0.8 },
    { at: 20, look: [0,1.3,0.6], angle: 0.05, distance: 10, height: 0.4 },
    { at: 30, look: [3.4,3.4,-3], angle: -0.05, distance: 13, height: -0.2 },
    { at: 40, look: [0,3.8,-8], angle: 0, distance: 15, height: -0.4 },
    { at: 50, look: [-3.4,3.2,-3.5], angle: 0.05, distance: 13, height: 0 },
    { at: 60, look: [0,2,-1.6], angle: 0, distance: 13.4, height: 1.4 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(CIRCLE_TIME(cue))); } });
}
