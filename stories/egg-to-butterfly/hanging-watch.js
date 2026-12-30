import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,2.7],[20,3.7],[30,5.5],[40,7.2],[50,9.3],[60,10.6],[70,13.9]];
const storyTime = timeMap(pace);
export const HANGING_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createHangingFilm({ y, resetPose, render }) {
  const shots = [
    { at: 0, look: [-1.4,6.4,0], angle: .2, distance: 5, height: .6 },
    { at: 10, look: [-.2,6.4,0], angle: .05, distance: 3.9, height: .5 },
    { at: 20, look: [.9,5.9,.1], angle: .15, distance: 3.5, height: -.2 },
    { at: 30, look: [.3,5.5,.1], angle: -.4, distance: 3.1, height: -.4 },
    { at: 40, look: [-1,5.2,0], angle: -.35, distance: 4.3, height: -.3 },
    { at: 50, look: [0,4.4,0], angle: .1, distance: 4.5, height: .1 },
    { at: 60, look: [0,4.4,0], angle: -.1, distance: 4.5, height: .1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(HANGING_TIME(cue))); } });
}
