import { createFilm, timeMap } from '../../core/story-watch.js';

export const CAMBRIDGE_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,0.4],[20,3],[30,4.8],[40,7],[50,9.7],[60,12.1],[70,13.8]];
const storyTime = timeMap(pace);
export const CAMBRIDGE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createCambridgeFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,4.2,-14], angle: 0.08, distance: 12, height: 1 },
    { at: 10, look: [0,1.6,-7], angle: -0.12, distance: 8, height: 1.8 },
    { at: 20, look: [0.3,1.1,-0.4], angle: 0.14, distance: 5.2, height: 1.5 },
    { at: 30, look: [-2.2,1.1,-0.5], angle: 0.3, distance: 5, height: 1.7 },
    { at: 40, look: [2.8,1.2,-0.5], angle: -0.3, distance: 5, height: 1.7 },
    { at: 50, look: [1.5,1.2,-0.3], angle: -0.2, distance: 5.8, height: 1.7 },
    { at: 60, look: [0,1.1,0.2], angle: 0.06, distance: 5.6, height: 1.9 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(CAMBRIDGE_TIME(cue))); } });
}
