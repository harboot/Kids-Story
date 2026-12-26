import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, chance, createInstances, lambert, lerp } from './props.js';

// Momo, a plump woolly creature (original design): mint fur in tufts, a cream face, floppy ears
// and a sprout on his head. Every good habit opens one flower there: the first on the sprout
// itself, the other nine in a crown round it.

/** The outline of his body, [radius, height] from his foot to the top of his head. */
const OUTLINE = [[.001, .04], [.46, .06], [.7, .2], [.83, .46], [.85, .7], [.78, .98], [.62, 1.24], [.4, 1.43], [.18, 1.53], [.001, 1.56]];
const DEPTH = .92, FACE = Object.freeze({ y: .8, z: .6, a: .62, b: .62, c: .3 });
export const FLOWERS = 10;
/** How wide his body is at height y. */
export function radiusAt(y) {
  const i = Math.max(1, OUTLINE.findIndex(([, top]) => top >= y)), [r0, y0] = OUTLINE[i - 1], [r1, y1] = OUTLINE[i];
  return lerp(r0, r1, Math.max(0, Math.min(1, (y - y0) / (y1 - y0))));
}
/** A point on his cream face, `out` in front of it. */
function onFace(x, y, out = 0) {
  const r = radiusAt(y), body = DEPTH * Math.sqrt(Math.max(0, r * r - x * x)), k = 1 - (x / FACE.a) ** 2 - ((y - FACE.y) / FACE.b) ** 2;
  return [x, y, Math.max(body, k > 0 ? FACE.z + FACE.c * Math.sqrt(k) : 0) + out];
}

/** What Momo does, all at rest. A scene sets these channels every frame. */
export const REST = Object.freeze({
  x: 0, y: 0, z: 0, yaw: 0, lean: 0, roll: 0, // where he is; lean forward, roll to his side
  size: 1, squash: 0, // squash > 0 is flat and wide, < 0 is long and thin
  left: 0, right: 0, wave: 0, step: 0, // arms up, 0..1; wave of the right arm; feet that patter
  front: 0, rub: 0, // both hands together in front of him; they rub each other
  mud: 0, suds: 0, // mud on his hands and nose; soap suds on his hands (2 is a pair of giant gloves)
  open: 0, joy: 0, // mouth open; happy closed eyes
  sleepy: 0, // heavy eyelids: 0 is wide awake, 1 is nearly shut
  grin: 0, foam: 0, // a wide smile with all his teeth; foam round his mouth (1 is a long beard)
  wrap: 0, // rolled up in Kirana's blanket
  flowers: 0, // open flowers on his head, 0..10; a fraction is a flower that is opening
  dye: 0, tint: 0xffffff, // his wool takes the colour `tint`
  sprout: 0, // 1 is a sprout three times as big, -1 one that is folded away under a hat
});
export const QUILT = Object.freeze([0xf2705a, 0xffd24a, 0x58b4d8, 0xfff2d8]); // the colours of Kirana's blanket
const PETALS = [0xff8fb4, 0xffd24a, 0xa98af0, 0xff9a5a, 0x7ac4f4, 0xfff2f6, 0xff7a7a, 0xc8a0f0, 0xffc0d8, 0xffe88a];
const SIZE = 1.12;

