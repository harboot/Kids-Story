import { createFilm, timeMap } from '../../core/story-watch.js';

export const JUBILEE_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1],[20,3],[30,4.4],[40,5.4],[50,6.4],[60,9.4],[70,12.7]];
const storyTime = timeMap(pace);
export const JUBILEE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createJubileeFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,3.6,0], angle: -.12, distance: 9.2, height: .6 },
    { at: 10, look: [0,3,-1.6], angle: .06, distance: 6.6, height: -.4 },
    { at: 20, look: [0,2.5,-1.4], angle: .04, distance: 6.2, height: .2 },
    { at: 30, look: [-.5,1.6,.4], angle: -.16, distance: 3.6, height: .7 },
    { at: 40, look: [0,1.7,.4], angle: .04, distance: 3.3, height: .6 },
    { at: 50, look: [0,2.8,0], angle: .18, distance: 8.2, height: 1 },
    { at: 60, look: [-2.2,2.8,-1.6], angle: -.06, distance: 5.4, height: -.2 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .1, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(JUBILEE_TIME(cue))); } });
}
