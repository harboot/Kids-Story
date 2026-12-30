import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.2],[20,4.6],[30,5.6],[40,7.4],[41.2,8.6],[50,9.5],[60,11.2],[70,13.4]];
const storyTime = timeMap(pace);
export const INTESTINE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createIntestineFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,2.4,6], angle: 3.05, distance: 8, height: 1.6 },
    { at: 10, look: [0,1.6,4], angle: 2.8, distance: 6, height: 1.4 },
    { at: 20, look: [0,1.2,0], angle: 1.4, distance: 5.9, height: 2.6 },
    { at: 30, look: [0,1.2,0], angle: 1.4, distance: 5.9, height: 2.6 },
    { at: 40, look: [0,1.4,0], angle: 0.5, distance: 5.4, height: 1.4 },
    { at: 50, look: [0,1.2,-2.5], angle: 0.25, distance: 5.9, height: 2.2 },
    { at: 60, look: [0,1.5,0], angle: 0.06, distance: 4.8, height: 0.9 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(INTESTINE_TIME(cue))); } });
}
