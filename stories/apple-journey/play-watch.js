import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,0.6],[20,4.4],[23,4.7],[23.8,5.5],[24,5.7],[24.8,6.5],[30,6.7],[40,8.2],[50,9.2],[50.9,10.1],[51.2,10.4],[52.1,11.3],[60,11.4],[70,13.6]];
const storyTime = timeMap(pace);
export const PLAY_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createPlayFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-5.2,1.6,-4.8], angle: 0.7, distance: 10, height: 2 },
    { at: 10, look: [-2.4,1.4,-1.4], angle: 0.55, distance: 7, height: 1.6 },
    { at: 20, look: [-2.4,1.4,-1.4], angle: 0.55, distance: 7, height: 1.6 },
    { at: 30, look: [-1,1.6,-0.2], angle: 0.15, distance: 5.6, height: 1.4 },
    { at: 40, look: [0,1.4,0], angle: -0.2, distance: 4.8, height: 1 },
    { at: 50, look: [-0.7,1.7,-0.1], angle: 0.15, distance: 5.8, height: 0.9 },
    { at: 60, look: [-0.2,1.5,0], angle: 0.06, distance: 4.9, height: 1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(PLAY_TIME(cue))); } });
}
