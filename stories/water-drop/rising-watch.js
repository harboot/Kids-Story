import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,2],[20,3.2],[30,4.2],[40,6.8],[50,9],[60,11.6],[70,13.9]];
const storyTime = timeMap(pace);
export const RISING_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createRisingFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-.2,1.2,0], angle: .15, distance: 4.8, height: .9 },
    { at: 10, look: [0,1.35,0], angle: -.25, distance: 4, height: .8 },
    { at: 20, look: [-.4,1.6,0], angle: .2, distance: 6.4, height: 1.2 },
    { at: 30, look: [-.3,1.6,0], angle: .25, distance: 6, height: 1.5 },
    { at: 40, look: [-.3,1,0], angle: .75, distance: 6.4, height: 3.6 },
    { at: 50, look: [-.3,1.7,0], angle: .25, distance: 7, height: 1.3 },
    { at: 60, look: [0,1.6,0], angle: -.05, distance: 4.9, height: .85 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(RISING_TIME(cue))); } });
}
