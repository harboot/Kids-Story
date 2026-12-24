import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, lambert } from './props.js';

/**
 * Mila as a chrysalis: a jade green case with a ring of golden dots, hanging from the origin.
 * `form` 0 (soft, long and pale, just out of her old skin) .. 1 (finished), `dots` 0..1 lights
 * the golden dots one after the other, `clear` 0..1 makes the case see-through, `awake` 0..1
 * opens the eyes of the butterfly inside, `stir` 0..1 lets her wriggle, `swing` tips the whole
 * and `spin` turns it round its stalk. With the option `door` the front opens (`open` 0..1);
 * `empty` hides the butterfly inside. `gold(i)` may give dot i another colour.
 */
export const CASE = Object.freeze({ length: 2.55, ring: -.8 });
const PROFILE = [[.05, 0], [.08, -.2], [.24, -.3], [.46, -.44], [.68, -.68], [.74, -.84], [.7, -1.02], [.74, -1.35], [.72, -1.68], [.6, -2.04], [.38, -2.36], [.16, -2.52], [.01, -2.55]];
/** The case's radius at height y (0 .. -2.55). */
export const caseRadius = y => { for (let i = 1; i < PROFILE.length; i++) { const [r0, y0] = PROFILE[i - 1], [r1, y1] = PROFILE[i]; if (y >= y1) return r0 + (r1 - r0) * (y0 - y) / (y0 - y1); } return 0; };

