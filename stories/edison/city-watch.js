import { createFilm, timeMap } from '../../core/story-watch.js';

export const CITY_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.2],[20,3.4],[30,4.4],[40,5.6],[50,8],[60,10.4],[70,12.7]];
const storyTime = timeMap(pace);
export const CITY_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createCityFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,4.5,-4], angle: -.14, distance: 12.5, height: 2.4 },
    { at: 10, look: [-3.4,1.3,.2], angle: .12, distance: 4.8, height: 1 },
    { at: 20, look: [-.4,1.5,.4], angle: -.12, distance: 3.8, height: .8 },
    { at: 30, look: [-.4,1.5,.4], angle: -.08, distance: 4.2, height: .8 },
    { at: 40, look: [0,.6,-1], angle: .04, distance: 5.4, height: 3 },
    { at: 50, look: [0,4,-3.6], angle: -.16, distance: 11.5, height: 1.6 },
    { at: 60, look: [0,2.6,-1.6], angle: 0, distance: 10, height: 2.8 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(CITY_TIME(cue))); } });
}
