import { smooth } from '../../core/story-timeline.js';
import { createFilm, between, timeMap } from '../../core/story-watch.js';

export const APPLE_FILM = { arrival:0, offer:10, gift:20, bite:30, sleep:40, exit:50, friends:60, end:70 };
// Keep the original path and hand sockets. Allow time to look at the fruit,
// then let the bite, drop and descent onto the quilt happen at their own pace.
const storyTime = timeMap([
  [0,0],[1,.15],[10,3.7],[12,3.75],[14,4.8],[22,4.8],[23.3,5.9],
  [31,5.9],[32.3,6.45],[33,6.7],[35,7.05],[37,7.4],[38,7.75],
  [38.7,8.75],[42,8.75],[45,10.15],[51,10.15],[59,13],[70,13],
]);

export function createEnchantedAppleFilm({ pose, sound, bird, rabbit, reset }) {
  const F = APPLE_FILM;
  const shots = [
    { at:F.arrival, look:[1.37,1.07,2.35], angle:.13, distance:7.4, height:2.22 },
    { at:F.offer, look:[-.21,1.12,.52], angle:.12, distance:4.68, height:1.14 },
    { at:F.gift, look:[-.37,1.22,.47], angle:-.18, distance:4.08, height:.94 },
    { at:F.bite, look:[-1.11,1.42,.36], angle:.48, distance:3.62, height:.78 },
    { at:F.sleep, look:[-2.05,.91,.37], angle:.06, distance:4.69, height:1.82 },
    { at:F.exit, look:[2.25,1.07,2.48], angle:.13, distance:7.1, height:2.08 },
    { at:F.friends, look:[-.68,.72,.49], angle:-.08, distance:8.75, height:2.73 },
  ];
  return createFilm({ duration:F.end, shots, drift:.18, captionTimes:shots.map(s=>s.at),
    start:reset, reset,
    act(t, passed) {
      pose.story = storyTime(t);
      pose.sleep = smooth((t-40)/4.4);
      pose.walk = between(t,1,10,1.5)+between(t,51,59,1.5);
      pose.wave = between(t,6,10,1.15);
      pose.receive = between(t,20,31.9,1.25);
      pose.taste = between(t,30.65,35,1.25);
      if (passed(3)||passed(16)||passed(61)||passed(66)) bird.onTap();
      if (passed(7)) sound('hello');
      if (passed(22.6)) sound('gem');
      if (passed(34.5)) sound('reveal');
      if (passed(28)||passed(46)||passed(62.5)||passed(67.5)) rabbit.onTap();
    },
  });
}
