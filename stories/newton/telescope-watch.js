import { createFilm, timeMap } from '../../core/story-watch.js';

export const TELESCOPE_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,0.4],[20,3.1],[30,5.1],[40,7.1],[50,8.7],[60,11],[70,13.2]];
const storyTime = timeMap(pace);
export const TELESCOPE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createTelescopeFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-1.5,1.2,0], angle: 0.2, distance: 4.6, height: 1.3 },
    { at: 10, look: [-1.5,1.2,0], angle: 0.2, distance: 4.6, height: 1.3 },
    { at: 20, look: [-0.6,1.3,0], angle: 0.05, distance: 5, height: 1.2 },
    { at: 30, look: [0.6,1.4,-0.2], angle: -0.15, distance: 4.6, height: 0.9 },
    { at: 40, look: [0.6,1.4,-0.2], angle: -0.15, distance: 5, height: 1 },
    { at: 50, look: [3.6,10,-12], angle: -0.12, distance: 14, height: -5.9 },
    { at: 60, look: [0.6,1.8,-0.6], angle: 0.05, distance: 6, height: 1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(TELESCOPE_TIME(cue))); } });
}
