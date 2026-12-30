import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,2],[20,3],[30,4.2],[40,6],[50,8.3],[60,10.6],[70,13.9]];
const storyTime = timeMap(pace);
export const FEAST_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createFeastFilm({ y, resetPose, render }) {
  const shots = [
    { at: 0, look: [0,y-.4,0], angle: -.25, distance: 5, height: 2 },
    { at: 10, look: [1.2,y-.3,.4], angle: -.15, distance: 4.2, height: 1.5 },
    { at: 20, look: [1.6,y-.2,.5], angle: .15, distance: 3.6, height: 1 },
    { at: 30, look: [.9,y-.4,.7], angle: .45, distance: 4.6, height: 2.2 },
    { at: 40, look: [.7,y-.5,.4], angle: -.35, distance: 5.2, height: 3 },
    { at: 50, look: [.9,y-.4,.5], angle: .2, distance: 4.6, height: 2 },
    { at: 60, look: [.6,y-.1,.1], angle: 0, distance: 3.8, height: .9 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(FEAST_TIME(cue))); } });
}
