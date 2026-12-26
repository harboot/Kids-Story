import { addGroup } from '../../core/geometry.js';
import { TAU, createPropSet, shapesOf } from './props.js';

// What can be tapped in the workshop. Only low things stand near the middle.
export const WORKSHOP_PLACES = Object.freeze({
  grinding: Object.freeze([-4.6, -1.6]), statue: Object.freeze([5.6, -3.2]), dog: Object.freeze([-2.9, 2]), eggs: Object.freeze([3.5, 1.7]),
  bell: Object.freeze([2.2, -5]), pigeon: Object.freeze([-4.2, -6.3]), clay: Object.freeze([5.8, 1.2]),
});
/** What the camera must clear: [place, radius, height]. */
const BULK = [['grinding', 1.6, 1.6], ['statue', 1.5, 3.8], ['dog', 1.2, 1.3], ['eggs', 1.1, 1.5], ['bell', 1.4, 3.8], ['pigeon', 1, 3], ['clay', 1.5, 1.8]];
export const workshopFriendsGround = (x, z) => BULK.reduce((top, [id, r, height]) => (Math.hypot(x - WORKSHOP_PLACES[id][0], z - WORKSHOP_PLACES[id][1]) < r ? Math.max(top, height) : top), 0);

const INK = 0x2a1f22, WOOD = 0xb98250, DARK = 0x6a4428, STONE = 0xf0eade;

