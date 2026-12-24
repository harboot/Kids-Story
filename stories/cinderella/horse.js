import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { TAU, approach, createReaction, lambert } from './props.js';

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
  mesh(round, coat, 0, .1, .02, .37, .4, .5, body); mesh(round, coat, 0, .09, .5, .34, .36, .5, body); mesh(round, coat, 0, .14, .86, .31, .37, .34, body); mesh(round, shade, 0, -.12, .45, .28, .2, .55, body);
  // A cloth with a golden hem, and the saddle; or the strap of a harness.
  if (!design.saddled) mesh(new THREE.TorusGeometry(.42, .035, 5, 18), leather, 0, .1, .62, 1, 1.02, 1, body);
  else { mesh(new THREE.CylinderGeometry(.42, .42, .74, 16, 1, true, -Math.PI * .62, Math.PI * 1.24).rotateX(Math.PI / 2).rotateZ(Math.PI), lambert(THREE, design.cloth, { side: THREE.DoubleSide }), 0, .1, .45, 1, 1.02, 1, body);
  for (const s of [-1, 1]) { mesh(box, gold, s * .4, -.03, .45, .03, .05, .76, body).rotation.z = s * -.3; mesh(round, gold, s * .425, .1, .45, .02, .09, .09, body); mesh(box, leather, s * .41, .02, .52, .03, .5, .05, body); mesh(box, gold, s * .42, -.25, .54, .06, .03, .14, body); }
  mesh(round, leather, 0, .5, .42, .22, .08, .28, body); mesh(round, leather, 0, .57, .16, .2, .1, .07, body); mesh(round, leather, 0, .57, .67, .1, .09, .06, body); }
  const saddle = addGroup(THREE, body, 'Saddle', 0, SEAT - 1.05 + .09, .4);
  const neck = addGroup(THREE, body, 'Horse neck', 0, .3, 1); mesh(new THREE.CylinderGeometry(.16, .28, .78, 10), coat, 0, .3, .06, .85, 1, 1, neck); for (let i = 0; i < 7; i++) mesh(round, mane, i % 2 ? .035 : -.035, .02 + i * .11, -.17 + i * .012, .06, .1, .09, neck);
  const head = addGroup(THREE, neck, 'Horse head', 0, .72, .1); mesh(round, coat, 0, 0, .04, .16, .18, .22, head); mesh(new THREE.CylinderGeometry(.095, .14, .36, 10).rotateX(Math.PI / 2), coat, 0, -.05, .26, 1, 1.05, 1, head); mesh(round, pink, 0, -.06, .44, .095, .09, .07, head);
  for (const s of [-1, 1]) { mesh(round, black, s * .13, .05, .13, .035, .045, .035, head); mesh(round, matte(0xffffff), s * .15, .065, .15, .012, .012, .012, head); mesh(round, black, s * .045, -.045, .5, .018, .014, .012, head); mesh(new THREE.ConeGeometry(.05, .17, 5), coat, s * .085, .22, -.03, 1, 1, .7, head); mesh(box, blue, s * .145, -.02, .17, .012, .025, .36, head); }
  mesh(new THREE.TorusGeometry(.125, .016, 5, 14), blue, 0, -.05, .33, 1, 1.05, 1, head); mesh(round, mane, 0, .17, .08, .06, .07, .11, head); mesh(new THREE.ConeGeometry(.045, .34, 6), blue, 0, .38, 0, 1, 1, 1, head); mesh(round, gold, 0, .22, 0, .05, .04, .05, head);
  for (let i = 0; i < 9; i++) { const a = (i - 4) * .33; mesh(round, gold, Math.sin(a) * .3, .16 - Math.cos(a) * .12, 1.16 - Math.abs(a) * .12, .035, .035, .03, body); } // little breast bells
  const tail = addGroup(THREE, body, 'Horse tail', 0, .26, -.44); for (let i = 0; i < 5; i++) mesh(round, mane, 0, -.06 - i * .15, -.05 - .04 * Math.sin(i), .075 + .012 * (i % 3), .12, .075, tail);
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([s, f]) => {
    const leg = addGroup(THREE, body, 'Horse leg', s * .2, -.1, f > 0 ? .92 : -.06); mesh(new THREE.CylinderGeometry(.12, .075, .5, 8), coat, 0, -.24, 0, 1, 1, 1, leg);
    const shin = addGroup(THREE, leg, 'Horse shin', 0, -.48, 0); mesh(new THREE.CylinderGeometry(.07, .055, .36, 8), coat, 0, -.17, 0, 1, 1, 1, shin); mesh(new THREE.CylinderGeometry(.065, .09, .13, 8), hoof, 0, -.405, .01, 1, 1, 1, shin); mesh(round, shade, 0, -.32, -.02, .085, .06, .085, shin);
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
