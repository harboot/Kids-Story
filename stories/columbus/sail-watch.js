import { createFilm, timeMap } from '../../core/story-watch.js';

export const SAIL_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1],[20,3.8],[23,4],[28,7],[30,7.4],[40,8],[50,9.6],[60,11.5],[70,13.8]];
const storyTime = timeMap(pace);
export const SAIL_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createSailFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [6,4,-8], angle: -0.3, distance: 14, height: 1.6 },
    { at: 10, look: [-6,2,-10], angle: 0.1, distance: 9, height: 2.6 },
    { at: 20, look: [-2.6,1.3,1.6], angle: 0.3, distance: 5.4, height: 1.4 },
    { at: 30, look: [0,1.6,-2], angle: 0.2, distance: 6, height: 1.2 },
    { at: 40, look: [0,4,-16], angle: 0.1, distance: 11, height: 2 },
    { at: 50, look: [0,4,-16], angle: 0.05, distance: 11, height: 2 },
    { at: 60, look: [0,1.5,0], angle: 0.1, distance: 5.2, height: 1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(SAIL_TIME(cue))); } });
}
