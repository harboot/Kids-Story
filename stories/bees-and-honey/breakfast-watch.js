import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[8,0.1],[16,3.2],[25,3.3],[35,4.6],[45,6.6],[50,7.7],[51.4,9.1],[55,9.5],[60,11.6],[70,13.9]];
const storyTime = timeMap(pace);
export const BREAKFAST_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createBreakfastFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0.2,5.6,-4.4], angle: -0.08, distance: 6.4, height: 0.3 },
    { at: 10, look: [0,2.9,-0.4], angle: 0.1, distance: 5.6, height: 0.9 },
    { at: 20, look: [-0.6,2.7,-3.4], angle: 0.5, distance: 6.4, height: 1.6 },
    { at: 30, look: [-0.6,2.7,-3.4], angle: 0.5, distance: 6.4, height: 1.6 },
    { at: 40, look: [-0.6,2.7,-3.4], angle: 0.5, distance: 6.4, height: 1.6 },
    { at: 50, look: [-2.2,4.1,-4.4], angle: 0.42, distance: 6.8, height: 0.5 },
    { at: 60, look: [-1.8,3.8,-3.6], angle: 0.35, distance: 6.6, height: 0.5 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(BREAKFAST_TIME(cue))); } });
}
