import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.3],[20,3.6],[30,4.2],[31.2,5.4],[40,6.8],[50,8.5],[60,10.2],[70,13.95]];
const storyTime = timeMap(pace);
export const BRUSH_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createBrushFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0.1,1.8,-3.4], angle: 0.2, distance: 5.2, height: 0.8 },
    { at: 10, look: [0.2,1.7,-3.2], angle: 0, distance: 4.8, height: 0.8 },
    { at: 20, look: [1.2,1.3,-1.5], angle: -0.1, distance: 5.4, height: 1.1 },
    { at: 30, look: [0.7,1.3,0.1], angle: 0.1, distance: 4.9, height: 0.9 },
    { at: 40, look: [0.7,1.3,0.1], angle: 0.1, distance: 4.9, height: 0.9 },
    { at: 50, look: [0.8,1.5,0], angle: -0.12, distance: 5.3, height: 0.8 },
    { at: 60, look: [0.1,1.1,0.4], angle: 0.05, distance: 3.9, height: 0.6 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(BRUSH_TIME(cue))); } });
}
