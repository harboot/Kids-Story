import { createFilm, timeMap } from '../../core/story-watch.js';

export const IDEA_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,2.5],[20,4.8],[25,5.4],[28,7.6],[30,7.8],[40,9.5],[50,10.6],[60,12.4],[70,13.8]];
const storyTime = timeMap(pace);
export const IDEA_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createIdeaFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,3.6,-7], angle: 0.12, distance: 8.6, height: 0.2 },
    { at: 10, look: [-2.8,1.6,-1.4], angle: 0.4, distance: 5.4, height: 1.4 },
    { at: 20, look: [-2.6,1.5,-0.4], angle: 0.55, distance: 4.8, height: 1.2 },
    { at: 30, look: [0,1.2,-1.6], angle: -0.05, distance: 4.8, height: 2.8 },
    { at: 40, look: [0,1.2,-1.6], angle: 0.1, distance: 4.8, height: 2.8 },
    { at: 50, look: [0,2.6,-1], angle: 0.1, distance: 6.8, height: 0.8 },
    { at: 60, look: [0,1.5,0], angle: 0.1, distance: 5, height: 1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(IDEA_TIME(cue))); } });
}
