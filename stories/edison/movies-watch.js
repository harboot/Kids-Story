import { createFilm, timeMap } from '../../core/story-watch.js';

export const MOVIES_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.6],[20,3],[30,4.1],[31.5,5.6],[32.1,6.2],[40,7.4],[50,8.4],[60,10],[70,12.7]];
const storyTime = timeMap(pace);
export const MOVIES_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createMoviesFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,2.8,-3.8], angle: -.1, distance: 9, height: 1.2 },
    { at: 10, look: [.5,1.6,.2], angle: -.22, distance: 5.2, height: 1.4 },
    { at: 20, look: [0,1.9,-.9], angle: .06, distance: 3.8, height: .5 },
    { at: 30, look: [0,1.8,-.9], angle: -.06, distance: 3.9, height: .6 },
    { at: 40, look: [-2.6,1.9,1], angle: .2, distance: 4.2, height: .8 },
    { at: 50, look: [1.6,1.4,-1], angle: -.14, distance: 4.6, height: 1 },
    { at: 60, look: [-.3,1.7,-.4], angle: 0, distance: 6.6, height: 1.6 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .1, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(MOVIES_TIME(cue))); } });
}
