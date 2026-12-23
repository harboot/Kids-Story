import { addGroup } from '../../core/geometry.js';
import { chance } from './props.js';

// Shania, the little girl of "From Seed to Rice": big dark eyes, rosy cheeks, a black bob
// with a full fringe, an explorer's outfit and a purple backpack with a swinging rice charm.
// Everything that moves (eyes, hair, charm) is a group of its own.
const HAIR = 0x2a2228, SHEEN = 0x4d485c, GLINT = 0x6c6880;

/** Big shiny eyes with lashes in place of the plain ones, blush and a rosy lip. Returns the two eyes. */
function buildFace({ THREE, kit, joint, head: s }) {
  const { mesh, round, matte } = kit, face = addGroup(THREE, joint('head'), 'Shania face'), lash = matte(0x241a1e);
  face.scale.setScalar(s);
  for (const part of joint('head').children) if (part.isMesh && ['eye', 'iris', 'cream'].includes(part.name)) part.visible = false;
  const eyes = [-1, 1].map(side => {
    const eye = addGroup(THREE, face, 'Shania eye', side * .052, .108, .1, side * .3), put = (material, x, y, z, a, b, c) => mesh(round, material, x, y, z, a, b, c, eye);
    mesh(new THREE.SphereGeometry(1, 14, 10), matte(0xfffdf8), 0, 0, 0, .03, .031, .013, eye);
    mesh(new THREE.SphereGeometry(1, 14, 10), matte(0x5c3826), -side * .002, -.001, .0065, .0225, .026, .0115, eye);
    mesh(new THREE.SphereGeometry(1, 12, 8), matte(0x1a1214), -side * .002, 0, .0125, .0145, .0185, .0085, eye);
    put(new THREE.MeshBasicMaterial({ color: 0xffffff }), .005, .0095, .0205, .0065, .0075, .003); put(matte(0xffffff), -.007, -.0095, .019, .0032, .0036, .002);
    const lid = mesh(new THREE.TorusGeometry(.03, .0036, 5, 12, Math.PI * .84), lash, 0, .001, .008, 1, 1.04, 1, eye); lid.rotation.z = Math.PI * .08;
    for (const [a, turn] of [[.032, .5], [.0295, .95]]) mesh(round, lash, side * a, .031 * Math.sin(turn), .007, .0085, .0026, .0026, eye).rotation.z = side * turn;
    return eye;
  });
  for (const side of [-1, 1]) mesh(round, matte(0xf59a8e), side * .083, .066, .078, .021, .013, .008, face).rotation.y = side * .75; // blush
  mesh(round, matte(0xe8707e), 0, .0315, .098, .019, .0065, .0085, face);
  return eyes;
}

/** The bob: crown, sides and back made of separate locks that curl in under the chin, and a feathered fringe. */
function buildHair({ THREE, kit, joint, head: s }) {
  const { mesh, round, matte } = kit, hair = addGroup(THREE, joint('head'), 'Bob hair', 0, 0, -.008 * s), tones = [HAIR, HAIR, 0x352c34];
  hair.scale.setScalar(s);
  mesh(new THREE.SphereGeometry(.16, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), matte(HAIR), 0, .152, 0, 1, .84, .98, hair);
  const sheet = new THREE.MeshLambertMaterial({ color: HAIR, flatShading: true, side: THREE.DoubleSide }), open = .95, rings = [[.155, .158], [.09, .165], [.03, .168], [-.01, .158]];
  for (let i = 1; i < rings.length; i++) { const [high, wide] = rings[i - 1], [low, narrow] = rings[i]; mesh(new THREE.CylinderGeometry(wide, narrow, high - low, 24, 1, true, open, Math.PI * 2 - open * 2), sheet, 0, (high + low) / 2, 0, 1, 1, .98, hair); }
  // Locks all round: a long strand and a tip that turns in.
  const locks = 17;
  for (let i = 0; i < locks; i++) {
    const a = .98 + (Math.PI * 2 - 1.96) * i / (locks - 1), sx = Math.sin(a), cz = Math.cos(a), drop = .008 * chance(i + 3), tone = matte(tones[i % 3]);
    mesh(round, tone, sx * .163, .07 - drop, cz * .16, .034, .096, .015, hair).rotation.y = a;
    const tip = mesh(round, tone, sx * .153, -.02 - drop, cz * .15, .034, .036, .024, hair); tip.rotation.set(.5, a, 0, 'YXZ');
  }
  // The fringe: tapering strands side by side, a little uneven, just above her eyes.
  const strand = new THREE.ConeGeometry(1, 1, 6).rotateX(Math.PI);
  for (let i = 0; i < 13; i++) {
    const a = (i - 6) * .155, long = .062 + .012 * chance(i + 20);
    const one = mesh(strand, matte(i % 4 === 1 ? SHEEN : tones[i % 3]), Math.sin(a) * .15, .19 - long / 2, Math.cos(a) * .148, .02, long, .012, hair); one.rotation.set(-.1, a, (i - 6) * .022, 'YXZ');
  }
  // Light on the crown, in short streaks.
  for (let i = 0; i < 11; i++) { const a = (i - 5) * .23, up = .72 + .05 * (i % 2), r = .1605; const glint = mesh(round, matte(i % 2 ? SHEEN : GLINT), Math.sin(a) * Math.cos(up) * r, .152 + Math.sin(up) * r * .84, Math.cos(a) * Math.cos(up) * r * .98, .008, .024, .003, hair); glint.rotation.set(-up * .85, a, 0, 'YXZ'); }
  // A flower clip over one ear and small gold earrings.
  const clip = addGroup(THREE, hair, 'Flower clip', .147, .148, .075, 1.05); clip.scale.setScalar(1.1);
  for (let i = 0; i < 5; i++) mesh(round, matte(0xffffff), Math.sin(i * 1.257) * .02, Math.cos(i * 1.257) * .02, 0, .014, .014, .006, clip); mesh(round, matte(0xffd23a), 0, 0, .005, .011, .011, .007, clip);
  for (const side of [-1, 1]) mesh(round, matte(0xffd24a), side * .137, .038, .083, .008, .008, .008, hair);
  return hair;
}

