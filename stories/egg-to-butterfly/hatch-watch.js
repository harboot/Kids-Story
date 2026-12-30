import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.4],[20,3.8],[30,5],[40,6],[50,8.2],[60,11.2],[70,13.9]];
const storyTime = timeMap(pace);
export const HATCH_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createHatchFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,4.5,0], angle: 0.6, distance: 5.4, height: -0.2 },
    { at: 10, look: [0,4.25,0.1], angle: 0.3, distance: 3.2, height: -0.1 },
    { at: 20, look: [0,4.05,0.5], angle: 0.12, distance: 2.7, height: 0.05 },
    { at: 30, look: [0,4.05,0.5], angle: -0.05, distance: 2.9, height: 0.05 },
    { at: 40, look: [-0.1,4.1,0.6], angle: -0.3, distance: 3.1, height: -0.1 },
    { at: 50, look: [-0.4,4.4,1], angle: -0.2, distance: 3.6, height: -0.4 },
    { at: 60, look: [0.6,4.4,1.25], angle: 0.1, distance: 3.7, height: -0.35 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(HATCH_TIME(cue))); } });
}
