import { addGroup } from '../../core/geometry.js';
import { createFigure } from '../../core/figure.js';
import { createStage } from '../../core/story-stage.js';
import { bodice, cleanFace, headdress, skirt, strand, tailor } from '../../core/wardrobe.js';
import { createStorySound } from './audio.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';

// Toba, Ibu and Samosir over the acting engine (core/figure.js), and the story's own `stage`.
// Their cloth is an original weave after Batak ulos: maroon, black and white bands with diamonds.
const TAU = Math.PI * 2;
const ULOS = Object.freeze({ maroon: 0x8e2f35, black: 0x2c2628, white: 0xf3ead6, gold: 0xe2b04a });
const plain = (top, bottom, style = 'long_sleeve_shirt') => ({ top: { style, color: top }, bottom: { style: 'shorts', color: bottom }, footwear: { style: 'barefoot' } });

/** An ulos over one shoulder: a band across the chest and two fringed ends, in a group that swings. */
function shawl({ THREE, kit, joint, k }, { ground = ULOS.maroon, stripe = ULOS.black, side = 1, out = .03 } = {}) {
  const chest = joint('chest'), cloths = addGroup(THREE, chest, 'Ulos'), tools = { THREE, kit }, { part } = tailor({ THREE, kit, joint, k }), top = part('chest', 'top');
  const at = (x, y, back) => { const [, rx, rz, dz] = top.ring(y, out); const z = Math.sqrt(Math.max(.02, 1 - (x / rx) ** 2)) * rz; return [side * x * k, y * k, ((back ? -z : z) + dz) * k]; };
  const ends = [false, true].map(back => {
    const end = addGroup(THREE, cloths, back ? 'Ulos end behind' : 'Ulos end', side * .1 * k, .17 * k, 0), rows = [], sway = [side * .1 * k, .17 * k, 0];
    for (const [x, y] of [[.105, .17], [.115, .1], [.12, 0], [.122, -.12], [.124, -.26], [.126, -.38]]) { const p = at(Math.min(x, .135), Math.max(-.08, y), back); rows.push([p[0] - sway[0], y * k - sway[1], p[2] + (back ? -.006 : .006) * k]); }
    const points = [], colors = [], index = [], tone = new THREE.Color(), bands = [-.062, -.046, -.03, .03, .046, .062];
    const shades = [stripe, ULOS.white, ground, ULOS.white, stripe];
    for (let b = 0; b < 5; b++) { const base = points.length / 3; for (const [x, y, z] of rows) for (const w of [bands[b], bands[b + 1]]) { points.push(x + w * k, y, z); tone.set(shades[b]); colors.push(tone.r, tone.g, tone.b); } for (let i = 0; i < rows.length - 1; i++) { const a = base + i * 2; index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geometry.setIndex(index); geometry.computeVertexNormals();
    end.add(new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));
    const [lx, ly, lz] = rows.at(-1), z = lz + (back ? -.005 : .005) * k;
    for (let i = 0; i < 4; i++) { const y = -.16 - i * .09; kit.mesh(kit.box, kit.matte(i % 2 ? ULOS.gold : ULOS.white), rows[4][0], (y - .0) * k, rows[4][2] + (back ? -.008 : .008) * k, .024 * k, .024 * k, .006 * k, end).rotation.z = Math.PI / 4; }
    for (let i = 0; i < 7; i++) kit.mesh(kit.box, kit.matte(i % 2 ? stripe : ground), lx + (i - 3) * .019 * k, ly - .03 * k, z, .007 * k, .06 * k, .007 * k, end);
    return end;
  });
  strand(tools, cloths, [[side * .1, .165, .1], [side * .105, .232, .02], [side * .1, .165, -.1]].map(p => p.map(n => n * k)), .056 * k, kit.matte(ground), { flat: 1.1 });
  return { update(time, walk, phase) { ends.forEach((end, i) => { end.rotation.x = (i ? 1 : -1) * (.02 + .02 * Math.sin(time * 1.3 + i)) + (i ? .16 : -.05) * walk; end.rotation.z = .03 * walk * Math.sin(phase); }); } };
}

/** A woven headband with diamonds and a knot at the side. */
function headband({ THREE, kit, head: s }, head, color, knot = -1) {
  const band = addGroup(THREE, head, 'Headband', 0, .085 * s, -.008 * s); band.rotation.set(-.12, 0, .04);
  kit.mesh(new THREE.CylinderGeometry(.131 * s, .136 * s, .036 * s, 20, 1, true), new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }), 0, 0, 0, 1, 1, .9, band);
  for (let i = 0; i < 9; i++) { const a = (i - 4) * .33; const one = kit.mesh(kit.box, kit.matte(i % 2 ? ULOS.white : ULOS.gold), Math.sin(a) * .138 * s, 0, Math.cos(a) * .124 * s, .015 * s, .015 * s, .006 * s, band); one.rotation.set(0, a, Math.PI / 4, 'YXZ'); }
  const tails = addGroup(THREE, band, 'Headband tails', knot * .125 * s, 0, -.05 * s); kit.mesh(kit.round, kit.matte(color), 0, 0, 0, .026 * s, .022 * s, .026 * s, tails);
  for (const [x, l] of [[-.01, .1], [.018, .075]]) { const tail = kit.mesh(kit.box, kit.matte(color), (x + knot * .016) * s, -l * .5 * s, -.012 * s, .022 * s, l * s, .007 * s, tails); tail.rotation.z = -knot * .3 + x * 5; }
  return tails;
}

