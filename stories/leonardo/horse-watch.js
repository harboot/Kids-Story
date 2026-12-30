import { createFilm, timeMap } from '../../core/story-watch.js';

export const HORSE_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.6],[20,3],[30,5],[33,6.6],[40,7.4],[45,9.4],[50,10],[53,11.2],[60,12],[70,13.8]];
const storyTime = timeMap(pace);
export const HORSE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createHorseFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-1.8,4.6,-6.4], angle: 0.15, distance: 12, height: -2.2 },
    { at: 10, look: [2.3,1.6,-1.4], angle: -0.25, distance: 6, height: 1 },
    { at: 20, look: [2.3,1.6,-1.4], angle: 0.1, distance: 5.2, height: 0.8 },
    { at: 30, look: [-0.8,3,-5], angle: 0.1, distance: 9.5, height: 0.4 },
    { at: 40, look: [-1.2,3.6,-5.8], angle: -0.25, distance: 10.5, height: -0.8 },
    { at: 50, look: [-1.2,3.6,-5.8], angle: -0.25, distance: 10.5, height: -0.8 },
    { at: 60, look: [0,1.7,-0.8], angle: 0.1, distance: 6, height: 1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(HORSE_TIME(cue))); } });
}
