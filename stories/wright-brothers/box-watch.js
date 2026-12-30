import { createFilm, timeMap } from '../../core/story-watch.js';

export const BOX_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,.2],[20,2.9],[30,5.7],[40,7.7],[42,9.5],[50,10.4],[52,11.1],[54,12.1],[60,13],[70,13.9]];
const storyTime = timeMap(pace);
export const BOX_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createBoxFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0.1,3.9,-1], angle: 0.22, distance: 5.4, height: -1.2 },
    { at: 10, look: [-0.5,2.5,0.2], angle: 0.05, distance: 4.4, height: 0.1 },
    { at: 20, look: [-0.85,1.75,0.8], angle: -0.12, distance: 2.9, height: 0.5 },
    { at: 30, look: [-0.8,1.8,0.8], angle: 0.12, distance: 3.1, height: 0.5 },
    { at: 40, look: [0.3,1.8,0.8], angle: 0.04, distance: 5.4, height: 0.9 },
    { at: 50, look: [0.9,3.2,-0.5], angle: -0.08, distance: 7.4, height: -0.7 },
    { at: 60, look: [0.9,1.8,0.6], angle: 0.06, distance: 6.6, height: 1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(BOX_TIME(cue))); } });
}
