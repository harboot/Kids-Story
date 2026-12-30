import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.4],[11,1.9],[20,3.3],[30,5.3],[40,6.8],[50,8.3],[54,9.1],[54.35,9.45],[60,10.5],[70,13.9]];
const storyTime = timeMap(pace);
export const RAIN_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createRainFilm({ y, resetPose, render }) {
  const shots = [
    { at: 0, look: [-.6,y-.5,-1], angle: -.2, distance: 5.8, height: 1.2 },
    { at: 10, look: [-1.3,y-.3,.1], angle: -.1, distance: 3.9, height: .5 },
    { at: 20, look: [-.6,y-1.2,-.4], angle: .1, distance: 5.2, height: 2 },
    { at: 30, look: [.7,y-.2,.1], angle: .2, distance: 4.6, height: .5 },
    { at: 40, look: [.6,y+.1,-1.2], angle: .12, distance: 5.8, height: .3 },
    { at: 50, look: [.5,y+.1,-1.6], angle: -.12, distance: 5.8, height: .4 },
    { at: 60, look: [0,y+.3,-.4], angle: .3, distance: 5.6, height: .2 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(RAIN_TIME(cue))); } });
}
