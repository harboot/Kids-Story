import { createFilm, timeMap } from '../../core/story-watch.js';

export const FEAST_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,0.2],[20,2],[30,4.3],[40,6.7],[50,8.9],[60,10.2],[70,13.2]];
const storyTime = timeMap(pace);
export const FEAST_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createFeastFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0.7,2.5,-0.6], angle: -0.12, distance: 7.4, height: 1 },
    { at: 10, look: [0.1,1.6,0.7], angle: -0.05, distance: 4.8, height: 0.9 },
    { at: 20, look: [0,1.5,1], angle: 0.2, distance: 4.2, height: 0.9 },
    { at: 30, look: [0.1,1.5,1], angle: -0.15, distance: 4.2, height: 0.9 },
    { at: 40, look: [0,1.75,0.8], angle: -0.1, distance: 4.4, height: 0.8 },
    { at: 50, look: [0.4,2.3,0.2], angle: -0.16, distance: 5.8, height: 0.8 },
    { at: 60, look: [0,1.6,0.8], angle: 0.1, distance: 4.4, height: 0.8 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(FEAST_TIME(cue))); } });
}
