import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { TAU, approach, createInstances, createReaction, lambert } from './props.js';

// A jalur of Kuantan Singingi, Riau: a very long racing boat hollowed from one tree, painted
// along its sides, rowed by dozens. At the bow dances the anak coki (a child, for they weigh
// little), amidships stands the tukang concang who calls, and at the stern the tukang onjai
// bounces to give the rhythm. The bow points +x and y 0 is the water. Rowers are instanced.
export const ROWERS = 40;
export const DECK = .28; // height of the floor boards above the water
export const MOVES = Object.freeze(['wave', 'roll', 'point', 'salute', 'sky', 'wings']);
// Per move and side (-1 left, 1 right): upper arm [forward, out], forearm [forward, out].
const ARMS = {
  wave: (s, t) => [-.2, 1.5 + .35 * Math.sin(t * 5 + s), -.2, .5 * Math.sin(t * 5 + s - 1)],
  roll: (s, t) => [-1.05 + .25 * Math.sin(t * 8 + s), .25, -1.3 + .5 * Math.cos(t * 8 + s), -.5],
  point: s => (s > 0 ? [-1.55, .1, 0, 0] : [-.9, .9, -1.9, -.9]),
  salute: s => (s > 0 ? [-.5, 1.35, -.6, 1.75] : [.5, .5, 0, .2]),
  sky: (s, t) => [0, 2.7 + .15 * Math.sin(t * 7), 0, .2 * s],
  wings: (s, t) => [.15, 1.55 + .4 * Math.sin(t * 4), 0, .25 * Math.sin(t * 4 - 1)],
  bow: () => [-1.3, .15, -1.1, -.4],
};

/** The child dancer: `move` a name of MOVES or 'bow'; `still` keeps one move instead of taking turns. */
export function createDancer(THREE, parent, kit, { name, x, y, z = 0, outfit = 0xd8302e, cap = 0xf2c03a }) {
  const { mesh, box, round, matte } = kit, drum = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
  const cloth = matte(outfit), gold = matte(cap), skin = matte(0xc08a60), black = matte(0x1c1a22), shade = matte(0x2a8ad8);
  const object = addGroup(THREE, parent, name, x, y, z, Math.PI / 2), body = addGroup(THREE, object, `${name} body`, 0, .66, 0);
  const legs = [-1, 1].map(s => {
    const leg = addGroup(THREE, body, `${name} leg`, s * .13, 0, 0); mesh(drum(.11, .085, .36), cloth, 0, -.16, 0, 1, 1, 1, leg);
    const shin = addGroup(THREE, leg, `${name} shin`, 0, -.33, 0); mesh(drum(.085, .07, .32), cloth, 0, -.14, 0, 1, 1, 1, shin); mesh(round, skin, 0, -.3, .05, .09, .05, .14, shin);
    return { leg, shin, s };
  });
  mesh(drum(.19, .24, .56, 10), cloth, 0, .3, 0, 1, 1, 1, body); mesh(drum(.245, .245, .09, 10), gold, 0, .08, 0, 1, 1, 1, body); mesh(box, black, 0, .34, .21, .05, .42, .02, body);
  const head = addGroup(THREE, body, `${name} head`, 0, .8, 0);
  mesh(round, skin, 0, 0, 0, .23, .23, .22, head); mesh(box, black, 0, .03, .205, .34, .08, .03, head); for (const s of [-1, 1]) mesh(box, shade, s * .08, .03, .222, .13, .055, .012, head); mesh(box, matte(0x8a3a30), 0, -.09, .208, .09, .018, .012, head);
  mesh(drum(.22, .24, .1, 12), gold, 0, .17, 0, 1, 1, 1, head); mesh(new THREE.ConeGeometry(.16, .32, 8), gold, -.02, .35, -.02, 1, 1, .7, head).rotation.z = .2; mesh(drum(.235, .235, .025, 12), cloth, 0, .15, 0, 1, 1, 1, head);
  const arms = [-1, 1].map(s => {
    const arm = addGroup(THREE, body, `${name} arm ${s}`, s * .24, .52, 0); mesh(drum(.075, .06, .32), cloth, 0, -.14, 0, 1, 1, 1, arm);
    const fore = addGroup(THREE, arm, `${name} forearm ${s}`, 0, -.29, 0); mesh(drum(.06, .045, .28), cloth, 0, -.12, 0, 1, 1, 1, fore); mesh(drum(.058, .058, .04), gold, 0, -.24, 0, 1, 1, 1, fore); mesh(round, skin, 0, -.31, 0, .065, .08, .045, fore);
    return { arm, fore, s };
  });
  let time = 0, turn = 0, kneel = 0;
  const dancer = {
    object, move: 'wave', still: false,
    update(dt) {
      time += dt; turn += dt;
      if (!dancer.still && turn > 2.6) { turn = 0; dancer.move = MOVES[(MOVES.indexOf(dancer.move) + 1) % MOVES.length]; }
      kneel = approach(kneel, dancer.move === 'bow' ? 1 : 0, dt * 2);
      const k = Math.min(1, dt * 7), most = dt * 4.8, ease = (part, axis, to) => { part.rotation[axis] += Math.max(-most, Math.min(most, (to - part.rotation[axis]) * k)); };
      for (const { arm, fore, s } of arms) {
        const [ax, az, fx, fz] = ARMS[dancer.move](s, time);
        ease(arm, 'x', ax); ease(arm, 'z', s * az); ease(fore, 'x', fx); ease(fore, 'z', s * fz);
      }
      const sway = 1 - kneel;
      for (const { leg, shin, s } of legs) { const dip = .12 + .1 * Math.sin(time * 4 + s * 1.4) * sway; leg.rotation.x = -dip * sway - 1.5 * kneel; shin.rotation.x = 2 * dip * sway + 2.9 * kneel; leg.rotation.z = s * .1; }
      body.position.y = .66 - .34 * kneel - .02 * Math.abs(Math.sin(time * 4));
      body.rotation.z = .1 * Math.sin(time * 2) * sway; body.rotation.x = .85 * kneel; body.rotation.y = .25 * Math.sin(time * 1.3) * sway;
      head.rotation.z = .14 * Math.sin(time * 2 + 1) * sway;
    },
    reset(move = 'wave') { time = turn = kneel = 0; dancer.move = move; dancer.still = false; for (const { arm, fore } of arms) { arm.rotation.set(0, 0, 0); fore.rotation.set(0, 0, 0); } dancer.update(0); },
  };
  dancer.update(0);
  return dancer;
}

