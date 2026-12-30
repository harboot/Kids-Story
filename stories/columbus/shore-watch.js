import { createFilm, timeMap } from '../../core/story-watch.js';

export const SHORE_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.5],[20,3.5],[30,5],[40,7.5],[50,8.8],[60,10.8],[70,13.9]];
const storyTime = timeMap(pace);
export const SHORE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createShoreFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [5,2,-24], angle: -0.2, distance: 12, height: 3 },
    { at: 10, look: [0.5,0.6,-13], angle: 0.5, distance: 7, height: 2.2 },
    { at: 20, look: [0,0.6,-9], angle: -0.5, distance: 6, height: 2 },
    { at: 30, look: [0,0.6,-9], angle: -0.3, distance: 6, height: 2 },
    { at: 40, look: [0,0.9,-4], angle: 0.35, distance: 5.6, height: 1.8 },
    { at: 50, look: [0,1.3,-0.4], angle: 0.12, distance: 5.8, height: 1.4 },
    { at: 60, look: [0,1.4,0], angle: 0.1, distance: 4.8, height: 1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(SHORE_TIME(cue))); } });
}
