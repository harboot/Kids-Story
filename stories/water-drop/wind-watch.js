import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,2.2],[20,4],[30,5.5],[40,7],[50,9.2],[60,11.2],[70,13.9]];
const storyTime = timeMap(pace);
export const WIND_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createWindFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,.4,0], angle: .2, distance: 9.2, height: 3.5 },
    { at: 10, look: [0,.4,0], angle: .5, distance: 10.4, height: 2.6 },
    { at: 20, look: [0,.4,0], angle: .1, distance: 10.4, height: 5 },
    { at: 30, look: [0,.4,0], angle: -.2, distance: 10.4, height: 5.4 },
    { at: 40, look: [0,.4,0], angle: -.4, distance: 10.6, height: 6.4 },
    { at: 50, look: [0,.4,0], angle: -.5, distance: 9.6, height: 2.6 },
    { at: 60, look: [0,.4,0], angle: 0, distance: 7.8, height: 3 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(WIND_TIME(cue))); } });
}
