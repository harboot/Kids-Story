import { createFilm, timeMap } from '../../core/story-watch.js';

export const RAINBOW_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,0.3],[20,2.7],[30,4.5],[40,6],[50,8.9],[60,10.3],[70,13.8]];
const storyTime = timeMap(pace);
export const RAINBOW_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createRainbowFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0.2,1.3,-0.4], angle: 0.1, distance: 6, height: 1.6 },
    { at: 10, look: [-0.3,1.4,-0.7], angle: 0.18, distance: 4.6, height: 1.1 },
    { at: 20, look: [-2.2,2.2,-2.8], angle: 0.3, distance: 5.4, height: 0.8 },
    { at: 30, look: [1.2,1.7,-2], angle: -0.16, distance: 5.8, height: 0.9 },
    { at: 40, look: [1.2,1.7,-2], angle: -0.16, distance: 5.8, height: 0.9 },
    { at: 50, look: [1.6,1.7,-2.4], angle: -0.1, distance: 4.8, height: 0.8 },
    { at: 60, look: [0.3,1.4,-1], angle: 0.04, distance: 5.8, height: 1.4 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(RAINBOW_TIME(cue))); } });
}
