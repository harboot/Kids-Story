import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,3],[20,4.3],[30,6],[40,7.2],[50,9.6],[60,12],[70,13.9]];
const storyTime = timeMap(pace);
export const FLIGHT_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createFlightFilm({ flightAt, hiveYaw, resetPose, render }) {
  const follow = (t, offset = 0) => { const look = flightAt(t); return { look, angle: Math.atan2(-look[0], -look[2]) + offset, distance: 5.5, height: .7 }; };
  const shots = [
    { at: 0, look: [-8.6,5.8,-8], angle: hiveYaw + .12, distance: 4.6, height: .7 },
    { at: 10, look: [-8.3,5.7,-7.7], angle: hiveYaw + .2, distance: 3.6, height: .5 },
    { at: 20, look: [-8.2,5.8,-7.6], angle: hiveYaw + .05, distance: 4.8, height: .8 },
    { at: 30, ...follow(6.6, 1) },
    { at: 40, ...follow(8.4) },
    { at: 50, ...follow(10.8, -1) },
    { at: 60, look: [0,7.1,-.6], angle: .02, distance: 5.2, height: .7 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(FLIGHT_TIME(cue))); } });
}
