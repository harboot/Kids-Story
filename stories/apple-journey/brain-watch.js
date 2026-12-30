import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.4],[20,4.6],[30,5.6],[40,6.6],[50,8.6],[60,11],[70,13.2]];
const storyTime = timeMap(pace);
export const BRAIN_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createBrainFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-4,3.6,2], angle: 1.9, distance: 7, height: 1 },
    { at: 10, look: [-2.6,2.8,1], angle: 1.5, distance: 6.4, height: 1 },
    { at: 20, look: [0,1.6,0], angle: 0.8, distance: 5.4, height: 1.2 },
    { at: 30, look: [0,2.2,-1], angle: 0.5, distance: 5.9, height: 1.8 },
    { at: 40, look: [0,2.2,-1], angle: -0.5, distance: 5.9, height: 2 },
    { at: 50, look: [0,2.2,-1], angle: -0.5, distance: 5.9, height: 2 },
    { at: 60, look: [0,1.5,0], angle: 0.06, distance: 4.8, height: 0.9 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(BRAIN_TIME(cue))); } });
}
