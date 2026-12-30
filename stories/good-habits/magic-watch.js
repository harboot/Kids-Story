import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,2.3],[11.4,3.7],[20,4.1],[30,5.6],[31.7,7.3],[40,8.4],[50,8.7],[60,11],[70,13.95]];
const storyTime = timeMap(pace);
export const MAGIC_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createMagicFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [3,1.5,-2], angle: 0.15, distance: 6.6, height: 1 },
    { at: 10, look: [-1.4,1.3,-1.7], angle: 0.05, distance: 6, height: 1 },
    { at: 20, look: [-1.2,1.8,-1.6], angle: 0.1, distance: 5.6, height: 0.8 },
    { at: 30, look: [-0.6,1.2,0], angle: -0.05, distance: 7, height: 1.6 },
    { at: 40, look: [-0.6,1.2,0], angle: -0.05, distance: 7, height: 1.6 },
    { at: 50, look: [-0.5,1.8,-0.2], angle: 0.15, distance: 5.8, height: 0.7 },
    { at: 60, look: [0,1.9,0], angle: 0, distance: 5.6, height: 0.6 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(MAGIC_TIME(cue))); } });
}
