import { createFilm, timeMap } from '../../core/story-watch.js';

export const MENLO_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1],[20,3],[30,4.4],[40,6.8],[50,8.4],[60,10.2],[70,12.9]];
const storyTime = timeMap(pace);
export const MENLO_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createMenloFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-2.5,1.5,-1.2], angle: .12, distance: 5.6, height: 1.1 },
    { at: 10, look: [-1.8,1.5,-1], angle: .14, distance: 5.2, height: 1.1 },
    { at: 20, look: [-.6,1.5,-.2], angle: .14, distance: 4.8, height: 1.1 },
    { at: 30, look: [-.5,2.1,.2], angle: .02, distance: 4.6, height: .7 },
    { at: 40, look: [2.2,1.4,-.8], angle: -.24, distance: 4.9, height: 1.2 },
    { at: 50, look: [-2,1.2,1.6], angle: .2, distance: 4.9, height: 1.2 },
    { at: 60, look: [-.2,1.7,-.6], angle: -.04, distance: 6.4, height: 1.3 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .1, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(MENLO_TIME(cue))); } });
}
