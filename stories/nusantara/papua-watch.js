import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.2],[15,5.8],[20,6.2],[30,7.2],[40,8.4],[50,9.4],[60,11.8],[70,14]];
const storyTime = timeMap(pace);
export const PAPUA_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createPapuaFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-6.4, 2, -10.6], angle: .5, distance: 7.6, height: .6 },
    { at: 10, look: [-4.6, 2.2, -9.6], angle: .4, distance: 8, height: .8 },
    { at: 20, look: [0, 3, -6], angle: .25, distance: 4.2, height: .6 },
    { at: 30, look: [0, 3, -6], angle: -.6, distance: 5.6, height: 1.2 },
    { at: 40, look: [-6.6, 2, -10.8], angle: .42, distance: 6.6, height: .5 },
    { at: 50, look: [-6.8, 1.6, -10.8], angle: .6, distance: 5.4, height: .5 },
    { at: 60, look: [0, 3, -6], angle: .04, distance: 5.4, height: .93 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(PAPUA_TIME(cue))); } });
}
