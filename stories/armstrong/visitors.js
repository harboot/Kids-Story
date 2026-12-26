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
// Saturday at Neil's home town, 1946: the main street on the left, the little airfield and the farm.
export const TOWN_FOLK = Object.freeze([
  { id: 'teacher', look: PEOPLE.pilot, at: [5.8, -7], yaw: -.7, does: 'wave' },
  { id: 'druggist', look: townLook('man', 4, '#ffffff', { hair: '#9a9490' }), at: [-14.8, 6.7], yaw: 2.5, does: 'nod' },
  { id: 'mechanic', look: townLook('man', 1, '#3f6a9a'), at: [12, 1.6], yaw: 1.4, habit: 'hammer' },
  { id: 'mother', look: townLook('woman', 0, '#3f8a9a'), at: [9.7, -7.4], yaw: -.5, does: 'wave' },
  { id: 'baker', look: townLook('man', 0, '#fff4dc'), path: [[-14.9, 9.4], [-14.9, 13.8], [-14.1, 13.8], [-14.1, 9.4]], speed: .8, holds: 'loaves' },
  { id: 'shopper', look: townLook('woman', 2, '#8a5ab8'), at: [-14.6, .8], yaw: 1.2, holds: 'basket' },
  { id: 'reader', look: townLook('man', 3, '#5f7a5a'), at: [-14.9, 15], yaw: 1.5, holds: 'paper', seated: true },
  { id: 'farmer', look: townLook('man', 3, '#d8702e'), path: [[6.4, 9.6], [9.6, 8.4], [10.4, 9.4], [7.2, 10.8]], speed: .7, holds: 'crate' },
  { id: 'seller', look: townLook('woman', 1, '#e8a030'), at: [2.6, 11.6], yaw: Math.PI + .1, habit: 'weave' },
  { id: 'balloons', look: townLook('woman', 3, '#e86a8a'), path: [[-4, 10.4], [-7, 11], [-7, 12.2], [-4, 11.7]], speed: .7, holds: 'balloons' },
  { id: 'runner', look: townLook('child', 2, '#3f9ad8'), path: circle(6.6, 6.4, 1), speed: 1.9, does: 'fly' },
  { id: 'chaser', look: townLook('child', 1, '#f0c030'), path: circle(6.6, 6.4, 1, -1.7), speed: 1.9 },
  { id: 'girl', look: townLook('child', 3, '#f08ab0'), at: [9.4, 3.2], yaw: -1.9, does: 'cheer' },
]);
// Edwards, California, 1962: engineers and ground crew round the dry lake, away from the runway.
export const DESERT_FOLK = Object.freeze([
  { id: 'crew-1', look: townLook('man', 0, '#e8702e', { dress: 'crew' }), at: [6.8, -1.6], yaw: -1.4, does: 'wave' },
  { id: 'crew-2', look: townLook('man', 1, '#3f6a9a', { dress: 'crew', hat: 0xffffff }), at: [10.6, 2.4], yaw: 1.3, habit: 'hammer' },
  { id: 'engineer-1', look: townLook('man', 2, '#f4f0e4', { dress: 'man' }), at: [-9.4, -.8], yaw: 1, holds: 'paper' },
  { id: 'engineer-2', look: townLook('woman', 1, '#2f8f8a'), at: [-11, .8], yaw: 1.5, holds: 'paper' },
  { id: 'engineer-3', look: townLook('woman', 3, '#c8604a'), path: [[-9, 4], [-12.4, 4.2], [-12.4, 8], [-9, 7.8]], speed: .8, holds: 'tray' },
  { id: 'crew-3', look: townLook('man', 3, '#5fb85a', { dress: 'crew', hat: 0xd8452e }), path: [[9.4, 6], [13.4, 6.4], [13.2, 9.8], [9.2, 9.4]], speed: .9, holds: 'crate' },
  { id: 'crew-4', look: townLook('man', 4, '#8a8e98', { dress: 'crew' }), at: [2.6, 10.8], yaw: Math.PI, does: 'lift' },
  { id: 'engineer-4', look: townLook('man', 0, '#d8c080'), at: [-2.6, 11.2], yaw: Math.PI - .2, holds: 'paper', seated: true },
  { id: 'kid-1', look: townLook('child', 2, '#e8503a'), path: circle(-6.6, 9.4, 1), speed: 1.8, does: 'fly' },
  { id: 'kid-2', look: townLook('child', 3, '#f0c030'), at: [6.4, 9.2], yaw: -2.6, does: 'cheer' },
]);
// Houston, May 1968: the ground crew round the landing pad, out of the way of the trainer.
export const HOUSTON_FOLK = Object.freeze([
  { id: 'chief', look: townLook('man', 1, '#3f6a9a', { dress: 'crew', hat: 0xffffff }), at: [6.4, -2.4], yaw: -1, does: 'point' },
  { id: 'mechanic-1', look: townLook('man', 0, '#5a8a5a', { dress: 'crew' }), at: [-9.2, -2.2], yaw: 1, habit: 'hammer' },
  { id: 'mechanic-2', look: townLook('man', 3, '#8a8e98', { dress: 'crew', hat: 0xd8452e }), path: [[-9.6, 3], [-13, 3.4], [-12.6, 7], [-9.4, 7]], speed: .9, holds: 'crate' },
  { id: 'medic', look: townLook('woman', 0, '#ffffff'), at: [9.2, 2.8], yaw: -1.6, holds: 'basket' },
  { id: 'engineer-a', look: townLook('man', 2, '#f4f0e4', { dress: 'man' }), at: [-2.6, 10.4], yaw: Math.PI, holds: 'paper', seated: true },
  { id: 'engineer-b', look: townLook('woman', 2, '#2f8f8a'), at: [2.8, 10.8], yaw: Math.PI, holds: 'paper' },
  { id: 'cameraman', look: townLook('man', 4, '#8a6a3a'), at: [9.6, 7.2], yaw: -2.5, does: 'lift' },
  { id: 'waiter', look: townLook('woman', 3, '#e86a8a'), path: [[8.8, -5.6], [12.4, -5.2], [12.2, -2.4], [9, -2.6]], speed: .7, holds: 'tray' },
  { id: 'kid-a', look: townLook('child', 2, '#3f9ad8'), path: circle(-5.8, 9.6, 1), speed: 1.8, does: 'fly' },
]);
// Florida, 16 July 1969: families and friends who came to watch, well away from the spaceship's window.
export const CAPE_FOLK = Object.freeze([
  { id: 'spotter', look: townLook('child', 0, '#e8503a'), at: [-6.6, -5.8], yaw: 2.9, does: 'lift' },
  { id: 'mum', look: townLook('woman', 0, '#e8a030', { skirt: true }), at: [-8.6, -4.6], yaw: 2.8, does: 'point' },
  { id: 'dad-watch', look: townLook('man', 1, '#3f9ad8'), at: [-9.6, -6], yaw: 2.7, does: 'cheer' },
  { id: 'girl-flag', look: townLook('child', 3, '#f08ab0'), at: [6.4, -6], yaw: -2.9, does: 'wave' },
  { id: 'grandpa', look: townLook('man', 4, '#5f7a5a'), at: [8.2, -5.2], yaw: -2.8, holds: 'paper', seated: true },
  { id: 'seller', look: townLook('woman', 3, '#2f8f8a'), path: [[8.6, -1.4], [12.4, -1.6], [12.2, 2.6], [8.8, 2.4]], speed: .7, holds: 'tray' },
  { id: 'balloons', look: townLook('woman', 2, '#8a5ab8'), path: [[-9, -.6], [-12.4, -.2], [-12, 3], [-9.2, 2.6]], speed: .6, holds: 'balloons' },
  { id: 'photographer', look: townLook('man', 2, '#c8452e'), at: [-7.4, 5.4], yaw: 2.3, does: 'lift' },
  { id: 'cooler', look: townLook('man', 0, '#d8c080'), path: [[7.4, 5.4], [11.4, 5.8], [11, 8.4], [7.4, 8]], speed: .8, holds: 'crate' },
  { id: 'kid-run', look: townLook('child', 2, '#f0c030'), path: circle(-5.6, 9.4, 1), speed: 1.8, does: 'fly' },
  { id: 'kid-chase', look: townLook('child', 1, '#5fb85a'), path: circle(-5.6, 9.4, 1, -1.7), speed: 1.8 },
  { id: 'sitter', look: townLook('woman', 1, '#ffffff'), at: [6.4, 12.4], yaw: Math.PI, holds: 'basket', seated: true },
]);
// Neil's farm in Ohio, a warm evening in the 1970s: his students on the grass and friends around the yard.
export const FARM_FOLK = Object.freeze([
  { id: 'student-a', look: townLook('child', 0, '#e8503a'), at: [-2.9, -.8], yaw: 1.3, seated: true },
  { id: 'student-b', look: townLook('woman', 2, '#e8a030', { skirt: true }), at: [-3.6, 1], yaw: 1.8, seated: true, holds: 'paper' },
  { id: 'student-c', look: townLook('man', 1, '#5fb85a'), at: [2.9, -.9], yaw: -1.3, seated: true },
  { id: 'student-d', look: townLook('child', 3, '#f08ab0'), at: [3.6, .9], yaw: -1.8, seated: true },
  { id: 'student-e', look: townLook('man', 4, '#3f9ad8'), at: [-4.4, -2.6], yaw: 1.1, seated: true },
  { id: 'student-f', look: townLook('woman', 3, '#8a5ab8'), at: [4.5, -2.5], yaw: -1.1, seated: true },
  { id: 'cocoa', look: townLook('woman', 1, '#2f8f8a'), path: [[6.6, -5], [9.6, -4.4], [9.4, -1.4], [6.8, -1.8]], speed: .6, holds: 'cocoa' },
  { id: 'farmer', look: townLook('man', 3, '#c8452e'), path: [[-9, -4], [-12.6, -2.8], [-12, 1], [-9, .2]], speed: .7, holds: 'basket' },
  { id: 'runner-a', look: townLook('child', 2, '#f0c030'), path: circle(-6.4, 8.8, 1.2), speed: 1.7, does: 'fly' },
  { id: 'runner-b', look: townLook('child', 1, '#6ac4ff'), path: circle(-6.4, 8.8, 1.2, -1.8), speed: 1.7, does: 'wave' },
  { id: 'neighbour', look: townLook('man', 2, '#d8c080'), at: [8.4, 5], yaw: -2.2, does: 'wave' },
]);
