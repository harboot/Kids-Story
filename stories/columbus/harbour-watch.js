import { createFilm, timeMap } from '../../core/story-watch.js';

export const HARBOUR_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,2],[20,4.5],[24,4.6],[28,8.4],[30,8.75],[40,9.6],[50,11],[60,12.8],[70,13.8]];
const storyTime = timeMap(pace);
export const HARBOUR_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createHarbourFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-9,2.6,-16], angle: 0.25, distance: 10, height: 2.4 },
    { at: 10, look: [-5,2.4,-15], angle: -0.1, distance: 9, height: 2 },
    { at: 20, look: [-8.4,1.1,3.2], angle: 0.55, distance: 4.6, height: 1.7 },
    { at: 30, look: [-4.6,1.1,2.6], angle: 0.7, distance: 5, height: 1.7 },
    { at: 40, look: [0,1.3,-0.8], angle: 0.2, distance: 5.4, height: 1.8 },
    { at: 50, look: [-0.6,1.6,-4], angle: 0.12, distance: 8, height: 1.6 },
    { at: 60, look: [0,1.2,0], angle: 0.1, distance: 4.4, height: 0.9 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(HARBOUR_TIME(cue))); } });
}
