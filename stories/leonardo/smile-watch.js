import { createFilm, timeMap } from '../../core/story-watch.js';

export const SMILE_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.4],[20,3.2],[30,5],[40,7.2],[43,9],[50,9.8],[60,11.6],[70,13.8]];
const storyTime = timeMap(pace);
export const SMILE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createSmileFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,2,-12], angle: 0.12, distance: 14, height: 2.4 },
    { at: 10, look: [-2.6,1.5,-1.8], angle: 0.2, distance: 5.4, height: 0.8 },
    { at: 20, look: [1.6,1.8,-0.9], angle: -0.35, distance: 4.4, height: 0.7 },
    { at: 30, look: [2.6,1.7,-2], angle: -0.25, distance: 6, height: 1.1 },
    { at: 40, look: [1.6,1.8,-0.9], angle: -0.35, distance: 4.4, height: 0.7 },
    { at: 50, look: [1.85,2,-1], angle: -0.35, distance: 3, height: 0.2 },
    { at: 60, look: [0,1.6,-0.6], angle: 0.05, distance: 6, height: 1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(SMILE_TIME(cue))); } });
}
