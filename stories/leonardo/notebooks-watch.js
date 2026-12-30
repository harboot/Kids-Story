import { createFilm, timeMap } from '../../core/story-watch.js';

export const NOTEBOOKS_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1],[20,3],[30,6.2],[33,6.4],[36,8],[40,8.6],[50,9.8],[60,11.6],[70,13.8]];
const storyTime = timeMap(pace);
export const NOTEBOOKS_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createNotebooksFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-2.2,4,-7], angle: 0.15, distance: 8, height: -0.4 },
    { at: 10, look: [1.5,1.8,-0.9], angle: -0.35, distance: 4.2, height: 0.7 },
    { at: 20, look: [1.7,1.8,-1], angle: -0.25, distance: 3.6, height: 0.5 },
    { at: 30, look: [1.5,1.8,-0.9], angle: -0.35, distance: 4.2, height: 0.7 },
    { at: 40, look: [-2.1,1.8,-1.4], angle: 0.35, distance: 4.4, height: 0.5 },
    { at: 50, look: [-0.8,2.6,-2.4], angle: 0.1, distance: 6.4, height: -0.2 },
    { at: 60, look: [0,1.6,-0.4], angle: 0.1, distance: 5.4, height: 1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(NOTEBOOKS_TIME(cue))); } });
}
