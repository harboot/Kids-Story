import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.9],[20,3.6],[30,5.3],[40,6.5],[50,9.2],[60,10.9],[70,13.9]];
const storyTime = timeMap(pace);
export const GROWING_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createGrowingFilm({ y, resetPose, render }) {
  const shots = [
    { at: 0, look: [-1,y-.2,.1], angle: .2, distance: 4.6, height: .6 },
    { at: 10, look: [-.9,y-.2,.1], angle: .15, distance: 3.8, height: .5 },
    { at: 20, look: [-.8,y-.2,.1], angle: -.15, distance: 3.1, height: .25 },
    { at: 30, look: [-.1,y-.1,.2], angle: .1, distance: 3.2, height: .3 },
    { at: 40, look: [.5,y-.1,.1], angle: .3, distance: 4, height: .5 },
    { at: 50, look: [1.3,y-.1,.1], angle: .45, distance: 4.3, height: .8 },
    { at: 60, look: [1.6,y+.05,.1], angle: -.05, distance: 4.1, height: .1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(GROWING_TIME(cue))); } });
}
