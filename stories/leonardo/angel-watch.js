import { createFilm, timeMap } from '../../core/story-watch.js';

export const ANGEL_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.6],[20,3],[30,5.6],[33,6.2],[40,8.2],[50,8.6],[60,11.2],[70,13.8]];
const storyTime = timeMap(pace);
export const ANGEL_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createAngelFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,3,-7], angle: 0.1, distance: 8.2, height: 0.6 },
    { at: 10, look: [-3.6,1.4,-2], angle: 0.45, distance: 5.6, height: 1.6 },
    { at: 20, look: [1.5,1.7,-0.8], angle: -0.3, distance: 4.2, height: 0.8 },
    { at: 30, look: [1.7,1.7,-0.9], angle: -0.2, distance: 3.6, height: 0.5 },
    { at: 40, look: [-0.6,1.7,-1.2], angle: 0.15, distance: 6, height: 1.2 },
    { at: 50, look: [0.6,1.7,-0.8], angle: -0.1, distance: 5.4, height: 1 },
    { at: 60, look: [0,1.4,0], angle: 0.1, distance: 4.8, height: 1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(ANGEL_TIME(cue))); } });
}
