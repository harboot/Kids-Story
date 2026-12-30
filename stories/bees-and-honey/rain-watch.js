import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.4],[17,2],[18,2.7],[20,3.3],[30,5.4],[40,6],[50,6.8],[60,9.4],[70,13.9]];
const storyTime = timeMap(pace);
export const RAIN_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createRainFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [2.4,6.6,-2], angle: .1, distance: 6.6, height: 0 },
    { at: 10, look: [2.8,6.3,.3], angle: -.25, distance: 6, height: .1 },
    { at: 20, look: [1.6,4.3,.8], angle: -.1, distance: 5.6, height: .4 },
    { at: 30, look: [0,3.2,0], angle: .3, distance: 4.4, height: .75 },
    { at: 40, look: [0,3.2,0], angle: .1, distance: 4.9, height: .75 },
    { at: 50, look: [-1.4,3,.4], angle: .1, distance: 5.6, height: 1 },
    { at: 60, look: [-.4,3.4,0], angle: -.15, distance: 4.9, height: .6 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(RAIN_TIME(cue))); } });
}
