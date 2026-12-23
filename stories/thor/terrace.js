import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, arc, createInstances, createPropSet, ease, lambert } from './props.js';

// The wedding place of the giants: a round terrace of stone and ice on a mountain top, open to
// the sky, with cliffs all round, a sea of clouds below and snow banks to hide behind.
export const TERRACE = Object.freeze({
  radius: 8.4, edge: 19, gate: Object.freeze([-.7, -4.6]), bell: Object.freeze([-5.2, -3.2]), heart: Object.freeze([4.2, .5]), fire: Object.freeze([-4, 1.9]), sled: Object.freeze([6.4, -2.6]), puffins: Object.freeze([-3.1, -1.6]), horn: Object.freeze([-7, .2]), cushion: Object.freeze([1.25, 1.35]),
  banks: Object.freeze([[3.5, -12.2, 3.2], [-3.7, -12, 3.4]].map(Object.freeze)),
});
const A = TERRACE;
const heights = (x, z) => { const r = Math.hypot(x, z); return r < 9.4 ? 0 : r < A.edge ? Math.min(1, (r - 9.4) / 4) * (.25 + .35 * waves(x * .4, z * .4)) : -Math.min(16, (r - A.edge) * 4.5); };

export function terraceGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (near(A.gate, 2.9) && Math.abs(z - A.gate[1]) < 1) return 5.4; if (near(A.bell, 1.6)) return 4.6; if (near(A.heart, 1.2)) return 2.7; if (near(A.fire, 1)) return 2; if (near(A.sled, 1.7)) return 2.4; if (near(A.puffins, 1.1)) return 1.2; if (near(A.horn, 1.5)) return 2.4; if (near(A.cushion, .7)) return 1.1;
  if (A.banks.some(([bx, bz, r]) => Math.hypot(x - bx, z - bz) < r + 1)) return 4.8;
  return Math.max(0, heights(x, z));
}

