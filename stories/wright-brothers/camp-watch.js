import { createFilm, timeMap } from '../../core/story-watch.js';

export const CAMP_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.6],[20,3.4],[23,6],[30,7.4],[34,9.8],[40,10.5],[50,11.6],[60,12.3],[70,13]];
const storyTime = timeMap(pace);
export const CAMP_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createCampFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-3.6,1.7,-3], angle: 0.5, distance: 6.2, height: 1 },
    { at: 10, look: [0,1.1,-1.2], angle: -0.12, distance: 5.4, height: 0.9 },
    { at: 20, look: [0,2.1,-1.2], angle: 0.1, distance: 7.6, height: -0.3 },
    { at: 30, look: [0,3.3,-1.7], angle: -0.1, distance: 8.2, height: -1.3 },
    { at: 40, look: [0,3.3,-1.7], angle: -0.1, distance: 8.2, height: -1.3 },
    { at: 50, look: [0,2.3,-0.5], angle: 0.05, distance: 7.6, height: 0.4 },
    { at: 60, look: [0,2.3,-0.5], angle: 0.05, distance: 7.6, height: 0.4 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(CAMP_TIME(cue))); } });
}