/** Shirt with a daisy, belted shorts, striped socks, trainers and the backpack. Returns the swinging charm. */
function buildOutfit({ THREE, kit, joint, k }) {
  const { mesh, box, round, matte } = kit, chest = joint('chest'), hips = joint('hips'), white = matte(0xffffff), sun = matte(0xffd23a), rose = matte(0xe85a94), purple = matte(0x8a5ad0), violet = matte(0x7044b4), sky = matte(0x4ab8f0), leaf = matte(0x5ac07a), rust = matte(0xe07a28);
  const put = (parent, material, x, y, z, a, b = a, c = a) => mesh(round, material, x * k, y * k, z * k, a * k, b * k, c * k, parent), slab = (parent, material, x, y, z, w, h, d) => mesh(box, material, x * k, y * k, z * k, w * k, h * k, d * k, parent);
  const band = (parent, material, y, top, bottom, h, deep = 1, x = 0) => mesh(new THREE.CylinderGeometry(top * k, bottom * k, h * k, 16, 1, true), material, x * k, y * k, 0, 1, 1, deep, parent);
  // Shirt: collar, sleeve edges, the daisy.
  mesh(new THREE.TorusGeometry(.082 * k, .013 * k, 6, 18).rotateX(Math.PI / 2), white, 0, .222 * k, 0, 1, 1, .88, chest);
  for (const side of ['left', 'right']) band(joint(`${side}Shoulder`), rose, -.15, .088, .09, .022);
  for (let i = 0; i < 7; i++) put(chest, white, Math.sin(i * .8976) * .032, .035 + Math.cos(i * .8976) * .032, .137, .019, .019, .008); put(chest, sun, 0, .035, .143, .018, .018, .009);
  // Shorts: belt with a buckle, turned-up legs, pockets.
  band(hips, rust, .06, .184, .188, .04, .66); slab(hips, sun, 0, .06, .126, .058, .046, .016); slab(hips, rust, 0, .06, .134, .03, .02, .008);
  for (const s of [-1, 1]) slab(hips, rust, s * .105, .005, .1, .06, .012, .012).rotation.z = s * .4;
  // Socks with stripes, trainers with a pink toe cap, a sole and laces.
  for (const side of ['left', 'right']) {
    const knee = joint(`${side}Knee`), foot = joint(`${side}Ankle`);
    band(knee, sun, -.27, .064, .06, .15); for (const y of [-.215, -.25]) band(knee, white, y, .068, .067, .014); band(knee, matte(0xffe37a), -.19, .072, .068, .03);
    put(foot, rose, 0, -.045, .128, .052, .034, .045); for (const z of [.055, .08]) slab(foot, rose, 0, .002 - (z - .055) * .5, z, .062, .009, .012);
  }
  // Bracelets.
  band(joint('leftElbow'), sky, -.2, .051, .051, .022); band(joint('leftElbow'), sun, -.175, .053, .053, .014); band(joint('rightElbow'), leaf, -.2, .051, .051, .02);

  // The backpack: rounded body, flap with a leaf, pockets, a rolled mat, a flask, curved straps.
  const pack = addGroup(THREE, chest, 'Backpack', 0, .06 * k, -.2 * k);
  slab(pack, purple, 0, -.01, 0, .3, .3, .15); for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.075 * k, .075 * k, .3 * k, 10), purple, s * .15 * k, -.01 * k, 0, .55, 1, 1, pack); put(pack, purple, 0, .14, 0, .185, .065, .078); put(pack, purple, 0, -.16, 0, .175, .035, .074);
  slab(pack, violet, 0, .1, -.08, .27, .13, .022); mesh(new THREE.CylinderGeometry(.135 * k, .135 * k, .022 * k, 16, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), violet, 0, .036 * k, -.08 * k, 1, .4, 1, pack);
  slab(pack, matte(0xa67ae4), 0, -.09, -.095, .2, .12, .05); slab(pack, sun, 0, -.045, -.122, .19, .012, .006); slab(pack, sun, 0, .0, -.097, .042, .05, .016);
  for (const s of [-1, 1]) { put(pack, leaf, s * .03, .105, -.094, .036, .016, .007).rotation.z = s * .65; put(pack, matte(0xa67ae4), s * .185, -.08, -.01, .03, .06, .05); }
  mesh(new THREE.CylinderGeometry(.045 * k, .045 * k, .36 * k, 14).rotateZ(Math.PI / 2), leaf, 0, -.225 * k, -.01 * k, 1, 1, 1, pack); for (const x of [-.1, .1]) mesh(new THREE.TorusGeometry(.046 * k, .009 * k, 5, 14).rotateY(Math.PI / 2), sun, x * k, -.225 * k, -.01 * k, 1, 1, 1, pack); for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(.022 * k, .006 * k, 4, 12).rotateY(Math.PI / 2), matte(0xb8f0c4), s * .181 * k, -.225 * k, -.01 * k, 1, 1, 1, pack);
  mesh(new THREE.CylinderGeometry(.034 * k, .034 * k, .15 * k, 12), sky, .215 * k, -.01 * k, -.01 * k, 1, 1, 1, pack); mesh(new THREE.CylinderGeometry(.022 * k, .03 * k, .03 * k, 12), white, .215 * k, .08 * k, -.01 * k, 1, 1, 1, pack);
  for (const s of [-1, 1]) {
    const way = [[.09, -.07, .118], [.1, .03, .134], [.105, .12, .126], [.105, .185, .085], [.103, .226, .015], [.1, .205, -.06], [.1, .13, -.125]].map(([x, y, z]) => new THREE.Vector3(s * x * k, y * k, z * k));
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(way), 14, .0175 * k, 6), purple, 0, 0, 0, 1, 1, 1, chest); slab(chest, sun, s * .1, .03, .148, .042, .026, .014);
  }
  const charm = addGroup(THREE, pack, 'Rice charm', -.09 * k, -.02 * k, -.125 * k); slab(charm, white, 0, -.03, 0, .006, .06, .006); for (let i = 0; i < 7; i++) put(charm, sun, (i % 2 - .5) * .022, -.06 - i * .013, 0, .011, .016, .011);
  return charm;
}