export function createTerrace(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, facet, matte } = kit, gold = lambert(THREE, 0xe8b23c, { emissive: 0x2a1a00 }), ice = lambert(THREE, 0x9fdcf4, { emissive: 0x1c4a60 }), pale = lambert(THREE, 0xd4eefa, { emissive: 0x24384a }), snow = lambert(THREE, 0xf6faff, { emissive: 0x182238 }), stone = matte(0x8490ac), shade = matte(0x6a7694), wood = matte(0x8a5a40), dark = matte(0x563a32), red = matte(0xc8506c), pink = matte(0xf4a0b8), white = matte(0xffffff), leaf = matte(0x5a9a78), black = matte(0x2a2838), orange = matte(0xf0943a), blue = matte(0x4a78b8);
  const drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), ring = (r, t, n = 26, part = TAU) => new THREE.TorusGeometry(r, t, 6, n, part), roses = [red, pink, white, leaf];
  scene.add(createPatternGround(THREE, { size: 60, segments: 150, jitter: .16, name: 'Terrace ground', smooth: (x, z) => Math.hypot(x, z) < 9, height: heights,
    tint(x, z, h) {
      const r = Math.hypot(x, z - .8), a = Math.atan2(x, z - .8);
      if (Math.hypot(x, z) > A.edge) return pickTone([0x6c7898, 0x7c88a8, 0x5e6a8a], h);
      if (Math.hypot(x, z) > A.radius) return Math.hypot(x, z) < A.radius + .4 ? 0x7884a4 : pickTone([0xe2eafa, 0xf0f5ff, 0xd6e0f6, 0xfbfdff], waves(x * .9, z * .9) * .75 + h * .25);
      if (r > 3 && r < 3.35 || r > 4.3 && r < 4.6) return 0xe0b04c;
      if (r >= 3.35 && r <= 4.3) return Math.abs(Math.sin(a * 8)) > .86 || Math.abs(Math.sin(a * 8 + r * 6)) < .16 ? 0x9ce4f8 : 0x5a6c98; // a ring of runes
      if (r < 3) return Math.cos(a * 6) > r / 3 * 1.6 - .5 ? pickTone([0xb8dcf0, 0xc8e8f8], h) : pickTone([0x8ca4cc, 0x98b0d6], h);
      return pickTone([0x98a4c0, 0xa8b4d0, 0x8a96b4, 0xb4c0da], hash2(Math.floor(r / 1.05), Math.floor((a + Math.PI) * 5 + Math.floor(r / 1.05) * .5)) * .8 + h * .2);
    } }));
  // A low wall with posts and snow round the back; two banks to hide behind; peaks in the clouds.
  for (let i = 0; i < 26; i++) { const a = .62 + i / 25 * (TAU - 1.24), x = Math.sin(a) * 9, z = Math.cos(a) * 9; if (A.banks.some(([bx, bz]) => Math.abs(Math.atan2(bx, bz) - Math.atan2(x, z)) < .42)) continue; const block = mesh(box, i % 2 ? stone : shade, x, .38, z, 1.9, .76, .6); block.rotation.y = a; const cap = mesh(round, snow, x, .78, z, 1, .16, .4); cap.rotation.y = a; if (i % 4 === 0) { mesh(drum(.3, .38, 1.7, 8), stone, x, .85, z, 1, 1, 1); mesh(new THREE.ConeGeometry(.42, .9, 6), ice, x, 2.1, z, 1, 1, 1); } }
  for (const [x, z, r] of A.banks) { mesh(round, snow, x, .2, z, r, 2.35, 1.5); mesh(round, snow, x - r * .55, .1, z + .4, r * .6, 1.6, 1.2); mesh(round, snow, x + r * .5, .1, z + .3, r * .62, 1.8, 1.2); for (let i = 0; i < 5; i++) mesh(facet, shade, x - r * .9 + i * r * .45, .2, z + 1.4, .5, .4, .4); }
  const cone = new THREE.ConeGeometry(.5, 1, 7), COUNT = 15, peaks = createInstances(THREE, scene, 'Far peaks', cone, lambert(THREE, 0x6c80b4), COUNT), caps = createInstances(THREE, scene, 'Far snow caps', cone, lambert(THREE, 0xf4f8ff, { emissive: 0x283048 }), COUNT);
  for (let i = 0; i < COUNT; i++) { const a = i / COUNT * TAU + .3 * hash2(i, 1), r = 48 + 18 * hash2(i, 2), h = 24 + 18 * hash2(i, 3), w = 24 + 12 * hash2(i, 4), x = Math.sin(a) * r, z = Math.cos(a) * r; peaks.put(i, [x, h / 2 - 12, z], [w, h, w], [0, i, 0]); caps.put(i, [x, h - 12 - h * .2, z], [w * .44, h * .42, w * .44], [0, i, 0]); }

  const set = createPropSet(THREE, scene, sound), { prop } = set;
  prop('rose-gate', 'Rose gate', A.gate, 0, { y: 2.6, radius: 2.1 }, 'bloom', object => {
    for (const s of [-1, 1]) { mesh(drum(.26, .34, 3, 8), ice, s * 2, 1.5, 0, 1, 1, 1, object); mesh(drum(.46, .5, .3, 8), gold, s * 2, .15, 0, 1, 1, 1, object); mesh(drum(.4, .4, .2, 8), gold, s * 2, 3, 0, 1, 1, 1, object); } mesh(ring(2, .24, 24, Math.PI), ice, 0, 3, 0, 1, 1, 1, object);
    const flowers = Array.from({ length: 21 }, (_, i) => { const a = i / 20 * Math.PI, flower = addGroup(THREE, object, 'Gate rose', Math.cos(a) * 2, 3 + Math.sin(a) * 2, .24); mesh(round, roses[i % 4], 0, 0, 0, .25, .24, .16, flower); if (i % 4 < 3) mesh(round, gold, 0, 0, .13, .07, .07, .06, flower); return flower; }); for (const s of [-1, 1]) for (let i = 0; i < 8; i++) mesh(round, roses[i % 4], s * 2 + .28 * Math.sin(i * 1.3), .5 + i * .33, .28 * Math.cos(i * 1.3), .16, .15, .15, object);
    const petals = createInstances(THREE, object, 'Gate petals', new THREE.OctahedronGeometry(1, 0), pink, 18);
    return (amount, time, phase) => { flowers.forEach((flower, i) => flower.scale.setScalar(1 + .05 * Math.sin(time * 1.6 + i) + .35 * amount * Math.sin(phase * .7 - i * .5) ** 2)); for (let i = 0; i < 18; i++) { const k = (phase * .05 + hash2(i, 3)) % 1; petals.put(i, [-1.8 + 3.6 * hash2(i, 1) + .3 * Math.sin(phase * .4 + i), 4.6 - 4.4 * k, .3 + .6 * hash2(i, 2)], .09 * amount * Math.sin(Math.PI * k) + .0001, [phase * .2, i, 0]); } };
  });
  prop('wedding-bell', 'Great bell', A.bell, .5, { y: 2.3, radius: 1.4 }, 'bigBell', object => {
    for (const s of [-1, 1]) { mesh(box, dark, s * 1.15, 1.8, 0, .28, 3.6, .3, object); mesh(box, dark, s * .8, 3, 0, .2, 1.2, .2, object).rotation.z = s * .8; mesh(round, snow, s * 1.15, .1, 0, .6, .25, .55, object); } mesh(box, wood, 0, 3.6, 0, 3, .3, .4, object); mesh(box, snow, 0, 3.8, 0, 3.1, .14, .5, object);
    const bell = addGroup(THREE, object, 'Bell body', 0, 3.4, 0); mesh(drum(.3, .55, .8, 14), gold, 0, -.75, 0, 1, 1, 1, bell); mesh(drum(.55, .8, .35, 14), gold, 0, -1.32, 0, 1, 1, 1, bell); mesh(round, gold, 0, -.35, 0, .32, .22, .32, bell); mesh(drum(.05, .05, .3, 6), dark, 0, -.12, 0, 1, 1, 1, bell); const tongue = addGroup(THREE, bell, 'Bell tongue', 0, -.8, 0); mesh(drum(.05, .05, .7, 6), dark, 0, -.35, 0, 1, 1, 1, tongue); mesh(round, dark, 0, -.78, 0, .16, .18, .16, tongue);
    return (amount, time, phase) => { bell.rotation.z = .02 * Math.sin(time * .9) + .42 * amount * Math.sin(phase * .75); tongue.rotation.z = -.35 * amount * Math.sin(phase * .75 - .6); };
  });
  prop('ice-heart', 'Ice heart', A.heart, -.6, { y: 1.3, radius: 1.15 }, 'ice', object => {
    const shape = new THREE.Shape(); shape.moveTo(0, -.5); shape.bezierCurveTo(-.9, .1, -.5, .75, 0, .3); shape.bezierCurveTo(.5, .75, .9, .1, 0, -.5); const glass = lambert(THREE, 0x9fdcf4, { emissive: 0x1c4a60 }), glow = new THREE.Color(0xf05a90), cold = new THREE.Color(0x1c4a60); mesh(drum(.62, .75, .5, 8), stone, 0, .25, 0, 1, 1, 1, object); mesh(round, snow, 0, .5, 0, .62, .12, .62, object);
    const heart = addGroup(THREE, object, 'Heart of ice', 0, 1.42, 0); mesh(new THREE.ExtrudeGeometry(shape, { depth: .24, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 1, curveSegments: 6 }), glass, 0, 0, -.16, 1.5, 1.5, 1.5, heart);
    return (amount, time, phase) => { heart.rotation.y = .3 * Math.sin(time * .6) + .5 * amount * Math.sin(phase * .4); heart.scale.setScalar(1 + .16 * amount * Math.sin(phase) ** 2); glass.emissive.copy(cold).lerp(glow, .75 * amount); };
  });
  prop('fire-bowl', 'Fire bowl', A.fire, 0, { y: 1, radius: 1 }, 'fire', object => {
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU, leg = mesh(drum(.06, .08, 1, 6), dark, Math.sin(a) * .36, .48, Math.cos(a) * .36, 1, 1, 1, object); leg.rotation.set(-.3 * Math.cos(a), 0, .3 * Math.sin(a)); } mesh(drum(.7, .35, .4, 14), gold, 0, 1.05, 0, 1, 1, 1, object); mesh(drum(.62, .62, .06, 14), dark, 0, 1.24, 0, 1, 1, 1, object);
    const colors = [0xff9a3c, 0xffd868].map(color => new THREE.MeshBasicMaterial({ color })), flames = [[0, 0, 1], [-.25, .12, .7], [.26, .06, .75], [.02, .28, .6]].map(([x, z, h], i) => { const flame = addGroup(THREE, object, 'Bowl flame', x, 1.25, z); mesh(new THREE.ConeGeometry(.22, h, 6), colors[i % 2], 0, h / 2, 0, 1, 1, 1, flame); return flame; }), sparks = createInstances(THREE, object, 'Bowl sparks', new THREE.OctahedronGeometry(1, 0), colors[1], 12);
    return (amount, time, phase) => { flames.forEach((flame, i) => { flame.scale.y = 1 + .15 * Math.sin(time * 5 + i * 2) + .7 * amount; flame.rotation.z = .1 * Math.sin(time * 3 + i); }); for (let i = 0; i < 12; i++) { const k = (time * .4 + hash2(i, 9)) % 1; sparks.put(i, [.6 * Math.sin(i * 2.4) * k, 1.5 + (1.3 + amount) * k, .6 * Math.cos(i * 2.4) * k], (.03 + .05 * amount) * Math.sin(Math.PI * k) + .0001); } };
  });
  prop('gift-sled', 'Sled of gifts', A.sled, -1, { y: 1, radius: 1.5 }, 'goatBell', object => {
    const sled = addGroup(THREE, object, 'Sled'); for (const s of [-1, 1]) { mesh(box, gold, s * .7, .1, 0, .1, .12, 2.6, sled); mesh(ring(.35, .06, 12, Math.PI).rotateY(Math.PI / 2), gold, s * .7, .42, 1.3, 1, 1, 1, sled); for (const z of [-.8, .6]) mesh(box, dark, s * .7, .32, z, .1, .4, .1, sled); } mesh(box, red, 0, .56, 0, 1.6, .16, 2.5, sled); mesh(box, wood, 0, .95, -1.2, 1.6, .8, .12, sled);
    const gifts = [[-.35, .1, .75, blue, white], [.4, .5, .6, leaf, red], [.25, -.55, .8, pink, gold], [-.45, -.7, .6, white, red]].map(([x, z, s, color, ribbon]) => { const gift = addGroup(THREE, sled, 'Sled gift', x, .64, z); mesh(box, color, 0, s / 2, 0, s, s, s, gift); mesh(box, ribbon, 0, s / 2, 0, s * .18, s + .02, s + .02, gift); mesh(box, ribbon, 0, s / 2, 0, s + .02, s + .02, s * .18, gift); for (const u of [-1, 1]) mesh(round, ribbon, u * s * .16, s + .06, 0, s * .17, s * .11, s * .08, gift); return gift; });
    return (amount, time, phase) => { sled.rotation.x = .05 * amount * Math.sin(phase * .8); gifts.forEach((gift, i) => { gift.position.y = .64 + arc(.5 + .5 * Math.sin(phase * .9 + i * 1.3), .45) * amount; gift.rotation.y = .3 * amount * Math.sin(phase * .6 + i); }); };
  });
  prop('puffins', 'Puffins', A.puffins, .7, { y: .5, radius: .95 }, 'puffins', object => {
    const birds = [[-.55, .15], [.05, -.2], [.6, .2]].map(([x, z], i) => { const bird = addGroup(THREE, object, 'Puffin', x, 0, z, .3 - i * .3), body = addGroup(THREE, bird, 'Puffin body', 0, .1, 0); mesh(round, black, 0, .3, -.03, .24, .32, .22, body); mesh(round, white, 0, .27, .06, .19, .27, .17, body); mesh(round, black, 0, .66, 0, .18, .17, .17, body); mesh(round, white, 0, .66, .07, .14, .12, .12, body); mesh(new THREE.ConeGeometry(.09, .22, 5).rotateX(Math.PI / 2), orange, 0, .64, .25, .6, 1.2, 1, body); mesh(box, red, 0, .64, .24, .06, .13, .04, body); for (const s of [-1, 1]) { mesh(round, black, s * .07, .71, .175, .025, .03, .015, body); mesh(round, orange, s * .09, -.06, .08, .08, .03, .12, body); } const wings = [-1, 1].map(s => { const wing = addGroup(THREE, body, 'Puffin wing', s * .21, .44, 0); mesh(round, black, s * .02, -.16, 0, .05, .2, .12, wing); return { wing, s }; }); return { body, wings, i }; });
    return (amount, time, phase) => { for (const { body, wings, i } of birds) { body.position.y = .1 + .4 * amount * Math.sin(phase * .9 + i * .8) ** 2; body.rotation.z = .08 * Math.sin(time * 2.2 + i) + .12 * amount * Math.sin(phase + i); for (const { wing, s } of wings) wing.rotation.z = s * (.12 + 1.1 * amount * (.55 + .45 * Math.sin(phase * 1.2 + i))); } };
  });
  prop('giant-horn', 'Horn of the giants', A.horn, 1.2, { y: 1.1, radius: 1.4 }, 'horn', object => {
    for (const x of [-.7, .7]) for (const s of [-1, 1]) mesh(box, dark, x, .55, s * .22, .12, 1.25, .12, object).rotation.x = s * .32; const horn = addGroup(THREE, object, 'Horn body', 0, 1.25, 0), bone = matte(0xf0e2c4), tan = matte(0xd8bc90); for (let i = 0; i < 9; i++) { const k = i / 8, r = .12 + .4 * k ** 1.6; mesh(drum(r * .9, r, .36, 10).rotateZ(Math.PI / 2 + .1), i % 2 ? bone : tan, -1.35 + i * .33, .28 * (2 * k - 1) ** 2, 0, 1, 1, 1, horn).rotation.z = .5 * (2 * k - 1); } for (const [x, y, r] of [[-1.2, .22, .19], [.35, .02, .32], [1.35, .3, .55]]) mesh(ring(r, .05, 16).rotateY(Math.PI / 2), gold, x, y, 0, 1, 1, 1, horn);
    const notes = createInstances(THREE, object, 'Horn puffs', new THREE.IcosahedronGeometry(1, 0), snow, 8);
    return (amount, time, phase) => { horn.scale.setScalar(1 + .07 * amount * Math.sin(phase * 1.1)); horn.rotation.z = .1 * amount; for (let i = 0; i < 8; i++) { const k = (phase * .07 + i / 8) % 1; notes.put(i, [1.6 + 1.5 * k, 1.7 + .9 * k, .3 * Math.sin(i * 2.4)], (.08 + .16 * k) * amount * Math.sin(Math.PI * k) + .0001); } };
  });
  prop('cushion', 'Velvet cushion', A.cushion, -.3, { y: .6, radius: .55 }, 'spark', object => {
    mesh(drum(.27, .36, .55, 8), ice, 0, .28, 0, 1, 1, 1, object); for (const y of [.05, .56]) mesh(drum(.38, .38, .08, 8), gold, 0, y, 0, 1, 1, 1, object); const pad = addGroup(THREE, object, 'Cushion pad', 0, .68, 0); mesh(round, red, 0, 0, 0, .44, .13, .4, pad); for (const s of [-1, 1]) for (const f of [-1, 1]) mesh(round, gold, s * .36, 0, f * .32, .05, .07, .05, pad); const stars = createInstances(THREE, object, 'Cushion stars', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xc8ecff }), 9);
    return (amount, time, phase) => { pad.scale.y = 1 + .3 * amount * Math.sin(phase); for (let i = 0; i < 9; i++) { const k = (phase * .06 + i / 9) % 1; stars.put(i, [.4 * Math.sin(i * 2.4), .8 + .9 * k, .4 * Math.cos(i * 2.4)], .06 * amount * Math.sin(Math.PI * k) + .0001, [0, phase * .3, 0]); } };
  });

  // What the hammer does to the ground: a ring of light runs out and ice shoots up and sinks.
  const wave = addGroup(THREE, scene, 'Shock ring', 0, .06, .8), light = new THREE.MeshBasicMaterial({ color: 0xbfeaff, transparent: true, opacity: .8, depthWrite: false }); mesh(ring(1, .05, 40).rotateX(Math.PI / 2), light, 0, 0, 0, 1, 1, 1, wave);
  const SPIKES = 22, spikes = createInstances(THREE, scene, 'Ice spikes', new THREE.ConeGeometry(.28, 1.4, 5), ice, SPIKES), flakes = createInstances(THREE, scene, 'Terrace snow', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), 130);
  let time = 0;
  const terrace = {
    targets: set.targets,
    /** Seconds since the hammer hit the ground (negative: nothing). */
    shock: -1,
    update(dt) {
      const step = dt > 0 ? dt : 0, t = terrace.shock; time += step; set.update(step);
      const k = t < 0 ? 1 : Math.min(1, t / 1.3); wave.visible = k < 1; wave.scale.set(.4 + 7 * k, 1, .4 + 7 * k); light.opacity = .8 * (1 - k);
      for (let i = 0; i < SPIKES; i++) { const a = i / SPIKES * TAU + .2, far = i % 2 ? 3.8 : 2.7, up = t < 0 ? 0 : ease((t - far * .13) / .3) * (1 - ease((t - 1.7 - .1 * (i % 4)) / .8)), high = .7 + .5 * hash2(i, 3), ahead = Math.cos(a) > .55 ? .0001 : 1; spikes.put(i, [Math.sin(a) * far, -.72 * high + 1.35 * high * up, .8 + Math.cos(a) * far], up > .01 ? high * ahead : .0001, [.2 * Math.cos(a), 0, -.2 * Math.sin(a)]); }
      for (let i = 0; i < 130; i++) { const f = (time * (.05 + .03 * hash2(i, 1)) + hash2(i, 2)) % 1; flakes.put(i, [-12 + 24 * hash2(i, 3) + .5 * Math.sin(time * .7 + i), 8 * (1 - f), -12 + 22 * hash2(i, 4)], (.02 + .025 * hash2(i, 5)) * ease(f * 8)); }
    },
    reset() { time = 0; terrace.shock = -1; set.reset(); terrace.update(0); },
  };
  terrace.update(0);
  return terrace;
}

