// ABC Land in AR, opened from The Complete Story: an endless parade of the letters A to Z
// (user, 2027-01-01: no numbers, not the three friends). They walk on little legs out of the
// right portal and into the left one. So A goes first and is furthest to the left, and the
// row reads A B C from left to right. Silent and automatic (no taps).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { LETTERS, addLetter } from './ar-letters.js';
import { LETTER_COLORS } from './letter-objects.js';

export const AR_LETTER_SIZE = .19; // meters, the height of a letter without its legs
export const AR_PARADE_SPAN = 1.5; // meters from portal to portal
// Model units from here on: one is the height of a letter.
const SPAN = AR_PARADE_SPAN / AR_LETTER_SIZE, GAP = .34, REST = 1.2; // REST: the gap between Z and the next A
const SPEED = .55, LEG = .26, STRIDE = .5, STEP_RATE = SPEED / (LEG * STRIDE); // the feet match the speed
const HOP = .32, HOP_REACH = .55; // each letter hops once in the middle of its way
const PORTAL = { rx: .78, ry: .92, tube: .09, turn: 50 * Math.PI / 180 }; // turned from sideways towards the viewer
const SLOPE = 1 / Math.tan(PORTAL.turn);
const AHEAD = 2; // a letter is on its way this long before it reaches the right portal
const SWIRL = [[0xffb03a, 0xff5a8a], [0x5fd0ff, 0x7a4cf0]]; // right (out), left (in)

/** Where each letter stands in the row, and how long the row is before it starts again. */
export const PARADE = (() => {
  let at = 0;
  const row = Object.entries(LETTERS).map(([letter, { width, feet }]) => {
    const place = at + width / 2;
    at += width + GAP;
    return { letter, width, feet, place };
  });
  return { row, length: at + REST };
})();
export const AR_PARADE_ROUND = PARADE.length / SPEED; // seconds until A comes out again

/** The turning swirl inside a portal: two colours in spiral arms, as vertex colours. */
function swirlGeometry(THREE, [from, to]) {
  const disc = new THREE.RingGeometry(.001, 1, 48, 10), at = disc.attributes.position, colors = new Float32Array(at.count * 3);
  const a = new THREE.Color(from), b = new THREE.Color(to), c = new THREE.Color(), white = new THREE.Color(0xffffff);
  for (let i = 0; i < at.count; i++) {
    const r = Math.hypot(at.getX(i), at.getY(i)), angle = Math.atan2(at.getY(i), at.getX(i));
    c.copy(a).lerp(b, .5 + .5 * Math.sin(angle * 3 + r * 7)).lerp(white, .55 * (1 - r) ** 2);
    c.toArray(colors, i * 3);
  }
  disc.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return disc;
}

/** One oval portal; `side` 1 is the right one (out), -1 the left one (in). */
function createPortal(THREE, parent, side) {
  const colors = SWIRL[side > 0 ? 0 : 1], group = addGroup(THREE, parent, side > 0 ? 'AR right portal' : 'AR left portal', side * SPAN / 2, PORTAL.ry + PORTAL.tube, 0);
  // The disc faces the other portal (x) and turns a little towards the viewer (z).
  group.rotation.y = -side * PORTAL.turn;
  const oval = addGroup(THREE, group, 'Portal oval');
  oval.scale.set(PORTAL.rx, PORTAL.ry, 1);
  const swirl = new THREE.Mesh(swirlGeometry(THREE, colors), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  swirl.name = 'Portal swirl';
  swirl.renderOrder = -2;
  oval.add(swirl);
  const tube = new THREE.TorusGeometry(1, PORTAL.tube, 8, 40), rim = new THREE.Mesh(tube, new THREE.MeshLambertMaterial({ color: colors[1], emissive: new THREE.Color(colors[1]).multiplyScalar(.35), flatShading: true }));
  rim.name = 'Portal rim';
  rim.renderOrder = -2;
  oval.add(rim);
  // Behind the disc an invisible box fills the depth buffer, so a letter is cut off at the disc.
  // It stays just above the floor, or it would cut a square out of the portal's own shadow.
  const long = 1.7, geometry = new THREE.BoxGeometry(long, 1.7, .6).translate(side * (long / 2 + .012), .88, 0), p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + side * p.getZ(i) * SLOPE);
  const cover = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }));
  cover.name = 'Portal cover';
  cover.renderOrder = -1;
  cover.position.x = side * SPAN / 2;
  parent.add(cover);
  return swirl;
}

