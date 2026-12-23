import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone } from '../../core/terrain.js';
import { TAU, arc, createInstances, createPropSet, ease, lambert } from './props.js';

// Thrym's great hall: dark timber and blue ice, a closed roof high above, a warm hearth, and
// everything laid out for a wedding. Open only at the front (z = ICEHALL.front).
export const ICEHALL = Object.freeze({
  half: 9, back: -12, front: 6.6, height: 9.4,
  hearth: Object.freeze([-6.4, -4.4]), drum: Object.freeze([6.3, -2.4]), barrels: Object.freeze([-6.7, .7]), owl: Object.freeze([4.6, -5.6]), boots: Object.freeze([6.8, -7.4]), gifts: Object.freeze([4.7, .4]), cake: Object.freeze([-4, -1.3]), guests: Object.freeze([-4.4, -9.2]), shields: Object.freeze([5.6, -11.6]), lamp: Object.freeze([0, 6.6, -3.6]),
});
const A = ICEHALL;

export function icehallGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (z < A.front + .7 && (Math.abs(x) > A.half - .9 || z < A.back + .8)) return 12;
  if (near(A.hearth, 2)) return 4; if (near(A.drum, 1.6)) return 2.6; if (near(A.barrels, 1.6)) return 2.4; if (near(A.owl, .9)) return 2.6; if (near(A.boots, 1.4)) return 2.2; if (near(A.gifts, 1.4)) return 1.8; if (near(A.cake, 1)) return 2.8; if (near(A.guests, 2.6)) return 4.4;
  if (Math.abs(x) < 2.3 && z > 1.4 && z < 2.8) return 1.4;
  return 0;
}

