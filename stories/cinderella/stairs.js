import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPainter } from '../../core/painter.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { createGreenery } from './greenery.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';

// The palace at midnight, from outside: a wide staircase down to the courtyard, and the clock
// tower behind the roof. Tall things stand more than 7.4 from the middle of the courtyard.
export const STAIRS = Object.freeze({
  foot: -7.4, top: -14.4, height: 3.4, half: 4, steps: 10, wall: -18, door: 1.5, tower: Object.freeze([-8.5, -24]), dial: Object.freeze([-8.5, 13.4, -21.4]),
  coach: Object.freeze({ x: 9, z: -1.6, yaw: 0 }), fountain: Object.freeze([-9.4, -.4]), lamps: Object.freeze([Object.freeze([-6.8, -5.4]), Object.freeze([6.4, -6.2])]), lions: Object.freeze([5.3, -7.9]), roses: Object.freeze([6.4, 7.2]), topiary: Object.freeze([-6.8, 7]),
});
const Q = STAIRS, RISE = Q.height / Q.steps, RUN = (Q.foot - Q.top) / Q.steps;
/** Height under someone's feet at z: exactly the top of a step in the middle of that step. */
export const stairsY = z => Q.height * Math.max(0, Math.min(1, (Q.foot + RUN / 2 - z) / (Q.foot - Q.top)));
/** The middle of step `i` (0 is the lowest): [z, y]. */
export const stepSpot = i => [Q.foot - RUN * (i + .5), RISE * (i + 1)];

/** What the camera must clear at (x, z). */
export function stairsGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (z < Q.wall + .8) return 10; if (Math.abs(x) < Q.half + .5 && z < Q.foot + .4) return stairsY(z) + 1; if (near([Q.lions[0], Q.lions[1]], 1.1) || near([-Q.lions[0], Q.lions[1]], 1.1)) return 2.6;
  if (near([Q.coach.x, Q.coach.z], 2) || near([Q.coach.x, Q.coach.z + 3.9], 1.8)) return 3.3; if (near(Q.fountain, 2.4)) return 2.6; if (Q.lamps.some(spot => near(spot, .7))) return 3.6;
  return near(Q.roses, 1.6) ? 1.2 : near(Q.topiary, 1.6) ? 2.6 : 0;
}

/** The strokes of the numerals I to XII: { hour, x, tilt }, for a bar one unit high. */
export const NUMERALS = Object.freeze(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'].flatMap((text, hour) => {
  const wide = { I: .26, V: .56, X: .56 }, total = [...text].reduce((sum, letter) => sum + wide[letter], 0); let at = -total / 2;
  return [...text].flatMap(letter => { const x = at + wide[letter] / 2; at += wide[letter]; return letter === 'I' ? [{ hour, x, tilt: 0 }] : letter === 'V' ? [{ hour, x: x - .12, tilt: .24 }, { hour, x: x + .12, tilt: -.24 }] : [{ hour, x, tilt: .42 }, { hour, x, tilt: -.42 }]; });
}));

