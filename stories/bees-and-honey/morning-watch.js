import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,4],[20,5.7],[30,6.7],[40,8],[50,9.3],[60,10.3],[70,13.9]];
const storyTime = timeMap(pace);
export const MORNING_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createMorningFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-.3,2.8,.6], angle: .32, distance: 5, height: .9 },
    { at: 10, look: [0,2.45,1], angle: .15, distance: 2.9, height: .3 },
    { at: 20, look: [0,2.7,1.5], angle: .32, distance: 3.7, height: .7 },
    { at: 30, look: [.2,4,1], angle: .42, distance: 5.4, height: .9 },
    { at: 40, look: [.2,4,1], angle: .3, distance: 5.4, height: .9 },
    { at: 50, look: [1.3,3.8,0], angle: .2, distance: 5.6, height: .9 },
    { at: 60, look: [1.7,3.7,-.2], angle: -.12, distance: 4.9, height: .7 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(MORNING_TIME(cue))); } });
}
