import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,2.3],[20,3.4],[30,5],[40,6.6],[50,8.1],[60,9.9],[70,13.9]];
const storyTime = timeMap(pace);
export const FLIGHT_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createFlightFilm({ y, near, resetPose, render }) {
  const shots = [
    { at: 0, look: [-7,12.6,-6.2], angle: .15, distance: 4.8, height: .1 },
    { at: 10, look: near(2.85), angle: .1, distance: 6.6, height: .3 },
    { at: 20, look: near(4.2), angle: -.15, distance: 7.6, height: .5 },
    { at: 30, look: near(5.8,0,.9), angle: -.35, distance: 8, height: .8 },
    { at: 40, look: near(7.35,-.3,.8), angle: .1, distance: 7.4, height: .7 },
    { at: 50, look: near(9,0,.85), angle: .2, distance: 6.8, height: .4 },
    { at: 60, look: [0,y-.15,.5], angle: .35, distance: 4.4, height: .1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(FLIGHT_TIME(cue))); } });
}
