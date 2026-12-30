import { createFilm, timeMap } from '../../core/story-watch.js';

export const CELLAR_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,.6],[20,2.5],[30,4.4],[40,5.4],[50,7.1],[60,8.8],[70,12.5]];
const storyTime = timeMap(pace);
export const CELLAR_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createCellarFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-1.6,1.3,.3], angle: .16, distance: 4.3, height: 1 },
    { at: 10, look: [-1.6,1.3,.3], angle: .12, distance: 4.3, height: 1 },
    { at: 20, look: [-1.3,1.2,.5], angle: .04, distance: 4, height: 1.1 },
    { at: 30, look: [-1.3,1.2,.5], angle: .1, distance: 4.3, height: 1.1 },
    { at: 40, look: [.3,1.2,.5], angle: -.1, distance: 4.8, height: 1.2 },
    { at: 50, look: [.9,1.2,0], angle: -.14, distance: 4.4, height: 1.2 },
    { at: 60, look: [1.4,1.7,-.1], angle: -.2, distance: 4.1, height: .9 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .1, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(CELLAR_TIME(cue))); } });
}