/** Everything Shania wears; `update` makes her blink and lets hair and charm swing after her steps. */
export function dressShania(tools) {
  const eyes = buildFace(tools), hair = buildHair(tools), charm = buildOutfit(tools);
  let time = 0, swing = 0;
  const show = person => {
    const walk = person?.pose('walk') ?? 0, lively = .25 + .75 * Math.max(walk, person?.pose('cheer') ?? 0), u = time % 3.7, blink = u < .18 ? Math.sin(u / .18 * Math.PI) : 0;
    for (const eye of eyes) eye.scale.y = 1 - .92 * blink;
    hair.rotation.set(.018 * Math.sin(swing * .5) * lively, 0, .035 * Math.sin(swing * .5 + .6) * lively);
    charm.rotation.set(.12 * lively * Math.sin(swing * .5), 0, .35 * lively * Math.sin(swing * .5 + 1));
  };
  return {
    update(dt, person) { time += dt; swing += dt * (3 + 5 * person.pose('walk')); show(person); },
    reset() { time = 1; swing = 0; show(); },
  };
}

export const SHANIA = Object.freeze({
  id: 'shania', name: 'Shania', child: true, height: 1.5, headSize: 1.6, armThickness: .92, skin: '#e2ae86', hair: { style: 'bald', color: '#2a2228' }, face: { noseSize: .72, mouthWidth: .9, eyebrowShape: 'arched', eyebrowColor: '#3a2c2c' },
  clothing: { top: { style: 't_shirt', color: '#ff7fb0' }, bottom: { style: 'shorts', color: '#ff9a3c' }, footwear: { style: 'shoes', color: '#ffffff' } },
  reactions: ['cheer', 'wave'], sounds: ['giggle', 'hello'], idle: 'straps', dress: dressShania,
});