/** A wrapped cloth round the hips, in bands from the waist to the hem. */
function wrap({ on, part }, rows, { folds = 5, amp = .025 } = {}) { const hips = part('hips', 'top hem'); void hips; for (const [low, high, color, out = 0] of rows) on('hips', [[low, .214 - low * .06 + out, .178 - low * .05 + out], [(low + high) / 2, .208 - (low + high) * .03 + out, .172 - (low + high) * .025 + out], [high, .2 - high * .05 + out, .166 - high * .04 + out]], color, { folds, amp, segments: 36, taper: false }); }

// Poses of this story, next to those of core/figure.js:
//   rod     both hands on a fishing rod, with `pull` (drawn up hard) and `fling` (swung over the shoulder)
//   shoulder the right hand holds something on the shoulder  munch   the right hand goes to the mouth and back
//   sit     sitting on the ground, legs in front          shout   both arms thrown down and out
//   hug     both arms round somebody                      run     a run on top of `walk`
const CHANNELS = Object.freeze(['rod', 'pull', 'fling', 'shoulder', 'munch', 'sit', 'shout', 'hug', 'run']);
// Right shoulder x y z, right elbow, left shoulder x y z, left elbow: both hands lie on the rod.
const GRIP = { rod: [-.13, -.05, .43, -1.06, -.96, .18, -.65, -.1], pull: [-.05, .41, 0, -1.57, -1.4, -.66, -.49, -.78], fling: [-.42, -.26, 1.24, -1.95, -1.76, -.01, -1.05, -.96] };
function pose(turn, P, { time, swing, phase }) {
  const { rod, pull, fling, shoulder, munch, sit, shout, hug, run } = P, tug = Math.sin(time * 5.2) * pull * rod, level = Math.max(0, 1 - pull - fling);
  if (rod > 0) {
    const g = GRIP.rod.map((v, i) => rod * (v * level + GRIP.pull[i] * pull + GRIP.fling[i] * fling));
    turn('rightShoulder', g[0] + .04 * tug, g[1], g[2]); turn('rightElbow', g[3]); turn('leftShoulder', g[4] + .04 * tug, g[5], g[6]); turn('leftElbow', g[7]);
    turn('spine', (-.17 * pull - .08 * fling) * rod + .025 * tug); turn('head', .12 * pull * rod);
  }
  turn('rightShoulder', -.35 * shoulder, 0, -.1 * shoulder); turn('rightElbow', -2 * shoulder);
  const bite = .5 + .5 * Math.cos(swing * .9);
  turn('rightShoulder', (-.62 - .42 * bite) * munch, .42 * munch, .1 * munch); turn('rightElbow', (-1.05 - .95 * bite) * munch); turn('leftShoulder', -.55 * munch, -.2 * munch); turn('leftElbow', -1.1 * munch); turn('head', .16 * munch * (1 - bite));
  for (const [side, s] of [['left', 1], ['right', -1]]) {
    turn(`${side}Hip`, -1.42 * sit, 0, .1 * s * sit); turn(`${side}Knee`, .5 * sit);
    turn(`${side}Shoulder`, .1 * shout + .05 * shout * Math.sin(swing), 0, s * .62 * shout); turn(`${side}Elbow`, -.75 * shout);
    turn(`${side}Shoulder`, -1.15 * hug, -s * .55 * hug, s * .1 * hug); turn(`${side}Elbow`, -.95 * hug);
    turn(`${side}Hip`, s * .34 * run * Math.sin(phase)); turn(`${side}Shoulder`, -s * .55 * run * Math.sin(phase)); turn(`${side}Elbow`, -1.1 * run);
  }
  turn('chest', .14 * run + .16 * shout + .08 * hug);
}
const SIT_DROP = .43;

