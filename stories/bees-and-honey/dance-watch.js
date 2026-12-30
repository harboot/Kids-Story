import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,3],[20,3.5],[30,5.4],[40,7],[50,9.4],[60,10.6],[70,13.9]];
const storyTime = timeMap(pace);
export const DANCE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createDanceFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-.8,4.6,-3], angle: .3, distance: 6.8, height: .8 },
    { at: 10, look: [.2,2.9,-.4], angle: .3, distance: 6, height: 1.1 },
    { at: 20, look: [0,2.1,0], angle: .25, distance: 4.9, height: 1.9 },
    { at: 30, look: [0,2.5,0], angle: -.3, distance: 5.2, height: 1.7 },
    { at: 40, look: [0,2.7,0], angle: -.1, distance: 5.4, height: 1.1 },
    { at: 50, look: [-.4,3.1,-1], angle: .2, distance: 6.4, height: .6 },
    { at: 60, look: [0,2.4,-.2], angle: .13, distance: 5.5, height: .75 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(DANCE_TIME(cue))); } });
}
