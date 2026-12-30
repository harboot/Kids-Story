import { createFilm, timeMap } from '../../core/story-watch.js';

export const DECK_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,2.4],[20,5],[30,6],[40,6.6],[50,9.6],[60,10.2],[70,13.8]];
const storyTime = timeMap(pace);
export const DECK_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createDeckFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,3,-10], angle: -0.3, distance: 13, height: 2 },
    { at: 10, look: [-2.6,1.3,0.6], angle: 0.6, distance: 5.6, height: 1.3 },
    { at: 20, look: [0,1.6,0], angle: 0.15, distance: 5, height: 0.9 },
    { at: 30, look: [0,1.6,0], angle: 0.15, distance: 5, height: 0.9 },
    { at: 40, look: [5,6,-14], angle: -0.1, distance: 9, height: 0.6 },
    { at: 50, look: [5,6,-14], angle: -0.1, distance: 9, height: 0.6 },
    { at: 60, look: [-4.4,5,-5], angle: 0.5, distance: 7, height: 1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(DECK_TIME(cue))); } });
}
