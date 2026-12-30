import { createFilm, timeMap } from '../../core/story-watch.js';

export const COURT_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[6,.8],[10,3],[20,4.4],[30,6.2],[40,7.8],[50,9.6],[60,11.4],[70,13.8]];
const storyTime = timeMap(pace);
export const COURT_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createCourtFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,3,-6], angle: 0.2, distance: 9.4, height: 1.4 },
    { at: 10, look: [0,1.4,-2.6], angle: 0.25, distance: 6, height: 1.8 },
    { at: 20, look: [0,2.2,-4.8], angle: -0.1, distance: 4.8, height: 0.5 },
    { at: 30, look: [0.2,1.4,-0.4], angle: -0.3, distance: 4.8, height: 1 },
    { at: 40, look: [0,2,-3.4], angle: 0.15, distance: 7, height: 1.4 },
    { at: 50, look: [0,2,-3.4], angle: 0.15, distance: 7, height: 1.4 },
    { at: 60, look: [0,1.5,0], angle: 0.1, distance: 5, height: 1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(COURT_TIME(cue))); } });
}
