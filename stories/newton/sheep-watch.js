import { createFilm, timeMap } from '../../core/story-watch.js';

export const SHEEP_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.4],[20,2.6],[30,4.6],[40,6.6],[50,8.7],[60,10.5],[70,13.8]];
const storyTime = timeMap(pace);
export const SHEEP_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createSheepFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,1,0.6], angle: 0.15, distance: 3.8, height: 1.1 },
    { at: 10, look: [0,1,0.6], angle: 0.15, distance: 4.1, height: 1.2 },
    { at: 20, look: [-0.4,0.8,-1.6], angle: -0.18, distance: 6, height: 2.2 },
    { at: 30, look: [0.3,0.8,-4], angle: 0.04, distance: 7, height: 2.8 },
    { at: 40, look: [4,1,-2.4], angle: -0.4, distance: 5.6, height: 2.2 },
    { at: 50, look: [-1.5,1.4,0.4], angle: 0.25, distance: 5.2, height: 1.1 },
    { at: 60, look: [0,1.1,-0.8], angle: 0.02, distance: 6.6, height: 2.4 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(SHEEP_TIME(cue))); } });
}