export function createWorkshopFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const own = shapesOf(THREE, kit), P = WORKSHOP_PLACES, set = createPropSet(THREE, scene, sound);
  const state = { grinding: 0 }; // set by the scene: the apprentice works the pestle
  const loose = (parent, name, x, y, z) => addGroup(THREE, parent, name, x, y, z);

  set.prop('grinding', 'Colour stone', P.grinding, .5, { y: 1, radius: 1.1 }, 'grind', object => {
    const { box, pipe, ball } = own(object); box(WOOD, 0, .7, 0, 1.6, .12, .9); for (const x of [-.65, .65]) box(DARK, x, .33, 0, .12, .66, .7);
    pipe(0x8a8a94, -.25, .82, 0, .42, .46, .12, 14); ball(0x3f6ac4, -.25, .9, 0, .2, .05, .2);
    [0xd8452e, 0xffc23a, 0x5aba4a].forEach((tint, i) => { pipe(0xc4673f, .4 + i * .02, .88, -.25 + i * .27, .13, .1, .22, 9); ball(tint, .4 + i * .02, 1, -.25 + i * .27, .11, .06, .11); });
    const pestle = loose(object, 'Pestle', -.25, 1.05, 0); own(pestle).pipe(0xd8c4a0, 0, .14, 0, .07, .13, .36, 8);
    let turn = 0;
    return (k, t, phase, dt) => { const go = Math.max(k, state.grinding); turn += dt * go * 7; pestle.position.set(-.25 + .16 * go * Math.sin(turn), 1.05, .16 * go * Math.cos(turn)); };
  });

  // A marble statue of a boy, which strikes a new pose for a moment.
  set.prop('statue', 'Statue', P.statue, -.5, { y: 2, radius: 1.2 }, 'chisel', object => {
    const { box, pipe, ball } = own(object); box(0xb8a890, 0, .5, 0, 1.2, 1, 1.2); box(0xd8ccb4, 0, 1.05, 0, 1.35, .12, 1.35);
    const figure = loose(object, 'Statue figure', 0, 1.1, 0), f = own(figure);
    for (const s of [-1, 1]) f.pipe(STONE, s * .16, .4, 0, .1, .12, .8, 8); f.pipe(STONE, 0, 1.12, 0, .24, .3, .7, 10); f.ball(STONE, 0, 1.72, 0, .25); f.ball(STONE, 0, 1.86, -.04, .28, .17, .27);
    const arms = [-1, 1].map(s => { const arm = loose(figure, 'Statue arm', s * .3, 1.36, 0); own(arm).pipe(STONE, s * .06, -.3, 0, .08, .07, .66, 7); return { arm, s }; });
    return (k, t, phase) => { figure.rotation.y = .5 * k * Math.sin(phase * .4); for (const { arm, s } of arms) arm.rotation.z = s * (.25 + 2 * k * (s > 0 ? 1 : .3)); };
  });

  set.prop('dog', 'Workshop dog', P.dog, .9, { y: .5, radius: .95 }, 'bark', object => {
    const dog = loose(object, 'Dog body', 0, 0, 0), d = own(dog), FUR = 0xc8904a;
    d.ball(FUR, 0, .42, -.05, .3, .28, .48); d.ball(0xf4e4c4, 0, .36, .26, .2, .2, .16); for (const [x, z] of [[-.17, .24], [.17, .24], [-.17, -.34], [.17, -.34]]) d.pipe(FUR, x, .16, z, .07, .06, .32, 6);
    const head = loose(dog, 'Dog head', 0, .78, .34), h = own(head); h.ball(FUR, 0, 0, 0, .25, .23, .24); h.ball(0xf4e4c4, 0, -.07, .2, .13, .1, .14); h.ball(INK, 0, -.02, .34, .05); h.ball(0xff6a7a, 0, -.16, .24, .06, .03, .08); for (const s of [-1, 1]) { h.ball(0x7a4a2a, s * .24, 0, -.02, .08, .2, .1); h.ball(INK, s * .1, .07, .21, .035, .045, .02); }
    const tail = loose(dog, 'Dog tail', 0, .55, -.5); own(tail).ball(FUR, 0, .14, -.1, .07, .2, .07);
    return (k, t, phase) => { dog.position.y = .32 * k * Math.sin(phase * .55) ** 2; head.rotation.set(-.3 * k, .35 * Math.sin(t * .6) * (1 - k), .2 * Math.sin(t * .9) * (1 - k)); tail.rotation.z = (.35 + .45 * k) * Math.sin(t * 5); };
  });

  // Eggs: the yolk binds the colours. A chick peeks out.
  set.prop('eggs', 'Egg basket', P.eggs, -.3, { y: .8, radius: .9 }, 'egg', object => {
    const { box, pipe, ball } = own(object); box(WOOD, 0, .66, 0, 1, .08, .8); pipe(DARK, 0, .32, 0, .09, .13, .64, 7); pipe(0xc08a4c, 0, .84, 0, .36, .26, .26, 12);
    const eggs = [[-.14, .05], [.14, .08], [0, -.14]].map(([x, z]) => { const one = loose(object, 'Egg', x, 1, z); own(one).ball(0xfaf0dc, 0, 0, 0, .12, .16, .12); return one; });
    ball(0xfaf0dc, .34, .74, .28, .09, .06, .09);
    const chick = loose(object, 'Chick', 0, .9, .06), c = own(chick); c.ball(0xffe05a, 0, 0, 0, .14); c.ball(0xffe05a, 0, .17, .05, .11); c.cone(0xff9a2e, 0, .16, .17, .035, .08, 5).rotation.x = Math.PI / 2; for (const s of [-1, 1]) c.ball(INK, s * .05, .2, .14, .02);
    return (k, t, phase) => { chick.position.y = .9 + .62 * k; chick.scale.setScalar(.001 + Math.min(1, k * 2)); eggs.forEach((one, i) => { one.rotation.z = .5 * k * Math.sin(phase * .9 + i * 2); one.position.y = 1 + .12 * k * Math.sin(phase * .6 + i) ** 2; }); };
  });

  set.prop('bell', 'Hanging bell', P.bell, 0, { y: 2.6, radius: .9 }, 'bells', object => {
    const { pipe, box } = own(object); pipe(DARK, -.7, 1.7, 0, .07, .09, 3.4, 7); box(DARK, -.25, 3.35, 0, 1.05, .12, .12);
    const bell = loose(object, 'Bronze bell', .1, 3.3, 0), b = own(bell); b.pipe(0xc8903a, 0, -.5, 0, .2, .4, .6, 12); b.ball(0xc8903a, 0, -.2, 0, .22, .17, .22); b.ball(DARK, 0, -.86, 0, .1);
    return (k, t, phase) => { bell.rotation.z = .55 * k * Math.sin(phase * .8) + .02 * Math.sin(t); };
  });

  set.prop('pigeon', 'Pigeon', P.pigeon, .2, { y: 0, radius: .9 }, 'flutter', object => {
    object.position.y = 2.1;
    const bird = loose(object, 'Pigeon body', 0, 0, 0), b = own(bird); b.ball(0x9aa4b8, 0, .2, 0, .24, .22, .38); b.ball(0x8a94a8, 0, .5, .24, .17); b.ball(0x5aa88a, 0, .36, .22, .14, .12, .12); b.cone(0xffb52e, 0, .48, .43, .04, .12, 5).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { b.ball(INK, s * .12, .54, .33, .03); b.pipe(0xd8603a, s * .08, .01, 0, .02, .02, .14, 4); }
    const wings = [-1, 1].map(s => { const wing = loose(bird, 'Pigeon wing', s * .2, .28, 0); own(wing).ball(0x7a849a, s * .2, 0, -.04, .24, .04, .17); return { wing, s }; });
    return (k, t, phase) => { bird.position.set(1.6 * k * Math.sin(phase * .2), 1.1 * k + .02 * Math.sin(t * 3), 1.4 * k); bird.rotation.y = .6 * Math.sin(t * .5); for (const { wing, s } of wings) wing.rotation.z = s * (-.9 * (1 - k) + .7 * k * Math.sin(phase * 1.4)); };
  });

  // A lump of clay on a turning stand that becomes a little horse.
  set.prop('clay', 'Clay horse', P.clay, -1, { y: 1.3, radius: 1 }, 'clay', object => {
    const { box, pipe } = own(object); box(WOOD, 0, .85, 0, 1.1, .1, 1.1); pipe(DARK, 0, .42, 0, .12, .24, .84, 8);
    const horse = loose(object, 'Little horse', 0, .9, 0), h = own(horse), CLAY = 0xb87a5a;
    h.ball(CLAY, 0, .45, 0, .2, .2, .42); for (const [x, z] of [[-.12, .26], [.12, .26], [-.12, -.26], [.12, -.26]]) h.pipe(CLAY, x, .17, z, .05, .045, .36, 6); h.ball(CLAY, 0, .72, .36, .1, .24, .12).rotation.x = .5; h.ball(CLAY, 0, .9, .5, .11, .1, .19); for (const s of [-1, 1]) h.cone(CLAY, s * .06, 1.03, .45, .04, .12, 4); h.ball(0x8a5a3a, 0, .42, -.46, .07, .2, .08);
    let turn = 0;
    return (k, t, phase, dt) => { turn += dt * (.25 + 3 * k); horse.rotation.y = turn % TAU; horse.position.y = .9 + .25 * k * Math.sin(phase * .5) ** 2; };
  });

  return {
    state, targets: set.targets,
    update(dt) { set.update(dt); },
    reset() { state.grinding = 0; set.reset(); },
  };
}
