import { createFilm, timeMap } from '../../core/story-watch.js';

export const SUPPER_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,.8],[20,2.6],[25,4.4],[30,4.8],[40,6],[44,9.2],[50,9.8],[60,11.4],[70,13.8]];
const storyTime = timeMap(pace);
export const SUPPER_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createSupperFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,3.4,-6.4], angle: 0.05, distance: 11, height: -0.4 },
    { at: 10, look: [-3.2,2.8,-5], angle: 0.45, distance: 6.4, height: 0.6 },
    { at: 20, look: [0.4,2.4,-3.2], angle: -0.15, distance: 8, height: 1 },
    { at: 30, look: [-3,2.2,-4.2], angle: 0.35, distance: 6.2, height: 0.8 },
    { at: 40, look: [-3,2.2,-4.2], angle: 0.35, distance: 6.2, height: 0.8 },
    { at: 50, look: [0,3,-5], angle: 0, distance: 10, height: 0 },
    { at: 60, look: [0,1.8,-0.8], angle: 0.1, distance: 6, height: 1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(SUPPER_TIME(cue))); } });
}
