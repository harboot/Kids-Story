import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { span } from '../../core/story-timeline.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { around, place } from './layout.js';
import { BAKERY_SPOTS, TABLE, addSugarCube } from './bakery-set.js';
import { createRandom } from './moon-base.js';

// The things that answer a tap in scene 8, and the life on the table that goes on all
// the time: a line of funny ants marching off with sugar and crumbs, steam from the
// teapot and the cocoa, warm smoke curling out of the oven, the cuckoo clock ticking
// (user, 2026-12-19). Everything here is giant next to the friends; the only animal
// to tap besides the ants is a little mouse (1.4 to 1.54, smaller than the kid).
const win = (t, w) => Math.max(0, Math.min(1, span(t, w)));
const ANT_PATH = Object.freeze({ radius: 10.1, from: 296, to: 372, speed: .45 });

/** A cartoon ant about .55 long carrying a sugar cube or a crumb over its head. */
function createAnt(THREE, kit, parent, name, load) {
  const { mesh, matte, round } = kit;
  const body = matte(0x3a2a2a), shine = matte(0x6a4a4a);
  const ant = addGroup(THREE, parent, name);
  const walker = addGroup(THREE, ant, `${name} body`, 0, .22, 0);
  mesh(round, body, 0, 0, -.2, .15, .13, .19, walker);
  mesh(round, body, 0, .02, .02, .09, .08, .1, walker);
  mesh(round, shine, 0, .1, .18, .12, .11, .11, walker);
  for (const side of [-1, 1]) {
    mesh(round, matte(0xffffff), side * .05, .14, .27, .035, .04, .02, walker);
    mesh(round, body, side * .05, .14, .29, .018, .022, .01, walker);
    const antenna = mesh(new THREE.CylinderGeometry(.012, .012, .2, 4), body, side * .05, .27, .22, 1, 1, 1, walker);
    antenna.rotation.set(.5, 0, -side * .4);
  }
  const legs = [-1, 1].map(side => {
    const leg = addGroup(THREE, walker, `${name} ${side < 0 ? 'left' : 'right'} legs`, side * .06, -.03, 0);
    for (const z of [-.08, .02, .12]) mesh(new THREE.CylinderGeometry(.015, .015, .24, 3), body, side * .1, -.08, z, 1, 1, 1, leg).rotation.z = side * .9;
    return leg;
  });
  // Front legs raised to hold the load up.
  const carry = addGroup(THREE, walker, `${name} load`, 0, .34, .05);
  if (load === 'sugar') addSugarCube(THREE, kit, carry, 0, -.08, 0, .4, .26);
  else mesh(kit.facet, matte(0xc89058), 0, .04, 0, .14, .1, .13, carry);
  return { ant, walker, legs, carry };
}

/** A soft white puff for steam and smoke. */
function puffs(THREE, kit, scene, name, count, color = 0xffffff) {
  const material = new THREE.MeshLambertMaterial({ color, emissive: 0x3a3a3a, flatShading: true });
  return Array.from({ length: count }, (_, i) => {
    const puff = kit.mesh(kit.round, material, 0, 0, 0, .2, .2, .2, scene);
    puff.name = `${name} ${i + 1}`;
    return puff;
  });
}

