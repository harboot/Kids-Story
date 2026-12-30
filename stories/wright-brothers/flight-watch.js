import { createFilm, timeMap } from '../../core/story-watch.js';

export const FLIGHT_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,2.6],[20,4],[30,4.6],[42,9.8],[50,10.4],[60,12.6],[70,13.4]];
const storyTime = timeMap(pace);
export const FLIGHT_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createFlightFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-3.6,2,-5], angle: 0.35, distance: 8.6, height: 0.6 },
    { at: 10, look: [-4,1.3,-3], angle: 0.15, distance: 7, height: 0.4 },
    { at: 20, look: [-3,1.4,-2.6], angle: 0.05, distance: 8, height: 0.1 },
    { at: 30, look: [-3,1.4,-2.6], angle: 0.05, distance: 8, height: 0.1 },
    { at: 40, look: [0.2,2,-1.2], angle: -0.05, distance: 9, height: -0.5 },
    { at: 50, look: [2.7,1.2,0], angle: -0.1, distance: 9, height: 0.5 },
    { at: 60, look: [1.8,1.4,-0.1], angle: 0, distance: 9.8, height: 0.7 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(FLIGHT_TIME(cue))); } });
}
