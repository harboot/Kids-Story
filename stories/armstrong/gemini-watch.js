import { createFilm, timeMap } from '../../core/story-watch.js';

export const GEMINI_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1],[20,2.8],[30,4.6],[40,7.4],[50,9],[60,11.4],[70,13.7]];
const storyTime = timeMap(pace);
export const GEMINI_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createGeminiFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [2,1.2,0], angle: -.3, distance: 14, height: 3 },
    { at: 10, look: [1.8,1.2,0], angle: -.12, distance: 13, height: 2 },
    { at: 20, look: [1.6,1.2,0], angle: -.1, distance: 13, height: 2 },
    { at: 30, look: [1.2,1.2,0], angle: .1, distance: 14, height: 1.6 },
    { at: 40, look: [0,1.4,0], angle: .22, distance: 7.6, height: .7 },
    { at: 50, look: [.5,1.3,0], angle: .1, distance: 9.5, height: 1.2 },
    { at: 60, look: [0,1.4,0], angle: .12, distance: 6, height: .8 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .1, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(GEMINI_TIME(cue))); } });
}