export function createStairs(THREE, scene, kit, { sound = () => {} } = {}) {
  const { box, round, matte } = kit, mesh = (geometry, material, x, y, z, sx = 1, sy = 1, sz = 1, parent = scene) => kit.mesh(geometry, material, x, y, z, sx, sy, sz, parent), props = createPropSet(THREE, scene, sound), { prop } = props;
  const wall = matte(0xc8bcd4), trim = matte(0xece2ee), stone = matte(0xb4aac4), shade = matte(0x8e86a4), roof = matte(0x4c62a8), gold = lambert(THREE, 0xf0c050, { emissive: 0x3a2604 }), glow = lambert(THREE, 0xffe29a, { emissive: 0xd09a38 }), carpet = matte(0xa83c56), leaf = [matte(0x5aa070), matte(0x488c62), matte(0x74b482)], iron = matte(0x4a4860), white = matte(0xffffff), black = matte(0x2a2638), wood = matte(0x7a5648);
  const drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), ring = (r, tube, n = 26) => new THREE.TorusGeometry(r, tube, 6, n).rotateX(Math.PI / 2);
  scene.add(createPatternGround(THREE, { size: 120, segments: 150, jitter: .25, name: 'Palace courtyard', tint(x, z, h) {
    const r = Math.hypot(x, z - .3), avenue = Math.abs(x) < 3.2 && z > 0;
    if (r < 12.4 || avenue) { if (r < 12.4 && r > 11.6 && !avenue) return pickTone([0x8a7c9c, 0x968aa8], h); const slab = (Math.floor((r + 20) / 1.5) + Math.floor((Math.atan2(x, z - .3) / TAU + 1) * Math.max(6, Math.round(r) * 3))) % 3; return pickTone([[0x7c7492, 0x746c8a, 0x847c9a], [0x6c6484, 0x746c8c, 0x645c7c], [0x8a80a0, 0x827898, 0x9288a6]][slab], h); }
    return waves(x * 2.5, z * 2.5 + 4) + (h - .5) * .16 > .82 ? pickTone([0x54484e, 0x605256], h) : pickTone([0x28504c, 0x305c54, 0x38685a, 0x417462], waves(x * 1.3, z * 1.3) + (h - .5) * .4);
  } }));

  // The front of the palace: a wall with a real doorway, and a bright hall behind it.
  const W = Q.wall, floor = Q.height, side = (24 - Q.door) / 2;
  for (const s of [-1, 1]) {
    mesh(box, wall, s * (Q.door + side), 4.6, W - .25, side * 2, 9.2, .5); mesh(box, trim, s * (Q.door + side), 9.3, W - .15, side * 2, .4, .9); mesh(box, trim, s * (Q.door + side), floor + .25, W + .05, side * 2, .5, .2);
    for (let i = 0; i < 5; i++) { const x = s * (4.1 + i * 3.9); mesh(box, glow, x, floor + 2.5, W + .02, 1.3, 2.5, .08); mesh(drum(.65, .65, .08, 16).rotateX(Math.PI / 2), glow, x, floor + 3.75, W + .02); mesh(new THREE.TorusGeometry(.72, .09, 5, 14, Math.PI), trim, x, floor + 3.75, W + .08); mesh(box, trim, x, floor + 1.15, W + .15, 1.8, .16, .35); mesh(box, trim, x, floor + 2.9, W + .08, .08, 3.1, .06); mesh(box, trim, x, floor + 2.6, W + .08, 1.3, .08, .06); mesh(drum(.2, .24, 5.4, 9), trim, x + s * 1.95, floor + 3.1, W + .12); }
    mesh(drum(2, 2.2, 14, 14), wall, s * 25, 7, W); mesh(new THREE.ConeGeometry(2.7, 6, 14), roof, s * 25, 17, W); mesh(drum(1.3, 1.4, 5, 12), wall, s * 13, 11.5, W - 3); mesh(new THREE.ConeGeometry(1.8, 4.4, 12), roof, s * 13, 16.2, W - 3); mesh(round, gold, s * 13, 18.5, W - 3, .22, .3, .22);
    mesh(box, trim, s * (Q.door + .15), floor + 1.8, W + .1, .3, 3.6, .3); mesh(drum(.26, .3, 4.2, 10), trim, s * 2.6, floor + 2.1, W + 1.1); mesh(box, gold, s * 2.6, floor + 4.25, W + 1.1, .7, .16, .7);
  }
  mesh(box, wall, 0, floor + 4.8, W - .25, Q.door * 2, 2.4, .5); mesh(box, trim, 0, floor + 3.65, W + .1, Q.door * 2 + .6, .3, .34); mesh(box, trim, 0, floor + 4.5, W + .8, 6.4, .34, 1.7); // the porch
  const gable = new THREE.Shape(); gable.moveTo(-3.2, 0); gable.lineTo(3.2, 0); gable.lineTo(0, 1.5); gable.closePath(); mesh(new THREE.ExtrudeGeometry(gable, { depth: 1.5, bevelEnabled: false }), wall, 0, floor + 4.67, W + .05); mesh(round, gold, 0, floor + 5.2, W + 1.58, .34, .34, .08);
  mesh(box, roof, 0, 10.4, W - 2.6, 48, 2, 4.6); mesh(box, glow, 0, floor + 2.2, W - 4.6, 9, 4.8, .1); mesh(box, gold, 0, floor + 2.9, W - 4.5, .12, 1.4, .1); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) mesh(round, white, s * (.3 + i * .2), floor + 2.5 + i * .16, W - 4.5, .09, .14, .06);

  // The staircase: steps, carpet, balustrades, and the terrace in front of the door.
  for (let i = 0; i < Q.steps; i++) { const h = RISE * (i + 1), z = Q.foot - RUN * (i + .5); mesh(box, i % 2 ? trim : stone, 0, h / 2, z, Q.half * 2, h, RUN); mesh(box, carpet, 0, h + .012, z, 2.6, .03, RUN + .02); mesh(box, gold, 0, h + .014, z + RUN / 2 - .02, 2.6, .04, .05); }
  mesh(box, stone, 0, floor / 2, (Q.top + W) / 2 - 1.2, 48, floor, Q.top - W + 2.4 - .001); mesh(box, carpet, 0, floor + .012, (Q.top + W) / 2 - 1, 2.6, .03, Q.top - W + 2); const slope = Math.atan2(Q.height, Q.foot - Q.top), long = Math.hypot(Q.height, Q.foot - Q.top);
  for (const s of [-1, 1]) { for (let i = 0; i < Q.steps; i++) mesh(drum(.09, .12, .72, 8), trim, s * (Q.half - .18), RISE * (i + 1) + .36, Q.foot - RUN * (i + .5)); mesh(box, trim, s * (Q.half - .18), Q.height / 2 + .95, (Q.foot + Q.top) / 2 - RUN / 2, .3, .16, long).rotation.x = slope; for (let i = 0; i < 14; i++) mesh(drum(.09, .12, .72, 8), trim, s * (Q.half + .5 + i * 1.4), floor + .36, Q.top - .2); mesh(box, trim, s * (Q.half + 9.7), floor + .8, Q.top - .2, 19.6, .16, .3); mesh(box, trim, s * (Q.half - .1), floor + .6, Q.top - .2, .5, 1.2, .5); mesh(round, gold, s * (Q.half - .1), floor + 1.4, Q.top - .2, .24, .24, .24); }

  // The clock tower. `tower.ring` 0..1 swings the bell, `tower.strike()` flashes the dial.
  const tower = { ring: 0, hands: 0, flash: 0, strike() { tower.flash = 1; } }, [tx, ty, tz] = Q.dial;
  prop('tower', 'Clock tower', Q.tower, 0, { y: 13.4, radius: 3 }, 'strike', object => {
    mesh(box, wall, 0, 8, 0, 5, 16, 5, object); for (const y of [10.6, 16.1]) mesh(box, trim, 0, y, 0, 5.5, .4, 5.5, object); for (const s of [-1, 1]) for (const e of [-1, 1]) { mesh(box, trim, s * 2.45, 8, e * 2.45, .45, 16, .45, object); mesh(box, trim, s * 1.8, 17.7, e * 1.8, .5, 3, .5, object); } mesh(box, trim, 0, 19.3, 0, 4.6, .35, 4.6, object); mesh(new THREE.ConeGeometry(3.5, 5.6, 4).rotateY(Math.PI / 4), roof, 0, 22.2, 0, 1, 1, 1, object); mesh(round, gold, 0, 25.2, 0, .3, .5, .3, object);
    const lit = lambert(THREE, 0xfff2cc, { emissive: 0xa88848 }), low = new THREE.Color(0xa88848), high = new THREE.Color(0xfff0c0), y = ty, z = tz - Q.tower[1]; mesh(drum(2.05, 2.05, .3, 36).rotateX(Math.PI / 2), gold, 0, y, z - .1, 1, 1, 1, object); mesh(drum(1.85, 1.85, .34, 36).rotateX(Math.PI / 2), lit, 0, y, z - .09, 1, 1, 1, object);
    for (const { hour, x, tilt } of NUMERALS) { const a = (hour + 1) / 12 * TAU; mesh(box, black, Math.sin(a) * 1.42 + x * .42, y + Math.cos(a) * 1.42, z + .1, .055, .42, .03, object).rotation.z = tilt; }
    const hand = (name, length, width) => { const one = addGroup(THREE, object, name, 0, y, z + .14); mesh(box, iron, 0, length / 2, 0, width, length, .03, one); mesh(new THREE.OctahedronGeometry(width * 1.5, 0), iron, 0, length, 0, .8, 1.4, .3, one); return one; }, hours = hand('Hour hand', .85, .13), minutes = hand('Minute hand', 1.3, .09); mesh(round, gold, 0, y, z + .17, .14, .14, .06, object);
    const bell = addGroup(THREE, object, 'Tower bell', 0, 19, 0); mesh(drum(.35, .95, 1.4, 16), gold, 0, -1.05, 0, 1, 1, 1, bell); mesh(ring(.95, .1), gold, 0, -1.75, 0, 1, 1, 1, bell); mesh(round, iron, 0, -1.85, 0, .22, .22, .22, bell); let swing = 0, before = 0;
    return (amount, time, phase) => { const dt = Math.max(0, time - before); before = time; tower.flash = Math.max(0, tower.flash - dt * 1.4); swing = Math.max(tower.ring, amount); bell.rotation.z = .42 * swing * Math.sin(phase * .55); minutes.rotation.z = tower.hands * TAU / 60; hours.rotation.z = tower.hands * TAU / 720; lit.emissive.copy(low).lerp(high, Math.max(tower.flash, amount * (.5 + .5 * Math.sin(phase)))); };
  });

  // Two sentries at the door who have fallen asleep on their feet.
  prop('sentries', 'Sleepy sentries', [0, W + 1.9], 0, { y: floor + 1, radius: 1.2 }, 'sentries', object => {
    const blue = matte(0x4f74c4), crew = [-1, 1].map(s => { const who = addGroup(THREE, object, 'Sentry', s * 2.75, floor, 0), skin = matte(s > 0 ? 0xa86c48 : 0xf0c8a4); mesh(drum(.19, .24, .75, 10), blue, 0, 1.02, 0, 1, 1, .8, who); for (const q of [-1, 1]) { mesh(drum(.085, .075, .7, 7), white, q * .11, .36, 0, 1, 1, 1, who); mesh(round, black, q * .11, .07, .05, .1, .08, .16, who); mesh(drum(.06, .055, .6, 7), blue, q * .27, 1.1, .03, 1, 1, 1, who); mesh(box, gold, q * .2, 1.4, 0, .16, .05, .2, who); } mesh(box, gold, 0, .72, 0, .42, .07, .34, who); mesh(drum(.03, .03, 2.6, 6), wood, s * .34, 1.3, .12, 1, 1, 1, who); mesh(new THREE.ConeGeometry(.09, .34, 4), gold, s * .34, 2.7, .12, 1, 1, .5, who);
      const head = addGroup(THREE, who, 'Sentry head', 0, 1.42, 0); mesh(drum(.06, .075, .16, 8), skin, 0, .02, 0, 1, 1, 1, head); mesh(round, skin, 0, .2, 0, .155, .185, .16, head); mesh(round, skin, 0, .19, .16, .028, .03, .03, head); mesh(round, wood, 0, .13, .16, .1, .03, .04, head); mesh(round, blue, 0, .37, 0, .2, .12, .2, head); mesh(round, carpet, 0, .55, 0, .05, .14, .1, head); const eyes = addGroup(THREE, head, 'Sentry eyes', 0, .22, .155); for (const q of [-1, 1]) mesh(round, black, q * .06, 0, 0, .025, .035, .015, eyes); return { who, head, eyes, s }; });
    return (amount, time, phase) => crew.forEach(({ who, head, eyes, s }) => { const nap = 1 - amount; head.rotation.x = nap * (.42 + .08 * Math.sin(time * 1.1 + s)); head.rotation.y = .5 * amount * Math.sin(phase * .6); who.rotation.z = s * .05 * nap * Math.sin(time * .8); who.position.y = floor + .16 * amount * Math.sin(phase * .9 + s) ** 2; eyes.scale.y = .15 + .95 * amount; });
  });
  // Stone lions at the foot of the stairs: they yawn and lift a paw.
  prop('lions', 'Stone lions', [0, Q.lions[1]], 0, { y: 1.2, radius: .1 }, 'lions', object => {
    const pair = [-1, 1].map(s => { const lion = addGroup(THREE, object, 'Stone lion', s * Q.lions[0], 0, 0, -s * .3); mesh(box, stone, 0, .4, 0, 1.15, .8, 1.7, lion); mesh(box, trim, 0, .82, 0, 1.3, .1, 1.85, lion); mesh(round, shade, 0, 1.25, -.25, .36, .4, .5, lion); mesh(round, shade, 0, 1.5, .1, .33, .48, .32, lion); for (const q of [-1, 1]) { mesh(round, shade, q * .28, 1.02, -.4, .18, .18, .32, lion); if (q !== s) mesh(drum(.11, .13, .65, 8), shade, q * .17, 1.17, .4, 1, 1, 1, lion); } mesh(round, stone, s * -.4, 1.05, -.75, .1, .1, .22, lion);
      const paw = addGroup(THREE, lion, 'Lion paw', s * .17, 1.45, .36); mesh(drum(.11, .13, .6, 8), shade, 0, -.28, .03, 1, 1, 1, paw); mesh(round, stone, 0, -.55, .09, .14, .09, .18, paw); const head = addGroup(THREE, lion, 'Lion head', 0, 1.98, .28); mesh(round, shade, 0, 0, -.05, .42, .44, .26, head); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; mesh(round, stone, Math.sin(a) * .36, Math.cos(a) * .38, -.03, .13, .13, .16, head); } mesh(round, stone, 0, -.02, .12, .25, .27, .22, head); mesh(round, stone, 0, -.08, .3, .14, .1, .12, head); mesh(round, black, 0, -.03, .41, .05, .035, .03, head); for (const q of [-1, 1]) { mesh(round, black, q * .1, .07, .32, .03, .04, .02, head); mesh(round, shade, q * .2, .28, .05, .09, .1, .06, head); } const jaw = addGroup(THREE, head, 'Lion jaw', 0, -.15, .2); mesh(round, stone, 0, -.03, .08, .11, .05, .11, jaw); return { head, jaw, paw, s }; });
    return (amount, time, phase) => pair.forEach(({ head, jaw, paw, s }) => { head.rotation.x = -.3 * amount; head.rotation.y = .3 * amount * Math.sin(phase * .4 + s); jaw.rotation.x = .75 * amount; paw.rotation.x = -.9 * amount * (.7 + .3 * Math.sin(phase * .8)); });
  });
  // The fountain; `fountain.dance` 0..1 sends its water high up in turning arches.
  const fountain = { dance: 0 };
  prop('fountain', 'Fountain', Q.fountain, 0, { y: 1.1, radius: 1.8 }, 'splash', object => {
    const water = lambert(THREE, 0x5a94cc, { emissive: 0x14305c }); mesh(drum(2.1, 2.2, .55, 28), stone, 0, .27, 0, 1, 1, 1, object); mesh(ring(2.05, .14, 30), trim, 0, .56, 0, 1, 1, 1, object); mesh(drum(1.92, 1.92, .04, 28), water, 0, .57, 0, 1, 1, 1, object); mesh(drum(.22, .38, 1.1, 10), trim, 0, .95, 0, 1, 1, 1, object); mesh(drum(.95, .35, .3, 18), stone, 0, 1.55, 0, 1, 1, 1, object); mesh(ring(.92, .07, 22), trim, 0, 1.7, 0, 1, 1, 1, object); mesh(drum(.86, .86, .03, 18), water, 0, 1.7, 0, 1, 1, 1, object); mesh(drum(.1, .16, .5, 8), trim, 0, 1.95, 0, 1, 1, 1, object); mesh(round, gold, 0, 2.24, 0, .15, .15, .15, object);
    const drops = createInstances(THREE, object, 'Fountain drops', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xc4ecff }), 120); let turn = 0, before = 0;
    return (amount, time) => { const high = Math.max(fountain.dance, .6 * amount); turn += Math.max(0, time - before) * (.15 + 1.1 * high); before = time; for (let i = 0; i < 120; i++) { const jet = i % 10, u = (time * .55 + (i - jet) / 120 + jet * .37) % 1, a = jet / 10 * TAU + turn, r = .1 + 1.55 * u, top = .45 + 2.5 * high * (.75 + .25 * Math.sin(time * 1.8 + jet * 1.3)); drops.put(i, [Math.sin(a) * r, 2.25 + 4 * top * u * (1 - u) - 1.65 * u * u, Math.cos(a) * r], .055 + .045 * high); } };
  });
  prop('lamps', 'Courtyard lamps', [0, 0], 0, { y: 1.9, radius: .8 }, 'lantern', object => {
    const skin = lambert(THREE, 0xffe08a, { emissive: 0xc8912a }), low = new THREE.Color(0xc8912a), high = new THREE.Color(0xffe8b0), heads = Q.lamps.map(([x, z]) => { mesh(drum(.24, .34, .3, 8), iron, x, .15, z, 1, 1, 1, object); mesh(drum(.06, .09, 2.5, 8), iron, x, 1.4, z, 1, 1, 1, object); const one = addGroup(THREE, object, 'Lamp head', x, 2.65, z); mesh(drum(.24, .16, .5, 6), skin, 0, .3, 0, 1, 1, 1, one); mesh(new THREE.ConeGeometry(.36, .32, 6), iron, 0, .7, 0, 1, 1, 1, one); mesh(round, gold, 0, .9, 0, .06, .09, .06, one); mesh(drum(.24, .2, .07, 6), iron, 0, .03, 0, 1, 1, 1, one); return one; });
    return (amount, time, phase) => { skin.emissive.copy(low).lerp(high, amount); heads.forEach((one, i) => { one.rotation.z = .22 * amount * Math.sin(phase * .6 + i); }); };
  });
  const roses = { open: 0 };
  prop('roses', 'Rose bed', Q.roses, -.7, { y: .7, radius: 1.35 }, 'petals', object => {
    mesh(drum(1.6, 1.7, .3, 20), stone, 0, .15, 0, 1, 1, .72, object); mesh(drum(1.45, 1.45, .06, 20), matte(0x54484e), 0, .3, 0, 1, 1, .72, object); const reds = [matte(0xe0607c), matte(0xf49ab4), matte(0xfbe4ec)];
    const flowers = Array.from({ length: 11 }, (_, i) => { const a = i * 2.39996, r = 1.15 * Math.sqrt((i + .3) / 11), one = addGroup(THREE, object, 'Rose', Math.sin(a) * r, .32, Math.cos(a) * r * .72), h = .45 + .3 * hash2(i, 3); mesh(drum(.02, .03, h, 5), leaf[1], 0, h / 2, 0, 1, 1, 1, one); mesh(round, leaf[i % 3], 0, .14, 0, .24, .15, .22, one); mesh(round, leaf[2], .08, h * .7, 0, .09, .03, .05, one); const bloom = addGroup(THREE, one, 'Rose bloom', 0, h + .06, 0); mesh(round, reds[i % 3], 0, 0, 0, .12, .1, .12, bloom); for (let j = 0; j < 5; j++) { const b = j / 5 * TAU; mesh(round, reds[i % 3], Math.sin(b) * .1, -.01, Math.cos(b) * .1, .08, .09, .08, bloom); } return { one, bloom }; });
    return (amount, time, phase) => flowers.forEach(({ one, bloom }, i) => { bloom.scale.setScalar(1 + .7 * Math.max(roses.open, amount * (.6 + .4 * Math.sin(phase * .7 - i * .6)))); one.rotation.z = .05 * Math.sin(time * 1.1 + i); });
  });
  // A peacock cut out of a bush, which opens its tail.
  prop('topiary', 'Peacock bush', Q.topiary, 2.3, { y: 1.2, radius: 1.25 }, 'hedge', object => {
    mesh(drum(.75, .6, .6, 14), stone, 0, .3, 0, 1, 1, 1, object); mesh(ring(.75, .07, 20), trim, 0, .6, 0, 1, 1, 1, object); mesh(round, leaf[1], 0, .95, 0, .55, .5, .7, object); const neck = addGroup(THREE, object, 'Peacock neck', 0, 1.15, .45); mesh(drum(.13, .24, .8, 9), leaf[0], 0, .35, .05, 1, 1, 1, neck); mesh(round, leaf[2], 0, .82, .1, .18, .18, .2, neck); mesh(new THREE.ConeGeometry(.07, .22, 6).rotateX(Math.PI / 2), gold, 0, .8, .36, 1, 1, 1, neck); for (let i = 0; i < 3; i++) mesh(round, leaf[2], (i - 1) * .09, 1.1 - Math.abs(i - 1) * .03, .06, .04, .07, .04, neck); for (const q of [-1, 1]) mesh(round, black, q * .15, .87, .2, .03, .035, .03, neck);
    const plumes = Array.from({ length: 9 }, (_, i) => { const plume = addGroup(THREE, object, 'Peacock plume', 0, .95, -.45); mesh(round, leaf[i % 3], 0, .75, 0, .2, .75, .09, plume); mesh(round, i % 2 ? matte(0xf49ab4) : matte(0xfbe4ec), 0, 1.25, .08, .1, .12, .05, plume); return { plume, a: (i - 4) / 4 }; }); return (amount, time, phase) => { for (const { plume, a } of plumes) { plume.rotation.z = -a * (.35 + 1.05 * amount) + .04 * amount * Math.sin(phase + a * 4); plume.rotation.x = -.75 + .6 * amount; } neck.rotation.y = .12 * Math.sin(time * .7) + .35 * amount * Math.sin(phase * .5); };
  });
  for (const { id, object } of props.targets) if (id === 'sentries' || id === 'lions') mergeColoredParts(THREE, object);
  // Tap areas for the pairs: on the one that the camera sees best.
  const area = id => props.targets.find(target => target.id === id).hit; area('lions').position.set(-Q.lions[0], 1.3, 0); area('lions').scale.setScalar(12); area('lamps').position.set(Q.lamps[0][0], 2.4, Q.lamps[0][1]); area('sentries').position.x = -2.75;

  // Hedges, cypress trees and the stars round the courtyard; the avenue stays open.
  const hedge = createInstances(THREE, scene, 'Courtyard hedge', new THREE.IcosahedronGeometry(1, 1), leaf[0], 64), stars = createInstances(THREE, scene, 'Night stars', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff6d0, fog: false }), 170), cypress = [];
  for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, row = i >> 1, avenue = row < 9, a = (row - 9) / 8 * 1.5 + 1.1, x = avenue ? s * 5.2 : s * Math.sin(a) * 19, z = avenue ? 14.5 + row * 4 : Math.cos(a) * 17 + 2; if (z > Q.top + 1) cypress.push([x, z, 4 + 1.8 * hash2(i, 4), 'poplar']); }
  createGreenery(THREE, scene, { season: 'night', from: 24, count: 190, tufts: 1700, reach: 26, pines: .25, poplars: .3, near: cypress,
    open: (x, z) => Math.hypot(x, z - .3) > 14.3 && !(Math.abs(x) < 3.6 && z > 0) && z > Q.top + .5,
    trees: (x, z) => Math.abs(x) > 8 && z > Q.top + 2 || z < -34 && Math.abs(x) > 30 });
  for (let i = 0; i < 64; i++) { const a = .35 + (i + .5) / 64 * (TAU - .7), x = Math.sin(a) * 13.4, z = .3 + Math.cos(a) * 13.4; hedge.put(i, [x, .5, z], z < Q.foot - 4 ? .001 : [.8, .62 + .1 * hash2(i, 5), .8], [0, i, 0]); }
  // Ivy on the palace wall, and urns full of roses on the balustrade: one painted mesh.
  const ivy = createPainter(THREE), sprig = new THREE.OctahedronGeometry(1, 0), greens = [0x4a8a66, 0x3c7658, 0x5ea076], bloom = [0xf49ab4, 0xfbe4ec, 0xe0607c];
  for (const s of [-1, 1]) for (let col = 0; col < 5; col++) { const x0 = s * (6.05 + col * 3.9), tall = 3.2 + 2 * hash2(col, s + 3); for (let i = 0; i < 26; i++) { const u = i / 25, x = x0 + (.75 - .4 * u) * (2 * hash2(i, col) - 1), y = floor + .2 + tall * u; ivy.add(sprig, i % 9 === 4 ? bloom[i % 3] : greens[i % 3], { at: [x, y, W + .1 + .12 * hash2(col, i)], turn: [i, 0, i * 1.7], scale: [.2, .15, .08] }); } }
  for (const s of [-1, 1]) for (const [x, y, z] of [[s * (Q.half - .18), RISE * 1 + .95, Q.foot + .15], [s * (Q.half + 3.5), floor + .88, Q.top - .2], [s * (Q.half + 8), floor + .88, Q.top - .2], [s * (Q.half + 12.5), floor + .88, Q.top - .2]]) {
    for (const [dy, a, b, h] of [[.05, .2, .24, .1], [.18, .09, .16, .16], [.4, .32, .12, .3], [.56, .35, .32, .05]]) ivy.add(drum(a, b, h, 10), 0xece2ee, { at: [x, y + dy, z] });
    for (let i = 0; i < 16; i++) { const a = i * 2.39996, r = .3 * Math.sqrt((i + .5) / 16); ivy.add(sprig, i % 3 === 2 ? greens[i % 3] : bloom[i % 3], { at: [x + Math.sin(a) * r, y + .78 - r * .5, z + Math.cos(a) * r], turn: [i, i, 0], scale: [.12, .1, .12] }); }
  }
  ivy.mesh('Ivy and urns', scene);
  for (let i = 0; i < 170; i++) { const a = i * 2.39996, up = .16 + .8 * hash2(i, 4), flat = Math.sqrt(1 - up * up) * 82; stars.put(i, [Math.sin(a) * flat, up * 82, Math.cos(a) * flat], .16 + .28 * hash2(i, 9) ** 3); }
  return { tower, fountain, roses, targets: props.targets, update(dt) { props.update(dt); }, reset() { tower.ring = tower.hands = tower.flash = fountain.dance = roses.open = 0; props.reset(); } };
}
