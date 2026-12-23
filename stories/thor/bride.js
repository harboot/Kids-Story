import { addGroup } from '../../core/geometry.js';
import { TAU, ease, lambert } from './props.js';

/**
 * Thor's bridal clothes, worn over his own (his iron gloves, fur mantle and beard still show):
 * a long white dress with puffed sleeves and a bow, Freya's amber necklace, and a crown of
 * flowers with a thin veil. For scenes 6 to 9. Set each frame, then call `update(dt)`:
 *   worn 0..1    the dress and the necklace
 *   veil 0..1    the crown and veil; `drop` is how high it still floats above his head
 *   lift 0..1    the front of the veil flips up from his face
 *   swirl 0..1   the skirt flares (a twirl)
 *   wind 0..1    the back of the veil streams out behind him (the chariot)
 */
export function createBride(THREE, thor, kit) {
  const { mesh, round } = kit, { joint } = thor;
  const white = lambert(THREE, 0xfdf8f2, { side: THREE.DoubleSide, emissive: 0x14121a }), lace = lambert(THREE, 0xf6dce6), pink = lambert(THREE, 0xf29ab4), gold = lambert(THREE, 0xe8b23c, { emissive: 0x2a1a00 }), amber = lambert(THREE, 0xffb030, { emissive: 0x5a3000 }), leaf = lambert(THREE, 0x6cae5a);
  const pieces = [];
  const piece = (name, parent, x, y, z) => { const group = addGroup(THREE, parent, name, x, y, z); pieces.push(group); return group; };
  const hips = joint('hips'), chest = joint('chest');
  // The skirt: three tiers with lace edges, and tiny bows round the lowest.
  const skirt = piece('Bride skirt', hips, 0, .17, 0), tube = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 20, 1, true);
  [[.262, .37, .36, -.18], [.36, .47, .36, -.48], [.45, .58, .36, -.8]].forEach(([a, b, h, y]) => { mesh(tube(a, b, h), white, 0, y, 0, 1, 1, .86, skirt); mesh(new THREE.TorusGeometry(b, .022, 5, 24).rotateX(Math.PI / 2), lace, 0, y - h / 2, 0, 1, 1, .86, skirt); });
  for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * TAU, bow = addGroup(THREE, skirt, 'Skirt bow', Math.sin(a) * .55, -.86, Math.cos(a) * .55 * .86); bow.rotation.y = a; for (const s of [-1, 1]) mesh(round, pink, s * .035, 0, 0, .036, .024, .014, bow); mesh(round, gold, 0, 0, .012, .014, .014, .01, bow); }
  // The bodice, a pink sash and a very big bow at the back.
  const bodice = piece('Bride bodice', hips, 0, .17, 0); mesh(tube(.275, .262, .2), white, 0, .1, 0, 1, 1, .78, bodice); mesh(tube(.272, .272, .085), pink, 0, .01, 0, 1, 1, .8, bodice);
  const bow = addGroup(THREE, bodice, 'Great bow', 0, .02, -.24); for (const s of [-1, 1]) { mesh(round, pink, s * .15, .04, 0, .15, .1, .05, bow).rotation.z = s * .3; mesh(kit.box, pink, s * .07, -.2, 0, .09, .36, .02, bow).rotation.z = s * .22; } mesh(round, gold, 0, .02, .01, .045, .045, .045, bow);
  for (let i = 0; i < 3; i++) mesh(round, gold, 0, .06 + i * .055, .222, .015, .015, .01, bodice);
  for (const side of ['left', 'right']) { const sleeve = piece('Puffed sleeve', joint(`${side}Shoulder`), 0, -.13, 0); mesh(round, white, 0, 0, 0, .125, .12, .125, sleeve); mesh(new THREE.TorusGeometry(.082, .018, 5, 14).rotateX(Math.PI / 2), pink, 0, -.1, 0, 1, 1, 1, sleeve); }
  // Freya's necklace.
  const necklace = piece('Borrowed necklace', chest, 0, .16, .02); mesh(new THREE.TorusGeometry(.2, .016, 5, 22, Math.PI * 1.1).rotateZ(-Math.PI * 1.05).rotateX(-.35), gold, 0, .02, .05, 1.05, 1, 1, necklace);
  const drops = [-2, -1, 0, 1, 2].map(i => { const drop = addGroup(THREE, necklace, 'Borrowed amber', i * .062, -.165 + Math.abs(i) * .022 + (i * i > 3 ? .02 : 0), .165 - Math.abs(i) * .006), big = i ? .026 : .036; mesh(round, amber, 0, -big, 0, big, big * 1.3, big * .8, drop); mesh(round, gold, 0, 0, 0, .013, .013, .013, drop); return { drop, i }; });
  // The crown of flowers; the veil hangs down his back in three links and over his face in front.
  const crown = addGroup(THREE, joint('head'), 'Bride crown', 0, .262, -.005);
  for (let i = 0; i < 13; i++) { const a = i / 13 * TAU; mesh(round, [pink, white, lace, amber][i % 4], Math.sin(a) * .185, .012 * (i % 2), Math.cos(a) * .17, .052, .042, .052, crown); mesh(round, leaf, Math.sin(a + .24) * .19, -.02, Math.cos(a + .24) * .175, .04, .014, .024, crown).rotation.y = a; }
  const gauze = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x3a3844, transparent: true, opacity: .42, side: THREE.DoubleSide, depthWrite: false });
  const cap = mesh(new THREE.SphereGeometry(.2, 16, 5, 0, TAU, 0, Math.PI / 2), gauze, 0, -.01, -.01, 1, .45, .95, crown); cap.renderOrder = 3; cap.name = 'Veil cap';
  const flap = addGroup(THREE, crown, 'Veil front', 0, .02, .02), front = mesh(new THREE.CylinderGeometry(.215, .25, .36, 12, 2, true, -1.05, 2.1), gauze, 0, -.18, -.01, 1, 1, 1, flap); front.renderOrder = 4; front.name = 'Veil front cloth';
  let at = crown; const train = [0, 1, 2].map(i => { at = addGroup(THREE, at, 'Veil train', 0, i ? -.3 : 0, i ? 0 : -.03); const cloth = mesh(new THREE.CylinderGeometry(.215 + i * .05, .265 + i * .05, .31, 12, 1, true, Math.PI - 1.35, 2.7), gauze, 0, -.15, 0, 1, 1, .95, at); cloth.renderOrder = 3; cloth.name = 'Veil cloth'; return at; });
  let time = 0, shownLift = 0;
  const bride = {
    worn: 0, veil: 0, drop: 0, lift: 0, swirl: 0, wind: 0, crown,
    update(dt) {
      const step = dt > 0 ? dt : 0; time += step;
      const size = ease(bride.worn); for (const group of pieces) { group.visible = size > .02; group.scale.setScalar(Math.max(.02, size)); }
      const { swirl } = bride, walk = thor.pose('walk'), kneel = thor.pose('kneel');
      skirt.scale.x *= 1 + .32 * swirl; skirt.scale.z *= 1 + .32 * swirl; skirt.scale.y *= (1 - .1 * swirl) * (1 - .3 * kneel);
      skirt.rotation.x = -.8 * kneel + .02 * Math.sin(time * 1.4); skirt.rotation.z = .025 * Math.sin(time * 1.1) + .06 * walk * Math.sin(time * 6.8);
      bow.rotation.z = .05 * Math.sin(time * 1.6) + .12 * walk * Math.sin(time * 6.8 + 1);
      for (const { drop, i } of drops) drop.rotation.z = .08 * Math.sin(time * 1.9 + i) + .3 * Math.min(1, walk + swirl) * Math.sin(time * 5 + i * .6);
      crown.visible = bride.veil > .02; crown.scale.setScalar(Math.max(.02, ease(bride.veil))); crown.position.y = .262 + bride.drop; crown.rotation.z = .12 * Math.min(1, bride.drop) * Math.sin(time * 3);
      shownLift += Math.max(-1.8 * step, Math.min(1.8 * step, bride.lift - shownLift));
      flap.rotation.x = -2.15 * ease(shownLift) - .035 * (1 + Math.sin(time * 1.7)) - .25 * swirl;
      train.forEach((link, i) => { link.rotation.x = (i ? .03 : .1) + .035 * Math.sin(time * 1.5 - i * .8) + .22 * swirl + .08 * walk + bride.wind * ((i ? .2 : .75) + .13 * Math.sin(time * 5 - i * 1.1)); });
    },
    reset() { bride.worn = bride.veil = bride.drop = bride.lift = bride.swirl = bride.wind = 0; time = shownLift = 0; bride.update(0); },
  };
  bride.update(0);
  return bride;
}
