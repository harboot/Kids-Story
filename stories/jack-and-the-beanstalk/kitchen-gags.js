import { closeUpPlan } from '../../core/close-ups.js';
import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { hash2, pickTone } from '../../core/terrain.js';
import { reactiveProp } from './farm-activities.js';

const COPPER = 0xb77252, CREAM = 0xffda96, IRON = 0x635467, GOLD = 0xeab95c, SOUP = 0xd77443, MINT = 0x85a793, WOOD = 0x8a5f4a, ICING = 0xf7ead2, DARK = 0x453236;

export const KITCHEN_CLOSE_UPS = Object.freeze({
  'diving-spoon': closeUpPlan({ look: [2.56, 2.85, -.06], angle: .15, distance: 3, height: .75, arrive: 1.4, back: 1.5 }),
  'pepper-sneezer': closeUpPlan({ look: [-4.05, 1.15, -.91], angle: -.1, distance: 3.2, height: .9, arrive: 1.4, back: 1.5 }),
  'cookie-parade': closeUpPlan({ look: [3.7, .95, .75], angle: -.12, distance: 3.1, height: 1, arrive: 1.4, back: 1.5 }),
  'napkin-mouse': closeUpPlan({ look: [-.49, 2.5, .06], angle: .05, distance: 2.7, height: .95, arrive: 1.4, back: 1.5 }),
  'giant-teapot': closeUpPlan({ look: [-2.6, 1.4, 1.51], angle: .1, distance: 3.9, height: .9 }),
});

/** Paints one moving part as one mesh. */
export const paintPart = (THREE, name, parent, draw) => { const brush = createPainter(THREE); draw((shape, color, at, scale, turn) => brush.add(shape, color, { at, scale, turn })); return brush.mesh(name, parent, { flatShading: true }); };
/** Two friendly eyes with a glint. */
export const paintEyes = (add, round, x, y, z, size, white = 0xffffff) => {
  for (const side of [-1, 1]) { add(round, white, [side * x, y, z], [size, size * 1.15, size * .6]); add(round, DARK, [side * x * .96, y, z + size * .45], [size * .55, size * .7, size * .35]); add(round, 0xffffff, [side * x * .96 + size * .2, y + size * .28, z + size * .76], [size * .17, size * .17, size * .1]); }
};

