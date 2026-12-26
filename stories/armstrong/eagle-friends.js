import { addGroup } from '../../core/geometry.js';
import { createPropSet, lambert, shapesOf } from './props.js';
import { createPassenger } from './tin-goose.js';

// What can be tapped in the sky over the Sea of Tranquility: Michael circling in Columbia and a
// shooting star. Nothing has been set out on the ground yet (user, 2026-12-26).
export const EAGLE_PLACES = Object.freeze({ columbia: Object.freeze([-7, -10]), meteor: Object.freeze([-14, -30]) });

const GOLD = 0xffd23a, TIN = 0xd4dce4, DARK = 0x3a4048, BLUE = 0x2f6ac4;

export function createEagleFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh } = kit, own = shapesOf(THREE, kit), P = EAGLE_PLACES, set = createPropSet(THREE, scene, sound);
  set.prop('columbia', 'Columbia', P.columbia, 0, { y: 0, radius: 2 }, 'whoosh', object => {
    object.position.y = 8.6; const ship = addGroup(THREE, object, 'Columbia body'), { box, pipe, cone, ball } = own(ship); pipe(TIN, -.7, 0, 0, .7, .7, 1.5, 18).rotation.z = Math.PI / 2; cone(0xf4f6fa, .55, 0, 0, .7, 1, 18).rotation.z = -Math.PI / 2; cone(DARK, -1.7, 0, 0, .42, .5, 14).rotation.z = -Math.PI / 2; for (const s of [-1, 1]) box(BLUE, -.7, s * 1.05, 0, .5, .8, .05);
    mesh(new THREE.TorusGeometry(.34, .06, 8, 20), lambert(THREE, GOLD), -.6, 0, .71, 1, 1, 1, ship); mesh(new THREE.CircleGeometry(.32, 20), lambert(THREE, 0x1a2440), -.6, 0, .7, 1, 1, 1, ship);
    const michael = createPassenger(THREE, kit, ship, 'Michael', [-.6, .05, .76], 0, { skin: 0xf0c4a0, hair: 0x3a2418, top: 0xf4f6fa, bare: true }); michael.seat.scale.setScalar(1.05);
    return (k, t, phase) => { ship.position.set(2.5 * Math.sin(t * .22), .2 * Math.sin(t * .7), 0); ship.rotation.z = .08 * Math.sin(t * .5) + .3 * k * Math.sin(phase * .35); for (const { arm, s } of michael.arms) arm.rotation.z = s * (-1.3 + (s > 0 ? 1.2 * k + .3 * k * Math.sin(phase * .8) : 0)); };
  });
  set.prop('meteor', 'Shooting star', P.meteor, 0, { y: 0, radius: 2.6 }, 'comet', object => {
    object.position.y = 14; const flight = addGroup(THREE, object, 'Meteor body'); mesh(new THREE.IcosahedronGeometry(.5, 1), new THREE.MeshBasicMaterial({ color: 0xfff4c0 }), 0, 0, 0, 1, 1, 1, flight); for (let i = 1; i < 10; i++) mesh(new THREE.OctahedronGeometry(.45 - i * .04, 0), new THREE.MeshBasicMaterial({ color: i < 4 ? 0xffd060 : 0xff9a40 }), i * .55, i * .22, 0, 1, 1, 1, flight);
    return (k, t, phase) => { const u = (t * .09) % 1; flight.position.set(9 - 18 * u + 3 * k * Math.sin(phase * .25), 3 - 5 * u, 0); flight.scale.setScalar(.2 + Math.sin(u * Math.PI)); };
  });
  return { targets: set.targets, update: set.update, reset() { set.reset(); } };
}
