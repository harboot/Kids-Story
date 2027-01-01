import { closeUpPlan } from '../../core/close-ups.js';
import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { reactiveProp } from './farm-activities.js';

const GOLD = 0xe6b25b, DARK = 0x515061, TIN = 0x9baac0, SHINE = 0xc3cede, VIOLET = 0x9a79aa, CREAM = 0xffe9af, STONE = 0xbdb4b9;

export const CLOUD_CLOSE_UPS = Object.freeze({
  'chick-armour': closeUpPlan({ look: [-1.94, 4, -5.5], angle: .25, distance: 3.6, height: 1.25, arrive: 1.7, back: 1.8 }),
  'hiccup-teapot': closeUpPlan({ look: [1.89, 4, -5.43], angle: .3, distance: 3.6, height: 1.25, arrive: 1.7, back: 1.8 }),
  'confused-sign': closeUpPlan({ look: [1.54, 4, .52], angle: .4, distance: 3.2, height: 1.05 }),
  'sleepy-bells': closeUpPlan({ look: [-1.57, 4.1, -1.8], angle: .15, distance: 3.3, height: 1.15, arrive: 1.4, back: 1.5 }),
  'giant-door': closeUpPlan({ look: [.2, 4.9, -5.7], angle: .14, distance: 5.6, height: 1.1, arrive: 1.5, back: 1.6 }),
});