export const LOOKS = Object.freeze({
  // A tall young farmer: an indigo shirt with rolled sleeves, a checked waistcloth and his ulos.
  toba: Object.freeze({ id: 'toba', name: 'Toba', height: 1.98, headSize: 1.17, preset: 'normal', skin: '#a86f4c', body: { shoulderWidth: .45 },
    hair: { style: 'short', color: '#2a201e' }, face: { preset: 'square', eyeColor: '#47332d', noseShape: 'straight', eyebrowShape: 'straight', eyeSize: 1.1 },
    clothing: plain('#3f5a86', '#5b4636'), channels: CHANNELS, pose, reactions: Object.freeze([['wave', 'greet'], ['heart', 'greet']]),
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, box, round, matte } = kit, head = headdress(THREE, joint, s), cut = tailor(tools), { on, part } = cut, top = part('chest', 'top'), waist = part('spine', 'waist');
      const open = { from: .2, to: TAU - .2 }; waist.fit(0x3f5a86, { grow: .012, ...open }); top.fit(0x3f5a86, { grow: .013, high: .18, ...open }); top.fit(ULOS.gold, { grow: .018, low: -.02, high: .18, from: .17, to: .27, segments: 2 }); top.fit(ULOS.gold, { grow: .018, low: -.02, high: .18, from: TAU - .27, to: TAU - .17, segments: 2 });
      for (const side of ['left', 'right']) { on(`${side}Elbow`, [[-.1, .066, .068], [-.06, .074, .076], [-.02, .07, .072]], 0x557099, { folds: 7, amp: .04, taper: false }); on(`${side}Shoulder`, [[-.16, .07, .074], [-.07, .096, .094], [.0, .1, .096], [.055, .06, .06]], 0x3f5a86, { folds: 7, amp: .04 }); }
      wrap(cut, [[-.36, .06, 0x7d3b34], [-.375, -.33, ULOS.gold, .006], [-.27, -.24, ULOS.white, .005], [-.2, -.185, ULOS.black, .005], [-.1, -.085, ULOS.white, .005], [.05, .125, 0xc59a52, .012]]);
      { const knot = addGroup(THREE, joint('hips'), 'Waist knot', -.1 * k, .08 * k, .17 * k); mesh(round, matte(0xc59a52), 0, 0, 0, .035 * k, .03 * k, .03 * k, knot); for (const q of [-1, 1]) mesh(box, matte(0xc59a52), q * .02 * k, -.08 * k, .004 * k, .032 * k, .14 * k, .01 * k, knot).rotation.z = q * .2; }
      const cloths = shawl(tools), tails = headband(tools, head, ULOS.maroon), hair = matte(0x2a201e);
      for (const [x, y, z, r] of [[-.05, .14, .07, .04], [.01, .152, .068, .044], [.065, .136, .062, .038]]) mesh(round, hair, x * s, y * s, z * s, r * s, r * .7 * s, r * .8 * s, head);
      cleanFace(tools, head, { lips: 0xa85c4c, eye: 1.02 });
      return { update({ time, walk, phase }) { cloths.update(time, walk, phase); tails.rotation.z = .08 * Math.sin(time * 1.7) + .12 * walk * Math.sin(phase); } };
    } }),
  // Ibu: a cream kebaya edged in gold, a long wrapped skirt, and a gold fish comb in her hair.
  woman: Object.freeze({ id: 'woman', name: 'The woman from the golden fish', height: 1.72, headSize: 1.22, skin: '#c98f66', lie: .2, body: { shoulderWidth: .37 },
    hair: { style: 'bun', color: '#2c2124' }, face: { preset: 'oval', eyeColor: '#4a3326', noseShape: 'button', noseSize: .8, eyebrowShape: 'arched', mouthWidth: .8, eyeSize: 1.18 },
    clothing: plain('#f6e2b6', '#8e2f35'), channels: CHANNELS, pose, reactions: Object.freeze([['wave', 'greet'], ['curtsy', 'greet']]),
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, round, matte } = kit, head = headdress(THREE, joint, s), gold = new THREE.MeshLambertMaterial({ color: 0xf4bf45, emissive: 0x3a2402 }), { on, part } = tailor(tools);
      const worn = skirt(tools, { color: ULOS.maroon, hem: ULOS.gold, top: .17, wide: .285, length: .8, pleats: 7, depth: .03, curve: .8, layers: [[ULOS.black, .6, .64, .006], [ULOS.white, .565, .58, .006], [ULOS.white, .66, .675, .006], [ULOS.black, .2, .215, .006], [ULOS.white, .23, .24, .006]] });
      for (let i = 0; i < 16; i++) mesh(new THREE.OctahedronGeometry(.02 * k, 0), gold, ...worn.spot(.62, i / 16 * TAU, .015), .7, 1.1, .7, worn.skirt);
      const { chest: top, waist } = bodice(tools, { color: 0xf6e2b6, panel: 0xfdf3d8, neck: .16, band: ULOS.gold, grow: .014 });
      on('hips', [[-.14, .232, .2], [-.03, .212, .18], [.1, .188, .158]], 0xf6e2b6, { from: .2, to: TAU - .2, folds: 9, amp: .025, segments: 40 }); on('hips', [[-.155, .236, .204], [-.13, .234, .202]], ULOS.gold, { from: .2, to: TAU - .2, folds: 9, amp: .025, segments: 40, taper: false });
      for (const [one, name, y] of [[waist, 'spine', .06], [waist, 'spine', .15], [top, 'chest', -.02]]) { const [, h, z] = one.spot(y, 0, .026); mesh(round, gold, 0, h, z, .014 * k, .014 * k, .01 * k, joint(name)); }
      for (const side of ['left', 'right']) { part(`${side}Elbow`, 'fore sleeve').fit(0xf6e2b6, { grow: .008 }); on(`${side}Elbow`, [[-.215, .068, .072], [-.17, .06, .064]], ULOS.gold, { taper: false }); on(`${side}Shoulder`, [[-.16, .066, .07], [-.07, .088, .088], [.0, .092, .09], [.055, .058, .058]], 0xf6e2b6, { folds: 7, amp: .03 }); }
      const cloths = shawl(tools, { ground: 0xb9473f, stripe: 0x5a2230, out: .036 }), hair = matte(0x2c2124), shine = matte(0x453438);
      for (const q of [-1, 1]) { strand(tools, head, [[q * .02, .135, .075], [q * .085, .105, .078], [q * .126, .03, .04], [q * .11, -.03, -.04], [q * .05, -.05, -.1]].map(p => p.map(n => n * s)), .024 * s, q < 0 ? shine : hair); strand(tools, head, [[q * .06, -.03, -.09], [q * .085, -.13, -.09], [q * .075, -.24, -.08], [q * .05, -.34, -.085]].map(p => p.map(n => n * s)), .04 * s, q < 0 ? hair : shine); }
      strand(tools, head, [[0, -.02, -.1], [0, -.14, -.115], [0, -.28, -.1], [0, -.4, -.1]].map(p => p.map(n => n * s)), .05 * s, hair);
      // The comb: a little golden fish, all that is left of her first shape.
      const comb = addGroup(THREE, head, 'Golden fish comb', .1 * s, .115 * s, -.01 * s, .9); comb.rotation.z = .3; mesh(round, gold, 0, 0, 0, .042 * s, .024 * s, .013 * s, comb); for (const q of [-1, 1]) mesh(round, gold, -.05 * s, q * .014 * s, 0, .024 * s, .012 * s, .006 * s, comb).rotation.z = -q * .6; mesh(round, hair, .022 * s, .006 * s, .012 * s, .005 * s, .005 * s, .004 * s, comb);
      for (const q of [-1, 1]) mesh(new THREE.OctahedronGeometry(.014 * s, 0), gold, q * .122 * s, -.052 * s, .01 * s, .8, 1.6, .8, head);
      cleanFace(tools, head, { lips: 0xc8544e });
      return { ...worn, update({ time, walk, phase }) { cloths.update(time, walk, phase); } };
    } }),
  // Samosir: a round-faced boy with tousled hair, a green vest and a cloth belt.
  samosir: Object.freeze({ id: 'samosir', name: 'Samosir', height: 1.46, headSize: 1.44, preset: 'slim', body: { shoulderWidth: .31, legLength: .95 }, skin: '#b87c55',
    hair: { style: 'short', color: '#2e2322' }, face: { preset: 'round', cheekShape: 'full', noseShape: 'button', noseSize: .85, eyeSize: 1.28, eyeColor: '#4a3326' },
    clothing: plain('#f2dfb4', '#7a4636', 't_shirt'), channels: CHANNELS, pose, reactions: Object.freeze([['wave', 'giggle'], ['cheer', 'giggle']]),
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, round, matte } = kit, head = headdress(THREE, joint, s), cut = tailor(tools), { on, part } = cut, top = part('chest', 'top'), waist = part('spine', 'waist'), open = { from: .34, to: TAU - .34 };
      waist.fit(0x3f8a6c, { grow: .013, ...open }); top.fit(0x3f8a6c, { grow: .014, high: .17, ...open }); for (const [from, to] of [[.3, .44], [TAU - .44, TAU - .3]]) { top.fit(ULOS.gold, { grow: .019, high: .17, from, to, segments: 2 }); waist.fit(ULOS.gold, { grow: .018, from, to, segments: 2 }); }
      wrap(cut, [[-.13, .06, 0xb9473f, .002], [-.145, -.115, ULOS.white, .006], [-.07, -.055, ULOS.black, .006], [.05, .12, ULOS.gold, .012]]);
      const tails = headband(tools, head, 0x3f8a6c, 1), hair = matte(0x2e2322), light = matte(0x44332f);
      for (let i = 0; i < 11; i++) { const a = i * 2.4, r = .05 + .045 * (i % 3) / 2; mesh(round, i % 3 ? hair : light, Math.sin(a) * r * s, (.15 - .018 * (i % 3)) * s, (Math.cos(a) * r - .005) * s, .046 * s, .03 * s, .046 * s, head); } strand(tools, head, [[0, .16, -.01], [.02, .21, -.01], [.055, .215, .01]].map(p => p.map(n => n * s)), .014 * s, hair);
      cleanFace(tools, head, { lips: 0xc0605a, eye: 1.25 });
      return { update({ time, walk, phase }) { tails.rotation.z = .1 * Math.sin(time * 1.9) + .16 * walk * Math.sin(phase); } };
    } }),
});

