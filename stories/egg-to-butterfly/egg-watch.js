import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.2],[20,4.3],[30,5.6],[35,6.5],[40,7.5],[50,9.1],[60,11.8],[70,13.9]];
const storyTime = timeMap(pace);
export const EGG_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createEggFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [4.8,5.5,-5], angle: 0.3, distance: 6, height: 2 },
    { at: 10, look: [2.5,4.4,-2], angle: 0.25, distance: 4.8, height: 1 },
    { at: 20, look: [0,4.4,0.4], angle: 0.5, distance: 4.3, height: -0.3 },
    { at: 30, look: [0,4.6,0.3], angle: 1.15, distance: 3.2, height: -0.7 },
    { at: 40, look: [0,4.7,0.2], angle: 0.95, distance: 2.9, height: -0.7 },
    { at: 50, look: [0,4.75,0], angle: 0.6, distance: 2.8, height: -0.6 },
    { at: 60, look: [0,4.3,0], angle: 0.2, distance: 3.2, height: -0.25 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(EGG_TIME(cue))); } });
}
