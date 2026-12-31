import { createFilm, timeMap } from '../../core/story-watch.js';

export function westJavaPace(steps) {
  return [[0,0],[10,1.7],[20,steps.bimo],[20 + steps.surprise[0] - steps.bimo,steps.surprise[0]],
    [40,steps.nara],[40 + steps.wave[0] - steps.nara,steps.wave[0]],[70,steps.settle]];
}
export const westJavaFilmTime = steps => timeMap(westJavaPace(steps).map(([film, story]) => [story, film]));

export function createWestJavaFilm({ steps, resetPose, render }) {
  const pace = westJavaPace(steps);
  const storyTime = timeMap(pace), filmTime = timeMap(pace.map(([film, story]) => [story, film]));
  const shots = [
    { at: 0, look: [0,1.5,-1], angle: .2, distance: 9.4, height: 1.8 },
    { at: 10, look: [-.4,1.4,-.7], angle: .08, distance: 9.4, height: 1.7 },
    { at: 20, look: [-1.8,1.4,-.9], angle: .12, distance: 8.4, height: 1.5 },
    { at: 30, look: [1.6,1.4,-.9], angle: -.1, distance: 8.4, height: 1.5 },
    { at: 40, look: [-1.6,1.4,-.8], angle: .1, distance: 8.6, height: 1.6 },
    { at: 50, look: [1.4,1.4,-.8], angle: -.08, distance: 8.6, height: 1.6 },
    { at: 60, look: [0,1.5,-.2], angle: 0, distance: 8, height: 1.4 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(filmTime(cue))); } });
}
