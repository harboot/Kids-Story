import { createFilm, timeMap } from '../../core/story-watch.js';

export const WINDMILL_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1],[20,3.9],[30,4.8],[40,6.1],[45,6.8],[47,8.6],[50,8.7],[60,10.4],[70,13.8]];
const storyTime = timeMap(pace);
export const WINDMILL_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createWindmillFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-2.2,1.9,-0.5], angle: 0.35, distance: 5, height: 0.8 },
    { at: 10, look: [-0.6,1.35,0.3], angle: 0.1, distance: 4.6, height: 1.1 },
    { at: 20, look: [-1.9,1.8,-0.4], angle: 0.05, distance: 4.6, height: 0.9 },
    { at: 30, look: [0,1.4,0.5], angle: -0.05, distance: 4.2, height: 0.9 },
    { at: 40, look: [1.7,1,0.4], angle: -0.3, distance: 4.8, height: 1.3 },
    { at: 50, look: [0.2,1.5,-0.2], angle: -0.05, distance: 6.4, height: 1.6 },
    { at: 60, look: [0,1.5,-0.2], angle: 0.1, distance: 6, height: 1.5 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(WINDMILL_TIME(cue))); } });
}
