import { createFilm, timeMap } from '../../core/story-watch.js';

export const BABY_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.8],[20,3.4],[30,4.6],[40,5.6],[50,8.8],[60,9.4],[70,13.6]];
const storyTime = timeMap(pace);
export const BABY_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createTinyBabyFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [2.2,2.7,-3.6], angle: -0.12, distance: 4.6, height: 0.5 },
    { at: 10, look: [-1.9,1.1,-2.6], angle: 0.28, distance: 4.4, height: 1.2 },
    { at: 20, look: [-0.35,1,0.4], angle: 0.08, distance: 3.5, height: 1.4 },
    { at: 30, look: [-0.35,1,0.4], angle: 0.08, distance: 3.2, height: 1.4 },
    { at: 40, look: [0.8,1.2,0.1], angle: -0.2, distance: 4.2, height: 1.2 },
    { at: 50, look: [0.8,1.15,0.65], angle: 0.04, distance: 4, height: 1.3 },
    { at: 60, look: [0.8,1.15,0.65], angle: 0.12, distance: 3.9, height: 1.35 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(BABY_TIME(cue))); } });
}
