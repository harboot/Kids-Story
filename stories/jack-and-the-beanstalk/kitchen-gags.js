import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { reactiveProp } from './farm-activities.js';

export function createKitchenGags(THREE, scene, kit, sound) {
  const room = addGroup(THREE, scene, 'Kitchen curiosities');
  const { mesh, matte, round, facet, box } = kit;
  const copper = matte(0xb77252), cream = matte(0xffda96), iron = matte(0x635467);
  const gold = matte(0xeab95c), soup = matte(0xd77443), mint = matte(0x85a793);
  const chocolate = matte(0x795345), icing = matte(0xf2c295);
  const group = (name, x, y, z, parent = room) => addGroup(THREE, parent, name, x, y, z);
  const prop = (id, root, y, radius, cue, pose) => reactiveProp(id, root,
    createHitBox(THREE, root, { y, radius }), () => sound(cue), pose, () => pose(0, 0));

  const basin = group('Soup diving board', 2.56, 2.32, -.06);
  mesh(new THREE.CylinderGeometry(.53, .38, .32, 12), copper, 0, .16, 0, 1, 1, 1, basin);
  mesh(new THREE.CylinderGeometry(.499, .499, .024, 12), soup, 0, .323, 0, 1, 1, 1, basin);
  mesh(new THREE.TorusGeometry(.519, .031, 6, 16), cream, 0, .337, 0, 1, 1, 1, basin).rotation.x = Math.PI / 2;
  const spoon = group('Diving spoon', -.30, .45, .09, basin);
  mesh(box, gold, 0, .02, 0, .086, .79, .046, spoon);
  mesh(round, gold, 0, .46, 0, .153, .199, .052, spoon);
  const drops = [-1, 0, 1].map(i => {
    const drop = group('Soup splash', 0, .33, -.04, basin);
    mesh(facet, soup, 0, 0, 0, .068 + (1 - Math.abs(i)) * .012, .102, .065, drop);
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

  const shaker = group('Pepper sneezer', -4.05, 0, -.91);
  mesh(box, chocolate, 0, .38, 0, .9, .76, .79, shaker);
  const jar = group('Shivering pepper pot', 0, .77, 0, shaker);
  mesh(round, mint, 0, .27, 0, .29, .35, .28, jar);
  const cap = group('Pepper cap', 0, .567, 0, jar);
  mesh(round, iron, 0, .05, 0, .245, .108, .238, cap);
  for (const x of [-.096, 0, .096]) mesh(round, chocolate, x, .145, .06, .023, .014, .022, cap);
  for (const x of [-.098, .098]) mesh(round, iron, x, .34, .259, .028, .033, .021, jar);
  mesh(facet, iron, 0, .23, .282, .046, .039, .024, jar);
  const motes = Array.from({ length: 8 }, (_, i) => {
    const mote = group('Pepper puff', 0, 1.43, 0, shaker);
    mesh(facet, i % 2 ? cream : chocolate, 0, 0, 0, .045, .045, .045, mote);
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

  const dough = group('Cookie parade board', 3.7, 0, .75);
  mesh(box, chocolate, 0, .35, 0, 1.33, .70, .79, dough);
  mesh(box, icing, 0, .726, 0, 1.34, .074, .8, dough);
  const cookies = [-1, 0, 1].map((side, i) => {
    const dancer = group('Parade cookie', side * .34, .96, 0, dough);
    mesh(new THREE.CylinderGeometry(.141, .141, .071, 11), copper, 0, 0, 0, 1, 1, 1, dancer).rotation.x = Math.PI / 2;
    for (const x of [-.05, .05]) mesh(round, cream, x, .039, .04, .021, .024, .015, dancer);
    mesh(round, cream, 0, -.056, .043, .054, .015, .015, dancer);
    for (const x of [-1, 1]) mesh(box, copper, x * .101, -.136, 0, .053, .14, .067, dancer).rotation.z = .3 * x;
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

  const napkin = group('Napkin mouse', -.49, 2.346, .056);
  const cloth = group('Surprise napkin', 0, .04, 0, napkin);
  mesh(box, mint, 0, 0, 0, .56, .081, .43, cloth);
  mesh(box, cream, 0, .042, .104, .56, .018, .046, cloth);
  const mouse = group('Napkin mouse peek', 0, .03, 0, napkin);
  mesh(round, iron, 0, .079, .056, .11, .098, .121, mouse);
  for (const side of [-1, 1]) {
    mesh(round, copper, side * .080, .148, .036, .052, .061, .037, mouse);
    mesh(round, chocolate, side * .045, .093, .142, .020, .019, .013, mouse);
  }
  mesh(round, copper, 0, .062, .17, .025, .020, .023, mouse);
  mesh(facet, gold, .13, .014, .13, .051, .047, .052, mouse);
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
