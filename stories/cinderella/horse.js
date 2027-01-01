import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { TAU, approach, createReaction, lambert } from './props.js';

/** A smooth body through rings of [place along `axis`, offset (y for 'z', z for 'y'), half width, half height]. */
export function loft(THREE, rows, axis, sides = 14) {
  const points = [], index = [];
  for (const [t, off, rx, ry] of rows) for (let i = 0; i < sides; i++) { const a = i / sides * TAU, x = Math.sin(a) * rx, v = Math.cos(a) * ry + off; if (axis === 'z') points.push(x, v, t); else points.push(x, t, v); }
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < sides; i++) { const p = j * sides + i, q = j * sides + (i + 1) % sides, tri = [p, q, p + sides, q, q + sides, p + sides]; index.push(...(axis === 'z' ? [tri[0], tri[2], tri[1], tri[3], tri[5], tri[4]] : tri)); }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); geometry.setIndex(index); geometry.computeVertexNormals();
  return geometry;
}

/** How high a rider's hips sit above the ground. */
export const SEAT = 1.5;

/** The palace horse is white in blue and gold; `COACH_HORSE` pulls the family's coach. */
const PALACE_HORSE = Object.freeze({ id: 'horse', name: 'Palace horse', coat: 0xf6f0e6, shade: 0xe0d6c8, mane: 0xd8b678, cloth: 0x4f74c4, saddled: true });
export const COACH_HORSE = Object.freeze({ name: 'Coach horse', coat: 0xa8683c, shade: 0x8a5230, mane: 0x3f2a22, cloth: 0x8a3a4a, saddled: false });

/**
 * A horse, by default the white one of the palace, that faces +z. A scene sets `horse.walk` (a trot),
 * `horse.bow` (one knee down), `horse.low` (the neck down, out of the way of a trumpet) and
 * `horse.look` (-1..1). Riders are children of `saddle`,
 * whose origin is the seat.
 */
