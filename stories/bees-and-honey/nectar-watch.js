import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.2],[20,4.4],[30,5.9],[40,6.9],[50,9],[60,10.5],[70,13.9]];
const storyTime = timeMap(pace);
export const NECTAR_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createNectarFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [.6,7.6,-1.6], angle: .4, distance: 6.2, height: 1.6 },
    { at: 10, look: [-.8,7.6,-1], angle: -.05, distance: 6.2, height: 1.2 },
    { at: 20, look: [-.6,7.4,.1], angle: .35, distance: 5.2, height: 1.1 },
    { at: 30, look: [0,6.95,0], angle: .8, distance: 3.6, height: .85 },
    { at: 40, look: [0,6.9,-.1], angle: 1.05, distance: 3.2, height: .85 },
    { at: 50, look: [0,6.9,-.1], angle: .8, distance: 3.6, height: .85 },
    { at: 60, look: [-.2,7.1,-.3], angle: .2, distance: 4.7, height: 1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(NECTAR_TIME(cue))); } });
}