/** A neighbour: `look` { id, name, height, skin, hair, style, top, cloth, band, woman, tool } with a tool of 'basket' (on the head), 'tray', 'broom' or none. */
export const neighbour = ({ id, name, height = 1.72, skin = '#b47d58', hair = '#2f2524', style = 'short', top, cloth, band = ULOS.gold, woman = false, tool, sash, reactions = [['wave', 'greet'], ['nod', 'greet']] }) => ({
  id, name, height, headSize: 1.22, skin, preset: woman ? 'female' : 'normal', body: { shoulderWidth: woman ? .38 : .43 }, hair: { style: woman ? 'bun' : style, color: hair }, face: { preset: woman ? 'oval' : 'round', eyeSize: 1.1, noseShape: 'button' }, clothing: plain(top, '#5b4636'), channels: CHANNELS, pose, reactions,
  dress(tools) {
    const { THREE, kit, joint, k, head: s, rig } = tools, { mesh, round, matte } = kit, head = headdress(THREE, joint, s), cut = tailor(tools), tone = Number.parseInt(cloth.slice(1), 16); let worn = {};
    if (woman) worn = skirt(tools, { color: tone, hem: band, top: .17, wide: .27, length: .78, pleats: 6, depth: .03, curve: .8, layers: [[band, .55, .58, .006]] });
    else { wrap(cut, [[-.34, .06, tone], [-.355, -.31, band, .006], [.05, .12, band, .012]]); headband(tools, head, tone); }
    bodice(tools, { color: Number.parseInt(top.slice(1), 16), neck: .15, band, grow: .013 });
    const cloths = sash ? shawl(tools, { ground: sash }) : null;
    if (tool === 'basket') { const load = addGroup(THREE, head, 'Basket on the head', 0, .2 * s, 0); mesh(new THREE.TorusGeometry(.09 * s, .03 * s, 5, 12), matte(0xb9473f), 0, -.02 * s, 0, 1, 1, 1, load).rotation.x = Math.PI / 2; mesh(new THREE.CylinderGeometry(.25 * s, .16 * s, .16 * s, 12), matte(0xc4935a), 0, .07 * s, 0, 1, 1, 1, load); for (let i = 0; i < 9; i++) mesh(round, matte([0xf08a3c, 0x8fbf4f, 0xd6483c][i % 3]), Math.sin(i * 2.4) * .14 * s, (.17 + .03 * (i % 2)) * s, Math.cos(i * 2.4) * .14 * s, .07 * s, .065 * s, .07 * s, load); }
    if (tool === 'broom') { const hand = rig.sockets.get('rightHand'), broom = addGroup(THREE, hand, 'Broom', 0, 0, .02); broom.rotation.x = 1.25; mesh(new THREE.CylinderGeometry(.018, .018, 1.25, 6), matte(0x9a7a4c), 0, -.3, 0, 1, 1, 1, broom); mesh(new THREE.ConeGeometry(.16, .42, 9), matte(0xd9b563), 0, -1.02, 0, 1, 1, .6, broom); }
    cleanFace(tools, head, { lips: woman ? 0xc0605a : 0xa85c4c });
    return { ...worn, update({ time, walk, phase }) { cloths?.update(time, walk, phase); } };
  } });
