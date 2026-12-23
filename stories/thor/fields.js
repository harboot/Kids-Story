import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, arc, createInstances, createPropSet, ease, lambert } from './props.js';

// The farm land by the fjord that waits for Thor's rain. `green` 0..1 turns it from dry and
// yellow to fresh and full of flowers: the ground, the corn, the trees and the flowers.
export const FIELDS = Object.freeze({
  house: Object.freeze([-8.6, -9]), mill: Object.freeze([9, -7.4]), pond: Object.freeze([6, -2, 2]), pumpkins: Object.freeze([-5.9, -2.6]), sheep: Object.freeze([-8, 2.4]), ship: Object.freeze([-7, -34]), rainbow: Object.freeze([0, -44]), swallows: Object.freeze([4.6, -9.5]),
  plots: Object.freeze([[-3.9, -13.5, 3.6, 3], [4.6, -14, 3.6, 3], [12.5, 2.2, 3, 3.6], [-14.5, -2.6, 2.8, 3.6]].map(Object.freeze)),
});
const A = FIELDS;
const stream = (x, z) => Math.abs(x - 10.9 - .9 * Math.sin(z * .28)) < .85 && z > -27, fjord = (x, z) => z < -25.5 + 1.2 * Math.sin(x * .3), pond = (x, z) => Math.hypot(x - A.pond[0], z - A.pond[1]) + .15 * Math.sin(Math.atan2(x - A.pond[0], z - A.pond[1]) * 5) < A.pond[2];
const path = (x, z) => Math.abs(x - .5 * Math.sin(z * .5)) < 1 && z < .5 && z > -25 || Math.hypot(x, z - .8) < 1.7, plot = (x, z) => A.plots.some(([px, pz, w, d]) => Math.abs(x - px) < w && Math.abs(z - pz) < d);
const heights = (x, z) => { const r = Math.hypot(x, z); return z < -20 || r < 17 ? 0 : Math.min(1, (r - 17) / 12) * (1.8 + 2.4 * waves(x * .16, z * .16)); };

export function fieldGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (Math.abs(x - A.house[0]) < 4.6 && Math.abs(z - A.house[1]) < 3.4) return 5.6; if (near(A.mill, 3)) return 5; if (near(A.pumpkins, 1.5)) return 1.4; if (near(A.sheep, 1.7)) return 1.6; if (near(A.pond, 1.6)) return .8;
  return Math.max(0, heights(x, z));
}

