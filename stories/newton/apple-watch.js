import { createFilm, timeMap } from '../../core/story-watch.js';

export const APPLE_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.5],[20,3.7],[21,4.55],[30,5.2],[40,7.6],[50,9.6],[60,12],[70,14]];
const storyTime = timeMap(pace);
export const APPLE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createAppleFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0.1,1.4,-0.6], angle: 0.1, distance: 5.6, height: 1.2 },
    { at: 10, look: [0.1,2.6,-1.2], angle: -0.1, distance: 6, height: 0.7 },
    { at: 20, look: [1,0.5,0.8], angle: 0.12, distance: 4.4, height: 1.7 },
    { at: 30, look: [1,0.5,0.8], angle: 0.12, distance: 4.8, height: 1.7 },
    { at: 40, look: [1.1,1,0.7], angle: 0.25, distance: 4.6, height: 1.4 },
    { at: 50, look: [-0.2,2.2,-1], angle: -0.2, distance: 6.8, height: 0.9 },
    { at: 60, look: [0,1.2,-0.2], angle: 0.05, distance: 5.6, height: 1.8 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(APPLE_TIME(cue))); } });
}
