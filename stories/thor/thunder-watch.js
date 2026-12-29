import { createFilm, timeMap } from '../../core/story-watch.js';

export const THUNDER_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,0.3],[20,1.9],[30,2.9],[32,3],[34.2,5.2],[40,5.65],[50,7.8],[60,10.3],[70,13.2]];
const storyTime = timeMap(pace);
export const THUNDER_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createThunderFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [1.4,2.2,-0.8], angle: -0.25, distance: 7.2, height: 0.9 },
    { at: 10, look: [0.7,1.2,1], angle: 0.1, distance: 4.4, height: 1 },
    { at: 20, look: [0.5,1.6,0.9], angle: 0.25, distance: 4.5, height: 0.9 },
    { at: 30, look: [0,1.75,0.8], angle: 0.1, distance: 4.2, height: 0.7 },
    { at: 40, look: [0.1,2.3,0.6], angle: -0.12, distance: 5.5, height: 0.5 },
    { at: 50, look: [0.1,2,0.2], angle: -0.1, distance: 5.7, height: 0.8 },
    { at: 60, look: [0,1.65,0.8], angle: 0.1, distance: 4.2, height: 0.7 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(THUNDER_TIME(cue))); } });
}
