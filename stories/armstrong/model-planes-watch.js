import { createFilm, timeMap } from '../../core/story-watch.js';

export const MODEL_PLANES_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,.2],[20,2],[30,4.9],[40,6.4],[44,8.3],[50,9.3],[60,11.9],[70,13.9]];
const storyTime = timeMap(pace);
export const MODEL_PLANES_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createModelPlanesFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [.2,3.1,-6], angle: .1, distance: 6.6, height: -.2 },
    { at: 10, look: [-4.2,1.4,-3.4], angle: .95, distance: 3.5, height: .8 },
    { at: 20, look: [-4.2,1.45,-3.4], angle: .85, distance: 3.4, height: .7 },
    { at: 30, look: [-4.1,1.9,-3.1], angle: .75, distance: 4.1, height: .6 },
    { at: 40, look: [-.6,2.4,-1.4], angle: .25, distance: 6.6, height: .3 },
    { at: 50, look: [0,3.3,-1.6], angle: -.2, distance: 8.2, height: -.7 },
    { at: 60, look: [0,1.5,0], angle: .1, distance: 5.2, height: .9 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(MODEL_PLANES_TIME(cue))); } });
}
