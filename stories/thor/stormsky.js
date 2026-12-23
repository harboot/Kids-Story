import { addGroup } from '../../core/geometry.js';
import { hash2 } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, ease, lambert } from './props.js';

// High above the world, in a storm. The chariot stays where it is and the sky flies past it:
// clouds, mountain tops and rain stream against `heading`. Things that keep up with the
// chariot can be tapped.
export const STORM = Object.freeze({
  heading: 1, cloud: Object.freeze([-5, 2.7, -4.4]), wind: Object.freeze([5.4, 2.6, -4.6]), ravens: Object.freeze([-3.1, 2.3, -2.2]), serpent: Object.freeze([4.4, -9.4]), island: Object.freeze([-7.6, -8.4]), moon: Object.freeze([-7, 13.5, -30]),
});
const HALF = 62;

export function createStormSky(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, round, box, matte } = kit, along = [Math.sin(STORM.heading), Math.cos(STORM.heading)], across = [Math.cos(STORM.heading), -Math.sin(STORM.heading)];
  const puff = new THREE.IcosahedronGeometry(1, 1), gold = lambert(THREE, 0xe8b23c, { emissive: 0x2a1a00 }), white = lambert(THREE, 0xf4f2fa, { emissive: 0x50506a }), grey = lambert(THREE, 0x8088a8, { emissive: 0x262a40 }), dark = matte(0x2a2838), leaf = matte(0x5a9a68), wood = matte(0x7a5232);
  const at = (l, d, y) => [along[0] * l + across[0] * d, y, along[1] * l + across[1] * d], wrap = l => ((l + HALF) % (2 * HALF) + 2 * HALF) % (2 * HALF) - HALF;
  // [name, material, clouds, nearest and farthest lane, lowest, height range, size, share of the speed]
  const lanes = [
    ['Flying clouds', white, 15, 17, 44, 0, 14, 1.25, .55], ['Flying storm clouds', grey, 13, 15, 40, 3, 13, 1.3, .7],
    ['Low clouds', white, 26, -22, 36, -7, 1.6, 1.5, 1], ['Low storm clouds', grey, 22, -24, 38, -7.6, 1.4, 1.6, .9],
  ].map(([name, material, count, near, far, low, high, size, share], row) => {
    const list = Array.from({ length: count }, (_, i) => ({ l: -HALF + 2 * HALF * (i + .6 * hash2(i, row)) / count, d: near + (far - near) * hash2(i, row + 7), y: low + high * hash2(i, row + 13), s: size * (.8 + .7 * hash2(i, row + 21)) }));
    return { list, share, set: createInstances(THREE, scene, name, puff, material, count * 5) };
  });
  const SHAPE = [[-2.4, -.1, .1, 1], [-1.2, .3, -.3, 1.5], [.2, .7, .2, 1.9], [1.5, .3, -.2, 1.5], [2.6, -.1, .2, 1]];
  // Mountain tops that stick out of the clouds, with snow.
  const COUNT = 9, peaks = createInstances(THREE, scene, 'Mountain tops', new THREE.ConeGeometry(1, 1, 7), matte(0x67708e), COUNT), snow = createInstances(THREE, scene, 'Snowy tops', new THREE.ConeGeometry(1, 1, 7), matte(0xf2f6ff), COUNT);
  const RAIN = 220, drops = createInstances(THREE, scene, 'Rain', new THREE.CylinderGeometry(.008, .008, 1, 3), new THREE.MeshBasicMaterial({ color: 0xc6dcf4, transparent: true, opacity: .55 }), RAIN), slant = [.5, STORM.heading, 0];
  const STREAKS = 26, streaks = createInstances(THREE, scene, 'Wind lines', new THREE.BoxGeometry(.03, .03, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5 }), STREAKS);

  const set = createPropSet(THREE, scene, sound), { prop } = set;
  prop('storm-cloud', 'Little storm cloud', [STORM.cloud[0], STORM.cloud[2]], .55, { y: STORM.cloud[1], radius: 1.25 }, 'drizzle', object => {
    const cloud = addGroup(THREE, object, 'Little cloud body', 0, STORM.cloud[1], 0); for (const [x, y, z, s] of [[0, 0, 0, .85], [-.8, -.12, 0, .6], [.8, -.12, 0, .62], [-.35, .4, -.1, .6], [.42, .38, -.1, .55]]) mesh(round, grey, x, y, z, s, s * .8, s * .8, cloud);
    for (const s of [-1, 1]) { mesh(round, matte(0xffffff), s * .27, .08, .62, .13, .15, .07, cloud); mesh(round, dark, s * .25, .07, .68, .06, .08, .04, cloud); mesh(box, dark, s * .28, .29, .66, .2, .045, .04, cloud).rotation.z = s * .3; mesh(round, matte(0xe09ab0), s * .48, -.12, .58, .1, .06, .04, cloud); } mesh(round, dark, 0, -.2, .68, .1, .06, .03, cloud);
    const rain = createInstances(THREE, object, 'Little rain', new THREE.SphereGeometry(1, 5, 4), matte(0x86c4f0), 16), bolt = addGroup(THREE, object, 'Little bolt', 0, STORM.cloud[1] - .55, .1), light = new THREE.MeshBasicMaterial({ color: 0xfff0a0 }); for (const [x, y, r] of [[.05, -.2, .5], [0, -.5, -.6], [-.02, -.82, .5]]) mesh(box, light, x, y, 0, .1, .44, .05, bolt).rotation.z = r;
    return (amount, time, phase) => { cloud.position.y = STORM.cloud[1] + .12 * Math.sin(time * 1.1); cloud.scale.setScalar(1 + .08 * amount * Math.sin(phase)); for (let i = 0; i < 16; i++) { const k = (time * .9 + hash2(i, 3)) % 1; rain.put(i, [-1 + 2 * hash2(i, 5), STORM.cloud[1] - .5 - 1.7 * k, -.3 + .6 * hash2(i, 6)], (.035 + .035 * amount) * Math.sin(Math.PI * k)); } bolt.visible = amount > .03; bolt.scale.setScalar(Math.max(.03, amount)); };
  });
  prop('wind-cloud', 'North wind', [STORM.wind[0], STORM.wind[2]], -.75, { y: STORM.wind[1], radius: 1.35 }, 'wind', object => {
    const cloud = addGroup(THREE, object, 'North wind face', 0, STORM.wind[1], 0), pink = matte(0xf4b0c0); for (const [x, y, z, s] of [[0, 0, 0, 1], [-.85, .25, -.15, .6], [.85, .25, -.15, .6], [0, .65, -.15, .7], [-.6, -.45, -.1, .55], [.6, -.45, -.1, .55], [0, -.75, 0, .5]]) mesh(round, white, x, y, z, s, s * .88, s * .8, cloud);
    const cheeks = [-1, 1].map(s => { mesh(round, dark, s * .32, .25, .74, .07, .1, .05, cloud); mesh(box, matte(0xb8bcd8), s * .34, .45, .72, .3, .07, .07, cloud).rotation.z = s * -.2; const cheek = addGroup(THREE, cloud, 'Wind cheek', s * .42, -.08, .62); mesh(round, pink, 0, 0, 0, .23, .21, .15, cheek); return cheek; }); mesh(new THREE.TorusGeometry(.11, .05, 6, 12), pink, 0, -.22, .82, 1, 1, 1, cloud);
    const breath = createInstances(THREE, object, 'Breath', puff, white, 10);
    return (amount, time, phase) => { cloud.position.y = STORM.wind[1] + .14 * Math.sin(time * .8 + 1); cloud.rotation.z = .05 * Math.sin(time * .7); const full = 1 + .06 * Math.sin(time * 1.6) + .4 * amount; for (const cheek of cheeks) cheek.scale.setScalar(full); for (let i = 0; i < 10; i++) { const k = (phase * .12 + i / 10) % 1; breath.put(i, [.25 * Math.sin(i * 2.6) * (1 + 2 * k), STORM.wind[1] - .22 + .3 * Math.cos(i * 1.9) * k, 1 + 3.4 * k], Math.max(.0001, (.07 + .2 * k) * amount * Math.sin(Math.PI * k))); } };
  });
  // Two ravens who keep up with the chariot.
  prop('sky-ravens', 'Flying ravens', [STORM.ravens[0], STORM.ravens[2]], STORM.heading, { y: STORM.ravens[1], radius: .95 }, 'raven', object => {
    const black = lambert(THREE, 0x2f3448), sheen = lambert(THREE, 0x4a5678), beak = matte(0x8a8078);
    const birds = [[-.45, 0, .2], [.45, .35, -.4]].map(([x, y, z], i) => { const bird = addGroup(THREE, object, 'Flying raven', x, STORM.ravens[1] + y, z); mesh(round, black, 0, 0, 0, .15, .14, .3, bird); mesh(round, sheen, 0, .08, .3, .11, .11, .12, bird); mesh(new THREE.ConeGeometry(.045, .2, 5).rotateX(Math.PI / 2), beak, 0, .06, .48, 1, 1, 1, bird); mesh(new THREE.ConeGeometry(.13, .4, 5).rotateX(-Math.PI / 2), black, 0, 0, -.4, 1, .3, 1, bird); for (const s of [-1, 1]) mesh(round, gold, s * .08, .12, .37, .02, .025, .02, bird); const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Flying raven wing', s * .1, .05, 0); mesh(round, sheen, s * .3, 0, 0, .34, .03, .17, wing); mesh(round, black, s * .55, 0, -.1, .24, .025, .13, wing); return { wing, s }; }); return { bird, wings, y, i, x }; });
    return (amount, time, phase) => { for (const { bird, wings, y, i, x } of birds) { bird.position.y = STORM.ravens[1] + y + .15 * Math.sin(time * 1.3 + i * 2) + .6 * amount * Math.sin(phase * .5 + i) ** 2; bird.position.x = x + .1 * Math.sin(time * .9 + i); bird.rotation.z = .1 * Math.sin(time * .9 + i) + .5 * amount * Math.sin(phase * .5 + i); for (const { wing, s } of wings) wing.rotation.z = s * (.12 + .5 * Math.sin(time * 6 + i * 1.4)); } };
  });
  // The great sea serpent of the old tales puts his head out of the clouds.
  prop('serpent', 'Great serpent', STORM.serpent, -.45, { y: .4, radius: 1.9 }, 'serpent', object => {
    const green = lambert(THREE, 0x4fa89a), pale = lambert(THREE, 0xd4ecc0), fin = lambert(THREE, 0xe8a850), body = addGroup(THREE, object, 'Serpent body', 0, -1.6, 0); let link = body; const links = [];
    for (let i = 0; i < 8; i++) { link = addGroup(THREE, link, 'Serpent neck', 0, i ? .55 : -2, 0); const r = .56 - i * .03; mesh(round, i % 2 ? green : lambert(THREE, 0x429488), 0, 0, 0, r, .48, r, link); mesh(round, pale, 0, 0, .14, r * .8, .42, r * .82, link); if (i) mesh(new THREE.ConeGeometry(.16, .42, 4), fin, 0, .1, -r, .5, 1, 1, link).rotation.x = -.9; links.push(link); }
    const head = addGroup(THREE, link, 'Serpent head', 0, .6, .15); mesh(round, green, 0, 0, .1, .5, .4, .62, head); mesh(round, pale, 0, -.16, .3, .38, .22, .48, head); for (const s of [-1, 1]) { mesh(round, matte(0xffffff), s * .26, .26, .3, .16, .18, .14, head); mesh(round, dark, s * .27, .27, .42, .07, .1, .05, head); mesh(round, dark, s * .1, .06, .72, .03, .025, .02, head); const ear = mesh(new THREE.ConeGeometry(.16, .5, 4), fin, s * .5, .15, -.15, 1, 1, .4, head); ear.rotation.z = -s * 1.1; } for (let i = 0; i < 3; i++) mesh(new THREE.ConeGeometry(.09, .32, 4), fin, 0, .42 - i * .05, .1 - i * .24, .6, 1, 1, head);
    const humps = [[-2.6, .8, .8], [-4.3, .5, .4]].map(([x, s, late], i) => { const hump = addGroup(THREE, object, 'Serpent hump', x, -3.6, -.4 - i * .3); mesh(new THREE.TorusGeometry(1.1 * s + .25, .4 * s + .08, 8, 16, Math.PI), green, 0, 0, 0, 1, 1, 1, hump); return { hump, late }; });
    return (amount, time, phase) => { body.position.y = -1.6 + .3 * Math.sin(time * .7) + .9 * amount; links.forEach((one, i) => { one.rotation.z = .07 * Math.sin(time * .9 - i * .6) + .08 * amount * Math.sin(phase * .7 - i * .6); one.rotation.x = i > 4 ? .1 : -.03; }); head.rotation.x = .1 * Math.sin(time * .8) - .25 * amount; for (const { hump, late } of humps) hump.position.y = -3.6 + .45 * Math.sin(time * .9 - late * 2) + .7 * amount * Math.sin(phase * .6 - late) ** 2; };
  });
  prop('sky-island', 'Flying island', STORM.island, .5, { y: .4, radius: 1.9 }, 'candles', object => {
    const isle = addGroup(THREE, object, 'Island', 0, -.7, 0), rock = matte(0x7a6a72), warm = lambert(THREE, 0xffd878, { emissive: 0xb87018 }), roof = matte(0xb0486a), wall = matte(0xe8d8bc); mesh(new THREE.CylinderGeometry(1.9, 1.5, .4, 9), leaf, 0, 0, 0, 1, 1, 1, isle); mesh(new THREE.ConeGeometry(1.6, 2.4, 8).rotateX(Math.PI), rock, 0, -1.35, 0, 1, 1, 1, isle); mesh(new THREE.ConeGeometry(.7, 1.3, 6).rotateX(Math.PI), rock, .9, -.8, .3, 1, 1, 1, isle);
    mesh(box, wall, .2, .65, 0, 1.2, .95, .9, isle); const top = new THREE.ConeGeometry(1.05, .75, 4).rotateY(Math.PI / 4); mesh(top, roof, .2, 1.48, 0, 1, 1, .85, isle); mesh(box, wood, .2, .45, .47, .28, .55, .05, isle); for (const x of [-.18, .58]) mesh(box, warm, x, .75, .47, .2, .22, .04, isle); mesh(box, rock, .6, 1.65, -.1, .2, .55, .2, isle);
    const trees = [[-1.15, .3, 1], [-.95, -.7, .8], [1.3, .55, .75]].map(([x, z, s]) => { const tree = addGroup(THREE, isle, 'Island tree', x, .2, z); mesh(new THREE.CylinderGeometry(.07, .1, .4, 6), wood, 0, .2, 0, s, s, s, tree); for (let i = 0; i < 3; i++) mesh(new THREE.ConeGeometry(.42 - i * .1, .5, 7), leaf, 0, (.5 + i * .3) * s, 0, s, s, s, tree); return tree; }); const smoke = createInstances(THREE, isle, 'Chimney smoke', puff, white, 6);
    return (amount, time, phase) => { isle.position.y = -.7 + .15 * Math.sin(time * .6) + .5 * amount * Math.sin(phase * .5) ** 2; isle.rotation.y = .5 * amount * Math.sin(phase * .35); warm.emissiveIntensity = 1 + 1.2 * amount; trees.forEach((tree, i) => { tree.rotation.z = .1 + .05 * Math.sin(time * 2.2 + i) + .12 * amount * Math.sin(phase + i); }); for (let i = 0; i < 6; i++) { const k = (time * .25 + i / 6) % 1; smoke.put(i, [.6 - 1.5 * k, 2 + .9 * k, -.1 - .8 * k], (.1 + .2 * k) * Math.sin(Math.PI * k) + .0001); } };
  });
  prop('moon', 'Moon', [STORM.moon[0], STORM.moon[2]], .2, { y: STORM.moon[1], radius: 3.2 }, 'dream', object => {
    const pale = new THREE.MeshBasicMaterial({ color: 0xfff2cc, fog: false }), shade = new THREE.MeshBasicMaterial({ color: 0xead6a4, fog: false }), halo = new THREE.MeshBasicMaterial({ color: 0xfff2cc, transparent: true, opacity: .2, fog: false, depthWrite: false }), moon = addGroup(THREE, object, 'Moon face', 0, STORM.moon[1], 0); mesh(new THREE.SphereGeometry(2.4, 20, 14), pale, 0, 0, 0, 1, 1, .4, moon); for (const [x, y, r] of [[-.8, .7, .45], [.9, -.6, .55], [.6, 1, .28], [-.6, -.9, .32]]) mesh(round, shade, x, y, .88, r, r, .12, moon); const ring = addGroup(THREE, moon, 'Moon halo', 0, 0, -.6); mesh(new THREE.CircleGeometry(3.4, 28), halo, 0, 0, 0, 1, 1, 1, ring);
    return (amount, time, phase) => { ring.scale.setScalar(1 + .05 * Math.sin(time) + .3 * amount); moon.rotation.z = .25 * amount * Math.sin(phase * .5); };
  });

  let flown = 0, time = 0;
  const storm = {
    targets: set.targets,
    /** How fast the sky flies past (units a second) and how hard it rains (0..1). */
    speed: 8, rain: .5,
    update(dt) {
      const step = dt > 0 ? dt : 0; time += step; flown += step * storm.speed; set.update(step);
      for (const { list, share, set: clouds } of lanes) list.forEach(({ l, d, y, s }, i) => { const k = wrap(l - flown * share), size = s * ease((HALF - Math.abs(k)) / 9); SHAPE.forEach(([a, b, c, r], j) => { const p = at(k + a * s, d + c * s, y + b * s); clouds.put(i * 5 + j, p, [Math.max(.0001, r * size), Math.max(.0001, r * size * .68), Math.max(.0001, r * size)]); }); });
      for (let i = 0; i < COUNT; i++) { const k = wrap(-HALF + 2 * HALF * i / COUNT - flown * .8), high = (5 + 4 * hash2(i, 31)) * ease((HALF - Math.abs(k)) / 9) + .001, wide = 3 + 1.6 * hash2(i, 32), [x, , z] = at(k, 15 + 17 * hash2(i, 33), 0); peaks.put(i, [x, -8 + high / 2, z], [wide, high, wide], [0, i, 0]); snow.put(i, [x, -8 + high * .83 + .03, z], [wide * .36, high * .36, wide * .36], [0, i, 0]); }
      for (let i = 0; i < RAIN; i++) { const k = (hash2(i, 41) + time * (.75 + .3 * hash2(i, 42))) % 1, shown = hash2(i, 45) < storm.rain ? 1 : .0001, [x, , z] = at(-13 + 26 * hash2(i, 43) - 5 * k + 2.5, 1.7 + 15 * hash2(i, 44), 0); drops.put(i, [x, 9 - 13 * k, z], [shown, .55 * shown, shown], slant); }
      for (let i = 0; i < STREAKS; i++) { const k = 1 - (hash2(i, 51) + flown * (.03 + .015 * hash2(i, 52))) % 1, [x, , z] = at(-16 + 32 * k, 2.2 + 9 * hash2(i, 53), 0), long = Math.max(.0001, storm.speed * .13 * Math.sin(Math.PI * k)); streaks.put(i, [x, -1.5 + 6 * hash2(i, 54), z], [1, 1, long], [0, STORM.heading, 0]); }
    },
    reset() { flown = time = 0; storm.speed = 8; storm.rain = .5; set.reset(); storm.update(0); },
  };
  storm.update(0);
  return storm;
}
