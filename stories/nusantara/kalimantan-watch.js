import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.3],[14,4.3],[20,4.4],[30,6.2],[40,7.2],[50,8.8],[60,9.5],[70,14]];
const storyTime = timeMap(pace);
export const KALIMANTAN_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createKalimantanFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-4.4,2,-2], angle: 0.28, distance: 9, height: 1.8 },
    { at: 10, look: [-3.6,1.6,-0.6], angle: 0.2, distance: 9, height: 1.8 },
    { at: 20, look: [-2,1.8,-0.4], angle: -0.06, distance: 9.6, height: 2 },
    { at: 30, look: [-2,1.8,-0.4], angle: -0.06, distance: 9.6, height: 2 },
    { at: 40, look: [0.3,3,-4.8], angle: -0.16, distance: 8.4, height: 0.9 },
    { at: 50, look: [0.3,3,-4.8], angle: -0.16, distance: 8.4, height: 0.9 },
    { at: 60, look: [0.3,3.2,-4.8], angle: 0.08, distance: 7.6, height: 0.8 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(KALIMANTAN_TIME(cue))); } });
}
