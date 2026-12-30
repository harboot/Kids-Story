import { createFilm, timeMap } from '../../core/story-watch.js';

export const KITES_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,.3],[20,2],[23,4.2],[30,4.3],[35,5.8],[40,5.9],[42,7.5],[50,7.8],[54,10.2],[60,12.2],[70,13.4]];
const storyTime = timeMap(pace);
export const KITES_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createKitesFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-0.8,1.2,0.8], angle: 0.3, distance: 3.6, height: 0.9 },
    { at: 10, look: [-0.8,1.2,0.8], angle: 0.3, distance: 3.6, height: 0.9 },
    { at: 20, look: [-0.4,1.4,0.8], angle: -0.1, distance: 5.2, height: 1 },
    { at: 30, look: [-0.5,1.3,1], angle: 0.12, distance: 4.4, height: 0.8 },
    { at: 40, look: [0.2,2.8,-0.8], angle: -0.14, distance: 6.6, height: 0.1 },
    { at: 50, look: [0.4,4.6,-3], angle: 0.1, distance: 8.6, height: -1.8 },
    { at: 60, look: [0.1,3.2,-0.8], angle: 0.06, distance: 7.6, height: 0.1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(KITES_TIME(cue))); } });
}