export const NEIGHBOURS = Object.freeze({
  winnower: neighbour({ id: 'winnower', name: 'Rice winnower', woman: true, top: '#4f8f8a', cloth: '#6a4a7c' }),
  sweeper: neighbour({ id: 'sweeper', name: 'Village elder', hair: '#c9c4ba', top: '#d8c9a2', cloth: '#7d4038', tool: 'broom', sash: 0x3d4f7a, height: 1.7 }),
  carrier: neighbour({ id: 'carrier', name: 'Basket carrier', woman: true, top: '#d98a4e', cloth: '#3f6a5a', tool: 'basket', skin: '#a8704c', height: 1.7 }),
  farmer: neighbour({ id: 'farmer', name: 'Rice grower', top: '#7c9c5a', cloth: '#55607c', height: 1.78, skin: '#a06a48' }),
});

/** Somebody of the story; `sit` lowers the body to the ground (`seat` units above it). */
export function createValleyPerson({ THREE, scene, kit, sound }, who, home = {}, options = {}) {
  const look = LOOKS[who] ?? NEIGHBOURS[who], one = createFigure(THREE, options.parent ?? scene, kit, { ...look, ...options.look }, { ...home, sound, ...options }), act = one.update;
  one.update = dt => { act(dt); const sit = Math.min(1, one.travel.sit * one.travel.weight); if (sit > 0) one.body.position.y -= sit * (SIT_DROP * look.height / 1.82 * 1.06 - (options.seat ?? 0)); };
  return one;
}
/** The place between somebody's hands, for a thing they carry: writes into `out`. */
export function betweenHands({ leftHand, rightHand }, out, other) { leftHand.getWorldPosition(out); return out.add(rightHand.getWorldPosition(other)).multiplyScalar(.5); }
export const stage = createStage({ metadata, music: MUSIC, createSound: createStorySound, createActor: createValleyPerson });
