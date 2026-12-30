import { createFilm, timeMap } from '../../core/story-watch.js';

export const HILLS_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.4],[20,2.6],[24,5.8],[30,6.2],[40,8.4],[50,10.4],[60,12.3],[70,14]];
const storyTime = timeMap(pace);
export const HILLS_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createHillsFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,4.5,-18], angle: 0.2, distance: 10, height: 2 },
    { at: 10, look: [-2,4,-5], angle: 0.45, distance: 9.5, height: 0.6 },
    { at: 20, look: [-4.4,1.1,1.8], angle: 0.5, distance: 5.4, height: 1.8 },
    { at: 30, look: [-0.6,1.4,0], angle: 0.12, distance: 5.2, height: 1.4 },
    { at: 40, look: [0,2.4,-0.6], angle: -0.14, distance: 6, height: 0.3 },
    { at: 50, look: [0,1.4,0], angle: -0.1, distance: 4.2, height: 1.4 },
    { at: 60, look: [0,1.2,0], angle: 0.1, distance: 4.6, height: 1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(HILLS_TIME(cue))); } });
}
