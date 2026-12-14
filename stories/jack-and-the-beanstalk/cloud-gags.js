import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { reactiveProp } from './farm-activities.js';

export function createCloudGags(THREE, scene, kit, sound) {
  const yard = addGroup(THREE, scene, 'Castle curiosities');
  const { mesh, matte, round, facet, box } = kit;
  const gold = matte(0xe6b25b), dark = matte(0x515061), tin = matte(0x9baac0);
  const violet = matte(0x9a79aa), cream = matte(0xffe9af);
  const group = (name, x, y, z, parent = yard) => addGroup(THREE, parent, name, x, y, z);
  const prop = (id, object, y, radius, cue, animate) => reactiveProp(id, object,
    createHitBox(THREE, object, { radius, y }), () => sound(cue), animate, () => animate(0, 0));

  const armor = group('Armour with a secret', -1.94, 3.13, -5.5);
  mesh(box, dark, 0, .12, 0, .64, .24, .5, armor);
  mesh(round, tin, 0, .54, 0, .34, .43, .235, armor);
  for (const x of [-.31, .31]) mesh(round, tin, x, .68, 0, .136, .196, .145, armor);
  const chick = group('Armour chick', 0, .91, .05, armor);
  mesh(round, cream, 0, 0, 0, .13, .135, .12, chick);
  mesh(facet, gold, 0, -.025, .126, .066, .039, .06, chick);
  for (const x of [-.05, .05]) mesh(round, dark, x, .043, .103, .02, .023, .016, chick);
  const helmet = group('Bouncing helmet', 0, .92, 0, armor);
  mesh(round, tin, 0, .036, 0, .226, .231, .223, helmet);
  mesh(box, dark, 0, .024, .17, .26, .051, .071, helmet);
  const armorTap = prop('chick-armour', armor, .65, .59, 'armorChirp', (lift, t) => {
    helmet.position.y = .92 + .62 * lift;
    helmet.rotation.z = .21 * lift * Math.sin(t * 14);
    chick.visible = lift > .23;
    chick.position.y = .91 + .15 * lift;
  });

  const tea = group('Hiccup teapot', 1.89, 3.15, -5.43);
  mesh(box, tin, 0, .15, 0, .79, .29, .67, tea);
  const pot = group('Bouncing teapot', 0, .55, 0, tea);
  mesh(round, violet, 0, 0, 0, .34, .26, .29, pot);
  mesh(round, gold, 0, .23, 0, .19, .076, .177, pot);
  mesh(round, violet, 0, .31, 0, .064, .06, .064, pot);
  mesh(new THREE.TorusGeometry(.17, .044, 6, 13), violet, -.31, .071, 0, 1, 1, 1, pot);
  mesh(new THREE.CylinderGeometry(.063, .11, .34, 8), violet, .31, .095, .018, 1, 1, 1, pot).rotation.z = -.89;
  const steam = [0xeaa5bb, 0xf6d58d, 0x98c6db].map((color, i) => {
    const puff = group('Tea bubble', .45, .7, .05, tea);
    mesh(round, matte(color), 0, 0, 0, .092 + i * .016, .092 + i * .016, .092 + i * .016, puff);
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

  const sign = group('Confused royal sign', 1.54, 3.24, .52);
  mesh(box, dark, 0, .55, 0, .092, 1.1, .09, sign);
  const arrow = group('Confused arrow', 0, 1.07, .014, sign);
  mesh(box, gold, -.09, 0, 0, .59, .19, .075, arrow);
  mesh(facet, gold, .28, 0, 0, .22, .2, .066, arrow);
  const signTap = prop('confused-sign', sign, .98, .42, 'signSpin', (_lift, t) => {
    arrow.rotation.y = 2 * Math.PI * smooth(span(t, [.12, .91]));
  });

  const bells = group('Dozing cloud bells', -1.57, 3.27, -1.8);
  mesh(box, tin, 0, .56, 0, .084, 1.14, .094, bells);
  mesh(box, gold, 0, 1.1, 0, .69, .073, .068, bells);
  const chimes = [-1, 0, 1].map((side, i) => {
    const pivot = group('Sleepy chime', side * .246, 1.08, 0, bells);
    mesh(box, dark, 0, -.092, 0, .027, .185, .028, pivot);
    mesh(round, [tin, violet, gold][i], 0, -.24, 0, .091, .135, .088, pivot);
    for (const x of [-.032, .032]) mesh(box, dark, x, -.22, .079, .028, .014, .014, pivot);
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
