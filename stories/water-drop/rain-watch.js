import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,2.2],[10.1,2.3],[10.8,3],[20,4.2],[30,5],[40,6.8],[50,8.6],[60,10],[70,13.9]];
const storyTime = timeMap(pace);
export const RAIN_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createRainFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,1,0], angle: .25, distance: 9, height: 3 },
    { at: 10, look: [-2.6,2.4,-2], angle: .35, distance: 10, height: 1.4 },
    { at: 20, look: [0,1.4,0], angle: .1, distance: 8.6, height: 2.4 },
    { at: 30, look: [0,1.4,0], angle: -.25, distance: 8.8, height: 4.6 },
    { at: 40, look: [0,1.4,0], angle: -.15, distance: 8.4, height: 3 },
    { at: 50, look: [0,1,0], angle: -.1, distance: 7.4, height: 1.9 },
    { at: 60, look: [.8,2.8,-1.5], angle: .2, distance: 8.4, height: .3 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(RAIN_TIME(cue))); } });
}
