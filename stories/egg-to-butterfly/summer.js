import { addGroup } from '../../core/geometry.js';
import { TAU, lambert } from './props.js';

// The apple tree in early summer: who and what can be tapped there in scene 7.
export const SUMMER = Object.freeze({ nest: [-9.7, 8.25, -4.65], basket: [6, 13.3, -8.6], kite: [10.6, 9.2, -5.8], lantern: [-10.6, 12.8, 9], cricket: [-1.7, 6.2, 0] });

export function addSummerLife(THREE, set, kit) {
  const { mesh, box, round, matte } = kit, eye = (parent, x, y, z, r) => { mesh(round, matte(0xffffff), x, y, z, r, r * 1.1, r * .6, parent); mesh(round, matte(0x241c28), x * .95, y, z + r * .42, r * .6, r * .78, r * .36, parent); mesh(round, matte(0xffffff), x * .8, y + r * .35, z + r * .72, r * .2, r * .22, r * .12, parent); };

  set.prop('nest', 'Nest', SUMMER.nest, 1.15, { y: .9, radius: 2 }, 'peep', object => {
    object.rotation.order = 'YXZ'; object.rotation.x = .42; // tipped toward the twig, so the chicks can be seen from below
    for (let i = 0; i < 3; i++) mesh(new THREE.TorusGeometry(1.25 + .12 * i, .24, 5, 14).rotateX(Math.PI / 2), matte(i % 2 ? 0xb88a58 : 0x9c7044), 0, .2 + .2 * i, 0, 1, 1, 1, object).rotation.y = i; mesh(new THREE.CylinderGeometry(1.3, .9, .4, 12), matte(0x7c5838), 0, .2, 0, 1, 1, 1, object);
    const chicks = [[-.62, .2, 0xffd85a], [.1, -.35, 0x8ad0f0], [.7, .25, 0xffa87a]].map(([x, z, tint], i) => { const chick = addGroup(THREE, object, 'Chick', x, 1.1, z), low = addGroup(THREE, chick, 'Chick beak', 0, .52, .5); mesh(round, matte(tint), 0, 0, 0, .5, .55, .48, chick); mesh(round, matte(tint), 0, .6, .04, .46, .43, .43, chick); for (const s of [-1, 1]) eye(chick, s * .2, .7, .38, .12); const beak = new THREE.ConeGeometry(.14, .34, 5).rotateX(Math.PI / 2); mesh(beak, matte(0xffb02e), 0, .58, .56, 1, .6, 1, chick); mesh(beak, matte(0xf09a1e), 0, 0, .04, .8, .5, .8, low); mesh(new THREE.ConeGeometry(.08, .32, 4), matte(tint), 0, 1.1, 0, 1, 1, 1, chick); return { chick, low, i }; });
    return (k, time, phase) => { for (const { chick, low, i } of chicks) { chick.position.y = 1.1 + .05 * Math.sin(time * 1.6 + i * 2) + .45 * k * Math.sin(phase * .6 + i) ** 2; chick.rotation.set(-.3 * k, .3 * Math.sin(time * .7 + i * 2), 0); low.rotation.x = .1 + .5 * k * Math.sin(phase * .9 + i) ** 2; } };
  });

  set.prop('basket', 'Apple basket', SUMMER.basket, .3, { y: -9.6, radius: 2.4 }, 'creak', object => {
    const hang = addGroup(THREE, object, 'Basket rope'); mesh(new THREE.CylinderGeometry(.08, .08, 8.2, 5), matte(0xf0d8a4), 0, -4.1, 0, 1, 1, 1, hang); mesh(new THREE.TorusGeometry(1.45, .1, 5, 18, Math.PI), matte(0xb07c48), 0, -9.7, 0, 1, 1.05, 1, hang); mesh(new THREE.CylinderGeometry(1.6, 1.25, 1.7, 14), matte(0xd0985a), 0, -10.5, 0, 1, 1, 1, hang); for (const y of [-9.75, -10.4, -11.1]) mesh(new THREE.TorusGeometry(1.62 - (y < -11 ? .28 : y < -10 ? .16 : 0), .1, 5, 18).rotateX(Math.PI / 2), matte(0xa87440), 0, y, 0, 1, 1, 1, hang);
    const apples = [[-.7, .3, 0xf0483c], [.6, .5, 0x9cd04c], [0, -.6, 0xf46a3c], [.75, -.45, 0xf0483c], [-.1, .2, 0xffc84a]].map(([x, z, tint], i) => { const apple = addGroup(THREE, hang, 'Basket apple', x, -9.5 + (i === 4 ? .5 : 0), z); mesh(round, matte(tint), 0, 0, 0, .56, .52, .56, apple); mesh(new THREE.CylinderGeometry(.04, .04, .3, 4), matte(0x6a4a30), 0, .6, 0, 1, 1, 1, apple); mesh(round, matte(0x6ab04a), .18, .66, 0, .2, .04, .1, apple); return { apple, y: apple.position.y, i }; });
    return (k, time, phase) => { hang.rotation.z = .035 * Math.sin(time * .8) + .12 * k * Math.sin(phase * .35); for (const { apple, y, i } of apples) apple.position.y = y + .75 * k * Math.sin(phase * .5 - i * .5) ** 2; };
  });

  set.prop('kite', 'Lost kite', SUMMER.kite, -.95, { y: 0, radius: 2.6 }, 'breeze', object => {
    const kite = addGroup(THREE, object, 'Lost kite body'), sail = (points, tint) => { const shape = new THREE.BufferGeometry(); shape.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3)); shape.computeVertexNormals(); mesh(shape, lambert(THREE, tint, { side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, kite); };
    sail([[0, 2.3, 0], [-1.5, .5, 0], [0, .5, .25]], 0xff7ab0); sail([[0, 2.3, 0], [0, .5, .25], [1.5, .5, 0]], 0xffd84a); sail([[-1.5, .5, 0], [0, -2.1, 0], [0, .5, .25]], 0x5ac4e8); sail([[1.5, .5, 0], [0, .5, .25], [0, -2.1, 0]], 0x8ad86a); for (const s of [-1, 1]) eye(kite, s * .42, .75, .2, .2); mesh(new THREE.TorusGeometry(.28, .05, 4, 12, Math.PI).rotateZ(Math.PI), matte(0x8a3a4a), 0, .25, .3, 1, 1, 1, kite);
    const bows = Array.from({ length: 4 }, (_, i) => { const bow = addGroup(THREE, kite, 'Kite bow', 0, -2.5 - i * .75, 0); for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(.2, .42, 4).rotateZ(s * Math.PI / 2), matte([0xff7ab0, 0xffd84a, 0x5ac4e8, 0x8ad86a][i]), s * .22, 0, 0, 1, 1, .4, bow); mesh(box, matte(0xf0e4cc), 0, .36, 0, .04, .74, .04, bow); return { bow, i }; });
    return (k, time, phase) => { kite.rotation.set(.06 * Math.sin(time * .9), 0, .25 + .06 * Math.sin(time * .7) + .3 * k * Math.sin(phase * .5)); kite.position.y = .7 * k * Math.sin(phase * .4) ** 2; for (const { bow, i } of bows) bow.position.x = (.08 + .22 * k) * (i + 1) * .5 * Math.sin(time * 1.6 - i * .8); };
  });

  // The paper lantern shines at night (`light(k)`).
  const glow = lambert(THREE, 0xffb45a, { emissive: 0x3a1c00 }), warm = new THREE.Color(0xc87420), cool = new THREE.Color(0x3a1c00);
  set.prop('lantern', 'Paper lantern', SUMMER.lantern, 2.3, { y: -5, radius: 2.4 }, 'ding', object => {
    const hang = addGroup(THREE, object, 'Lantern string'); mesh(new THREE.CylinderGeometry(.04, .04, 3.4, 5), matte(0xf0e4cc), 0, -1.7, 0, 1, 1, 1, hang); mesh(round, glow, 0, -5, 0, 1.6, 1.5, 1.6, hang); for (const y of [-4.2, -5, -5.8]) mesh(new THREE.TorusGeometry(1.62 * Math.sqrt(1 - ((y + 5) / 1.5) ** 2), .05, 4, 22).rotateX(Math.PI / 2), matte(0xe8743a), 0, y, 0, 1, 1, 1, hang); for (const y of [-3.5, -6.5]) mesh(new THREE.CylinderGeometry(.55, .55, .25, 12), matte(0x9c4a30), 0, y, 0, 1, 1, 1, hang); for (let i = 0; i < 5; i++) mesh(box, matte(0xffd84a), (i - 2) * .14, -7.2, 0, .06, 1.2, .06, hang); for (const s of [-1, 1]) mesh(round, matte(0x7a3420), s * .48, -4.9, 1.5, .14, .2, .08, hang); mesh(new THREE.TorusGeometry(.3, .05, 4, 12, Math.PI).rotateZ(Math.PI), matte(0x7a3420), 0, -5.2, 1.56, 1, 1, 1, hang);
    return (k, time, phase) => { hang.rotation.set(.03 * Math.sin(time * .6), 0, .04 * Math.sin(time * .8) + .22 * k * Math.sin(phase * .4)); };
  });

  set.prop('cricket', 'Cricket', SUMMER.cricket, .25, { y: .7, radius: 1 }, 'fiddle', object => {
    const body = addGroup(THREE, object, 'Cricket body', 0, .1, 0), green = matte(0x86c860), dark = matte(0x4c8a3c), arm = addGroup(THREE, body, 'Cricket bow arm', .26, .78, .12); mesh(round, green, 0, .55, 0, .26, .46, .24, body); mesh(round, matte(0xc4e88a), 0, .52, .1, .19, .38, .17, body); mesh(round, green, 0, 1.12, .04, .29, .27, .26, body); for (const s of [-1, 1]) { eye(body, s * .13, 1.17, .23, .085); mesh(new THREE.CylinderGeometry(.016, .016, .55, 4), dark, s * .2, 1.55, 0, 1, 1, 1, body).rotation.z = -s * .45; mesh(new THREE.CylinderGeometry(.045, .045, .7, 5), dark, s * .3, .36, -.08, 1, 1, 1, body).rotation.z = s * .5; mesh(round, dark, s * .2, .04, .12, .11, .05, .18, body); }
    mesh(round, matte(0xc8743a), -.22, .76, .3, .2, .13, .09, body); mesh(round, matte(0xc8743a), -.38, .72, .3, .15, .11, .08, body); mesh(box, matte(0x5a3424), 0, .84, .3, .34, .045, .05, body); mesh(box, matte(0xf4ecd8), -.16, .06, .3, .95, .03, .03, arm); mesh(round, green, 0, .03, .16, .07, .07, .16, arm);
    return (k, time, phase) => { body.rotation.set(0, .16 * Math.sin(time * .6), .05 * Math.sin(time * 1.2) + .14 * k * Math.sin(phase * .5)); body.position.y = .1 + .12 * k * Math.sin(phase * .5) ** 2; arm.position.x = .26 + (.05 + .13 * k) * Math.sin(time * 5); arm.rotation.z = -.12; };
  });
  return { light(k) { glow.emissive.copy(cool).lerp(warm, k); } };
}
