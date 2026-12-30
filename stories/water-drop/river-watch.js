import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.9],[20,2.6],[30,4.5],[40,6.5],[50,8.4],[55,9.1],[57,10.4],[60,11.7],[70,13.9]];
const storyTime = timeMap(pace);
export const RIVER_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createRiverFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,.9,0], angle: .25, distance: 8, height: 2 },
    { at: 10, look: [0,1.1,0], angle: .1, distance: 7.6, height: 2 },
    { at: 20, look: [0,1.1,0], angle: -.2, distance: 8.2, height: 2.2 },
    { at: 30, look: [0,1.1,0], angle: -.3, distance: 8.6, height: 2.6 },
    { at: 40, look: [0,1.1,0], angle: .1, distance: 8.6, height: 2.6 },
    { at: 50, look: [0,.9,0], angle: .25, distance: 8.8, height: 2.8 },
    { at: 60, look: [0,1.4,0], angle: 0, distance: 6.4, height: 1.4 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(RIVER_TIME(cue))); } });
}
