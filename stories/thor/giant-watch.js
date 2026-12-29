import { createFilm, timeMap } from '../../core/story-watch.js';

export const GIANT_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1],[20,2.8],[30,4.7],[40,7.1],[50,9.8],[60,11],[70,13.4]];
const storyTime = timeMap(pace);
export const GIANT_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createGiantFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,1.4,5.3], angle: -2.45, distance: 5, height: 0.8 },
    { at: 10, look: [0,1.5,2.4], angle: -1.6, distance: 4.7, height: 1 },
    { at: 20, look: [0.1,1.9,0.4], angle: -0.5, distance: 5, height: 0.9 },
    { at: 30, look: [0.3,2.1,0.3], angle: -0.35, distance: 5, height: 0.8 },
    { at: 40, look: [0.3,2.1,0.3], angle: -0.28, distance: 5, height: 0.8 },
    { at: 50, look: [0,1.65,0.8], angle: 0.05, distance: 4, height: 0.8 },
    { at: 60, look: [0,1.6,0.8], angle: 0.1, distance: 4.3, height: 0.9 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(GIANT_TIME(cue))); } });
}
