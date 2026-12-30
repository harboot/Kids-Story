import { createFilm, timeMap } from '../../core/story-watch.js';

export const HARBOUR_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.2],[20,3.6],[30,6.4],[40,7.6],[50,8.5],[60,11],[70,13.8]];
const storyTime = timeMap(pace);
export const HARBOUR_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createHarbourFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [1,3,-3], angle: -.35, distance: 12.5, height: 1.8 },
    { at: 10, look: [1.8,1.8,-1.6], angle: -.1, distance: 7, height: 1.2 },
    { at: 20, look: [1,4.3,-3.6], angle: .25, distance: 9.5, height: -.6 },
    { at: 30, look: [-.6,3,-6], angle: .1, distance: 10.4, height: 2.6 },
    { at: 40, look: [-.6,2.6,-5], angle: -.25, distance: 10, height: 1.4 },
    { at: 50, look: [-2,2.2,-5], angle: .3, distance: 10, height: 1.2 },
    { at: 60, look: [0,1.4,0], angle: .1, distance: 5, height: 1.3 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(HARBOUR_TIME(cue))); } });
}
