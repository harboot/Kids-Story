import { addGroup } from '../../core/geometry.js';
import { createCaravel } from './caravel.js';
import { waveAt } from './harbour.js';
import { HOUSES, ISLAND, PALMS } from './island.js';
import { TAU, chance, createPropSet, shapesOf } from './props.js';

// What can be tapped on the island. Inside the camera's ring everything stays low.
export const ISLAND_PLACES = Object.freeze({
  canoe: Object.freeze([7.6, -7.4]), parrot: Object.freeze([-2.8, -2.6]), cotton: Object.freeze([-3, 2.2]), beads: Object.freeze([3, 2.6]),
  fire: Object.freeze([-9, 8]), hammock: Object.freeze([10, 8.6]), turtle: Object.freeze([3.2, -6.4]), conch: Object.freeze([-4, -6.8]), ships: Object.freeze([-9, -25]),
});
const BULK = [['canoe', 2.2, .9], ['parrot', .9, 1.7], ['cotton', .9, .8], ['fire', 1.2, 1], ['hammock', 1.8, 2], ['turtle', .9, .7], ['conch', .7, .5], ['ships', 8, 11]];
export const friendsGround = (x, z) => Math.max(z < ISLAND.shore ? ISLAND.sea : 0,
  ...BULK.map(([id, r, height]) => (Math.hypot(x - ISLAND_PLACES[id][0], z - ISLAND_PLACES[id][1]) < r ? height : -1)),
  ...PALMS.map(([px, pz]) => (Math.hypot(x - px, z - pz) < 2 ? 6 : -1)), ...HOUSES.map(([px, pz]) => (Math.hypot(x - px, z - pz) < 3 ? 5 : -1)));

const INK = 0x2a1f22, WOOD = 0xa87848, DARK = 0x6a4428, COTTON = 0xfffaf0;

