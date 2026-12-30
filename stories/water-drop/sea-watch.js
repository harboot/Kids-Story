import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,3.7],[20,4.6],[30,6],[40,7],[50,9.8],[60,11.3],[70,13.9]];
const storyTime = timeMap(pace);
export const SEA_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createSeaFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-1,1.7,-2], angle: .1, distance: 6.4, height: 1.3 },
    { at: 10, look: [-.3,1.2,0], angle: -.3, distance: 5.4, height: 1.2 },
    { at: 20, look: [0,1.15,0], angle: .08, distance: 3.9, height: .95 },
    { at: 30, look: [-.2,1.3,0], angle: .35, distance: 4.6, height: .9 },
    { at: 40, look: [-.5,2.5,0], angle: -.05, distance: 7.4, height: .7 },
    { at: 50, look: [0,1.5,0], angle: -.35, distance: 4.8, height: .85 },
    { at: 60, look: [0,1.6,0], angle: .05, distance: 4.8, height: .85 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(SEA_TIME(cue))); } });
}
