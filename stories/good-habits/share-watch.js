import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,0.7],[20,3.1],[30,4.8],[40,5.4],[41,6],[50,6.4],[60,9.6],[70,13.95]];
const storyTime = timeMap(pace);
export const SHARE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createShareFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,1.1,0.6], angle: 0.1, distance: 4.8, height: 1.1 },
    { at: 10, look: [-0.8,1.2,0.3], angle: 0, distance: 6.4, height: 1.1 },
    { at: 20, look: [-3.6,1,0], angle: 0.1, distance: 5.6, height: 1.1 },
    { at: 30, look: [-0.4,1.1,0.7], angle: 0.1, distance: 5.4, height: 1.2 },
    { at: 40, look: [-0.4,1.1,0.7], angle: 0.1, distance: 5.4, height: 1.2 },
    { at: 50, look: [-0.3,1,0.8], angle: 0.02, distance: 8, height: 1.8 },
    { at: 60, look: [-0.6,1.1,0.5], angle: 0, distance: 6.8, height: 1.2 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(SHARE_TIME(cue))); } });
}
