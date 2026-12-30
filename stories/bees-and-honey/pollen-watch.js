import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,3.1],[20,3.3],[30,5.3],[40,6.9],[50,8.9],[60,11.3],[70,13.9]];
const storyTime = timeMap(pace);
export const POLLEN_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createPollenFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-.6,11.4,-3], angle: .25, distance: 7, height: 1 },
    { at: 10, look: [-3,10.6,.7], angle: .5, distance: 5, height: 1.1 },
    { at: 20, look: [-3,10.4,.8], angle: .35, distance: 4.4, height: 1.1 },
    { at: 30, look: [-.6,10.8,-.4], angle: .3, distance: 6.2, height: 1.4 },
    { at: 40, look: [1.8,10.3,-1.6], angle: .35, distance: 5.2, height: 1.4 },
    { at: 50, look: [1.7,9.9,-1.5], angle: .15, distance: 5, height: 1.6 },
    { at: 60, look: [.5,10.3,-.5], angle: .13, distance: 5.4, height: 1.05 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(POLLEN_TIME(cue))); } });
}
