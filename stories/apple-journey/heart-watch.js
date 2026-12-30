import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.2],[20,4.6],[30,6],[31.3,7.3],[40,8.4],[41.3,9.7],[50,10.3],[60,11],[70,13.2]];
const storyTime = timeMap(pace);
export const HEART_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createHeartFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [3,2.6,3], angle: -2.3, distance: 7, height: 1.8 },
    { at: 10, look: [2.4,2,2.4], angle: -2, distance: 6.4, height: 1.8 },
    { at: 20, look: [0,1.8,0], angle: -1.1, distance: 5.6, height: 2 },
    { at: 30, look: [0,2.2,-1], angle: -0.4, distance: 5.9, height: 2 },
    { at: 40, look: [0,2.2,-1], angle: 0.45, distance: 5.9, height: 1.8 },
    { at: 50, look: [0,2.2,-1], angle: 0.45, distance: 5.9, height: 1.8 },
    { at: 60, look: [0,1.6,0], angle: 0.06, distance: 4.8, height: 1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(HEART_TIME(cue))); } });
}
