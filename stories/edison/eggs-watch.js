import { createFilm, timeMap } from '../../core/story-watch.js';

export const EGGS_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.6],[20,2.2],[30,4.4],[40,5.6],[50,7.6],[60,8.6],[70,12.8]];
const storyTime = timeMap(pace);
export const EGGS_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createEggsFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-1.4,1.1,.1], angle: -.1, distance: 5.2, height: 1.1 },
    { at: 10, look: [-2,1.1,.3], angle: -.28, distance: 4.4, height: 1.1 },
    { at: 20, look: [-.6,1.1,.3], angle: .1, distance: 5, height: 1.2 },
    { at: 30, look: [.2,1,.6], angle: .12, distance: 4.8, height: 1.2 },
    { at: 40, look: [.4,.9,.8], angle: .05, distance: 3.6, height: 1.3 },
    { at: 50, look: [1,1.4,0], angle: -.1, distance: 5.6, height: 1.3 },
    { at: 60, look: [-1.7,.8,.8], angle: -.18, distance: 3.9, height: 1.5 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .1, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(EGGS_TIME(cue))); } });
}
