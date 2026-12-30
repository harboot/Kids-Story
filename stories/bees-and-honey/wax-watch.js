import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,0.8],[20,2.1],[21.1,3.2],[30,4.5],[40,7],[46.5,8.3],[49.6,8.6],[50.4,9.4],[60,11.9],[70,13.9]];
const storyTime = timeMap(pace);
export const WAX_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createWaxFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0.3,5.6,-3.4], angle: -0.3, distance: 6.6, height: 0.2 },
    { at: 10, look: [0.7,2.2,0.6], angle: -0.25, distance: 5.1, height: 1.2 },
    { at: 20, look: [0.7,2.2,0.6], angle: -0.25, distance: 5.1, height: 1.2 },
    { at: 30, look: [1.6,1.5,1.4], angle: -0.6, distance: 5, height: 2 },
    { at: 40, look: [1.6,1.5,1.4], angle: -0.6, distance: 5, height: 2 },
    { at: 50, look: [1.6,1.6,1.4], angle: -0.35, distance: 4.9, height: 1.9 },
    { at: 60, look: [0.3,1.9,0.3], angle: 0, distance: 5.6, height: 2.2 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(WAX_TIME(cue))); } });
}