export function createHorse(THREE, scene, kit, { x = 0, z = 0, yaw = 0, sound = () => {}, ...own } = {}) {
  const design = { ...PALACE_HORSE, ...own }, { mesh, round, box, matte } = kit, object = addGroup(THREE, scene, design.name, x, 0, z, yaw), body = addGroup(THREE, object, 'Horse body', 0, 1.05, -.45);
  const coat = matte(design.coat), shade = matte(design.shade), mane = matte(design.mane), hoof = matte(0x5a4a44), blue = matte(design.cloth), gold = lambert(THREE, 0xf0c444, { emissive: 0x2a1a00 }), leather = matte(0x8a5236), black = matte(0x2a2430), pink = matte(0xe8b0a4);
  const skin = tint => new THREE.MeshLambertMaterial({ color: tint }), hide = skin(design.coat), dusk = skin(design.shade), hair = skin(design.mane), { lay } = { lay: (rows, axis, parent, material, at = [0, 0, 0]) => mesh(loft(THREE, rows, axis), material, ...at, 1, 1, 1, parent) };
  // Rump, belly, chest: one smooth barrel.
  lay([[-.48, .2, .05, .07], [-.43, .17, .2, .24], [-.28, .13, .32, .36], [-.05, .11, .365, .4], [.2, .06, .345, .375], [.5, .03, .35, .385], [.78, .09, .34, .39], [1, .14, .29, .36], [1.14, .17, .19, .25], [1.2, .18, .05, .07]], 'z', body, hide);
  // A cloth with a golden hem, and the saddle; or the strap of a harness.
  if (!design.saddled) mesh(new THREE.TorusGeometry(.42, .035, 5, 18), leather, 0, .1, .62, 1, 1.02, 1, body);
  else { mesh(new THREE.CylinderGeometry(.42, .42, .74, 16, 1, true, -Math.PI * .62, Math.PI * 1.24).rotateX(Math.PI / 2).rotateZ(Math.PI), lambert(THREE, design.cloth, { side: THREE.DoubleSide }), 0, .1, .45, 1, 1.02, 1, body);
  for (const s of [-1, 1]) { mesh(box, gold, s * .4, -.03, .45, .03, .05, .76, body).rotation.z = s * -.3; mesh(round, gold, s * .425, .1, .45, .02, .09, .09, body); mesh(box, leather, s * .41, .02, .52, .03, .5, .05, body); mesh(box, gold, s * .42, -.25, .54, .06, .03, .14, body); }
  mesh(round, leather, 0, .5, .42, .22, .08, .28, body); mesh(round, leather, 0, .57, .16, .2, .1, .07, body); mesh(round, leather, 0, .57, .67, .1, .09, .06, body); }
  const saddle = addGroup(THREE, body, 'Saddle', 0, SEAT - 1.05 + .09, .4);
  const neck = addGroup(THREE, body, 'Horse neck', 0, .3, 1); lay([[-.2, -.06, .2, .3], [.05, -.02, .17, .25], [.3, .05, .135, .19], [.55, .1, .115, .15], [.74, .12, .105, .14], [.82, .12, .03, .04]], 'y', neck, hide);
  // The mane falls to one side in locks.
  for (let i = 0; i < 9; i++) { const u = i / 8, lock = mesh(round, i % 2 ? mane : hair, .075 - .03 * u, .02 + .78 * u - .08, -.2 + .15 * u, .045, .15 - .04 * u, .07, neck); lock.rotation.set(.25, 0, .42); mesh(round, hair, 0, .03 + .76 * u, -.22 + .2 * u, .035, .075, .06, neck); }
  const head = addGroup(THREE, neck, 'Horse head', 0, .72, .1); lay([[-.15, .03, .05, .07], [-.07, .035, .12, .15], [.05, .015, .125, .155], [.18, -.03, .1, .128], [.32, -.075, .076, .095], [.42, -.09, .08, .088], [.49, -.092, .058, .06], [.515, -.092, .01, .01]], 'z', head, hide); mesh(round, pink, 0, -.095, .485, .06, .055, .035, head); mesh(box, matte(0xb88478), 0, -.135, .47, .07, .006, .05, head);
  for (const s of [-1, 1]) {
    mesh(round, black, s * .112, .045, .11, .024, .036, .034, head); mesh(round, matte(0xffffff), s * .131, .06, .125, .009, .01, .01, head); mesh(box, mane, s * .122, .085, .11, .02, .012, .075, head).rotation.x = .2; mesh(round, matte(0x7a5650), s * .038, -.075, .515, .014, .014, .009, head);
    const ear = mesh(new THREE.ConeGeometry(.045, .17, 6), coat, s * .07, .225, -.04, 1, 1, .7, head); ear.rotation.z = -s * .18; mesh(new THREE.ConeGeometry(.026, .11, 5), pink, s * .071, .22, -.02, 1, 1, .6, head).rotation.z = -s * .18; mesh(box, blue, s * .118, -.01, .16, .012, .022, .34, head).rotation.x = .28;
  }
  mesh(new THREE.TorusGeometry(.094, .014, 5, 16), blue, 0, -.075, .32, 1, 1.1, 1, head); mesh(round, mane, 0, .17, .08, .06, .07, .11, head); mesh(new THREE.ConeGeometry(.045, .34, 6), blue, 0, .38, 0, 1, 1, 1, head); mesh(round, gold, 0, .22, 0, .05, .04, .05, head);
  for (let i = 0; i < 9; i++) { const a = (i - 4) * .33; mesh(round, gold, Math.sin(a) * .3, .16 - Math.cos(a) * .12, 1.16 - Math.abs(a) * .12, .035, .035, .03, body); } // little breast bells
  const tail = addGroup(THREE, body, 'Horse tail', 0, .26, -.44); lay([[-.86, .02, .01, .01], [-.7, -.02, .06, .055], [-.45, -.07, .095, .09], [-.2, -.07, .085, .08], [-.02, -.03, .05, .05], [.05, .02, .02, .02]], 'y', tail, hair); for (const [x, y, z] of [[.04, -.34, -.12], [-.05, -.42, -.1], [.01, -.5, -.02]]) mesh(round, mane, x, y, z, .04, .24, .035, tail);
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([s, f]) => {
    const leg = addGroup(THREE, body, 'Horse leg', s * .2, -.1, f > 0 ? .92 : -.06); lay(f > 0 ? [[-.5, 0, .058, .062], [-.4, 0, .07, .075], [-.2, 0, .1, .115], [0, 0, .12, .15], [.12, 0, .05, .06]] : [[-.5, -.03, .058, .065], [-.4, -.02, .07, .085], [-.18, .02, .115, .17], [.02, .03, .14, .22], [.16, .02, .05, .09]], 'y', leg, hide);
    const shin = addGroup(THREE, leg, 'Horse shin', 0, -.48, 0); lay([[-.36, 0, .056, .06], [-.3, 0, .046, .048], [-.15, 0, .043, .046], [-.04, .005, .06, .064], [.05, 0, .05, .054]], 'y', shin, hide, [0, 0, f > 0 ? 0 : -.03]); mesh(new THREE.CylinderGeometry(.065, .09, .13, 8), hoof, 0, -.405, .01, 1, 1, 1, shin); mesh(round, dusk, 0, -.33, -.015, .08, .055, .085, shin);
    return { leg, shin, s, f, offset: (s * f > 0 ? 0 : Math.PI) };
  });
  const react = createReaction(v => sound(v ? 'snort' : 'neigh'), { variations: 2 });
  let time = 0, phase = 0, stamp = 0, look = 0;
  const horse = {
    id: design.id, object, body, saddle, walk: 0, bow: 0, low: 0, look: 0, hit: createHitBox(THREE, object, { y: 1, radius: .95, name: `${design.name} hit area` }), onTap: react.onTap,
    update(dt) {
      const step = dt > 0 ? dt : 0, amount = react.step(step), toss = react.variation === 1 ? 0 : amount, paw = react.variation === 1 ? amount : 0, { walk, bow } = horse;
      time += step; phase = (phase + step * 8.5 * walk) % TAU; stamp += step * 6; look = approach(look, horse.look, 1.6 * step);
      body.position.y = 1.05 + .05 * walk * Math.abs(Math.sin(phase)); body.rotation.x = .3 * bow - .07 * toss + .02 * walk * Math.sin(phase * 2);
      for (const { leg, shin, s, f, offset } of legs) {
        const swing = Math.sin(phase + offset), scrape = f > 0 && s > 0 ? paw * (.5 + .5 * Math.sin(stamp)) : 0;
        leg.rotation.x = .5 * walk * swing - bow * (f > 0 ? (s > 0 ? 1.35 : .85) : .3) - .55 * scrape;
        shin.rotation.x = .75 * walk * Math.max(0, -Math.cos(phase + offset)) + bow * (f > 0 ? (s > 0 ? 1.75 : 1) : 0) + .9 * scrape;
      }
      neck.rotation.x = .42 + .5 * bow + .45 * horse.low - .3 * toss + .03 * Math.sin(time * 1.1) + .05 * walk * Math.sin(phase * 2); neck.rotation.y = .4 * look; head.rotation.x = .12 + .25 * bow - .15 * toss * Math.sin(stamp); head.rotation.y = .2 * look + .16 * toss * Math.sin(stamp);
      tail.rotation.x = .3 + .35 * walk + .2 * amount; tail.rotation.z = .16 * Math.sin(time * 1.7) + .35 * amount * Math.sin(stamp);
    },
    reset() { react.reset(); time = phase = stamp = look = 0; horse.walk = horse.bow = horse.low = horse.look = 0; horse.update(0); },
  };
  horse.update(0);
  return horse;
}

/** Sits `rider` (a person of people.js; use the pose `ride`) with the hips at the origin of `seat`: `horse.saddle` or a coach seat. */
export function mount(THREE, seat, rider, yaw = 0) {
  rider.object.updateWorldMatrix(true, true);
  const hips = rider.joint('hips').getWorldPosition(new THREE.Vector3()).y - rider.object.getWorldPosition(new THREE.Vector3()).y;
  seat.add(rider.object); rider.object.position.set(0, -hips, 0); rider.object.rotation.set(0, yaw, 0);
}
