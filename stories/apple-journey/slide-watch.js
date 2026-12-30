import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1],[20,2.2],[30,4.4],[40,6.6],[45,6.9],[47.8,9.7],[50,10.2],[60,11.3],[70,13.4]];
const storyTime = timeMap(pace);
export const SLIDE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createSlideFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-3.4,3,11], angle: 2.9, distance: 8, height: 1.2 },
    { at: 10, look: [-1.6,2.4,10], angle: 2.85, distance: 7.6, height: 1.4 },
    { at: 20, look: [-1.6,2.4,10], angle: 2.85, distance: 7.6, height: 1.4 },
    { at: 30, look: [0,1.8,4], angle: 3, distance: 6, height: 1.2 },
    { at: 40, look: [0,1.6,0], angle: 1.5, distance: 5.8, height: 1.2 },
    { at: 50, look: [0,2.2,-1], angle: 0.55, distance: 6, height: 0.9 },
    { at: 60, look: [0,1.8,0], angle: 0.06, distance: 4.8, height: 0.9 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(SLIDE_TIME(cue))); } });
}
