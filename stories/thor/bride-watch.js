import { createFilm, timeMap } from '../../core/story-watch.js';

export const BRIDE_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.2],[20,3.5],[30,5.9],[40,8.2],[50,9.1],[60,10.6],[70,13.6]];
const storyTime = timeMap(pace);
export const BRIDE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createBrideFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0.3,1.5,-0.6], angle: 0.25, distance: 4.2, height: 0.7 },
    { at: 10, look: [0.3,1.5,-1], angle: 0.3, distance: 4.4, height: 0.9 },
    { at: 20, look: [-1.1,1.65,-2.8], angle: 0.42, distance: 4.5, height: 0.9 },
    { at: 30, look: [-1.1,1.65,-2.8], angle: 0.34, distance: 4.3, height: 0.8 },
    { at: 40, look: [0.4,1.35,-1.9], angle: 0.1, distance: 4.6, height: 0.7 },
    { at: 50, look: [0,1.7,0.7], angle: 0.1, distance: 4.6, height: 0.7 },
    { at: 60, look: [0,1.6,0.8], angle: 0.15, distance: 4, height: 0.7 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(BRIDE_TIME(cue))); } });
}
