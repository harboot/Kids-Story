import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.6],[20,4],[60,11.9],[70,13.8]];
const storyTime = timeMap(pace), filmTime = timeMap(pace.map(([film, story]) => [story, film]));
const DANCE_START = 20, DANCE_END = 60, DANCE_FIRST = 4, DANCE_LENGTH = 7.9;
export const ACEH_TIME = filmTime;

export function createAcehFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-4.6,1.6,-4.4], angle: .24, distance: 9, height: 2 },
    { at: 10, look: [-3.8,1.4,-2], angle: .2, distance: 9, height: 2 },
    { at: 20, look: [-.4,1.5,-1.6], angle: .06, distance: 7, height: 1.7 },
    { at: 30, look: [.2,1.5,-2.4], angle: -.16, distance: 6.6, height: 1.8 },
    { at: 40, look: [0,1.5,-2.2], angle: .14, distance: 6.6, height: 1.8 },
    { at: 50, look: [.5,1.4,-.6], angle: -.06, distance: 6.2, height: 1.5 },
    { at: 60, look: [-4.6,1.7,-4.4], angle: .2, distance: 8, height: 1.8 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) {
      const dance = t >= DANCE_START && t < DANCE_END ? DANCE_FIRST + (t - DANCE_START) % DANCE_LENGTH : -1;
      const dancePassed = cue => {
        for (let cycle = 0; cycle < 6; cycle++) {
          const when = DANCE_START + cycle * DANCE_LENGTH + cue - DANCE_FIRST;
          if (when >= DANCE_START && when < DANCE_END && passed(when)) return true;
        }
        return false;
      };
      render(storyTime(t), cue => passed(filmTime(cue)), dance, dancePassed);
    } });
}
