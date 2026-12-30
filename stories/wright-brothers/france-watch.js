import { createFilm, timeMap } from '../../core/story-watch.js';

export const FRANCE_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.8],[20,2.8],[30,3],[45,9.6],[50,9.8],[55,12.6],[60,12.8],[70,13.8]];
const storyTime = timeMap(pace);
export const FRANCE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createFranceFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,2.6,-12], angle: 0.15, distance: 15, height: -0.3 },
    { at: 10, look: [0,1.4,0.2], angle: 0.05, distance: 9, height: 0.5 },
    { at: 20, look: [0,1.4,0.2], angle: 0.05, distance: 9, height: 0.5 },
    { at: 30, look: [3.6,3.6,-5], angle: -0.05, distance: 13.5, height: -0.3 },
    { at: 40, look: [-3,3.6,-7], angle: 0.05, distance: 14, height: -0.3 },
    { at: 50, look: [0,2,-2], angle: 0, distance: 13, height: 0.8 },
    { at: 60, look: [2.2,1.2,2], angle: -0.1, distance: 9, height: 0.8 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(FRANCE_TIME(cue))); } });
}
