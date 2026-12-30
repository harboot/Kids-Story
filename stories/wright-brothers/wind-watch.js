import { createFilm, timeMap } from '../../core/story-watch.js';

export const WIND_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.5],[20,4.1],[25,6.1],[30,7],[40,8.1],[45,9.7],[50,10.8],[60,12.4],[70,13.8]];
const storyTime = timeMap(pace);
export const WIND_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createWindFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-2.1,2.2,-0.8], angle: -0.14, distance: 5, height: 0.7 },
    { at: 10, look: [-0.1,1.5,0.2], angle: 0.1, distance: 3.6, height: 0.8 },
    { at: 20, look: [-0.1,1.5,0.2], angle: 0.1, distance: 3.6, height: 0.8 },
    { at: 30, look: [0,1.6,0.2], angle: -0.08, distance: 4, height: 1.1 },
    { at: 40, look: [1.2,1.5,0.2], angle: 0.1, distance: 4.4, height: 0.8 },
    { at: 50, look: [0.1,1.55,0.2], angle: -0.05, distance: 3.5, height: 0.75 },
    { at: 60, look: [0.15,1.7,0.1], angle: 0.05, distance: 4.9, height: 1.3 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(WIND_TIME(cue))); } });
}
