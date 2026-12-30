import { createFilm, timeMap } from '../../core/story-watch.js';

export const KITCHEN_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,.8],[20,4.1],[20.3,4.4],[21.1,5.2],[30,5.8],[40,7.2],[50,8.5],[60,11],[61,12],[70,13.8]];
const storyTime = timeMap(pace);
export const KITCHEN_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createKitchenFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-2,1.2,-2.1], angle: .15, distance: 4.4, height: 1.4 },
    { at: 10, look: [-2,1.2,-2.1], angle: .2, distance: 4.4, height: 1.4 },
    { at: 20, look: [-1.8,1.2,-2.1], angle: .4, distance: 4, height: 1.4 },
    { at: 30, look: [1.1,1.2,-1.9], angle: .95, distance: 3.9, height: 1.65 },
    { at: 40, look: [1.5,1.2,-1.7], angle: .9, distance: 3.6, height: 1.65 },
    { at: 50, look: [1.4,1.2,-1.9], angle: .45, distance: 3.9, height: 1 },
    { at: 60, look: [1,1.7,-1.6], angle: .3, distance: 5.2, height: .8 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(KITCHEN_TIME(cue))); } });
}
