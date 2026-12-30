import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[2,1],[10,1.7],[12,2.5],[20,2.9],[30,3.6],[40,6.6],[50,7.8],[60,10.8],[70,13.9]];
const storyTime = timeMap(pace);
export const ROOTS_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createRootsFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [.8,2.2,0], angle: .15, distance: 8.6, height: 1.4 },
    { at: 10, look: [0,1,0], angle: 0, distance: 7.4, height: 1.8 },
    { at: 20, look: [0,.8,0], angle: -.15, distance: 7.2, height: 2.2 },
    { at: 30, look: [0,.8,0], angle: -.1, distance: 7.4, height: 2.1 },
    { at: 40, look: [0,1.3,0], angle: -.2, distance: 8, height: 2 },
    { at: 50, look: [-.4,3,-2.4], angle: .15, distance: 9, height: .4 },
    { at: 60, look: [1.2,1.7,-2], angle: .1, distance: 8, height: .8 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(ROOTS_TIME(cue))); } });
}