export function createBakeryLife(THREE, scene, kit, set, sound) {
  const { mesh, matte, round, box } = kit;
  const items = [];
  const add = (id, object, hit, duration, key, apply) => {
    let progress = 0;
    const reaction = createTapReaction({ duration, apply(t) { progress = t; }, rest() { progress = 0; } });
    items.push({ id, object, hit, reaction, onTap() { reaction.trigger(); sound(key); }, apply: (time, dt) => apply(progress, time, dt) });
  };
  const S = BAKERY_SPOTS;

  // The empty glass beside the kid, exactly as tall as the kid: it rings like a bell.
  const glass = place(addGroup(THREE, scene, 'Drinking glass'), S.glass);
  const glassMaterial = new THREE.MeshLambertMaterial({ color: 0xd8f0ff, transparent: true, opacity: .45, flatShading: true, depthWrite: false });
  mesh(new THREE.CylinderGeometry(.48, .4, 1.85, 16, 1, true), glassMaterial, 0, .925, 0, 1, 1, 1, glass).material.side = THREE.DoubleSide;
  mesh(new THREE.CylinderGeometry(.4, .4, .12, 16), glassMaterial, 0, .06, 0, 1, 1, 1, glass);
  mesh(new THREE.TorusGeometry(.48, .025, 3, 18), matte(0xffffff), 0, 1.85, 0, 1, 1, 1, glass).rotation.x = Math.PI / 2;
  const ripple = mesh(new THREE.TorusGeometry(.5, .04, 3, 18), new THREE.MeshBasicMaterial({ color: 0xbfe8ff, fog: false }), 0, 1.85, 0, 1, 1, 1, glass);
  ripple.name = 'Glass ring';
  ripple.rotation.x = Math.PI / 2;
  add('glass', glass, createHitBox(THREE, glass, { y: .9, radius: .6 }), 1.8, 'glassClink', t => {
    const k = win(t, [0, 1]);
    ripple.visible = k > 0 && k < 1;
    ripple.scale.setScalar(1 + 1.2 * k);
    glass.rotation.z = .03 * Math.sin(Math.PI * 6 * k) * (1 - k);
  });

  // The two-tier cake with cream drips, cherries and a candle on top: the cherry hops, the candle lights.
  const cake = place(addGroup(THREE, scene, 'Two-tier cake'), S.cake);
  const sponge = matte(0xffe0ec), cream = matte(0xfffaf4), berry = matte(0xe8143a);
  mesh(new THREE.CylinderGeometry(2.2, 2.2, 1.6, 20), sponge, 0, .8, 0, 1, 1, 1, cake);
  mesh(new THREE.CylinderGeometry(1.5, 1.5, 1.3, 18), sponge, 0, 2.25, 0, 1, 1, 1, cake);
  for (const [y, r] of [[1.6, 2.2], [2.9, 1.5]]) {
    mesh(new THREE.TorusGeometry(r, .16, 4, 20), cream, 0, y, 0, 1, 1, 1, cake).rotation.x = Math.PI / 2;
    for (let k = 0; k < 10; k++) {
      const a = k / 10 * Math.PI * 2;
      mesh(round, cream, Math.sin(a) * r, y - .25 - (k % 2) * .1, Math.cos(a) * r, .14, .3, .14, cake);
    }
  }
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; mesh(round, berry, Math.sin(a) * 1.85, 1.75, Math.cos(a) * 1.85, .15, .15, .15, cake); }
  const cherry = addGroup(THREE, cake, 'Cake cherry', .5, 3.1, .3);
  mesh(round, berry, 0, .15, 0, .28, .28, .28, cherry);
  mesh(new THREE.CylinderGeometry(.03, .03, .4, 4), matte(0x3a8a2a), .05, .5, 0, 1, 1, 1, cherry).rotation.z = -.3;
  mesh(new THREE.CylinderGeometry(.12, .12, .9, 8), matte(0x8ad0ff), -.4, 3.35, -.2, 1, 1, 1, cake);
  const cakeFlame = addGroup(THREE, cake, 'Cake candle flame', -.4, 3.9, -.2);
  mesh(new THREE.ConeGeometry(.1, .3, 6), new THREE.MeshLambertMaterial({ color: 0xffd04a, emissive: 0xff8a10, flatShading: true }), 0, .1, 0, 1, 1, 1, cakeFlame);
  add('cake', cake, createHitBox(THREE, cake, { y: 1.8, radius: 2.3 }), 2.4, 'cakeCandles', (t, time) => {
    cherry.position.y = 3.1 + 1.1 * Math.sin(Math.PI * win(t, [.05, .6])) + .4 * Math.sin(Math.PI * win(t, [.6, .85]));
    cherry.rotation.z = Math.PI * 2 * win(t, [.05, .6]);
    const lit = Math.max(pulse(win(t, [0, 1])), 0);
    cakeFlame.scale.setScalar(Math.max(.001, lit * (1 + .1 * Math.sin(time * 9))));
    cake.scale.set(1 + .03 * pulse(win(t, [.55, .8])), 1 - .03 * pulse(win(t, [.55, .8])), 1 + .03 * pulse(win(t, [.55, .8])));
  });

  // The teapot behind the pretzel: steam all the time; a tap whistles and pops its lid.
  const teapot = place(addGroup(THREE, scene, 'Teapot'), S.teapot);
  const china = matte(0x8ad0c8), trim = matte(0xfff6e8);
  mesh(new THREE.SphereGeometry(1, 16, 10), china, 0, 1.3, 0, 1.45, 1.25, 1.45, teapot);
  mesh(new THREE.TorusGeometry(1.4, .08, 4, 20), trim, 0, 1.2, 0, 1, 1, 1, teapot).rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(.9, 1.1, .2, 16), china, 0, .1, 0, 1, 1, 1, teapot);
  const spout = mesh(new THREE.CylinderGeometry(.15, .3, 1.6, 8), china, 1.65, 1.55, 0, 1, 1, 1, teapot);
  spout.rotation.z = -.85;
  mesh(new THREE.TorusGeometry(.6, .13, 5, 12, Math.PI * 1.2), china, -1.45, 1.4, 0, 1, 1, 1, teapot).rotation.z = Math.PI * .4;
  for (const [x, y] of [[.5, 1.5], [-.3, 1.1], [.1, .8]]) mesh(round, matte(0xff9ac0), x, y, 1.35, .22, .22, .08, teapot);
  const lid = addGroup(THREE, teapot, 'Teapot lid', 0, 2.5, 0);
  mesh(new THREE.SphereGeometry(.75, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), china, 0, 0, 0, 1, .5, 1, lid);
  mesh(round, trim, 0, .45, 0, .16, .16, .16, lid);
  const tip = teapot.localToWorld(new THREE.Vector3(2.25, 2.2, 0));
  const steam = puffs(THREE, kit, scene, 'Teapot steam', 5);
  add('teapot', teapot, createHitBox(THREE, teapot, { y: 1.4, radius: 1.6 }), 2.4, 'teapotWhistle', t => {
    lid.position.y = 2.5 + .5 * pulse(win(t, [.1, .9])) * (.6 + .4 * Math.sin(Math.PI * 4 * win(t, [.1, .9])) ** 2);
    lid.rotation.z = .2 * Math.sin(Math.PI * 3 * win(t, [.1, .9]));
  });
  const teapotItem = items.at(-1);

  // A mug of hot cocoa with a floating marshmallow; its steam makes a heart on a tap.
  const cocoa = place(addGroup(THREE, scene, 'Cocoa mug'), S.cocoa);
  mesh(new THREE.CylinderGeometry(.62, .55, 1.15, 14), matte(0xffd23a), 0, .58, 0, 1, 1, 1, cocoa);
  mesh(new THREE.CylinderGeometry(.55, .55, .05, 14), matte(0x6a3a1e), 0, 1.08, 0, 1, 1, 1, cocoa);
  mesh(new THREE.TorusGeometry(.3, .08, 4, 10), matte(0xffd23a), .7, .6, 0, 1, 1, 1, cocoa).rotation.y = Math.PI / 2;
  const marshmallow = mesh(new THREE.CylinderGeometry(.18, .18, .2, 8), matte(0xfff0f4), .1, 1.12, .1, 1, 1, 1, cocoa);
  marshmallow.name = 'Marshmallow';
  const cocoaSteam = puffs(THREE, kit, scene, 'Cocoa steam', 3);
  const heart = addGroup(THREE, cocoa, 'Steam heart', 0, 2, 0);
  const pink = new THREE.MeshLambertMaterial({ color: 0xffc8dc, emissive: 0x5a2a3a, flatShading: true });
  for (const side of [-1, 1]) mesh(round, pink, side * .18, .1, 0, .22, .22, .12, heart);
  mesh(new THREE.ConeGeometry(.36, .45, 4), pink, 0, -.17, 0, 1, 1, .35, heart).rotation.z = Math.PI;
  add('cocoa', cocoa, createHitBox(THREE, cocoa, { y: .7, radius: .9 }), 2.2, 'cocoaBubble', (t, time) => {
    const k = win(t, [.1, 1]);
    heart.visible = k > 0 && k < 1;
    heart.position.y = 1.6 + 1.4 * k;
    heart.scale.setScalar(Math.max(.001, Math.sin(Math.PI * k)));
    marshmallow.position.y = 1.12 + .05 * Math.sin(time * 1.6) + .25 * pulse(win(t, [0, .5]));
    marshmallow.rotation.y = time * .3;
  });

  // The open flour sack: a tap puffs a white cloud of flour.
  const flour = place(addGroup(THREE, scene, 'Flour sack'), S.flour);
  mesh(new THREE.CylinderGeometry(.95, 1.15, 2.2, 10), matte(0xf0e4c8), 0, 1.1, 0, 1, 1, 1, flour);
  mesh(new THREE.CylinderGeometry(1, .95, .4, 10, 1, true), matte(0xe8d8b0), 0, 2.35, 0, 1, 1, 1, flour);
  mesh(new THREE.CylinderGeometry(.9, .9, .08, 10), matte(0xffffff), 0, 2.3, 0, 1, 1, 1, flour);
  mesh(box, matte(0x5a8ae8), 0, 1.1, 1.08, 1, .7, .05, flour);
  mesh(round, matte(0xffffff), 0, 1.1, 1.1, .25, .2, .03, flour);
  const cloud = puffs(THREE, kit, scene, 'Flour cloud', 6, 0xfffcf4);
  const cloudFrom = flour.localToWorld(new THREE.Vector3(0, 2.4, 0));
  add('flour', flour, createHitBox(THREE, flour, { y: 1.2, radius: 1.3 }), 2.4, 'flourPuff', t => {
    const k = win(t, [.05, .95]);
    cloud.forEach((puff, i) => {
      puff.visible = k > 0 && k < 1;
      const a = i * 1.05;
      puff.position.set(cloudFrom.x + Math.cos(a) * 1.2 * k, cloudFrom.y + 1.8 * k * (.6 + .1 * i), cloudFrom.z + Math.sin(a) * 1.2 * k);
      puff.scale.setScalar(Math.max(.001, (.3 + .8 * k) * (1 - k * .7)));
    });
    flour.scale.set(1 - .06 * pulse(win(t, [0, .3])), 1 + .04 * pulse(win(t, [0, .3])), 1 - .06 * pulse(win(t, [0, .3])));
  });

  // A little mouse peeking out from behind the flour sack: it sniffs and hides again.
  const mouse = place(addGroup(THREE, scene, 'Mouse'), S.mouse);
  mouse.scale.setScalar(.8);
  const body = addGroup(THREE, mouse, 'Mouse body', 0, 0, 0);
  const grey = matte(0xb8b0b8), ear = matte(0xffb0c8);
  mesh(round, grey, 0, .38, -.15, .38, .34, .5, body);
  const mouseHead = addGroup(THREE, body, 'Mouse head', 0, .5, .35);
  mesh(round, grey, 0, 0, 0, .26, .24, .3, mouseHead);
  mesh(round, matte(0xff8ab0), 0, -.02, .3, .06, .06, .05, mouseHead);
  for (const side of [-1, 1]) {
    mesh(new THREE.CylinderGeometry(.2, .2, .04, 12), grey, side * .2, .26, -.05, 1, 1, 1, mouseHead).rotation.x = Math.PI / 2;
    mesh(new THREE.CylinderGeometry(.13, .13, .045, 12), ear, side * .2, .26, -.03, 1, 1, 1, mouseHead).rotation.x = Math.PI / 2;
    mesh(round, matte(0x1c2030), side * .1, .08, .24, .045, .05, .03, mouseHead);
    for (const k of [-1, 1]) mesh(new THREE.CylinderGeometry(.006, .006, .3, 3), matte(0x6a6a6a), side * .16, -.02 + k * .03, .28, 1, 1, 1, mouseHead).rotation.z = Math.PI / 2 + k * .15;
  }
  const tail = mesh(new THREE.CylinderGeometry(.03, .05, .7, 4), ear, 0, .25, -.85, 1, 1, 1, body);
  tail.rotation.x = 1.25;
  const hide = { x: .9, z: -.8 };
  add('mouse', mouse, createHitBox(THREE, mouse, { y: .4, radius: .75 }), 2.6, 'mouseSqueak', (t, time) => {
    const peek = .5 + .5 * Math.sin(time * .35);
    const out = Math.max(.3 + peek * .4, pulse(win(t, [0, 1])));
    body.position.set(hide.x * (1 - out), 0, hide.z * (1 - out));
    mouseHead.rotation.x = .12 * Math.sin(time * 5) * out;
    mouseHead.rotation.y = .3 * Math.sin(Math.PI * 2 * win(t, [.2, .8]));
    body.position.y = .12 * pulse(win(t, [.25, .45]));
  });

  // The sprinkle shaker: it tips and rains coloured sprinkles.
  const shaker = place(addGroup(THREE, scene, 'Sprinkle shaker'), S.sprinkles);
  const tilt = addGroup(THREE, shaker, 'Shaker tilt', 0, 0, 0);
  mesh(new THREE.CylinderGeometry(.42, .42, 1.5, 12), matte(0xfff6f0), 0, .75, 0, 1, 1, 1, tilt);
  mesh(new THREE.CylinderGeometry(.44, .44, .35, 12), matte(0xff5a8a), 0, 1.6, 0, 1, 1, 1, tilt);
  const sprinkleColors = [0xff4a6a, 0xffd23a, 0x5ab8ff, 0x6ae06a, 0xb07af0];
  for (let k = 0; k < 10; k++) mesh(box, matte(sprinkleColors[k % 5]), Math.sin(k * 2.1) * .3, .3 + (k % 5) * .2, .4, .12, .04, .04, tilt).rotation.z = k;
  const rain = Array.from({ length: 10 }, (_, i) => {
    const bit = mesh(box, matte(sprinkleColors[i % 5]), 0, 0, 0, .14, .05, .05, scene);
    bit.name = `Sprinkle ${i + 1}`;
    return bit;
  });
  const shakerTop = shaker.localToWorld(new THREE.Vector3(.6, 2, 0));
  add('sprinkles', shaker, createHitBox(THREE, shaker, { y: .9, radius: .8 }), 2.2, 'sprinkleShake', t => {
    tilt.rotation.z = -1.1 * pulse(win(t, [0, 1])) + .2 * Math.sin(Math.PI * 6 * win(t, [.2, .8])) * pulse(win(t, [.1, .9]));
    rain.forEach((bit, i) => {
      const k = win(t, [.2 + i * .05, .55 + i * .05]);
      bit.visible = k > 0 && k < 1;
      bit.position.set(shakerTop.x + .5 * k + (i % 3 - 1) * .2, shakerTop.y * (1 - k * k) + .02, shakerTop.z + ((i % 4) - 1.5) * .2);
      bit.rotation.set(k * 6 + i, i, k * 4);
    });
  });

  // Three cupcakes: their cherries hop one after another.
  const cupcakes = place(addGroup(THREE, scene, 'Cupcakes'), S.cupcakes);
  const tops = [[-1.1, 0, 0xffb0d0], [0, -.5, 0xc8a0f0], [1.1, 0, 0xfff0a0]].map(([x, z, frost], i) => {
    mesh(new THREE.CylinderGeometry(.55, .4, .7, 10), matte(0x5ab8ff), x, .35, z, 1, 1, 1, cupcakes);
    mesh(new THREE.ConeGeometry(.62, .8, 10), matte(frost), x, 1.05, z, 1, 1, 1, cupcakes);
    const c = addGroup(THREE, cupcakes, `Cupcake cherry ${i + 1}`, x, 1.55, z);
    mesh(round, berry, 0, 0, 0, .16, .16, .16, c);
    return c;
  });
  add('cupcakes', cupcakes, createHitBox(THREE, cupcakes, { y: .8, radius: 1.7 }), 2.2, 'cupcakePop', t => {
    tops.forEach((c, i) => { c.position.y = 1.55 + .7 * Math.sin(Math.PI * win(t, [i * .25, .4 + i * .25])); });
  });

  // A green jelly on a plate in the sunbeam: it wobbles.
  const jello = place(addGroup(THREE, scene, 'Jelly'), S.jello);
  mesh(new THREE.CylinderGeometry(1.4, 1.1, .12, 16), matte(0xffffff), 0, .06, 0, 1, 1, 1, jello);
  const wobble = addGroup(THREE, jello, 'Jelly wobble', 0, .12, 0);
  const jelly = new THREE.MeshLambertMaterial({ color: 0x5ae07a, emissive: 0x1a5a2a, flatShading: true });
  mesh(new THREE.CylinderGeometry(.75, 1, 1.2, 10), jelly, 0, .6, 0, 1, 1, 1, wobble);
  mesh(round, matte(0xe8143a), 0, 1.35, 0, .18, .18, .18, wobble);
  add('jello', jello, createHitBox(THREE, jello, { y: .7, radius: 1.3 }), 2.2, 'jelloWobble', (t, time) => {
    const w = Math.sin(Math.PI * 5 * win(t, [0, 1])) * (1 - win(t, [0, 1]));
    wobble.scale.set(1 + .15 * w + .02 * Math.sin(time * 2), 1 - .18 * w, 1 + .15 * w);
  });

  // The honey pot and a glass of straight spoons beside the 9 (plain things to hide it among).
  const honey = place(addGroup(THREE, scene, 'Honey pot'), S.honey);
  mesh(new THREE.SphereGeometry(1, 12, 8), matte(0xf8b830), 0, .8, 0, .8, .8, .8, honey);
  mesh(new THREE.CylinderGeometry(.55, .55, .2, 12), matte(0xd88a20), 0, 1.6, 0, 1, 1, 1, honey);
  mesh(box, matte(0xfff6e0), 0, .8, .76, .7, .45, .05, honey);
  const spoons = place(addGroup(THREE, scene, 'Spoon glass'), S.spoons);
  mesh(new THREE.CylinderGeometry(.45, .4, 1.2, 12), matte(0xc8e8f0), 0, .6, 0, 1, 1, 1, spoons);
  for (const [x, a] of [[-.2, -.15], [.05, .05], [.25, .2]]) {
    const s = mesh(new THREE.CylinderGeometry(.06, .06, 1.9, 5), matte(0xd8dce6), x, 1.4, 0, 1, 1, 1, spoons);
    s.rotation.z = a;
    mesh(round, matte(0xd8dce6), x - Math.sin(a) * .95, 2.35, 0, .18, .24, .06, spoons);
  }
  // The sugar bowl beside the 7.
  const sugar = place(addGroup(THREE, scene, 'Sugar bowl'), S.sugarBowl);
  mesh(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), matte(0xfff0f6), 0, .9, 0, .9, .9, .9, sugar);
  for (const [x, z] of [[-.3, 0], [.2, .15], [0, -.3], [.35, -.2]]) addSugarCube(THREE, kit, sugar, x, .8, z, x * 3);

  // The oven across the kitchen: its light blinks, warm smoke puffs out, "ding!".
  const ovenSmoke = puffs(THREE, kit, scene, 'Oven smoke', 5, 0xfff4e8);
  const ovenTop = new THREE.Vector3(S.oven.x, -1.2, S.oven.z - 3.9);
  const oven = scene.getObjectByName('Oven');
  const ovenHot = new THREE.Color(0xff8a20);
  let ovenBoost = 0;
  add('oven', oven, createHitBox(THREE, oven, { y: -4, radius: 6 }), 2.4, 'ovenDing', t => {
    ovenBoost = pulse(win(t, [0, 1])) * (.6 + .4 * Math.sin(Math.PI * 4 * win(t, [0, 1])) ** 2);
    set.ovenWindow.emissive.copy(set.ovenIdle).lerp(ovenHot, ovenBoost);
  });

  // The cuckoo clock on the wall at 300°: the hands go round slowly; a tap brings the bird out.
  const clock = place(addGroup(THREE, scene, 'Cuckoo clock'), S.clock);
  mesh(box, matte(0x8a5a32), 0, 0, 0, 4.4, 5, 1.2, clock);
  const roof = mesh(new THREE.ConeGeometry(3.6, 2, 4), matte(0x5a3420), 0, 3.4, 0, 1, 1, .5, clock);
  roof.rotation.y = Math.PI / 4;
  mesh(new THREE.CylinderGeometry(1.5, 1.5, .1, 20), matte(0xfffaf0), 0, -.4, .62, 1, 1, 1, clock).rotation.x = Math.PI / 2;
  const hands = [[1.1, .12], [.75, .16]].map(([len, w], i) => {
    const hand = addGroup(THREE, clock, i ? 'Clock hour hand' : 'Clock minute hand', 0, -.4, .7);
    mesh(box, matte(0x2a2a2a), 0, len / 2, 0, w, len, .05, hand);
    return hand;
  });
  mesh(box, matte(0x3a2414), 0, 1.6, .62, 1.2, 1, .05, clock);
  const bird = addGroup(THREE, clock, 'Cuckoo bird', 0, 1.6, .2);
  mesh(round, matte(0xffd23a), 0, 0, 0, .35, .3, .35, bird);
  mesh(new THREE.ConeGeometry(.1, .3, 4), matte(0xff8a20), 0, 0, .4, 1, 1, 1, bird).rotation.x = Math.PI / 2;
  for (const [y, color] of [[-4.5, 0xe8b83a], [-5.6, 0xe8b83a]]) mesh(new THREE.ConeGeometry(.3, 1, 6), matte(color), -.8 + (y + 5) * 1.5, y, 0, 1, 1, 1, clock).rotation.x = Math.PI;
  add('clock', clock, createHitBox(THREE, clock, { y: 0, radius: 3.2 }), 2.4, 'cuckooCall', (t, time) => {
    bird.position.z = .2 + 1.1 * pulse(win(t, [0, 1]));
    bird.rotation.x = -.3 * Math.sin(Math.PI * 4 * win(t, [.2, .8]));
    hands[0].rotation.z = -time * .05;
    hands[1].rotation.z = -time * .05 / 12 - 1.2;
  });

  // The ants: a line marching along the far side of the table carrying sugar and crumbs,
  // from behind the cupcakes to the table's edge, where they climb down out of sight.
  const antsGroup = addGroup(THREE, scene, 'Ant line');
  const ants = Array.from({ length: 8 }, (_, i) => ({ ...createAnt(THREE, kit, antsGroup, `Ant ${i + 1}`, i % 3 === 1 ? 'crumb' : 'sugar'), offset: i / 8 }));
  const antSpot = around(338, ANT_PATH.radius), antHit = createHitBox(THREE, antsGroup, { y: .4, radius: 2.4, name: 'Ant line hit area' });
  antHit.position.set(antSpot.x, .4, antSpot.z);
  let march = 0, antPhase = 0, pause = 0;
  const antAt = u => {
    // u 0..1 along the arc, then over the edge (u > .9: out to the rim and down).
    const a = (ANT_PATH.from + (ANT_PATH.to - ANT_PATH.from) * Math.min(u, .9) / .9) * Math.PI / 180;
    const over = Math.max(0, (u - .9) / .1);
    const r = ANT_PATH.radius + (TABLE.radius + .2 - ANT_PATH.radius) * Math.min(1, over * 2);
    return { x: Math.sin(a) * r, z: -Math.cos(a) * r, y: -1.2 * Math.max(0, over * 2 - 1), heading: a };
  };
  add('ants', antsGroup, antHit, 2.6, 'antMarch', (t, time, dt) => {
    // A tap: the line stops, the front ant waves, one ant drops its sugar and picks it up.
    pause = Math.max(pulse(win(t, [0, 1])) ** .5, 0);
    const speed = 1 - pause;
    march += dt * ANT_PATH.speed / 25 * speed;
    antPhase += dt * 9 * speed;
    const front = ants.reduce((best, ant) => ((march + ant.offset) % 1 > (march + best.offset) % 1 && (march + ant.offset) % 1 < .9 ? ant : best), ants[0]);
    ants.forEach((ant, i) => {
      const u = (march + ant.offset) % 1, p = antAt(u);
      ant.ant.position.set(p.x, p.y, p.z);
      ant.ant.rotation.y = -p.heading - Math.PI / 2;
      const fade = Math.min(1, u / .04);
      ant.ant.scale.setScalar(Math.max(.001, fade) * 1.15);
      ant.walker.position.y = .22 + .03 * Math.abs(Math.sin(antPhase + i));
      ant.legs.forEach((leg, side) => { leg.rotation.x = .35 * Math.sin(antPhase + i + side * Math.PI) * speed; });
      const wave = ant === front ? pause : 0;
      ant.walker.rotation.x = -.5 * wave;
      ant.carry.position.y = .34 + (i === 4 ? -.3 * pulse(win(t, [.2, .7])) : 0);
      ant.carry.rotation.z = (i === 4 ? .8 * pulse(win(t, [.2, .7])) : 0) + .08 * Math.sin(antPhase * .5 + i);
    });
  });

  const random = createRandom(5);
  const puffPhase = [...steam, ...cocoaSteam, ...ovenSmoke].map(() => random());
  const cocoaTop = cocoa.localToWorld(new THREE.Vector3(0, 1.2, 0));
  let time = 0;
  function rise(list, from, offset, { height, drift, size, rate }) {
    list.forEach((puff, i) => {
      const k = (time * rate + puffPhase[offset + i] + i / list.length) % 1;
      puff.position.set(from.x + drift[0] * k + .2 * Math.sin(k * 6 + i), from.y + height * k, from.z + drift[1] * k);
      puff.scale.setScalar(Math.max(.001, size * (.4 + k) * Math.sin(Math.PI * k)));
    });
  }

  return {
    targets: items.map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
    update(dt) {
      time += dt;
      for (const item of items) { item.reaction.update(dt); item.apply(time, dt); }
      const whistle = teapotItem.reaction.active ? 1.8 : 1;
      rise(steam, tip, 0, { height: 2.4 * whistle, drift: [.8, 0], size: .45, rate: .22 * whistle });
      rise(cocoaSteam, cocoaTop, steam.length, { height: 1.6, drift: [.1, .1], size: .3, rate: .2 });
      rise(ovenSmoke, ovenTop, steam.length + cocoaSteam.length, { height: 9 + 3 * ovenBoost, drift: [1.5, -3], size: .8 + .5 * ovenBoost, rate: .09 });
    },
    reset() {
      time = 0; march = 0; antPhase = 0; pause = 0; ovenBoost = 0;
      for (const item of items) item.reaction.reset();
      for (const item of items) item.apply(0, 0);
      set.ovenWindow.emissive.copy(set.ovenIdle);
    },
  };
}