export function createIslandFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh } = kit, own = shapesOf(THREE, kit), P = ISLAND_PLACES, set = createPropSet(THREE, scene, sound);

  // The dugout canoe: the Taíno word "canoa" gave us "canoe".
  set.prop('canoe', 'Canoe', P.canoe, -.5, { y: .5, radius: 2 }, 'splash', object => {
    const boat = addGroup(THREE, object, 'Dugout'), b = own(boat); b.ball(WOOD, 0, .34, 0, .55, .34, 2.1); b.ball(DARK, 0, .56, 0, .38, .1, 1.7);
    const paddle = addGroup(THREE, boat, 'Paddle', .15, .72, 0), p = own(paddle); p.box(WOOD, 0, 0, 0, .07, .07, 1.5); p.ball(WOOD, 0, 0, .86, .16, .04, .3);
    return (k, t, phase) => { boat.rotation.z = .2 * k * Math.sin(phase * .5); boat.position.y = .15 * k * Math.sin(phase * .4) ** 2; paddle.rotation.y = .5 * k * Math.sin(phase * .45); };
  });

  set.prop('parrot', 'Parrot', P.parrot, .5, { y: 1.4, radius: .8 }, 'parrot', object => {
    const { pipe } = own(object); pipe(DARK, 0, .55, 0, .07, .1, 1.1, 7); pipe(DARK, 0, 1.1, 0, .05, .05, .9, 6).rotation.z = Math.PI / 2;
    const bird = addGroup(THREE, object, 'Parrot body', 0, 1.14, 0), b = own(bird); b.ball(0x2fae4a, 0, .24, 0, .17, .25, .17); b.ball(0x2fae4a, 0, .53, .05, .14); b.ball(0xfff4e0, 0, .57, .16, .08, .07, .05); b.cone(0xf0c040, 0, .51, .22, .06, .14, 5).rotation.x = Math.PI / 2; b.ball(0xd8452e, 0, .68, .03, .07, .06, .1); b.ball(0x2f7ac4, 0, .06, -.18, .07, .06, .24); for (const s of [-1, 1]) b.ball(INK, s * .08, .57, .17, .025);
    const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Parrot wing', s * .15, .34, 0); own(wing).ball(0x2f8a9a, s * .06, -.08, -.02, .06, .2, .13); return { wing, s }; });
    return (k, t, phase) => { bird.position.y = 1.14 + .5 * k * Math.sin(phase * .4) ** 2; bird.rotation.y = .4 * Math.sin(t * .8) + .6 * k * Math.sin(phase * .25); for (const { wing, s } of wings) wing.rotation.z = s * k * .9 * Math.sin(phase * .5) ** 2; };
  });

  set.prop('cotton', 'Cotton basket', P.cotton, 0, { y: .45, radius: .8 }, 'bow', object => {
    const { pipe } = own(object); pipe(0xc08a4c, 0, .2, 0, .52, .38, .4, 12);
    const balls = Array.from({ length: 6 }, (_, i) => { const one = addGroup(THREE, object, 'Cotton', Math.sin(i * 1.05) * .26, .46 + (i % 2) * .1, Math.cos(i * 1.05) * .26); own(one).ball(COTTON, 0, 0, 0, .17); return { one, y: one.position.y }; });
    return (k, t, phase) => balls.forEach(({ one, y }, i) => { one.position.y = y + .5 * k * Math.sin(phase * .35 + i) ** 2; });
  });

  // Glass beads and a red cap, the presents from the ships, on a cloth.
  set.prop('beads', 'Glass beads', P.beads, -.4, { y: .3, radius: .8 }, 'beads', object => {
    const { box, ball } = own(object); box(0x2f5a9a, 0, .03, 0, 1.1, .04, .8); ball(0xd8452e, -.3, .14, .1, .22, .14, .22);
    const beads = Array.from({ length: 8 }, (_, i) => { const one = addGroup(THREE, object, 'Bead', .05 + .14 * (i % 4), .11, -.15 + .2 * Math.floor(i / 4)); own(one).ball([0x3fc4e8, 0xffd23a, 0x52c46a, 0xe86ab0][i % 4], 0, 0, 0, .065); return one; });
    return (k, t, phase) => beads.forEach((one, i) => { one.position.y = .11 + .45 * k * Math.sin(phase * .4 + i * .7) ** 2; });
  });

  set.prop('fire', 'Cooking fire', P.fire, 0, { y: .7, radius: 1.1 }, 'warm', object => {
    const { pipe, cone, ball } = own(object); for (let i = 0; i < 8; i++) ball(0x8a8078, Math.sin(i / 8 * TAU) * .65, .12, Math.cos(i / 8 * TAU) * .65, .2, .16, .2);
    // A clay griddle with flat cassava bread.
    pipe(0xc4703a, 0, .72, 0, .62, .55, .1, 14); pipe(0xf6e2b4, 0, .81, 0, .42, .42, .06, 14); for (let i = 0; i < 3; i++) pipe(DARK, Math.sin(i / 3 * TAU) * .5, .42, Math.cos(i / 3 * TAU) * .5, .07, .07, .6, 6);
    const flames = addGroup(THREE, object, 'Flames', 0, .12, 0); for (const [x, c, hgt] of [[-.18, 0xff8a2a, .4], [.16, 0xffb52e, .5], [0, 0xffd23a, .34]]) own(flames).cone(c, x, hgt / 2, 0, .14, hgt, 6);
    return (k, t) => { flames.scale.set(1, 1 + .15 * Math.sin(t * 11) + .5 * k, 1); };
  });

  // The hammock, another Taíno word.
  set.prop('hammock', 'Hammock', P.hammock, -.9, { y: 1, radius: 1.5 }, 'rope', object => {
    const { pipe } = own(object); for (const s of [-1, 1]) pipe(DARK, s * 1.4, 1, 0, .09, .12, 2, 7);
    const swing = addGroup(THREE, object, 'Hammock bed', 0, 1.6, 0), h = own(swing);
    for (let i = -5; i <= 5; i++) h.box(i % 2 ? 0xf4ead2 : 0xd8452e, i * .23, -.9 + (i / 5) ** 2 * .6, 0, .24, .06, .66);
    return (k, t, phase) => { swing.rotation.x = .08 * Math.sin(t * 1.1) + .5 * k * Math.sin(phase * .3); };
  });

  set.prop('turtle', 'Sea turtle', P.turtle, .8, { y: .35, radius: .85 }, 'water', object => {
    const turtle = addGroup(THREE, object, 'Turtle body'), b = own(turtle); b.ball(0x4a8a52, 0, .26, 0, .45, .24, .55); b.ball(0x6aaa62, 0, .46, 0, .24, .08, .3); for (const s of [-1, 1]) for (const z of [-.3, .3]) b.ball(0x8ac47a, s * .46, .1, z, .2, .05, .11);
    const head = addGroup(THREE, turtle, 'Turtle head', 0, .24, .6), h = own(head); h.ball(0x8ac47a, 0, .04, .06, .15); for (const s of [-1, 1]) h.ball(INK, s * .08, .09, .18, .025);
    return (k, t, phase) => { head.position.z = .6 + .2 * k; head.rotation.y = .3 * Math.sin(t * .6) + .4 * k * Math.sin(phase * .4); turtle.position.y = .2 * k * Math.sin(phase * .45) ** 2; };
  });

  set.prop('conch', 'Conch shell', P.conch, -.6, { y: .3, radius: .7 }, 'conch', object => {
    const shell = addGroup(THREE, object, 'Shell body'), s = own(shell); s.ball(0xf6b8a0, 0, .2, 0, .28, .22, .38); s.ball(0xffd8c8, .06, .2, .18, .18, .15, .2); s.cone(0xf0a088, 0, .24, -.46, .18, .34, 8).rotation.x = -Math.PI / 2; for (let i = 0; i < 5; i++) s.cone(0xf0a088, Math.sin(i * 1.3) * .2, .38, -.2 + i * .1, .05, .12, 5);
    return (k, t, phase) => { shell.position.y = .5 * k * Math.sin(phase * .3) ** 2; shell.rotation.y = .7 * k * Math.sin(phase * .25); };
  });

  // The three ships, at anchor beyond the reef.
  set.prop('ships', 'Ships at anchor', P.ships, .15, { y: 5, radius: 9 }, 'horn', object => {
    const ships = [[0, 0, 1.7, .7, {}], [-11, -5, 1.3, .5, { accent: 0x2f86c4, forecastle: false }], [11, -4, 1.25, 2.4, { accent: 0x3f8a5a, forecastle: false }]].map(([x, z, size, yaw, options]) => {
      const ride = addGroup(THREE, object, 'Anchored ship', x, 0, z, yaw - .15); ride.scale.setScalar(size); return { ride, ...createCaravel(THREE, kit, ride, options) };
    });
    return (k, t, phase) => ships.forEach(({ ride, flutter }, i) => { ride.position.y = waveAt(P.ships[0] + i * 7, P.ships[1], t) + .1 + .3 * k * Math.sin(phase * .35 + i) ** 2; ride.rotation.z = .025 * Math.sin(t * .8 + i); flutter(t + i, k); });
  }, { duration: 2.6 });

  return { targets: set.targets, update(dt) { set.update(dt); }, reset() { set.reset(); } };
}
