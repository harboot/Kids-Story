import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { createCharacter } from './cast.js';
import { buildDog } from './dog.js';
import { shapesOf } from './paddy.js';
import { TAU, createInstances, createPropSet, lambert, shapeOf } from './props.js';
import { LYING, createSackPile } from './sacks.js';

// The big blue truck of scene 6. It drives towards -x; the middle of its deck is at the
// origin. `deck` carries the sacks and the passengers and tilts with the road.
export const DECK = Object.freeze({ y: 1.1, back: 2.45, front: -2.35, half: 1.2, bumper: -4.45, seat: 2, columns: Object.freeze([-1.55, -.52, .52, 1.55]), rows: Object.freeze([-.1, -.76]) });
/** Where sack n lies: two layers in two rows, then a third and a fourth layer at the back. */
export const LOAD = Object.freeze([...[0, 1].flatMap(layer => DECK.rows.flatMap(z => DECK.columns.map(x => [x, layer, z]))), ...DECK.columns.map(x => [x, 2, -.76]), [-1.03, 3, -.76], [1.03, 3, -.76]].map(([x, layer, z]) => Object.freeze([x, .06 + layer * LYING.height, z])));
export const LOADED = 16; // so many lie there already when the scene opens

export function createRiceTruck(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, matte } = kit, truck = addGroup(THREE, scene, 'Rice truck'), body = addGroup(THREE, truck, 'Truck body'), deck = addGroup(THREE, body, 'Truck deck', 0, DECK.y, 0), [part, ball, pipe] = shapesOf(THREE, kit)(body), blue = 0x2f8ad0, dark = 0x2a2e38, cream = 0xfff6e0, orange = 0xf0a83c, red = 0xe8643c, glass = 0xbfe4f4, mid = (DECK.back + DECK.front) / 2, long = DECK.back - DECK.front;
  part(dark, -1, .72, 0, 6.6, .22, 1.5); part(0xc8804a, mid, DECK.y - .08, 0, long, .16, DECK.half * 2); // frame and floor
  for (const s of [-1, 1]) { part(orange, mid, DECK.y + .11, s * (DECK.half + .03), long, .22, .08); part(red, mid, DECK.y + .35, s * (DECK.half + .03), long, .2, .08); for (let i = 0; i < 5; i++) part(0x8a4a28, DECK.front + .15 + i * (long - .3) / 4, DECK.y + .2, s * (DECK.half + .09), .12, .62, .06); for (let i = 0; i < 4; i++) { ball(cream, DECK.front + .72 + i * (long - .3) / 4, DECK.y + .11, s * (DECK.half + .075), .14, .07, .02); ball(0xffd24a, DECK.front + .72 + i * (long - .3) / 4, DECK.y + .35, s * (DECK.half + .075), .09, .07, .02); } }
  part(red, DECK.back + .04, DECK.y + .22, 0, .08, .46, DECK.half * 2 + .14); part(orange, DECK.front - .02, DECK.y + .62, 0, .1, 1.24, DECK.half * 2); for (const s of [-1, 1]) part(0xe8403c, DECK.back + .1, .84, s * .95, .06, .16, .26);
  // The cab: open windows, a big smile of a grille, a roof rack with a horn.
  part(blue, -3.42, 1.35, 0, 1.9, .95, 2.36); part(blue, -3, 2.95, 0, 1.24, .14, 2.3); part(cream, -3, 3.06, 0, 1.36, .1, 2.42); part(blue, -2.46, 2.35, 0, .12, 1.1, 2.3); for (const s of [-1, 1]) { part(blue, -3.6, 2.35, s * 1.1, .12, 1.1, .12); part(cream, -3.4, 1.55, s * 1.19, 1.5, .14, .04); part(dark, -2.85, 1.72, s * 1.2, .26, .06, .05); part(dark, -3.85, 2.2, s * 1.38, .06, .4, .24); }
  const pane = mesh(box, new THREE.MeshLambertMaterial({ color: glass, transparent: true, opacity: .35, depthWrite: false }), -3.66, 2.35, 0, .04, 1.05, 2.08, body); pane.name = 'Windscreen';
  part(0xe8ecf0, -4.42, .82, 0, .16, .26, 2.4); part(dark, -4.375, 1.28, 0, .04, .42, 1.2); for (let i = 0; i < 4; i++) part(0xe8ecf0, -4.4, 1.13 + i * .1, 0, .04, .04, 1.1); for (const s of [-1, 1]) { ball(cream, -4.38, 1.36, s * .88, .1, .2, .2); ball(0xfff2a8, -4.45, 1.36, s * .88, .06, .13, .13); }
  part(0x6a4a34, -2.8, 1.98, 0, .7, .14, 1.9); part(0x6a4a34, -2.56, 2.2, 0, .12, .5, 1.9); // seat
  const wheel = addGroup(THREE, body, 'Truck steering wheel', -3.42, 2.12, .5); wheel.rotation.z = .5; mesh(new THREE.TorusGeometry(.24, .03, 6, 18).rotateY(Math.PI / 2), matte(dark), 0, 0, 0, 1, 1, 1, wheel); mesh(box, matte(dark), 0, 0, 0, .03, .44, .04, wheel);
  const horn = addGroup(THREE, body, 'Brass horn', -3.2, 3.24, .5); mesh(new THREE.CylinderGeometry(.05, .22, .6, 14, 1, true).rotateZ(-Math.PI / 2), lambert(THREE, 0xffc83a, { side: THREE.DoubleSide, emissive: 0x3a2800 }), -.2, 0, 0, 1, 1, 1, horn); mesh(kit.round, matte(red), .2, 0, 0, .13, .11, .11, horn); pipe(dark, -3.05, 3.15, .5, .03, .03, .14);
  const flags = [0xff6a5a, 0xffd24a, 0x5ac88a].map(tint => lambert(THREE, tint, { side: THREE.DoubleSide })); for (let i = 0; i < 9; i++) mesh(shapeOf(THREE, [[-.12, 0, 0], [.12, 0, 0], [0, -.26, 0]]), flags[i % 3], DECK.front + .3 + i * (long - .6) / 8, DECK.y + .02, DECK.half + .13, 1, 1, 1, body); // bunting along the side
  const tyres = createInstances(THREE, truck, 'Truck wheels', new THREE.CylinderGeometry(.52, .52, .36, 12).rotateX(Math.PI / 2), matte(0x33363f), 6), hubs = createInstances(THREE, truck, 'Truck hubs', new THREE.CylinderGeometry(.26, .26, .38, 6).rotateX(Math.PI / 2), matte(0xffd24a), 6), axles = [[-3.35, 0], [1.05, 0], [2, 0]].flatMap(([x]) => [[x, -.98], [x, .98]]);

  const pile = createSackPile(THREE, deck, LOAD.length, 'Truck load'), driver = createCharacter(THREE, body, kit, 'trucker', { x: -2.92, z: .5, yaw: -Math.PI / 2 }); driver.object.scale.setScalar(.76);
  const cab = createPropSet(THREE, body, sound), aboard = createPropSet(THREE, deck, sound); let honking = 0;
  cab.prop('cab', 'Truck cab', [-3.3, 0], 0, { y: 2, radius: 1.35 }, 'honk', () => k => { honking = k; });
  aboard.prop('sacks', 'Rice load', [.9, -.6], 0, { y: 1.1, radius: .75 }, 'hops', () => k => { state.hop = k; });
  aboard.prop('dog', 'Truck dog', [-1.75, .72], -.35, { y: .5, radius: .55 }, 'woof', buildDog(THREE, kit));
  aboard.prop('chicks', 'Basket of chicks', [2, .72], 0, { y: .4, radius: .5 }, 'cluck', object => { // three chicks look out of a basket
    const weave = matte(0xc8904c), light = matte(0xe8b870); mesh(new THREE.CylinderGeometry(.42, .32, .4, 14, 1, true), lambert(THREE, 0xc8904c, { side: THREE.DoubleSide }), 0, .22, 0, 1, 1, .8, object); mesh(new THREE.CylinderGeometry(.33, .33, .04, 14), weave, 0, .04, 0, 1, 1, .8, object); mesh(new THREE.TorusGeometry(.42, .035, 6, 18).rotateX(Math.PI / 2), light, 0, .42, 0, 1, 1, .8, object); mesh(new THREE.TorusGeometry(.4, .03, 6, 18, Math.PI), light, 0, .42, 0, 1, 1.1, 1, object);
    const chicks = [-1, 0, 1].map(i => { const chick = addGroup(THREE, object, 'Chick', i * .2, .4, i ? .02 : .1), put = (tint, x, y, z, a, b = a, c = a) => mesh(kit.round, matte(tint), x, y, z, a, b, c, chick); put(0xffe05a, 0, 0, 0, .13, .13, .13); put(0xffe05a, 0, .17, .02, .11); put(0xff9a2e, 0, .16, .13, .035, .025, .05); for (const s of [-1, 1]) put(0x1a1a20, s * .05, .2, .1, .018); return { chick, i }; });
    return (k, t, phase) => { for (const { chick, i } of chicks) { chick.position.y = .4 + .02 * Math.sin(t * 2.4 + i * 2) + .3 * k * Math.max(0, Math.sin(phase - i)) ** 2; chick.rotation.y = .5 * Math.sin(t * .9 + i * 1.7); } };
  });
  aboard.prop('kite', 'Fish kite', [2.4, -1], 0, { y: 4.6, radius: 1.3 }, 'wings', object => { // flies behind the truck on a string
    const line = addGroup(THREE, object, 'Kite line'), fish = addGroup(THREE, line, 'Kite', 0, 5.4, 0), ply = tint => lambert(THREE, tint, { side: THREE.DoubleSide, emissive: 0x2a1408 }); mesh(box, matte(0xffffff), 0, 2.7, 0, .025, 5.4, .025, line);
    mesh(shapeOf(THREE, [[-1, .1, 0], [.1, .75, 0], [0, .1, .2], [-1, .1, 0], [0, .1, .2], [.1, -.6, 0], [.1, .75, 0], [.8, .1, 0], [0, .1, .2], [0, .1, .2], [.8, .1, 0], [.1, -.6, 0]]), ply(0xff7a3a), 0, 0, 0, 1, 1, 1, fish); mesh(shapeOf(THREE, [[.7, .1, .01], [1.4, .62, .01], [1.15, .1, .01], [.7, .1, .01], [1.15, .1, .01], [1.4, -.42, .01]]), ply(0xffd24a), 0, 0, 0, 1, 1, 1, fish); mesh(kit.round, matte(0xffffff), -.55, .2, .1, .13, .13, .05, fish); mesh(kit.round, matte(0x22222a), -.58, .2, .15, .06, .06, .03, fish);
    const tails = [0, 1, 2].map(i => { const tail = addGroup(THREE, fish, 'Kite tail', 1.15 + i * .34, .1, 0); mesh(shapeOf(THREE, [[0, .12, 0], [.3, 0, 0], [0, -.12, 0]]), ply([0x5ac88a, 0x4a9ae0, 0xff6a8a][i]), 0, 0, 0, 1, 1, 1, tail); return tail; });
    return (k, t, phase) => { line.rotation.set(-.2 + .05 * Math.sin(t * .7), 0, -.52 + .06 * Math.sin(t * .9) - .18 * k * Math.sin(phase * .4)); fish.rotation.set(.1, .15 * Math.sin(t * 1.1), .5 + .1 * Math.sin(t * 1.3) + .45 * k * Math.sin(phase * .5)); tails.forEach((tail, i) => { tail.position.y = .1 + .1 * Math.sin(t * 4 - i); }); };
  });
  let time = 0, before = 0, shaking = 0;
  const state = {
    object: truck, deck, driver, hop: 0, wave: 0, beat: 0, honk: 0, driven: 0, slope: 0, targets: [...cab.targets, ...aboard.targets],
    /** Sacks that are still on their way: a pose [x, y, z] on the deck instead of their place, null when they lie there. */
    flying: LOAD.map(() => null),
    /** How high the load hops at `x` (the passengers hop along). */
    hopAt: x => .34 * smooth(state.wave) * Math.max(0, Math.sin(state.beat - x * .9)) ** 2,
    update(dt) {
      time += dt; const speed = dt > 0 ? (state.driven - before) / dt : 0; before = state.driven; shaking += Math.max(-dt, Math.min(dt, Math.min(1, speed / 4) - shaking));
      const tilt = -Math.atan(state.slope); truck.rotation.z = tilt; truck.position.x = Math.sin(tilt) * 1.9; body.position.y = .012 * shaking * Math.sin(time * 9) + .05 * smooth(state.wave) * Math.sin(state.beat) ** 2;
      axles.forEach(([x, z], i) => { const roll = [0, 0, state.driven / .52 % TAU]; tyres.put(i, [x, .52, z], 1, roll); hubs.put(i, [x, .52, z], 1, roll); });
      LOAD.forEach(([x, y, z], i) => { const flying = state.flying[i]; pile.put(i, flying ?? [x, y + state.hopAt(x) + .3 * state.hop * Math.max(0, Math.sin(time * 6 - i * .5)) ** 2 * Number(y > .8), z], flying?.[3] ?? 0, .98); });
      cab.update(dt); aboard.update(dt); const blow = Math.max(honking, state.honk); horn.scale.setScalar(1 + .22 * blow * Math.sin(time * 9) ** 2); wheel.rotation.x = .1 * Math.sin(time * 1.1) * shaking;
      driver.travel.sit = 1; driver.travel.carry = .55 * (1 - blow); driver.travel.wave = blow; driver.update(dt); driver.object.position.y = 1.42;
    },
    reset() { cab.reset(); aboard.reset(); driver.reset(); time = before = shaking = honking = 0; Object.assign(state, { hop: 0, wave: 0, beat: 0, honk: 0, driven: 0, slope: 0 }); state.flying.fill(null); state.update(0); },
  };
  return state;
}
