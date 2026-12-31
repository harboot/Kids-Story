import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.3],[14,4],[20,4.8],[30,6.4],[40,7],[50,10.5],[60,12.5],[70,14]];
const storyTime = timeMap(pace);
export const SULAWESI_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createSulawesiFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-5.8, 1.8, -1.6], angle: .3, distance: 9, height: 2.8 },
    { at: 10, look: [-1.4, 2.6, -4], angle: .14, distance: 14, height: 3 },
    { at: 20, look: [0, 2.4, -5], angle: -.08, distance: 14, height: 2.4 },
    { at: 30, look: [1.8, 3.6, -6.6], angle: .12, distance: 17.5, height: 2.6 },
    { at: 40, look: [2, 4.2, -10.5], angle: -.1, distance: 20, height: 3 },
    { at: 50, look: [1.8, 5.2, -12.6], angle: .06, distance: 21, height: 1.8 },
    { at: 60, look: [1.2, 3.2, -9], angle: .301, distance: 13.15, height: -1.5 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(SULAWESI_TIME(cue))); } });
}
