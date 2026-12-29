import { createFilm, timeMap } from '../../core/story-watch.js';

export const RAINBOW_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1],[20,3],[30,4.2],[40,5.3],[50,8.5],[60,10.2],[70,13.4]];
const storyTime = timeMap(pace);
export const RAINBOW_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createRainbowFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0.1,1.6,-5.4], angle: 0.35, distance: 5.5, height: 1.1 },
    { at: 10, look: [0.05,1.5,-1.2], angle: 0.3, distance: 4.8, height: 1 },
    { at: 20, look: [0,1.5,0.8], angle: 0.2, distance: 4.3, height: 0.9 },
    { at: 30, look: [0,2.1,0.8], angle: -0.05, distance: 4.8, height: 0.5 },
    { at: 40, look: [0,1.7,0.4], angle: -0.15, distance: 5.5, height: 1.1 },
    { at: 50, look: [0,2.9,-0.2], angle: 0.02, distance: 6, height: 0.5 },
    { at: 60, look: [0,1.7,0.8], angle: 0.1, distance: 4.6, height: 0.8 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(RAINBOW_TIME(cue))); } });
}
