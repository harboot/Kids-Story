import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.2],[20,2.6],[30,4.5],[40,6.5],[50,8.5],[60,10.2],[70,13.95]];
const storyTime = timeMap(pace);
export const NIGHT_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createGoodnightFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0.6,1.2,0.5], angle: -0.15, distance: 6.6, height: 1.4 },
    { at: 10, look: [1,0.9,1], angle: -0.1, distance: 4.6, height: 1.4 },
    { at: 20, look: [-0.6,2.4,-0.4], angle: 0.05, distance: 8, height: 0.5 },
    { at: 30, look: [-0.6,2.4,-0.4], angle: 0.05, distance: 8, height: 0.5 },
    { at: 40, look: [0,2.4,-0.4], angle: 0, distance: 8.4, height: 0.5 },
    { at: 50, look: [0.6,1.4,0.3], angle: 0.1, distance: 5.6, height: 1 },
    { at: 60, look: [0,1.8,0], angle: 0.06, distance: 4.9, height: 0.8 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(NIGHT_TIME(cue))); } });
}
