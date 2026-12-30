import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[15,1.4],[17.6,4],[25,4.4],[40,7.4],[55,10.4],[60,11.4],[70,13.5]];
const storyTime = timeMap(pace);
export const STOMACH_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createStomachFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,3.6,8], angle: 3.05, distance: 8, height: 1.2 },
    { at: 10, look: [0,3.4,7], angle: 2.8, distance: 7.6, height: 1.2 },
    { at: 20, look: [0,1,0], angle: 2.3, distance: 6, height: 2 },
    { at: 30, look: [0,1,0], angle: 1.1, distance: 5.9, height: 2.6 },
    { at: 40, look: [0,1,0], angle: 0.35, distance: 6, height: 1.8 },
    { at: 50, look: [0,1,0], angle: 0.35, distance: 6, height: 1.8 },
    { at: 60, look: [0,1.4,0], angle: 0.06, distance: 4.8, height: 0.9 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(STOMACH_TIME(cue))); } });
}
