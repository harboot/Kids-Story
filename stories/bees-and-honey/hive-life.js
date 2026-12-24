import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { createBee, footing } from './bee.js';
import { CARRIERS, COMBS, DOOR, PLACES, floorAt, hexLid, hexRing } from './hive.js';
import { TAU, arc, chance, createInstances, lambert, shapeOf } from './props.js';

// Everybody and everything in the hive that can be tapped, except the family on the bed
// comb: each a prop of a prop set (props.js).
export function addHiveLife(THREE, set, kit) {
  const { mesh, round, matte } = kit, wax = matte(0xe8ae58), shiny = lambert(THREE, 0xffa81e, { emissive: 0x6a3000 });
  const helper = (parent, i, size = .76) => createBee(THREE, parent, kit, { name: 'Worker bee', size, colors: { fur: [0xffcc48, 0xf8b838, 0xffd870][i % 3] } });

  // A room in the floor, full to the brim: bubbles rise and pop.
  set.prop('pool', 'Honey pool', PLACES.pool, .4, { y: .4, radius: 1.5 }, 'bubble', object => {
    mesh(hexRing(THREE, 1.5, .55, .14).rotateX(-Math.PI / 2), wax, 0, -.1, 0, 1, 1, 1, object); mesh(hexLid(THREE, 1.32, .02).rotateX(-Math.PI / 2), shiny, 0, .28, 0, 1, 1, 1, object);
    const rings = [0, 1].map(() => { const ring = mesh(new THREE.TorusGeometry(1, .035, 5, 24).rotateX(Math.PI / 2), matte(0xffd070), 0, .32, 0, .01, 1, .01, object); ring.name = 'Honey ripple'; return ring; });
    const bubbles = createInstances(THREE, object, 'Honey bubbles', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffc040, { emissive: 0x7a4000 }), 9);
    return (k, time) => {
      rings.forEach((ring, i) => { const u = (time * .35 + i / 2) % 1, s = .15 + .95 * u; ring.scale.set(s, 1 - .8 * u, s); });
      for (let i = 0; i < 9; i++) { const u = (time * (.3 + .1 * chance(i)) + i / 9) % 1, a = i * 2.4, r = .85 * chance(i + 20); bubbles.put(i, [Math.sin(a) * r, .28 + (.12 + 1.5 * k) * u, Math.cos(a) * r], Math.max(.001, (.1 + .16 * k) * Math.sin(Math.PI * u))); }
    };
  });

  // The nursery: three rooms, and in each a white baby bee that peeks out and wriggles.
  set.prop('babies', 'Baby bees', PLACES.babies, -.62, { y: 1.1, radius: 1.8 }, 'babies', object => {
    const room = hexRing(THREE, .95, 1.1, .12).rotateZ(Math.PI / 6), back = hexLid(THREE, .9).rotateZ(Math.PI / 6), white = matte(0xfff6e6), dark = matte(0x3b2630);
    const babies = [[-1.42, .82], [0, 1.64], [1.42, .82]].map(([x, y], i) => {
      mesh(room, wax, x, y, -.5, 1, 1, 1, object); mesh(back, matte(0x9a5c30), x, y, -.44, 1, 1, 1, object);
      const baby = addGroup(THREE, object, 'Baby bee', x, y, .1);
      for (let n = 0; n < 5; n++) { const a = -.5 + n * .55; mesh(round, white, Math.sin(a) * .3 * (n / 4), -.42 + .1 * n, -.32 + n * .09, .4 - .02 * n, .2, .3, baby); }
      const face = addGroup(THREE, baby, 'Baby bee face', 0, .16, .2); mesh(round, white, 0, 0, 0, .4, .36, .34, face);
      for (const s of [-1, 1]) { mesh(round, dark, s * .14, .02, .3, .05, .07, .035, face); mesh(round, matte(0xffb0b0), s * .23, -.09, .25, .06, .04, .04, face); }
      mesh(round, matte(0xd8707a), 0, -.1, .325, .045, .035, .025, face); mesh(new THREE.TorusGeometry(.06, .025, 5, 10, Math.PI * 1.4), white, 0, .38, 0, 1, 1, 1, face);
      return { baby, face, i };
    });
    return (k, time, phase) => { for (const { baby, face, i } of babies) { baby.position.z = .1 + .06 * Math.sin(time * 1.1 + i) + .34 * k; baby.rotation.z = .06 * Math.sin(time * .9 + i * 2) + .2 * k * Math.sin(phase * .9 + i); face.rotation.set(-.12 * k, .2 * Math.sin(time * .6 + i), .1 * Math.sin(time * 1.2 + i)); } };
  });

  // Three cups of pollen in every colour of the meadow.
  set.prop('pollen', 'Pollen cups', PLACES.pollen, .7, { y: .8, radius: 1.6 }, 'hops', object => {
    const cup = hexRing(THREE, .72, .8, .14).rotateX(-Math.PI / 2), spots = [[-.75, .3], [.75, .3], [0, -.95]];
    for (const [x, z] of spots) { mesh(cup, wax, x, -.05, z, 1, 1, 1, object); mesh(hexLid(THREE, .62).rotateX(-Math.PI / 2), matte(0x8a5228), x, .3, z, 1, 1, 1, object); }
    const COUNT = 30, balls = createInstances(THREE, object, 'Pollen balls', new THREE.IcosahedronGeometry(.2, 1), lambert(THREE, 0xffffff, { emissive: 0x1a1210 }), COUNT), tints = [0xffe03a, 0xff7ab0, 0xa884f0];
    for (let i = 0; i < COUNT; i++) balls.color(i, new THREE.Color(tints[i % 3]).lerp(new THREE.Color(0xffffff), .3 * chance(i)).getHex());
    return (k, time, phase) => { for (let i = 0; i < COUNT; i++) { const [x, z] = spots[i % 3], n = Math.floor(i / 3), a = n * 2.4, r = n < 6 ? .36 : .17; balls.put(i, [x + Math.sin(a) * r, (n < 6 ? .72 : .9) + .9 * k * Math.sin(phase * .55 + i * .8) ** 2, z + Math.cos(a) * r], 1, [phase * .2 * k + i, i, 0]); } };
  });

  // A tidy bee with a tiny broom.
  set.prop('sweeper', 'Sweeper bee', PLACES.sweeper, -2.2, { y: .7, radius: 1.1 }, 'sweep', object => {
    const bee = helper(object, 1, .8), broom = addGroup(THREE, object, 'Broom', .05, .5, .5);
    mesh(new THREE.CylinderGeometry(.035, .035, 1.3, 6).translate(0, .2, 0), matte(0xa06a3a), 0, 0, 0, 1, 1, 1, broom); mesh(new THREE.ConeGeometry(.22, .42, 8), matte(0xf4dc8a), 0, -.42, 0, 1, 1, .6, broom); mesh(new THREE.TorusGeometry(.1, .03, 5, 10).rotateX(Math.PI / 2), matte(0xe85a6a), 0, -.24, 0, 1, 1, .8, broom);
    const COUNT = 10, crumbs = createInstances(THREE, object, 'Wax crumbs', new THREE.IcosahedronGeometry(.07, 0), matte(0xffe2a0), COUNT);
    let before = 0;
    return (k, time) => {
      const stroke = Math.sin(time * 1.8), hop = Math.abs(Math.sin(time * 3)) * k;
      Object.assign(bee, { rear: .75, bow: .25 - .2 * k, roll: .08 * stroke, flap: k }); bee.object.position.y = footing(.8, .75) + .5 * hop; bee.update(Math.max(0, time - before)); before = time;
      broom.position.y = .5 + .5 * hop; broom.rotation.set(.35, 0, .4 * stroke);
      for (let i = 0; i < COUNT; i++) crumbs.put(i, [.5 * stroke + (chance(i) - .5) * .9, .06 + 1.3 * k * chance(i + 9) * Math.abs(Math.sin(time * 2 + i)), .8 + .5 * chance(i + 30)], .6 + .5 * chance(i + 50));
    };
  });

  // Two bees beat their wings at the door, so that fresh air blows in.
  set.prop('fanners', 'Fanning bees', PLACES.fanners, DOOR.side + Math.PI, { y: 1.2, radius: 2.4 }, 'breeze', object => {
    const bees = [-1, 1].map((s, i) => { const bee = helper(object, i, .92); bee.object.position.x = s * 1.7; bee.object.rotation.y = s * .35; return bee; });
    const COUNT = 16, air = createInstances(THREE, object, 'Petals on the wind', new THREE.CircleGeometry(.14, 6), lambert(THREE, 0xffffff, { side: THREE.DoubleSide, emissive: 0x3a2a30 }), COUNT);
    for (let i = 0; i < COUNT; i++) air.color(i, [0xffb0d0, 0xffffff, 0xc8b0ff][i % 3]);
    let before = 0;
    return (k, time) => {
      bees.forEach((bee, i) => { Object.assign(bee, { pitch: .22 - .5 * k, flap: .75 + .25 * k, look: .2 * Math.sin(time * .5 + i) }); bee.object.position.y = footing(.92) + .9 * k + .08 * k * Math.sin(time * 5 + i); bee.update(Math.max(0, time - before)); }); before = time;
      for (let i = 0; i < COUNT; i++) { const u = (time * .16 + i / COUNT) % 1; air.put(i, [(chance(i) - .5) * 3 + .5 * Math.sin(time + i), 3 + 1.4 * chance(i + 20) - 1.6 * u + .3 * Math.sin(time * 1.4 + i), -3 + 6.5 * u], Math.max(.001, Math.sin(Math.PI * u) * (.7 + .9 * k)), [time + i, i, time * .7]); }
    };
  });

  // A morning glory has grown round the door and looks in.
  const [dx, dy, dz] = DOOR.center, side = DOOR.side, right = [Math.cos(side), -Math.sin(side)];
  set.prop('door-flower', 'Morning glory', [dx - 3.3 * right[0] - Math.sin(side) * 1.6, dy + 1.9, dz - 3.3 * right[1] - Math.cos(side) * 1.6], side + Math.PI, { y: 0, radius: 1.7 }, 'bloom', object => {
    const vine = new THREE.CatmullRomCurve3([[2.2, -5, -1.2], [1.5, -3, -.5], [1.7, -1.2, -.6], [.8, .3, -.8], [0, 0, -.3]].map(p => new THREE.Vector3(...p)));
    mesh(new THREE.TubeGeometry(vine, 24, .09, 6), matte(0x5aa848), 0, 0, 0, 1, 1, 1, object);
    for (const [x, y, z, s] of [[1.7, -2.9, -.3, .6], [1.5, -1.3, -.3, .5], [1.2, .6, -.6, .55]]) mesh(round, matte(0x4f9a40), x, y, z, s, s * 1.1, .07, object);
    const bloom = addGroup(THREE, object, 'Trumpet flower', 0, 0, 0), profile = [[.06, -.5], [.14, -.1], [.3, .3], [.7, .62], [1.05, .7]].map(([x, y]) => new THREE.Vector2(x, y)), star = [];
    mesh(new THREE.LatheGeometry(profile, 15).rotateX(Math.PI / 2), lambert(THREE, 0x6a78f0, { side: THREE.DoubleSide, emissive: 0x1a1c50 }), 0, 0, 0, 1, 1, 1, bloom);
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, p = (r, turn, z) => [Math.sin(a + turn) * r, Math.cos(a + turn) * r, z]; star.push(p(.16, .5, .2), p(.16, -.5, .2), p(.98, 0, .74)); }
    mesh(shapeOf(THREE, star), lambert(THREE, 0xffffff, { side: THREE.DoubleSide, emissive: 0x505050 }), 0, 0, 0, 1, 1, 1, bloom); mesh(round, matte(0xffe06a), 0, 0, .25, .13, .13, .22, bloom);
    return (k, time, phase) => { const s = 1 + .03 * Math.sin(time * 1.2) + .28 * k; bloom.scale.set(s, s, 1 + .1 * k); bloom.rotation.set(.1 * Math.sin(time * .8) + .25 * k * Math.sin(phase * .5), .1 * Math.sin(time * .6), .2 * k * Math.sin(phase * .4)); };
  });

  // Builder bees hold hands in a chain between two combs, as real bees do when they build.
  const [a, b] = COMBS.sides, middle = (a + b) / 2, near = COMBS.distance * Math.cos((b - a) / 2);
  set.prop('builders', 'Builder bees', [Math.sin(middle) * near, 8.4, Math.cos(middle) * near], middle + Math.PI, { y: -1.2, radius: 2.6 }, 'swing', object => {
    const reach = COMBS.distance * Math.sin((b - a) / 2) - COMBS.half * .72, COUNT = 5;
    const at = i => { const u = (i / (COUNT - 1)) * 2 - 1; return [u * reach * .86, -1.9 * (1 - u * u), 0]; };
    const swing = addGroup(THREE, object, 'Bee chain'), rope = [-1.15, -1, -.6, -.2, .2, .6, 1, 1.15].map(u => new THREE.Vector3(u * reach, -1.9 * (1 - Math.min(1, u * u)) + .5, 0));
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rope), 28, .07, 6), matte(0xffd884), 0, 0, 0, 1, 1, 1, swing);
    const bees = Array.from({ length: COUNT }, (_, i) => { const bee = helper(swing, i, .66); bee.object.position.set(...at(i)); return bee; });
    let before = 0;
    return (k, time) => {
      swing.rotation.x = .07 * Math.sin(time * .9) + .4 * k * Math.sin(time * 1.9);
      bees.forEach((bee, i) => { Object.assign(bee, { rear: .95, cheer: .9, flap: .8 * k, roll: .08 * Math.sin(time + i) }); bee.update(Math.max(0, time - before)); }); before = time;
    };
  });

  // Three bees march round the hall with something good on their backs.
  set.prop('carriers', 'Carrier bees', [0, 0, 0], 0, { y: -9, radius: .1 }, 'march', object => {
    const bees = Array.from({ length: CARRIERS.count }, (_, i) => {
      const bee = helper(object, i, .84), load = addGroup(THREE, bee.tilt, 'Load', 0, .66, -.3), touch = mesh(new THREE.SphereGeometry(1.3, 7, 5), new THREE.MeshBasicMaterial({ visible: false }), 0, .2, 0, 1, 1, 1, bee.object); touch.name = 'Carrier touch area';
      if (i === 0) mesh(round, matte(0xff8ab4), 0, 0, 0, .34, .32, .34, load); else if (i === 1) { mesh(new THREE.CylinderGeometry(.3, .24, .4, 6), wax, 0, 0, 0, 1, 1, 1, load); mesh(round, shiny, 0, .2, 0, .25, .12, .25, load); } else for (const [x, y, z, tint] of [[-.16, 0, 0, 0xffe03a], [.16, 0, .05, 0xa884f0], [0, .24, 0, 0xffffff]]) mesh(round, matte(tint), x, y, z, .2, .2, .2, load);
      return { bee, load, i };
    });
    let walked = 0, before = 0;
    return (k, time, phase) => {
      const dt = Math.max(0, time - before); before = time; walked = time ? walked + dt * (.075 + .05 * k) : 0;
      for (const { bee, load, i } of bees) {
        const a = walked + i / CARRIERS.count * TAU + .5, r = CARRIERS.radius, x = Math.sin(a) * r, z = Math.cos(a) * r;
        bee.walk = .8; bee.object.position.set(x, floorAt(x, z) + footing(.84) + .7 * k * Math.sin(phase * .5 + i) ** 2, z); bee.object.rotation.y = a + Math.PI / 2; bee.flap = k; bee.update(dt);
        load.position.y = .66 + .03 * Math.sin(time * 5 + i); load.rotation.z = .08 * Math.sin(time * 3 + i);
      }
    };
  });

  // Honey drips from a comb into a wax bowl.
  set.prop('drip', 'Honey drip', PLACES.bowl, 0, { y: 1, radius: 2 }, 'drip', object => {
    mesh(new THREE.LatheGeometry([[.3, 0], [1.1, .25], [1.45, .8], [1.3, .85], [1, .4], [.01, .3]].map(([x, y]) => new THREE.Vector2(x, y)), 12), wax, 0, 0, 0, 1, 1, 1, object);
    const honey = mesh(new THREE.CylinderGeometry(1.22, 1, .3, 12), shiny, 0, .55, 0, 1, 1, 1, object), top = COMBS.top - COMBS.drop - PLACES.bowl[1]; honey.name = 'Bowl honey';
    const COUNT = 5, drops = createInstances(THREE, object, 'Honey drops', new THREE.IcosahedronGeometry(.24, 1).scale(1, 1.35, 1), shiny, COUNT), crown = createInstances(THREE, object, 'Honey splash', new THREE.IcosahedronGeometry(.13, 1), shiny, 8);
    return (k, time) => {
      for (let i = 0; i < COUNT; i++) { const u = (time * .22 + i / COUNT) % 1, fall = Math.max(0, (u - .45) / .55), extra = i ? smooth(k * 2) : 1; drops.put(i, [i ? (chance(i) - .5) * 1.2 : 0, top - (top - .6) * fall * fall, i ? (chance(i + 5) - .5) * 1.2 : 0], Math.max(.001, extra * smooth(u / .4) * (fall > .97 ? .001 : 1))); }
      honey.scale.set(1, 1 + .06 * Math.sin(time * 2) + .5 * k, 1);
      const u = (time * .8) % 1; for (let i = 0; i < 8; i++) { const w = i / 8 * TAU; crown.put(i, [Math.sin(w) * (.4 + .9 * u), .8 + arc(u, 1.5) * k, Math.cos(w) * (.4 + .9 * u)], Math.max(.001, k * (1 - u))); }
    };
  });
}