export function createJalur(THREE, scene, kit, { id, name, x = 0, z = 0, shirt = 0xfaf4e4, bandana = 0xf2d82a, paint = 0xd8302e, outfit, rowers = ROWERS, sound = () => {} }) {
  // A shorter boat for fewer rowers: `cut` comes off each half, `end` moves a point inward.
  const cut = (ROWERS - rowers) / 4 * .78, end = px => Math.sign(px) * Math.max(0, Math.abs(px) - cut);
  const { mesh, box, round, matte } = kit, drum = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
  const main = matte(paint), yellow = matte(0xf2c03a), blue = matte(0x2a7ac0), white = matte(0xfaf4e4), dark = matte(0x26242c), green = matte(0x2f8a5a), skin = matte(0xa86a44);
  const object = addGroup(THREE, scene, name, x, 0, z), body = addGroup(THREE, object, `${name} body`);
  // One long hull, lofted: [x, half width, keel, gunwale].
  const SECTIONS = [[-10.4, .04, .55, 1.15], [-9.6, .24, .1, .72], [-8, .46, -.18, .44], [-3, .56, -.24, .4], [3, .56, -.24, .4], [7.6, .46, -.16, .46], [9.2, .34, .02, .56], [10.3, .2, .34, .62]].map(([px, ...rest]) => [end(px), ...rest]);
  const ring = ([px, half, keel, top]) => [[px, top, -half], [px, keel + .12, -half * .85], [px, keel, 0], [px, keel + .12, half * .85], [px, top, half]];
  const points = [];
  for (let i = 0; i < SECTIONS.length - 1; i++) { const a = ring(SECTIONS[i]), b = ring(SECTIONS[i + 1]); for (let j = 0; j < 4; j++) points.push(...a[j], ...b[j], ...b[j + 1], ...a[j], ...b[j + 1], ...a[j + 1]); }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); geometry.computeVertexNormals();
  const skinned = main.clone(); skinned.side = THREE.DoubleSide; mesh(geometry, skinned, 0, 0, 0, 1, 1, 1, body).name = `${name} hull`;
  // The floor boards close the hull from side to side, so one never looks through the boat (in
  // AR the camera picture showed through, user 2026-12-27), with a seat board for each pair.
  const boards = [], edge = ([px, half, keel]) => { const deck = Math.max(DECK, keel + .1); return [[px, deck, -half * .96], [px, deck, half * .96]]; };
  for (let i = 0; i < SECTIONS.length - 1; i++) { const [a, b] = edge(SECTIONS[i]), [c, d] = edge(SECTIONS[i + 1]); boards.push(...a, ...d, ...c, ...a, ...b, ...d); }
  const deck = new THREE.BufferGeometry(); deck.setAttribute('position', new THREE.Float32BufferAttribute(boards.flat(), 3)); deck.computeVertexNormals();
  const timber = matte(0x9a6234).clone(); timber.side = THREE.DoubleSide; mesh(deck, timber, 0, 0, 0, 1, 1, 1, body).name = `${name} deck`;
  for (let i = 0; i < rowers / 2; i++) mesh(box, dark, -7.6 + cut + i * .78 + .06, DECK + .025, 0, .14, .05, .9, body);
  mesh(box, dark, -.4, .02, 0, 16.6 - 2 * cut, .1, .9, body); mesh(box, skinned, end(9.6), .57, 0, 1.4, .06, .52, body);
  // Painted swirls and a golden gunwale down both sides.
  for (const s of [-1, 1]) {
    mesh(box, yellow, -.2, .41, s * .57, 15.6 - 2 * cut, .07, .05, body);
    for (let i = 0; i < Math.round(30 - 2 * cut / .53); i++) { const px = -7.6 + cut + i * .53, wave = Math.sin(i * 1.3); mesh(round, [yellow, white, blue, green, dark][i % 5], px, .12 + .1 * wave, s * .565, .3, .1, .035, body).rotation.z = .5 * Math.cos(i * 1.3); }
    for (let i = 0; i < 6; i++) mesh(round, i % 2 ? white : yellow, end(8) + i * .36, .3 + i * .05, s * (.45 - i * .04), .16, .07, .03, body).rotation.z = .4;
  }
  // The stern sweeps up into a carved crest with ribbons.
  for (let i = 0; i < 6; i++) mesh(round, i % 2 ? yellow : main, end(-10.4) - i * .16 + i * i * .022, 1.15 + i * .26, 0, .26 - i * .025, .2, .09, body).rotation.z = -.9 + i * .28;
  const ribbons = [0, 1, 2].map(i => { const ribbon = addGroup(THREE, body, `${name} ribbon`, end(-10.5), 2.1 - i * .25, 0); mesh(box, [main, white, yellow][i], -.45, -.05, 0, .9, .12, .03, ribbon); return ribbon; });
  const part = (label, geometry, hex, count) => createInstances(THREE, body, `${name} ${label}`, geometry, lambert(THREE, hex), count);
  const N = rowers, torso = part('shirts', drum(.19, .15, .52), shirt, N), sashes = part('sashes', drum(.175, .165, .1), paint, N), heads = part('heads', new THREE.IcosahedronGeometry(.16, 1), 0xa86a44, N);
  const bands = part('bandanas', new THREE.ConeGeometry(.19, .2, 9), bandana, N), knots = part('knots', new THREE.ConeGeometry(.05, .2, 4), bandana, N), legs = part('legs', drum(.075, .065, .5, 6), 0x2a2a34, N);
  const arms = part('arms', drum(.052, .042, .5, 6), 0xa86a44, N * 2), paddles = part('paddles', drum(.028, .028, 1.05, 5), 0xfaf4e4, N), blades = part('blades', new THREE.ConeGeometry(.13, .46, 4).scale(1, 1, .2), paint === 0xd8302e ? 0xd8302e : 0xf2c03a, N);
  const spray = createInstances(THREE, object, `${name} spray`, new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xf4f8f0), 90);
  const dancer = createDancer(THREE, body, kit, { name: `${name} dancer`, x: end(9.55), y: .6, outfit: outfit ?? paint });
  /** A man standing in the boat: the caller amidships, the bouncer astern. */
  const standing = (label, px, cloth) => {
    const who = addGroup(THREE, body, `${name} ${label}`, px, .35, 0, Math.PI / 2);
    for (const s of [-1, 1]) mesh(drum(.085, .07, .66), cloth, s * .13, .33, 0, 1, 1, 1, who);
    const top = addGroup(THREE, who, `${name} ${label} top`, 0, .66, 0); mesh(drum(.19, .17, .6), cloth, 0, .3, 0, 1, 1, 1, top); mesh(round, skin, 0, .78, 0, .18, .18, .18, top); mesh(drum(.15, .2, .13), yellow, 0, .93, 0, 1, 1, 1, top);
    const waving = [-1, 1].map(s => { const arm = addGroup(THREE, top, `${name} ${label} arm`, s * .23, .52, 0); mesh(drum(.065, .045, .56), cloth, 0, -.26, 0, 1, 1, 1, arm); mesh(round, skin, 0, -.56, 0, .065, .07, .05, arm); return arm; });
    return { who, top, waving };
  };
  const caller = standing('caller', -.6, white), bouncer = standing('bouncer', end(-8.7), yellow);
  const react = createReaction(() => sound('gendang'), { duration: 2.6 }), hit = createHitBox(THREE, object, { y: .9, radius: 1.6, name: `${name} hit area` });
  let time = 0, stroke = 0, row = 0;
  const boat = {
    id, object, hit, dancer, onTap: react.onTap,
    /** `row` 0..1: how hard the crew paddles. */
    row: .6,
    update(dt) {
      time += dt; const amount = react.step(dt); row = approach(row, Math.max(boat.row, amount), dt * 1.5); stroke += dt * (2.4 + 4.2 * row);
      body.position.y = .03 * Math.sin(time * 1.8) + .04 * row * Math.sin(stroke); body.rotation.z = .006 * Math.sin(stroke + 1) * row;
      const pull = Math.sin(stroke), lift = Math.max(0, Math.cos(stroke)) * .22;
      for (let n = 0; n < N; n++) {
        const side = n % 2 ? 1 : -1, px = -7.6 + cut + Math.floor(n / 2) * .78 + (n % 2) * .12, pz = side * .24, lean = -.38 * pull * row, tx = px - Math.sin(lean) * .26, hx = px - Math.sin(lean) * .62, hy = .98 - .05 * Math.abs(pull);
        torso.put(n, [tx, .56, pz], 1, [0, 0, lean]); sashes.put(n, [px - Math.sin(lean) * .1, .38, pz], 1, [0, 0, lean]); heads.put(n, [hx, hy, pz]); bands.put(n, [hx, hy + .15, pz]); knots.put(n, [hx - .15, hy + .08, pz], 1, [0, 0, 1.9 + .3 * pull]);
        legs.put(n, [px + .25, .34, pz], 1, [0, 0, 1.75]);
        const gx = px + .34 + .26 * pull * row, angle = .5 * pull * row + .12;
        paddles.put(n, [gx, .48 + lift * row, side * .62], 1, [-side * .34, 0, angle]);
        blades.put(n, [gx + Math.sin(angle) * .66, -.1 + lift * row, side * .8], 1, [-side * .34, 0, angle + Math.PI]);
        for (const j of [0, 1]) arms.put(n * 2 + j, [tx + .26 + .12 * pull * row, .78 - j * .2 + .5 * lift * row, pz + side * (.14 + j * .1)], 1, [-side * .4, 0, 1.2 + .35 * pull * row + j * .25]);
      }
      // Water flung up where the blades bite, and the wash astern.
      for (let i = 0; i < 90; i++) {
        const u = (time * 1.6 + i * .137) % 1, wash = i >= 60, side = i % 2 ? 1 : -1;
        const at = wash ? [end(-10.4) - u * 5, .02, side * (.2 + u * 1.8)] : [-7.4 + cut + (i % (N / 2)) * .78 - u * .7, .05 + .5 * Math.sin(Math.PI * u), side * (.82 + u * .45)];
        spray.put(i, at, Math.max(.001, row * (1 - u) * (wash ? .22 : .09)));
      }
      ribbons.forEach((ribbon, i) => { ribbon.rotation.y = .35 * Math.sin(time * 6 + i); ribbon.rotation.z = .12 * Math.sin(time * 4 + i * 2); });
      caller.waving.forEach((arm, i) => { arm.rotation.z = (i ? 1 : -1) * (i ? 1.9 + .8 * Math.sin(stroke) : .35); }); caller.top.rotation.x = .12 * pull * row;
      const bounce = Math.abs(Math.sin(stroke)) * row; bouncer.who.position.y = .35 + .16 * bounce; bouncer.top.rotation.x = .5 * bounce; bouncer.waving.forEach((arm, i) => { arm.rotation.x = -.9 * bounce; arm.rotation.z = (i ? 1 : -1) * .5; });
      dancer.update(dt);
    },
    reset() { react.reset(); time = stroke = 0; row = boat.row = .6; object.position.set(x, 0, z); dancer.reset(); boat.update(0); },
  };
  boat.update(0);
  return boat;
}
