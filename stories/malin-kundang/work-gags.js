import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createActionClock, hold } from '../../core/story-timeline.js';

/** Two dolphins swimming beside the ship; a tap makes both leap high together. */
export function createDolphins(THREE, scene, kit, sound, position) {
  const { mesh, matte, round, facet, box } = kit;
  const pod = addGroup(THREE, scene, 'Dolphins', ...position);
  const back = matte(0x5f8aa6), belly = matte(0xdfeaf0), eye = matte(0x24313a), white = matte(0xe6f6f8);
  const dolphins = [0, 1].map(i => {
    const dolphin = addGroup(THREE, pod, 'Dolphin', 0, -1, i * -1.1);
    mesh(round, back, 0, 0, 0, .74, .27, .25, dolphin);
    mesh(round, belly, .05, -.08, 0, .62, .21, .2, dolphin);
    mesh(round, back, .62, .02, 0, .26, .2, .19, dolphin);
    mesh(round, belly, .87, -.05, 0, .2, .06, .08, dolphin);
    const fin = mesh(facet, back, -.08, .3, 0, .18, .2, .04, dolphin);
    fin.rotation.z = .5;
    for (const side of [-1, 1]) {
      mesh(round, eye, .68, .05, side * .165, .03, .035, .02, dolphin);
      mesh(box, back, .2, -.17, side * .27, .17, .035, .3, dolphin).rotation.x = side * .5;
    }
    const tail = addGroup(THREE, dolphin, 'Dolphin tail', -.62, 0, 0);
    mesh(round, back, -.18, 0, 0, .3, .11, .1, tail);
    for (const side of [-1, 1]) mesh(box, back, -.45, 0, side * .14, .2, .035, .27, tail).rotation.y = side * .5;
    return { dolphin, tail };
  });
  const splash = addGroup(THREE, pod, 'Dolphin splash', .9, 0, -.5);
  for (let i = 0; i < 9; i++) mesh(facet, white, .5 * Math.cos(i * 2.4), .1 + .07 * (i % 4), .5 * Math.sin(i * 2.4), .07, .09, .07, splash);
  const leap = createActionClock(2.4);
  let time = 0;
  return {
    id: 'dolphins', object: pod, hit: createHitBox(THREE, pod, { radius: 1.5, y: .5 }),
    onTap() { if (!leap.active) leap.start(); sound('dolphins'); },
    update(dt) {
      time += dt;
      const t = leap.update(dt), w = t < 0 ? 0 : hold(t, [0, 1.95], .42), u = t < 0 ? 0 : Math.min(1, t / 2.1);
      dolphins.forEach(({ dolphin, tail }, i) => {
        // Now and then each one curves out of the water on its own.
        const p = (time * .2 + i * .46) % 1, own = Math.min(1, p / .42), arc = Math.sin(Math.PI * own);
        // Under water it glides back and points its nose up again for the next leap.
        const glide = p < .42 ? 0 : (p - .42) / .58, again = glide * glide * (3 - 2 * glide);
        dolphin.position.x = (-1.1 + 2.2 * (own - again)) * (1 - w) + (-1.5 + 3 * u) * w;
        dolphin.position.y = (-.75 + 1.25 * arc) * (1 - w) + (-.75 + 2.6 * Math.sin(Math.PI * u)) * w;
        dolphin.rotation.z = .6 * (Math.cos(Math.PI * own) + 2 * again) * (1 - w) + .95 * Math.cos(Math.PI * u) * w;
        tail.rotation.z = (.18 + .2 * w) * Math.sin(time * 5 + i);
      });
      const burst = t < 0 ? 0 : hold(t, [1.75, 2.1], .25);
      splash.visible = burst > .03;
      splash.scale.setScalar(.3 + burst);
    },
    reset() { leap.reset(); time = 0; this.update(0); },
  };
}

