import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { groundAt } from './garden.js';
import { TAU, chance, createInstances, lambert } from './props.js';

// A sunny noon in the garden: a picnic with giant food, a ball, a sprinkler, a dragonfly
// and a hummingbird. Spots are in the garden's own space; KEEP keeps the grass away.
export const PICNIC = Object.freeze({ blanket: Object.freeze([17, -14]), ball: Object.freeze([12.6, .9]), sprinkler: Object.freeze([-3.5, 14]) });
export const KEEP = Object.freeze([[...PICNIC.blanket, 7.2], [...PICNIC.ball, 2.1], [...PICNIC.sprinkler, 2.4]]);

export function addPicnic(THREE, set, kit) {
  const { mesh, box, round, matte } = kit, on = ([x, z]) => [x, groundAt(x, z), z], tube = (points, r, tint, parent) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), 14, r, 6), matte(tint), 0, 0, 0, 1, 1, 1, parent);
  const eyesOf = (parent, x, y, z, size) => { for (const s of [-1, 1]) { mesh(round, matte(0xffffff), s * x, y, z, size, size * 1.2, size * .6, parent); mesh(round, matte(0x241c28), s * x * .95, y, z + size * .42, size * .6, size * .8, size * .34, parent); mesh(round, matte(0xffffff), s * x * .8, y + size * .35, z + size * .72, size * .2, size * .22, size * .12, parent); } };

  set.prop('picnic', 'Picnic', on(PICNIC.blanket), -.5, { y: 2.6, radius: 4 }, 'picnic', object => {
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) mesh(box, matte((i + j) % 2 ? 0xffffff : 0xf0606a), (i - 2.5) * 1.7, .3, (j - 2.5) * 1.7, 1.7, .16, 1.7, object);
    const basket = addGroup(THREE, object, 'Basket', -1.6, .4, -1), lid = addGroup(THREE, basket, 'Basket lid', 0, 3, -1.3);
    mesh(new THREE.CylinderGeometry(2.1, 1.7, 3, 4).rotateY(Math.PI / 4), matte(0xd8a05a), 0, 1.5, 0, 1.25, 1, .9, basket); for (const y of [.7, 1.5, 2.3]) mesh(new THREE.CylinderGeometry(1.86 + y * .13, 1.82 + y * .13, .24, 4).rotateY(Math.PI / 4), matte(0xb87c3c), 0, y, 0, 1.25, 1, .9, basket);
    tube([[-1.9, 2.8, 0], [-1.3, 4.8, 0], [0, 5.5, 0], [1.3, 4.8, 0], [1.9, 2.8, 0]], .16, 0xb87c3c, basket); mesh(box, matte(0xe8b870), 0, .1, 1.3, 3.7, .2, 2.7, lid);
    const apple = addGroup(THREE, object, 'Apple', 2.3, .38, .6); mesh(new THREE.SphereGeometry(1.25, 16, 12), matte(0xe8443c), 0, 1.15, 0, 1, .92, 1, apple); mesh(round, matte(0xff8a7a), -.5, 1.6, .85, .22, .34, .2, apple); tube([[0, 2.1, 0], [.05, 2.5, 0], [.2, 2.8, 0]], .07, 0x7a5234, apple); mesh(round, matte(0x6cc04a), .55, 2.6, 0, .42, .06, .2, apple);
    const cup = addGroup(THREE, object, 'Cup', .4, .38, 3); mesh(new THREE.CylinderGeometry(.85, .6, 1.3, 14), matte(0x7ac8f0), 0, .65, 0, 1, 1, 1, cup); mesh(new THREE.CylinderGeometry(.74, .74, .06, 14), matte(0xffb84a), 0, 1.3, 0, 1, 1, 1, cup); mesh(new THREE.TorusGeometry(.4, .1, 6, 12), matte(0x7ac8f0), .95, .7, 0, 1, 1, 1, cup);
    return (k, time, phase) => { lid.rotation.x = -.75 * k * (.8 + .2 * Math.sin(phase * .7)); apple.position.y = .38 + .9 * k * Math.sin(phase * .5) ** 2; apple.rotation.z = .1 * Math.sin(time * .5) * (1 - k) + .16 * k * Math.sin(phase * .5); cup.rotation.z = .14 * k * Math.sin(phase * .8); };
  });

  set.prop('ball', 'Ball', on(PICNIC.ball), 0, { y: 1.6, radius: 1.8 }, 'boing', object => {
    const ball = addGroup(THREE, object, 'Beach ball', 0, 1.55, 0), tints = [0xff5a5a, 0xffffff, 0x5ab4ff, 0xffffff, 0xffd24a, 0xffffff];
    tints.forEach((tint, i) => mesh(new THREE.SphereGeometry(1.6, 5, 14, i / 6 * TAU, TAU / 6), matte(tint), 0, 0, 0, 1, 1, 1, ball)); ball.rotation.z = .5;
    return (k, time, phase) => { ball.position.y = 1.55 + 2 * k * Math.sin(phase * .55) ** 2; ball.rotation.y = .2 * Math.sin(time * .4) + 1.4 * k * Math.sin(phase * .3); };
  });

  set.prop('sprinkler', 'Sprinkler', on(PICNIC.sprinkler), 0, { y: 2.6, radius: 2 }, 'sprinkle', object => {
    mesh(new THREE.CylinderGeometry(1, 1.4, .5, 12), matte(0x4a9ad8), 0, .25, 0, 1, 1, 1, object); mesh(new THREE.CylinderGeometry(.24, .3, 3.6, 8), matte(0xd8dce4), 0, 2.1, 0, 1, 1, 1, object);
    const top = addGroup(THREE, object, 'Sprinkler top', 0, 4, 0); mesh(round, matte(0xffa83a), 0, 0, 0, .5, .4, .5, top); mesh(box, matte(0xffa83a), 0, .12, 0, 2.4, .26, .3, top);
    const count = 80, drops = createInstances(THREE, object, 'Sprinkler drops', new THREE.IcosahedronGeometry(.11, 0), new THREE.MeshLambertMaterial({ color: 0xc0ecff, emissive: 0x3a7a9a }), count);
    let turn = 0, before = 0;
    return (k, time) => {
      turn = time ? turn + Math.max(0, time - before) * (.7 + 1.6 * k) : 0; before = time; top.rotation.y = turn;
      for (let i = 0; i < count; i++) { const u = (time * .55 + i / count * 5) % 1, a = turn + (i % 2) * Math.PI + Math.PI / 2 - u * .7 + .12 * chance(i), r = 1.2 + (3.4 + 1.6 * k) * u; drops.put(i, [Math.sin(a) * r, 4.1 + (2.6 + 1.6 * k) * u - (6.6 + 1.6 * k) * u * u, Math.cos(a) * r], .6 + .6 * k); }
    };
  });

  const glass = lambert(THREE, 0xd8f4ff, { side: THREE.DoubleSide, emissive: 0x3a5a6a });
  set.prop('dragonfly', 'Dragonfly', [6.4, 4.9, 6.6], 2.4, { y: 0, radius: 1.2 }, 'whirr', object => {
    object.scale.setScalar(.88);
    const fly = addGroup(THREE, object, 'Dragonfly body'), blue = matte(0x3ab0c8), deep = matte(0x2a7aa8);
    mesh(round, blue, 0, 0, .1, .2, .2, .32, fly); mesh(round, blue, 0, .05, .5, .24, .21, .2, fly); eyesOf(fly, .13, .1, .62, .1);
    for (let i = 0; i < 6; i++) mesh(round, i % 2 ? blue : deep, 0, 0, -.32 - i * .22, .1 - i * .006, .1 - i * .006, .14, fly);
    const wings = [-1, 1].flatMap(s => [.22, -.08].map((z, n) => { const wing = addGroup(THREE, fly, 'Dragonfly wing', s * .12, .15, z); mesh(round, glass, s * .62, 0, n ? -.1 : .08, .6, .014, .16, wing); return { wing, s, n }; }));
    return (k, time, phase) => { fly.position.set(.8 * Math.sin(time * .5), .4 * Math.sin(time * .9) + .7 * k * Math.sin(phase * .5) ** 2, .6 * Math.sin(time * .37)); fly.rotation.set(.1 * Math.sin(time * .9), .35 * Math.sin(time * .5 + 1), .5 * k * Math.sin(phase * .6)); for (const { wing, s, n } of wings) wing.rotation.z = s * (.1 + .28 * Math.sin(time * 20 + n * Math.PI)); };
  });

  set.prop('hummingbird', 'Hummingbird', [8.9, 6.1, -3.2], -2.95, { y: 0, radius: 1.3 }, 'whirr', object => {
    const bird = addGroup(THREE, object, 'Hummingbird body'), green = matte(0x3ab884), dark = matte(0x2a8a6c), tail = addGroup(THREE, bird, 'Hummingbird tail', 0, -.3, -.42);
    mesh(round, green, 0, 0, -.05, .38, .42, .52, bird).rotation.x = -.5; mesh(round, matte(0xfff4e4), 0, -.1, .1, .3, .32, .42, bird).rotation.x = -.5; mesh(round, matte(0xf0507a), 0, .22, .36, .24, .18, .2, bird); mesh(round, green, 0, .45, .38, .3, .28, .3, bird); eyesOf(bird, .16, .5, .6, .085);
    mesh(new THREE.ConeGeometry(.05, .75, 6).rotateX(Math.PI / 2), matte(0x3a3a44), 0, .42, 1, 1, 1, 1, bird); for (const s of [-1, 0, 1]) mesh(round, dark, s * .11, -.16, -.2, .08, .04, .36, tail).rotation.set(-.6, s * .3, 0);
    const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Hummingbird wing', s * .3, .16, -.02); mesh(round, dark, s * .46, 0, -.1, .5, .03, .2, wing); mesh(round, green, s * .28, .02, -.04, .3, .035, .16, wing); return { wing, s }; });
    return (k, time, phase) => { bird.position.set(.35 * Math.sin(time * .7), .25 * Math.sin(time * 1.3) + .6 * k * Math.sin(phase * .5) ** 2, .3 * Math.sin(time * .5) - .5 * k); bird.rotation.set(.08 * Math.sin(time), .2 * Math.sin(time * .6), .35 * k * Math.sin(phase * .6)); tail.rotation.x = .15 * Math.sin(time * 1.4) - .3 * smooth(k); for (const { wing, s } of wings) wing.rotation.z = s * (.2 + .32 * Math.sin(time * 20)); };
  });
}