export function createKitchenGags(THREE, scene, kit, sound) {
  const room = addGroup(THREE, scene, 'Kitchen curiosities'), { round, facet, box } = kit;
  const group = (name, x, y, z, parent = room) => addGroup(THREE, parent, name, x, y, z), paint = (name, parent, draw) => paintPart(THREE, name, parent, draw);
  const prop = (id, root, y, radius, cue, pose) => reactiveProp(id, root,
    createHitBox(THREE, root, { y, radius }), () => sound(cue), pose, () => pose(0, 0));
  const ring = (radius, tube) => new THREE.TorusGeometry(radius, tube, 6, 20).rotateX(Math.PI / 2);

  // A spoon that dives into the soup.
  const basin = group('Soup diving board', 2.56, 2.32, -.06), spoon = group('Diving spoon', -.30, .45, .09, basin);
  paint('Soup bowl', basin, add => {
    add(new THREE.CylinderGeometry(.53, .34, .32, 20), COPPER, [0, .16, 0]); add(new THREE.CylinderGeometry(.499, .499, .024, 20), SOUP, [0, .323, 0]); add(ring(.519, .034), CREAM, [0, .337, 0]); add(ring(.45, .014), 0xe9ae7c, [0, .19, 0]);
    for (let k = 0; k < 7; k++) add(round, [0xf0a64a, 0x9dbb5e, 0xf6e2b0][k % 3], [Math.sin(k * 2.4) * .3, .338, Math.cos(k * 2.4) * .28], [.055, .018, .055]);
    for (const side of [-1, 1]) add(new THREE.TorusGeometry(.09, .025, 6, 12), COPPER, [side * .57, .25, 0]);
  });
  paint('Spoon', spoon, add => { add(box, GOLD, [0, .0, 0], [.07, .74, .04]); add(round, GOLD, [0, -.39, 0], [.055, .055, .035]); add(round, GOLD, [0, .46, 0], [.16, .2, .05]); add(round, 0xffe19a, [0, .46, .035], [.12, .155, .03]); paintEyes(add, round, .05, .49, .06, .032); add(box, DARK, [0, .41, .066], [.05, .01, .01]); });
  const drops = [-1, 0, 1].map(i => {
    const drop = group('Soup splash', 0, .33, -.04, basin);
    paint('Drop', drop, add => add(round, SOUP, [0, 0, 0], [.062, .09, .06]));
    return drop;
  });
  const spoonTap = prop('diving-spoon', basin, .49, .47, 'soupDive', (_w, t) => {
    const tip = hold(t, [.16, .51], .24), spring = hold(t, [.02, .15], .1);
    spoon.rotation.z = -.32 - 1.65 * tip + .28 * spring;
    spoon.position.y = .45 + .34 * spring - .10 * tip;
    drops.forEach((drop, i) => {
      const splash = span(t, [.33 + i * .02, .71 + i * .026]);
      drop.visible = splash > 0 && splash < 1;
      drop.position.set((i - 1) * (.075 + .44 * splash), .33 + .69 * Math.sin(Math.PI * splash), .024 + .15 * splash);
    });
  });

  // A pepper pot with a cold.
  const shaker = group('Pepper sneezer', -4.05, 0, -.91), jar = group('Shivering pepper pot', 0, .77, 0, shaker), cap = group('Pepper cap', 0, .567, 0, jar);
  paint('Stool', shaker, add => { for (let k = -2; k <= 2; k++) add(box, pickTone([0xa97a55, 0xbb8b62], hash2(k, 4)), [k * .18, .71, 0], [.172, .1, .8]); for (const x of [-.36, .36]) for (const z of [-.3, .3]) add(new THREE.CylinderGeometry(.06, .05, .68, 7), WOOD, [x, .33, z]); add(box, WOOD, [0, .3, 0], [.7, .06, .06]); });
  paint('Pepper pot', jar, add => {
    add(new THREE.LatheGeometry([[0, 0], [.24, .01], [.3, .12], [.3, .3], [.22, .48], [.22, .56]].map(([r, y]) => new THREE.Vector2(r, y)), 18), (x, y) => (Math.abs(y - .15) < .05 ? 0xf0e2c2 : MINT), [0, 0, 0]);
    paintEyes(add, round, .09, .36, .225, .045); add(round, 0xe98a7c, [0, .28, .285], [.05, .042, .04]); for (const side of [-1, 1]) add(round, 0xe9b09c, [side * .165, .28, .23], [.04, .025, .02]);
    add(new THREE.ConeGeometry(.05, .12, 3), 0xd8695a, [0, .1, .31], [1, 1, .4], [0, 0, 1.57]);
  });
  paint('Cap', cap, add => { add(round, IRON, [0, .03, 0], [.245, .13, .238]); add(ring(.225, .025), 0x8b7d90, [0, 0, 0]); for (let k = 0; k < 6; k++) add(round, 0x2e2529, [Math.sin(k * 1.05) * .1, .145, Math.cos(k * 1.05) * .1], [.02, .01, .02]); });
  const motes = Array.from({ length: 6 }, (_, i) => {
    const mote = group('Pepper puff', 0, 1.43, 0, shaker);
    paint('Mote', mote, add => add(facet, i % 2 ? 0xd9c7a8 : 0x6a5148, [0, 0, 0], [.05, .05, .05]));
    return mote;
  });
  const pepperTap = prop('pepper-sneezer', shaker, 1.08, .43, 'pepperSneeze', (_w, t) => {
    const windup = hold(t, [.04, .21], .14), sneeze = hold(t, [.29, .56], .19);
    jar.rotation.z = .12 * windup * Math.sin(t * 38) - .27 * sneeze;
    cap.position.y = .567 + .37 * sneeze;
    motes.forEach((mote, i) => {
      const p = span(t, [.33 + i * .015, .78 + i * .013]);
      mote.visible = p > 0 && p < 1;
      mote.position.set(.38 * p * Math.sin(i * 2.38), 1.43 + .62 * Math.sin(Math.PI * p), .57 * p * Math.cos(i * 2.38));
    });
  });

  // Three gingerbread cookies on parade.
  const dough = group('Cookie parade board', 3.7, 0, .75);
  paint('Cookie chest', dough, add => {
    add(box, 0x7a5243, [0, .35, 0], [1.3, .7, .76]); for (let k = -2; k <= 2; k++) add(box, pickTone([0x93654c, 0x86594a], hash2(k, 9)), [k * .262, .35, .385], [.24, .62, .03]); add(box, 0xa9774f, [0, .73, 0], [1.42, .07, .88]); add(box, ICING, [0, .775, 0], [1.2, .025, .66]);
    for (let k = -6; k <= 6; k++) add(round, ICING, [k * .1, .762, .335], [.05, .03, .03]); add(round, GOLD, [0, .42, .41], [.05, .05, .03]);
  });
  const cookies = [-1, 0, 1].map((side, i) => {
    const dancer = group('Parade cookie', side * .34, .96, 0, dough);
    paint('Cookie', dancer, add => {
      const tone = 0xbf7b45; add(round, tone, [0, .07, 0], [.11, .11, .045]); add(round, tone, [0, -.06, 0], [.1, .1, .045]); for (const x of [-1, 1]) { add(round, tone, [x * .115, -.02, 0], [.065, .038, .04], [0, 0, x * .4]); add(round, tone, [x * .055, -.155, 0], [.042, .065, .04]); add(round, ICING, [x * .14, -.008, .032], [.012, .03, .01]); add(round, ICING, [x * .055, -.19, .03], [.034, .009, .012]); }
      paintEyes(add, round, .038, .09, .042, .02); add(round, ICING, [0, .035, .042], [.04, .01, .01]); for (const y of [-.03, -.085]) add(round, [0xd8695a, 0x7fb0c4, 0x9dbb5e][i], [0, y, .045], [.016, .016, .012]);
    });
    return dancer;
  });
  const paradeTap = prop('cookie-parade', dough, .94, .64, 'cookieMarch', (_w, t) => {
    cookies.forEach((dancer, i) => {
      const steps = hold(t, [.07 + i * .08, .69 + i * .04], .23);
      dancer.position.y = .96 + steps * .17 * Math.sin(t * 17 - i) ** 2;
      dancer.position.x = (i - 1) * .34 + .079 * steps * Math.sin(t * 13);
      dancer.rotation.z = .31 * steps * Math.sin(t * 13 - i);
    });
  });

  // A mouse under the napkin, with a crumb of cheese.
  const napkin = group('Napkin mouse', -.49, 2.346, .056), cloth = group('Surprise napkin', 0, .04, 0, napkin), mouse = group('Napkin mouse peek', 0, .03, 0, napkin);
  paint('Napkin', cloth, add => { for (let i = -3; i <= 3; i++) for (let k = -2; k <= 2; k++) add(box, (i + k) % 2 ? MINT : 0xe8ead2, [i * .08, .03 * Math.cos(i * .5) * Math.cos(k * .6) - .01, k * .086], [.082, .045, .088]); });
  paint('Mouse', mouse, add => {
    const fur = 0x9a8d96; add(round, fur, [0, .07, -.02], [.1, .085, .12]); add(round, fur, [0, .115, .07], [.08, .07, .085]); for (const side of [-1, 1]) { add(round, fur, [side * .07, .19, .04], [.05, .055, .02]); add(round, 0xe9a9a2, [side * .07, .19, .055], [.034, .04, .012]); add(round, fur, [side * .05, .04, .11], [.02, .018, .03]); }
    paintEyes(add, round, .034, .135, .132, .018); add(round, 0xe48d8a, [0, .105, .158], [.016, .014, .014]); add(new THREE.TorusGeometry(.09, .01, 5, 12, 3.6), 0xe9a9a2, [.05, .05, -.14], [1, 1, 1], [1.4, 0, 0]);
    add(new THREE.ConeGeometry(.05, .06, 3), 0xf1c552, [0, .05, .17], [1, 1, 1], [0, .4, 0]);
  });
  const mouseTap = prop('napkin-mouse', napkin, .086, .33, 'mouseSnack', (_w, t) => {
    const peek = hold(t, [.16, .7], .2);
    cloth.position.y = .04 + .44 * peek;
    cloth.rotation.x = -.31 * peek;
    mouse.visible = peek > .06;
    mouse.position.z = .21 * smooth(span(t, [.19, .49])) * (1 - smooth(span(t, [.66, .91])));
    mouse.rotation.y = .3 * peek * Math.sin(t * 21);
  });

  const props = [spoonTap, pepperTap, paradeTap, mouseTap];
  return {
    props,
    update(dt, settled) { room.visible = settled; props.forEach(target => target.update(dt)); },
    reset() { props.forEach(target => target.reset()); },
  };
}
