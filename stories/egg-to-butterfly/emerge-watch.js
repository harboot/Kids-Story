import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.9],[20,3],[30,4.3],[40,5.6],[50,8],[60,10.5],[70,13.9]];
const storyTime = timeMap(pace);
export const EMERGE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createEmergeFilm({ y, resetPose, render }) {
  const shots = [
    { at: 0, look: [.2,4.7,0], angle: -.35, distance: 5, height: .1 },
    { at: 10, look: [.35,4.2,.1], angle: -.1, distance: 3.2, height: 0 },
    { at: 20, look: [.35,3.9,.7], angle: -.25, distance: 3.2, height: .1 },
    { at: 30, look: [.35,3.4,.9], angle: .05, distance: 2.9, height: .1 },
    { at: 40, look: [.35,3.4,.9], angle: .1, distance: 3.8, height: .1 },
    { at: 50, look: [.35,3.4,.8], angle: .25, distance: 4.6, height: -.1 },
    { at: 60, look: [.35,3.6,.7], angle: -.1, distance: 4.6, height: -.2 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(EMERGE_TIME(cue))); } });
}