export function createCloudGags(THREE, scene, kit, sound) {
  const yard = addGroup(THREE, scene, 'Castle curiosities'), { round, box } = kit, cone = new THREE.ConeGeometry(1, 1, 8);
  const group = (name, x, y, z, parent = yard) => addGroup(THREE, parent, name, x, y, z);
  const paint = (name, parent, draw) => { const brush = createPainter(THREE); draw((shape, color, at, scale, turn) => brush.add(shape, color, { at, scale, turn })); brush.mesh(name, parent); };
  const prop = (id, object, y, radius, cue, animate) => reactiveProp(id, object,
    createHitBox(THREE, object, { radius, y }), () => sound(cue), animate, () => animate(0, 0));
  const plinth = (add, w, h, d) => { add(box, STONE, [0, h / 2, 0], [w, h, d]); add(box, 0xd3cac9, [0, h - .03, 0], [w + .08, .07, d + .08]); add(box, 0xa59da6, [0, .04, 0], [w + .1, .08, d + .1]); };

  // An old suit of armour on a plinth; a chick has moved in.
  const armor = group('Armour with a secret', -1.94, 3.13, -5.5);
  paint('Armour', armor, add => {
    plinth(add, .64, .24, .5);
    add(round, TIN, [0, .58, 0], [.3, .36, .21]); add(round, SHINE, [-.07, .66, .15], [.1, .18, .07]); add(box, DARK, [0, .4, .0], [.5, .05, .38]); add(box, GOLD, [0, .4, .195], [.1, .08, .02]);
    add(new THREE.CylinderGeometry(.24, .3, .16, 12), TIN, [0, .32, 0], [1, 1, .74]);
    for (const side of [-1, 1]) {
      for (let k = 0; k < 3; k++) add(round, k % 2 ? SHINE : TIN, [side * (.3 + k * .035), .76 - k * .1, 0], [.13 - k * .015, .09, .13 - k * .015]);
      add(round, DARK, [side * .37, .5, .06], [.07, .075, .07]);
      add(round, GOLD, [side * .3, .8, .1], [.025, .025, .025]);
    }
  });
  const chick = group('Armour chick', 0, .91, .05, armor);
  paint('Chick', chick, add => {
    add(round, CREAM, [0, 0, 0], [.13, .135, .12]); add(cone, 0xe98f3f, [0, -.01, .14], [.03, .07, .03], [Math.PI / 2, 0, 0]);
    for (const side of [-1, 1]) { add(round, DARK, [side * .05, .043, .103], [.02, .024, .016]); add(round, 0xffffff, [side * .046, .052, .117], [.006, .007, .005]); add(round, 0xf7d98a, [side * .12, -.03, 0], [.03, .07, .06]); add(round, 0xf3b48a, [side * .08, .0, .092], [.02, .014, .01]); }
    for (const k of [-1, 0, 1]) add(cone, 0xf7d98a, [k * .02, .145, 0], [.012, .06, .012], [0, 0, -k * .5]);
  });
  const helmet = group('Bouncing helmet', 0, .92, 0, armor);
  paint('Helmet', helmet, add => {
    add(round, TIN, [0, .036, 0], [.226, .235, .223]); add(box, SHINE, [0, .09, 0], [.035, .3, .47]);
    for (const y of [.05, 0, -.05]) add(box, DARK, [0, y, .2], [.22 - Math.abs(y), .018, .05]);
    add(box, DARK, [0, .024, .19], [.27, .02, .07]);
    for (let k = 0; k < 6; k++) add(round, k % 2 ? 0xd5605c : 0xe87f6f, [0, .29 + .045 * Math.sin(k * .6), .05 - k * .055], [.04, .08, .05], [-.35 - k * .12, 0, 0]);
  });
  const armorTap = prop('chick-armour', armor, .65, .59, 'armorChirp', (lift, t) => {
    helmet.position.y = .92 + .62 * lift;
    helmet.rotation.z = .21 * lift * Math.sin(t * 14);
    chick.visible = lift > .23;
    chick.position.y = .91 + .15 * lift;
  });

  // A garden teapot with the hiccups.
  const tea = group('Hiccup teapot', 1.89, 3.15, -5.43), pot = group('Bouncing teapot', 0, .55, 0, tea);
  paint('Tea table', tea, add => { plinth(add, .79, .29, .67); add(round, 0xf4ecdf, [.24, .32, .2], [.1, .015, .1]); add(new THREE.CylinderGeometry(.065, .045, .08, 10), 0xf4ecdf, [.24, .36, .2]); add(round, 0xb9784a, [.24, .395, .2], [.052, .006, .052]); });
  paint('Teapot', pot, add => {
    add(round, (x, y) => (Math.abs(y + .1) < .14 ? 0xb796c4 : VIOLET), [0, 0, 0], [.34, .26, .29]); add(round, GOLD, [0, .23, 0], [.19, .05, .177]); add(round, VIOLET, [0, .25, 0], [.16, .055, .15]); add(round, GOLD, [0, .33, 0], [.05, .055, .05]);
    add(new THREE.TorusGeometry(.17, .034, 7, 16), VIOLET, [-.33, .05, 0]); add(new THREE.CylinderGeometry(.05, .1, .36, 9), VIOLET, [.34, .08, 0], [1, 1, 1], [0, 0, -.8]); add(new THREE.TorusGeometry(.052, .016, 6, 12), GOLD, [.47, .205, 0], [1, 1, 1], [0, Math.PI / 2, .8]);
    add(new THREE.CylinderGeometry(.17, .2, .05, 14), GOLD, [0, -.24, 0]);
    for (const side of [-1, 1]) { add(round, 0xffffff, [side * .09, .05, .265], [.045, .052, .025]); add(round, DARK, [side * .085, .045, .287], [.022, .03, .012]); add(round, 0xe79bb0, [side * .16, -.03, .24], [.04, .025, .02]); }
    add(round, DARK, [0, -.05, .285], [.028, .03, .012]);
  });
  const steam = [0xeaa5bb, 0xf6d58d, 0x98c6db].map((color, i) => {
    const puff = group('Tea bubble', .45, .7, .05, tea), size = .092 + i * .016;
    paint('Bubble', puff, add => { add(round, color, [0, 0, 0], [size, size, size]); add(round, 0xffffff, [-size * .35, size * .4, size * .75], [size * .2, size * .2, size * .1]); });
    return puff;
  });
  const teaTap = prop('hiccup-teapot', tea, .59, .49, 'teaHiccup', (lift, t) => {
    pot.position.y = .55 + .17 * lift * Math.sin(t * 12) ** 2;
    steam.forEach((puff, i) => {
      const p = span(t, [.14 + i * .18, .45 + i * .18]);
      puff.visible = p > 0 && p < 1;
      puff.position.set(.44 + .52 * p, .72 + .74 * p, .045);
      puff.scale.setScalar(.55 + .58 * Math.max(0, Math.min(1, p)));
    });
  });

  // A royal sign that has lost its sense of direction.
  const sign = group('Confused royal sign', 1.54, 3.24, .52), arrow = group('Confused arrow', 0, 1.07, .014, sign);
  paint('Sign post', sign, add => { add(new THREE.CylinderGeometry(.045, .06, 1.1, 8), 0x7b5b4b, [0, .55, 0]); add(round, GOLD, [0, 1.27, 0], [.07, .07, .07]); for (const y of [.14, .2]) add(new THREE.TorusGeometry(.06, .014, 5, 12), GOLD, [0, y, 0], [1, 1, 1], [Math.PI / 2, 0, 0]); add(round, STONE, [0, 0, 0], [.17, .1, .17]); });
  paint('Arrow', arrow, add => {
    add(box, 0xd9a45a, [-.07, 0, .03], [.6, .2, .055]); add(cone, 0xd9a45a, [.33, 0, .03], [.19, .22, .04], [0, 0, -Math.PI / 2]); add(box, 0xb87e42, [-.07, .085, .061], [.58, .016, .008]); add(box, 0xb87e42, [-.07, -.085, .061], [.58, .016, .008]);
    for (const side of [-1, 1]) { add(round, 0xffffff, [side * .08 - .03, .025, .062], [.036, .045, .015]); add(round, DARK, [side * .08 - .01, .02, .074], [.017, .023, .01]); } add(box, DARK, [-.03, -.05, .063], [.09, .014, .008], [0, 0, .2]);
    for (const k of [-1, 0, 1]) add(cone, GOLD, [-.28 + k * .05, .135, .03], [.03, .08, .03]);
  });
  const signTap = prop('confused-sign', sign, .98, .42, 'signSpin', (_lift, t) => { arrow.rotation.y = 2 * Math.PI * smooth(span(t, [.12, .91])); });

  // Three bells asleep on their beam, in nightcaps.
  const bells = group('Dozing cloud bells', -1.57, 3.27, -1.8);
  paint('Bell stand', bells, add => { for (const side of [-1, 1]) add(box, 0x8a6a58, [side * .4, .56, 0], [.07, 1.14, .09]); add(box, 0xa47f63, [0, 1.13, 0], [1, .085, .1]); add(cone, 0x6e7fa9, [0, 1.25, 0], [.62, .17, .14]); for (const side of [-1, 1]) add(box, 0x8a6a58, [side * .31, .98, 0], [.05, .28, .05], [0, 0, side * .8]); });
  const chimes = [-1, 0, 1].map((side, i) => {
    const pivot = group('Sleepy chime', side * .235, 1.08, 0, bells), tone = [TIN, VIOLET, GOLD][i];
    const bell = new THREE.LatheGeometry([[.0, .1], [.045, .095], [.065, .03], [.075, -.05], [.11, -.11], [.1, -.12]].map(([r, y]) => new THREE.Vector2(r, y)), 14);
    paint('Bell', pivot, add => {
      add(box, DARK, [0, -.07, 0], [.02, .14, .02]); add(bell, tone, [0, -.24, 0]); add(round, DARK, [0, -.37, 0], [.03, .03, .03]);
      for (const k of [-1, 1]) { add(box, DARK, [k * .032, -.235, .074], [.03, .01, .012], [0, 0, k * .25]); add(round, 0xefa9a4, [k * .05, -.265, .072], [.014, .01, .01]); }
      add(cone, side ? 0xd5605c : 0x6e97c6, [.015, -.1, 0], [.06, .13, .06], [0, 0, -.35]); add(round, 0xffffff, [.045, -.04, 0], [.022, .022, .022]);
    });
    return pivot;
  });
  const bellTap = prop('sleepy-bells', bells, .87, .42, 'sleepyBells', (_lift, t) => {
    chimes.forEach((chime, i) => {
      const sway = hold(t, [.09 + i * .16, .36 + i * .11], .26);
      chime.rotation.z = .48 * sway * Math.sin(t * 14 - i);
    });
  });
  const props = [armorTap, teaTap, signTap, bellTap];
  return {
    props,
    update(dt, settled) { yard.visible = settled; props.forEach(target => target.update(dt)); },
    reset() { props.forEach(target => target.reset()); },
  };
}
