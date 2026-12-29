import { createFilm, timeMap } from '../../core/story-watch.js';

export const SEARCH_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.6],[20,3.05],[30,4.75],[40,6.8],[50,8.15],[60,11],[70,13.8]];
const storyTime = timeMap(pace);
export const SEARCH_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createSearchFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-0.4,1.5,-4.6], angle: 0.1, distance: 5.2, height: 1.4 },
    { at: 10, look: [1,1.4,-1.4], angle: -0.35, distance: 4.2, height: 1 },
    { at: 20, look: [1.2,1.4,-1.3], angle: -0.25, distance: 3.8, height: 0.9 },
    { at: 30, look: [1.4,1.4,-1], angle: 0.1, distance: 5.5, height: 1.2 },
    { at: 40, look: [-1.3,1.2,1.5], angle: 0.5, distance: 4.1, height: 1.1 },
    { at: 50, look: [-0.6,1.5,1.1], angle: 0.35, distance: 4.2, height: 1 },
    { at: 60, look: [0,2,0.6], angle: 0.05, distance: 5, height: 0.8 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(SEARCH_TIME(cue))); } });
}
