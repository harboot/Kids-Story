import { createFilm, timeMap } from '../../core/story-watch.js';

export const ISLAND_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,2],[20,4],[24,4.3],[30,8],[40,9.2],[50,10.4],[60,11.8],[70,13.8]];
const storyTime = timeMap(pace);
export const ISLAND_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createIslandFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,2,3], angle: 0.2, distance: 9, height: 3.6 },
    { at: 10, look: [-1.4,1.2,-1], angle: 0.3, distance: 5.4, height: 2 },
    { at: 20, look: [-4,2,-18], angle: 0.1, distance: 12, height: 1.6 },
    { at: 30, look: [0.4,1.3,-2], angle: -0.6, distance: 6, height: 1.6 },
    { at: 40, look: [0.6,1.3,-0.6], angle: 0.1, distance: 4.8, height: 1.8 },
    { at: 50, look: [0.6,1.3,-0.6], angle: 0.1, distance: 4.8, height: 1.8 },
    { at: 60, look: [0,1.4,0], angle: 0.1, distance: 5.6, height: 1.2 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(ISLAND_TIME(cue))); } });
}