/** The spice crate Malin carries: a tap lifts the lid and out comes a colorful sneeze. */
export function createSpiceCrate(THREE, parent, kit, sound) {
  const { mesh, matte, box, round } = kit;
  const crate = addGroup(THREE, parent, 'Carried spice crate');
  const body = addGroup(THREE, crate, 'Spice crate body');
  mesh(box, matte(0xa77b4f), 0, 0, 0, .5, .44, .46, body);
  for (const x of [-.19, .19]) mesh(box, matte(0x5c4333), x, 0, 0, .06, .46, .48, body);
  mesh(box, matte(0xd98c3a), 0, .2, 0, .4, .06, .36, body);
  const lid = addGroup(THREE, body, 'Carried crate lid', 0, .235, -.23);
  mesh(box, matte(0xb88a5a), 0, .02, .23, .53, .045, .49, lid);
  const puff = addGroup(THREE, crate, 'Spice sneeze', 0, .3, 0);
  const grains = Array.from({ length: 9 }, (_, i) => {
    const color = [0xd98c3a, 0xb6452f, 0xe5c062][i % 3];
    const grain = mesh(round, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false }), 0, 0, 0, .06, .06, .06, puff);
    grain.name = 'Spice grain';
    return grain;
  });
  const sneeze = createActionClock(2.2);
  return {
    id: 'spice-crate', object: crate, hit: createHitBox(THREE, crate, { radius: .42, y: .05 }),
    onTap() { if (!sneeze.active) sneeze.start(); sound('chestSneeze'); },
    update(dt) {
      const t = sneeze.update(dt), open = t < 0 ? 0 : hold(t, [.3, 1.6], .35), rise = t < 0 ? 0 : t / 2.2;
      lid.rotation.x = -1.2 * open;
      body.scale.y = 1 - .1 * (t < 0 ? 0 : hold(t, [0, .35], .3));
      puff.visible = t >= 0;
      grains.forEach((grain, i) => {
        const a = i * 2.1;
        grain.position.set(Math.cos(a) * .36 * rise, .85 * rise + .1 * (i % 3), Math.sin(a) * .36 * rise);
        grain.material.opacity = t < 0 ? 0 : .9 * Math.sin(Math.PI * rise);
      });
    },
    reset() { sneeze.reset(); this.update(0); },
  };
}

/** The mop, its bucket, the wet patch on the planks and the soap bubbles. */
export function createMop(THREE, parent, kit, [x, y, z]) {
  const { mesh, matte, round } = kit;
  const mop = addGroup(THREE, parent, 'Deck mop');
  mesh(new THREE.CylinderGeometry(.022, .022, 1.35, 6), matte(0xc79f68), 0, .72, 0, 1, 1, 1, mop);
  for (let i = 0; i < 7; i++) mesh(round, matte(i % 2 ? 0xe9e2d0 : 0xd6cdb8), .07 * Math.cos(i * .9), .07, .07 * Math.sin(i * .9), .06, .09, .06, mop);
  const bucket = addGroup(THREE, parent, 'Mop bucket', x, y, z);
  mesh(new THREE.CylinderGeometry(.17, .13, .27, 10), matte(0x8b5d3b), 0, .135, 0, 1, 1, 1, bucket);
  mesh(new THREE.CylinderGeometry(.175, .165, .04, 10), matte(0x4d4340), 0, .21, 0, 1, 1, 1, bucket);
  mesh(new THREE.CylinderGeometry(.15, .15, .02, 10), matte(0xcfeaf0), 0, .27, 0, 1, 1, 1, bucket);
  const wet = mesh(new THREE.CircleGeometry(.62, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe8f7f7, transparent: true, opacity: 0, depthWrite: false }), x + .1, y + .012, z + .42, 1, 1, .72);
  parent.add(wet);
  wet.name = 'Wet planks';
  const soap = new THREE.MeshBasicMaterial({ color: 0xf4fdff, transparent: true, opacity: 0, depthWrite: false });
  const bubbles = Array.from({ length: 6 }, (_, i) => {
    const bubble = mesh(round, soap, 0, 0, 0, .05, .05, .05, bucket);
    bubble.name = 'Soap bubble';
    bubble.scale.setScalar(.035 + .012 * (i % 3));
    return bubble;
  });
  return {
    mop,
    /** `amount` 0..1: how busily the deck is being washed; `clean` 0..1: how wet it shines. */
    update(time, amount, clean) {
      wet.material.opacity = .34 * clean;
      soap.opacity = .7 * amount;
      bubbles.forEach((bubble, i) => {
        const u = (time * .45 + i / 6) % 1;
        bubble.visible = amount > .01;
        bubble.position.set(.2 * Math.cos(i * 2.2) + .06 * Math.sin(time * 2 + i), .28 + .85 * u, .2 * Math.sin(i * 2.2));
      });
    },
  };
}
