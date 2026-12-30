import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,0.4],[20,1.9],[25,2.7],[28,4.8],[35,5.8],[40,6.3],[41.1,7.4],[50,8.4],[51.3,9.7],[60,10.1],[61,11.1],[65,11.4],[65.9,12.3],[70,13.9]];
const storyTime = timeMap(pace);
export const BITE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createBiteFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-6.3,2.5,-7.4], angle: 0.75, distance: 6.4, height: 0.9 },
    { at: 10, look: [-6,1.9,-7.1], angle: 0.6, distance: 3.8, height: 0.5 },
    { at: 20, look: [-6,1.9,-7.1], angle: 0.6, distance: 3.8, height: 0.5 },
    { at: 30, look: [-2.7,1.1,-2.5], angle: -0.3, distance: 4.4, height: 1.5 },
    { at: 40, look: [-1.9,1.55,-0.3], angle: 0.5, distance: 3.2, height: 0.5 },
    { at: 50, look: [-1.9,1.55,-0.3], angle: 0.5, distance: 3.2, height: 0.5 },
    { at: 60, look: [0,1.4,0], angle: -0.12, distance: 4.1, height: 0.75 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(BITE_TIME(cue))); } });
}
