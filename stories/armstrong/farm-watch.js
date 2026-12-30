import { createFilm, timeMap } from '../../core/story-watch.js';

export const FARM_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.6],[20,3.6],[30,5],[40,6.7],[50,9.4],[60,10.3],[70,13.1]];
const storyTime = timeMap(pace);
export const FARM_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createFarmFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-.4,1.5,-6], angle: .2, distance: 7, height: 1.4 },
    { at: 10, look: [-.4,1.5,-3.5], angle: .2, distance: 7.2, height: 1.4 },
    { at: 20, look: [0,1.4,-.6], angle: .15, distance: 7.6, height: 1.4 },
    { at: 30, look: [0,2,-.8], angle: -.3, distance: 8, height: 1.4 },
    { at: 40, look: [0,2.2,-1], angle: .3, distance: 8.4, height: 1.6 },
    { at: 50, look: [0,2.2,-1], angle: .15, distance: 8.4, height: 1.4 },
    { at: 60, look: [-2.6,4.2,-8], angle: .24, distance: 12, height: -1.6 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .1, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(FARM_TIME(cue))); } });
}
