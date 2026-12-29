import { createFilm, timeMap } from '../../core/story-watch.js';

export const FREYA_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,0.8],[20,2.5],[30,4.2],[40,5.9],[42,6.2],[45,8.2],[50,8.8],[60,10.5],[70,13.4]];
const storyTime = timeMap(pace);
export const FREYA_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createFreyaFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-0.4,1.4,4.9], angle: 2.3, distance: 4.5, height: 0.9 },
    { at: 10, look: [0,1.5,2.4], angle: 1.5, distance: 4.3, height: 1 },
    { at: 20, look: [0.6,1.4,0.3], angle: 0.75, distance: 4.5, height: 0.8 },
    { at: 30, look: [0.7,1.4,0.15], angle: 0.6, distance: 4.1, height: 0.7 },
    { at: 40, look: [0.45,1.4,0.4], angle: 0.7, distance: 4.6, height: 1 },
    { at: 50, look: [0.3,1.4,0.8], angle: 0.4, distance: 4.5, height: 0.9 },
    { at: 60, look: [0,1.6,0.8], angle: 0.1, distance: 4.2, height: 0.9 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(FREYA_TIME(cue))); } });
}