export function createFields(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, facet, matte } = kit, gold = lambert(THREE, 0xe8b23c, { emissive: 0x2a1a00 }), wood = matte(0x8a5a3c), dark = matte(0x5e3f2e), plank = matte(0xa8744c), stone = matte(0x98989c), white = matte(0xffffff), cream = matte(0xf8efe0), red = matte(0xc84a4a), black = matte(0x2a2428), orange = matte(0xf08a34), blue = matte(0x4a88c8);
  const drum = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), DRY = new THREE.Color(), WET = new THREE.Color(), fresh = [];
  /** A material that goes from its dry colour to its fresh one. */
  const living = (dry, wet) => { const material = lambert(THREE, dry); material.name = 'Living'; fresh.push({ material, dry, wet }); return material; };
  const water = h => pickTone([0x58b0dc, 0x68bce4, 0x4aa2d2, 0x7ccaec], h);
  const tint = wet => (x, z, h) => {
    if (fjord(x, z) || stream(x, z) || pond(x, z)) return water(waves(x * .8, z * 1.6) * .7 + h * .3);
    if (path(x, z)) return pickTone(wet ? [0xc09a70, 0xcca87c, 0xb48e66] : [0xdcc294, 0xe4cca0, 0xd2b688], h);
    if (plot(x, z)) return Math.floor(x * 1.6) % 2 ? (wet ? 0x8a5e40 : 0xc49c6c) : (wet ? 0x7a5238 : 0xb88e60);
    const k = waves(x * .7, z * .7) * .75 + h * .25; return wet ? pickTone([0x5ea84c, 0x70b856, 0x82c660, 0x9ad46c, 0x68b060], k) : pickTone([0xd4bc74, 0xc8ae68, 0xdec884, 0xbcaa66, 0xe6d494], k);
  };
  const options = { size: 90, segments: 128, jitter: .2, height: heights };
  scene.add(createPatternGround(THREE, { ...options, name: 'Green fields', tint: tint(true) }));
  // The dry land lies over the green one and fades away.
  const thirsty = createPatternGround(THREE, { ...options, name: 'Dry fields', tint: tint(false) }); thirsty.material = thirsty.material.clone(); Object.assign(thirsty.material, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); thirsty.renderOrder = 1; scene.add(thirsty);

  const cone = new THREE.ConeGeometry(.5, 1, 7), hills = createInstances(THREE, scene, 'Fjord mountains', cone, lambert(THREE, 0x8296b8), 11), caps = createInstances(THREE, scene, 'Fjord snow', cone, matte(0xf6faff), 11);
  for (let i = 0; i < 11; i++) { const a = Math.PI + (i - 5) * .27, r = 66 + 8 * hash2(i, 2), h = 17 + 12 * hash2(i, 3), w = 22 + 9 * hash2(i, 4), x = Math.sin(a) * r, z = Math.cos(a) * r; hills.put(i, [x, h / 2 - 2, z], [w, h, w], [0, i, 0]); caps.put(i, [x, h - 2 - h * .16, z], [w * .35, h * .335, w * .35], [0, i, 0]); }
  // Corn in rows, flowers, and trees: they grow with `green`.
  const corn = []; A.plots.forEach(([px, pz, w, d]) => { for (let x = -w + .4; x < w; x += .62) for (let z = -d + .4; z < d; z += .66) corn.push([px + x, pz + z]); });
  const stalks = createInstances(THREE, scene, 'Corn stalks', new THREE.ConeGeometry(.2, 1, 5).translate(0, .5, 0), living(0xc8a860, 0x6cb850), corn.length), ears = createInstances(THREE, scene, 'Corn ears', new THREE.IcosahedronGeometry(1, 0), living(0xb89858, 0xf6d24a), corn.length);
  const flowers = []; for (let i = 0; i < 700 && flowers.length < 230; i++) { const a = i * 2.39996, r = 2.4 + 15 * Math.sqrt(i / 700), x = Math.sin(a) * r, z = .8 + Math.cos(a) * r; if (path(x, z) || plot(x, z) || pond(x, z) || stream(x, z) || fjord(x, z) || fieldGround(x, z) > 1.3) continue; flowers.push([x, z, .8 + .6 * hash2(i, 4), r]); }
  const heads = createInstances(THREE, scene, 'Field flowers', new THREE.ConeGeometry(1, .9, 6).rotateX(Math.PI), lambert(THREE, 0xffffff), flowers.length), hearts = createInstances(THREE, scene, 'Flower hearts', new THREE.IcosahedronGeometry(1, 0), matte(0xf8d048), flowers.length), stems = createInstances(THREE, scene, 'Flower stems', new THREE.CylinderGeometry(.015, .02, 1, 4).translate(0, .5, 0), matte(0x58a048), flowers.length);
  flowers.forEach((_, i) => heads.color(i, [0xf27aa0, 0xffffff, 0xb890f0, 0xf8a048, 0x78b8f4, 0xe85a6a][i % 6]));
  const trees = []; for (let i = 0; i < 60 && trees.length < 24; i++) { const a = i * 2.39996, r = 15.5 + 11 * hash2(i, 5), x = Math.sin(a) * r, z = Math.cos(a) * r; if (z < -20 || plot(x, z) || stream(x, z) || Math.hypot(x - A.house[0], z - A.house[1]) < 6 || Math.abs(x) < 2.5) continue; trees.push([x, z, 1 + .5 * hash2(i, 7)]); }
  const trunks = createInstances(THREE, scene, 'Field tree trunks', drum(.16, .24, 1.6, 6), dark, trees.length), crowns = createInstances(THREE, scene, 'Field tree crowns', new THREE.IcosahedronGeometry(1, 1), living(0xc8a450, 0x5aac50), trees.length * 3);
  trees.forEach(([x, z, s], i) => trunks.put(i, [x, heights(x, z) + .7 * s, z], s));

  const set = createPropSet(THREE, scene, sound), { prop } = set, fields = { green: 1 }, turf = living(0xc2aa62, 0x6cb654);
  prop('longhouse', 'Long house', A.house, .55, { y: 2, radius: 2.8 }, 'knock', object => {
    for (let i = 0; i < 9; i++) mesh(box, i % 2 ? plank : wood, -3.2 + i * .8, 1.05, 1.5, .78, 2.1, .2, object); mesh(box, wood, 0, 1.05, -.3, 7.2, 2.1, 3.4, object); for (const s of [-1, 1]) { const roof = mesh(box, turf, 0, 2.95, s * 1.02, 7.9, .32, 2.7, object); roof.rotation.x = s * .72; for (const e of [-1, 1]) { const beam = mesh(box, dark, e * 3.98, 3.1, s * .98, .16, .3, 3, object); beam.rotation.x = s * .72; } } for (const e of [-1, 1]) { const end = mesh(drum(1.75, 1.75, .2, 3).rotateX(Math.PI / 2), plank, e * 3.55, 2.6, 0, 1, .9, 1, object); end.rotation.y = Math.PI / 2; mesh(new THREE.TorusGeometry(.32, .09, 6, 12, Math.PI * 1.4), gold, e * 3.98, 4.15, 0, 1, 1, 1, object); }
    for (let i = 0; i < 14; i++) mesh(round, [red, white, orange][i % 3], -3.4 + i * .52, 3.3 - .5 * (i % 2), 1.35 + .35 * (i % 2), .11, .1, .1, object); for (const x of [-2.1, 2.1]) { mesh(box, lambert(THREE, 0xffd878, { emissive: 0x9a6418 }), x, 1.3, 1.62, .8, .7, .06, object); mesh(box, dark, x, 1.3, 1.66, .08, .75, .05, object); mesh(box, dark, x, 1.3, 1.66, .85, .08, .05, object); }
    mesh(box, dark, 0, .95, 1.62, 1.25, 1.95, .06, object); const door = addGroup(THREE, object, 'House door', -.52, .9, 1.7); mesh(box, red, .52, 0, 0, 1.04, 1.75, .1, door); mesh(round, gold, .85, 0, .08, .07, .07, .06, door); const smoke = createInstances(THREE, object, 'House smoke', new THREE.IcosahedronGeometry(1, 0), white, 7); mesh(box, stone, 1.6, 4.1, -.3, .5, .9, .5, object);
    return (amount, time, phase) => { door.rotation.y = -1.15 * amount; for (let i = 0; i < 7; i++) { const k = (time * .16 + i / 7) % 1; smoke.put(i, [1.6 + .7 * k, 4.6 + 2.2 * k, -.3 + .2 * Math.sin(i * 2 + time)], (.14 + .26 * k) * (1 + .5 * amount) * Math.sin(Math.PI * k) + .0001); } };
  });
  prop('water-mill', 'Water mill', A.mill, -.6, { y: 1.9, radius: 2.1 }, 'mill', object => {
    for (let i = 0; i < 4; i++) mesh(box, i % 2 ? stone : matte(0x8a8c94), 0, .25 + i * .5, 0, 2.5 - .02 * i, .49, 2.4, object); mesh(box, plank, 0, 2.6, 0, 2.3, 1.2, 2.2, object); mesh(new THREE.ConeGeometry(2.15, 1.5, 4).rotateY(Math.PI / 4), red, 0, 3.95, 0, 1, 1, 1, object); mesh(box, dark, .1, .85, 1.22, .8, 1.5, .08, object); mesh(box, lambert(THREE, 0xffd878, { emissive: 0x9a6418 }), 0, 2.6, 1.13, .6, .6, .06, object);
    const wheel = addGroup(THREE, object, 'Mill wheel', 1.75, 1.35, 0); for (const x of [-.25, .25]) mesh(new THREE.TorusGeometry(1.35, .08, 6, 24).rotateY(Math.PI / 2), wood, x, 0, 0, 1, 1, 1, wheel); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; mesh(box, i % 2 ? wood : plank, 0, Math.cos(a) * 1.3, Math.sin(a) * 1.3, .55, .36, .07, wheel).rotation.x = a; if (i < 5) mesh(box, dark, 0, 0, 0, .1, 2.6, .1, wheel).rotation.x = a; } mesh(drum(.16, .16, .8, 8).rotateZ(Math.PI / 2), dark, 0, 0, 0, 1, 1, 1, wheel);
    const drops = createInstances(THREE, object, 'Mill drops', new THREE.IcosahedronGeometry(1, 0), matte(0xbfe6fa), 14); let turned = 0;
    return (amount, time, phase, dt) => { turned = dt ? turned + dt * (.35 + .5 * fields.green + 1.5 * amount) : 0; wheel.rotation.x = turned; for (let i = 0; i < 14; i++) { const k = (time * .7 + i / 14) % 1; drops.put(i, [1.5 + .5 * hash2(i, 2), 1.3 - 1.3 * k * k, 1.3 + .4 * k], (.05 + .05 * amount) * (.3 + .7 * fields.green) * Math.sin(Math.PI * k) + .0001); } };
  });
  prop('sheep', 'Woolly sheep', A.sheep, 1.2, { y: .7, radius: 1.35 }, 'sheep', object => {
    const flock = [[-.75, .1, .3], [.7, -.35, -.5], [.35, .85, .1]].map(([x, z, yaw], i) => { const one = addGroup(THREE, object, 'Sheep', x, 0, z, yaw), body = addGroup(THREE, one, 'Sheep body', 0, .62, 0); one.scale.setScalar(i === 2 ? .7 : 1); for (let k = 0; k < 9; k++) mesh(round, k % 2 ? cream : white, .2 * Math.sin(k * 2.4), .08 + .13 * Math.cos(k * 1.7), -.32 + k * .08, .25, .25, .22, body); for (const s of [-1, 1]) for (const f of [-1, 1]) mesh(drum(.045, .045, .45, 6), black, s * .16, -.38, f * .22, 1, 1, 1, body); const head = addGroup(THREE, body, 'Sheep head', 0, .18, .5); mesh(round, black, 0, 0, .05, .14, .17, .19, head); mesh(round, white, 0, .15, -.02, .15, .1, .13, head); for (const s of [-1, 1]) { mesh(round, black, s * .17, .06, -.02, .1, .04, .05, head); mesh(round, white, s * .07, .05, .2, .032, .038, .02, head); } return { body, head, i }; });
    return (amount, time, phase) => { for (const { body, head, i } of flock) { body.position.y = .62 + .4 * amount * Math.sin(phase * .9 + i * 1.1) ** 2; head.rotation.x = .55 * ease((Math.sin(time * .5 + i * 2) - .1) / .5) * (1 - amount) - .2 * amount; head.rotation.y = .2 * Math.sin(time * .8 + i); } };
  });
  prop('frogs', 'Frogs in the pond', [A.pond[0], A.pond[1]], 0, { y: .4, radius: 1.35 }, 'frogs', object => {
    const lily = matte(0x4a9c58), green = matte(0x7ccc4c), pale = matte(0xd8f0a0), spots = [[-.75, .35], [.65, .7], [.2, -.75]]; for (const [x, z] of spots) mesh(drum(.42, .42, .05, 12), lily, x, .04, z, 1, 1, 1, object); mesh(round, matte(0xf6a0c0), -.1, .12, .25, .14, .12, .14, object); for (let i = 0; i < 9; i++) { const a = 1.9 + i * .36; mesh(drum(.025, .035, 1.1 + .4 * hash2(i, 3), 5), lily, Math.sin(a) * 1.85, .5, Math.cos(a) * 1.85, 1, 1, 1, object); mesh(round, dark, Math.sin(a) * 1.85, 1.05 + .2 * hash2(i, 3), Math.cos(a) * 1.85, .06, .17, .06, object); } for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; if (Math.cos(a) > -.9) mesh(facet, stone, Math.sin(a) * 2.15, .05, Math.cos(a) * 2.15, .24, .16, .2, object); }
    const frogs = spots.map(([x, z], i) => { const frog = addGroup(THREE, object, 'Frog', x, .07, z, .4 - i * .5); mesh(round, green, 0, .14, 0, .2, .14, .22, frog); mesh(round, pale, 0, .1, .1, .15, .1, .14, frog); for (const s of [-1, 1]) { mesh(round, green, s * .1, .28, .1, .07, .08, .07, frog); mesh(round, black, s * .1, .3, .16, .035, .045, .02, frog); mesh(round, green, s * .19, .07, -.05, .09, .07, .15, frog); } return { frog, i }; });
    return (amount, time, phase) => { for (const { frog, i } of frogs) { frog.position.y = .07 + .85 * amount * Math.sin(phase * .8 + i * 1.2) ** 2; frog.scale.y = 1 + .06 * Math.sin(time * 3 + i * 2); } };
  });
  prop('pumpkins', 'Giant pumpkins', A.pumpkins, .4, { y: .7, radius: 1.35 }, 'plop', object => {
    const vine = living(0xa8965a, 0x4e9c48), all = [[-.75, .1, .62], [.55, -.35, .8], [.35, .85, .45]].map(([x, z, r], i) => { const pumpkin = addGroup(THREE, object, 'Pumpkin', x, 0, z); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; mesh(round, k % 2 ? orange : matte(0xf6a044), Math.sin(a) * r * .42, r * .72, Math.cos(a) * r * .42, r * .6, r * .74, r * .6, pumpkin); } mesh(drum(.05, .09, .28, 6), vine, 0, r * 1.5, 0, 1, 1, 1, pumpkin); mesh(round, vine, .16, r * 1.42, .08, .2, .04, .15, pumpkin); return { pumpkin, i }; });
    return (amount, time, phase) => { for (const { pumpkin, i } of all) { const grow = .55 + .45 * fields.green + .16 * amount * Math.sin(phase * .8 + i) ** 2; pumpkin.scale.set(grow, grow * (1 + .08 * amount * Math.sin(phase + i)), grow); } };
  });
  prop('longship', 'Dragon ship', A.ship, 1.25, { y: 2.6, radius: 3.6 }, 'horn', object => {
    const ship = addGroup(THREE, object, 'Ship'); for (let i = 0; i < 11; i++) { const k = (i - 5) / 5, w = 1.5 * (1 - k * k * .75); mesh(box, i % 2 ? wood : plank, 0, .5 + 1.1 * k ** 4, k * 4.2, w * 1.6, 1 + .5 * k * k, .86, ship); if (Math.abs(k) < .9) for (const s of [-1, 1]) mesh(drum(.34, .34, .1, 12).rotateZ(Math.PI / 2), [red, gold, blue][i % 3], s * (w * .8 + .06), .95 + 1.1 * k ** 4, k * 4.2, 1, 1, 1, ship); } for (const e of [-1, 1]) { const stem = mesh(drum(.16, .28, 2.4, 7), wood, 0, 2.7, e * 4.5, 1, 1, 1, ship); stem.rotation.x = e * -.15; } mesh(round, gold, 0, 4, 4.5, .3, .32, .55, ship); for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(.1, .4, 4), red, s * .16, 4.35, 4.2, 1, 1, 1, ship);
    mesh(drum(.1, .14, 6, 7), dark, 0, 3.8, 0, 1, 1, 1, ship); const sail = addGroup(THREE, ship, 'Ship sail', 0, 6.4, .12); for (let i = 0; i < 6; i++) mesh(box, i % 2 ? cream : red, -1.9 + i * .76, -1.6, .1 + .22 * Math.sin((i + .5) / 6 * Math.PI), .77, 3.2, .06, sail); mesh(box, dark, 0, .05, 0, 4.8, .14, .14, sail);
    return (amount, time, phase) => { ship.position.y = -.1 + .1 * Math.sin(time * .9); ship.rotation.x = .03 * Math.sin(time * .7) + .08 * amount * Math.sin(phase * .5); ship.rotation.z = .03 * Math.sin(time * .9 + 1); sail.scale.z = 1 + 1.1 * amount; sail.rotation.x = -.05 * Math.sin(time * 1.2) - .1 * amount; };
  });
  // Swallows that fly rounds over the corn.
  prop('swallows', 'Swallows', A.swallows, 0, { y: 4.4, radius: 1.7 }, 'chirp', object => {
    const navy = matte(0x34508c), birds = [0, 1, 2, 3].map(i => { const bird = addGroup(THREE, object, 'Swallow'); mesh(round, navy, 0, 0, 0, .12, .11, .27, bird); mesh(round, cream, 0, -.05, .06, .09, .08, .19, bird); mesh(round, red, 0, -.01, .22, .06, .06, .06, bird); for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(.05, .4, 4).rotateX(-Math.PI / 2), navy, s * .07, 0, -.36, 1, .4, 1, bird).rotation.y = s * .2; const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Swallow wing', s * .08, .03, .05); mesh(round, navy, s * .26, 0, -.05, .3, .025, .11, wing); return { wing, s }; }); return { bird, wings, i }; });
    return (amount, time, phase) => { for (const { bird, wings, i } of birds) { const a = time * .9 + i * TAU / 4, r = 1.25 + .5 * amount; bird.position.set(Math.sin(a) * r, 4.4 + .35 * Math.sin(a * 2 + i) + .7 * amount * Math.sin(phase * .5 + i) ** 2, Math.cos(a) * r); bird.rotation.set(0, a + Math.PI / 2, 0); for (const { wing, s } of wings) wing.rotation.z = s * (.15 + .45 * Math.sin(time * 7 + i * 1.6)); } };
  });

  // The rainbow: two ribbons of seven colours that grow from the left foot to the right one.
  const bow = (radius, width, opacity, flip) => {
    const N = 64, COLORS = [0xe8505a, 0xf58a3c, 0xf8d44a, 0x6cc85a, 0x4ab4e8, 0x5a78dc, 0xa068d0], at = [], colors = [], index = [], c = new THREE.Color();
    COLORS.forEach((_, b) => { const r0 = radius - b * width, r1 = r0 - width, color = COLORS[flip ? 6 - b : b]; for (let i = 0; i <= N; i++) { const a = Math.PI * (1 - i / N), fade = Math.min(1, Math.min(i, N - i) / 7); c.set(color); for (const r of [r0, r1]) { at.push(Math.cos(a) * r, Math.sin(a) * r, 0); colors.push(c.r, c.g, c.b, fade); } } });
    for (let i = 0; i < N; i++) for (let b = 0; b < 7; b++) { const o = (b * (N + 1) + i) * 2; index.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 4)); geometry.setIndex(index);
    const material = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity, side: THREE.DoubleSide, fog: false, depthWrite: false }), ribbon = new THREE.Mesh(geometry, material); ribbon.name = 'Rainbow ribbon'; ribbon.position.y = -3; ribbon.frustumCulled = false;
    return { ribbon, material, opacity, show(k) { ribbon.visible = k > .01; geometry.setDrawRange(0, Math.round(N * Math.min(1, k)) * 42); } };
  };
  const first = bow(24, .62, .82), second = bow(30, .5, .5, true); let glow = 0;
  prop('rainbow', 'Rainbow', A.rainbow, 0, { y: 19, radius: 3.6 }, 'rainbow', object => { object.add(first.ribbon, second.ribbon); return (amount, time) => { glow = amount; const k = .92 + .08 * Math.sin(time * .9); first.material.opacity = Math.min(1, first.opacity * k + .18 * amount); second.material.opacity = second.opacity * k + .25 * amount; }; });

  const RAIN = 260, rain = createInstances(THREE, scene, 'Warm rain', new THREE.CylinderGeometry(.009, .009, 1, 3), new THREE.MeshBasicMaterial({ color: 0xb8dcf8, transparent: true, opacity: .75 }), RAIN), splash = createInstances(THREE, scene, 'Rain rings', new THREE.TorusGeometry(1, .09, 3, 10).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe0f4ff, transparent: true, opacity: .6 }), 40), wings = createInstances(THREE, scene, 'Butterfly wings', new THREE.CircleGeometry(.13, 6).rotateX(-Math.PI / 2).translate(.12, 0, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), 16);
  for (let i = 0; i < 16; i++) wings.color(i, [0xf8a0c0, 0xf8d060, 0x90c8f8, 0xffffff][Math.floor(i / 2) % 4]);
  let time = 0, shown = -1, wet = true;
  Object.assign(fields, {
    targets: set.targets,
    /** 0..1: the rainbow, its twin above it, and the rain. `bloom` (a Vector3): flowers near it swell. */
    rainbow: 1, twin: 0, rain: 0, bloom: new THREE.Vector3(0, -50, 0),
    update(dt) {
      const step = dt > 0 ? dt : 0, g = fields.green; time += step; set.update(step); first.show(fields.rainbow + (glow > 0 ? .0001 : 0)); second.show(fields.twin);
      if (g !== shown) {
        shown = g; thirsty.material.opacity = 1 - g; thirsty.visible = g < .995;
        for (const { material, dry, wet } of fresh) material.color.copy(DRY.set(dry)).lerp(WET.set(wet), g);
        corn.forEach(([x, z], i) => { const h = (.45 + .65 * ease(g * 1.4 - .4 * hash2(i, 3))) * (.85 + .3 * hash2(i, 5)); stalks.put(i, [x, 0, z], [1, h, 1], [0, i, (1 - g) * .3 * (hash2(i, 7) - .5)]); ears.put(i, [x, h, z], [.08, .16 * (.5 + .5 * g), .08]); });
        trees.forEach(([x, z, s], i) => { const y = heights(x, z), full = .72 + .28 * g; for (let k = 0; k < 3; k++) crowns.put(i * 3 + k, [x + [0, .55, -.5][k] * s, y + [2.5, 1.9, 2][k] * s, z + [0, .2, -.2][k] * s], [1.15 * s * full, .95 * s * full, 1.1 * s * full], [0, i + k, 0]); });
      }
      flowers.forEach(([x, z, s, r], i) => { const near = Math.exp(-((x - fields.bloom.x) ** 2 + (z - fields.bloom.z) ** 2) / 3), open = ease(g * 2.2 - r / 14.5), h = .34 * s * open * (1 + .5 * near) + .0001, sway = .05 * Math.sin(time * 1.6 + x + z), size = .12 * s * open * (1 + 1.1 * near) + .0001; stems.put(i, [x, 0, z], [open + .0001, h, open + .0001]); heads.put(i, [x + sway * h, h, z], size, [sway, i, 0]); hearts.put(i, [x + sway * h, h + size * .42, z], size * .42); });
      // While it is dry, the hidden drops need no work.
      if (fields.rain > 0 || wet) for (let i = 0; i < RAIN; i++) { const k = (hash2(i, 41) + time * (.9 + .35 * hash2(i, 42))) % 1, on = hash2(i, 45) < fields.rain ? 1 : .0001; rain.put(i, [-9 + 18 * hash2(i, 43) + .35 * k, 8.6 * (1 - k), -10 + 14.6 * hash2(i, 44)], [on, .42 * on, on], [0, 0, .04]); }
      if (fields.rain > 0 || wet) for (let i = 0; i < 40; i++) { const beat = time * 1.3 + hash2(i, 51), k = beat % 1, n = Math.floor(beat), on = hash2(i, 52) < fields.rain ? 1 : 0; splash.put(i, [-7 + 14 * hash2(i, n + 3), .05, -7 + 12 * hash2(i + 9, n)], (.05 + .2 * k) * on * Math.sin(Math.PI * k) + .0001); }
      wet = fields.rain > 0;
      for (let i = 0; i < 8; i++) { const a = time * (.35 + .1 * hash2(i, 61)) + i * 2.1, r = 2.6 + 3.4 * hash2(i, 62), x = Math.sin(a) * r, y = .9 + .5 * hash2(i, 63) + .25 * Math.sin(time * 1.7 + i), z = .2 + Math.cos(a) * r * .8 - 1, flap = .2 + .9 * Math.abs(Math.sin(time * 7 + i)), s = ease(g * 3 - 2) * (1 - fields.rain) + .0001; wings.put(i * 2, [x, y, z], s, [0, a, flap]); wings.put(i * 2 + 1, [x, y, z], [-s, s, s], [0, a, -flap]); }
    },
    reset() { time = 0; shown = -1; wet = true; fields.bloom.set(0, -50, 0); set.reset(); fields.update(0); },
  });
  fields.update(0);
  return fields;
}
