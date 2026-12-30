import { createFilm, timeMap } from '../../core/story-watch.js';

export const LION_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.8],[16,6],[20,6.4],[30,7.8],[40,8.4],[50,10],[60,11.6],[70,13.8]];
const storyTime = timeMap(pace);
export const LION_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createLionFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,4,-12], angle: 0.1, distance: 14, height: -1 },
    { at: 10, look: [-3.6,1.2,-3], angle: 0.35, distance: 6.4, height: 1 },
    { at: 20, look: [-2.5,1.2,-1.2], angle: 0.55, distance: 4.6, height: 0.7 },
    { at: 30, look: [-2.2,1.2,-0.6], angle: 0.65, distance: 3.8, height: 0.6 },
    { at: 40, look: [0,5,-9], angle: 0, distance: 13, height: -2.5 },
    { at: 50, look: [0,5,-9], angle: 0, distance: 13, height: -2.5 },
    { at: 60, look: [0,1.6,-0.6], angle: 0.05, distance: 6, height: 1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(LION_TIME(cue))); } });
}
