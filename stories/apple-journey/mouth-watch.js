import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.2],[20,4.2],[30,4.4],[33,7.4],[40,7.5],[50,8.4],[60,10.8],[70,13.9]];
const storyTime = timeMap(pace);
export const MOUTH_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createMouthFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,3.2,6], angle: 2.95, distance: 8.6, height: 0.9 },
    { at: 10, look: [0,2.3,1.6], angle: 2.6, distance: 5.4, height: 1.5 },
    { at: 20, look: [0,2.1,0], angle: 1.1, distance: 5.2, height: 1.1 },
    { at: 30, look: [0,2.3,0], angle: 0.25, distance: 5.9, height: 0.9 },
    { at: 40, look: [0,2.3,0], angle: 0.25, distance: 5.9, height: 0.9 },
    { at: 50, look: [0,1.8,0], angle: -0.2, distance: 5.2, height: 1.3 },
    { at: 60, look: [0,1.8,0], angle: 0.06, distance: 4.7, height: 0.9 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(MOUTH_TIME(cue))); } });
}