export function createIceHall(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, H = A.height, depth = A.front - A.back, mid = (A.front + A.back) / 2;
  const timber = matte(0x7a5444), plank = matte(0x8c6450), dark = matte(0x553a34), ice = lambert(THREE, 0x9fdcf4, { emissive: 0x1c4a60 }), pale = lambert(THREE, 0xd4eefa, { emissive: 0x24384a }), snow = matte(0xf6faff), gold = lambert(THREE, 0xe8b23c, { emissive: 0x2a1a00 }), red = matte(0xb84a62), blue = matte(0x4a78b8), fur = matte(0xe8dccc), white = matte(0xffffff), black = matte(0x2a2430), leaf = matte(0x5a9a78);
  const drum = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), ring = (r, t, n = 22) => new THREE.TorusGeometry(r, t, 6, n), flame = [new THREE.MeshBasicMaterial({ color: 0xff9a3c }), new THREE.MeshBasicMaterial({ color: 0xffd868 })];

  scene.add(createPatternGround(THREE, { size: 50, segments: 130, jitter: .1, name: 'Ice hall floor', smooth: (x, z) => z < 7.4,
    tint(x, z, h) {
      if (z > 7.4) return pickTone([0xf2f6ff, 0xe4ecfc, 0xd6e2f8, 0xfafcff], hash2(Math.floor(x / 1.4), Math.floor(z / 1.4)) * .7 + h * .3);
      if (Math.abs(x) < 1.7 && z < 1) { const edge = Math.abs(x) > 1.4; return edge ? 0xe2b04a : (Math.abs(((z + 40) % 1.6) - .8) + Math.abs(x)) < .7 ? 0xd8708a : h < .5 ? 0xb04862 : 0xa84058; } // the bridal carpet
      return pickTone([0x9cc4dc, 0xa8d0e6, 0x8eb8d4, 0xb6dcee, 0x98bcdc], hash2(Math.floor(x / 1.5 + .5 * (Math.floor(z / 1.1) % 2)), Math.floor(z / 1.1)) * .8 + h * .2);
    } }));

  // Walls of upright timbers on a foot of ice, tall frosty windows, beams and a closed roof.
  const side = (s, z, w, material) => mesh(box, material, s * A.half, H / 2, z, .35, H, w);
  for (let i = 0; i < 14; i++) for (const s of [-1, 1]) side(s, A.back + (i + .5) * depth / 14, depth / 14 - .03, i % 2 ? timber : plank);
  for (let i = 0; i < 14; i++) mesh(box, i % 2 ? timber : plank, -A.half + (i + .5) * A.half / 7, H / 2, A.back, A.half / 7 - .03, H, .35);
  for (const s of [-1, 1]) { mesh(box, ice, s * (A.half - .22), .5, mid, .3, 1, depth); mesh(box, gold, s * (A.half - .25), 1.06, mid, .2, .1, depth); mesh(box, dark, s * (A.half - .25), 6.9, mid, .3, .3, depth); }
  mesh(box, ice, 0, .5, A.back + .25, A.half * 2, 1, .3); mesh(box, gold, 0, 1.06, A.back + .28, A.half * 2, .1, .2); mesh(box, dark, 0, 6.9, A.back + .28, A.half * 2, .3, .3);
  const frame = (x, y, z, turn) => { const window = addGroup(THREE, scene, 'Frosty window', x, y, z, turn); mesh(box, dark, 0, 0, 0, 1.9, 3.3, .1, window); mesh(box, lambert(THREE, 0x8ea8f0, { emissive: 0x38508c }), 0, 0, .05, 1.6, 3, .06, window); mesh(box, lambert(THREE, 0x8ae0c0, { emissive: 0x2a7058 }), .1, .5, .09, 1.4, .3, .02, window).rotation.z = .35; mesh(box, dark, 0, 0, .1, .1, 3, .06, window); for (const y2 of [-.6, .6]) mesh(box, dark, 0, y2, .1, 1.6, .1, .06, window); mesh(box, snow, 0, -1.68, .16, 2, .18, .32, window); for (let i = 0; i < 6; i++) mesh(new THREE.ConeGeometry(.07, .3 + .2 * (i % 3), 5).rotateX(Math.PI), pale, -.75 + i * .3, 1.45 - .1 * (i % 3), .16, 1, 1, 1, window); };
  for (const s of [-1, 1]) for (const z of [-7.6, -.6]) frame(s * (A.half - .2), 4, z, -s * Math.PI / 2);
  frame(-4.6, 4.6, A.back + .2, 0); frame(-1.6, 4.6, A.back + .2, 0);
  for (const s of [-1, 1]) for (const z of [-10.4, -5.9, -1.4, 3.1]) { const x = s * (A.half - .5); mesh(drum(.3, .38, H, 8), dark, x, H / 2, z, 1, 1, 1); for (const h of [1.3, 6.4]) { mesh(drum(.46, .46, .3, 8), gold, x, h, z, 1, 1, 1); mesh(drum(.42, .5, .3, 8), pale, x, h - .3, z, 1, 1, 1); } for (let i = 0; i < 5; i++) mesh(round, [red, white, leaf][i % 3], x - s * .42, 5.6 - .25 * Math.sin(Math.PI * i / 4), z - .5 + i * .25, .16, .15, .15); }
  mesh(box, dark, 0, H + .1, mid, A.half * 2 + .7, .25, depth + .7); for (const z of [-10.4, -5.9, -1.4, 3.1, 6.3]) { mesh(box, timber, 0, H - .25, z, A.half * 2, .4, .45); for (const s of [-1, 1]) { const brace = mesh(box, timber, s * (A.half - 1.5), H - 1.3, z, .3, 3, .3); brace.rotation.z = -s * .85; } } for (const x of [-4.5, 0, 4.5]) mesh(box, plank, x, H - .1, mid, .5, .2, depth);
  for (let i = 0; i < 22; i++) mesh(new THREE.ConeGeometry(.1, .7 + .5 * hash2(i, 2), 5).rotateX(Math.PI), pale, -8 + 16 * hash2(i, 4), H - .7, -11 + 16.5 * hash2(i, 5), 1, 1, 1);
  // The facade: a snowy gable with crossed beams, hearts and icicles.
  for (const s of [-1, 1]) { mesh(drum(.5, .62, H + .4, 8), dark, s * (A.half + .1), H / 2, A.front, 1, 1, 1); for (const h of [.5, 5, 8.9]) mesh(drum(.72, .72, .35, 8), gold, s * (A.half + .1), h, A.front, 1, 1, 1); const beam = mesh(box, timber, s * 4.7, H + 2.7, A.front + .2, 11.4, .5, .4); beam.rotation.z = -s * .5; const cap = mesh(box, snow, s * 4.75, H + 3.05, A.front + .1, 11.6, .34, .9); cap.rotation.z = -s * .5; }
  mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-9.4, 0), new THREE.Vector2(9.4, 0), new THREE.Vector2(0, 5.1)]), { depth: .3, bevelEnabled: false }), plank, 0, H + .2, A.front - .3, 1, 1, 1); mesh(box, timber, 0, H + .15, A.front + .1, A.half * 2 + 1.4, .5, .5);
  for (let i = 0; i < 16; i++) mesh(new THREE.ConeGeometry(.13, .7 + .5 * (i * 3 % 4) / 4, 5).rotateX(Math.PI), pale, -8.2 + i * 1.09, H - .4, A.front + .25, 1, 1, 1); for (let i = 0; i < 7; i++) mesh(round, [red, white, leaf][i % 3], (i - 3) * 1.7, H + .9, A.front + .2, .34, .32, .16);

  // The throne under Thrym, and torches along the walls.
  const seat = addGroup(THREE, scene, 'Ice throne', 1.7, 0, -8.4); mesh(box, dark, 0, .55, -.2, 4.4, 1.1, 2.6, seat); mesh(box, red, 0, 1.13, -.1, 3.4, .1, 2.2, seat); mesh(box, ice, 0, 2.8, -1.55, 4.4, 5.4, .4, seat); for (const s of [-1, 1]) { mesh(box, timber, s * 2.05, 1.6, -.4, .4, 1.1, 2, seat); mesh(round, gold, s * 2.05, 2.25, .5, .3, .3, .3, seat); } for (let i = 0; i < 5; i++) mesh(new THREE.ConeGeometry(.4, 1.5 - .3 * Math.abs(i - 2), 5), pale, -1.8 + i * .9, 6.1 - .15 * Math.abs(i - 2), -1.55, 1, 1, .6, seat); mesh(box, dark, 0, .15, 1.9, 5, .3, 1.7, seat);
  const torches = []; for (const s of [-1, 1]) for (const z of [-8.2, -3.6, .9]) { const x = s * (A.half - .8); mesh(drum(.1, .06, .9, 7), dark, x, 2.7, z, 1, 1, 1); mesh(drum(.2, .12, .25, 8), gold, x, 3.2, z, 1, 1, 1); const fire = addGroup(THREE, scene, 'Torch flame', x, 3.3, z); mesh(new THREE.ConeGeometry(.17, .6, 6), flame[0], 0, .28, 0, 1, 1, 1, fire); mesh(new THREE.ConeGeometry(.1, .36, 6), flame[1], 0, .2, .07, 1, 1, 1, fire); torches.push(fire); }

  const set = createPropSet(THREE, scene, sound), { prop } = set, hall = { gust: 0 };
  prop('great-hearth', 'Great hearth', A.hearth, .75, { y: 1.5, radius: 1.8 }, 'fire', object => {
    const stone = matte(0x8a94a8), shade = matte(0x6c768c); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) mesh(box, (i + (s > 0 ? 1 : 0)) % 2 ? stone : shade, s * 1.45, .35 + i * .62, 0, .7, .6, 1.3, object); mesh(box, stone, 0, 2.75, 0, 3.9, .5, 1.5, object); mesh(box, snow, 0, 3.05, 0, 4, .14, 1.6, object); mesh(box, shade, 0, 1.3, -.55, 2.4, 2.6, .2, object); mesh(box, shade, 0, 5.8, -.3, 2, 5.6, .9, object); for (const r of [-.3, .3]) mesh(drum(.16, .16, 1.7, 8).rotateZ(Math.PI / 2), dark, 0, .2, .1, 1, 1, 1, object).rotation.y = r; for (let i = 0; i < 5; i++) mesh(round, [gold, red, blue, gold, leaf][i], -1.4 + i * .7, 3.3, .2, .2, .24, .2, object);
    const tongues = [-.5, -.15, .2, .5].map((x, i) => { const tongue = addGroup(THREE, object, 'Hearth flame', x, .3, .1 + .1 * (i % 2)); mesh(new THREE.ConeGeometry(.3, 1.2 - .2 * (i % 2), 6), flame[i % 2], 0, .55, 0, 1, 1, 1, tongue); return tongue; }), sparks = createInstances(THREE, object, 'Hearth sparks', new THREE.OctahedronGeometry(1, 0), flame[1], 14);
    return (amount, time, phase) => { tongues.forEach((tongue, i) => { tongue.scale.y = (1 + .16 * Math.sin(time * 5 + i * 2) + .7 * amount) * (1 - .6 * hall.gust); tongue.rotation.z = .1 * Math.sin(time * 3 + i) + .35 * hall.gust; }); for (let i = 0; i < 14; i++) { const k = (time * .35 + hash2(i, 9)) % 1; sparks.put(i, [-.8 + 1.6 * hash2(i, 8), .5 + 1.9 * k, .3 + .5 * k], (.035 + .05 * amount) * Math.sin(Math.PI * k) + .0001); } };
  });
  prop('wedding-cake', 'Wedding cake', A.cake, .5, { y: 1.5, radius: 1.15 }, 'dance', object => {
    const cream = matte(0xfff4ec), pink = matte(0xf6a8c0); mesh(drum(.85, .7, .1, 18), dark, 0, .72, 0, 1, 1, 1, object); mesh(drum(.16, .4, .7, 10), dark, 0, .35, 0, 1, 1, 1, object);
    const tiers = [[.74, .42], [.58, .38], [.43, .34], [.28, .3]].map(([r, h], i, all) => { const y = .77 + all.slice(0, i).reduce((sum, [, high]) => sum + high, 0), tier = addGroup(THREE, object, 'Cake tier', 0, y, 0); mesh(drum(r, r, h, 20), i % 2 ? pink : cream, 0, h / 2, 0, 1, 1, 1, tier); for (let k = 0; k < 12 - i * 2; k++) { const a = k / (12 - i * 2) * TAU; mesh(round, i % 2 ? cream : pink, Math.sin(a) * r, h - .03, Math.cos(a) * r, .085, .08, .06, tier); if (k % 2) mesh(round, red, Math.sin(a) * r, .1, Math.cos(a) * r, .045, .045, .04, tier); } return { tier, y }; });
    const heart = addGroup(THREE, object, 'Cake heart', 0, 2.42, 0), shape = new THREE.Shape(); shape.moveTo(0, -.5); shape.bezierCurveTo(-.9, .1, -.5, .75, 0, .3); shape.bezierCurveTo(.5, .75, .9, .1, 0, -.5); mesh(new THREE.ExtrudeGeometry(shape, { depth: .2, bevelEnabled: false, curveSegments: 6 }), red, 0, .15, -.04, .32, .32, .32, heart);
    return (amount, time, phase) => { tiers.forEach(({ tier, y }, i) => { tier.rotation.y = .5 * amount * Math.sin(phase * .5 + i * .9); tier.position.y = y + .05 * i * amount * Math.sin(phase + i * .5) ** 2; tier.position.x = .03 * i * amount * Math.sin(phase * .8); }); heart.position.y = 2.42 + .35 * amount * Math.sin(phase * .7) ** 2; heart.rotation.y = .4 * Math.sin(time * .9); };
  });
  prop('great-drum', 'Great drum', A.drum, -.9, { y: 1.2, radius: 1.4 }, 'drum', object => {
    mesh(drum(1.05, .85, 1.3, 16), red, 0, .8, 0, 1, 1, 1, object); for (const y of [.2, 1.42]) mesh(drum(y < 1 ? .92 : 1.12, y < 1 ? .92 : 1.12, .14, 16), gold, 0, y, 0, 1, 1, 1, object); const skin = addGroup(THREE, object, 'Drum skin', 0, 1.5, 0); mesh(drum(1, 1, .05, 16), fur, 0, 0, 0, 1, 1, 1, skin); mesh(drum(.4, .4, .06, 14), blue, 0, .005, 0, 1, 1, 1, skin); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; mesh(box, fur, Math.sin(a) * .98, .8, Math.cos(a) * .98, .06, 1.2, .05, object).rotation.y = a; }
    const sticks = [-1, 1].map(s => { const stick = addGroup(THREE, object, 'Drum stick', s * .55, 2.1, -.5); mesh(drum(.05, .06, .9, 6).rotateX(Math.PI / 2), dark, 0, 0, .4, 1, 1, 1, stick); mesh(round, fur, 0, 0, .9, .17, .17, .17, stick); return { stick, s }; });
    return (amount, time, phase) => { sticks.forEach(({ stick, s }) => { stick.rotation.x = .12 + .36 * amount * Math.sin(phase * 1.2 + (s > 0 ? Math.PI : 0)); stick.position.y = 2.1 + .04 * Math.sin(time * 1.3 + s); }); skin.scale.y = 1 + 1.2 * amount * Math.abs(Math.sin(phase * 1.2)); };
  });
  prop('juice-barrels', 'Juice barrels', A.barrels, 1.2, { y: 1, radius: 1.35 }, 'knock', object => {
    const barrels = [[-.72, .6, 0], [.72, .6, 0], [0, 1.72, 0]].map(([x, y, z], i) => { const one = addGroup(THREE, object, 'Lying barrel', x, y, z), body = geometry => geometry.rotateX(Math.PI / 2); mesh(body(drum(.6, .52, .75)), i % 2 ? plank : timber, 0, 0, .37, 1, 1, 1, one); mesh(body(drum(.52, .6, .75)), i % 2 ? plank : timber, 0, 0, -.37, 1, 1, 1, one); for (const d of [-.55, -.1, .1, .55]) mesh(body(drum(.6, .6, .07)), gold, 0, 0, d, Math.abs(d) > .3 ? .97 : 1.03, Math.abs(d) > .3 ? .97 : 1.03, 1, one); mesh(body(drum(.44, .44, .03)), fur, 0, 0, .76, 1, 1, 1, one); mesh(round, red, 0, 0, .79, .16, .15, .04, one); return { one, x, y }; });
    return (amount, time, phase) => barrels.forEach(({ one, x, y }, i) => { one.rotation.z = .3 * amount * Math.sin(phase * .7 + i * 2); one.position.y = y + (i === 2 ? .35 : .06) * amount * Math.sin(phase * .8 + i) ** 2; one.position.x = x; });
  });
  prop('snow-owl', 'Snow owl', A.owl, -.4, { y: 2, radius: .95 }, 'hoot', object => {
    mesh(drum(.1, .2, 1.6, 8), dark, 0, .8, 0, 1, 1, 1, object); mesh(drum(.08, .08, 1.1, 7).rotateZ(Math.PI / 2), dark, 0, 1.6, 0, 1, 1, 1, object); const owl = addGroup(THREE, object, 'Owl body', 0, 1.65, 0); mesh(round, white, 0, .45, 0, .38, .48, .34, owl); for (let i = 0; i < 9; i++) mesh(round, matte(0xb8c4d8), -.2 + (i % 3) * .2, .25 + Math.floor(i / 3) * .17, .3 - .03 * Math.abs(i % 3 - 1), .035, .045, .02, owl); for (const s of [-1, 1]) mesh(round, gold, s * .14, .02, .15, .08, .05, .12, owl);
    const head = addGroup(THREE, owl, 'Owl head', 0, .95, 0); mesh(round, white, 0, 0, 0, .34, .3, .3, head); mesh(new THREE.ConeGeometry(.06, .15, 5).rotateX(Math.PI / 2 + .6), gold, 0, -.05, .32, 1, 1, 1, head); for (const s of [-1, 1]) { mesh(round, fur, s * .13, .03, .23, .13, .13, .07, head); mesh(round, gold, s * .13, .04, .28, .075, .075, .04, head); mesh(round, black, s * .13, .04, .315, .035, .035, .02, head); } const wings = [-1, 1].map(s => { const wing = addGroup(THREE, owl, 'Owl wing', s * .32, .72, 0); mesh(round, matte(0xdce4f0), s * .06, -.32, 0, .1, .42, .24, wing); return { wing, s }; });
    return (amount, time, phase) => { head.rotation.y = .9 * Math.sin(time * .5) * (1 - amount) + 1.1 * amount * Math.sin(phase * .35); head.rotation.z = .3 * amount * Math.sin(phase * .5); owl.position.y = 1.65 + .3 * amount * Math.sin(phase * .5) ** 2; for (const { wing, s } of wings) wing.rotation.z = s * (.06 + 1.1 * amount * (.6 + .4 * Math.sin(phase))); };
  });
  prop('giant-boots', 'Giant boots', A.boots, -.7, { y: .9, radius: 1.3 }, 'stack', object => {
    const boots = [-1, 1].map(s => { const boot = addGroup(THREE, object, 'Giant boot', s * .62, 0, 0); mesh(drum(.42, .46, 1.3, 10), s < 0 ? timber : plank, 0, .85, 0, 1, 1, 1, boot); mesh(round, s < 0 ? timber : plank, 0, .3, .4, .46, .34, .72, boot); mesh(box, black, 0, .06, .3, .85, .13, 1.4, boot); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; mesh(round, fur, Math.sin(a) * .4, 1.5, Math.cos(a) * .4, .17, .17, .17, boot); } for (const y of [.6, .9, 1.2]) mesh(box, gold, 0, y, .43, .34, .06, .05, boot); return { boot, s }; });
    return (amount, time, phase) => boots.forEach(({ boot, s }) => { const up = Math.max(0, Math.sin(phase * .9 + (s > 0 ? Math.PI : 0))); boot.position.y = .38 * amount * up * up; boot.rotation.x = -.2 * amount * up; });
  });
  prop('gifts', 'Wedding gifts', A.gifts, -.7, { y: .8, radius: 1.3 }, 'chest', object => {
    const boxes = [[-.55, 0, .1, .95, blue, white], [.5, 0, -.1, .8, red, gold], [-.45, .95, .05, .62, leaf, red]].map(([x, y, z, s, color, ribbon], i) => { const gift = addGroup(THREE, object, 'Wedding gift', x, y, z, i * .3 - .2); mesh(box, color, 0, s / 2, 0, s, s, s, gift); mesh(box, ribbon, 0, s / 2, 0, s * .18, s + .02, s + .02, gift); mesh(box, ribbon, 0, s / 2, 0, s + .02, s + .02, s * .18, gift); for (const u of [-1, 1]) mesh(round, ribbon, u * s * .16, s + .06, 0, s * .17, s * .11, s * .08, gift).rotation.z = u * .4; return { gift, y }; });
    const puff = createInstances(THREE, object, 'Gift stars', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff0b0 }), 12);
    return (amount, time, phase) => { boxes.forEach(({ gift, y }, i) => { gift.position.y = y + arc(.5 + .5 * Math.sin(phase * .9 + i * 1.4), .3) * amount; gift.rotation.z = .1 * amount * Math.sin(phase + i); }); for (let i = 0; i < 12; i++) { const k = (phase * .06 + i / 12) % 1; puff.put(i, [1.1 * Math.sin(i * 2.4) * (.5 + k), .8 + 1.5 * k, .8 * Math.cos(i * 2.4) * (.5 + k)], .09 * amount * Math.sin(Math.PI * k) + .0001, [0, phase * .2, 0]); } };
  });
  // Two merry giants at their own table: they raise their mugs.
  prop('giant-guests', 'Giant guests', A.guests, .45, { y: 2.2, radius: 2.4 }, 'giantLaugh', object => {
    mesh(box, plank, 0, 1.5, 1.4, 4.8, .22, 1.3, object); for (const s of [-1, 1]) mesh(box, dark, s * 2, .75, 1.4, .4, 1.5, 1, object); for (let i = 0; i < 5; i++) mesh(round, [red, gold, leaf][i % 3], -1.7 + i * .85, 1.72, 1.6, .22, .2, .2, object);
    const giants = [[-1.15, 0xa8c6dc, 0x5e8a8c, 0xc8783c], [1.15, 0xb8d0e4, 0x8c5a7c, 0xe8e8f0]].map(([x, tone, tunic, beard], i) => { const giant = addGroup(THREE, object, 'Giant guest', x, 0, 0), skin = matte(tone), coat = matte(tunic), hair = matte(beard); mesh(round, coat, 0, 1.7, 0, .95, 1.2, .75, giant); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; mesh(round, fur, Math.sin(a) * .55, 2.72, Math.cos(a) * .42, .24, .2, .22, giant); } const head = addGroup(THREE, giant, 'Guest head', 0, 3.2, .1); mesh(round, skin, 0, 0, 0, .52, .55, .48, head); mesh(round, hair, 0, -.38, .22, .42, .46, .3, head); mesh(round, matte(0xe88a84), 0, .02, .5, .13, .12, .12, head); for (const s of [-1, 1]) { mesh(round, white, s * .18, .17, .42, .09, .1, .05, head); mesh(round, black, s * .18, .17, .465, .045, .055, .025, head); mesh(round, hair, s * .2, .32, .4, .13, .05, .06, head); } mesh(drum(.36, .5, .3, 8), i ? blue : dark, 0, .5, -.02, 1, 1, 1, head); mesh(round, i ? white : gold, 0, .7, 0, .14, .14, .14, head);
      const arm = addGroup(THREE, giant, 'Guest arm', (i ? 1 : -1) * .8, 2.35, .15); mesh(round, coat, 0, -.1, .4, .22, .24, .55, arm); mesh(round, skin, 0, -.05, .95, .2, .2, .2, arm); mesh(drum(.22, .2, .5, 10), plank, 0, .2, 1.1, 1, 1, 1, arm); mesh(round, white, 0, .46, 1.1, .21, .1, .21, arm); for (const y of [.05, .35]) mesh(drum(.23, .23, .05, 10), gold, 0, y, 1.1, 1, 1, 1, arm); return { giant, head, arm, i }; });
    return (amount, time, phase) => giants.forEach(({ giant, head, arm, i }) => { const cheer = Math.max(amount, .5 * ease((Math.sin(time * .8 + i * 1.7) - .5) / .5)); arm.rotation.x = .15 - .75 * cheer + .06 * Math.sin(time * 1.5 + i); head.rotation.x = -.16 * cheer; head.rotation.z = .06 * Math.sin(time * 1.1 + i * 2) + .1 * amount * Math.sin(phase); giant.rotation.z = .02 * Math.sin(time * .9 + i) + .05 * amount * Math.sin(phase * .8 + i); });
  });
  prop('shield-wall', 'Painted shields', A.shields, 0, { y: 3.6, radius: 1.8 }, 'shield', object => {
    const shields = [[-.95, 3.3, blue], [.95, 3.3, red], [0, 4.7, leaf]].map(([x, y, color]) => { const shield = addGroup(THREE, object, 'Painted shield', x, y, 0); mesh(drum(.8, .8, .14, 18).rotateX(Math.PI / 2), color, 0, 0, 0, 1, 1, 1, shield); mesh(ring(.8, .08), gold, 0, 0, .04, 1, 1, 1, shield); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mesh(box, white, Math.sin(a) * .36, Math.cos(a) * .36, .09, .09, .5, .03, shield).rotation.z = -a; } mesh(round, gold, 0, 0, .1, .18, .18, .1, shield); return shield; });
    return (amount, time, phase) => shields.forEach((shield, i) => { shield.rotation.z = 1.1 * amount * Math.sin(phase * .5 + i); });
  });
  prop('ice-chandelier', 'Ice chandelier', [A.lamp[0], A.lamp[2]], 0, { y: A.lamp[1], radius: 1.8 }, 'ice', object => {
    const hang = addGroup(THREE, object, 'Ice chandelier hang', 0, H - .4, 0), y = A.lamp[1] - H + .4; mesh(drum(.05, .05, -y, 6), dark, 0, y / 2, 0, 1, 1, 1, hang); mesh(ring(1.5, .1, 28).rotateX(Math.PI / 2), dark, 0, y, 0, 1, 1, 1, hang); for (const r of [0, Math.PI / 2]) mesh(box, dark, 0, y, 0, 3, .09, .09, hang).rotation.y = r;
    const flames = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU, x = Math.sin(a) * 1.5, z = Math.cos(a) * 1.5; mesh(drum(.1, .1, .32, 7), snow, x, y + .24, z, 1, 1, 1, hang); mesh(new THREE.ConeGeometry(.1, .6, 5).rotateX(Math.PI), ice, x, y - .36, z, 1, 1, 1, hang); const light = addGroup(THREE, hang, 'Hall candle', x, y + .4, z); mesh(new THREE.OctahedronGeometry(1, 0), flame[1], 0, .13, 0, .08, .17, .08, light); return light; });
    return (amount, time, phase) => { hang.rotation.z = .012 * Math.sin(time * .8) + .1 * amount * Math.sin(phase * .5) + .1 * hall.gust; flames.forEach((light, i) => { light.scale.setScalar(Math.max(.05, (1 + .12 * Math.sin(time * 5 + i * 2) + .5 * amount) * (1 - .93 * hall.gust))); }); };
  });
  let time = 0;
  return Object.assign(hall, {
    targets: set.targets,
    /** `gust` 0..1: a puff of wind that nearly blows out the candles. */
    update(dt) { const step = dt > 0 ? dt : 0; time += step; set.update(step); torches.forEach((fire, i) => { fire.scale.set(1, (1 + .14 * Math.sin(time * 5.3 + i * 1.9)) * (1 - .6 * hall.gust), 1); fire.rotation.z = .08 * Math.sin(time * 3.1 + i) + .3 * hall.gust; }); },
    reset() { time = hall.gust = 0; set.reset(); hall.update(0); },
  });
}