export function createChrysalis(THREE, parent, kit, { name = 'Mila', door = false } = {}) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, parent, name), body = addGroup(THREE, object, 'Chrysalis body'), dark = matte(0x2c2830);
  const green = new THREE.Color(0x7ed8a0), pale = new THREE.Color(0xd4ecaa), glass = new THREE.Color(0xcdf4e4), shell = lambert(THREE, 0x7ed8a0, { emissive: 0x1c4a34, transparent: true, side: door ? THREE.DoubleSide : THREE.FrontSide });
  const GAP = .7, side = [Math.sin(GAP) * .74, Math.cos(GAP) * .74], hinge = addGroup(THREE, body, 'Case door', side[0], 0, side[1]), outline = [...PROFILE].reverse().map(([r, y]) => new THREE.Vector2(r, y));
  mesh(door ? new THREE.LatheGeometry(outline, 13, GAP, TAU - 2 * GAP) : new THREE.LatheGeometry(outline, 16), shell, 0, 0, 0, 1, 1, 1, body).name = 'Green case';
  if (door) mesh(new THREE.LatheGeometry(outline, 4, -GAP, 2 * GAP), shell, -side[0], 0, -side[1], 1, 1, 1, hinge);
  mesh(new THREE.CylinderGeometry(.06, .09, .3, 7), dark, 0, -.1, 0, 1, 1, 1, body);
  // The golden dots: a ring under a thin dark line, and a few lower down.
  const ring = addGroup(THREE, body, 'Dark line', 0, CASE.ring + .1, 0), dots = []; mesh(new THREE.TorusGeometry(caseRadius(CASE.ring + .1), .022, 5, 32).rotateX(Math.PI / 2), dark, 0, 0, 0, 1, 1, 1, ring);
  const places = [...Array.from({ length: 18 }, (_, i) => [i / 18 * TAU, CASE.ring, .058]), ...[[.45, -1.2], [-.45, -1.2], [1.9, -1.3], [-1.9, -1.3], [.3, -2.1], [-.3, -2.1], [3.1, -1.6], [1.2, -1.95], [-1.2, -1.95]].map(([a, y]) => [a, y, .066])];
  for (const [a, y, r] of places) { const front = door && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < GAP, dot = addGroup(THREE, front ? hinge : body, 'Golden dot', Math.sin(a) * (caseRadius(y) + .01) - (front ? side[0] : 0), y, Math.cos(a) * (caseRadius(y) + .01) - (front ? side[1] : 0)), look = lambert(THREE, 0xffd23a, { emissive: 0x7a5200 }); mesh(round, look, 0, 0, 0, r, r, r, dot); dots.push({ dot, look }); }
  // Somebody inside: folded orange wings, a dark body and a sleeping face.
  const inside = addGroup(THREE, body, 'Butterfly inside', 0, 0, 0), head = addGroup(THREE, inside, 'Inside head', 0, -1.86, .1), eyes = addGroup(THREE, head, 'Inside eyes', 0, .03, .27), wings = [];
  mesh(round, matte(0x3a3040), 0, -1.25, -.12, .28, .66, .24, inside); mesh(round, dark, 0, 0, 0, .36, .33, .31, head);
  for (const s of [-1, 1]) {
    mesh(round, matte(0xffffff), s * .14, 0, 0, .115, .14, .06, eyes); mesh(round, matte(0x5a3a1c), s * .13, -.01, .045, .07, .095, .03, eyes); mesh(round, matte(0xffffff), s * .11, .03, .075, .022, .026, .012, eyes); mesh(round, matte(0xff9a9a), s * .24, -.1, .2, .045, .03, .025, head);
    const wing = addGroup(THREE, inside, 'Folded wing', s * .3, -.62, .04); mesh(round, matte(0x33262c), 0, -.45, 0, .27, .6, .32, wing); for (const [y, w] of [[-.18, .16], [-.46, .2], [-.76, .15]]) mesh(round, matte(0xff8a1e), s * .1, y, .12, w, .13, .22, wing); for (const y of [-.1, -.32, -.62, -.9]) mesh(round, matte(0xffffff), s * .2, y, .24, .03, .03, .03, wing); wings.push({ wing, s });
  }
  mesh(new THREE.TorusGeometry(.055, .013, 4, 10, Math.PI).rotateZ(Math.PI), matte(0xffb8a8), 0, -.13, .3, 1, 1, 1, head);
  const hit = createHitBox(THREE, object, { y: -1.3, radius: 1.45, name: 'Mila hit area' }), GOLD = new THREE.Color(0xffd23a);
  let time = 0;
  const pupa = {
    object, hit, form: 1, dots: 1, clear: 0, awake: 0, stir: 0, swing: 0, spin: 0, gold: null, open: 0, empty: false,
    update(dt) {
      time += dt; const form = smooth(pupa.form), wriggle = pupa.stir * Math.sin(time * 6), breath = .012 * Math.sin(time * 1.5);
      object.rotation.z = pupa.swing + .09 * wriggle; body.rotation.y = pupa.spin;
      body.scale.set((.62 + .38 * form) * (1 - breath) * (1 - .04 * wriggle), (1.1 - .1 * form) * (1 + breath) * (1 + .03 * wriggle), (.62 + .38 * form) * (1 - breath));
      shell.color.copy(pale).lerp(green, form).lerp(glass, .8 * pupa.clear); shell.opacity = 1 - .76 * smooth(pupa.clear); shell.depthWrite = pupa.clear < .02; ring.scale.setScalar(Math.max(.001, smooth(pupa.dots * 3)));
      dots.forEach(({ dot, look }, i) => { dot.scale.setScalar(Math.max(.001, smooth(pupa.dots * 2.4 - ((i * 7) % 27) / 27 * 1.4) * (1 + .18 * Math.sin(time * 2.4 + i * 1.7)))); look.color.copy(GOLD); if (pupa.gold) pupa.gold(i, look.color); });
      inside.visible = pupa.clear > .02 && !pupa.empty; hinge.rotation.y = 1.9 * smooth(pupa.open); eyes.scale.y = Math.max(.1, smooth(pupa.awake) * (1 - .9 * smooth(1 - Math.abs((time % 3.1) - 2.9) / .12)));
      head.rotation.set(0, .16 * pupa.awake * Math.sin(time * 1.7), .05 * Math.sin(time * .9)); for (const { wing, s } of wings) wing.rotation.z = s * (.02 * Math.sin(time * 1.3) + .1 * pupa.awake * (.5 + .5 * Math.sin(time * 5)));
    },
    reset() { time = 0; Object.assign(pupa, { form: 1, dots: 1, clear: 0, awake: 0, stir: 0, swing: 0, spin: 0, gold: null, open: 0, empty: false }); pupa.update(0); },
  };
  pupa.reset();
  return pupa;
}
