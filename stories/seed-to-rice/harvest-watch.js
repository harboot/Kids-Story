import { createFilm, timeMap } from '../../core/story-watch.js';

export const HARVEST_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,2],[20,3.9],[21,4.3],[24.4,7.7],[30,8.1],[40,9.5],[50,10.3],[60,12],[70,13.8]];
const storyTime = timeMap(pace);
export const HARVEST_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createHarvestFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,2.2,-3], angle: -.4, distance: 11.5, height: 3 },
    { at: 10, look: [-.2,1.7,-2], angle: -.6, distance: 7.4, height: 1.9 },
    { at: 20, look: [-1,1,-2.4], angle: -2.3, distance: 4.3, height: 1.7 },
    { at: 30, look: [1.4,1,-2.4], angle: -2.7, distance: 4.3, height: 1.7 },
    { at: 40, look: [2.5,1.1,-.8], angle: -.45, distance: 4.8, height: 1.9 },
    { at: 50, look: [3.5,.85,0], angle: .05, distance: 3.9, height: 1.3 },
    { at: 60, look: [0,1.4,-.1], angle: .1, distance: 5, height: 1.3 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(HARVEST_TIME(cue))); } });
}
