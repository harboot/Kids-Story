import { createFilm, timeMap } from '../../core/story-watch.js';

export const TOY_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.4],[15,4.2],[20,4.3],[30,5],[40,5.8],[46,11.8],[50,12],[60,12.7],[70,13.4]];
const storyTime = timeMap(pace);
export const TOY_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createToyFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-1.7,2.6,-3.8], angle: 0.16, distance: 3.1, height: 0.4 },
    { at: 10, look: [1.2,1.5,-1.8], angle: -0.08, distance: 5.4, height: 1.1 },
    { at: 20, look: [0.05,1.35,-0.4], angle: 0.1, distance: 3.9, height: 0.8 },
    { at: 30, look: [0.05,1.35,-0.4], angle: 0.1, distance: 3.9, height: 0.8 },
    { at: 40, look: [0,3,0.2], angle: 0.04, distance: 5.4, height: -0.5 },
    { at: 50, look: [0,1.4,0.7], angle: 0.06, distance: 4.8, height: 1.3 },
    { at: 60, look: [0,1.4,0.7], angle: 0.06, distance: 4.8, height: 1.3 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(TOY_TIME(cue))); } });
}
