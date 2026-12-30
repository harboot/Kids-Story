import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,2],[20,4],[30,4.4],[40,5.6],[50,7.4],[60,9.2],[70,13.9]];
const storyTime = timeMap(pace);
export const VILLAGE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createVillageFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,.9,0], angle: .2, distance: 8, height: 2.6 },
    { at: 10, look: [0,.9,0], angle: .05, distance: 8, height: 2.6 },
    { at: 20, look: [0,.9,0], angle: -.15, distance: 7.6, height: 2.6 },
    { at: 30, look: [0,.8,-1.5], angle: -.25, distance: 9.4, height: 5 },
    { at: 40, look: [-1.6,1.8,-2.2], angle: .2, distance: 9, height: 1.6 },
    { at: 50, look: [1,1.7,-2], angle: -.2, distance: 8.8, height: 1.6 },
    { at: 60, look: [0,1.35,0], angle: 0, distance: 6.4, height: 1.5 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(VILLAGE_TIME(cue))); } });
}
