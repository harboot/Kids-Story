import { createFilm, timeMap } from '../../core/story-watch.js';

export const HIGHER_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.6],[20,6],[30,6.4],[40,9.4],[50,10],[60,11.4],[70,13.4]];
const storyTime = timeMap(pace);
export const HIGHER_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createHigherFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0.3,2.2,0.8], angle: -0.25, distance: 6.4, height: 0.4 },
    { at: 10, look: [0,4,0.6], angle: 0.15, distance: 8.5, height: 1.2 },
    { at: 20, look: [0.3,8.4,0.9], angle: 0.02, distance: 6.5, height: 0.8 },
    { at: 30, look: [0.3,8.4,0.9], angle: 0.02, distance: 6.5, height: 0.8 },
    { at: 40, look: [0,8,-1], angle: -0.15, distance: 11.5, height: 4.5 },
    { at: 50, look: [0,7,-5], angle: 0.1, distance: 12.5, height: 6 },
    { at: 60, look: [0,7,-5], angle: 0.1, distance: 12.5, height: 6 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(HIGHER_TIME(cue))); } });
}
