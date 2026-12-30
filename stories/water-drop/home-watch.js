import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,0.9],[20,2.2],[30,3.3],[40,4.4],[50,6.4],[60,9.6],[70,13.9]];
const storyTime = timeMap(pace);
export const HOME_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createHomeFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-.4,4,-3], angle: .1, distance: 12, height: .9 },
    { at: 10, look: [-.4,4,-3], angle: .05, distance: 10.8, height: 1 },
    { at: 20, look: [.2,3.2,-1], angle: -.06, distance: 10.6, height: 1.6 },
    { at: 30, look: [0,1.2,0], angle: 0, distance: 9.6, height: 2.6 },
    { at: 40, look: [0,1.2,0], angle: .04, distance: 9.4, height: 1.4 },
    { at: 50, look: [0,1.2,0], angle: .12, distance: 8.2, height: 1.9 },
    { at: 60, look: [.8,1.2,0], angle: .12, distance: 6.8, height: 1.7 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(HOME_TIME(cue))); } });
}