/** One letter with two legs that walk to the left. */
function createWalker(THREE, parent, kit, { letter, width, feet, place }) {
  const root = addGroup(THREE, parent, `AR letter ${letter}`), body = addGroup(THREE, root, 'Letter body', 0, LEG, 0), skin = kit.matte(LETTER_COLORS[letter]);
  addLetter(THREE, kit, body, letter, skin);
  const dark = kit.matte(0x3a3550), legs = [-1, 1].map((side, i) => {
    const leg = addGroup(THREE, root, 'Letter leg', (feet[i] ?? feet[0]) - width / 2, LEG, side * .075);
    kit.mesh(kit.trunk, dark, 0, -LEG / 2 + .06, 0, .035, LEG, .035, leg);
    const foot = addGroup(THREE, leg, 'Letter foot', 0, -LEG + .045, 0);
    kit.mesh(kit.box, skin, -.04, 0, 0, .2, .09, .11, foot);
    return { leg, foot };
  });
  const reach = Math.max(.34, width * .62); // half the length of the shadow
  return { root, body, legs, width, place, reach, shadow: createSoftShadow(THREE, root, { radius: [reach, .3], opacity: .5, y: .004 / AR_LETTER_SIZE }), x: 0 };
}

export function createLetterParadeAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group();
  object.name = 'AR letter parade';
  object.scale.setScalar(AR_LETTER_SIZE);
  const kit = createSceneKit(THREE, object, { flatShading: true });
  const swirls = [1, -1].map(side => createPortal(THREE, object, side));
  const walkers = PARADE.row.map(entry => createWalker(THREE, object, kit, entry));
  for (const side of [-1, 1]) createSoftShadow(THREE, object, { radius: [.75, .85], opacity: .45, x: side * SPAN / 2, y: .003 / AR_LETTER_SIZE, name: 'AR portal shadow' });
  const sparkles = createSparkles(THREE, object, { count: 48, name: 'AR portal sparkles', fog: false }), spot = new THREE.Vector3();
  let walked = 0, time = 0;

  function pose(calm) {
    walkers.forEach((walker, i) => {
      const { root, body, legs, width, place, reach, shadow } = walker;
      // `way`: how far the letter has come since the middle of it stepped through the right portal.
      const way = walked < place ? walked - place : (walked - place + AHEAD) % PARADE.length - AHEAD;
      const x = SPAN / 2 - way, before = walker.x;
      root.visible = Math.abs(x) < SPAN / 2 + width / 2 + .25;
      root.position.x = walker.x = x;
      if (!root.visible) return;
      const near = Math.max(0, 1 - Math.abs(x) / HOP_REACH), up = calm ? 0 : near * (2 - near);
      const phase = way * STEP_RATE / SPEED + i, swing = Math.sin(phase), tuck = Math.min(1, up * 2);
      root.position.y = HOP * up;
      shadow.mesh.position.y = .004 / AR_LETTER_SIZE - HOP * up; // it stays on the floor
      shadow.setHeight(up * .7);
      // Going through a portal the shadow grows or shrinks with the part of the letter that is here.
      const here = Math.max(.01, Math.min(1, (1 + (SPAN / 2 - Math.abs(x)) / reach) / 2));
      shadow.mesh.scale.x *= here;
      shadow.mesh.scale.z *= here;
      body.position.y = LEG - LEG * (1 - Math.cos(STRIDE * swing)) * (1 - tuck);
      body.rotation.z = calm ? 0 : .045 * Math.sin(phase) * (1 - tuck);
      legs.forEach(({ leg, foot }, k) => {
        const s = k ? -1 : 1, lift = Math.max(0, -s * Math.cos(phase)) * .07;
        leg.rotation.z = s * swing * STRIDE * (1 - tuck) + (k ? -.35 : .35) * tuck;
        foot.rotation.z = -leg.rotation.z; // the sole stays level
        leg.position.y = body.position.y + lift * (1 - tuck);
      });
      if (calm) return;
      // A few sparkles where a letter comes out and where it goes in.
      for (const [side, tint] of [[1, SWIRL[0][0]], [-1, SWIRL[1][0]]]) {
        const edge = side * SPAN / 2;
        if (before > edge && x <= edge && before - x < 1) sparkles.emit(spot.set(edge, 1, .2), { amount: 7, spread: .9, speed: .5, size: .08, life: 1, tint });
      }
    });
  }
  function update(dt) {
    const calm = reducedMotion();
    time += dt;
    walked += dt * SPEED;
    // After the first round every letter repeats, so the distance may wrap.
    if (walked > PARADE.length * 2) walked -= PARADE.length;
    pose(calm);
    if (!calm) swirls.forEach((swirl, i) => { swirl.rotation.z = (i ? -1 : 1) * time * .7; });
    sparkles.update(dt);
  }
  update(0);
  mergeRigidParts(THREE, object);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update }; // straight towards the viewer, so the row reads well
}