/** How high something must leap at depth z to clear the snow banks. */
export const leapAt = (z, end) => 2.9 * Math.sin(Math.PI * Math.max(0, Math.min(1, (z + 8.6) / (end + 8.6))));

/**
 * Two round giants at the wedding (one tap target). `flee(k)` with k 0..1 rolls them head over
 * heels from their places behind a snow bank, where they peep out; a tap makes them duck.
 */
export function createGuests(THREE, scene, kit, { x, z, from, react, sound = () => {} }) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, scene, 'Runaway giants', x, 0, z), white = matte(0xffffff), black = matte(0x2a2838), fur = matte(0xe8dccc), gold = lambert(THREE, 0xe8b23c, { emissive: 0x2a1a00 });
  const giants = [[-1.25, 0xa8c6dc, 0x5e8a8c, 0xc8783c], [1.25, 0xb8d0e4, 0x8c5a7c, 0xe8e8f0]].map(([side, tone, tunic, beard], i) => {
    const giant = addGroup(THREE, object, 'Runaway giant', side, 0, 0), ball = addGroup(THREE, giant, 'Giant ball', 0, 1.3, 0), skin = matte(tone), coat = matte(tunic), hair = matte(beard);
    mesh(round, coat, 0, 0, 0, 1.05, 1.1, .95, ball); mesh(new THREE.TorusGeometry(1.03, .09, 6, 20).rotateX(Math.PI / 2), black, 0, -.15, 0, 1, 1, .92, ball); mesh(round, gold, 0, -.15, .95, .17, .15, .06, ball); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; mesh(round, fur, Math.sin(a) * .6, .92, Math.cos(a) * .52, .26, .2, .24, ball); }
    for (const s of [-1, 1]) { mesh(round, black, s * .45, -1.1, .2, .3, .2, .42, ball); const arm = addGroup(THREE, ball, 'Runaway arm', s * .95, .5, .1); mesh(round, coat, s * .2, .25, .1, .24, .45, .24, arm); mesh(round, skin, s * .28, .72, .14, .2, .2, .2, arm); }
    const head = addGroup(THREE, ball, 'Runaway head', 0, 1.45, .05); mesh(round, skin, 0, 0, 0, .5, .52, .46, head); mesh(round, hair, 0, -.36, .2, .42, .42, .3, head); mesh(round, matte(0xe88a84), 0, .02, .48, .13, .12, .12, head); mesh(round, black, 0, -.22, .47, .13, .1, .05, head); for (const s of [-1, 1]) { mesh(round, white, s * .18, .18, .4, .11, .13, .06, head); mesh(round, black, s * .18, .18, .455, .045, .055, .025, head); mesh(round, hair, s * .2, .37, .36, .14, .05, .06, head); } mesh(new THREE.CylinderGeometry(.34, .48, .3, 8), i ? matte(0x4a78b8) : matte(0x7a5238), 0, .5, 0, 1, 1, 1, head); mesh(round, i ? white : gold, 0, .7, 0, .14, .14, .14, head);
    return { giant, ball, head, side, i };
  });
  const hit = mesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ visible: false }), 0, 2.6, .4, 2.6, 1.3, 1.2, object); hit.name = 'Runaway giants hit area';
  let time = 0, fled = 1;
  const guests = {
    id: 'runaway-giants', object, hit, onTap: react.onTap,
    flee(k) { fled = k; },
    update(dt) {
      const step = dt > 0 ? dt : 0, amount = react.step(step); time += step;
      for (const { giant, ball, head, side, i } of giants) {
        const k = Math.max(0, Math.min(1, fled * 1.15 - .15 * i)), u = ease(k);
        const gz = (from[i][1] - z) * (1 - u); giant.position.set((from[i][0] - x) * (1 - u) + side * u, leapAt(z + gz, z) - .12 * u, gz);
        ball.rotation.x = -TAU * 2 * u; ball.rotation.z = .04 * Math.sin(time * 1.4 + i);
        const hidden = k >= 1 ? 1 : 0, shiver = .03 * Math.sin(time * 9 + i) * hidden; ball.position.y = 1.3 + .04 * Math.sin(time * 1.3 + i) - .9 * amount * hidden; ball.position.x = shiver; head.rotation.y = .3 * Math.sin(time * .8 + i * 2); head.rotation.x = .05 * Math.sin(time * 1.1);
      }
    },
    reset() { react.reset(); time = 0; guests.update(0); },
  };
  return guests;
}

