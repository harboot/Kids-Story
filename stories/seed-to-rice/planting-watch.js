import { createFilm, timeMap } from '../../core/story-watch.js';

export const PLANTING_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,2.8],[20,3.5],[30,4],[40,5.7],[40.1,5.8],[43.3,9],[50,10.2],[60,11.7],[70,13.8]];
const storyTime = timeMap(pace);
export const PLANTING_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createPlantingFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-2.3,1.3,1.2], angle: .55, distance: 4.8, height: 1.3 },
    { at: 10, look: [-2,1.2,.4], angle: .4, distance: 3.9, height: 1.1 },
    { at: 20, look: [-2,1.2,.4], angle: .35, distance: 4.2, height: 1.1 },
    { at: 30, look: [-1,.95,-3.4], angle: .15, distance: 4.5, height: 1.2 },
    { at: 40, look: [1.2,.9,-3.4], angle: -.15, distance: 4.8, height: 1.2 },
    { at: 50, look: [.7,.8,-4], angle: .25, distance: 6.6, height: 3 },
    { at: 60, look: [0,1.4,-.2], angle: .1, distance: 5, height: 1.4 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(PLANTING_TIME(cue))); } });
}
