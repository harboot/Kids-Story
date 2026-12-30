import { createFilm, timeMap } from '../../core/story-watch.js';

export const BULB_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.6],[20,3.2],[30,4.4],[40,6.1],[50,8],[60,9.6],[70,12.7]];
const storyTime = timeMap(pace);
export const BULB_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createBulbFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,1.8,-1], angle: -.1, distance: 6.6, height: .4 },
    { at: 10, look: [0,1.6,.4], angle: -.18, distance: 3.6, height: .7 },
    { at: 20, look: [0,1.6,.4], angle: -.1, distance: 3.9, height: .8 },
    { at: 30, look: [0,1.6,.4], angle: .14, distance: 3.7, height: .8 },
    { at: 40, look: [-.8,1.7,.2], angle: -.06, distance: 3.9, height: .6 },
    { at: 50, look: [0,1.65,.4], angle: .04, distance: 3.4, height: .6 },
    { at: 60, look: [0,1.5,.3], angle: -.04, distance: 5.6, height: 1.4 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .1, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(BULB_TIME(cue))); } });
}
