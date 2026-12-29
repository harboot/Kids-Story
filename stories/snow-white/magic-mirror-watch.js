import { between, createFilm } from '../../core/story-watch.js';

export const MIRROR_FILM = { call:0, ask:10, oracle:20, wait:30, vision:40, shock:50, jealousy:60, end:70 };

export function createMagicMirrorFilm({ pose, sound, reset }) {
  const F = MIRROR_FILM;
  const shots = [
    { at:F.call, look:[-.32,1.5,-1.55], angle:.24, distance:5.4, height:1 },
    { at:F.ask, look:[-1.1,1.65,-.87], angle:1.04, distance:3.6, height:.55 },
    { at:F.oracle, look:[.95,2,-2.75], angle:.18, distance:3.6, height:.45 },
    { at:F.wait, look:[-.3,1.6,-1.65], angle:.1, distance:5.6, height:.82 },
    { at:F.vision, look:[.95,1.97,-2.75], angle:.08, distance:3.5, height:.42 },
    { at:F.shock, look:[-.26,1.56,-1.63], angle:.18, distance:5.5, height:.9 },
    { at:F.jealousy, look:[-1.2,1.55,-.87], angle:.85, distance:3.65, height:.6 },
  ];
  return createFilm({ duration:F.end, shots, drift:.19, captionTimes:shots.map(s=>s.at),
    start:reset, reset,
    act(t, passed) {
      const lift = (a,b) => between(t,a,b,1.6);
      Object.assign(pose, {
        ask:lift(2,7)+lift(10,15)+lift(15,19)+.6*lift(31,36)+lift(61,65),
        magic:between(t,18,59,2)*(.9+.1*Math.cos(t*2)),
        reveal:between(t,40,57,2),
        shock:lift(49,54)+.55*lift(54,58),
        resent:between(t,57,70,2.5)*(.88+.12*Math.cos(t*1.2)),
      });
      if (passed(3)||passed(11)||passed(62)) sound('queen');
      if (passed(19)||passed(36)) sound('mirror');
      if (passed(40.5)) sound('reveal');
    },
  });
}
