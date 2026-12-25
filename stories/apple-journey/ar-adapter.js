// "An Apple's Journey Through the Body" in AR, opened from the last scene (The Complete Story):
// a child about 80 cm high stands on the real floor like a doctor's model, with a solid body,
// open in front, and the organs inside: also those the story does not tell about. The heart
// beats and the lungs breathe; no apple (user, 2026-12-25). Silent, no taps.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { beatAt } from './heart-friends.js';

export const AR_BODY_HEIGHT = .8; // metres, from the floor to the top of the hair
const BREATH = 4.2; // seconds for one breath in and out
const TAU = Math.PI * 2;
/** Every organ of the model, by the name of its group. */
export const AR_ORGANS = Object.freeze(['brain', 'windpipe', 'lungs', 'heart', 'diaphragm', 'food pipe', 'liver', 'gallbladder', 'stomach', 'spleen', 'pancreas', 'kidneys', 'small intestine', 'large intestine', 'bladder', 'blood vessels'].map(name => `AR ${name}`));

export function createBodyAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(); object.name = 'AR body';
  const kit = createSceneKit(THREE, object, { flatShading: false }), { mesh, round, matte } = kit;
  const vec = p => new THREE.Vector3(...p), curve = points => new THREE.CatmullRomCurve3(points.map(vec), false, 'centripetal');
  const tube = (points, radius, material, parent, segments = 48) => mesh(new THREE.TubeGeometry(curve(points), segments, radius, 10), material, 0, 0, 0, 1, 1, 1, parent);
  const ball = new THREE.SphereGeometry(1, 24, 18), capsule = (radius, length) => new THREE.CapsuleGeometry(radius, length, 8, 18);
  const shiny = (color, shininess = 35) => new THREE.MeshPhongMaterial({ color, specular: 0x403030, shininess });
  const child = addGroup(THREE, object, 'AR child');
  const blob = (material, x, y, z, a, b = a, c = a, parent = child, turn = 0) => { const one = mesh(ball, material, x, y, z, a, b, c, parent); one.rotation.z = turn; return one; };

  // The body: skin outside, a deep blue inside, so that every organ stands out against it.
  const skin = matte(0xf2b48c), lining = new THREE.MeshLambertMaterial({ color: 0x2f4a6a, side: THREE.BackSide }), shirt = matte(0x3f8fe0), shorts = matte(0x2c5fb0);
  const PROFILE = [[.01, 2.3], [1.35, 2.35], [1.7, 2.75], [1.65, 3.6], [1.75, 4.6], [1.95, 5.6], [1.75, 6.25], [.7, 6.65], [.01, 6.7]];
  const hollow = new THREE.LatheGeometry(PROFILE.map(p => new THREE.Vector2(...p)), 28, Math.PI / 2, Math.PI).scale(1, 1, .6);
  mesh(hollow, skin, 0, 0, 0, 1, 1, 1, child).name = 'AR back'; mesh(hollow, lining, 0, 0, 0, 1, 1, 1, child).name = 'AR inside';
  // A firm edge round the opening, so that the shape is clear against any room.
  for (const s of [-1, 1]) tube(PROFILE.slice(1, -1).map(([r, y]) => [s * r, y, 0]).concat([[0, 6.7, 0]]), .13, skin, child);
  tube([[-1.35, 2.35, 0], [0, 2.28, .1], [1.35, 2.35, 0]], .16, shorts, child, 16);
  for (const s of [-1, 1]) {
    mesh(capsule(.42, .5), shirt, s * 2.12, 5.55, -.1, 1, 1, 1, child).rotation.z = s * .5;
    mesh(capsule(.3, 1.9), skin, s * 2.6, 4.2, -.1, 1, 1, 1, child).rotation.z = s * .22;
    blob(skin, s * 2.86, 2.9, -.1, .34, .36, .3);
    mesh(capsule(.55, .5), shorts, s * .72, 2.05, -.05, 1, 1, 1, child);
    mesh(capsule(.38, 1.2), skin, s * .74, 1.05, -.05, 1, 1, 1, child);
    blob(matte(0xe8483c), s * .76, .3, .2, .58, .3, .82);
  }
  // The head: the face below, and the top open over the brain.
  const HEAD = 7.95, R = 1.4;
  mesh(new THREE.SphereGeometry(R, 28, 20, 0, Math.PI, Math.PI * .5, Math.PI * .5), skin, 0, HEAD, 0, 1, 1, 1, child).name = 'AR face';
  const skull = new THREE.SphereGeometry(R, 28, 20, Math.PI, Math.PI);
  mesh(skull, skin, 0, HEAD, 0, 1, 1, 1, child); mesh(skull, lining, 0, HEAD, 0, 1, 1, 1, child);
  mesh(new THREE.TorusGeometry(R, .09, 8, 48, Math.PI), matte(0x4a2c20), 0, HEAD, 0, 1, 1, 1, child).name = 'AR hair';
  mesh(new THREE.SphereGeometry(R * 1.05, 28, 14, Math.PI, Math.PI, 0, Math.PI * .46), matte(0x4a2c20), 0, HEAD, -.06, 1, 1, 1, child);
  mesh(new THREE.CylinderGeometry(.48, .55, .5, 18, 1, true, Math.PI / 2, Math.PI), skin, 0, 6.65, 0, 1, 1, 1, child);
  for (const s of [-1, 1]) {
    const front = Math.sqrt(R * R - .5 * .5 - .28 * .28);
    blob(matte(0xffffff), s * .5, HEAD - .28, front, .23, .24, .1); blob(matte(0x3a2430), s * .5, HEAD - .29, front + .09, .11, .14, .06);
    blob(matte(0xff9a8a), s * .82, HEAD - .66, .92, .19, .11, .06); blob(skin, s * R, HEAD - .15, 0, .2, .32, .2);
  }
  blob(skin, 0, HEAD - .55, 1.3, .13, .15, .13);
  mesh(new THREE.TorusGeometry(.28, .065, 8, 20, Math.PI), matte(0xc83a4a), 0, HEAD - .8, 1.16, 1, 1, 1, child).rotation.z = Math.PI;

  // The organs, each in a group of its own so that it can be named and can move.
  const organ = (name, x = 0, y = 0, z = 0) => addGroup(THREE, child, `AR ${name}`, x, y, z);

  const brain = organ('brain', 0, HEAD + .42, .1), pink = shiny(0xf6a0c4), crease = matte(0xc86894);
  for (const s of [-1, 1]) {
    blob(pink, s * .5, 0, 0, .66, .62, .82, brain);
    for (let i = 0; i < 4; i++) tube([[s * .12, .5 - i * .28, .62], [s * .45, .62 - i * .3, .8], [s * .65, .36 - i * .26, .7], [s * .98, .34 - i * .22, .45]], .045, crease, brain, 16);
  }
  blob(shiny(0xe08ab0), 0, -.48, -.25, .5, .3, .45, brain);

  const windpipe = organ('windpipe'), cartilage = shiny(0xe8eef8);
  tube([[0, 6.9, .2], [0, 6.2, .3], [0, 5.75, .3]], .15, cartilage, windpipe, 16);
  for (const s of [-1, 1]) tube([[0, 5.75, .3], [s * .25, 5.5, .35], [s * .55, 5.3, .3]], .1, cartilage, windpipe, 16);
  for (let i = 0; i < 5; i++) mesh(new THREE.TorusGeometry(.17, .045, 6, 16), matte(0x9ab0d0), 0, 6.75 - i * .2, .2 + .025 * i, 1, 1, 1, windpipe).rotation.x = Math.PI / 2;

  const lungs = organ('lungs', 0, 5.4, -.15), lung = shiny(0xf0808c);
  for (const s of [-1, 1]) { blob(lung, s * .88, 0, 0, .66, .92, .45, lungs, s * .14); blob(lung, s * .74, -.45, .05, .6, .48, .42, lungs); }

  const heart = organ('heart', .22, 5.05, .45), blood = shiny(0xd8202c, 60);
  for (const s of [-1, 1]) blob(blood, s * .17, .1, 0, .28, .3, .26, heart);
  mesh(new THREE.ConeGeometry(.43, .6, 20), blood, .03, -.24, 0, 1, 1, .62, heart).rotation.z = Math.PI + .25;

  const diaphragm = organ('diaphragm');
  tube([[-1.55, 4.3, .1], [-.8, 4.68, .25], [0, 4.52, .3], [.8, 4.62, .25], [1.55, 4.3, .1]], .075, matte(0xd86a5a), diaphragm);

  const vessels = organ('blood vessels'), red = shiny(0xd8343c), blue = shiny(0x4a78d8);
  tube([[.22, 5.3, .2], [.35, 5.7, -.1], [.1, 5.5, -.4], [.14, 4, -.45], [.14, 3, -.4], [.7, 2.4, -.1], [.75, 1.2, .1]], .09, red, vessels);
  tube([[0, 5.2, .1], [-.2, 4.4, -.45], [-.16, 3, -.4], [-.7, 2.4, -.1], [-.75, 1.2, .1]], .09, blue, vessels);
  for (const [s, material] of [[1, red], [-1, blue]]) {
    tube([[s * .15, 5.3, .2], [s * .28, 6.3, .05], [s * .42, 7.1, .1], [s * .25, 7.9, -.2]], .065, material, vessels);
    tube([[s * .15, 5.45, 0], [s * 1.5, 5.95, -.1], [s * 2.2, 5.3, .3], [s * 2.82, 3.2, .18]], .06, material, vessels);
  }

  const gullet = organ('food pipe');
  tube([[0, HEAD - .8, .6], [.05, 6.6, -.05], [.12, 5.4, .05], [.45, 4.55, .25]], .12, shiny(0xf0a07a), gullet);

  const liver = organ('liver', -.68, 4.14, .28), brownRed = shiny(0x8a3224);
  blob(brownRed, -.05, 0, 0, .88, .44, .36, liver, .14); blob(brownRed, .55, .1, 0, .55, .26, .28, liver, .14);
  const gall = organ('gallbladder', -.55, 3.78, .62); blob(shiny(0x4ab04a, 70), 0, 0, 0, .17, .26, .17, gall, .5);

  const stomach = organ('stomach', .78, 4.12, .42), tummy = shiny(0xf2708a);
  blob(tummy, .05, .05, 0, .55, .46, .34, stomach, .7);
  tube([[-.25, -.2, .02], [-.55, -.34, .02], [-.8, -.28, 0]], .15, tummy, stomach, 16);
  const spleen = organ('spleen', 1.45, 4.3, .05); blob(shiny(0x8a3a7a), 0, 0, 0, .22, .42, .25, spleen, -.35);
  const pancreas = organ('pancreas', .3, 3.7, .45), yellow = shiny(0xf0c050);
  for (let i = 0; i < 7; i++) blob(yellow, -.55 + i * .19, .03 * i - .06, 0, .17, .15 - .01 * i, .14, pancreas);

  const kidneys = organ('kidneys'), kidney = shiny(0xa8443c), urine = matte(0xf0d890);
  for (const s of [-1, 1]) {
    blob(kidney, s * 1.3, 3.45, .05, .25, .4, .22, kidneys, s * .25); blob(matte(0xf0c8b0), s * 1.12, 3.45, .18, .09, .14, .08, kidneys);
    tube([[s * 1.1, 3.4, .1], [s * .7, 2.9, -.15], [s * .14, 2.42, .2]], .04, urine, kidneys, 20);
  }

  const large = organ('large intestine'), colon = shiny(0xc8607a);
  const way = curve([[-.95, 2.62, .25], [-1.04, 3.05, .25], [-.9, 3.42, .35], [-.4, 3.38, .45], [.3, 3.32, .45], [.9, 3.4, .35], [1.04, 3.05, .25], [.95, 2.66, .25], [.45, 2.52, .3], [.1, 2.45, .15]]);
  mesh(new THREE.TubeGeometry(way, 64, .17, 10), colon, 0, 0, 0, 1, 1, 1, large);
  const at = new THREE.Vector3();
  for (let i = 0; i <= 22; i++) { way.getPointAt(i / 23, at); blob(colon, at.x, at.y, at.z, .22, .22, .22, large); }
  blob(colon, -.95, 2.5, .25, .26, .22, .22, large); tube([[-.9, 2.42, .3], [-.78, 2.2, .35]], .055, colon, large, 8);

  const small = organ('small intestine'), coil = shiny(0xffa890);
  const loops = []; for (let row = 0; row < 5; row++) for (let i = 0; i <= 6; i++) { const k = row % 2 ? 6 - i : i; loops.push([-.68 + k * .227, 3.14 - row * .125 + (i % 2 ? .07 : -.05), .42 + (i % 2 ? .12 : -.04)]); }
  tube([[-.7, 3.28, .2], ...loops, [-.92, 2.62, .25]], .1, coil, small, 260);

  const bladder = organ('bladder', 0, 2.24, .5); blob(shiny(0xf0d060, 60), 0, 0, 0, .33, .27, .26, bladder);

  let time = 0;
  function update(dt) {
    time += dt;
    const move = reducedMotion() ? 0 : 1, beat = beatAt(time) * move, breath = (.5 - .5 * Math.cos(time / BREATH * TAU)) * move;
    heart.scale.setScalar(1 + .14 * beat);
    lungs.scale.set(1 + .07 * breath, 1 + .06 * breath, 1 + .08 * breath);
    diaphragm.position.y = -.09 * breath;
  }
  update(0);
  mergeRigidParts(THREE, object);

  // The top of the hair is 80 cm above the floor.
  object.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(child, true), scale = AR_BODY_HEIGHT / box.max.y; object.scale.setScalar(scale);
  createSoftShadow(THREE, object, { radius: [2.4, 1.5], opacity: .45, y: .003 / scale, name: 'AR body shadow' }).mesh.renderOrder = -1;
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update };
}
