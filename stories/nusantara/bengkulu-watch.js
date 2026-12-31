import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.3],[13,4.3],[20,4.4],[30,5],[50,8.3],[60,10.2],[70,13.9]];
const storyTime = timeMap(pace);
export const BENGKULU_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createBengkuluFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-3.2,1.6,0.2], angle: 0.3, distance: 6, height: 1 },
    { at: 10, look: [-2.4,1.4,0.5], angle: 0.2, distance: 6, height: 1.1 },
    { at: 20, look: [0,0.9,-1.9], angle: 0.1, distance: 5.6, height: 2 },
    { at: 30, look: [0,0.9,-1.9], angle: 0.1, distance: 5.6, height: 2 },
    { at: 40, look: [0,1.1,-2.2], angle: -0.14, distance: 5.9, height: 2.2 },
    { at: 50, look: [0.3,0.9,-2.2], angle: 0.3, distance: 6.4, height: 2.1 },
    { at: 60, look: [0.2,1,-2], angle: 0.06, distance: 6.8, height: 2.1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(BENGKULU_TIME(cue))); } });
}
