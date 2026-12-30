import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.2],[20,3.6],[30,5.6],[40,8.2],[50,8.6],[60,11.4],[70,13.4]];
const storyTime = timeMap(pace);
export const COLON_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createColonFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,2.4,6], angle: 3.05, distance: 8, height: 1.4 },
    { at: 10, look: [0,1.6,4], angle: 2.8, distance: 6, height: 1.4 },
    { at: 20, look: [0,1.4,0], angle: 1.2, distance: 5.9, height: 2.4 },
    { at: 30, look: [0,1.4,0], angle: 1.2, distance: 5.9, height: 2.4 },
    { at: 40, look: [0,1.4,0], angle: 0.3, distance: 5.4, height: 1.2 },
    { at: 50, look: [0,1.8,-2], angle: 0.25, distance: 6, height: 1.4 },
    { at: 60, look: [0,1.4,0], angle: 0.06, distance: 4.8, height: 0.9 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(COLON_TIME(cue))); } });
}
