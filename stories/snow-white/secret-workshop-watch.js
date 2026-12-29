import { createFilm, between } from '../../core/story-watch.js';
import { smooth } from '../../core/story-timeline.js';

export const WORKSHOP_FILM = { room:0, brew:10, lift:20, disguise:30, traveller:40, basket:50, spell:60, end:70 };

export function createSecretWorkshopFilm({ pose, sound, apple, book, reset }) {
  const F = WORKSHOP_FILM;
  const shots = [
    { at:F.room, look:[.13,1.24,-.27], angle:.11, distance:5.6, height:1.65 },
    { at:F.brew, look:[-.18,1.25,-.27], angle:.28, distance:4.08, height:1.08 },
    { at:F.lift, look:[.48,1.45,-.2], angle:-.16, distance:3.21, height:.91 },
    { at:F.disguise, look:[-.83,1.31,-.4], angle:.36, distance:3.85, height:.83 },
    { at:F.traveller, look:[-.12,1.21,-.25], angle:.17, distance:4.31, height:1.12 },
    { at:F.basket, look:[1.83,1.54,.11], angle:-.17, distance:4.28, height:1.19 },
    { at:F.spell, look:[2.72,1.41,.46], angle:-.24, distance:3.04, height:1.04 },
  ];
  return createFilm({ duration:F.end, shots, drift:.2, captionTimes:shots.map(s=>s.at),
    start:reset, reset,
    act(t, passed) {
      const hold = (a,b) => between(t,a,b,1.5);
      Object.assign(pose, {
        brew:.55*hold(3,8)+hold(10,15)+hold(16,22)+.75*hold(25,30)+hold(31,35),
        magic:between(t,9,32,2)*(.83+.17*Math.sin(t*1.4))+.65*hold(42,51),
        raise:smooth((t-21)/5), swirl:between(t,32,39,2), disguised:t>=35.5,
        show:hold(40,45)+hold(47,53)+hold(56,61), advance:smooth((t-51)/6),
      });
      if (passed(2)) book.onTap();
      if (passed(4)||passed(31)) sound('queen');
      if (passed(11)||passed(33)) sound('mirror');
      if (passed(22)||passed(52)) sound('gem');
      if (passed(35.5)) sound('reveal');
      if (passed(58)||passed(61)||passed(64)||passed(67)) apple.onTap();
    },
  });
}
