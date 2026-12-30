import { createFilm, timeMap } from '../../core/story-watch.js';

export const BICYCLES_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,.8],[14,3.8],[20,4.4],[30,5.8],[40,7.2],[45,7.9],[51,12.4],[60,13],[70,13.8]];
const storyTime = timeMap(pace);
export const BICYCLES_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createBicyclesFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-1.6,3.4,-0.9], angle: 0.22, distance: 7.2, height: 0.2 },
    { at: 10, look: [0.8,1.3,1.2], angle: 0.06, distance: 5.2, height: 1.2 },
    { at: 20, look: [0.1,1.1,1.1], angle: -0.16, distance: 4.3, height: 1 },
    { at: 30, look: [0.1,1.1,1.1], angle: -0.16, distance: 4.3, height: 1 },
    { at: 40, look: [1.2,1.4,0.8], angle: -0.1, distance: 5.8, height: 1.4 },
    { at: 50, look: [2.2,1.3,-1.2], angle: -0.06, distance: 7.6, height: 1.9 },
    { at: 60, look: [0.3,1.4,0.9], angle: 0.08, distance: 5.8, height: 1.5 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(BICYCLES_TIME(cue))); } });
}
