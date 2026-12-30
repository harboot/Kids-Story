import { createFilm, timeMap } from '../../core/story-watch.js';

export const LANTERN_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.25],[20,2.5],[30,4.5],[40,6],[50,7.6],[60,10.4],[70,13.8]];
const storyTime = timeMap(pace);
export const LANTERN_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createLanternFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [1,0.8,0.2], angle: -0.28, distance: 3.8, height: 1.2 },
    { at: 10, look: [0.3,1.4,0.5], angle: 0.05, distance: 4.6, height: 1 },
    { at: 20, look: [0.3,1.4,0.5], angle: 0.05, distance: 4.6, height: 1 },
    { at: 30, look: [1,3.5,-1.6], angle: -0.06, distance: 6.6, height: -0.2 },
    { at: 40, look: [-1.4,1.8,-0.8], angle: 0.34, distance: 6.2, height: 1 },
    { at: 50, look: [0.8,3.5,-1.8], angle: -0.1, distance: 7, height: -0.4 },
    { at: 60, look: [0,2.1,0.2], angle: 0.08, distance: 6.4, height: 0.8 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(LANTERN_TIME(cue))); } });
}
