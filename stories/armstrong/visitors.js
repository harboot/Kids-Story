import { circle } from './crowd.js';
import { PEOPLE, townLook } from './people.js';

// Who is busy where. Everybody stays outside the ring the camera turns in (8.2 in portrait),
// so no grown-up comes nearer to the middle than about 9, and clear of the plane's wings.
export const AIRFIELD_FOLK = Object.freeze([
  { id: 'pilot', look: PEOPLE.pilot, at: [7.6, -5.2], yaw: -.8, does: 'wave' },
  { id: 'mechanic', look: townLook('man', 1, '#3f6a9a'), at: [9.8, -4.4], yaw: 1.2, habit: 'hammer' },
  { id: 'loader', look: townLook('man', 0, '#8a6a3a'), path: [[13.4, 2.2], [13.2, 7], [12.2, 7.2], [12.2, 2.4]], speed: .8, holds: 'crate' },
  { id: 'seller', look: townLook('woman', 0, '#e8a030'), at: [11.6, 4.7], yaw: -1.95, habit: 'weave' },
  { id: 'waitress', look: townLook('woman', 1, '#2f8f8a'), path: [[8.6, 6], [6.6, 8.6], [7.6, 9.4], [9.6, 7]], speed: .8, holds: 'tray' },
  { id: 'ticketman', look: townLook('man', 2, '#c8452e'), at: [4.65, 12.3], yaw: Math.PI - .25, does: 'wave' },
  { id: 'lady', look: townLook('woman', 2, '#8a5ab8'), at: [2.2, 10.4], yaw: 1.6, holds: 'basket' },
  { id: 'reader', look: townLook('man', 4, '#5f7a9a'), at: [-1.6, 10.8], yaw: Math.PI, holds: 'paper', seated: true },
  { id: 'balloons', look: townLook('woman', 3, '#e86a8a'), path: [[-3.4, 9.6], [-8.6, 8.6], [-8.4, 9.8], [-3.4, 10.9]], speed: .7, holds: 'balloons' },
  { id: 'farmer', look: townLook('man', 3, '#4a7a5a'), path: [[-11.6, 0], [-11.6, 3.4], [-10.6, 3.4], [-10.6, 0]], speed: .6, holds: 'basket' },
  { id: 'flyer', look: townLook('child', 2, '#3f9ad8'), at: [-11.6, 7.4], yaw: -.4, does: 'lift' },
  { id: 'runner', look: townLook('child', 0, '#e8503a'), path: circle(-9.2, 5.8, .95), speed: 1.9 },
  { id: 'chaser', look: townLook('child', 1, '#f0c030'), path: circle(-9.2, 5.8, .95, -1.7), speed: 1.9 },
  { id: 'girl', look: townLook('child', 3, '#f08ab0'), at: [8.9, 2.6], yaw: 1.1, does: 'cheer' },
]);
// Neil's room in the evening: behind z = 2.5, so the camera at the open front never meets anybody.
export const HOME_FOLK = Object.freeze([
  { id: 'mother', look: townLook('woman', 0, '#d8684a', { bare: true }), at: [-6, -1], yaw: 1.2, holds: 'cocoa' },
  { id: 'sister', look: townLook('child', 0, '#f08ab0', { bare: true, skirt: true, style: 'bun', hair: '#dcae58' }), at: [4.1, 1.6], yaw: -1, habit: 'weave', seated: true },
  { id: 'brother', look: townLook('child', 5, '#5fb85a', { hair: '#dcae58' }), path: circle(-3.7, 1.1, .85), speed: 1.7, does: 'fly' },
]);
