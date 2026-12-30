import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.1],[20,3.1],[30,4],[40,5.2],[50,9],[60,11.2],[70,13.9]];
const storyTime = timeMap(pace);
export const CHRYSALIS_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createChrysalisFilm({ y, resetPose, render }) {
  const shots = [
    { at: 0, look: [0,y+.3,0], angle: -.3, distance: 5, height: .2 },
    { at: 10, look: [.2,y+.2,0], angle: -.05, distance: 3.6, height: 0 },
    { at: 20, look: [.35,y,0], angle: .2, distance: 3.5, height: .1 },
    { at: 30, look: [.35,y,0], angle: -.1, distance: 3.6, height: .1 },
    { at: 40, look: [.3,y+.3,0], angle: 0, distance: 6.2, height: -.7 },
    { at: 50, look: [.3,y+.2,0], angle: -.15, distance: 5.6, height: -.5 },
    { at: 60, look: [.35,y-.1,0], angle: .08, distance: 3.5, height: 0 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(CHRYSALIS_TIME(cue))); } });
}
