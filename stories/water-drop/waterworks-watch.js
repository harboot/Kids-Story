import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.4],[20,3.7],[30,4],[40,5.7],[50,8.7],[60,10.2],[70,13.9]];
const storyTime = timeMap(pace);
export const WORKS_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createWaterworksFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,1,0], angle: .25, distance: 8, height: 2.6 },
    { at: 10, look: [0,1,0], angle: .1, distance: 8, height: 2.5 },
    { at: 20, look: [0,.9,0], angle: -.15, distance: 7.6, height: 2.4 },
    { at: 30, look: [0,1.2,0], angle: -.1, distance: 8, height: 1.4 },
    { at: 40, look: [0,1.2,0], angle: .12, distance: 7.4, height: 1.5 },
    { at: 50, look: [0,1.4,0], angle: .5, distance: 8.6, height: 1.9 },
    { at: 60, look: [0,.8,0], angle: .2, distance: 8, height: 2 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(WORKS_TIME(cue))); } });
}
