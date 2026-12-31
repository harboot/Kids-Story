import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.3],[14,3.8],[20,4],[30,5.4],[40,6],[50,8.4],[60,12.4],[70,14]];
const storyTime = timeMap(pace);
export const RIAU_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createRiauFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-2.8, 1.6, 2], angle: .5, distance: 9, height: 2.8 },
    { at: 10, look: [1.4, 1.4, 1.6], angle: .3, distance: 9.6, height: 2.8 },
    { at: 20, look: [6, 1.4, -2.6], angle: 1.15, distance: 9, height: 1.8 },
    { at: 30, look: [6, 1.4, -2.6], angle: 1.15, distance: 9, height: 1.8 },
    { at: 40, look: [3, 1, -2.6], angle: .5, distance: 9.4, height: 2.6 },
    { at: 50, look: [-4, .8, -3], angle: .12, distance: 13, height: 3.4 },
    { at: 60, look: [6.55, 1.5, -2.6], angle: 1.322, distance: 9.75, height: 2.5 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(RIAU_TIME(cue))); } });
}
