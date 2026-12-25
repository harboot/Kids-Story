import { circle } from './crowd.js';
import { townLook } from './people.js';

// Who is busy where. Everybody stays outside the ring the camera turns in (8.2 in portrait),
// so no grown-up comes nearer to the middle than about 9.
export const HARBOUR_FOLK = Object.freeze([
  { id: 'porter', look: townLook('man', 0, '#8a6a3a'), path: [[-12.6, -7], [-6, -8.4], [-6.6, -7.2], [-12, -6]], speed: .9, holds: 'sack' },
  { id: 'loader', look: townLook('man', 1, '#3f6a8a'), path: [[5.8, -8.4], [12.4, -8.3], [12.6, -7.3], [6.4, -7.4]], speed: 1, holds: 'crate' },
  { id: 'sailor', look: townLook('man', 2, '#d8702f'), at: [3.6, -8.7], yaw: Math.PI, habit: 'haul' },
  { id: 'netmender', look: townLook('man', 4, '#4a7a5a'), at: [-3.4, -8.7], yaw: .35, habit: 'weave', seated: true },
  { id: 'fishwife', look: townLook('woman', 1, '#2f8f8a'), at: [2.4, 12.3], yaw: Math.PI, habit: 'weave' },
  { id: 'shopper', look: townLook('woman', 2, '#d89a3a'), path: [[-2, 9.6], [-6.4, 9], [-6.2, 10.8], [-2, 11]], speed: .7, holds: 'basket' },
  { id: 'baker', look: townLook('woman', 3, '#8a5a9a'), path: [[10.8, -1], [11, 8], [12.4, 7.6], [12.2, -1]], speed: .6, holds: 'bread' },
  { id: 'runner', look: townLook('child', 0, '#e8503a'), path: circle(7.4, 9, 1.7), speed: 2.1 },
  { id: 'chaser', look: townLook('child', 1, '#f0c030'), path: circle(7.4, 9, 1.7, -1.5), speed: 2.1 },
]);
export const SHORE_FOLK = Object.freeze([
  { id: 'hauler', look: townLook('man', 1, '#3f6a8a'), at: [-10.4, -3], yaw: Math.PI - .3, habit: 'haul' },
  { id: 'netman', look: townLook('man', 2, '#4a7a5a'), at: [-11.8, -1.8], yaw: Math.PI - .4, habit: 'haul' },
  { id: 'mender', look: townLook('man', 3, '#8a6a3a'), at: [11.8, .2], yaw: -1.5, habit: 'weave', seated: true },
  { id: 'carpenter', look: townLook('man', 4, '#b8583a'), at: [11.6, -3.2], yaw: -1.2, habit: 'hammer' },
  { id: 'carrier', look: townLook('woman', 0, '#2f8f8a'), path: [[8.4, 7.4], [12.4, 9], [10.8, 11], [7.6, 9.6]], speed: .8, holds: 'fish' },
  { id: 'cook', look: townLook('woman', 1, '#c8485a'), at: [-.6, 10.6], yaw: Math.PI, habit: 'weave' },
  { id: 'runner', look: townLook('child', 0, '#e8503a'), path: circle(-7.6, 7.6, 1.5), speed: 2 },
  { id: 'chaser', look: townLook('child', 1, '#f0c030'), path: circle(-7.6, 7.6, 1.5, -1.6), speed: 2 },
  { id: 'builder', look: townLook('child', 2, '#3f9ad8'), at: [3.8, 9.6], yaw: Math.PI, habit: 'weave', seated: true },
]);
// The chart room: behind z = 2.5, so the camera at the open front never meets anybody.
export const CHART_FOLK = Object.freeze([
  // His brother Bartholomew made maps in Lisbon.
  { id: 'brother', look: townLook('man', 2, '#3f7a4a'), at: [-5, -3.6], yaw: .5, habit: 'weave', seated: true },
  { id: 'painter', look: townLook('woman', 1, '#c86a3a'), at: [4.6, -2.6], yaw: -.6, habit: 'weave', seated: true },
  { id: 'binder', look: townLook('man', 3, '#8a5a3a'), at: [6.6, -.6], yaw: -1.3, habit: 'hammer' },
  { id: 'oldsailor', look: townLook('man', 4, '#4a6a9a'), at: [-6.4, -1.2], yaw: 1.2, habit: 'haul' },
  { id: 'carrier', look: townLook('woman', 2, '#8a4a6a'), path: [[-4.4, -5.2], [3, -5.4], [2.6, -4.4], [-4, -4.3]], speed: .7, holds: 'scrolls' },
  { id: 'apprentice', look: townLook('child', 1, '#d8a030'), path: [[6.6, 1.8], [6.6, -5], [5.8, -5], [5.8, 1.8]], speed: .9, holds: 'scrolls' },
  { id: 'helper', look: townLook('child', 0, '#2f8f8a'), at: [-5.2, 1.9], yaw: 1.4, habit: 'weave', seated: true },
]);
// The Spanish court: behind z = 2.5, like the chart room.
export const COURT_FOLK = Object.freeze([
  { id: 'herald', look: townLook('man', 0, '#d8a030'), at: [-4.6, -3.6], yaw: .7, habit: 'blow', holds: 'trumpet' },
  { id: 'piper', look: townLook('man', 1, '#d8a030'), at: [4.6, -3.6], yaw: -.7, habit: 'blow', holds: 'trumpet' },
  { id: 'guard', look: townLook('man', 2, '#5a6a8a'), at: [-7, -1], yaw: 1.2, holds: 'spear' },
  { id: 'watchman', look: townLook('man', 4, '#5a6a8a'), at: [7, -1], yaw: -1.2, holds: 'spear' },
  { id: 'scribe', look: townLook('man', 3, '#4a7a4a'), at: [-4.6, .6], yaw: .9, habit: 'weave', seated: true },
  { id: 'lady', look: townLook('woman', 1, '#8a4a8a'), at: [5, .4], yaw: -1.5, habit: 'weave' },
  { id: 'duchess', look: townLook('woman', 3, '#c8586a'), at: [6.4, .9], yaw: -1.9, habit: 'weave' },
  { id: 'page', look: townLook('child', 1, '#c8403a'), path: [[-6.4, -5.8], [-3, -6.4], [-3.4, -5.4], [-6, -4.8]], speed: .9, holds: 'scrolls' },
  { id: 'servant', look: townLook('woman', 2, '#3f8a7a'), path: [[3, -6.4], [7, -5.6], [6.6, -4.6], [3.2, -5.4]], speed: .7, holds: 'basket' },
]);
// Palos on the morning of the voyage: sailors load, families wave goodbye.
export const PALOS_FOLK = Object.freeze([
  { id: 'porter', look: townLook('man', 0, '#8a6a3a'), path: [[-12.6, -7], [-6, -8.4], [-6.6, -7.2], [-12, -6]], speed: .9, holds: 'sack' },
  { id: 'cooper', look: townLook('man', 1, '#3f6a8a'), path: [[5.8, -8.4], [12.4, -8.3], [12.6, -7.3], [6.4, -7.4]], speed: 1, holds: 'crate' },
  { id: 'hauler', look: townLook('man', 2, '#d8702f'), at: [3.6, -8.7], yaw: Math.PI, habit: 'haul' },
  { id: 'rigger', look: townLook('man', 3, '#b8483a'), at: [-3.6, -8.7], yaw: Math.PI, habit: 'haul' },
  { id: 'friar', look: townLook('man', 4, '#7a5a3a', { skirt: true, style: 'bald', bare: true, robe: true }), at: [-8.8, -3], yaw: 1.6, waving: true },
  { id: 'mother', look: townLook('woman', 0, '#2f8f8a'), at: [9.4, 1], yaw: -1.9, waving: true },
  { id: 'girl', look: townLook('child', 2, '#e8708a'), at: [9.6, 2.8], yaw: -2, waving: true },
  { id: 'runner', look: townLook('child', 0, '#e8503a'), path: circle(-7.8, 7.8, 1.7), speed: 2.1 },
  { id: 'baker', look: townLook('woman', 3, '#8a5a9a'), path: [[2.6, 10], [9, 8.4], [9.6, 10], [3, 11.4]], speed: .7, holds: 'bread' },
]);
// The crew of the Santa María, far out on the ocean.
export const DECK_FOLK = Object.freeze([
  { id: 'grumbler', look: townLook('man', 0, '#8a6a3a'), at: [-3.2, 1.4], yaw: 1.3 },
  { id: 'grumpy', look: townLook('man', 1, '#5a6a8a'), at: [-3.6, -.4], yaw: 1.6 },
  { id: 'deckhand', look: townLook('man', 2, '#d8702f'), path: [[3.6, -3], [7.6, -2], [7.4, 2.4], [3.8, 2]], speed: .9, holds: 'crate' },
  { id: 'hauler', look: townLook('man', 3, '#b8483a'), at: [6.4, -6.4], yaw: 2.4, habit: 'haul' },
  { id: 'carpenter', look: townLook('man', 4, '#3f8a5a'), at: [-7, 3], yaw: 1.9, habit: 'hammer' },
  { id: 'cook', look: townLook('man', 5, '#c8a040'), at: [6.6, 5], yaw: -2.2, holds: 'bread' },
  { id: 'shipboy', look: townLook('child', 2, '#e8503a'), path: circle(-5.6, 7, 1.5), speed: 1.6, holds: 'fish' },
  { id: 'helmsman', look: townLook('man', 6, '#2f6a8a'), at: [2.6, 6.6], yaw: Math.PI, habit: 'haul' },
]);
// The Taíno village on Guanahani, busy with its own morning.
const taino = (kind, n, tint, extra = {}) => townLook(kind, n, tint, { skin: ['#b8764c', '#a86a42', '#c08258'][n % 3], hair: '#1c1416', top: ['#b8764c', '#a86a42', '#c08258'][n % 3], bottom: ['#b8764c', '#a86a42', '#c08258'][n % 3], shoes: ['#b8764c', '#a86a42', '#c08258'][n % 3], barefoot: true, island: true, beard: false, bare: false, style: kind === 'woman' ? 'bun' : 'short', wrap: tint, ...extra });
export const ISLAND_FOLK = Object.freeze([
  { id: 'spinner', look: taino('woman', 0, '#f4ead2'), at: [-8.6, 1.2], yaw: 1.7, habit: 'weave', seated: true },
  { id: 'canoemaker', look: taino('man', 1, '#e8d8b0'), at: [8.8, -1.4], yaw: -1.6, habit: 'hammer' },
  { id: 'fisherman', look: taino('man', 2, '#f4ead2'), path: [[-12, -5], [-6.4, -6.6], [-6.8, -5.2], [-11.6, -3.8]], speed: .9, holds: 'fish' },
  { id: 'baker', look: taino('woman', 1, '#e8d8b0'), at: [-7.8, 6], yaw: 2.3, habit: 'weave' },
  { id: 'gatherer', look: taino('woman', 2, '#f0e0c0'), path: [[5.6, 7.4], [11, 5.4], [11.6, 7.4], [6.2, 9.4]], speed: .8, holds: 'basket' },
  { id: 'elder', look: taino('man', 0, '#d8c8a0', { hair: '#9a9490' }), at: [7.4, 2.6], yaw: -2 },
  { id: 'runner', look: taino('child', 1, '#f4ead2'), path: circle(.5, 11.6, 1.7), speed: 2.1 },
  { id: 'friend', look: taino('child', 2, '#f0e0c0'), path: circle(-10, -.4, 1.4), speed: 1.8 },
]);
// The night of the wreck: Taíno villagers and sailors carry the cargo up the beach together.
export const REEF_FOLK = Object.freeze([
  { id: 'carrier', look: taino('man', 1, '#e8d8b0'), path: [[-13, -7.6], [-9, -7], [-9.4, -3], [-13.4, -3.6]], speed: 1, holds: 'crate' },
  { id: 'helper', look: taino('woman', 0, '#f4ead2'), path: [[9, -7.4], [13, -7], [13.2, -2.6], [9.4, -3]], speed: .9, holds: 'sack' },
  { id: 'porter', look: taino('man', 2, '#f4ead2'), path: [[-12, .6], [-9.4, 2.6], [-11.6, 4.8], [-13.6, 2.6]], speed: .9, holds: 'sack' },
  { id: 'loader', look: taino('man', 0, '#d8c8a0'), at: [8.8, 2], yaw: -1.8, habit: 'haul' },
  { id: 'lantern', look: taino('woman', 2, '#f0e0c0'), at: [-8.8, -1.6], yaw: 1.9, waving: true },
  { id: 'sailor', look: townLook('man', 1, '#3f6a8a'), path: [[5.6, 9], [11, 6.4], [12, 8.4], [6.6, 11]], speed: .9, holds: 'crate' },
  { id: 'oldsailor', look: townLook('man', 3, '#8a6a3a'), at: [-7.4, 7.4], yaw: 2.4, habit: 'haul' },
  { id: 'friend', look: taino('child', 2, '#f0e0c0'), path: circle(.5, 11.6, 1.7), speed: 1.9 },
]);
// Years later, in the rain: the same village, fewer people, slow and heavy work.
const weary = (kind, n, tint) => taino(kind, n, tint, { reactions: Object.freeze(['nod', 'nod']) });
export const UNFAIR_FOLK = Object.freeze(Object.assign([
  { id: 'carrier', look: weary('man', 1, '#d8ccb0'), path: [[-13, -7], [-9, -6], [-10, -1], [-13.6, -2]], speed: .5, holds: 'sack' },
  { id: 'bearer', look: weary('woman', 2, '#d0c4ac'), path: [[9, -7.4], [13, -6], [12.6, -1], [9.2, -2.6]], speed: .45, holds: 'basket' },
  { id: 'elder', look: weary('man', 0, '#c8bca0'), at: [-9.4, 2.6], yaw: 1.8 },
  { id: 'gatherer', look: weary('woman', 0, '#d8ccb0'), at: [9.2, 3], yaw: -1.9, seated: true },
  { id: 'friend', look: weary('child', 2, '#d0c4ac'), at: [-2.6, 10.4], yaw: 2.9 },
], { mother: weary('woman', 1, '#e8d8c0') }));
/** The middle of the areíto. */
export const DANCE = Object.freeze([.6, -5.3]);
// A family of Taíno descendants in a city square today, among their neighbours.
const now = (kind, n, tint, extra = {}) => taino(kind, n, tint, { island: false, modern: true, top: tint, bottom: ['#2f6ac4', '#4a4a5a', '#3f8a6a'][n % 3], skirt: kind === 'woman', band: false, ...extra });
const city = (kind, n, tint, skin, hair) => townLook(kind, n, tint, { modern: true, band: false, beard: false, skin, hair, skirt: kind === 'woman', barefoot: false, shoes: '#3a3a44' });
export const TODAY_FOLK = Object.freeze([
  // The areíto: a drummer in the middle of the dancers, who go round together.
  { id: 'drummer', look: now('man', 2, '#d8452e', { band: true }), at: [.6, -5.3], yaw: 0, habit: 'weave', seated: true },
  ...[['father', 'man', 1, '#3aa0c8'], ['aunt', 'woman', 0, '#e86a8a'], ['cousin', 'child', 2, '#6ac04a'], ['dancer', 'woman', 1, '#ffd23a'], ['uncle', 'man', 0, '#a878d0']]
    .map(([id, kind, n, tint], i) => ({ id, look: now(kind, n, tint, { band: true }), path: circle(DANCE[0], DANCE[1], 2.3, i / 5 * Math.PI * 2), speed: .7 })),
  { id: 'grandma', look: now('woman', 2, '#a878d0', { hair: '#b8b4b0' }), at: [-9, 3], yaw: 2, habit: 'weave', seated: true },
  { id: 'griller', look: now('man', 2, '#f08a3a'), at: [8.6, 4.6], yaw: -2.1, habit: 'weave' },
  { id: 'fruit', look: now('woman', 1, '#ffd23a'), path: [[5.6, 8], [11, 6], [12, 8.2], [6.6, 10.6]], speed: .8, holds: 'basket' },
  { id: 'fisher', far: true, look: now('man', 0, '#d8452e'), path: [[-13, -7], [-8, -7.4], [-8.4, -5.6], [-12.6, -5]], speed: .9, holds: 'fish' },
  { id: 'runner', far: true, look: now('child', 0, '#4ac0d8'), path: circle(.5, 11.6, 1.7), speed: 2.1 },
  { id: 'little', far: true, look: now('child', 1, '#ff7a5a'), path: circle(-10.4, 8, 1.4), speed: 1.7 },
  { id: 'student', far: true, look: city('woman', 0, '#5a6ad8', '#f0c8a8', '#c87a3a'), path: [[-13.6, -15.1], [-1, -15.2], [-1.4, -14.6], [-13.2, -14.5]], speed: 1.1, holds: 'basket' },
  { id: 'worker', far: true, look: city('man', 3, '#e0e4ea', '#8a5a3a', '#1c1416'), path: [[15.3, -12], [15.4, 12], [14.9, 11.4], [14.9, -11.4]], speed: 1.2 },
  { id: 'jogger', far: true, look: city('man', 1, '#d0f040', '#f2d0b4', '#e8c060'), path: [[-15.3, -12], [-15.5, 12], [-14.9, 12.4], [-14.9, -11]], speed: 2.2 },
  { id: 'neighbor', far: true, look: city('woman', 4, '#e85a5a', '#6a4028', '#1c1416'), at: [-10, -9.6], yaw: .8, waving: true },
  { id: 'vendor', far: true, look: city('man', 2, '#f4ead2', '#c08258', '#1c1416'), at: [11.6, -.9], yaw: -1.5, habit: 'weave' },
  { id: 'customer', far: true, look: city('child', 0, '#f08a3a', '#f0c8a8', '#6a4028'), at: [9.6, -1], yaw: 1.6 },
  { id: 'balloonman', far: true, look: city('man', 1, '#e86a8a', '#8a5a3a', '#1c1416'), at: [-10.6, -1.4], yaw: 1.4, waving: true },
  { id: 'reader', far: true, look: city('woman', 2, '#6ac04a', '#f2d0b4', '#e8c060'), at: [-7.2, 11.4], yaw: 2.5, habit: 'weave', seated: true },
]);
