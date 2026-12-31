import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.3],[14,4.3],[20,5],[30,6],[40,8],[50,9.6],[51.4,11],[60,12.6],[70,14]];
const storyTime = timeMap(pace);
export const BALI_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createBaliFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-5,1.7,-2.2], angle: 0.3, distance: 9, height: 2 },
    { at: 10, look: [-3.4,1.6,-0.8], angle: 0.2, distance: 9, height: 2 },
    { at: 20, look: [0,2.8,-10], angle: -0.1, distance: 12, height: 1.8 },
    { at: 30, look: [0,1.3,-3.2], angle: 0.1, distance: 8.4, height: 3.4 },
    { at: 40, look: [0,1.3,-3.2], angle: 0.1, distance: 8.4, height: 3.4 },
    { at: 50, look: [0,1.8,-2], angle: -0.12, distance: 8.2, height: 2.4 },
    { at: 60, look: [-2.2,1.7,-2], angle: 0.08, distance: 11, height: 2.2 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(BALI_TIME(cue))); } });
}
