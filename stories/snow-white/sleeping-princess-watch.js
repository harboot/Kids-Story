import { createFilm, between } from '../../core/story-watch.js';
import { smooth } from '../../core/story-timeline.js';

export const SLEEPING_FILM = { spell:0, glass:10, vigil:20, arrival:30, approach:40, promise:50, hope:60, end:70 };

export function createSleepingPrincessFilm({ pose, prince, shadow, rest, butterflies, sound, reset }) {
  const F = SLEEPING_FILM;
  const shots = [
    { at:F.spell, look:[-.52,1.28,0], angle:-.17, distance:4.25, height:1.85 },
    { at:F.glass, look:[0,1.11,0], angle:.35, distance:6.7, height:2.72 },
    { at:F.vigil, look:[0,.91,-2.28], angle:.03, distance:2.2, height:3.7 },
    { at:F.arrival, look:[3.51,1.1,4.38], angle:-1.45, distance:5.3, height:1.35 },
    { at:F.approach, look:[1.21,1.24,1.04], angle:-1.09, distance:5.89, height:2.3 },
    { at:F.promise, look:[1.32,1.37,2.02], angle:-1.55, distance:3.92, height:1.1 },
    { at:F.hope, look:[.07,1.18,.24], angle:-.35, distance:7.31, height:3.35 },
  ];
  return createFilm({ duration:F.end, shots, drift:.19, captionTimes:shots.map(s=>s.at),
    start:reset, reset,
    onShot({at}) {
      // Introduce the finished canopy and the visitor in separate soft cuts.
      rest.panes.visible=rest.rails.visible=at>=F.glass;
      prince.object.visible=shadow.mesh.visible=at>=F.arrival;
    },
    act(t, passed) {
      const step = (a,b) => smooth((t-a)/(b-a));
      const hold = (a,b) => between(t,a,b,1.45);
      Object.assign(pose, {
        progress:.56*step(31,38)+.44*step(40,46),
        walk:hold(31,38)+hold(40,46),
        hope:.64*step(48,55)+.23*hold(60,68),
        heart:.43*hold(37,41)+.78*hold(46,51)+.94*hold(52,59)+.47*hold(61,69),
        bow:.64*hold(43,47)+.83*hold(51,55)+.44*hold(62,66),
        glow:.67*hold(10,18)+.37*hold(23,29)+.58*hold(60,69),
        watch: .68+.19*Math.sin(t*1.13),
        turn:step(39,45)-step(56,62),
      });
      if (passed(4)||passed(26)) sound('relief');
      if (passed(11)||passed(64)) sound('gem');
      if (passed(16)||passed(31)) butterflies.onTap();
      if (passed(52)) sound('hello');
    },
  });
}