export function createMomo(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, object = addGroup(THREE, scene, 'Momo'), body = addGroup(THREE, object, 'Momo body');
  object.rotation.order = body.rotation.order = 'YXZ';
  const plain = color => new THREE.MeshLambertMaterial({ color }), ball = new THREE.SphereGeometry(1, 16, 12);
  const fur = plain(0x6fcfbe), deep = plain(0x48b0a2), cream = plain(0xfff0d6), pink = plain(0xffa79a), ink = plain(0x33211c), white = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x606060 });
  for (const wool of [fur, deep]) wool.userData.recolors = true; // see `dye`
  const lathe = (outline, sides = 28) => new THREE.LatheGeometry(outline.map(([r, y]) => new THREE.Vector2(r, y)), sides);
  mesh(lathe(OUTLINE).scale(1, 1, DEPTH), fur, 0, 0, 0, 1, 1, 1, body).name = 'Momo fur';
  // Tufts of wool all over him, except on his face.
  const spots = [];
  for (let i = 0; i < 300; i++) {
    const y = .16 + 1.36 * (i + .5) / 300, a = i * 2.39996, r = radiusAt(y), x = Math.sin(a) * r, z = Math.cos(a) * r * DEPTH;
    if (z > 0 && (x / .72) ** 2 + ((y - FACE.y) / .7) ** 2 < 1) continue;
    spots.push([x, y, z, a, i]);
  }
  const tufts = createInstances(THREE, body, 'Momo tufts', new THREE.ConeGeometry(.12, .3, 5).translate(0, .08, 0), lambert(THREE, 0x6fcfbe), spots.length), woolly = tufts.mesh.material;
  spots.forEach(([x, y, z, a, i], n) => { const up = (y - .8) / .76; tufts.put(n, [x, y, z], .85 + .4 * chance(i), [2.25 - 1.5 * Math.max(0, up) ** 2, a, .3 * (chance(i + 40) - .5)]); tufts.color(n, [0xffffff, 0xe2fff4, 0xd0f0ea][i % 3]); });
  mesh(ball, cream, 0, FACE.y, FACE.z, FACE.a, FACE.b, FACE.c, body).name = 'Momo face';

  // Face: big eyes that blink, a happy pair, a button nose, cheeks, a smile and an open mouth.
  const eyes = [-1, 1].map(s => {
    const eye = addGroup(THREE, body, 'Momo eye', ...onFace(s * .25, .98), s * .16), lid = addGroup(THREE, body, 'Momo happy eye', ...onFace(s * .25, .95, .02), s * .16);
    mesh(ball, white, 0, 0, 0, .15, .18, .07, eye); mesh(ball, ink, -s * .02, -.01, .045, .108, .138, .045, eye); mesh(ball, white, -.04, .055, .082, .038, .048, .018, eye); mesh(ball, white, .035, -.055, .084, .018, .024, .012, eye);
    mesh(new THREE.TorusGeometry(.12, .024, 6, 14, Math.PI), ink, 0, -.03, 0, 1, 1, 1, lid);
    return { eye, lid };
  });
  mesh(ball, deep, ...onFace(0, .84, .01), .07, .05, .05, body); for (const s of [-1, 1]) mesh(ball, pink, ...onFace(s * .43, .76, -.02), .1, .065, .035, body).rotation.y = s * .45;
  const smile = addGroup(THREE, body, 'Momo smile', ...onFace(0, .72, .01)), mouth = addGroup(THREE, body, 'Momo mouth', ...onFace(0, .64, -.01));
  mesh(new THREE.TorusGeometry(.12, .024, 6, 16, Math.PI * .9).rotateZ(Math.PI * 1.05), ink, 0, 0, 0, 1, 1, 1, smile);
  mesh(ball, matte(0x8c2430), 0, 0, 0, .16, .14, .05, mouth); mesh(ball, matte(0xff7a86), 0, -.06, .03, .1, .055, .03, mouth);

  const grin = addGroup(THREE, body, 'Momo grin', ...onFace(0, .67, -.02)); mesh(ball, matte(0x8c2430), 0, 0, 0, .25, .14, .06, grin);
  for (let i = 0; i < 6; i++) { const x = -.165 + i * .066, up = Math.sqrt(1 - (x / .25) ** 2); mesh(ball, white, x, .062 * up, .05 * up, .036, .045, .024, grin); mesh(ball, white, x, -.056 * up, .05 * up, .034, .038, .022, grin); }
  const beard = addGroup(THREE, body, 'Momo foam', ...onFace(0, .6, -.02)), froth = plain(0xffffff);
  for (let i = 0; i < 26; i++) { const a = i * 2.39996, r = Math.sqrt((i + .5) / 26), x = Math.sin(a) * r * .4, y = -.16 + Math.cos(a) * r * .3; if (Math.abs(x) < .16 && y > -.02) continue; mesh(ball, froth, x, y, .07 * (1 - r) - .1 * x * x, .1 + .05 * chance(i), .1 + .04 * chance(i + 9), .09, beard); }

  // Floppy ears, the sprout with its two leaves, and the flowers.
  const ears = [-1, 1].map(s => { const ear = addGroup(THREE, body, 'Momo ear', s * .46, 1.34, -.02); mesh(ball, fur, s * .2, -.2, 0, .15, .34, .11, ear).rotation.z = s * .5; mesh(ball, pink, s * .21, -.21, .05, .085, .23, .08, ear).rotation.z = s * .5; return { ear, s }; });
  const sprout = addGroup(THREE, body, 'Momo sprout', 0, 1.5, 0); mesh(new THREE.CylinderGeometry(.03, .045, .44, 7), matte(0x5a9a3c), 0, .2, 0, 1, 1, 1, sprout);
  const leaves = [-1, 1].map(s => { const leaf = addGroup(THREE, sprout, 'Momo leaf', 0, .2, 0); mesh(ball, matte(s < 0 ? 0x7fcb54 : 0x5cb344), s * .2, .02, 0, .21, .03, .11, leaf); return { leaf, s }; });
  const flowers = Array.from({ length: FLOWERS }, (_, i) => {
    const a = (i - 1) / (FLOWERS - 1) * TAU, first = i === 0, r = radiusAt(1.36) + .12;
    const flower = first ? addGroup(THREE, sprout, 'Momo flower 1', 0, .42, 0) : addGroup(THREE, body, `Momo flower ${i + 1}`, Math.sin(a) * r, 1.4, Math.cos(a) * r * DEPTH, a);
    flower.rotation.order = 'YXZ'; flower.rotation.x = first ? .75 : .95;
    const size = first ? 1.35 : 1, tint = plain(PETALS[i]); for (let p = 0; p < 6; p++) { const b = p / 6 * TAU; mesh(ball, tint, Math.sin(b) * .1 * size, .03, Math.cos(b) * .1 * size, .075 * size, .025, .075 * size, flower); } mesh(ball, matte(i === 1 || i === 9 ? 0xff9a3a : 0xffe06a), 0, .055, 0, .065 * size, .04, .065 * size, flower);
    return flower;
  });

  // Arms and feet.
  const arms = [-1, 1].map(s => { const arm = addGroup(THREE, body, s < 0 ? 'Momo left arm' : 'Momo right arm', s * .76, .82, .08); mesh(ball, fur, 0, -.2, 0, .13, .28, .13, arm); mesh(ball, deep, 0, -.42, .01, .13, .12, .13, arm); return arm; });
  const dirt = matte(0x7a4a2c), soap = plain(0xffffff), muddy = arms.map(arm => { const mud = addGroup(THREE, arm, 'Momo mud', 0, -.42, .01); for (let i = 0; i < 7; i++) { const a = i * 2.4; mesh(ball, dirt, .1 * Math.sin(a), .07 * Math.cos(i * 1.7), .1 * Math.cos(a), .075, .06, .075, mud); } return mud; });
  const smudge = addGroup(THREE, body, 'Momo smudge', ...onFace(.3, .74, .0)); mesh(ball, dirt, 0, 0, 0, .1, .06, .03, smudge); mesh(ball, dirt, -.07, .06, 0, .05, .04, .025, smudge);
  const suds = arms.map(arm => { const foam = addGroup(THREE, arm, 'Momo suds', 0, -.42, .01); for (let i = 0; i < 11; i++) { const a = i * 2.4, y = 1 - 2 * (i + .5) / 11, r = Math.sqrt(1 - y * y); mesh(ball, soap, .13 * r * Math.sin(a), .13 * y, .13 * r * Math.cos(a), .09 + .03 * chance(i), .09, .09, foam); } return foam; });
  const feet = [-1, 1].map(s => { const foot = addGroup(THREE, body, 'Momo foot', s * .34, .1, .24); mesh(ball, deep, 0, 0, 0, .23, .13, .32, foot); for (const x of [-.11, 0, .11]) mesh(ball, pink, x, .03, .29, .045, .045, .03, foot); return foot; });

  // Kirana's blanket rolled round him up to his chin, like a sticky-rice roll in its leaf.
  const roll = addGroup(THREE, body, 'Momo blanket'), edge = y => radiusAt(Math.max(.2, y)) + .17, HEM = [.0, .13, .27, .41, .55, .68];
  for (let i = 0; i < HEM.length - 1; i++) mesh(lathe([[edge(HEM[i]), HEM[i]], [edge((HEM[i] + HEM[i + 1]) / 2) + .035, (HEM[i] + HEM[i + 1]) / 2], [edge(HEM[i + 1]), HEM[i + 1]]]), new THREE.MeshLambertMaterial({ color: QUILT[i % 4], side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, roll);
  mesh(new THREE.TorusGeometry(edge(.68) - .02, .07, 7, 28).rotateX(Math.PI / 2), matte(QUILT[3]), 0, .69, 0, 1, 1, 1, roll);
  for (let i = 0; i < 5; i++) { const y = .1 + i * .13; mesh(ball, matte(QUILT[(i + 2) % 4]), Math.sin(.55 + i * .1) * (edge(y) + .02), y, Math.cos(.55 + i * .1) * (edge(y) + .02), .07, .09, .07, roll); } // its loose edge

  const hit = createHitBox(THREE, object, { radius: 1.1, y: 1, name: 'Momo hit area' }), pose = { ...REST };
  const wool = [[fur, 1], [woolly, 1], [deep, .72]].map(([skin, shade]) => ({ skin, shade, own: skin.color.clone() })), dyed = new THREE.Color();
  let time = 0, blink = 0, droop = 0;
  const swing = raise => .35 + 2.3 * raise; // 0 hangs down beside the body, 1 points up
  return {
    id: 'momo', object, hit, pose,
    /** Puts every channel back at rest, then sets the given ones. */
    set(channels) { Object.assign(pose, REST, channels); },
    update(dt) {
      time += dt; blink = (blink + dt) % 4.3;
      const p = pose, flat = p.squash + .014 * Math.sin(time * 2.1), sway = Math.sin(time * 1.6), loose = 1 - p.wrap;
      object.visible = p.size > .02; object.position.set(p.x, p.y, p.z); object.rotation.y = p.yaw; object.scale.setScalar(SIZE * (object.visible ? p.size : 1));
      body.rotation.set(p.lean, 0, p.roll + .022 * Math.sin(time * 1.2)); body.scale.set(1 + flat * .5, 1 - flat, 1 + flat * .5);
      arms[0].rotation.set(-.2, 0, -swing(p.left) - .06 * sway); arms[1].rotation.set(-.2, 0, swing(Math.max(p.right, p.wave * .85)) + .06 * sway + p.wave * .3 * Math.sin(time * 7));
      arms.forEach((arm, i) => {
        const s = i * 2 - 1, k = p.front; arm.visible = loose > .15; arm.scale.setScalar(Math.max(.15, loose) * (1 + .35 * k));
        arm.rotation.x = lerp(-.2, -1.3, k); arm.rotation.z = lerp(arm.rotation.z, -s * .68, k); arm.position.set(s * lerp(.76, .62, k), lerp(.82, .74, k) + .03 * p.rub * Math.sin(time * 9 + i), lerp(.08, .58, k) + s * .08 * p.rub * Math.sin(time * 9));
        muddy[i].visible = p.mud > .02; muddy[i].scale.setScalar(Math.max(.02, p.mud)); suds[i].visible = p.suds > .02; suds[i].scale.setScalar(Math.max(.02, p.suds));
      });
      smudge.visible = p.mud > .02; smudge.scale.setScalar(Math.max(.02, p.mud));
      feet.forEach((foot, i) => { foot.position.y = .1 + .14 * p.step * Math.max(0, Math.sin(time * 9 + i * Math.PI)); });
      const lift = Math.max(-.3, Math.min(1.2, -flat * 1.6)); droop += Math.max(-dt * 4, Math.min(dt * 4, lift - droop)); // the ears follow, a little late
      for (const { ear, s } of ears) ear.rotation.z = s * (.1 + .07 * Math.sin(time * 1.9 + s) + droop);
      sprout.rotation.set(-.4 * Math.sin(p.lean), 0, .07 * sway); for (const { leaf, s } of leaves) leaf.rotation.z = s * (.3 + .08 * Math.sin(time * 2.3 + s));
      sprout.scale.setScalar(Math.max(.02, 1 + (p.sprout > 0 ? 2 : 1) * p.sprout));
      for (const { skin, shade, own } of wool) skin.color.copy(own).lerp(dyed.set(p.tint).multiplyScalar(shade), p.dye);
      flowers.forEach((flower, i) => { const k = smooth(p.flowers - i); flower.visible = k > .01; flower.scale.setScalar(Math.max(.01, k)); });
      const shut = blink > 4.12 ? 1 - Math.abs(blink - 4.21) / .09 : 0, happy = p.joy > .5;
      for (const { eye, lid } of eyes) { eye.scale.y = Math.max(.06, (1 - shut) * (1 - .8 * p.sleepy)); eye.visible = !happy && shut < .9; lid.visible = !eye.visible; }
      mouth.visible = p.open > .05; mouth.scale.set(.7 + .3 * p.open, Math.max(.05, p.open), 1); grin.visible = p.grin > .05; grin.scale.set(.6 + .4 * p.grin, Math.max(.05, p.grin), 1); if (grin.visible) mouth.visible = false; smile.visible = !mouth.visible && !grin.visible;
      beard.visible = p.foam > .03; beard.scale.setScalar(Math.max(.03, p.foam * (1 + .03 * Math.sin(time * 5))));
      roll.visible = p.wrap > .02; roll.scale.set(1 + .5 * (1 - p.wrap), Math.max(.05, p.wrap), 1 + .5 * (1 - p.wrap)); // it opens out and slides down
    },
    reset() { time = blink = droop = 0; Object.assign(pose, REST); },
  };
}