/** Thrym's throne on runners: it slides away with him. Its origin is on the ground under him. */
export function createSledThrone(THREE, parent, kit) {
  const { mesh, box, round, matte } = kit, gold = lambert(THREE, 0xe8b23c, { emissive: 0x2a1a00 }), dark = matte(0x553a34), red = matte(0xb84a62), pale = lambert(THREE, 0xbfe6f8, { emissive: 0x24485a }), object = addGroup(THREE, parent, 'Sled throne');
  for (const s of [-1, 1]) { mesh(box, gold, s * 1.5, .12, .1, .22, .22, 4.4, object); mesh(new THREE.TorusGeometry(.5, .11, 6, 12, Math.PI).rotateY(Math.PI / 2), gold, s * 1.5, .6, 2.3, 1, 1, 1, object); mesh(box, dark, s * 1.95, 1.7, -.4, .35, .9, 1.9, object); mesh(round, gold, s * 1.95, 2.25, .5, .28, .28, .28, object); }
  mesh(box, dark, 0, .65, -.2, 3.8, .9, 2.5, object); mesh(box, red, 0, 1.13, -.1, 3.2, .1, 2.1, object); mesh(box, pale, 0, 2.6, -1.5, 3.9, 4.4, .35, object); for (let i = 0; i < 5; i++) mesh(new THREE.ConeGeometry(.35, 1.2 - .2 * Math.abs(i - 2), 5), pale, -1.56 + i * .78, 5.3 - .1 * Math.abs(i - 2), -1.5, 1, 1, .6, object);
  return object;
}
